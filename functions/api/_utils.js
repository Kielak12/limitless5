// Shared utils for API responses and auth cookie handling
export function json(data, status=200, headers={}){
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type":"application/json; charset=utf-8",
      ...headers
    }
  });
}

export function text(body, status=200, headers={}){
  return new Response(body, {status, headers: {"content-type":"text/plain; charset=utf-8", ...headers}});
}

export function parseCookies(cookieHeader=""){
  const out = {};
  cookieHeader.split(/;\s*/).forEach(part=>{
    const [k, ...rest] = part.split("=");
    if(!k) return;
    out[decodeURIComponent(k)] = decodeURIComponent(rest.join("=")||"");
  });
  return out;
}

export function isAdmin(request){
  const cookies = parseCookies(request.headers.get("cookie")||"");
  return cookies.admin === "1";
}

export function setAdminCookie(){
  // 7 dni
  const maxAge = 7*24*60*60;
  return {
    "Set-Cookie": "admin=1; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age="+maxAge
  };
}

export function clearAdminCookie(){
  return {
    "Set-Cookie": "admin=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
  };
}

export async function ensureSchema(DB){
  // Idempotent create
  await DB.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS quotes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      company TEXT,
      website TEXT,
      plan TEXT,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      ip TEXT,
      user_agent TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes(created_at DESC);
  `);
}
