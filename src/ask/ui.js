import { siteURL } from "../urls.js";
import { productLinks } from "./products.js";

const endpoint = "https://jaford-ask-preview.xiaoqian-ustc.chatgpt.site/api/ask";

function element(tag, text, className) {
  const el=document.createElement(tag);
  el.textContent=text;
  if (className) el.className=className;
  return el;
}
function resultRow(row, navigate) {
  const item=element("article","","ask-item");
  const info=element("div","");
  const a=element("a",row.name);
  a.href=row.href;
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
    413:["Message or conversation too long. Nothing was truncated. Shorten the message or clear this chat.",
      "问题或对话过长，未截断内容。请缩短问题或清空本次对话。",
      "الرسالة أو المحادثة طويلة جدًا. لم يُقتطع أي نص. اختصر الرسالة أو امسح هذه المحادثة."],
    429:["Chat has reached its daily limit. Please contact us directly.","已达今日对话上限，请直接联系我们。","بلغت المحادثة حدها اليومي. يُرجى التواصل معنا مباشرةً."],
    503:["Chat is temporarily unavailable. Please try again later or contact us directly.","对话暂时不可用，请稍后重试或直接联系我们。","المحادثة غير متاحة مؤقتًا. حاول لاحقًا أو تواصل معنا مباشرةً."],
  };
  return (labels[status]||labels[503])[i];
}

export function mountAsk(main,navigate) {
  const before=main.querySelector(".home-sector");
  if (!before) return ()=>{};
  const panel=element("div","","container ask-jaford");
  panel.setAttribute("role","region");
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
    </form>
    <dialog class="ask-notice" aria-labelledby="ask-notice-title" aria-describedby="ask-notice-text">
      <h2 id="ask-notice-title" tabindex="-1" autofocus>Before you send</h2>
      <p id="ask-notice-text">Jaford records every message and reply in this chat, along with your IP address, to review the accuracy and tone of our answers.</p>
      <p>OpenAI processes the conversation to generate replies. Please leave out sensitive information.</p>
      <details>
        <summary>Chat privacy</summary>
        <p>We also store timestamps and product references. We review retention after 90 days. Records are not automatically deleted. New chat ends this session without deleting saved messages.</p>
        <p>For access, withdrawal or deletion, email <a href="mailto:info@jaford.com">info@jaford.com</a> with the approximate chat time. Hosting providers may keep separate network logs.</p>
      </details>
      <p>Prefer not to record a chat? <a class="ask-direct" href="${siteURL("/contact")}">Contact us directly</a>.</p>
      <div class="ask-actions">
        <button type="button" class="ask-cancel">Cancel</button>
        <button type="button" class="ask-agree">Agree and send</button>
      </div>
    </dialog>`;
  before.before(panel);
  const input=panel.querySelector("textarea"),form=panel.querySelector("form");
  const submit=form.querySelector("button"),clear=panel.querySelector(".ask-clear");
  const response=panel.querySelector(".ask-response");
  const history=[];
  const notice=panel.querySelector(".ask-notice");
  let session,sequence=0;
  notice.querySelector(".ask-cancel").onclick=()=>notice.close();
  notice.querySelector(".ask-agree").onclick=()=>{
    if(!notice.open || request)return;
    notice.close();
    session=crypto.randomUUID();
    form.requestSubmit();
  };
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
    session=undefined;
    sequence=0;
    response.replaceChildren();
    input.value="";
    resize();
    input.focus();
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    const question=input.value;
    if(!question.trim()||request)return;
    if(!session){
      if(!notice.open){
        notice.querySelector("details").open=false;
        notice.showModal();
        notice.scrollTop=0;
      }
      return;
    }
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
      const recording={consent:"review-v1",session,turn:++sequence};
      const res=await fetch(endpoint,{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({mode:"full",question,history,recording}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(125000)]),redirect:"error"});
      status=res.status;
      if(!res.ok)throw Error();
      const {answer,refs}=await res.json();
      if(typeof answer!=="string" || !answer.trim() || !Array.isArray(refs))throw Error();
      if(controller.signal.aborted)return;
      history.push({question,answer});
      message.textContent=answer;
      message.classList.remove("ask-waiting");
      message.removeAttribute("aria-label");
      if(refs.length)for(const row of productLinks(refs))turn.append(resultRow(row,navigate));
    }catch{
      if(controller.signal.aborted)return;
      failed={q:question,turn};
      message.classList.remove("ask-waiting");
      message.removeAttribute("aria-label");
      message.textContent=errorLabel(status,question);
      if(status!==400 && status!==413) {
        const contact=element("a","Contact Us","ask-contact");
        contact.href=siteURL("/contact");
        message.append(contact);
      }
      if(!input.value){
        input.value=question;
        resize();
      }
    }finally{
      if(!controller.signal.aborted){
        request=null;
        refresh();
        // Start at the answer when a long question pushes it below the visible area.
        const start=turn.offsetHeight>response.clientHeight ? message.offsetTop : turn.offsetTop;
        response.scrollTop=Math.min(start,response.scrollHeight-response.clientHeight);
      }
    }
  };
  return ()=>{ notice.close(); request?.abort(); };
}
