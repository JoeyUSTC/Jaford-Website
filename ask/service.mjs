import {discover} from "./full.mjs";
import {askModel} from "./model.mjs";

// CORS limits browser origins. The atomic database cap is the spend control.
const origins=new Set(["https://jaford.com","https://www.jaford.com"]);
const empty=status=>new Response(null,{status,headers:{"Cache-Control":"no-store"}});
export function service(knowledge,refs,send=(...args)=>globalThis.fetch(...args)){
  const allowed=new Set(refs);
  return {
    async fetch(request,env){
      const url=new URL(request.url);
      if(url.pathname!=="/api/ask" || url.search)return empty(404);
      const origin=request.headers.get("origin");
      if(!origins.has(origin))return empty(403);
      const headers={"Access-Control-Allow-Origin":origin,"Vary":"Origin",
        "Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex"};
      if(request.method==="OPTIONS"){
        if(request.headers.get("access-control-request-method")!=="POST")return empty(405);
        return new Response(null,{status:204,headers:{...headers,
          "Access-Control-Allow-Methods":"POST","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"600"}});
      }
      if(request.method==="GET"){
        // Read-only deployment verification. No chat request, data entry or model list exposed.
        const selected=env.OPENAI_API_KEY && env.DB ? await discover(env,send) : {};
        return Response.json(selected.model?{model:selected.model,catalog:allowed.size}:{ready:false},
          {headers,status:selected.model?200:503});
      }
      if(request.method!=="POST")return empty(405);
      try{
        const r=await askModel(request,env,allowed,knowledge,send);
        if(!r.ok)return new Response(null,{status:r.status,headers});
        return new Response(r.body,{status:r.status,headers:{...headers,"Content-Type":"application/json"}});
      }catch{
        console.error("ask_failure","service");
        return new Response(null,{status:503,headers});
      }
    }
  };
}
