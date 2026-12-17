// Do not trust IPs supplied in JSON, Forwarded or X-Forwarded-For.
// The session ID groups messages only. It never grants read access.
export async function recordTurn(request,db,input,model,generate) {
  const opt=input.recording;
  // The existing column stores a version. Inline disclosure is distinct from
  // the legacy explicit opt-in. Ambiguous and unknown flags never enable storage.
  const version=opt?.notice==="notice-v2" && opt.consent===undefined ? opt.notice :
    opt?.consent==="review-v1" && opt.notice===undefined ? opt.consent : null;
  if(!version || typeof opt.session!=="string" ||
     !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(opt.session) ||
     !Number.isSafeInteger(opt.turn) || opt.turn<1) return generate({});
  const ip=request.headers.get("cf-connecting-ip");
  const observed=ip && /^[0-9a-f:.]{2,45}$/i.test(ip) ? ip : null;
  let row;
  try {
    row=await db.prepare(`INSERT INTO ask_turns
      (session_id,turn_no,received_utc,ip,question,prior_answers,consent,model)
      VALUES(?,?,?,?,?,?,?,?) RETURNING id`).bind(opt.session,opt.turn,new Date().toISOString(),
      observed,input.question,input.history?.length??0,version,model).first();
  } catch { console.error("ask_record_insert_failed"); }
  // Never retry generation or prevent service on a storage fault.
  const output={};
  let result;
  try {
    result=await generate(output);
    return result;
  } finally {
    if(row) {
      try {
        await db.prepare(`UPDATE ask_turns SET finished_utc=?,http_status=?,answer=?,model_text=?,refs_json=?
          WHERE id=?`).bind(new Date().toISOString(),result?.status??503,output.answer??null,
          output.raw??null,JSON.stringify(output.refs??[]),row.id).run();
      } catch { console.error("ask_record_update_failed"); }
    }
  }
}
