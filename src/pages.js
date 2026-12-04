import { electrodeFigures } from "./sodium-electrode-grades.js";
import { pouchFigures, pouchMeasurements } from "./pouch-measurements.js";
import { familyHasData, gradeHasSpec, hasQuantity, productHasData } from "./product-evidence.js";
import { siteBase, siteURL } from "./urls.js";
import { enquiryRegions, socialChannels, contactEmail } from "./contact-presence.js";
import { electrodeReferences } from "./hard-carbon-options.js";
import { materialCollections } from "./research-materials.js";
import { batteryFamilyPhoto, batteryGradePhoto, batteryProductPhoto, isBatteryProduct } from "./battery-product-media.js";
import { materialFigures, horizontalLabel } from "./material-figures.js";
import { batteryGroups } from "./battery-directory.js";
import { batteryDirectoryArt, batterySectionImages } from "./battery-section-images.js";
import { batteryGroupPath } from "./url-paths.js";
import { socialIconPaths } from "./social-icons.js";
import { optionsFor } from "./specifications.js";
import { cases } from "./cases.js";
import { artworkSources, productImages } from "./product-images.js";
import { instrumentImages } from "./instrument-images.js";
import { instrumentPath } from "./instrument-directory.js";
import { instrumentProfiles } from "./instrument-profiles.js";
import { categories, products, services } from "./catalog.js";
import { isAreaListed, isProductCategoryListed, isProductListed, isServiceListed } from "./visibility.js";
import {
  areasForProduct,
  areasForService,
  featuredInstrumentsForArea,
  itemsForArea,
  featuredItemsForArea,
  technologies,
  listedTechnologies,
} from "./technologies.js";
export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const e = escapeHtml;
// Temporarily pause model/spec UI until detailed supplier data is available.
const showModelSpecifications = false;
const productURL = (id, area) =>
  siteURL(`/products/${id}${area && areasForProduct(id)[0]?.id !== area ? `?area=${area}` : ""}`);
const serviceURL = (id, area) =>
  siteURL(`/services/${id}${area && areasForService(id)[0]?.id !== area ? `?area=${area}` : ""}`);
const link = (href, label) =>
  `<a class="text-link" href="${href}">${label}</a>`;
const inquiry = (label, topic, item = "") =>
  `<button class="button button-dark" data-inquiry data-topic="${e(topic)}" data-item="${e(item)}">${label}</button>`;
const category = (id) => categories.find((c) => c.id === id);
function artworkSrcset(art) {
  return artworkSources(art).map(([source, width]) => `${siteBase}${source} ${width}w`).join(", ");
}

function artworkSizes(art, slot) {
  // The CSS scales a whole atlas to twice the width of its visible quadrant.
  if (slot === "battery-card") return art.sheet ? "(max-width: 640px) 88vw, 520px" : "(max-width: 640px) 44vw, 260px";
  if (!slot || slot === "home") return art.sheet ? "auto, 440px" : "auto, 220px";
  if (slot === "service") return art.sheet ? "(max-width: 640px) 560px, 800px" : "(max-width: 640px) 280px, 400px";
  return "(max-width: 640px) min(800px, calc(200vw - 80px)), 880px";
}

const productArtwork = (p, slot, tag = "div") => {
  const art = productImages[p.image || p.id];
  if (!art) return `<img src="${siteBase}product-placeholder.svg" alt="Product illustration pending" width="640" height="440">`;
  const source = art.src || `images/products/${art.sheet}.webp`;
  const candidates = artworkSrcset(art);
  const responsive = candidates ? ` srcset="${candidates}" sizes="${artworkSizes(art, slot)}"` : "";
  const eager = slot && slot !== "home";
  const image = `<img src="${siteBase}${source}"${responsive} alt="${e(art.alt)} — illustration" loading="${eager ? "eager" : "lazy"}" decoding="async"${eager ? ' fetchpriority="high"' : ""}>`;
  if (slot === "home" && art.homeThumbnail) {
    const thumbnail = siteBase + art.src.replace(/\.webp$/, "");
    return `<div class="product-artwork artwork-single cutout"><picture><source type="image/avif" srcset="${thumbnail}-home-220.avif 220w, ${thumbnail}-home-440.avif 440w" sizes="auto, 220px">${image}</picture></div>`;
  }
  if (art.src) return `<${tag} class="product-artwork artwork-single${art.cutout ? " cutout" : ""}">${image}</${tag}>`;
  return `<${tag} class="product-artwork" style="--art-column:${art.column};--art-row:${art.row}">${image}</${tag}>`;
};

// Preload just one matching candidate on audited directory viewports. The
// product search header pushes the first card below the fold on phones.
export function directoryArtworkPreload(page) {
  if (page.type === "products") {
    const product = products.find(isProductListed);
    return artworkPreload(product?.image || product?.id, "(min-width: 1280px) and (min-height: 800px)");
  }
  if (page.type !== "services" && !(page.type === "technology" && page.area.id === "custom-rd")) return "";
  const [first, second] = page.type === "services"
    ? services.filter(isServiceListed)
    : itemsForArea(page.area).services;
  const imageId = service => service?.image || serviceArtwork[service?.id];
  // The other cards in the wide first row share the larger LCP atlas.
  return artworkPreload(imageId(first), "(width <= 1100px) and (min-height: 600px)") +
    artworkPreload(imageId(second), "(width > 1100px) and (min-height: 600px)");
}

function artworkPreload(imageId, media) {
  const art = productImages[imageId];
  if (!art) return "";
  const candidates = artworkSrcset(art);
  if (!candidates) return "";
  const sizes = artworkSizes(art).replace(/^auto, /, "");
  return `<link rel="preload" as="image" imagesrcset="${candidates}" imagesizes="${sizes}" media="${media}" fetchpriority="high">\n`;
}
function productName(name) {
  return `<article class="product-module plain-option"><span>${e(name)}</span></article>`;
}
function productModule(p, href, media) {
  if (!productHasData(p)) return productName(p.name);
  if (media === undefined) {
    media = isBatteryProduct(p) && p.specs?.Model
      ? materialPhoto(batteryProductPhoto(p), `Sample · ${p.specs.Model}`)
      : `<figure class="module-figure">${productArtwork(p)}</figure>`;
  }
  return `<article class="catalog-row product-module${media ? "" : " product-module-text"}"><a class="product-module-link" href="${e(href)}" aria-label="${e(p.name)}"><div class="catalog-card-heading"><p class="eyebrow">${category(p.category).name}</p><h2>${e(p.name)}</h2></div>${media}${isBatteryProduct(p) ? "" : `<div class="module-content"><p class="module-description">${e(p.description)}</p></div>`}${showModelSpecifications && p.models.length ? `<p class="catalog-models module-models"><span>Models / options</span>${e(p.models.join(" · "))}</p>` : ""}</a></article>`;
}
const contact = () =>
  `<section class="section container service-section contact-section" id="contact"><div class="section-heading"><h2>Discuss your requirements</h2></div><div class="service-content"><p>Share your application, model or material, required quantity and timeline. We will review specifications, availability and scope before quoting.</p><div class="contact-actions">${inquiry("Send an Inquiry", "Other technical requirement")}<a class="contact-email" href="mailto:${contactEmail}">${contactEmail}</a></div></div></section>`;
const header = (eyebrow, title, text) =>
  `<section class="hero container">${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ""}<h1 tabindex="-1">${title}</h1>${text ? `<p class="hero-description">${text}</p>` : ""}</section>`;
const legacy = () => !isAreaListed({id: "fuel-cells-electrolyzers"}) ? "" :
  `<aside class="legacy-ranges"><h3>Other JAFORD ranges</h3><p>Existing information on fuel cells, electrolyzers, electrocatalysis and advanced materials remains available.</p>${link(siteURL("/technologies/fuel-cells-electrolyzers"), "Fuel cells, electrolyzers & electrocatalysis")}${link(siteURL("/technologies/functional-materials"), "Advanced materials & synthesis")}</aside>`;
const areaURL = (id) => siteURL(`/technologies/${id}`);
const instrumentAnchor = instrument => `instrument-${instrument.id.toLowerCase()}`;
const instrumentURL = instrument => siteURL(instrumentPath(instrument.id));
function instrumentPhotoSizes(slot, image) {
  if (slot === "home") return "auto, (max-width: 640px) 45vw, (max-width: 1100px) 30vw, 200px";
  if (slot === "directory") return "auto, (max-width: 640px) 90vw, (max-width: 1100px) 45vw, min(416px, 30vw)";
  // The detail figure is square, so portrait photographs use less of its width.
  const scale = Math.min(1, image.width / image.height);
  const sized = value => Number((value * scale).toFixed(2));
  return `(max-width: 640px) calc(${sized(88)}vw - ${sized(35)}px), min(${sized(515)}px, ${sized(36)}vw)`;
}
function instrumentFigure(instrument, slot = "home") {
  const image = instrumentImages[instrument.id];
  if (!image) return "";
  const detail = slot === "detail";
  const figureClass = detail ? ' class="instrument-detail-photo"' : slot === "directory" ? ' class="module-figure"' : "";
  const { variants } = image;
  const fallback = detail
    ? variants.find(variant => variant.width >= 720) || variants.at(-1)
    : image;
  const src = `${siteBase}${fallback.src}`;
  const priority = detail ? ' fetchpriority="high"' : "";
  const candidates = variants.map(({src, width}) => `${siteBase}${src} ${width}w`).join(", ");
  const responsive = variants.length > 1 ? ` srcset="${e(candidates)}" sizes="${instrumentPhotoSizes(slot, fallback)}"` : "";
  return `<figure${figureClass}><div class="product-artwork artwork-single instrument-artwork"><img src="${e(src)}"${responsive} width="${fallback.width}" height="${fallback.height}" alt="${e(image.alt || instrument.name)}" loading="${detail ? "eager" : "lazy"}" decoding="async"${priority}></div></figure>`;
}
const instrumentModels = instrument =>
  `<ul class="instrument-models">${instrument.models.map(model => `<li>${e(model)}</li>`).join("")}</ul>`;
function instrumentDirectory(groups = []) {
  const methodId = group => "method-" + group.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const index = groups.length > 1 ? `<details class="instrument-methods">
    <summary>Browse by method</summary><nav aria-label="Characterization methods">${groups.map(group =>
      `<a href="#${methodId(group)}">${e(group.title)}</a>`).join("")}</nav></details>` : "";
  return index + groups.map(group => `<section class="instrument-group"><h2 class="area-services-heading" id="${methodId(group)}" tabindex="-1">${e(group.title)}</h2><div class="product-grid">${group.instruments.map(instrument => `
    <article class="catalog-row product-module instrument-card" id="${instrumentAnchor(instrument)}" tabindex="-1">
      <a class="product-module-link" href="${e(instrumentURL(instrument))}" aria-label="${e(instrument.name)}">
        <h3 class="catalog-card-heading">${e(instrument.name)}</h3>
        ${instrumentFigure(instrument, "directory")}
        <div class="module-content">
          ${instrumentModels(instrument)}
        </div>
      </a>
    </article>`).join("")}</div></section>`).join("");
}

export function instrumentDetailPage({ item, area }) {
  const profiles = item.models.map(model => instrumentProfiles[item.id]?.find(profile => profile.model === model)).filter(Boolean);
  const directory = `${areaURL(area.id)}#${instrumentAnchor(item)}`;
  const modelHeading = model => item.models.length > 1 ? `<h3>${e(model)}</h3>` : "";
  const modelId = model => `instrument-model-${item.models.indexOf(model) + 1}`;
  const modelList = item.models.length === 1 ? instrumentModels(item) : `<ul class="instrument-models">${item.models.map(model => {
    const profile = profiles.find(entry => entry.model === model);
    const hasDetails = profile && (profile.specs.length || profile.functions.length);
    return `<li>${hasDetails ? `<a href="#${modelId(model)}">${e(model)}</a>` : e(model)}</li>`;
  }).join("")}</ul>`;
  const specifications = profiles.filter(profile => profile.specs.length).map(({ model, specs }) => `<div class="instrument-profile" id="${modelId(model)}" tabindex="-1">
    ${modelHeading(model)}
    <table class="instrument-specs" aria-label="Technical specifications for ${e(model)}">
      <thead><tr><th scope="col">Parameter</th><th scope="col">Specification</th></tr></thead>
      <tbody>${specs.map(([label, value]) => `<tr><th scope="row">${e(label)}</th><td>${e(value)}</td></tr>`).join("")}</tbody>
    </table>
  </div>`).join("");
  const functions = profiles.filter(profile => profile.functions.length).map(({ model, functions, specs }) => `<div class="instrument-profile"${specs.length ? "" : ` id="${modelId(model)}" tabindex="-1"`}>
    ${modelHeading(model)}
    <ul class="instrument-functions">${functions.map(item => `<li>${e(item)}</li>`).join("")}</ul>
  </div>`).join("");
  return `<article class="container detail-page instrument-detail">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${siteURL()}">Home</a><span>/</span><a href="${e(directory)}">${e(area.name)}</a></nav>
    <section class="instrument-detail-layout" aria-label="Instrument Information">
      <div class="instrument-summary"><h1 tabindex="-1">${e(item.name)}</h1>${modelList}</div>
      ${instrumentFigure(item, "detail")}
    </section>
    <div class="instrument-profiles">
      ${specifications ? `<section class="instrument-detail-section" aria-labelledby="instrument-specifications"><h2 id="instrument-specifications">Technical Specifications</h2>${specifications}</section>` : ""}
      ${functions ? `<section class="instrument-detail-section" aria-labelledby="instrument-functions"><h2 id="instrument-functions">Key Functions</h2>${functions}</section>` : ""}
    </div>
  </article>`;
}
// Family entries describe established ranges, not newly invented model specifications.
const serviceBadge = badge => badge ? `<span class="service-badge"><svg class="service-flame" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13.5 2c.8 3.7-.7 5.4-2.4 7.1-.8-1-1.2-2-1.2-3.2C6.3 9.2 4 12.4 4 15.7 4 20.3 7.6 23 12 23s8-2.8 8-7.3C20 10.4 16.7 6.2 13.5 2Z"/><path class="flame-core" d="M12.4 11.4c.4 2.5-2.9 4.2-2.9 6.4a2.6 2.6 0 0 0 5.2 0c0-2.3-1.3-4.3-2.3-6.4Z"/></svg>${e(badge)}</span>` : "";
const homeCard = (name, href, figure, badge = "", models = "") => `<article class="sector-card${figure ? "" : " text-only-card"}"><a href="${e(href)}" aria-label="${e(name)}"><div class="card-title"><h3>${e(name)}</h3>${serviceBadge(badge)}${models}</div>${figure}</a></article>`;
function homeSector(area) {
  const cards = featuredItemsForArea(area).map(({kind, item}) => {
    if (kind === "battery-group") {
      return homeCard(item.name, siteURL(batteryGroupPath(item.id)), `<figure>${batteryGroupArtwork(item)}</figure>`);
    }
    if (kind === "product" && !productHasData(item)) return productName(item.name);
    const href = kind === "product" ? productURL(item.id, area.id) : serviceURL(item.id, area.id);
    const imageId = item.image || (kind === "product" ? item.id : serviceArtwork[item.id]);
    return homeCard(area.homeLabels?.[item.id] || item.name, href, `<figure>${productArtwork({id: imageId}, "home")}</figure>`, item.badge);
  });
  const href = areaURL(area.id);
  for (const instrument of featuredInstrumentsForArea(area)) {
    cards.push(homeCard(instrument.name, instrumentURL(instrument), instrumentFigure(instrument), "", instrumentModels(instrument)));
  }
  return `<section class="section container home-sector" id="${area.id}"><div class="sector-heading"><h2>${area.name}</h2>${link(href, "Browse all")}</div>${cards.length ? `<div class="sector-grid">${cards.join("")}</div>` : ""}</section>`;
}
const caseSummary = (item) => `<article class="case-summary"><h3><a href="${siteURL(`/cases/${item.id}`)}">${e(item.title)}</a></h3>${item.projectCode ? `<p class="project-code">${e(item.projectCode)}</p>` : ""}<p class="case-excerpt">${e(item.summary)}</p></article>`;
const caseSummaries = () => cases.map(caseSummary).join("");
const homeCases = (items = cases, area = null) => `<section class="section container home-cases${area ? " area-cases" : ""}" id="project-cases" aria-labelledby="project-cases-title"><div class="sector-heading"><h2 id="project-cases-title">Innovation in Practice</h2>${area ? "" : link(siteURL("/cases"), "View all cases")}</div><div id="case-track" class="home-case-track" tabindex="0" role="region" aria-label="${area ? e(area.name) : "Custom development"} case studies">${items.map(caseSummary).join("")}</div><div class="case-scroll-controls"><button type="button" class="case-scroll" data-case-scroll="-1" aria-controls="case-track" aria-label="Previous cases">Previous</button><button type="button" class="case-scroll" data-case-scroll="1" aria-controls="case-track" aria-label="Next cases">Next</button></div></section>`;
export function caseCatalog() {
  return `${header("", "Custom development cases", "")}<section class="container catalog-section case-index"><div class="completed-project-list">${caseSummaries()}</div></section>`;
}
export function caseDetail(item) {
  return `<article class="container detail-page case-study"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${siteURL()}">Home</a><span>/</span><a href="${siteURL("/cases")}">Case studies</a></nav><h1 tabindex="-1">${e(item.title)}</h1>${item.projectCode ? `<p class="project-code">${e(item.projectCode)}</p>` : ""}<div class="case-narrative"><p>${e(item.story)}</p></div></article>`;
}
const contactForm = (standalone = false) =>
  `<section class="section container home-contact" id="contact">${standalone ? '<h1 tabindex="-1">Contact Us</h1>' : "<h2>Contact Us</h2>"}<form id="home-contact-form" class="simple-contact-form"><div class="contact-field"><label for="contact-name"><span aria-hidden="true">*</span> Your Name</label><input id="contact-name" name="name" autocomplete="name" required maxlength="120"></div><div class="contact-field"><label for="contact-email"><span aria-hidden="true">*</span> E-Mail Address</label><input id="contact-email" name="email" type="email" autocomplete="email" required maxlength="200"></div><div class="contact-field"><label for="contact-enquiry"><span aria-hidden="true">*</span> Enquiry</label><textarea id="contact-enquiry" name="enquiry" required minlength="10" maxlength="5000" rows="6"></textarea></div><div class="contact-form-actions"><button class="button button-outline" type="submit">Prepare email</button></div></form><p class="contact-direct">or email <a href="mailto:${contactEmail}">${contactEmail}</a></p></section>`;
export function contactPage() {
  return contactForm(true) + socialPresence();
}
export function home() {
  return `<section class="container scale-intro" aria-labelledby="scale-title"><h1 id="scale-title" tabindex="-1">We Scale Innovation</h1><div class="impact-preview"><dl class="impact-stats"><div class="region-stat"><dt><button type="button" id="regions-trigger" class="region-trigger" aria-expanded="false" aria-controls="regions-popup"><span>Countries & regions</span><svg class="region-chevron" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="m2 4 4 4 4-4"/></svg></button><div id="regions-popup" class="regions-popup" role="region" aria-labelledby="regions-trigger" hidden><ul>${enquiryRegions.map(region => `<li><span>${e(region.name)}</span></li>`).join("")}</ul></div></dt><dd data-count-target="9">9</dd></div><div><dt>Research teams</dt><dd data-count-target="20">20</dd></div><div><dt>Projects delivered</dt><dd data-count-target="88">88</dd></div></dl></div></section>
  ${homeCases()}
  ${listedTechnologies.map(homeSector).join("")}
  ${contactForm()}${socialPresence()}`;
}
export function technologyDetail(area) {
  if (area.id === "battery-technology") return batteryDirectory(area);
  const items = itemsForArea(area);
  const areaCases = area.casePrefix ? cases.filter(item => item.projectCode?.startsWith(area.casePrefix)) : [];
  const intro = header("", area.name, area.hideDescription ? "" : area.description);
  const instrumentCards = instrumentDirectory(area.instrumentGroups);
  if (!items.products.length && !items.services.length && !area.links.length && !instrumentCards) return intro;
  return `${intro}${areaCases.length ? homeCases(areaCases, area) : ""}<section class="container catalog-section" aria-label="Materials, equipment and development support">${area.links.length ? `<div class="area-range"><h2>Materials & capabilities</h2>${area.links.map((item) => `<a class="text-link" href="${item.url}">${item.name}</a>`).join("")}</div>` : ""}${items.products.length ? `<div class="product-grid" aria-label="Products">${items.products.map((p) => productModule(p, productURL(p.id, area.id))).join("")}</div>` : ""}${items.services.length ? `<div class="area-services">${area.id === "testing" ? "" : `<h2 class="area-services-heading">Development capabilities</h2>`}<div class="product-grid">${items.services.map((s) => servicePreview(s, area.id)).join("")}</div></div>` : ""}${instrumentCards}</section>`;
}
export function productCatalog(params) {
  const listedProducts = products.filter(isProductListed);
  const listedCategories = categories.filter(category => isProductCategoryListed(category.id));
  const selected = listedCategories.some((c) => c.id === params.get("category"))
    ? params.get("category")
    : "";
  const query = (params.get("q") || "").trim();
  const normalize = (value) =>
    value
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[(),;:‐‑–—-]/g, " ")
      .replace(/\s+/g, " ").trim();
  const normalizedQuery = normalize(query);
  const terms = normalizedQuery.split(" ").filter(Boolean);
  const includesPhrase = value => ` ${normalizedQuery} `.includes(` ${normalize(value)} `);
  const resultCard = p => {
    const url = `${productURL(p.id)}?${new URLSearchParams({ from: "catalog", category: selected, q: query })}`;
    const grade = Object.entries(electrodeReferences[p.id] || {}).find(([, ref]) => includesPhrase(ref));
    if (grade) return productName(grade.join(" · "));
    const families = materialCollections[p.id] || [];
    if (normalizedQuery && families.length) {
      const grades = families.flatMap(family => family.grades);
      const refs = grades.filter(grade => includesPhrase(grade.ref));
      const family = families.find(family => normalize(family.name) === normalizedQuery);
      if (!refs.length && family && !familyHasData(family)) return productName(family.name);
      if (!refs.length && family) return productModule(p, `${url}#${family.slug}`, familySampleFigure(family));
      const specific = refs.length ? refs : grades.filter(grade => normalize(grade.variant) === normalizedQuery);
      if (specific.length === 1) {
        if (!gradeHasSpec(specific[0])) return productName(`${specific[0].variant} · ${specific[0].ref}`);
        const {ref} = specific[0];
        return productModule(p, `${url}#${ref}`, materialPhoto(batteryGradePhoto(ref), `Sample · ${ref}`));
      }
      if (specific.length > 1) return productModule(p, url, "");
    }
    if (normalizedQuery && isBatteryProduct(p) && !p.specs?.Model && p.models.some(includesPhrase)) {
      const match = optionsFor(p).find(option => includesPhrase(option.name));
      if (match && !hasQuantity(Object.entries(match.tableFields))) return productName(match.name);
      return productModule(p, url, "");
    }
    return productModule(p, url);
  };
  const matches = listedProducts.filter((p) => {
    if (selected && p.category !== selected) return false;
    if (!terms.length) return true;
    const collectionTerms = (materialCollections[p.id] || []).flatMap(family => [
      family.name,
      family.group,
      ...family.grades.flatMap(grade => [grade.ref, grade.variant]),
    ]);
    const designations = (p.variants || []).map(variant => variant.specs?.["Supplier designation"]);
    const text = normalize([p.name, p.description, category(p.category).name, ...p.models, ...Object.entries(electrodeReferences[p.id] || {}).flat(), ...designations, ...collectionTerms].join(" "));
    return terms.every(term => text.includes(term));
  });
  const categoryNav = `<aside class="catalog-sidebar"><h2>Product categories</h2><nav aria-label="Product categories"><a href="${siteURL(`/products${query ? `?q=${encodeURIComponent(query)}` : ""}`)}" ${!selected ? 'aria-current="page"' : ""}>All products <span>${listedProducts.length}</span></a>${listedCategories.map(c=>`<a href="${e(siteURL(`/products?${new URLSearchParams({category:c.id,...(query?{q:query}:{})})}`))}" ${selected===c.id?'aria-current="page"':""}>${e(c.name)} <span>${listedProducts.filter(p=>p.category===c.id).length}</span></a>`).join("")}</nav><p>Model specifications and availability are confirmed with your quotation.</p></aside>`;
  return `${header("Product index", "All products", "Browse materials and consumables by category or model. Specifications, quantity, lead time and availability are confirmed by quotation; this catalog is not a stock list.")}<section class="container catalog-section" aria-label="Product catalog"><div class="catalog-layout">${categoryNav}<div class="catalog-results"><form id="catalog-filters" class="catalog-filters"><label>Category<select name="category" id="category-filter" aria-label="Category"><option value="">All categories</option>${listedCategories.map((c) => `<option value="${c.id}" ${c.id === selected ? "selected" : ""}>${c.name}</option>`).join("")}</select></label><label>Search products<input type="search" name="q" value="${e(query)}" placeholder="Name, model or keywords"></label><button class="button button-dark" type="submit">Search</button>${link(siteURL("/products"), "Reset filters")}</form><p class="catalog-count" role="status">${matches.length} ${matches.length === 1 ? "product" : "products"}${query ? ` matching “${e(query)}”` : ""}${selected ? ` in ${e(category(selected).name)}` : ""}</p><div class="catalog-list product-grid">${matches.map(resultCard).join("") || '<div class="empty-state"><h2>No products match these filters</h2><p>Try a model code, another category or reset the filters.</p></div>'}</div></div></div>${legacy()}</section>${contact()}`;
}
const customCarbonFamilies = {
  "hard-carbon": { name: "Custom Hard Carbon", options: electrodeReferences["hard-carbon"] },
  "spherical-porous-carbon": { name: "Custom Spherical Porous Carbon", options: electrodeReferences["spherical-porous-carbon"] },
};

function customCarbonList(family) {
  return `<ul class="grade-list">${Object.entries(family.options).map(([name, ref]) => gradeRow(name, ref)).join("")}</ul>
    ${batteryEnquiry(family.name, "Li / Na battery materials & components", `Enquire about ${family.name.toLowerCase()}`)}`;
}

function materialPhoto(photo, caption, priority = false) {
  if (!photo) return "";
  const sources = photo.variants.map(image => `${siteBase}${image.src} ${image.width}w`).join(", ");
  const size = priority ? "350px" : "250px";
  const responsive = photo.variants.length > 1
    ? ` srcset="${e(sources)}" sizes="(max-width: 640px) min(85vw, 320px), ${size}"` : "";
  return `<figure class="material-photo">
    <img src="${e(siteBase + photo.src)}"${responsive} width="${photo.width}" height="${photo.height}" alt="${e(photo.alt)}" loading="${priority ? "eager" : "lazy"}"${priority ? ' fetchpriority="high"' : ""} decoding="async">
    <figcaption>${e(caption)}</figcaption>
  </figure>`;
}

function familySampleFigure(family) {
  const photo = batteryFamilyPhoto(family);
  if (!photo) return "";
  const reference = photo.gradeRef ? ` (${photo.gradeRef})` : "";
  return materialPhoto(photo, `Family example · ${photo.alt}${reference}`);
}

function materialPlots(family) {
  return measurementPlots(materialFigures[family.slug]);
}

function measurementPlots(plots) {
  if (!plots?.length) return "";
  return `<div class="material-measurements"><h3>Example measurements</h3>
    <p>Vertical scale is qualitative.</p>
    <div class="material-plot-grid">${plots.map(plot => `<figure class="material-plot">
      <img src="${e(siteBase + plot.src)}" width="${plot.width}" height="${plot.height}" loading="lazy" decoding="async" alt="${e(plot.alt)}">
      <figcaption>${e(plot.caption)}<span class="visually-hidden plot-axes"> Horizontal axis: ${e(horizontalLabel(plot))}. Vertical axis: ${e(plot.yAxis)}.</span><span class="visually-hidden"> Horizontal tick marks: ${e(plot.xTicks.join(", "))}.</span></figcaption>
    </figure>`).join("")}</div></div>`;
}

function gradeRow(name, ref, body = "") {
  const identity = `<span class="grade-name">${e(name)}</span><span class="grade-ref">${e(ref)}</span>`;
  if (!body) return `<li class="material-grade" id="${e(ref)}"><div class="plain-grade">${identity}</div></li>`;
  return `<li><details class="material-grade" id="${e(ref)}"><summary>${identity}<span class="grade-action">View spec</span></summary>${body}</details></li>`;
}

function materialGrade(family, grade, topic) {
  const label = family.name.toLowerCase() === grade.variant.toLowerCase() ? family.name : `${family.name} · ${grade.variant}`;
  if (!gradeHasSpec(grade)) return gradeRow(grade.variant, grade.ref);
  const item = `${label} (${grade.ref})`;
  const mail = `mailto:${contactEmail}?subject=${encodeURIComponent("Material enquiry — " + grade.ref)}&body=${encodeURIComponent(item)}`;
  const rows = grade.specs.map(([key, value]) => `<tr><th scope="row">${e(key)}</th><td>${e(value)}</td></tr>`).join("");
  const enquiry = `<a class="grade-enquiry" href="${e(mail)}" data-inquiry data-item="${e(item)}" data-material-ref="${e(grade.ref)}" data-topic="${e(topic)}">Enquire about ${e(grade.ref)}</a>`;
  const table = `<table class="instrument-specs"><caption class="visually-hidden">${e(grade.variant)} · ${e(grade.ref)}</caption><tbody>${rows}</tbody></table>`;
  return gradeRow(grade.variant, grade.ref, `<div class="grade-body">${materialPhoto(batteryGradePhoto(grade.ref), `Sample · ${grade.ref}`)}${table}${electrodeFigures[grade.ref] ? measurementPlots([electrodeFigures[grade.ref]]) : ""}
      ${enquiry}
    </div>`);
}

const selectionLabels = {
  model: "Models",
  material: "Material types",
  grade: "Grades",
  option: "Options",
};

function materialSelections(family, topic) {
  return Object.entries(selectionLabels).map(([kind, label]) => {
    const grades = family.grades.filter(grade => grade.kind === kind);
    if (!grades.length) return "";
    const list = `<ul class="grade-list">${grades.map(grade => materialGrade(family, grade, topic)).join("")}</ul>`;
    if (kind === "option" && grades.length > 1) {
      return `<details class="material-selections selection-fold" data-kind="${kind}"><summary>${label}</summary>${list}</details>`;
    }
    return `<div class="material-selections" data-kind="${kind}"><h3>${label}</h3>${list}</div>`;
  }).join("");
}

function materialFamily(family, topic) {
  if (!familyHasData(family)) return plainFamily(family, topic);
  const photo = familySampleFigure(family);
  return `<section class="material-family" id="${e(family.slug)}">
    <div class="family-intro${photo ? " with-photo" : ""}"><h3>${e(family.name)}</h3>${photo}</div>
    ${materialSelections(family, topic)}${materialPlots(family)}</section>`;
}

function materialCollection(p) {
  const families = materialCollections[p.id];
  if (!families) return "";
  const groups = new Map();
  for (const family of families) {
    if (!groups.has(family.group)) groups.set(family.group, []);
    groups.get(family.group).push(family);
  }
  const contents = [...groups].map(([group, entries]) => `<div><h3>${e(group)}</h3><ul>
    ${entries.map(family => `<li><a href="#${e(family.slug)}">${e(family.name)}</a></li>`).join("")}</ul></div>`).join("");
  const sections = [...groups].map(([group, entries]) => `<section class="collection-family-group" aria-label="${e(group)}"><h2>${e(group)}</h2>
    ${entries.map(family => materialFamily(family, category(p.category).name)).join("")}</section>`).join("");
  return `<div class="material-collection"><nav id="material-families" aria-labelledby="material-index-title">
    <h2 id="material-index-title">Material families</h2><div class="material-index">${contents}</div></nav>
    ${sections}</div>`;
}

const batteryCardSizes = "(max-width: 640px) min(44vw, 220px), (max-width: 1100px) min(29vw, 220px), min(19vw, 220px)";

function batteryIllustration(base, alt, priority, sizes = batteryCardSizes) {
  const path = e(siteBase + base);
  const cutout = base.startsWith("images/battery-groups/") || base.startsWith("images/battery-directory/") || base === "images/battery-sections/carbon-materials";
  return `<span class="battery-card-image${cutout ? " cutout" : ""}"><img src="${path}-320.webp"
    srcset="${path}-320.webp 320w, ${path}-640.webp 640w" sizes="${priority ? "" : "auto, "}${sizes}"
    width="320" height="320" loading="${priority ? "eager" : "lazy"}"${priority ? ' fetchpriority="high"' : ""} decoding="async" alt="${e(alt)} — illustration"></span>`;
}

function batteryGroupArtwork(group, priority = false) {
  const alt = batteryDirectoryArt[group.id];
  return alt ? batteryIllustration(`images/battery-directory/${group.id}`, alt, priority, "(max-width: 760px) clamp(110px, 31vw, 190px), min(17.5vw, 268px)")
    : batteryIllustration(`images/battery-groups/${group.id}`, group.alt, priority);
}

const batteryTileArt = artwork => `<span class="battery-tile-art" title="Category illustration" aria-hidden="true">${artwork}</span>`;

export function batteryDirectory(area = technologies.find(item => item.id === "battery-technology")) {
  const cards = batteryGroups.map((group, index) => `<a class="battery-group-card"
    href="${e(siteURL(batteryGroupPath(group.id)))}" aria-label="${e(group.name)}">
    <h2>${e(group.name)}</h2>${batteryTileArt(batteryGroupArtwork(group, index === 0))}</a>`).join("");
  const projects = cases.filter(item => item.projectCode?.startsWith(area.casePrefix));
  return `${header("", area.name, "")}<nav class="container battery-directory battery-card-grid" aria-label="Battery categories">
    ${cards}</nav>${homeCases(projects, area)}`;
}

function batterySectionArtwork(section, priority) {
  const art = batterySectionImages[section.art];
  if (art.product) return productArtwork({id: art.product}, priority ? "battery-card" : undefined, "span");
  return batteryIllustration(art.base, art.alt, priority, section.id === "carbon-materials" ? "(max-width: 640px) clamp(104px, 30vw, 148px), 168px" : batteryCardSizes);
}

function batteryEnquiry(item, topic, label) {
  const subject = encodeURIComponent(`JAFORD enquiry — ${item}`);
  return `<a class="grade-enquiry" href="mailto:${contactEmail}?subject=${subject}"
    data-inquiry data-item="${e(item)}" data-topic="${e(topic)}">${e(label)}</a>`;
}

function batterySpecOption(product, spec, name, expanded = false) {
  const suffix = spec.name.match(/ · (JF-CP-\d+)$/);
  const ref = suffix?.[1] || electrodeReferences[product.id]?.[spec.name];
  const label = suffix ? name.replace(suffix[0], "") : name;
  const item = `${product.name} — ${spec.name}${ref && !suffix ? " · " + ref : ""}`;
  // The disclosure already identifies the variant. Preserve actual model
  // numbers and distinguish chemistry, form and measured properties below it.
  const fields = Object.entries(spec.tableFields).filter(([key, value]) =>
    key !== "Model / type" && !(key === "Material identity" && value === spec.tableFields.Material));
  if (!hasQuantity(fields)) return ref ? gradeRow(label, ref) : `<p class="plain-option">${e(name)}</p>`;
  const rows = fields.map(([key, value]) =>
    `<tr><th scope="row">${e(key)}</th><td>${e(value)}</td></tr>`).join("");
  const body = `<div class="battery-option-body">
      <table class="instrument-specs"><caption class="visually-hidden">${e(item)}</caption><tbody>${rows}</tbody></table>
      ${electrodeFigures[spec.name] ? measurementPlots([electrodeFigures[spec.name]]) : ""}
      ${batteryEnquiry(item, category(product.category).name, `Enquire about ${name}`)}</div>`;
  if (ref) return gradeRow(label, ref, body);
  if (expanded) return body;
  return `<details class="battery-product-option"><summary><span>${e(name)}</span><span class="option-spec">Spec</span></summary>${body}</details>`;
}

function familyDisclosure(name, content, id) {
  return `<details class="battery-inline-family"${id ? ` id="${e(id)}"` : ""}>
    <summary>${e(name)}</summary><div class="battery-option-body">${content}</div></details>`;
}

function batteryProductOptions(id, grouped) {
  const product = products.find(item => item.id === id);
  const custom = customCarbonFamilies[id];
  if (custom) {
    return familyDisclosure(custom.name, customCarbonList(custom), product.id);
  }
  const options = optionsFor(product);
  if (grouped) {
    const rows = options.map(spec => batterySpecOption(product, spec, spec.name)).join("");
    return familyDisclosure(product.name, `<ul class="grade-list">${rows}</ul>`, product.id);
  }
  return options.map(spec => batterySpecOption(product, spec,
    options.length > 1 ? `${product.name} — ${spec.name}` : product.name)).join("");
}

function plainFamily(family, topic) {
  return `<section class="material-family battery-inline-family" id="${e(family.slug)}">${family.grades.length > 1 ? `<h3>${e(family.name)}</h3>` : ""}
    <ul class="grade-list">${family.grades.map(grade => materialGrade(family, grade, topic)).join("")}</ul></section>`;
}
function batteryInlineFamily(family, topic) {
  const photo = familyHasData(family) ? familySampleFigure(family) : "";
  const grades = family.grades.map(grade => materialGrade(family, grade, topic)).join("");
  return familyDisclosure(family.name, `${photo}<ul class="grade-list">${grades}</ul>${materialPlots(family)}`, family.slug);
}

function pouchPerformance() {
  const rows = pouchMeasurements.map(([test, conditions, result]) =>
    `<tr><th scope="row">${e(test)}</th><td>${e(conditions)}</td><td>${e(result)}</td></tr>`).join("");
  return `<details class="battery-product-option" id="pouch-performance"><summary>Pouch full-cell performance</summary>
    <div class="battery-option-body"><table class="instrument-specs"><caption>Supplier-reported sample tests</caption>
      <thead><tr><th scope="col">Test</th><th scope="col">Conditions</th><th scope="col">Result</th></tr></thead><tbody>${rows}</tbody></table>
      ${measurementPlots(pouchFigures)}</div></details>`;
}

function batterySection(section, priority) {
  const groups = new Map();
  function add(group, row) {
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(row);
  }
  for (const id of section.products || []) add(section.productGroups?.[id], batteryProductOptions(id, Boolean(section.productGroups?.[id])));
  const variants = (section.variants || []).map(variant => {
    const product = products.find(item => item.id === variant.product);
    const spec = optionsFor(product).find(item => item.name === variant.option);
    return batterySpecOption(product, spec, variant.name);
  }).join("");
  if (section.variantFamily) {
    const {group, name, id} = section.variantFamily;
    add(group, familyDisclosure(name, `<ul class="grade-list">${variants}</ul>`, id));
  }
  const collection = section.collection && products.find(item => item.id === section.collection);
  const familyEntries = (section.families || []).map(slug => materialCollections[collection.id].find(family => family.slug === slug));
  for (const family of familyEntries) {
    add(section.groupFamilies ? family.group : undefined, batteryInlineFamily(family, category(collection.category).name));
  }
  const families = [...groups].map(([name, rows]) => name
    ? `<section class="material-family-group"><h3>${e(name)}</h3>${rows.join("")}</section>`
    : rows.join("")).join("");
  const enquiryItem = section.enquiryItem || section.name;
  const enquiry = section.enquiryOnly ? batteryEnquiry(enquiryItem, "Li / Na battery materials & components", `Enquire about ${enquiryItem.toLowerCase()}`) : "";
  const service = section.service && services.find(item => item.id === section.service);
  const related = section.related;
  const context = [
    service && link(serviceURL(service.id), e(service.name)),
    related && link((related.page ? siteURL(batteryGroupPath(related.page)) : "") + `#${e(related.anchor)}`, e(related.label)),
    section.id === "carbon-materials" && link(productURL(section.collection), "Full electrode and porous carbon range"),
  ].filter(Boolean).join("");
  const titleId = `section-title-${e(section.id)}`;
  return `<details class="battery-section" id="${e(section.id)}" name="battery-sections">
    <summary aria-labelledby="${titleId}"><h2>${batteryTileArt(batterySectionArtwork(section, priority))}<span class="battery-section-title" id="${titleId}">${e(section.name)}</span></h2></summary>
    <div class="battery-section-body">
      ${section.variantFamily ? "" : variants}${section.id === "filled-pouch-cells" ? pouchPerformance() : ""}${families}${enquiry}${context ? `<div class="battery-section-links">${context}</div>` : ""}</div></details>`;
}

export function batteryGroupDetail(group) {
  const siblingLinks = batteryGroups.filter(item => item.id !== group.id).map(item =>
    link(siteURL(batteryGroupPath(item.id)), e(item.name))).join("");
  return `<article class="container detail-page battery-group-page" data-battery-group="${e(group.id)}">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${siteURL()}">Home</a><span>/</span>
      <a href="${e(areaURL("battery-technology"))}">Battery Technology</a></nav>
    <h1 tabindex="-1">${e(group.name)}</h1>
    <div class="battery-card-grid battery-sections">${group.sections.map((section, index) => batterySection(section, index === 0)).join("")}</div>
    <nav class="battery-siblings" aria-label="Other battery categories">${siblingLinks}</nav>
  </article>`;
}

function relatedMaterials(id) {
  const ranges = {
    "research-carbons": [["current-collectors", "Current Collectors"]],
    "current-collectors": [["research-carbons", "Electrode & Porous Carbons"]],
    "spherical-porous-carbon": [["research-carbons", "Explore electrode and porous carbons"]],
    "hard-carbon": [["research-carbons", "View hard-carbon grades", "sodium-ion-hard-carbon"]],
    "copper-sheet": [["current-collectors", "Explore electrode current collectors"]],
  };
  const links = ranges[id];
  if (!links) return "";
  return `<nav class="related-materials" aria-label="Related materials">${links.map(([product, name, anchor]) =>
    link(siteURL(`/products/${product}`) + (anchor ? "#" + anchor : ""), e(name))).join("")}</nav>`;
}

export function productDetail(p, areaId, params = new URLSearchParams()) {
  const backParams = new URLSearchParams();
  for (const key of ["category", "q"]) {
    if (params.get(key)) backParams.set(key, params.get(key));
  }
  const backLink =
    params.get("from") === "catalog"
      ? link(
          e(siteURL(`/products${backParams.size ? `?${backParams}` : ""}`)),
          "← Back to search results",
        )
      : "";
  const c = category(p.category);
  const area =
    areasForProduct(p.id).find((t) => t.id === areaId) ||
    areasForProduct(p.id)[0] || technologies.find(t => t.id === "equipment-supplies");
  const battery = isBatteryProduct(p);
  const sample = battery && batteryProductPhoto(p);
  const figure = battery
    ? (sample ? materialPhoto(sample, `Family example · ${sample.alt}`, true) : "")
    : `<figure class="product-figure">${productArtwork(p, "product")}<figcaption>Representative illustration. Actual appearance and packaging depend on the confirmed model.</figcaption></figure>`;
  const custom = customCarbonFamilies[p.id];
  const specs = battery && !p.collection && !custom ? optionsFor(p) : [];
  const productSpecs = specs.map(spec => batterySpecOption(p, spec, spec.name, specs.length === 1)).join("");
  return `<section class="container detail-page product-detail-page">${backLink}<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${siteURL()}">Home</a><span>/</span><a href="${areaURL(area.id)}">${area.name}</a></nav><div class="detail-intro${figure ? "" : " text-intro"}"><div><p class="eyebrow">${c.name}</p><h1 tabindex="-1">${e(p.name)}</h1>${battery ? "" : `<p class="detail-description">${e(p.description)}</p>`}</div>${figure}</div>${productSpecs && electrodeReferences[p.id] ? `<ul class="grade-list">${productSpecs}</ul>` : productSpecs}${p.collection ? materialCollection(p) : ""}${custom ? `<section id="material-options"><h2>${e(custom.name)}</h2>${customCarbonList(custom)}</section>` : ""}${relatedMaterials(p.id)}${modelList(p)}${!battery && p.note ? `<p class="technical-note">${e(p.note)}</p>` : ""}</section>`;
}
export function serviceCatalog() {
  return `${header("Service index", "All services", "Specialist resources and process expertise to scale and validate your lab innovations.")}<section class="container catalog-section product-grid" aria-label="Service directory">${services.filter(isServiceListed).map(s => servicePreview(s)).join("")}</section>${contact()}`;
}
const serviceArtwork = {
  "polymer-resin-synthesis": "rd-polymer-reactor",
  "small-molecule-synthesis": "rd-molecule-reactor",
  "synthesis-scale-up": "rd-scale-up",
  "carbonization-activation": "rd-carbonization-furnace",
  "sintering-heat-treatment": "rd-rotary-furnace",
  "electrode-processing": "rd-coating",
  "pouch-cell-customization": "rd-stacking",
  "functional-materials-development": "mof-framework",
  "material-characterization": "tem-testing",
  "battery-testing": "battery-cycling",
  "stack-testing": "full-stack",
  "renewable-coupled-testing": "renewable-testing",
  "research-procurement": "glass-reactor-2000ml",
};
const servicePreview = (s, areaId) => `<article class="catalog-row product-module capability-card"><a class="product-module-link" href="${serviceURL(s.id, areaId)}" aria-label="${e(s.name)}"><div class="catalog-card-heading capability-title"><h2>${e(s.name)}</h2>${serviceBadge(s.badge)}</div><figure class="module-figure">${productArtwork({id: s.image || serviceArtwork[s.id]})}</figure><div class="module-content"><p class="module-description">${e(s.preview || s.description)}</p></div></a></article>`;
const modelList = (item, kind = "product") => !showModelSpecifications ? "" : `<section class="model-options" aria-label="Models and specifications"><h2>${kind === "service" ? "Types / options" : "Models / options"}</h2><ul class="model-list">${optionsFor(item, kind).map(spec => `<li class="model-option"><span class="model-name">${e(spec.name)}</span><button type="button" class="spec-link" data-spec-id="${e(spec.id)}" aria-label="Spec: ${e(spec.name)}">Spec</button></li>`).join("")}</ul></section>`;
export function serviceDetail(s, areaId) {
  const area = areasForService(s.id).find(t => t.id === areaId) || areasForService(s.id)[0];
  return `<section class="container detail-page service-detail concise-service"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${siteURL()}">Home</a><span>/</span><a href="${areaURL(area.id)}">${area.name}</a></nav><div class="service-overview"><div><h1 tabindex="-1">${e(s.name)}</h1>${s.introduction ? `<p class="service-introduction">${e(s.introduction)}</p>` : ""}<p class="detail-description">${e(s.description)}</p>${s.story ? `<p class="detail-description service-story">${e(s.story)}</p>` : ""}</div><figure>${productArtwork({id:s.image || serviceArtwork[s.id]}, "service")}</figure></div>${modelList(s, "service")}</section>`;
}

export function specContent(spec) {
  return `<table class="spec-table"><caption id="spec-title" class="visually-hidden">${e(spec.family)} — ${e(spec.name)} specifications</caption><tbody>${Object.entries(spec.tableFields).map(([key,value]) => `<tr><th scope="row">${e(key)}</th><td>${e(value)}</td></tr>`).join("")}</tbody></table>`;
}
export function notFound() {
  return `${header("JAFORD", "Page not found", "This product or service link is not in the current catalog.")}<div class="container detail-next">${link(siteURL("/products"), "Browse products")}${link(siteURL("/services"), "Browse services")}</div>`;
}

const socialIcon = icon => {
  return `<svg class="social-icon social-${icon}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${socialIconPaths[icon]}"></path></svg>`;
};
const socialPresence = () => `<section class="container social-presence" aria-label="Social channels"><div class="social-channels">${socialChannels.map(channel => channel.url
  ? `<a class="social-channel" href="${e(channel.url)}" target="_blank" rel="noopener noreferrer" aria-label="${e(channel.name)}" title="${e(channel.name)} — opens in a new tab">${socialIcon(channel.icon)}</a>`
  : `<span class="social-channel" role="img" aria-label="${e(channel.name)}" title="${e(channel.name)}">${socialIcon(channel.icon)}</span>`).join("")}</div></section>`;
