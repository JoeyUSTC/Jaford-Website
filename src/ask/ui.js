import {siteURL} from "../urls.js";
import {contactEmail} from "../contact-presence.js";
import {emailCard} from "./handoff.js";
import {productLinks} from "./products.js";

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
  a.addEventListener("click",event=>{
    if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    navigate(a.href);
  });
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

const glyph=(shapes,size=24)=>`<svg aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">${shapes}</svg>`;
const bubble=glyph('<path d="M17 14.6A9.2 9.2 0 0 1 10.6 17c-1.4 0-2.5-.2-3.7-.6L2 18l1.6-4.5A6.4 6.4 0 0 1 2 9.4C2 5.3 5.9 2.2 10.6 2.2S19 5.3 19 9.4a7 7 0 0 1-2 5.2Z"/><path d="M21.5 10.8q1.9 3.9-.8 7.2l1.1 3.8-4-1.3a8.6 8.6 0 0 1-7-.8"/><path stroke-width="2.3" d="M6.8 9.6h.01m3.7 0h.01m3.7 0h.01"/>',26);
const fresh=glyph('<path d="M12 4H6a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11a3 3 0 0 0 3-3v-6M10 11l8-8a2 2 0 1 1 3 3l-8 8-4 1z"/>',20);
const hide=glyph('<path d="M5 12h14"/>',21);
const paper=glyph('<path d="M21.4 2.8 3 10.5l7.5 3 3 7.5 7.9-18.2ZM10.5 13.5 21 3.2"/>',21);

// Suggestions only populate an editable draft. The visitor chooses when to send.
const suggestions=[
  {name:"Get a price and lead time",draft:"What details do you need to quote a price and lead time?"},
  {name:"Skip electrode coating",image:"electrode-sheets",draft:"I want to skip the electrode coating step. What options do you have?"},
  {name:"Find a dry pouch cell",image:"battery-cells",draft:"Can I test my own electrolyte in a dry pouch cell?"}
];
const picture=ex=>!ex.image
  ? `<span class="jf-mail-icon">${glyph('<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',23)}</span>`
  : `<img loading="lazy" src="${siteURL()}images/battery-groups/${ex.image}-320.webp" alt="" width="48" height="48">`;

export function mountAsk(navigate){
  const wide=window.matchMedia("(min-width: 701px)");
  const root=document.createElement("div");
  root.id="jf-assist";
  root.innerHTML=`
    <button type="button" class="jf-launch" aria-haspopup="dialog" aria-controls="jf-chat" hidden>${bubble}Ask Jaford</button>
    <dialog id="jf-chat" aria-labelledby="jf-title">
      <header class="jf-head">
        <span class="jf-signet">${bubble}</span>
        <div><h2 id="jf-title">Ask Jaford</h2><span>AI assistant</span></div>
        <button type="button" class="jf-clear" aria-label="New chat" title="New chat" hidden>${fresh}</button>
        <button type="button" class="jf-min" aria-label="Minimize chat" title="Minimize chat" autofocus>${hide}</button>
      </header>
      <div class="jf-thread">
        <section class="jf-hello">
          <h3>What are you working on?</h3>
          <p>Tell me about your experiment or ask about a product.</p>
          <div class="jf-samples">
            <h4>Start with a question</h4>
            ${suggestions.map((ex,i)=>`<button type="button" data-draft="${i}">${picture(ex)}<span>${ex.name}</span>${glyph('<path d="M4 6h16v11H9l-5 4zM8 10h8M8 13h4"/>',18)}</button>`).join("")}
          </div>
        </section>
        <div role="log" aria-label="Conversation" class="jf-log"></div>
      </div>
      <div class="jf-bottom">
        <form class="jf-compose">
          <textarea aria-label="Your message" aria-describedby="jf-notice" dir="auto" placeholder="Type your question…" enterkeyhint="send" autocomplete="off" rows="1" required></textarea>
          <button type="submit" disabled aria-label="Send message">${paper}</button>
        </form>
        <div class="jf-foot">
          <p><span id="jf-notice">We record your chat and IP address to improve our replies.</span>
            <button type="button" class="jf-more" aria-expanded="false" aria-controls="jf-details">Privacy</button></p>
          <div id="jf-details" hidden tabindex="0">
            <p>OpenAI processes messages to generate replies. Jaford stores all questions and replies, IP addresses, times and product references for quality review. Please leave out sensitive information.</p>
            <p>We review retention after 90 days. Starting a new chat does not delete records. For access, deletion or help without using chat, email <a href="mailto:${contactEmail}">${contactEmail}</a>.</p>
          </div>
        </div>
      </div>
    </dialog>`;
  document.body.append(root);
  const get=s=>root.querySelector(s);
  const panel=get("#jf-chat"),launch=get(".jf-launch"),min=get(".jf-min"),clear=get(".jf-clear");
  const input=get("textarea"),form=get("form"),send=get('[type=submit]'),thread=get(".jf-thread"),log=get(".jf-log"),hello=get(".jf-hello"),more=get(".jf-more"),details=get("#jf-details");
  const history=[];
  let session, sequence=0, request, failed, unread;
  let starter=null,observer=null,seen=false,origin=null;
  const entry=document.createElement("button");
  entry.type="button";
  entry.setAttribute("aria-haspopup","dialog");
  entry.setAttribute("aria-controls","jf-chat");
  entry.innerHTML=`<span class="jf-brand">${bubble}</span><span class="jf-name">Ask Jaford</span>
    <span class="jf-hint">Get help with products, specifications and custom projects.</span>
    <span class="jf-go">Start chat</span>`;
  const label=entry.querySelector(".jf-go");
  const refresh=()=>{
    const active=!!(log.childElementCount||input.value.trim());
    clear.hidden=!active;
    label.textContent=panel.open?"Minimize":active?"Resume chat":"Start chat";
    launch.hidden=seen||panel.open;
    entry.setAttribute("aria-expanded",String(panel.open));
    send.disabled=!!request||!input.value.trim();
    get(".jf-samples").hidden=active;
    document.body.classList.toggle("jf-mobile",panel.open&&!wide.matches);
  };
  function resize(){
    input.style.height='auto';
    input.style.height=Math.min(112,input.scrollHeight)+'px';
    refresh();
  }
  function viewport(){
    const view=window.visualViewport;
    if(!view||wide.matches||!panel.open)return;
    panel.style.setProperty("--chat-height",view.height+"px");
    panel.style.setProperty("--chat-top",view.offsetTop+"px");
  }
  function show(){
    if(panel.open||root.hidden)return;
    origin=document.activeElement;
    if(wide.matches) panel.show(); else panel.showModal();
    resize();
    viewport();
    if(wide.matches && matchMedia("(pointer:fine)").matches)input.focus({preventScroll:true});
    else min.focus({preventScroll:true});
    if(unread) reveal(unread);
  }
  function minimize(focus=true){
    setDetails(false);
    if(!panel.open)return;
    panel.close();
    refresh();
    if(focus){
      const dest=origin?.isConnected && origin!==document.body && origin.getClientRects().length ? origin : seen ? entry : launch;
      dest.focus({preventScroll:true});
    }
  }
  function setDetails(expanded){
    details.hidden=!expanded;
    more.setAttribute("aria-expanded",String(expanded));
    more.textContent=expanded?"Hide details":"Privacy";
    if(expanded)details.scrollTop=0;
  }
  more.onclick=()=>setDetails(details.hidden);
  entry.onclick=()=>panel.open?minimize():show();
  launch.onclick=show;
  min.onclick=()=>minimize();
  panel.addEventListener("cancel",e=>{e.preventDefault();minimize()});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&wide.matches&&panel.open&&!document.querySelector("dialog:modal")){
      e.preventDefault();minimize();
    }
  });
  wide.addEventListener('change',()=>{ if(panel.open){minimize(false);show();} });
  window.visualViewport?.addEventListener('resize',viewport);
  window.visualViewport?.addEventListener('scroll',viewport);
  input.oninput=resize;
  input.onkeydown=e=>{
    if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){
      e.preventDefault(); if(!send.disabled)form.requestSubmit();
    }
  };
  for(const button of root.querySelectorAll("[data-draft]")){
    button.onclick=()=>{
      if(input.value.trim() || request)return;
      input.value=suggestions[Number(button.dataset.draft)].draft;
      input.focus({preventScroll:true});
      resize();
    };
  }
  clear.onclick=()=>{
    request?.abort();
    request=failed=unread=null;
    history.length=0;
    session=undefined;
    sequence=0;
    setDetails(false);
    input.value="";
    hello.hidden=false;
    log.replaceChildren();
    thread.scrollTop=0;
    resize();
    if(wide.matches)input.focus({preventScroll:true});
  };

  // Keep long replies readable, including a reply arriving while the chat is minimized.
  function reveal(turn){
    if(!panel.open){unread=turn;return;}
    unread=null;
    const reply=turn.querySelector(".jf-answer");
    const start=turn.offsetHeight>thread.clientHeight ? (reply.hidden?turn.querySelector(".jf-email"):reply) : turn;
    thread.scrollTop=Math.max(0,start.offsetTop-12);
  }
  form.onsubmit=async event=>{
    event.preventDefault();
    const question=input.value;
    if(!panel.open||!question.trim()||request)return;
    setDetails(false);
    const controller=request=new AbortController();
    hello.hidden=true;
    input.value="";
    const turn=element("article","","jf-turn");
    const prompt=element("p",question,"jf-user");
    const message=element("p","","jf-answer ask-waiting");
    prompt.dir=message.dir="auto";
    message.setAttribute("aria-label","Waiting for a reply");
    for(let i=0;i<3;i++)message.append(element("span",""));
    turn.append(prompt,message);
    if(failed?.q===question)failed.turn.remove();
    failed=null;
    log.append(turn);
    resize();
    thread.scrollTop=thread.scrollHeight;
    let status;
    try{
      if(question.length>8000){status=413;throw Error();}
      session??=crypto.randomUUID();
      // Inline notification, never an assertion of the old affirmative opt-in.
      const recording={notice:"notice-v2",session,turn:++sequence};
      const res=await fetch(endpoint,{
        method:"POST",credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({mode:"full",question,history,recording}),
        signal:AbortSignal.any([controller.signal,AbortSignal.timeout(125000)])
      });
      status=res.status;
      if(!res.ok)throw Error();
      const {answer,refs,handoff}=await res.json();
      if(typeof answer!=="string" || !answer.trim() || !Array.isArray(refs))throw Error();
      if(controller.signal.aborted)return;
      const rows=productLinks(refs);
      history.push({question,answer});
      const hasAddress=answer.trimEnd().toLowerCase().endsWith(contactEmail);
      message.textContent=hasAddress?answer.trimEnd().slice(0,-contactEmail.length).trimEnd():answer;
      message.hidden=!message.textContent;
      if(handoff===true||hasAddress)turn.append(emailCard());
      for(const row of rows)turn.append(resultRow(row,navigate));
    }catch{
      if(controller.signal.aborted)return;
      failed={q:question,turn};
      message.textContent=errorLabel(status,question);
      if(status!==400 && status!==413)turn.append(emailCard());
      if(!input.value)input.value=question;
    }finally{
      if(!controller.signal.aborted){
        request=null;
        message.classList.remove("ask-waiting");
        message.removeAttribute("aria-label");
        resize();
        reveal(turn);
      }
    }
  };
  document.addEventListener("click",e=>{
    if(!panel.open||root.contains(e.target)||entry.contains(e.target))return;
    if(e.target.closest("[data-quote], [data-spec-id], [data-inquiry], .menu-toggle, .simple-contact-form"))minimize(false);
  },true);
  return {show,place(main,page){
    minimize(false);
    observer?.disconnect();entry.remove();seen=false;
    root.hidden=page.type==="owner";
    starter=page.type==="home"?main.querySelector(".scale-intro"):page.type==="contact"?main.querySelector("#contact h1"):null;
    if(starter){
      entry.className=page.type==="home"?"container jf-starter":"jf-starter jf-inline";
      entry.querySelector(".jf-hint").textContent=page.type==="home"?"Ask about products, specifications or a custom project.":"Have a product question? Ask here or use the form below.";
      starter.after(entry);
      const box=entry.getBoundingClientRect();
      seen=box.bottom>0&&box.top<innerHeight;
      observer=new IntersectionObserver(([item])=>{seen=item.intersectionRatio>=0.45;refresh()},{threshold:[0,0.45,1]});
      observer.observe(entry);
    }
    refresh();
  }};
}
