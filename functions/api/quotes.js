import { json, text, ensureSchema, isAdmin } from "./_utils.js";

export async function onRequestGet({ request, env }){
  await ensureSchema(env.DB);
  if(!isAdmin(request)){
    return json({ ok:false, error:"UNAUTHORIZED" }, 401);
  }
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  let sql = "SELECT id, created_at, name, email, phone, company, website, plan, message, status FROM quotes";
  let params = [];
  if(q){
    sql += " WHERE name LIKE ? OR email LIKE ? OR company LIKE ? OR website LIKE ? OR message LIKE ?";
    const like = `%${q}%`;
    params = [like, like, like, like, like];
  }
  sql += " ORDER BY datetime(created_at) DESC LIMIT 500";
  const rows = await env.DB.prepare(sql).bind(...params).all();
  return json({ ok:true, items: rows.results || [] });
}

export async function onRequestPost({ request, env }){
  await ensureSchema(env.DB);
  let body;
  try{
    const ct = request.headers.get("content-type") || "";
    if(ct.includes("application/json")){
      body = await request.json();
    } else if(ct.includes("application/x-www-form-urlencoded")){
      const text = await request.text();
      body = Object.fromEntries(new URLSearchParams(text).entries());
    } else {
      // Try as formData (multipart)
      const form = await request.formData();
      body = Object.fromEntries(form.entries());
    }
  }catch{
    return json({ ok:false, error:"INVALID_BODY" }, 400);
  }

  const required = ["name","email","message"];
  for (const k of required){
    if(!body[k] || String(body[k]).trim() === ""){
      return json({ ok:false, error:"MISSING_"+k.toUpperCase() }, 400);
    }
  }

  const now = new Date().toISOString();
  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "";
  const ua = request.headers.get("user-agent") || "";

  const stmt = env.DB.prepare(`
    INSERT INTO quotes (created_at, name, email, phone, company, website, plan, message, status, ip, user_agent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)
  `).bind(
    now,
    String(body.name||"").trim(),
    String(body.email||"").trim(),
    String(body.phone||"").trim(),
    String(body.company||"").trim(),
    String(body.website||"").trim(),
    String(body.plan||"").trim(),
    String(body.message||"").trim(),
    ip,
    ua
  );

  try{
    const info = await stmt.run();
    return json({ ok:true, id: info.meta?.last_row_id || null });
  }catch(err){
    return json({ ok:false, error:"DB_ERROR", details: String(err) }, 500);
  }
}

// OPTIONS for preflight safety
export function onRequestOptions(){
  return text("", 204, {
    "Access-Control-Allow-Origin":"*",
    "Access-Control-Allow-Methods":"GET, POST, OPTIONS",
    "Access-Control-Allow-Headers":"Content-Type"
  });
}
