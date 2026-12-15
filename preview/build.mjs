// Isolated review artifact. No deployment credentials, inbox or production analytics.
import { build } from "vite";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync, rmSync } from "node:fs";
import { catalog } from "./catalog.mjs";
import { publicRoutes } from "../scripts/route-inventory.mjs";

const rows=catalog();
const env={ ...process.env, FORMSPREE_FORM_ID:"", CONTACT_WORKER_ORIGIN:"", GITHUB_ACTIONS:"false" };
await build({
  configFile:false, envFile:false, mode:"ask", base:"./",
  define:{
    "import.meta.env.VITE_ASK_PREVIEW":JSON.stringify("1"),
    "import.meta.env.VITE_ANALYTICS_COLLECT_URL":JSON.stringify(""),
    "import.meta.env.VITE_ANALYTICS_ADMIN_URL":JSON.stringify(""),
  },
  plugins:[{name:"jaford-review-style",transformIndexHtml:{order:"pre",handler:html=>html.replace("</head>",'<link rel="stylesheet" href="/preview/style.css"></head>')}}],
});
execFileSync(process.execPath,["scripts/prerender.mjs","dist"],{env,stdio:"inherit"});
for (const file of ["CNAME","indexnow-key.txt","seo-manifest.json","sitemap.xml","owner-insights",".nojekyll"]) {
  rmSync("dist/"+file,{recursive:true,force:true});
}
const policy = `<meta http-equiv="Content-Security-Policy" content="connect-src 'self'; form-action 'none'; object-src 'none'; base-uri 'none'"><meta name="referrer" content="no-referrer">`;
const files=readdirSync("dist",{recursive:true}).filter(s=>s.endsWith(".html"));
for (const file of files) {
  const path="dist/"+file;
  const html=readFileSync(path,"utf8")
    .replace("<head>","<head>"+policy)
    .replace(/<meta name="robots"[^>]*>/g,'<meta name="robots" content="noindex, nofollow, noarchive">')
    .replace(/href="mailto:[^"]*"/gi,"")
    .replace(/<p class="email-fallback">[\s\S]*?<\/p>/,'<p class="email-fallback">Preview only. No email will be sent.</p>')
    .replace(/<p class="form-note">[\s\S]*?<\/p>/,'<p class="form-note">Preview only. No email will be sent.</p>');
  if (/jaford-contact|formspree\.io|mailto:/i.test(html)) throw Error("Unexpected delivery route in "+file);
  writeFileSync(path,html);
}
writeFileSync("dist/robots.txt","User-agent: *\nDisallow: /\n");
writeFileSync("dist/ask-catalog.json",JSON.stringify({rows,modelEnabled:false}));
const version=JSON.parse(readFileSync("dist/version.json"));
writeFileSync("dist/version.json",JSON.stringify({...version,preview:true,delivery:"draft-only",catalog:rows.length}));
for (const route of publicRoutes) {
  const html=readFileSync("dist"+route+"/index.html","utf8");
  if(!html.includes("noindex")||!html.includes("form-action 'none'")) throw Error(route);
}
console.log("Preview only:",files.length,"pages,",rows.length,"public entries.");
