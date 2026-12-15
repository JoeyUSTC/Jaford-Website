import { mountAsk } from "../preview/ui.js";
import { bindContact, quoteText } from "./contact-delivery.js";
import { bindQuotes } from "./product-quote.js";
import { enableReferenceActions } from "./reference-actions.js";
import { movedSheetAnchors } from "./battery-directory.js";
import { specifications } from "./specifications.js";
import { recordHomepageView } from "./analytics.js";
import { contactEmail } from "./contact-presence.js";
import { listedTechnologies } from "./technologies.js";
import { specContent } from "./pages.js";
import { resolveRoute } from "./routes.js";
import { renderPage } from "./render-page.js";
import { applySEO } from "./seo.js";
import { siteBase, siteURL, pathFromURL } from "./urls.js";

// Prerendered assets use document-relative URLs to support subdirectory hosting.
// Resolve them on their original document before a History API change can make
// the browser fetch an old image against the incoming page's URL.
for (const element of document.querySelectorAll('img[srcset^="."], source[srcset^="."], link[imagesrcset^="."]')) {
  const attribute = element.hasAttribute("srcset") ? "srcset" : "imagesrcset";
  const candidates = element.getAttribute(attribute).replace(/(^|,\s*)(\.\.?\/[^,\s]+)/g,
    (_match, separator, path) => separator + new URL(path, document.baseURI).href);
  element.setAttribute(attribute, candidates);
}
for (const image of document.querySelectorAll('img[src^="."]')) {
  image.setAttribute("src", image.src);
}
for (const icon of document.head.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')) {
  icon.setAttribute("href", icon.href);
}

document.querySelector("#navigation").innerHTML = listedTechnologies
  .map((t) => `<a href="${siteURL(`/technologies/${t.id}`)}">${t.nav}</a>`)
  .join("") + `<a href="${siteURL('/contact')}">Contact Us</a>`;
document.querySelector('.wordmark').href = siteURL();
document.querySelector('.site-footer a').href = siteURL('/contact');
document.querySelector("#year").textContent = new Date().getFullYear();
const review = import.meta.env.VITE_ASK_PREVIEW === "1";
const menu = document.querySelector(".menu-toggle");
const nav = document.querySelector("#navigation");
function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Open navigation");
  nav.classList.remove("is-open");
}
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute(
    "aria-label",
    open ? "Close navigation" : "Open navigation",
  );
  nav.classList.toggle("is-open", open);
});
nav.addEventListener("click", (event) => {
  if (event.target.closest("a, button")) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
window.matchMedia("(min-width: 1101px)").addEventListener("change", closeMenu);

const specDialog = document.querySelector("#spec-dialog");
specDialog.querySelector(".spec-close").addEventListener("click", () => specDialog.close());
specDialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
specDialog.addEventListener("click", event => {
  const rect = specDialog.getBoundingClientRect();
  if (event.target === specDialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) specDialog.close();
});
const dialog = document.querySelector("#inquiry-dialog");
const form = document.querySelector("#inquiry-form");
const result = document.querySelector("#inquiry-result");
const status = document.querySelector("#copy-status");
let inquiryText = "";
let homeContactSource = null;

for (const [name, minLength, message] of [
  ["name", 1, "Please enter your name."],
  [
    "requirements",
    10,
    "Please describe your requirements in at least 10 characters.",
  ],
]) {
  form.elements[name].addEventListener("input", (event) => {
    event.target.setCustomValidity(
      event.target.value.trim().length >= minLength ? "" : message,
    );
  });
}

document.addEventListener("click", (event) => {
  if (event.target.closest('a[href="#main"]')) {
    event.preventDefault();
    document.querySelector("#main").focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return;
  }
  const specButton = event.target.closest("[data-spec-id]");
  if (specButton) {
    const spec = specifications.get(specButton.dataset.specId);
    if (!spec) return;
    document.querySelector("#spec-content").innerHTML = specContent(spec);
    specDialog.showModal();
    document.body.classList.add("dialog-open");
    return;
  }
  const button = event.target.closest("[data-inquiry]");
  if (!button) return;
  if (button.matches("a")) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
  }
  homeContactSource = null;
  setCopyOnly(review);
  form.dataset.materialRef = button.dataset.materialRef || "";
  form.elements.topic.value =
    button.dataset.topic || "Other technical requirement";
  const model = document.querySelector("#product-model");
  form.elements.namedItem("item").value = button.dataset.item
    ? button.dataset.item + (model ? " — " + model.value : "")
    : "";
  document.querySelector("#inquiry-item-label").hidden =
    !form.elements.namedItem("item").value;
  form.hidden = false;
  result.hidden = true;
  status.textContent = "";
  dialog.showModal();
  document.body.classList.add("dialog-open");
});

document
  .querySelector(".dialog-close")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () =>
  document.body.classList.remove("dialog-open"),
);
dialog.addEventListener("click", (event) => {
  const rect = dialog.getBoundingClientRect();
  if (
    event.target === dialog &&
    (event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom)
  )
    dialog.close();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(form));
  inquiryText = `JAFORD — Product / R&D inquiry\n\nName: ${fields.name.trim()}\nEmail: ${fields.email.trim()}\nOrganization: ${fields.organization.trim() || "Not specified"}\nArea of interest: ${fields.topic}\n${fields.item ? `Product / service: ${fields.item}\n` : ""}\nQuantity: ${fields.quantity.trim() || "To discuss"}\nRequired timeline: ${fields.timeline.trim() || "To discuss"}\n\nRequirements:\n${fields.requirements.trim()}`;
  document.querySelector("#inquiry-preview").textContent = inquiryText;
  const email = document.querySelector("#email-inquiry");
  const subject = `JAFORD inquiry — ${fields.topic}${form.dataset.materialRef ? " · " + form.dataset.materialRef : ""}`;
  if (!review) email.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(inquiryText)}`;
  form.hidden = true;
  result.hidden = false;
  (review ? document.querySelector("#copy-inquiry") : email).focus();
});
document.querySelector("#copy-inquiry").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(inquiryText);
    status.textContent = "Copied. Your inquiry is ready to share.";
  } catch {
    status.textContent =
      "Clipboard access is unavailable. Download the brief or select and copy the text above.";
  }
});
document.querySelector("#download-inquiry").addEventListener("click", () => {
  const url = URL.createObjectURL(
    new Blob([inquiryText], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "jaford-inquiry.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
document.querySelector("#edit-inquiry").addEventListener("click", () => {
  if (homeContactSource?.isConnected) {
    dialog.close();
    homeContactSource.elements.enquiry.focus();
    return;
  }
  result.hidden = true;
  form.hidden = false;
  status.textContent = "";
  form.elements.requirements.focus();
});

function setCopyOnly(copyOnly) {
  dialog.querySelector(".form-intro").hidden = copyOnly;
  document.querySelector("#draft-notice").parentElement.hidden = copyOnly;
  document.querySelector("#email-inquiry").hidden = copyOnly;
}

function prepareContactDraft(source, fields, quote) {
  // A missing receipt does not rule out delivery. Never prompt a second send.
  const copyOnly = review || !!source.querySelector(".delivery-status");
  setCopyOnly(copyOnly);
  homeContactSource = source;
  inquiryText = quote ? quoteText(quote, fields.enquiry) + "\n\nEmail: " + fields.email : `JAFORD enquiry\n\nName: ${fields.name.trim()}\nEmail: ${fields.email.trim()}\n\nEnquiry:\n${fields.enquiry.trim()}`;
  document.querySelector("#inquiry-preview").textContent = inquiryText;
  const email = document.querySelector("#email-inquiry");
  if (copyOnly) email.removeAttribute("href");
  else email.href = `mailto:${contactEmail}?subject=${encodeURIComponent(quote?.subject || "JAFORD enquiry")}&body=${encodeURIComponent(inquiryText)}`;
  form.hidden = true;
  result.hidden = false;
  status.textContent = "";
  dialog.showModal();
  document.body.classList.add("dialog-open");
  (copyOnly ? document.querySelector("#copy-inquiry") : email).focus();
}

let counterFrame = null;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
function animateStats() {
  const counters = [...document.querySelectorAll("[data-count-target]")];
  if (!counters.length || reducedMotion.matches) return;
  for (const counter of counters) counter.textContent = "0";
  const started = performance.now();
  const update = (now) => {
    const progress = reducedMotion.matches ? 1 : Math.min((now - started) / 1000, 1);
    for (const counter of counters) {
      counter.textContent = String(Math.round(Number(counter.dataset.countTarget) * progress));
    }
    counterFrame = progress < 1 ? requestAnimationFrame(update) : null;
  };
  counterFrame = requestAnimationFrame(update);
}

let routeCleanups = [];
function navigate(href, replace = false) {
  const url = new URL(href, location.href);
  history[replace ? 'replaceState' : 'pushState']({}, '', url.pathname + url.search + url.hash);
  renderRoute(true);
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.download || (link.target && link.target !== '_self')) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(siteBase) || (url.hash && !url.hash.startsWith('#/'))) return;
  if (!url.hash.startsWith('#/') && resolveRoute(pathFromURL(url)).type === 'not-found') return;
  event.preventDefault();
  navigate(url.href);
});

function renderRoute(focus = false, initial = false) {
  routeCleanups.forEach(cleanup => cleanup());
  routeCleanups = [];
  cancelAnimationFrame(counterFrame);
  counterFrame = null;
  const url = new URL(location.href);
  const anchor = !url.hash.startsWith('#/') ? url.hash.slice(1) : '';
  let page = resolveRoute(pathFromURL(url));
  if (page.type === "battery-group" && page.item.id === "electrode-materials" &&
      movedSheetAnchors.has(anchor)) {
    page = resolveRoute("/battery-technology/electrode-sheets" + url.search);
  }
  const params = page.params;
  // Migrate shared hash URLs and aliases without losing tracking parameters.
  if (url.hash.startsWith('#/')) {
    for (const [key,value] of url.searchParams) if (!params.has(key)) params.set(key,value);
  }
  const query = params.size ? `?${params}` : '';
  const destination = siteURL(page.path) + query + (anchor ? `#${anchor}` : '');
  const main = document.querySelector("#main");
  // Only the first visit to a matching static document can reuse its HTML.
  // Filters, contextual links, legacy fragments, and the owner view can differ.
  const reuseMarkup = initial && main.dataset.prerenderedPath === page.path &&
    url.pathname === siteURL(page.path) && !url.search && !url.hash.startsWith("#/") &&
    page.type !== "owner";
  if (url.pathname + url.search + url.hash !== destination) history.replaceState({}, '', destination);
  if (!reuseMarkup) {
    main.innerHTML = renderPage(page);
    applySEO(page);
  }
  if (review) routeCleanups.push(mountAsk(main, page, navigate));
  if (!review) recordHomepageView(Boolean(document.querySelector('.scale-intro')));
  enableReferenceActions(main);
  routeCleanups.push(bindQuotes(main, page, prepareContactDraft));
  animateStats();
  const regionStat = document.querySelector(".region-stat");
  if (regionStat) {
    const trigger = regionStat.querySelector(".region-trigger");
    const popup = regionStat.querySelector(".regions-popup");
    const setOpen = open => {
      trigger.setAttribute("aria-expanded", String(open));
      popup.hidden = !open;
    };
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
    trigger.addEventListener("click", event => setOpen(hover.matches && event.detail > 0 ? true : popup.hidden));
    regionStat.addEventListener("mouseenter", () => { if (hover.matches) setOpen(true); });
    regionStat.addEventListener("mouseleave", () => { if (hover.matches) setOpen(false); });
    regionStat.addEventListener("focusout", event => {
      if (!regionStat.contains(event.relatedTarget)) setOpen(false);
    });
    const dismiss = event => {
      if (event.type === "keydown" && event.key === "Escape") setOpen(false);
      if (event.type === "click" && !regionStat.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("click", dismiss);
    routeCleanups.push(() => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("click", dismiss);
    });
  }

  const track = document.querySelector("#case-track");
  if (track) {
    const previous = document.querySelector('[data-case-scroll="-1"]');
    const next = document.querySelector('[data-case-scroll="1"]');
    const updateControls = () => {
      previous.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    };
    for (const button of [previous, next]) button.addEventListener("click", () => {
      const card = track.querySelector("article");
      const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
      track.scrollBy({ left: Number(button.dataset.caseScroll) * step, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
    track.addEventListener("scroll", updateControls, {passive:true});
    const observer = new ResizeObserver(updateControls);
    observer.observe(track);
    routeCleanups.push(() => observer.disconnect());
    updateControls();
  }
  closeMenu();
  if (dialog.open) dialog.close();
  if (specDialog.open) specDialog.close();
  for (const a of nav.querySelectorAll("a")) {
    if (location.pathname === a.pathname || (a.pathname !== siteURL() && location.pathname.startsWith(a.pathname)))
      a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  const target = anchor
    ? document.getElementById(anchor)
    : document.querySelector("h1");
  if (anchor && target) {
    for (let details = target.closest("details"); details; details = details.parentElement?.closest("details")) {
      details.open = true;
    }
  }
  if (focus && target) {
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }
  if (anchor && target) target.scrollIntoView();
  else window.scrollTo(0, 0);
  const filters = document.querySelector("#catalog-filters");
  if (filters) {
    const apply = () => {
      const next = new URLSearchParams();
      if (filters.elements.category.value)
        next.set("category", filters.elements.category.value);
      if (filters.elements.q.value.trim())
        next.set("q", filters.elements.q.value.trim());
      navigate(siteURL("/products") + (next.size ? "?" + next.toString() : ""));
    };
    filters.addEventListener("submit", (event) => {
      event.preventDefault();
      apply();
    });
    filters.elements.category.addEventListener("change", apply);
  }
  const contact = main.querySelector("#home-contact-form");
  if (contact) routeCleanups.push(bindContact(contact, prepareContactDraft));
  // Static forms are inert until their client handlers are in place.
  for (const form of main.querySelectorAll("#home-contact-form[inert], #catalog-filters[inert]")) {
    form.inert = false;
  }
}
window.addEventListener("hashchange", () => renderRoute(true));
window.addEventListener("popstate", () => renderRoute(true));
renderRoute(false, true);
