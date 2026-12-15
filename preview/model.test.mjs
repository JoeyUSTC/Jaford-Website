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
    const body=JSON.parse(opts.body);
    assert.equal(body.store,false);
    assert.equal(body.max_output_tokens,220);
    assert.deepEqual(JSON.parse(body.input).items.map(i=>i.ref),["JF-EL-103"]);
    return Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",text:"JF-EL-103"}]}]});
  };
  const run=(req,env={DB,ASK_PREVIEW_KEY:"mock-only"})=>askModel(req,env,rows,mock).then(r=>r.status);
  assert.equal(await run(request(),{DB}),503);
  assert.equal(await run(request("JF-EL-103","")),403);
  assert.equal(await run(request("JF-EL-999")),200);
  assert.equal(await run(request("test@example.org")),400);
  assert.equal(calls,0);
  const responses=await Promise.all(Array.from({length:dailyLimit+3},()=>run(request())));
  assert.equal(responses.filter(r=>r===429).length,3);
  assert.equal(responses.filter(r=>r===200).length,dailyLimit);
  assert.equal(calls,dailyLimit);
  db.close();
});
