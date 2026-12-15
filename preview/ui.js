import {guide} from "./guide.js";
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
const examples=["What can you do?", "I’m developing a sodium-ion pouch cell", "Compare JF-RC-236 and JF-RC-237"];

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
  panel.innerHTML=`<div class="ask-heading"><h2 id="ask-title">Ask Jaford</h2><button type="button" hidden>Clear</button></div>
    <div class="ask-response" role="log" aria-label="Conversation" hidden></div>
    <form aria-label="Ask Jaford">
      <input type="text" required maxlength="800" autocomplete="off" aria-label="Your question" placeholder="What are you working on?">
      <button type="submit">Ask</button>
    </form>
    <div class="ask-examples"></div>`;
  before.before(panel);
  const input=panel.querySelector("input"),form=panel.querySelector("form");
  const examplesBox=panel.querySelector(".ask-examples"),response=panel.querySelector(".ask-response");
  const submit=form.querySelector("button"),clear=panel.querySelector(".ask-heading button");
  const history=[];
  let request;
  for(const question of examples){
    const suggestion=element("button",question);
    suggestion.type="button";
    suggestion.onclick=()=>{input.value=question;form.requestSubmit();};
    examplesBox.append(suggestion);
  }
  clear.onclick=()=>{
    request?.abort();
    history.length=0;
    response.replaceChildren();
    response.hidden=clear.hidden=true;
    examplesBox.hidden=submit.disabled=false;
    input.value="";
    input.focus();
  };
  let failed;
  form.onsubmit=async event=>{
    event.preventDefault();
    const question=input.value.trim();
    if(!question||submit.disabled)return;
    const controller=request=new AbortController();
    response.hidden=clear.hidden=false;
    examplesBox.hidden=submit.disabled=true;
    input.value="";
    const turn=element("article","","ask-turn");
    const message=element("p","…","ask-answer");
    turn.append(element("p",question,"ask-question"),message);
    if(failed?.q===question)failed.turn.remove();
    failed=null;
    response.append(turn);
    response.scrollTop=response.scrollHeight;
    const cn=/[\u4e00-\u9fff]/.test(question);
    let status;
    try {
      const res=await fetch(siteBase+"api/ask",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({question,history}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)]),redirect:"error"});
      status=res.status;
      if(!res.ok)throw Error();
      const {answer,refs}=await res.json();
      if(!answer || !Array.isArray(refs))throw Error();
      if(controller.signal.aborted)return;
      history.push({question,answer});
      if(history.length>4) history.shift();
      message.textContent=answer;
      if(refs.length){
        const catalog=await loadProducts().catch(()=>null);
        for(const row of catalog?.rows||[])if(refs.includes(row.ref))turn.append(resultRow(row,question,navigate));
      }
    }catch{
      if(controller.signal.aborted)return;
      failed={q:question,turn};
      const help=guide(question,history.at(-1)?.question);
      const catalog=help?null:await loadProducts().catch(()=>null);
      const rows=catalog?findProducts(catalog.rows,question):[];
      const label=status===429?(cn?"已达今日预览上限":"Daily preview limit reached"):
        status===403?(cn?"请重新登录预览站":"Please sign in again"):
        (cn?"AI 暂不可用":"AI unavailable");
      if(help||rows.length){
        message.textContent=help;
        if(help && history.at(-1)?.question!==question){
          history.push({question,answer:help});
          if(history.length>4) history.shift();
        }
        turn.append(element("small",label+(cn?" · 官网资料":" · Website information"),"ask-note"));
        for(const row of rows)turn.append(resultRow(row,question,navigate));
      }else{
        message.textContent=label+(cn?"。你可以继续浏览产品目录，或稍后再试。":". Browse the catalog or try again later.");
      }
    }finally{
      if(!controller.signal.aborted){
        submit.disabled=false;
        while(response.children.length>8)response.firstElementChild.remove();
        response.scrollTop=Math.min(turn.offsetTop,response.scrollHeight-response.clientHeight);
      }
    }
  };
  return ()=>request?.abort();
}
