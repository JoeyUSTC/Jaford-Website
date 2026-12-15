import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync, readdirSync} from "node:fs";
import {findProducts,facts} from "./search.js";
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
test("lookups stay within the matching public family or individual references",()=>{
  const ids=q=>findProducts(rows,q).map(r=>r.ref);
  assert.deepEqual(ids("Compare JF-RC-236 and JF-RC-237"),["JF-RC-236","JF-RC-237"]);
  assert.deepEqual(ids("钠离子硬碳"),["JF-RC-236","JF-RC-237"]);
  assert.deepEqual(ids("Sodium-ion hard carbon"),ids("钠离子硬碳"));
  assert.deepEqual(ids("JF-EL-999 electrolyte"),[]);
  assert.deepEqual(ids("QMS029D"),["JF-EL-102"]);
  assert.deepEqual(ids("XYSS-DGHYKJ118"),["JF-EL-103"]);
  const electrolyte=findProducts(rows,"JF-EL-103")[0];
  assert.equal(electrolyte.specs.length,5);
  assert.match(facts(electrolyte,"电导率")[0],/7.85/);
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
