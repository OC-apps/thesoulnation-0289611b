import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

type Env = Record<string, string | undefined>;
const modes = ["Multijugador", "Horda", "Campaña"] as const;
const platforms = ["Xbox", "PC", "PlayStation"] as const;
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const phone = z.string().trim().regex(/^(?:|\+[1-9][0-9]{7,14})$/);
const tag = z.string().trim().min(2).max(32).regex(/^[\p{L}\p{N} _#.-]+$/u)
  .refine(v => !/\d{8,}/.test(v.replace(/[ ._-]/g, "")), "No incluyas teléfonos en el gamertag");
const publish = z.object({
  gamertag: tag, mode: z.enum(modes), platform: z.enum(platforms),
  kind: z.enum(["now","today","recurring"]), free_slots: z.number().int().min(1).max(3),
  mic: z.boolean(), whatsapp: phone, zone: z.string().min(1).max(80),
  days: z.array(z.number().int().min(0).max(6)).max(7),
  start_time: z.union([time,z.literal("")]), end_time: z.union([time,z.literal("")]),
}).superRefine((d, ctx) => {
  if (d.kind !== "now" && (!d.start_time || d.end_time <= d.start_time))
    ctx.addIssue({code:"custom",message:"Selecciona un horario válido del mismo día"});
  if (d.kind === "recurring" && !d.days.length) ctx.addIssue({code:"custom",message:"Selecciona los días"});
  try { new Intl.DateTimeFormat("es",{timeZone:d.zone}); } catch {
    ctx.addIssue({code:"custom",message:"Zona horaria inválida"});
  }
});
const id = z.string().uuid();
const token = z.string().regex(/^[a-f0-9]{64}$/);
const reasons = z.enum(["Spam","Datos falsos","Conducta inapropiada","Otro"]);
const encoder = new TextEncoder();
const hex = (data: ArrayBuffer | Uint8Array) => Array.from(data instanceof Uint8Array ? data : new Uint8Array(data)).map(n=>n.toString(16).padStart(2,"0")).join("");
const digest = async (v:string) => hex(await crypto.subtle.digest("SHA-256",encoder.encode(v)));
async function hashIp(ip: string, secret: string) {
  const key = await crypto.subtle.importKey("raw",encoder.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return hex(await crypto.subtle.sign("HMAC",key,encoder.encode(ip)));
}
const json = (value: unknown,status=200) => Response.json(value,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"}});
type Post = {id:string;gamertag:string;mode:string;platform:string;kind:string;free_slots:number;mic:boolean;starts_at:string|null;expires_at:string|null};
type Result = {post?:Post;posts?:Post[];state?:string;already_active?:boolean;gamertag?:string;whatsapp?:string|null;mode?:string; [key:string]:unknown};
async function notify(post:Post, env:Env) {
  const link = "https://thesoulnation.org/busco-equipo?post="+encodeURIComponent(post.id);
  const window = post.starts_at && post.expires_at
    ? new Date(post.starts_at).toISOString().slice(0,16).replace("T"," ")+" — "+new Date(post.expires_at).toISOString().slice(0,16).replace("T"," ")+" UTC"
    : "";
  const message = "BUSCO EQUIPO · THE SOUL NATION\n"+post.gamertag+" · "+post.mode+" · "+post.platform+"\n"+
    (post.kind==="now"?"Jugando ahora · ":"")+window+"\n"+post.free_slots+" lugar(es) libre(s) · "+(post.mic?"Con micrófono":"Sin micrófono")+"\n"+link;
  const requests: Promise<Response>[] = [];
  const send = (url:string,body:unknown) => fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(4000)});
  if (env.LFG_DISCORD_WEBHOOK_URL) requests.push(send(env.LFG_DISCORD_WEBHOOK_URL,{content:message,allowed_mentions:{parse:[]}}));
  if (env.LFG_TELEGRAM_BOT_TOKEN && env.LFG_TELEGRAM_CHAT_ID) requests.push(send("https://api.telegram.org/bot"+env.LFG_TELEGRAM_BOT_TOKEN+"/sendMessage",{chat_id:env.LFG_TELEGRAM_CHAT_ID,text:message,link_preview_options:{is_disabled:true}}));
  const results = await Promise.allSettled(requests);
  if (results.some(r=>r.status==="rejected" || !r.value.ok)) console.warn("[lfg] No se pudo entregar un aviso.");
}

export async function handleLfg(request: Request, bindings: unknown): Promise<Response> {
  const env:Env = {...process.env,...(bindings as Env)};
  const url = new URL(request.url);
  if (!["GET","POST"].includes(request.method)) return json({error:"Método no permitido"},405);
  if (request.method==="POST" && request.headers.get("origin")!==url.origin) return json({error:"Origen no permitido"},403);
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY || !env.LFG_IP_SECRET || env.LFG_IP_SECRET.length<32)
    return json({error:"Busco equipo todavía está en configuración. Intenta más tarde."},503);
  const db=createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  let action="list";
  let data:Record<string,unknown>={};
  let rawToken:string|undefined;
  let ipHash="";
  try {
    if (request.method==="POST") {
      if (!request.headers.get("content-type")?.startsWith("application/json")) return json({error:"Formato inválido"},415);
      if (Number(request.headers.get("content-length"))>4096) return json({error:"Solicitud demasiado grande"},413);
      const reader=request.body?.getReader();
      if (!reader) return json({error:"Solicitud inválida"},400);
      let bytes=0, body="";
      const decoder=new TextDecoder();
      while (true) { const part=await reader.read(); if (part.done) break; bytes+=part.value.byteLength; if(bytes>4096){await reader.cancel();return json({error:"Solicitud demasiado grande"},413);} body+=decoder.decode(part.value,{stream:true}); }
      body+=decoder.decode();
      const input=z.object({action:z.enum(["publish","activate","close","full","manage","join","report"]),data:z.unknown()}).parse(JSON.parse(body));
      action=input.action;
      const ip=request.headers.get("CF-Connecting-IP") || (["localhost","127.0.0.1"].includes(url.hostname)?"local-dev":"");
      if(!ip) return json({error:"No fue posible validar la conexión"},403);
      ipHash=await hashIp(ip,env.LFG_IP_SECRET);
      if(action==="publish"){
        const p=publish.parse(input.data);
        rawToken=hex(crypto.getRandomValues(new Uint8Array(32)));
        data={...p,whatsapp:p.whatsapp.replace("+",""),days:[...new Set(p.days)],token_hash:await digest(rawToken)};
      } else if(["activate","close","full","manage"].includes(action)){
        const p=z.object({id,token}).parse(input.data);
        data={id:p.id,token_hash:await digest(p.token)};
      } else if(action==="report") data=z.object({id,reason:reasons}).parse(input.data);
      else data=z.object({id}).parse(input.data);
    }
    const {data:result,error}=await db.rpc("lfg_dispatch",{a:action,d:data,ip:ipHash});
    if(error){
      if(error.code==="P0001") return json({error:error.message},error.message.startsWith("Límite")?429:400);
      console.warn("[lfg] Error de base de datos",error.code);
      return json({error:"El tablero no está disponible. Intenta más tarde."},503);
    }
    const out=result as Result;
    if(action==="join"){
      if(out.whatsapp && /^[1-9][0-9]{7,14}$/.test(out.whatsapp)){
        return json({url:"https://wa.me/"+out.whatsapp+"?text="+encodeURIComponent("Hola, vi tu publicación en Soul Nation, quiero unirme a tu equipo de "+out.mode),gamertag:out.gamertag});
      }
      return json({gamertag:out.gamertag});
    }
    if((action==="publish"||action==="activate")&&out.post&&out.state==="active"&&!out.already_active) await notify(out.post,env);
    return json(rawToken?{...out,token:rawToken}:out);
  } catch(e) {
    if(e instanceof z.ZodError || e instanceof SyntaxError) return json({error:e instanceof z.ZodError?e.issues[0]?.message||"Revisa los campos":"Solicitud inválida"},400);
    console.warn("[lfg] Error de solicitud");
    return json({error:"No pudimos completar la solicitud. Intenta más tarde."},503);
  }
}
