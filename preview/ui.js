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

function errorLabel(status,question) {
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
  return (labels[status]||labels[503])[i];
}

export function mountAsk(main,page,navigate) {
  for (const link of main.querySelectorAll('a[href^="mailto:"]')) link.removeAttribute("href");
  const before=page.type==="home" ? main.querySelector(".home-sector") :
    page.type==="products" ? main.querySelector(".catalog-section") : null;
  if (!before) return ()=>{};
  const panel=element("section","","container ask-jaford");
  panel.setAttribute("aria-labelledby","ask-title");
  panel.innerHTML=`<div class="ask-heading">
      <h2 id="ask-title">Ask Jaford</h2>
      <button type="button" class="ask-clear" hidden>New chat</button>
    </div>
    <div class="ask-response" role="log" aria-label="Conversation" aria-relevant="additions text" hidden></div>
    <form aria-label="Ask Jaford">
      <svg class="ask-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 18a8 8 0 0 1-2.5-5.9C2.5 7.1 6.6 3.5 12 3.5s9.5 3.6 9.5 8.6-4.1 8.4-9.5 8.4c-1.3 0-2.6-.2-3.9-.7L3.5 21z"/>
        <path d="M8 12h.1m3.85 0h.1m3.85 0h.1" stroke-width="2.4"/>
      </svg>
      <textarea rows="1" dir="auto" required autocomplete="off" enterkeyhint="send" aria-label="Your message" placeholder="How can we help?"></textarea>
      <button type="submit" aria-label="Send message" disabled>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 19V5m-6.5 6.5L12 5l6.5 6.5"/>
        </svg>
      </button>
    </form>`;
  before.before(panel);
  const input=panel.querySelector("textarea"),form=panel.querySelector("form");
  const submit=form.querySelector("button"),clear=panel.querySelector(".ask-clear");
  const response=panel.querySelector(".ask-response");
  const history=[];
  let request, failed;
  function refresh() {
    response.hidden=clear.hidden=!response.childElementCount;
    submit.disabled=!!request||!input.value.trim();
  }
  function resize() {
    input.style.height="auto";
    input.style.height=input.scrollHeight+"px";
    refresh();
  }
  input.addEventListener("input",resize);
  input.addEventListener("keydown",event=>{
    // Some IMEs report Enter with keyCode 229 while confirming the final character.
    if(event.key!=="Enter"||event.shiftKey||event.isComposing||event.keyCode===229)return;
    event.preventDefault();
    if(!submit.disabled)form.requestSubmit();
  });
  clear.onclick=()=>{
    request?.abort();
    request=failed=null;
    history.length=0;
    response.replaceChildren();
    input.value="";
    resize();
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
    const message=element("p","","ask-answer");
    prompt.dir=message.dir="auto";
    message.setAttribute("aria-label","Waiting for a reply");
    message.classList.add("ask-waiting");
    for(let i=0;i<3;i++)message.append(element("span",""));
    turn.append(prompt,message);
    if(failed?.q===question)failed.turn.remove();
    failed=null;
    response.append(turn);
    resize();
    response.scrollTop=response.scrollHeight;
    form.scrollIntoView({block:"nearest"});
    let status;
    try {
      if(question.length>8000){status=413;throw Error();}
      const res=await fetch(siteBase+"api/ask",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({mode:"full",question,history}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(125000)]),redirect:"error"});
      status=res.status;
      if(!res.ok)throw Error();
      const {answer,refs}=await res.json();
      if(!answer || !Array.isArray(refs))throw Error();
      if(controller.signal.aborted)return;
      history.push({question,answer});
      message.textContent=answer;
      message.classList.remove("ask-waiting");
      message.removeAttribute("aria-label");
      if(refs.length){
        const catalog=await loadProducts().catch(()=>null);
        if(controller.signal.aborted)return;
        for(const row of catalog?.rows||[])if(refs.includes(row.ref))turn.append(resultRow(row,navigate));
      }
    }catch{
      if(controller.signal.aborted)return;
      failed={q:question,turn};
      message.classList.remove("ask-waiting");
      message.removeAttribute("aria-label");
      message.textContent=errorLabel(status,question);
      if(!input.value){
        input.value=question;
        resize();
      }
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
