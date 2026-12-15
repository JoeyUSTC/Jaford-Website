import { referencePath } from "./battery-records.js";
import { bindContact, quoteIdentifiers, quoteText } from "./contact-delivery.js";
import { contactEmail } from "./contact-presence.js";
import { escapeHtml as e, simpleContactForm } from "./pages.js";
import { canonicalURL } from "./seo.js";

function quoteFor(button, page) {
  const {quote: product, model} = button.dataset;
  const reference = button.closest(".material-grade")?.id;
  // Use the detail page when present, or the grade's permanent directory link.
  const path = page.type === "product" ? page.path : referencePath(reference);
  const url = canonicalURL({path}) + (reference ? "#" + reference : "");
  return {product, model, reference, product_url:url, subject:"Quote request: " + (model || product)};
}

export function bindQuotes(main, page, openDraft) {
  let active;
  for (const button of main.querySelectorAll("[data-quote]")) button.hidden = false;
  function open(event) {
    const button = event.target.closest("[data-quote]");
    if (!button || active?.open) return;
    const quote = quoteFor(button, page);
    const dialog = document.createElement("dialog");
    active = dialog;
    dialog.className = "quote-dialog";
    dialog.setAttribute("aria-labelledby", "quote-title");
    dialog.setAttribute("aria-describedby", "quote-product");
    const identifiers = quoteIdentifiers(quote).join(" · ");
    dialog.innerHTML = `<div class="dialog-content">
      <button class="dialog-close" type="button" aria-label="Close quote request">×</button>
      <h2 id="quote-title">Request a Quote</h2>
      <p id="quote-product">${e(quote.product)}${identifiers ? `<span>${e(identifiers)}</span>` : ""}</p>
      ${simpleContactForm(true)}
      <p class="contact-direct">Prefer email? <a>${contactEmail}</a></p>
    </div>`;
    document.body.append(dialog);
    const form = dialog.querySelector("form");
    const mail = dialog.querySelector(".contact-direct a");
    const subject = encodeURIComponent(quote.subject);
    function updateEmail(enquiry) {
      mail.href = `mailto:${contactEmail}?subject=${subject}&body=${encodeURIComponent(quoteText(quote, enquiry))}`;
    }
    if (import.meta.env.VITE_ASK_PREVIEW === "1") {
      mail.parentElement.textContent = "Preview only. No email will be sent.";
    } else {
      updateEmail("");
      form.elements.enquiry.addEventListener("input", event => updateEmail(event.target.value.trim()));
      form.addEventListener("reset", () => updateEmail(""));
    }
    const cleanup = bindContact(form, openDraft, quote);
    dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      cleanup();
      dialog.remove();
      if (active === dialog) active = null;
    }, {once:true});
    dialog.showModal();
  }
  main.addEventListener("click", open);
  return () => {
    main.removeEventListener("click", open);
    active?.close();
  };
}
