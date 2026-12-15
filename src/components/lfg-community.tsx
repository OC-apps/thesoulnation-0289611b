import { useEffect, useState, type FormEvent } from "react";
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { Users, Mail, ArrowUpRight, Check, Lock } from "lucide-react";

const endpoint="/api/lfg-community";
type Config={enabled:boolean;url?:string;key?:string};
const button="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#F05E07] px-4 py-2.5 text-sm font-bold text-[#080b20] transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50";
let communityClient:SupabaseClient|undefined;
function clientFor(config:Config) {
  if(!communityClient && config.url && config.key) communityClient=createClient(config.url,config.key,{
    auth:{storageKey:"tsn-gamers-community-auth-v1",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"pkce"},
  });
  return communityClient;
}

export function LfgCommunity(){
  const [config,setConfig]=useState<Config|null>(null);
  const [session,setSession]=useState<Session|null>(null);
  const [email,setEmail]=useState("");
  const [open,setOpen]=useState(false);
  const [consent,setConsent]=useState(false);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [invitation,setInvitation]=useState("");
  const [unavailable,setUnavailable]=useState(false);
  useEffect(()=>{
    let disposed=false;
    let unsubscribe:(()=>void)|undefined;
    void (async()=>{
      try{
        const res=await fetch(endpoint,{cache:"no-store"});
        if(!res.ok)throw Error("No disponible");
        const result=await res.json() as Config;
        if(disposed)return;
        setConfig(result);
        if(!result.enabled)return;
        const client=clientFor(result);
        if(!client)return;
        const {data}=client.auth.onAuthStateChange((_event,s)=>{
          if(disposed)return;
          setSession(s);
          setInvitation("");
          if(s)setOpen(true);
        });
        unsubscribe=()=>data.subscription.unsubscribe();
        const current=await client.auth.getSession();
        if(!disposed && current.data.session){setSession(current.data.session);setOpen(true);}
      }catch{if(!disposed)setUnavailable(true);}
    })();
    return()=>{disposed=true;unsubscribe?.();};
  },[]);
  async function register(e:FormEvent){
    e.preventDefault();
    if(!config?.enabled||!consent||!communityClient)return;
    setBusy(true);setNotice("");
    try{
      const redirect=window.location.origin+"/busco-equipo";
      const {error}=await communityClient.auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:redirect,shouldCreateUser:true}});
      if(error)throw error;
      setNotice("Revisa tu correo y abre el enlace de acceso en este mismo navegador. No necesitas contraseña.");
    }catch{setNotice("No pudimos enviar el enlace. Verifica tu correo y vuelve a intentar más tarde.");}
    finally{setBusy(false);}
  }
  async function reveal(){
    if(!communityClient)return;
    setBusy(true);setNotice("");setInvitation("");
    try{
      const {data}=await communityClient.auth.getSession();
      if(!data.session?.access_token)throw Error("Inicia sesión de nuevo con tu correo.");
      const res=await fetch(endpoint,{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token},cache:"no-store"});
      const out=await res.json() as {url?:string;error?:string};
      if(!res.ok||!out.url)throw Error(out.error||"El grupo no está disponible.");
      const target=new URL(out.url);
      if(target.protocol!=="https:"||target.hostname!=="chat.whatsapp.com")throw Error("Invitación no válida.");
      setInvitation(target.href);
    }catch(e){setNotice(e instanceof Error?e.message:"No fue posible obtener la invitación.");}
    finally{setBusy(false);}
  }
  async function logout(){
    setBusy(true);setInvitation("");
    try{
      const result=await communityClient?.auth.signOut({scope:"local"});
      if(result?.error)throw result.error;
      setSession(null);setNotice("Sesión cerrada.");
    }catch{setNotice("No pudimos cerrar tu sesión. Intenta de nuevo.");}
    finally{setBusy(false);}
  }
  return <section id="comunidad-players" className="mb-6 overflow-hidden rounded-2xl border border-[#F05E07]/40 bg-[#101252]/60 p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-5">
      <div className="max-w-xl">
        <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[#F05E07]"><Users size={16}/> Comunidad de jugadores</p>
        <h2 className="text-xl font-bold sm:text-2xl">Juega. Conecta. Haz comunidad.</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/75">Únete al grupo de WhatsApp de jugadores de Gears of War, encuentra compañeros y organiza partidas. No tienes que pertenecer al equipo oficial de The Soul Nation.</p>
        <p className="mt-2 text-xs text-white/60">Registrarte es opcional. Puedes seguir buscando equipo sin una cuenta.</p>
      </div>
      <button type="button" className={button} aria-expanded={open} onClick={()=>{setOpen(v=>!v);setNotice("");}}>{open?"Cerrar":session?"Mi acceso":"Unirme a la comunidad"} <ArrowUpRight size={16}/></button>
    </div>
    {open&&<div className="mt-5 border-t border-white/15 pt-5">
      {unavailable?<p role="status" className="text-sm text-white/70">No pudimos cargar el registro. Vuelve a intentar más tarde.</p>:!config?<p className="text-sm text-white/70">Cargando registro…</p>:!config.enabled?<p role="status" className="text-sm text-white/70"><Lock size={16} className="mr-2 inline" /> Estamos preparando el acceso al grupo. Pronto podrás registrarte.</p>:session?<>
        <p className="mb-3 flex items-center gap-2 text-sm font-bold text-white"><Check size={18} className="text-[#F05E07]"/> Sesión iniciada · {session.user.email}</p>
        <p className="mb-4 text-sm text-white/75">Tu registro no te convierte en integrante del roster de Soul Nation. Respeta las reglas del grupo y a los demás jugadores. Al ingresar a WhatsApp, otros participantes podrían ver tu número.</p>
        <div className="flex flex-wrap gap-3">
          {invitation?<a className={button} href={invitation} target="_blank" rel="noopener noreferrer">Abrir grupo de WhatsApp <ArrowUpRight size={16}/></a>:<button className={button} disabled={busy} onClick={reveal}>Obtener acceso al grupo <ArrowUpRight size={16}/></button>}
          <button type="button" disabled={busy} onClick={logout} className="min-h-11 rounded-lg border border-white/25 px-4 text-sm font-bold text-white">Cerrar sesión</button>
        </div>
      </>:<form className="max-w-lg space-y-3" onSubmit={register}>
        <h3 className="text-lg font-bold">Crea tu acceso con tu correo</h3>
        <p className="text-sm text-white/75">Te enviaremos un enlace de verificación. Si ya te registraste, también puedes iniciar sesión de esta forma.</p>
        <label className="grid gap-1 text-sm font-bold">Correo electrónico<input className="min-h-11 rounded-lg border border-white/20 bg-[#080b20] px-3 py-2 text-white outline-none focus:border-[#F05E07]" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} maxLength={254} required placeholder="tu@correo.com"/></label>
        <label className="flex items-start gap-2 text-sm text-white/75"><input className="mt-1" type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/> Quiero formar parte de la comunidad de jugadores y acepto recibir un correo para verificar mi acceso.</label>
        <button type="submit" className={button} disabled={busy||!consent}><Mail size={17}/> {busy?"Enviando…":"Enviar enlace de acceso"}</button>
      </form>}
      {notice&&<p role="status" className="mt-4 text-sm text-[#FFB37E]">{notice}</p>}
    </div>}
  </section>;
}
