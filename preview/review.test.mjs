import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync, readdirSync} from "node:fs";
import {catalog} from "./catalog.mjs";
const rows=catalog();
test("a canonical public destination exists for every included product",()=>{
  assert.ok(rows.length>=112);
  assert.equal(new Set(rows.map(r=>r.ref)).size,rows.length);
  for(const row of rows) {
    const [path,id]=row.href.split("#");
    assert.match(path,/^\/(products|battery-technology)\//);
    assert.equal(id,row.ref);
    const html=readFileSync("dist"+path+"index.html","utf8");
    assert.ok(html.includes('id="'+id+'"'));
  }
});
test("the shipped UI exposes one full catalog conversation",()=>{
  const js=readdirSync("dist/assets").filter(n=>n.endsWith(".js")).map(n=>readFileSync("dist/assets/"+n,"utf8")).join("");
  assert.match(js,/Ask Jaford/);
  assert.match(js,/Send message/);
  assert.doesNotMatch(js,/Full catalog|ask-examples|ask-model|ask-usage|api\/ask\/models|gpt-6-luna|What can you do\?/i);
  assert.doesNotMatch(js,/Keywords · Luna|ask-modes|gpt-6\.3-astra|GPT-6\.3 Astra|data-mode="/);
});
test("all review pages are non-indexable and incapable of direct form delivery",()=>{
  const files=readdirSync("dist",{recursive:true}).filter(n=>n.endsWith(".html"));
  assert.ok(files.length>=72);
  for(const f of files){
    const html=readFileSync("dist/"+f,"utf8");
    assert.ok(html.includes("form-action 'none'") && html.includes("noindex"));
    assert.ok(!/name="jaford-contact"|formspree\.io|href="mailto:/i.test(html),f);
  }
  for(const js of readdirSync("dist/assets").filter(n=>n.endsWith(".js"))){
    const bundle=readFileSync("dist/assets/"+js,"utf8");
    assert.ok(!/formspree\.io|mdezgwwo|challenges.cloudflare.com|sk-proj-/.test(bundle));
    assert.ok(bundle.includes("Preview enquiry"));
  }
});
