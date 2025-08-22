import { json, isAdmin } from "./_utils.js";

export async function onRequestGet({ request }){
  if(!isAdmin(request)){
    return json({ ok:false }, 401);
  }
  return json({ ok:true }, 200);
}
