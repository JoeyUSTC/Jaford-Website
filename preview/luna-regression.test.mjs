import assert from "node:assert/strict";
import {test} from "node:test";
import {askModel} from "./model.mjs";
import {catalog} from "./catalog.mjs";
import {fullCatalog} from "./full-catalog.mjs";

const rows = catalog();
const knowledge = fullCatalog(rows);
const history = Array.from({length:5}, (_,i)=>({
  question:"第"+(i+1)+"轮，请比较这两款。",
  answer:"Answer "+i+" "+"A".repeat(1200)
}));
const question = "هل تتوفر بهذا المقاس؟";

async function simulate(mode, models=["gpt-6.3-astra","gpt-6-luna"]) {
  const sent = [];
  const req = new Request("https://review.invalid/api/ask", {
    method:"POST",
    headers:{origin:"https://review.invalid","content-type":"application/json","oai-authenticated-user-id":"test"},
    body:JSON.stringify({mode,question,history})
  });
  const env = {OPENAI_API_KEY:"test", DB:{prepare:()=>({bind:()=>({first:()=>true})})}};
  const res = await askModel(req, env, rows, async (url, opts)=>{
    if (opts.method==="GET") return Response.json({data:models.map(id=>({id}))});
    sent.push(JSON.parse(opts.body));
    return Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",text:"JF-ES-103"}]}]});
  }, knowledge);
  return {res,sent};
}

for (const mode of [undefined,"full"]) {
  test("Luna receives the entire catalog and history with mode "+(mode??"omitted"), async ()=>{
    const {res,sent} = await simulate(mode);
    assert.equal(res.status,200);
    assert.equal(sent.length,1);
    const [body] = sent;
    assert.equal(body.model,"gpt-6-luna");
    assert.equal(body.reasoning.effort,"medium");
    assert.equal(body.store,false);
    assert.equal(body.truncation,"disabled");
    for (const section of Object.values(knowledge)) assert.ok(body.instructions.includes(section));
    assert.deepEqual(body.input,[
      ...history.flatMap(h=>[{role:"user",content:h.question},{role:"assistant",content:h.answer}]),
      {role:"user",content:question}
    ]);
  });
}

test("stale keyword requests cannot trigger generation", async ()=>{
  const {res,sent} = await simulate("keyword");
  assert.ok([400,409].includes(res.status));
  assert.equal(sent.length,0);
});

test("missing Luna access never triggers a paid fallback", async ()=>{
  const {res,sent} = await simulate("full",["gpt-6.3-astra","gpt-6-sol"]);
  assert.equal(res.status,503);
  assert.equal(sent.length,0);
});
