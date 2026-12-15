import { findProducts, facts } from "./search.js";
import { siteBase } from "../src/urls.js";


let data;
async function loadProducts() {
  if (!data) {
    const response = await fetch(siteBase+"ask-catalog.json",{credentials:"same-origin"});
    if (!response.ok) throw Error("Catalog unavailable");
    data = await response.json();
  }
  return data;
}
const examples=["Sodium-ion hard carbon", "Compare JF-RC-236 and JF-RC-237", "JF-EL-103 conductivity"];

function element(tag, text, className) {
  const el=document.createElement(tag);
  el.textContent=text;
  if (className) el.className=className;
  return el;
}
function resultRow(row, question, navigate) {
  const item=element("article","","ask-item");
  const info=element("div","");
  const name=row.model && !row.product.includes(row.model) ? row.product+" · "+row.model : row.name;
  const a=element("a",name);
  a.href=siteBase+row.href.slice(1);
  info.append(a,element("span",row.ref));
  for (const line of facts(row,question)) info.append(element("p",line));
  const quote=element("button","Request a Quote","text-link");
  quote.type="button";
  quote.addEventListener("click",()=>{
    navigate(a.href);
    const trigger=document.getElementById(row.ref)?.querySelector("[data-quote]");
    trigger?.focus({preventScroll:true});
    trigger?.click();
  });
  item.append(info,quote);
  return item;
}

export function mountAsk(main,page,navigate) {
  for (const link of main.querySelectorAll('a[href^="mailto:"]')) link.removeAttribute("href");
  const before=page.type==="home" ? main.querySelector(".home-sector") :
    page.type==="products" ? main.querySelector(".catalog-section") : null;
  if (!before) return ()=>{};
  const panel=element("section","","container ask-jaford");
  panel.setAttribute("aria-labelledby","ask-title");
  panel.innerHTML=`<h2 id="ask-title">Ask Jaford</h2>
    <form role="search" aria-label="Ask Jaford">
      <input type="search" required maxlength="320" autocomplete="off" aria-label="Product question" placeholder="Ask about a product or spec">
      <button type="submit">Ask</button>
    </form>
    <div class="ask-examples"></div>
    <div class="ask-response" aria-live="polite" aria-atomic="true" hidden></div>`;
  before.before(panel);
  const input=panel.querySelector("input"), form=panel.querySelector("form");
  const examplesBox=panel.querySelector(".ask-examples"), response=panel.querySelector(".ask-response");
  const submit=panel.querySelector("button");
  const controller=new AbortController();
  for (const question of examples) {
    const suggestion=element("button",question);
    suggestion.type="button";
    suggestion.onclick=()=>{input.value=question;form.requestSubmit();};
    examplesBox.append(suggestion);
  }
  function clear(){
    response.hidden=true;
    response.replaceChildren();
    examplesBox.hidden=false;
  }
  input.oninput=()=>{if (!input.value.trim()) clear();};
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const question=input.value.trim();
    if (!question || submit.disabled) return;
    response.hidden=false;
    examplesBox.hidden=true;
    submit.disabled=true;
    response.textContent="Checking the product catalog…";
    try {
      const {rows,modelEnabled}=await loadProducts();
      const matches=findProducts(rows,question);
      let answer="";
      if (modelEnabled && matches.length) {
        try {
          const res=await fetch(siteBase+"api/ask",{method:"POST",headers:{"Content-Type":"application/json"},
            body:JSON.stringify({question}),signal:controller.signal,redirect:"error"});
          if (res.ok) answer=(await res.json()).answer;
        } catch { /* The catalog remains available without model access. */ }
      }
      if (controller.signal.aborted || input.value.trim()!==question) return clear();
      response.replaceChildren();
      const heading=element("div","","ask-heading");
      const close=element("button","Clear");
      close.type="button";
      close.onclick=()=>{input.value="";clear();input.focus();};
      heading.append(element("strong",answer?"Ask Jaford":"Catalog results"),close);
      response.append(heading);
      if (answer) response.append(element("p",answer,"ask-answer"));
      if (!matches.length) response.append(element("p","No matching product found. Try a product name or JAFORD reference.","ask-answer"));
      for (const row of matches) response.append(resultRow(row,question,navigate));
    } catch {
      response.textContent="The catalog could not be loaded. Please try again.";
      examplesBox.hidden=false;
    } finally {
      submit.disabled=false;
    }
  });
  return ()=>controller.abort();
}
