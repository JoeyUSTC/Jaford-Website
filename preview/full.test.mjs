import {test} from "node:test";
import assert from "node:assert/strict";
import {askModel,readiness} from "./model.mjs";
import {preferred} from "./full.mjs";
import {catalog} from "./catalog.mjs";
import {fullCatalog} from "./full-catalog.mjs";
const rows=catalog(), data=fullCatalog(rows);
const env={OPENAI_API_KEY:"mock-only",DB:{prepare:()=>({bind:()=>({first:()=>true})})}};
const auth={"oai-authenticated-user-id":"owner"};
const request=body=>new Request("https://review.invalid/api/ask",{method:"POST",headers:{...auth,
  origin:"https://review.invalid","content-type":"application/json"},body:JSON.stringify({mode:"full",...body})});
const models=ids=>Response.json({data:ids.map(id=>({id}))});
const check=(ids,headers=auth)=>readiness(new Request("https://review.invalid/api/ask/models",{headers}),env,
  async (url,o)=>{assert.equal(o.method,"GET");assert.equal(o.redirect,"manual");assert.equal(url,"https://api.openai.com/v1/models");return models(ids);});

test("authenticated discovery uses the highest listed supported model and never silently selects Luna",async()=>{
  assert.equal((await check([],{})).status,403);
  assert.equal((await check(["gpt-6-luna"])).status,503);
  for(let i=0;i<preferred.length;i++)assert.equal((await (await check(preferred.slice(i).reverse())).json()).model,preferred[i]);
});

test("sixth turn includes the first turn, long answers, all data and only clean message fields",async()=>{
  const history=Array.from({length:5},(_,i)=>({question:"阿语 "+i,answer:"A".repeat(1500)+i,extra:"PRIVATE"}));
  const question="لا أريد طلاء الأقطاب بنفسي";
  let calls=0;
  const result=await askModel(request({history,question,model:"bad",quote:"PRIVATE"}),env,rows,async(url,o)=>{
    if(o.method==="GET")return models(preferred);
    calls++;
    const b=JSON.parse(o.body);
    assert.equal(url,"https://api.openai.com/v1/responses");
    assert.equal(o.redirect,"manual");
    assert.equal(b.model,preferred[0]);
    assert.equal(b.store,false);
    assert.equal(b.truncation,"disabled");
    assert.equal(b.input.length,11);
    assert.equal(b.input[0].content,history[0].question);
    assert.equal(b.input[1].content,history[0].answer);
    assert.equal(b.input.at(-1).content,question);
    assert.doesNotMatch(o.body,/PRIVATE|mock-only/);
    for(const s of Object.values(data))assert.ok(b.instructions.includes(s));
    return Response.json({status:"completed",usage:{input_tokens:14000,output_tokens:600,
      output_tokens_details:{reasoning_tokens:450},input_tokens_details:{cached_tokens:0},secret:"PRIVATE"},
      output:[{type:"message",content:[{type:"output_text",text:"JF-ES-101"}]}]});
  },data);
  const body=await result.json();
  assert.equal(result.status,200);
  assert.equal(calls,1);
  assert.equal(body.usage.output_tokens_details.reasoning_tokens,450);
  assert.equal(body.usage.secret,undefined);
  assert.deepEqual(body.refs,["JF-ES-101"]);
});

test("oversize, unavailable and invalid model list do not invoke generation",async()=>{
  let attempts=0;
  const run=(value,res)=>askModel(request(value),env,rows,async(_,o)=>{
    if(o.method!=="GET")attempts++;
    return res;
  },data);
  assert.equal((await run({question:"a".repeat(8001)})).status,413);
  assert.equal((await run({question:"a",history:[{question:"hi",answer:"a".repeat(200001)}]})).status,413);
  assert.equal((await run({question:"hi"},models([]))).status,503);
  assert.equal((await run({question:"hi"},Response.redirect("https://example.org"))).status,503);
  assert.equal(attempts,0);
});

test("filter credentials and contact details, reject invented identifiers",async()=>{
  let sent;
  const res=await askModel(request({question:"sk-"+"x".repeat(22)+" me@example.org"}),env,rows,async(_,o)=>{
    if(o.method==="GET")return models(preferred);
    sent=o.body;
    return Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",text:"JF-ES-999"}]}]});
  },data);
  assert.doesNotMatch(sent,/xxxx|example.org/);
  assert.equal(res.status,503);
});
