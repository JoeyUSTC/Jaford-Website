import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {catalog} from "./catalog.mjs";
import {askModel,dailyLimit} from "./model.mjs";

test("no outbound access without a dedicated key, identity and quota",async()=>{
  const rows=catalog();
  const db=new DatabaseSync(":memory:");
  db.exec(readFileSync("preview/usage.sql","utf8"));
  const DB={prepare:sql=>({bind:cap=>({first:()=>db.prepare(sql).get(cap)})})};
  const request=(q="JF-EL-103 conductivity",id="reviewer")=>new Request("https://review.invalid/api/ask",{
    method:"POST",headers:{"content-type":"application/json",origin:"https://review.invalid","oai-authenticated-user-id":id},
    body:JSON.stringify({question:q})});
  let calls=0;
  const mock=async(_,opts)=>{
    calls++;
    assert.equal(opts.redirect,"manual");
    const body=JSON.parse(opts.body);
    assert.equal(body.store,false);
    assert.equal(body.max_output_tokens,500);
    assert.deepEqual(JSON.parse(body.input).items.map(i=>i.ref),["JF-EL-103"]);
    return Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",text:"JF-EL-103"}]}]});
  };
  const run=(req,env={DB,OPENAI_API_KEY:"mock-only"})=>askModel(req,env,rows,mock).then(r=>r.status);
  assert.equal(await run(request(),{DB}),503);
  assert.equal(await run(request("JF-EL-103","")),403);
  assert.equal(await run(request("JF-EL-999","")),403);
  assert.equal(await run(request("")),400);
  assert.equal(calls,0);
  const responses=await Promise.all(Array.from({length:dailyLimit+3},()=>run(request())));
  assert.equal(responses.filter(r=>r===429).length,3);
  assert.equal(responses.filter(r=>r===200).length,dailyLimit);
  assert.equal(calls,dailyLimit);
  db.close();
});

test("open questions and follow-ups work without an exact catalog match",async()=>{
  const env={OPENAI_API_KEY:"mock",DB:{prepare:()=>({bind:()=>({first:()=>true})})}};
  const history=[{question:"钠电软包",answer:"想做什么测试？"}];
  const req=new Request("https://review.invalid/api/ask",{method:"POST",
    headers:{"content-type":"application/json",origin:"https://review.invalid","oai-authenticated-user-id":"owner"},
    body:JSON.stringify({question:"我只有样品，可以帮我吗",history})});
  const result=await askModel(req,env,[],async(_,opts)=>{
    assert.equal(opts.redirect,"manual");
    const body=JSON.parse(opts.body);
    assert.deepEqual(JSON.parse(body.input).history,history);
    assert.equal(body.model,"gpt-6-luna");
    assert.equal(body.store,false);
    return Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",text:"您有哪种样品？"}]}]});
  });
  assert.deepEqual(await result.json(),{answer:"您有哪种样品？",refs:[]});
});

test("a comparison follow-up retains both references even when the attribute matches other grades",async()=>{
  const env={OPENAI_API_KEY:"mock",DB:{prepare:()=>({bind:()=>({first:()=>true})})}};
  const history=[{question:"Compare JF-RC-236 and JF-RC-237",answer:"Both are hard carbons."}];
  const req=new Request("https://review.invalid/api/ask",{method:"POST",
    headers:{"content-type":"application/json",origin:"https://review.invalid","oai-authenticated-user-id":"owner"},
    body:JSON.stringify({question:"Which of the two has higher initial coulombic efficiency?",history})});
  const res=await askModel(req,env,catalog(),async(_,opts)=>{
    const items=JSON.parse(JSON.parse(opts.body).input).items;
    assert.deepEqual(items.slice(0,2).map(x=>x.ref),["JF-RC-236","JF-RC-237"]);
    return Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",text:"JF-RC-236, JF-RC-237"}]}]});
  });
  assert.equal(res.status,200);
});

test("reject provider redirects without following them",async()=>{
  const request=new Request("https://review.invalid/api/ask",{method:"POST",headers:{
    origin:"https://review.invalid","content-type":"application/json","oai-authenticated-user-id":"reviewer"
  },body:JSON.stringify({question:"具体呢"})});
  const DB={prepare:()=>({bind:()=>({first:()=>({calls:1})})})};
  let mode;
  const r=await askModel(request,{DB,OPENAI_API_KEY:"mock-only"},[],async(_,opts)=>{
    mode=opts.redirect;
    return Response.redirect("https://other.invalid/",307);
  });
  assert.equal(mode,"manual");
  assert.equal(r.status,503);
  assert.deepEqual(await r.json(),{error:"redirect"});
});
