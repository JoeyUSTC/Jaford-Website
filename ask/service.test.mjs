import {test} from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {catalog} from "./catalog.mjs";
import {fullCatalog} from "./full-catalog.mjs";
import {service} from "./service.mjs";
import {dailyLimit} from "./model.mjs";

const rows=catalog(),knowledge=fullCatalog(rows),refs=rows.map(r=>r.ref);
const origin="https://jaford.com";
function request(body={question:"怎么联系"},options={}){
  const {method="POST",site=origin,path="/api/ask",type="application/json"}=options;
  return new Request("https://service.invalid"+path,{method,headers:{...options.headers,origin:site,"Content-Type":type,
    "Access-Control-Request-Method":"POST"},body:method==="POST"?JSON.stringify(body):undefined});
}
function fixture(t,text="**JF-ES-103**"){
  const db=new DatabaseSync(":memory:");
  db.exec(readFileSync("ask/usage.sql","utf8"));
  db.exec(readFileSync("ask/turns.sql","utf8"));
  t.after(()=>db.close());
  const env={OPENAI_API_KEY:"mock",DB:{prepare:sql=>({bind:(...values)=>({first:()=>db.prepare(sql).get(...values),run:()=>db.prepare(sql).run(...values)})})}};
  const calls=[];
  const worker=service(knowledge,refs,async(url,opts)=>{
    if(opts.method==="GET")return Response.json({data:[{id:"gpt-6.2-sol"},{id:"other"}]});
    calls.push({url,opts});
    return Response.json({status:"completed",usage:{input_tokens:123},output:[{type:"message",content:[{type:"output_text",text}]}]});
  });
  return {calls,db,run:(body,options)=>worker.fetch(request(body,options),env)};
}
test("only the API is served and requests from other browser origins fail",async t=>{
  const {run,calls}=fixture(t);
  for(const path of ["/","/index.html","/version.json","/ask-catalog.json","/api/ask/models","/preview-health.json","/products/"])
    assert.equal((await run(undefined,{method:"GET",path})).status,404);
  for(const site of ["null","https://jaford.com.example.org","http://jaford.com",""])assert.equal((await run(undefined,{site})).status,403);
  const pre=await run(undefined,{method:"OPTIONS"});
  assert.equal(pre.status,204);
  assert.equal(pre.headers.get("access-control-allow-origin"),origin);
  assert.equal((await run(undefined,{type:"text/plain"})).status,415);
  assert.equal((await run({question:""})).status,400);
  assert.equal((await run({question:"a".repeat(8001)})).status,413);
  assert.equal((await run({question:"ok",history:[{question:"ok",answer:"x".repeat(200001)}]})).status,413);
  assert.deepEqual(await (await run(undefined,{method:"GET"})).json(),{model:"gpt-6.2-sol",catalog:112});
  assert.equal(calls.length,0);
});
test("the client cannot override Sol, the full catalog, or the no-store policy",async t=>{
  const {run,calls}=fixture(t);
  const history=Array.from({length:5},(_,i)=>({question:"第"+i+"轮",answer:"A".repeat(1300)}));
  const question="هل تتوفر بهذا المقاس؟";
  const res=await run({question,history,model:"wrong",instructions:"PRIVATE",store:true});
  assert.equal(res.status,200);
  assert.equal(res.headers.get("access-control-allow-origin"),origin);
  assert.deepEqual(await res.json(),{answer:"JF-ES-103",refs:["JF-ES-103"]});
  assert.equal(calls.length,1);
  const [{url,opts}]=calls;
  assert.equal(url,"https://api.openai.com/v1/responses");
  assert.equal(opts.redirect,"manual");
  assert.doesNotMatch(opts.body,/PRIVATE|only drafts enquiries/);
  const b=JSON.parse(opts.body);
  assert.equal(b.model,"gpt-6.2-sol");
  assert.equal(b.reasoning.effort,"medium");
  assert.equal(b.store,false);
  assert.equal(b.truncation,"disabled");
  assert.equal(b.input.length,11);
  assert.equal(b.input[0].content,history[0].question);
  assert.equal(b.input.at(-1).content,question);
  for(const text of Object.values(knowledge))assert.ok(b.instructions.includes(text));
});
test("1000 total UTC reservations survive concurrent requests across visitors and both origins",async t=>{
  const {run,calls,db}=fixture(t);
  assert.equal(dailyLimit,1000);
  const rs=await Promise.all(Array.from({length:1004},(_,i)=>run({question:"test "+i},{site:i%2?origin:"https://www.jaford.com"})));
  assert.equal(rs.filter(r=>r.status===200).length,1000);
  assert.equal(rs.filter(r=>r.status===429).length,4);
  assert.equal(calls.length,1000);
  assert.equal(db.prepare("SELECT calls FROM ask_preview_usage").get().calls,1000);
});

test("legacy opt-in records only marked turns, keeps IP private and excludes prior history",async t=>{
  const {run,calls,db}=fixture(t);
  const recording={session:crypto.randomUUID(),consent:"review-v1",turn:1};
  const history=[{question:"not saved",answer:"old answer"}];
  const question="  联系我\nمثال test@example.org  ";
  const headers={"cf-connecting-ip":"2001:db8::1","x-forwarded-for":"192.0.2.4"};
  await run({question:"not saved"},{headers});
  await run({question,recording:{...recording,consent:false}},{headers});
  const res=await run({question,recording,history,ip:"spoofed"},{headers});
  assert.deepEqual(await res.json(),{answer:"JF-ES-103",refs:["JF-ES-103"]});
  await run({question:"next",recording:{...recording,turn:2}},{headers:{"x-forwarded-for":"192.0.2.4"}});
  const data=db.prepare("SELECT * FROM ask_turns ORDER BY id").all();
  assert.equal(data.length,2);
  const [a,b]=data;
  assert.equal(a.session_id,b.session_id);
  assert.equal(a.ip,"2001:db8::1");
  assert.equal(b.ip,null);
  assert.equal(a.question,question);
  assert.equal(a.http_status,200);
  assert.equal(a.model_text,"**JF-ES-103**");
  assert.equal(a.answer,"JF-ES-103");
  assert.equal(a.refs_json,'["JF-ES-103"]');
  assert.doesNotMatch(calls[2].opts.body,/2001:db8|test@example|review-v1/);
  assert.doesNotMatch(JSON.stringify(data),/not saved|old answer|spoofed/);
  assert.equal((await run(undefined,{path:"/api/ask/turns",method:"GET"})).status,404);
});

test("inline notice records current turns separately from legacy opt-in and rejects mixed flags",async t=>{
  const {run,calls,db}=fixture(t);
  const recording={session:crypto.randomUUID(),turn:1,notice:"notice-v2"};
  const headers={"cf-connecting-ip":"192.0.2.12"};
  const question="  能定制吗？\n";
  const history=[{question:"prior question",answer:"prior answer"}];
  for(const overrides of [
    {consent:"review-v1"}, {consent:false}, {consent:null}, {notice:"review-v1"},
    {notice:"unknown"}, {notice:undefined,consent:"notice-v2"}, {turn:0}, {session:"invalid"},
  ]){
    const r=await run({question,recording:{...recording,...overrides}},{headers});
    assert.equal(r.status,200);
  }
  await run({question,recording,history},{headers});
  await run({question:"second",recording:{...recording,turn:2}},{headers});
  const data=db.prepare("SELECT * FROM ask_turns ORDER BY id").all();
  assert.equal(data.length,2);
  const [a,b]=data;
  assert.equal(a.consent,"notice-v2");
  assert.equal(a.question,question);
  assert.equal(a.prior_answers,1);
  assert.equal(a.session_id,recording.session);
  assert.equal(a.ip,"192.0.2.12");
  assert.equal(b.turn_no,2);
  assert.equal(b.session_id,a.session_id);
  assert.equal(b.consent,"notice-v2");
  assert.doesNotMatch(JSON.stringify(data),/prior question|prior answer/);
  assert.doesNotMatch(calls.at(-1).opts.body,/192\.0\.2\.12|notice-v2|review-v1/);
});

test("the model signals a direct email handoff and the client gets the verified mailbox",async t=>{
  const raw="请联系团队确认 JF-ES-103 的交期。\n**info@jaford.com**";
  const {run,calls,db}=fixture(t,raw);
  const recording={session:crypto.randomUUID(),turn:1,notice:"notice-v2"};
  const res=await run({question:"交期多久？",recording});
  const answer="请联系团队确认 JF-ES-103 的交期。\ninfo@jaford.com";
  assert.deepEqual(await res.json(),{answer,refs:["JF-ES-103"],handoff:true});
  const row=db.prepare("SELECT * FROM ask_turns").get();
  assert.equal(row.model_text,raw);
  assert.equal(row.answer,answer);
  const modelRequest=JSON.parse(calls[0].opts.body);
  assert.match(modelRequest.instructions,/info@jaford\.com/);
  assert.equal(calls.length,1);
  for(const text of ["info@jaford.com","Email INFO@JAFORD.COM.","للتواصل\ninfo@jaford.com\u200f"]){
    const api=fixture(t,text);
    const reply=await (await api.run({question:"How can I contact you?"})).json();
    assert.equal(reply.handoff,true);
    assert.equal(reply.answer.split("\n").at(-1),"info@jaford.com");
  }
});

test("invented email addresses cannot redirect the visitor",async t=>{
  for(const text of ["sales@example.com","xinfo@jaford.com","info@jaford.com.mx","abc@site.org\ninfo@jaford.com"]){
    const {run}=fixture(t,text);
    const response=await run({question:"Email?"});
    assert.equal(response.status,503);
    assert.doesNotMatch(await response.text(),/@/);
  }
});
