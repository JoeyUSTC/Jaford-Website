import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {fullCatalog} from "./full-catalog.mjs";
import {catalog} from "./catalog.mjs";
import {askModel,dailyLimit} from "./model.mjs";

test("no outbound access without a dedicated key, identity and quota",async()=>{
  const rows=catalog(),knowledge=fullCatalog(rows);
  const db=new DatabaseSync(":memory:");
  db.exec(readFileSync("preview/usage.sql","utf8"));
  const DB={prepare:sql=>({bind:cap=>({first:()=>db.prepare(sql).get(cap)})})};
  const request=(q="JF-EL-103 conductivity",id="reviewer")=>new Request("https://review.invalid/api/ask",{
    method:"POST",headers:{"content-type":"application/json",origin:"https://review.invalid","oai-authenticated-user-id":id},
    body:JSON.stringify({question:q})});
  let calls=0;
  const mock=async(_,opts)=>{
    if(opts.method==="GET")return Response.json({data:[{id:"gpt-6-luna"}]});
    calls++;
    assert.equal(opts.redirect,"manual");
    const body=JSON.parse(opts.body);
    assert.equal(body.store,false);
    assert.equal(body.model,"gpt-6-luna");
    assert.ok(body.instructions.includes(knowledge.catalog));
    return Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",text:"JF-EL-103"}]}]});
  };
  const run=(req,env={DB,OPENAI_API_KEY:"mock-only"})=>askModel(req,env,rows,mock,knowledge).then(r=>r.status);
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

test("reject provider redirects without following them",async()=>{
  const request=new Request("https://review.invalid/api/ask",{method:"POST",headers:{
    origin:"https://review.invalid","content-type":"application/json","oai-authenticated-user-id":"reviewer"
  },body:JSON.stringify({question:"具体呢"})});
  const DB={prepare:()=>({bind:()=>({first:()=>({calls:1})})})};
  const rows=catalog();
  let mode;
  const r=await askModel(request,{DB,OPENAI_API_KEY:"mock-only"},rows,async(_,opts)=>{
    if(opts.method==="GET")return Response.json({data:[{id:"gpt-6-luna"}]});
    mode=opts.redirect;
    return Response.redirect("https://other.invalid/",307);
  },fullCatalog(rows));
  assert.equal(mode,"manual");
  assert.equal(r.status,503);
  assert.deepEqual(await r.json(),{error:"redirect"});
});
