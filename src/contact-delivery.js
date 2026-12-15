// General enquiries and product quotes share one delivery path. Do not persist customer text.
export function quoteIdentifiers(quote) {
  return [quote.model, quote.reference].filter(id => id && !quote.product.includes(id));
}

export function quoteText(quote, enquiry = "") {
  return [quote.product, ...quoteIdentifiers(quote), quote.product_url, enquiry && "\n" + enquiry].filter(Boolean).join("\n");
}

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
  if (signal.aborted) throw new Error("Verification cancelled");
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

export function bindContact(source, openDraft, quote) {
  const review = import.meta.env?.VITE_ASK_PREVIEW === "1";
  const config = review ? null : document.querySelector('meta[name="jaford-contact"]');
  const formspree = config?.dataset.provider === "formspree";
  const button = source.querySelector('[type="submit"]');
  if (review) button.textContent = "Preview enquiry";
  let busy = false, previous, requestId, controller;
  const message = document.createElement("p");
  const challenge = document.createElement("div");
  const fallback = document.createElement("button");
  const resend = document.createElement("button");
  const uncertain = "We could not confirm submission. Sending again may create a duplicate.";
  let unconfirmed;
  function readFields() {
    const {name, email, enquiry} = source.elements;
    return {name:name?.value.trim(), email:email.value.trim(), enquiry:enquiry.value.trim()};
  }
  function showRetry(show) {
    button.hidden = show;
    resend.hidden = !show;
    message.textContent = show ? uncertain : "";
    fallback.hidden = !show;
  }
  const showDraft = () => {
    if (valid()) openDraft(source, readFields(), quote);
  };
  if (config) {
    button.textContent = "Send enquiry";
    message.className = "delivery-status";
    message.setAttribute("role", "status");
    fallback.type = "button";
    fallback.className = "text-link";
    fallback.textContent = "Copy or download enquiry";
    fallback.hidden = true;
    fallback.addEventListener("click", showDraft);
    if (!formspree) button.before(challenge);
    button.after(message, fallback);
    if (formspree) {
      // An explicit second action is required after a missing receipt. Enter
      // in a text field must never confirm a potentially duplicate send.
      resend.type = "button";
      resend.className = button.className;
      resend.textContent = "Send again";
      resend.hidden = true;
      message.after(resend);
      resend.addEventListener("click", () => {
        if (!busy && !resend.hidden && valid()) submitEnquiry(true);
      });
    }
  }

  function valid() {
    const {name, enquiry} = source.elements;
    if (name) name.setCustomValidity(name.value.trim() ? "" : "Please enter your name.");
    const minimum = quote ? 1 : 10;
    const error = quote ? "Please enter your enquiry." : "Please describe your enquiry in at least 10 characters.";
    enquiry.setCustomValidity(enquiry.value.trim().length >= minimum ? "" : error);
    return source.reportValidity();
  }
  source.addEventListener("input", event => {
    event.target.setCustomValidity("");
    if (!busy) {
      showRetry(!!unconfirmed && unconfirmed === JSON.stringify(readFields()));
    }
  });
  source.addEventListener("submit", event => {
    event.preventDefault();
    if (busy) return;
    if (!config) return showDraft();
    if (!valid()) return;
    submitEnquiry(false);
  });
  async function submitEnquiry(confirmed) {
    if ((!formspree && !window.crypto?.randomUUID) || !window.AbortController) {
      message.textContent = "Please use a newer browser to submit your enquiry.";
      fallback.hidden = false;
      return;
    }
    const fields = readFields();
    const snapshot = JSON.stringify(fields);
    if (!confirmed && snapshot === unconfirmed) return showRetry(true);
    showRetry(false);
    if (!formspree) {
      // Only the Worker accepts a deduplication key for unchanged retries.
      if (snapshot !== previous) requestId = crypto.randomUUID();
      previous = snapshot;
    }

    busy = button.disabled = true;
    for (const input of source.querySelectorAll("input, textarea")) input.readOnly = true;
    let timer, submitted = false;
    try {
      let payload = {name:fields.name, email:fields.email, message:fields.enquiry, ...quote};
      if (!formspree) {
        message.textContent = "Verifying your enquiry…";
        controller = new AbortController();
        timer = setTimeout(() => controller.abort(), 120000);
        const token = await verify(challenge, config.dataset.sitekey, controller.signal);
        if (controller.signal.aborted) throw new Error("Verification cancelled");
        clearTimeout(timer);
        payload = quote
          ? {name:quote.subject, email:fields.email, enquiry:quoteText(quote, fields.enquiry), id:requestId, token}
          : {...fields, id:requestId, token};
      }
      message.textContent = "Sending your enquiry…";
      const delivery = new AbortController();
      timer = setTimeout(() => delivery.abort(), 20000);
      submitted = true;
      const response = await fetch(config.content, {
        method:"POST", credentials:"omit", referrerPolicy:formspree ? "strict-origin" : "no-referrer", redirect:"error",
        headers:{"Content-Type":"application/json", Accept:"application/json"}, signal:delivery.signal,
        body:JSON.stringify(payload),
      });
      if (response.status === 429) {
        message.textContent = "Too many attempts. Please wait a minute and try again.";
        fallback.hidden = false;
      } else if (response.status === 400 || response.status === 422) {
        message.textContent = "Please check your email address and enquiry, then try again.";
        fallback.hidden = false;
      } else {
        const receipt = response.ok && await response.json();
        const accepted = formspree
          ? typeof receipt?.next === "string" && !receipt.errors && !receipt.error && receipt.ok !== false
          : response.status === 202 && receipt?.accepted === true;
        if (!accepted) throw new Error("No receipt");
        source.reset();
        previous = unconfirmed = undefined;
        message.textContent = "Thank you. Your enquiry has been submitted.";
        if (quote) {
          source.dataset.submitted = "true";
          message.tabIndex = -1;
          message.focus();
        }
      }
    } catch {
      if (formspree && submitted) {
        unconfirmed = snapshot;
        showRetry(true);
        return;
      }
      message.textContent = submitted
        ? "We could not confirm submission. Please try again."
        : "Verification was unavailable. Please try again.";
      fallback.hidden = false;
    } finally {
      clearTimeout(timer);
      controller?.abort();
      busy = button.disabled = false;
      for (const input of source.querySelectorAll("input, textarea")) input.readOnly = false;
    }
  }
  return () => controller?.abort();
}
