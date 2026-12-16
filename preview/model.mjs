import {discover,fullRequest} from "./full.mjs";

export const dailyLimit=20;
const reply=(status,body={})=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
function failure(stage,status=0,code=""){
  // No errors, message text, request bodies, IDs or credentials in logs.
  console.error("ask_failure",stage,status,/^[a-z_]{1,48}$/.test(code)?code:"");
  return reply(503,{error:stage});
}
export async function readiness(request,env,send=(...args)=>globalThis.fetch(...args)){
  if(request.method!=="GET"||!request.headers.get("oai-authenticated-user-id"))return reply(403);
  if(!env.OPENAI_API_KEY)return failure("configuration");
  const result=await discover(env,send);
  return result.model ? reply(200,result) : failure(result.error);
}

const clean=s=>s.replace(/\bsk-[\w-]{12,}|\bBearer\s+[^\s]+|\S+@\S+|https?:\/\/\S+/gi,"[removed]");
function usageOf(u){
  if(!u || !Number.isSafeInteger(u.input_tokens)||!Number.isSafeInteger(u.output_tokens))return;
  const n=v=>Number.isSafeInteger(v)?v:undefined;
  return {input_tokens:u.input_tokens,output_tokens:u.output_tokens,
    input_tokens_details:{cached_tokens:n(u.input_tokens_details?.cached_tokens)},
    output_tokens_details:{reasoning_tokens:n(u.output_tokens_details?.reasoning_tokens)}};
}

export async function askModel(request,env,rows,send=(...args)=>globalThis.fetch(...args),knowledge) {
  if(request.method!=="POST" || request.headers.get("origin")!==new URL(request.url).origin ||
      request.headers.get("content-type")?.split(";")[0]!=="application/json" ||
      !request.headers.get("oai-authenticated-user-id")) return reply(403);
  if(!env.OPENAI_API_KEY || !env.DB) return failure("configuration");
  if(Number(request.headers.get("content-length"))>200000) return reply(413);
  const raw=await request.text();
  const bytes=new TextEncoder().encode(raw).length;
  if(bytes>200000)return reply(413);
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
  const selected=await discover(env,send);
  if(!selected.model)return failure(selected.error);
  // One atomic reservation per attempted generation. Never store the conversation.
  const count=await env.DB.prepare(`INSERT INTO ask_preview_usage(day,calls) VALUES(date('now'),1)
    ON CONFLICT(day) DO UPDATE SET calls=calls+1 WHERE calls < ? RETURNING calls`).bind(dailyLimit).first();
  if(!count) return reply(429);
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
  const answer=result.output?.find(x=>x.type==="message")?.content?.find(x=>x.type==="output_text")?.text?.replaceAll("**","").trim();
  if (!answer || result.status!=="completed" || /https?:|mailto:/i.test(answer)) return failure("incomplete");
  const refs=[...new Set(answer.toUpperCase().match(/JF-[A-Z]+-\d+/g)||[])];
  if(refs.some(id=>!rows.some(row=>row.ref===id))) return failure("uncited_product");
  const usage=usageOf(result.usage);
  return reply(200,{answer,model:body.model,usage,refs});
}
