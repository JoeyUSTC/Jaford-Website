// Both contact forms share one delivery path. Never persist customer text to disk.
let turnstileLoader;
function loadTurnstile() {
  if (!turnstileLoader) {
    turnstileLoader = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      const fail = () => {
        clearTimeout(timer);
        script.remove();
        turnstileLoader = undefined;
        reject(new Error("Verification unavailable"));
      };
      const timer = setTimeout(fail, 12000);
      script.onerror = fail;
      script.onload = () => {
        clearTimeout(timer);
        if (window.turnstile) resolve(window.turnstile);
        else fail();
      };
      document.head.append(script);
    });
  }
  return turnstileLoader;
}

async function verify(container, sitekey, signal) {
  const api = await loadTurnstile();
  signal.throwIfAborted();
  let widget;
  try {
    return await new Promise((resolve, reject) => {
      signal.addEventListener("abort", reject, {once:true});
      widget = api.render(container, {
        sitekey, action:"enquiry", theme:"light", appearance:"interaction-only", retry:"never",
        size:container.clientWidth < 300 ? "compact" : "flexible",
        callback:resolve, "error-callback":reject, "timeout-callback":reject, "expired-callback":reject,
      });
    });
  } finally {
    if (widget !== undefined) api.remove(widget);
  }
}

export function bindContact(source, openDraft) {
  const config = document.querySelector('meta[name="jaford-contact"]');
  const button = source.querySelector('[type="submit"]');
  let busy = false, previous, requestId, controller;
  const message = document.createElement("p");
  const challenge = document.createElement("div");
  const fallback = document.createElement("button");
  const showDraft = () => {
    if (valid()) openDraft(source, Object.fromEntries(new FormData(source)));
  };
  const canSend = config && window.crypto?.randomUUID && window.AbortSignal?.timeout && window.AbortSignal?.any;
  if (canSend) {
    button.textContent = "Send enquiry";
    message.className = "delivery-status";
    message.setAttribute("role", "status");
    fallback.type = "button";
    fallback.className = "text-link";
    fallback.textContent = "Prepare email instead";
    fallback.hidden = true;
    fallback.addEventListener("click", showDraft);
    button.before(challenge);
    button.after(message, fallback);
  }

  function valid() {
    const {name, enquiry} = source.elements;
    name.setCustomValidity(name.value.trim() ? "" : "Please enter your name.");
    enquiry.setCustomValidity(enquiry.value.trim().length >= 10 ? "" : "Please describe your enquiry in at least 10 characters.");
    return source.reportValidity();
  }
  source.addEventListener("input", event => {
    event.target.setCustomValidity("");
    if (!busy) {
      message.textContent = "";
      button.disabled = false;
    }
  });
  source.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    if (!canSend) return showDraft();
    if (!valid()) return;
    const {name, email, enquiry} = Object.fromEntries(new FormData(source));
    const fields = {name:name.trim(), email:email.trim(), enquiry:enquiry.trim()};
    const snapshot = JSON.stringify(fields);
    // Retain the id for an unchanged retry after an ambiguous network failure.
    if (snapshot !== previous) requestId = crypto.randomUUID();
    previous = snapshot;

    busy = button.disabled = true;
    for (const input of source.querySelectorAll("input, textarea")) input.readOnly = true;
    fallback.hidden = true;
    message.textContent = "Verifying your enquiry…";
    controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(120000)]);
    let submitted = false;
    try {
      const token = await verify(challenge, config.dataset.sitekey, signal);
      signal.throwIfAborted();
      message.textContent = "Sending your enquiry…";
      submitted = true;
      const response = await fetch(config.content, {
        method:"POST", credentials:"omit", referrerPolicy:"no-referrer", redirect:"error",
        headers:{"Content-Type":"application/json"}, signal:AbortSignal.timeout(20000),
        body:JSON.stringify({...fields, id:requestId, token}),
      });
      if (response.status === 429) {
        message.textContent = "Too many attempts. Please wait a minute or use email.";
        fallback.hidden = false;
      } else if (response.status === 400) {
        message.textContent = "Please check your email address and enquiry, or use email.";
        fallback.hidden = false;
      } else if (response.status === 202 && (await response.json()).accepted === true) {
        source.reset();
        previous = undefined;
        message.textContent = "Thank you. Your enquiry has been submitted.";
      } else {
        throw new Error("No receipt");
      }
    } catch {
      message.textContent = submitted
        ? "We could not confirm submission. Please retry or use email."
        : "Verification was unavailable. Please retry or use email.";
      fallback.hidden = false;
    } finally {
      controller.abort();
      busy = button.disabled = false;
      for (const input of source.querySelectorAll("input, textarea")) input.readOnly = false;
    }
  });
  return () => controller?.abort();
}
