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
function resultRow(row, navigate) {
  const item=element("article","","ask-item");
  const info=element("div","");
  const name=row.model && !row.product.includes(row.model) ? row.product+" · "+row.model : row.name;
  const a=element("a",name);
  a.href=siteBase+row.href.slice(1);
  info.append(a,element("span",row.ref));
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
    <div class="ask-options"><span>Full catalog</span><small class="ask-model" role="status"></small></div>
    <div class="ask-response" role="log" aria-label="Conversation" hidden></div>
    <form aria-label="Ask Jaford">
      <input type="text" dir="auto" required autocomplete="off" aria-label="Your question" placeholder="What are you working on?">
      <button type="submit">Ask</button>
    </form>
    <div class="ask-examples"></div>`;
  before.before(panel);
  const input=panel.querySelector("input"),form=panel.querySelector("form");
  const examplesBox=panel.querySelector(".ask-examples"),modelLabel=panel.querySelector(".ask-model");
  const submit=form.querySelector("button"),clear=panel.querySelector(".ask-heading button");
  const response=panel.querySelector(".ask-response");
  const history=[];
  let request, failed;
  function refresh() {
    response.hidden=clear.hidden=!response.childElementCount;
    examplesBox.hidden=!clear.hidden;
    submit.disabled=!!request;
  }
  refresh();
  // Read the authenticated model choice without sending a question or blocking the form.
  fetch(siteBase+"api/ask/models",{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)})
    .then(res=>res.json())
    .then(data=>{
      const id=modelId(data?.model);
      modelLabel.textContent=id||"Model access unconfirmed";
    })
    .catch(()=>{modelLabel.textContent="Model access unconfirmed";});
  for(const question of examples){
    const suggestion=element("button",question);
    suggestion.type="button";
    suggestion.onclick=()=>{input.value=question;form.requestSubmit();};
    examplesBox.append(suggestion);
  }
  clear.onclick=()=>{
    request?.abort();
    request=failed=null;
    history.length=0;
    response.replaceChildren();
    input.value="";
    refresh();
    input.focus();
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    const question=input.value;
    if(!question.trim()||request)return;
    const controller=request=new AbortController();
    input.value="";
    const turn=element("article","","ask-turn");
    const prompt=element("p",question,"ask-question");
    const message=element("p","…","ask-answer");
    prompt.dir=message.dir="auto";
    turn.append(prompt,message);
    if(failed?.q===question)failed.turn.remove();
    failed=null;
    response.append(turn);
    refresh();
    response.scrollTop=response.scrollHeight;
    let status,stage;
    try {
      if(question.length>8000){status=413;throw Error();}
      const res=await fetch(siteBase+"api/ask",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({mode:"full",question,history}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(125000)]),redirect:"error"});
      status=res.status;
      if(!res.ok){
        if(status===503)stage=(await res.json())?.error;
        throw Error();
      }
      const {answer,refs,model,usage}=await res.json();
      if(!answer || !Array.isArray(refs))throw Error();
      if(controller.signal.aborted)return;
      history.push({question,answer});
      message.textContent=answer;
      if(modelId(model))modelLabel.textContent=modelId(model);
      const line=usageLine(model,usage);
      if(line)turn.append(element("small",line,"ask-note ask-usage"));
      if(refs.length){
        const catalog=await loadProducts().catch(()=>null);
        for(const row of catalog?.rows||[])if(refs.includes(row.ref))turn.append(resultRow(row,navigate));
      }
    }catch{
      if(controller.signal.aborted)return;
      failed={q:question,turn};
      message.textContent=errorLabel(status,question,stage);
    }finally{
      if(!controller.signal.aborted){
        request=null;
        refresh();
        response.scrollTop=Math.min(turn.offsetTop,response.scrollHeight-response.clientHeight);
      }
    }
  };
  return ()=>request?.abort();
}
