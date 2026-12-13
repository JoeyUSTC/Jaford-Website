import { referencePath } from "./battery-records.js";
import { siteURL } from "./urls.js";

const message = document.createElement("div");
message.className = "copy-feedback";
message.setAttribute("role", "status");
let dismissTimer;

async function copyValue(event, value, success) {
  // Buttons inside a summary must leave the disclosure in its current state.
  event.preventDefault();
  try {
    await navigator.clipboard.writeText(value);
    clearTimeout(dismissTimer);
    message.textContent = success;
    dismissTimer = setTimeout(() => { message.textContent = ""; }, 1800);
  } catch {
    window.prompt("Copy this text", value);
  }
}

function copyButton(label, value, success) {
  const button = document.createElement("button");
  button.type = "button";
  button.title = label;
  button.setAttribute("aria-label", label);
  button.addEventListener("click", event => copyValue(event, value, success));
  return button;
}

export function enableReferenceActions(main) {
  const references = main.querySelectorAll(".grade-ref");
  if (!references.length) return;
  if (!message.isConnected) document.body.append(message);
  for (const reference of references) {
    const ref = reference.textContent;
    const path = referencePath(ref);
    const tools = document.createElement("span");
    tools.className = "reference-actions";
    const code = copyButton("Copy " + ref, ref, ref + " copied");
    reference.replaceWith(tools);
    code.append(reference);
    tools.append(code);
    if (path) {
      const url = new URL(siteURL(path) + "#" + ref, location.origin);
      const share = copyButton("Copy link to " + ref, url.href, "Product link copied");
      share.className = "copy-link";
      tools.append(share);
    }
  }
}
