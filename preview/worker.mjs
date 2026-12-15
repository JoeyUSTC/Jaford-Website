/* global PUBLIC_KNOWLEDGE */
import {askModel,readiness} from "./model.mjs";
import {rows} from "../dist/ask-catalog.json";
export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname==="/api/ask/models")return readiness(request,env);
    if(url.pathname==="/api/ask"){
      try { return await askModel(request,env,rows,undefined,PUBLIC_KNOWLEDGE); }
      catch { console.error("ask_failure","worker"); return Response.json({error:"unavailable"},{status:503}); }
    }
    if(!["GET","HEAD"].includes(request.method))return new Response(null,{status:405});
    return env.ASSETS.fetch(request);
  }
};
