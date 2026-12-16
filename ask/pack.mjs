// Publish this Worker separately from GitHub Pages. No preview files are included.
import {fullCatalog} from "./full-catalog.mjs";
import {catalog} from "./catalog.mjs";
import {build} from "esbuild";
import {mkdirSync,copyFileSync,writeFileSync,existsSync} from "node:fs";
import {resolve} from "node:path";
const out=resolve(process.argv[2]);
if(existsSync(out))throw Error("Choose a new staging path.");
mkdirSync(out,{recursive:true});
const rows=catalog(), knowledge=fullCatalog(rows);
const contents='import {service} from "./ask/service.mjs";export default service('+
  JSON.stringify(knowledge)+','+JSON.stringify(rows.map(r=>r.ref))+');';
await build({stdin:{contents,resolveDir:process.cwd()},outfile:out+"/dist/server/index.js",bundle:true,format:"esm",platform:"browser",target:"es2022"});
mkdirSync(out+"/drizzle/meta",{recursive:true});
copyFileSync("ask/usage.sql",out+"/drizzle/0000_preview_usage.sql");
copyFileSync("ask/turns.sql",out+"/drizzle/0001_ask_turns.sql");
writeFileSync(out+"/drizzle/meta/_journal.json",JSON.stringify({version:"7",dialect:"sqlite",entries:[
  {idx:0,version:"6",when:1797292800000,tag:"0000_preview_usage",breakpoints:true},
  {idx:1,version:"6",when:1797401800000,tag:"0001_ask_turns",breakpoints:true}
]}));
