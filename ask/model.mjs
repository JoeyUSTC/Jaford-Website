import {contactEmail} from "../src/contact-presence.js";
import {recordTurn} from "./records.mjs";
import {fullRequest} from "./full.mjs";

export const dailyLimit=1000;
const reply=(status,body={})=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
function failure(stage,status=0,code=""){
  // No errors, message text, request bodies, IDs or credentials in logs.
  console.error("ask_failure",stage,status,/^[a-z_]{1,48}$/.test(code)?code:"");
  return reply(503,{error:stage});
}
const clean=s=>s.replace(/\bsk-[\w-]{12,}|\bBearer\s+[^\s]+|\S+@\S+|https?:\/\/\S+/gi,"[removed]");
// Bound streamed as well as Content-Length requests before decoding.
async function readBody(request) {
  if(!request.body)return "";
  const reader=request.body.getReader();
  const decoder=new TextDecoder();
  let bytes=0, text="";
  for(;;){
    const {value,done}=await reader.read();
    if(done)return text+decoder.decode();
    bytes+=value.byteLength;
    if(bytes>200000){await reader.cancel();return null;}
    text+=decoder.decode(value,{stream:true});
  }
}

export async function askModel(request,env,refsAllowed,knowledge,send) {
  if(request.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json")return reply(415);
  if(!env.OPENAI_API_KEY || !env.DB) return failure("configuration");
  if(Number(request.headers.get("content-length"))>200000) return reply(413);
  const raw=await readBody(request);
  if(raw===null)return reply(413);
  let input;
  try {input=JSON.parse(raw);} catch {return reply(400);}
  if(input?.mode!==undefined && input.mode!=="full")return reply(400);
  if(typeof input?.question!=="string"||!input.question.trim())return reply(400);
  if(input.question.length>8000)return reply(413);
  if(!Array.isArray(input.history??[]))return reply(400);
  const history=[];
  for(const h of input.history??[]){
    if(typeof h?.question!=="string"||typeof h.answer!=="string")return reply(400);
    history.push({question:clean(h.question),answer:clean(h.answer)});
  }
  if(!knowledge)return failure("catalog");
  const body=fullRequest(knowledge,history,clean(input.question));
  // Reject oversized requests explicitly and keep history intact.
  if(new TextEncoder().encode(JSON.stringify(body)).length+body.input.length*32>260000)return reply(413);
  // One atomic reservation per attempted generation.
  const count=await env.DB.prepare(`INSERT INTO ask_preview_usage(day,calls) VALUES(date('now'),1)
    ON CONFLICT(day) DO UPDATE SET calls=calls+1 WHERE calls < ? RETURNING calls`).bind(dailyLimit).first();
  if(!count) return reply(429);
  return recordTurn(request,env.DB,input,body.model,output=>generate(env,refsAllowed,send,body,output));
}

async function generate(env,refsAllowed,send,body,output) {
  const res=await send("https://api.openai.com/v1/responses",{
    method:"POST",redirect:"manual",signal:AbortSignal.timeout(105000),
    headers:{"Content-Type":"application/json",Authorization:"Bearer "+env.OPENAI_API_KEY.trim()},
    body:JSON.stringify(body),
  }).catch(()=>null);
  if(!res)return failure("network");
  // Workers support manual and follow only. Never forward credentials on redirect.
  if(res.status>=300 && res.status<400)return failure("redirect",res.status);
  if(!res.ok){
    const err=await res.json().catch(()=>null);
    if(err?.error?.code==="context_length_exceeded")return reply(413);
    return failure("upstream",res.status,err?.error?.code||err?.error?.type);
  }
  const result=await res.json();
  output.raw=result.output?.find(x=>x.type==="message")?.content?.find(x=>x.type==="output_text")?.text;
  let answer=output.raw?.replaceAll("**","").trim();
  if (!answer || result.status!=="completed" || /https?:|mailto:/i.test(answer)) return failure("incomplete");
  // The model chooses when to refer the visitor. Keep the address in the
  // transcript and in older clients, and let the current UI render a copy button.
  const end=answer.replace(/[.。!！،؛؟\s\u200e\u200f]+$/u,"");
  const prefix=end.slice(0,-contactEmail.length);
  const handoff=end.toLowerCase().endsWith(contactEmail) &&
    !/[a-z0-9.!#$%&'*+/=?^_`{|}~@-]$/i.test(prefix);
  if(handoff)answer=[prefix.trimEnd(),contactEmail].filter(Boolean).join("\n");
  // Reject fabricated destinations. The UI offers the verified email on failure.
  const prose=handoff?prefix:answer;
  if(/@[\p{L}\d.-]+\.[\p{L}]/u.test(prose.normalize("NFKC"))) return failure("unverified_email");
  const refs=[...new Set(answer.toUpperCase().match(/JF-[A-Z]+-\d+/g)||[])];
  if(refs.some(id=>!refsAllowed.has(id))) return failure("uncited_product");
  Object.assign(output,{answer,refs});
  return reply(200,handoff?{answer,refs,handoff:true}:{answer,refs});
}
