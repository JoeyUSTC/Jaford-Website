import { contactEmail } from "../contact-presence.js";

// Only our public contact address is selectable. No customer text goes to the clipboard or mail URL.
export function emailCard() {
  const row = document.createElement("div");
  row.className = "jf-email";
  row.innerHTML = `<a dir="ltr" href="mailto:${contactEmail}">${contactEmail}</a>
    <button type="button" aria-label="Copy email address"><svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/></svg><span>Copy</span></button>
    <small role="status"></small>`;
  const address = row.querySelector("a"), button = row.querySelector("button");
  const label = row.querySelector("span"), status = row.querySelector("small");
  let timer;
  button.onclick = async () => {
    clearTimeout(timer);
    status.textContent = "";
    try {
      await navigator.clipboard.writeText(contactEmail);
      label.textContent = "Copied";
      status.className = "jf-sr";
      status.textContent = "Email address copied";
    } catch {
      label.textContent = "Copy";
      status.className = "";
      status.textContent = "Select the email address and copy it manually.";
      const selection = window.getSelection();
      if (selection && address.isConnected) {
        const range = document.createRange();
        range.selectNodeContents(address);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
    timer = setTimeout(() => {
      label.textContent = "Copy";
      status.textContent = "";
    }, 3800);
  };
  return row;
}
