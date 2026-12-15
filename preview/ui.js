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
function resultRow(row, question, navigate, keyword) {
  const item=element("article","","ask-item");
  const info=element("div","");
  const name=row.model && !row.product.includes(row.model) ? row.product+" · "+row.model : row.name;
  const a=element("a",name);
  a.href=siteBase+row.href.slice(1);
  info.append(a,element("span",row.ref));
  if (keyword) for (const line of facts(row,question)) info.append(element("p",line));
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

function modelId(model) {
  return typeof model==="string" && /^gpt-[\w.-]+$/.test(model)?model:"";
}

// Show only returned counters. Cached and reasoning tokens are subsets of the totals.
function usageLine(model, usage) {
  const parts=[];
  if(modelId(model))parts.push(model);
  const count=(n,label)=>Number.isSafeInteger(n) && n>=0 ? n.toLocaleString("en-US")+" "+label : "";
  const group=(total,label,subset,name)=>{
    const main=count(total,label), detail=count(subset,name);
    if(main)parts.push(main+(detail?" ("+detail+")":""));
  };
  group(usage?.input_tokens,"input",usage?.input_tokens_details?.cached_tokens,"cached");
  group(usage?.output_tokens,"output",usage?.output_tokens_details?.reasoning_tokens,"reasoning");
  return parts.join(" · ");
}

function errorLabel(status,question,stage) {
  const i=/\p{Script=Arabic}/u.test(question)?2:/\p{Script=Han}/u.test(question)?1:0;
  const labels={
    400:["Please check your message and try again.","请检查问题后重试。","يرجى مراجعة رسالتك وإعادة المحاولة."],
    403:["Please sign in to the preview again.","请重新登录预览站。","يرجى تسجيل الدخول إلى المعاينة من جديد."],
    413:["Message or conversation too long. Nothing was truncated. Shorten the message or clear this chat.",
      "问题或对话过长，未截断内容。请缩短问题或清空本次对话。",
      "الرسالة أو المحادثة طويلة جدًا. لم يُقتطع أي نص. اختصر الرسالة أو امسح هذه المحادثة."],
    429:["Daily preview limit reached. Try again after midnight UTC.","已达今日预览上限，请在 UTC 零点后重试。","بلغت الحد اليومي للمعاينة. حاول مجددًا بعد منتصف الليل بتوقيت UTC."],
    503:["AI unavailable. Please try again later.","AI 暂不可用，请稍后再试。","المساعد غير متاح حاليًا. حاول مرة أخرى لاحقًا."],
  };
  const code=status===503&&typeof stage==="string"&&/^[a-z_]{1,40}$/.test(stage)?" ("+stage+")":"";
  return (labels[status]||labels[503])[i]+code;
}

export function mountAsk(main,page,navigate) {
  for (const link of main.querySelectorAll('a[href^="mailto:"]')) link.removeAttribute("href");
  const before=page.type==="home" ? main.querySelector(".home-sector") :
    page.type==="products" ? main.querySelector(".catalog-section") : null;
  if (!before) return ()=>{};
  const panel=element("section","","container ask-jaford");
  panel.setAttribute("aria-labelledby","ask-title");
  panel.innerHTML=`<div class="ask-heading"><h2 id="ask-title">Ask Jaford</h2><button type="button" hidden>Clear</button></div>
    <div class="ask-options">
      <div class="ask-modes" role="group" aria-label="Answer mode">
        <button type="button" data-mode="full" aria-pressed="true">Full catalog</button>
        <button type="button" data-mode="keyword" aria-pressed="false">Keywords · Luna</button>
      </div>
      <small class="ask-model" role="status"></small>
    </div>
    <form aria-label="Ask Jaford">
      <input type="text" dir="auto" required autocomplete="off" aria-label="Your question" placeholder="What are you working on?">
      <button type="submit">Ask</button>
    </form>
    <div class="ask-examples"></div>`;
  before.before(panel);
  const input=panel.querySelector("input"),form=panel.querySelector("form");
  const examplesBox=panel.querySelector(".ask-examples"),modelLabel=panel.querySelector(".ask-model");
  const submit=form.querySelector("button"),clear=panel.querySelector(".ask-heading button");
  // Keep drafts, visible turns, successful history and pending requests separate and in memory.
  const chats=[];
  let active;
  function refresh() {
    for(const chat of chats){
      chat.button.setAttribute("aria-pressed",String(chat===active));
      chat.response.hidden=chat!==active||!chat.response.childElementCount;
    }
    clear.hidden=active.response.hidden;
    examplesBox.hidden=!clear.hidden;
    submit.disabled=!!active.request;
    modelLabel.hidden=active.mode!=="full";
  }
  for(const button of panel.querySelectorAll("[data-mode]")){
    const response=element("div","","ask-response");
    response.setAttribute("role","log");
    response.setAttribute("aria-label",button.textContent+" conversation");
    form.before(response);
    const chat={button,response,mode:button.dataset.mode,history:[],draft:""};
    chats.push(chat);
    button.onclick=()=>{
      if(chat===active)return;
      if(active){
        active.draft=input.value;
        active.scroll=active.response.scrollTop;
      }
      active=chat;
      if(chat.mode==="keyword")input.maxLength=800;
      else input.removeAttribute("maxlength");
      input.value=chat.draft;
      refresh();
      response.scrollTop=chat.scroll??response.scrollHeight;
    };
  }
  chats[0].button.onclick();
  // Read the authenticated model choice without sending a question or blocking the form.
  fetch(siteBase+"api/ask/models",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)})
    .then(res=>res.json())
    .then(data=>{
      const id=modelId(data?.model);
      modelLabel.textContent=id?(id==="gpt-6.3-astra"?id:id+" · GPT-6.3 Astra not listed"):"Model access unconfirmed";
    })
    .catch(()=>{modelLabel.textContent="Model access unconfirmed";});
  for(const question of examples){
    const suggestion=element("button",question);
    suggestion.type="button";
    suggestion.onclick=()=>{input.value=question;form.requestSubmit();};
    examplesBox.append(suggestion);
  }
  clear.onclick=()=>{
    active.request?.abort();
    active.request=active.failed=null;
    active.history.length=0;
    active.response.replaceChildren();
    input.value=active.draft="";
    refresh();
    input.focus();
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    const chat=active;
    const {mode,response,history}=chat;
    const keyword=mode==="keyword";
    const question=keyword?input.value.trim():input.value;
    if(!question.trim()||chat.request)return;
    const controller=chat.request=new AbortController();
    input.value="";
    const turn=element("article","","ask-turn");
    const prompt=element("p",question,"ask-question");
    const message=element("p","…","ask-answer");
    prompt.dir=message.dir="auto";
    turn.append(prompt,message);
    if(chat.failed?.q===question)chat.failed.turn.remove();
    chat.failed=null;
    response.append(turn);
    refresh();
    response.scrollTop=response.scrollHeight;
    let status,stage;
    try {
      if(!keyword&&question.length>8000){status=413;throw Error();}
      const res=await fetch(siteBase+"api/ask",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({mode,question,history}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(keyword?25000:125000)]),redirect:"error"});
      status=res.status;
      if(!res.ok){
        if(status===503)stage=(await res.json())?.error;
        throw Error();
      }
      const {answer,refs,model,usage}=await res.json();
      if(!answer || !Array.isArray(refs))throw Error();
      if(controller.signal.aborted)return;
      history.push({question,answer});
      if(keyword&&history.length>4)history.shift();
      message.textContent=answer;
      if(!keyword&&modelId(model))modelLabel.textContent=modelId(model);
      const line=usageLine(model,usage);
      if(line)turn.append(element("small",line,"ask-note ask-usage"));
      if(refs.length){
        const catalog=await loadProducts().catch(()=>null);
        for(const row of catalog?.rows||[])if(refs.includes(row.ref))turn.append(resultRow(row,question,navigate,keyword));
      }
    }catch{
      if(controller.signal.aborted)return;
      chat.failed={q:question,turn};
      const label=errorLabel(status,question,stage);
      message.textContent=label;
      // Only the original keyword comparison can show labelled static website help.
      if(!keyword)return;
      const help=guide(question,history.at(-1)?.question);
      const catalog=help?null:await loadProducts().catch(()=>null);
      if(controller.signal.aborted)return;
      const rows=catalog?findProducts(catalog.rows,question):[];
      if(help||rows.length){
        message.textContent=help;
        if(help && history.at(-1)?.question!==question){
          history.push({question,answer:help});
          if(history.length>4) history.shift();
        }
        const note=/\p{Script=Arabic}/u.test(question)?"معلومات الموقع":/\p{Script=Han}/u.test(question)?"官网资料":"Website information";
        turn.append(element("small",label+" · "+note,"ask-note"));
        for(const row of rows)turn.append(resultRow(row,question,navigate,keyword));
      }
    }finally{
      if(!controller.signal.aborted){
        chat.request=null;
        if(keyword)while(response.children.length>8)response.firstElementChild.remove();
        if(active===chat){
          refresh();
          response.scrollTop=Math.min(turn.offsetTop,response.scrollHeight-response.clientHeight);
        }else chat.scroll=null;
      }
    }
  };
  return ()=>{for(const chat of chats)chat.request?.abort();};
}
