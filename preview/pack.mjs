// Run after the preview build. Keep all browser assets separate from the worker.
import {build} from "esbuild";
import {cpSync,mkdirSync,copyFileSync,writeFileSync,existsSync} from "node:fs";
import {resolve} from "node:path";
const out=resolve(process.argv[2]);
if(existsSync(out))throw Error("Choose an empty staging path.");
mkdirSync(out,{recursive:true});
cpSync("dist",out+"/dist/client",{recursive:true});
await build({entryPoints:["preview/worker.mjs"],outfile:out+"/dist/server/index.js",bundle:true,format:"esm",platform:"browser",target:"es2022"});
mkdirSync(out+"/drizzle/meta",{recursive:true});
copyFileSync("preview/usage.sql",out+"/drizzle/0000_preview_usage.sql");
writeFileSync(out+"/drizzle/meta/_journal.json",JSON.stringify({version:"7",dialect:"sqlite",entries:[
  {idx:0,version:"6",when:1797292800000,tag:"0000_preview_usage",breakpoints:true}
]}));
