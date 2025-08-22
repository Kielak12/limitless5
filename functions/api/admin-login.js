import { json, text, setAdminCookie } from "./_utils.js";

export async function onRequestPost({ request }){
  let body;
  try{
    body = await request.json();
  }catch{
    return json({ ok:false, error:"INVALID_JSON" }, 400);
  }
  const { username, password } = body || {};
  // Both must be exactly "123"
  if(String(username) === "123" && String(password) === "123"){
    return json({ ok:true }, 200, setAdminCookie());
  } else {
    return json({ ok:false, error:"UNAUTHORIZED" }, 401);
  }
}

// OPTIONS for CORS/preflight safety (same-origin in Pages, but safe to include)
export function onRequestOptions(){
  return text("", 204, {
    "Access-Control-Allow-Origin":"*",
    "Access-Control-Allow-Methods":"POST, OPTIONS",
    "Access-Control-Allow-Headers":"Content-Type"
  });
}
