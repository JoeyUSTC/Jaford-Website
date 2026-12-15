/* global PUBLIC_KNOWLEDGE */
import {discover,preferred} from "./full.mjs";
import {askModel,readiness} from "./model.mjs";
import {rows} from "../dist/ask-catalog.json";
export default {
  async fetch(request,env){
    const url=new URL(request.url);
    // Deployment diagnostics within the owner-only Site boundary. No input,
    // transcripts, user data, generation, database operations or raw model lists.
    if(url.pathname==="/preview-health.json" && request.method==="GET"){
      const selection=env.OPENAI_API_KEY ? await discover(env,globalThis.fetch.bind(globalThis)) : {};
      const tier=["primary","secondary","balanced"][preferred.indexOf(selection.model)];
      return Response.json({selection:tier||"unconfirmed",catalog:rows.length},
        {headers:{"Cache-Control":"no-store"}});
    }
    if(url.pathname==="/api/ask/models")return readiness(request,env);
    if(url.pathname==="/api/ask"){
      try { return await askModel(request,env,rows,undefined,PUBLIC_KNOWLEDGE); }
      catch { console.error("ask_failure","worker"); return Response.json({error:"unavailable"},{status:503}); }
    }
    if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405});
    return env.ASSETS.fetch(request);
  }
};
