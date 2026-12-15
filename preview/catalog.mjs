// Only index the product and grade text already rendered on public product pages.
// The model never sees the source registry, unlisted pages, form fields or site visitors.
import { publicRoutes } from "../scripts/route-inventory.mjs";
import { resolveRoute } from "../src/routes.js";
import { renderPage } from "../src/render-page.js";
import { referencePath } from "../src/battery-records.js";
const entities = {amp:"&",quot:'"',lt:"<",gt:">","#39":"'"};
const plain = s => s.replace(/<[^>]*>/g,"").replace(/&(amp|quot|lt|gt|#39);/g, (_,k)=>entities[k]).trim();

export function catalog() {
  const rows = new Map();
  for (const path of publicRoutes) {
    const page = resolveRoute(path);
    if (!["product","battery-group"].includes(page.type)) continue;
    const html = renderPage(page);
    for (const match of html.matchAll(/class="material-grade" id="(JF-[A-Z]+-\d+)"([\s\S]*?)<\/li>/g)) {
      const [,ref,item] = match;
      if (path !== referencePath(ref)) continue;
      const name = plain(item.match(/class="grade-name">([^<]+)</)[1]);
      const product = plain(item.match(/data-quote="([^"]+)"/)[1]);
      const model = plain(item.match(/data-model="([^"]+)"/)?.[1] || "");
      const specs = Array.from(item.matchAll(/<th scope="row">(.*?)<\/th><td>(.*?)<\/td>/g),
        ([,key,value])=>[plain(key),plain(value)]);
      rows.set(ref,{ref, name, product, model, specs, href:path+"/#"+ref});
    }
  }
  if (!rows.size) throw Error("Empty public catalog");
  return [...rows.values()];
}
