import { createClient } from "@supabase/supabase-js";

type Env = Record<string, string | undefined>;
type Verify = (url: string, key: string, token: string) => Promise<boolean>;
const response = (data: unknown, status=200) => Response.json(data, {
  status, headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", "Vary": "Authorization" },
});

function whatsappInvitation(raw?: string): string | null {
  try {
    const url = new URL(raw || "");
    if(url.protocol !== "https:" || url.hostname !== "chat.whatsapp.com" || url.port || url.username || url.password ||
      !/^\/[A-Za-z0-9_-]{8,80}\/?$/.test(url.pathname)) return null;
    // Strip tracking parameters; never accept arbitrary redirects.
    return url.origin + url.pathname;
  } catch { return null; }
}

async function verifyEmail(url: string,key: string,token: string) {
  const supabase=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const {data,error}=await supabase.auth.getUser(token);
  // Never trust browser session data or an unverified JWT.
  return !error && !!data.user?.email && !!data.user.email_confirmed_at && !data.user.is_anonymous;
}

export async function handleCommunity(request: Request, bindings: unknown, verify: Verify=verifyEmail): Promise<Response> {
  const env:Env={...process.env,...(bindings as Env)};
  const url=new URL(request.url);
  const key=env.LFG_AUTH_PUBLISHABLE_KEY;
  const supabase=env.SUPABASE_URL;
  const invitation=whatsappInvitation(env.LFG_COMMUNITY_WHATSAPP_URL);
  // Do not accidentally return a server key in the public bootstrap.
  const publicKey=key?.startsWith("sb_publishable_");
  const ready=!!(supabase && publicKey && invitation);
  if(request.method==="GET") return response(ready?{enabled:true,url:supabase,key}:{enabled:false});
  if(request.method!=="POST") return response({error:"Método no permitido."},405);
  if(request.headers.get("origin")!==url.origin)return response({error:"Origen no permitido."},403);
  if(!ready || !key || !supabase || !invitation)return response({error:"El grupo todavía no está disponible."},503);
  const authorization=request.headers.get("authorization") || "";
  const match=authorization.match(/^Bearer ([A-Za-z0-9_.-]{20,8192})$/);
  if(!match)return response({error:"Inicia sesión con tu correo confirmado."},401);
  try {
    if(!await verify(supabase,key,match[1]))return response({error:"Confirma tu correo o inicia sesión de nuevo."},401);
    return response({url:invitation});
  } catch {
    return response({error:"No pudimos comprobar tu sesión. Intenta de nuevo."},503);
  }
}
