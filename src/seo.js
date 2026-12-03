import { escapeHtml } from "./pages.js";
import { batteryGroups } from "./battery-directory.js";
import { batteryGroupPath, publicPath } from "./url-paths.js";
import { contactEmail } from "./contact-presence.js";
import { hardCarbonOptions } from "./hard-carbon-options.js";

export const origin = "https://jaford.com";
export const canonicalURL = page => origin + (page.path === "/" ? "/" : `${page.path}/`);
const brandIcon = `${origin}/brand/jaford-preview-v2.png`;
const json = value => JSON.stringify(value).replace(/</g, "\\u003c");
export function structuredData(page) {
  if (!page.indexable) return null;
  const url = canonicalURL(page);
  const organization = {"@type":"Organization", "@id":`${origin}/#organization`, name:"JAFORD", url:`${origin}/`, email:contactEmail, logo:{"@type":"ImageObject",url:brandIcon}};
  const website = {"@type":"WebSite", "@id":`${origin}/#website`, url:`${origin}/`, name:"JAFORD", inLanguage:"en", publisher:{"@id":organization["@id"]}};
  const collectionPage = page.item?.collection || ["products","services","cases","technology","battery-group"].includes(page.type);
  const webpage = {"@type":page.type === "contact" ? "ContactPage" : collectionPage ? "CollectionPage" : "WebPage", "@id":`${url}#webpage`, url, name:page.title, description:page.description, inLanguage:"en", isPartOf:{"@id":website["@id"]}};
  const graph = [organization, website, webpage];
  if (["product", "service", "instrument", "case", "battery-group"].includes(page.type)) {
    const parent = page.type === "case" ? {name:"Case studies",path:"/cases/"} : {name:page.area.name,path:`${publicPath(`/technologies/${page.area.id}`)}/`};
    const crumbs = [{name:"Home",url:`${origin}/`},{name:parent.name,url:origin+parent.path},{name:page.item.name || page.item.title,url}];
    graph.push({"@type":"BreadcrumbList","@id":`${url}#breadcrumb`,itemListElement:crumbs.map((crumb,i)=>({"@type":"ListItem",position:i+1,name:crumb.name,item:crumb.url}))});
    webpage.breadcrumb = {"@id":`${url}#breadcrumb`};
  }
  if (page.type === "battery-group" || (page.type === "technology" && page.area.id === "battery-technology")) {
    const entries = page.type === "battery-group"
      ? page.item.sections.map(section => ({name: section.name, url: `${url}#${section.id}`}))
      : batteryGroups.map(group => ({name: group.name, url: `${origin}${batteryGroupPath(group.id)}/`}));
    const listId = url + "#categories";
    graph.push({"@type":"ItemList", "@id":listId, numberOfItems:entries.length,
      itemListElement:entries.map((entry, index) => ({"@type":"ListItem", position:index + 1, ...entry}))});
    webpage.mainEntity = {"@id":listId};
  }
  // No prices, reviews, credentials, unavailable model data or supplier claims.
  if (page.type === "service") {
    graph.push({"@type":"Service","@id":`${url}#service`,url,name:page.item.name,description:page.item.description,provider:{"@id":organization["@id"]}});
    webpage.mainEntity = {"@id":`${url}#service`};
  }
  if (page.type === "product" && page.item.id === "hard-carbon") {
    graph.push({"@type":"ItemList", "@id":`${url}#material-options`, name:"Hard Carbon Options", itemListOrder:"https://schema.org/ItemListUnordered", numberOfItems:hardCarbonOptions.length,
      itemListElement:hardCarbonOptions.map((option,index)=>({"@type":"ListItem",position:index+1,name:option.name,description:`${option.precursor}. ${option.focus} Selection considerations: ${option.selection}`}))});
    webpage.mainEntity = {"@id":`${url}#material-options`};
  }
  return {"@context":"https://schema.org","@graph":graph};
}

export function seoTags(page) {
  const e = escapeHtml, url = canonicalURL(page), graph = structuredData(page);
  return `<title>${e(page.title)}</title>
<meta name="description" content="${e(page.description)}">
<meta name="robots"${page.type === "owner" ? " data-private-insights" : ""} content="${page.indexable ? "index, follow, max-image-preview:large" : page.type === "owner" ? "noindex, nofollow, noarchive" : "noindex, follow"}">
${page.type === "not-found" || page.type === "owner" ? "" : `<link rel="canonical" href="${e(url)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="JAFORD">
<meta property="og:title" content="${e(page.title)}">
<meta property="og:description" content="${e(page.description)}">
<meta property="og:url" content="${e(url)}">
<meta property="og:image" content="${brandIcon}">
<meta property="og:image:width" content="256">
<meta property="og:image:height" content="256">
<meta property="og:image:alt" content="JAFORD">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${e(page.title)}">
<meta name="twitter:description" content="${e(page.description)}">
<meta name="twitter:image" content="${brandIcon}">
${graph ? `<script type="application/ld+json">${json(graph)}</script>` : ""}`;
}

export function applySEO(page) {
  document.head.querySelectorAll('title, meta[name="description"], meta[name="robots"], link[rel="canonical"], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]').forEach(node=>node.remove());
  document.head.insertAdjacentHTML("beforeend", seoTags(page));
}
