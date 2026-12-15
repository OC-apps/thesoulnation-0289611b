import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Users, Clock3, Mic, MicOff, Share2, Flag, Copy, Radio, Plus, Check, ShieldCheck } from "lucide-react";
import logo from "@/assets/soul-logo-official.png";
import { LfgCommunity } from "@/components/lfg-community";

export const Route = createFileRoute("/busco-equipo")({
  head:()=>({meta:[{title:"Busco equipo | The Soul Nation"},{name:"description",content:"Encuentra jugadores de Gears of War E-Day. Completa tu equipo de cuatro sin crear cuenta."},{name:"referrer",content:"no-referrer"}]}),
  component:BuscoEquipo,
});
const MODES=["Multijugador","Horda","Campaña"];
const PLATFORMS=["Xbox","PC","PlayStation"];
const DAYS=["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
type Post={id:string;gamertag:string;mode:string;platform:string;kind:"now"|"today"|"recurring";free_slots:number;mic:boolean;starts_at:string|null;expires_at:string|null};
type Owner={post:Post;token:string;state:string;days?:number[];start_time?:string;end_time?:string;zone?:string};
type Result={posts?:Post[];server_time?:string;post?:Post;token?:string;state?:string;days?:number[];start_time?:string;end_time?:string;zone?:string;gamertag?:string;url?:string;error?:string};
type Form={gamertag:string;mode:string;platform:string;kind:"now"|"today"|"recurring";free_slots:number;mic:boolean;whatsapp:string;days:number[];start_time:string;end_time:string};
const initial:Form={gamertag:"",mode:MODES[0],platform:PLATFORMS[0],kind:"now",free_slots:3,mic:true,whatsapp:"",days:[1,2,3,4,5],start_time:"19:00",end_time:"22:00"};
const endpoint="/api/busco-equipo";
const btn="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition disabled:opacity-50 disabled:cursor-not-allowed";
const primary=btn+" bg-[#F05E07] text-[#080b20] hover:bg-orange-400";
const secondary=btn+" border border-white/20 bg-white/5 text-white hover:border-[#F05E07] hover:bg-white/10";
const input="min-h-11 w-full rounded-lg border border-white/20 bg-[#080b20] px-3 py-2.5 text-sm text-white outline-none focus:border-[#F05E07] focus:ring-2 focus:ring-[#F05E07]/30";
const panel="rounded-2xl border border-white/15 bg-[#101252]/60";
const publicUrl=(id:string)=>"https://thesoulnation.org/busco-equipo?post="+encodeURIComponent(id);
const manageUrl=(id:string,token:string)=>location.origin+"/busco-equipo#gestion="+id+"."+token;
const localDate=(value:string|null)=>value ? new Intl.DateTimeFormat("es",{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date(value)):"—";
const timing=(p:Post)=>localDate(p.starts_at)+" – "+localDate(p.expires_at);
const active=(p:Post,t:number)=>!!p.expires_at&&Date.parse(p.expires_at)>t;
const playing=(p:Post,t:number)=>active(p,t)&&!!p.starts_at&&Date.parse(p.starts_at)<=t;
async function api(action?:string,data?:unknown):Promise<Result>{
  const res=await fetch(endpoint,action?{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,data}),cache:"no-store"}:{cache:"no-store"});
  const out=await res.json() as Result;
  if(!res.ok)throw new Error(out.error||"No se pudo conectar con el tablero.");
  return out;
}
function Slots({free}:{free:number}){
  return <div className="flex items-center gap-2" aria-label={(4-free)+" de 4 jugadores, "+free+" lugares libres"}>
    <div className="flex gap-1.5" aria-hidden="true">{Array.from({length:4},(_,i)=><span key={i} className={"flex h-9 w-9 items-center justify-center rounded-md border "+(i<4-free?"border-[#F05E07]/80 bg-[#F05E07]/15 text-[#F05E07]":"border-dashed border-white/30 bg-white/5 text-white/40")}><Users size={17}/></span>)}</div>
    <span className="font-mono text-xl font-bold">{4-free}<span className="text-white/40">/4</span></span>
  </div>;
}
async function shareStory(p:Post){
  const canvas=document.createElement("canvas"); canvas.width=1080;canvas.height=1920;
  const ctx=canvas.getContext("2d"); if(!ctx)throw new Error("Tu navegador no admite imágenes.");
  ctx.fillStyle="#060720";ctx.fillRect(0,0,1080,1920);
  ctx.fillStyle="#01039E";ctx.fillRect(0,0,1080,26);ctx.fillStyle="#F05E07";ctx.fillRect(0,26,1080,10);
  ctx.strokeStyle="#323565";ctx.lineWidth=2;ctx.strokeRect(64,66,952,1788);
  const img=new Image();img.src=logo;await img.decode();
  const ratio=Math.min(150/img.width,150/img.height);ctx.drawImage(img,90,100,img.width*ratio,img.height*ratio);
  function line(str:string,y:number,size:number,color="#FFFFFF",weight="700",max=896){ctx.fillStyle=color;ctx.font=weight+" "+size+"px Inter, Arial";ctx.fillText(str,90,y,max);}
  line("THE SOUL NATION",300,39,"#FFFFFF");line("GEARS OF WAR E-DAY",368,32,"#F05E07");
  line("BUSCO",530,120);line("EQUIPO",650,120);line(p.gamertag,780,70);
  line(p.mode+" / "+p.platform,890,45,"#C5C8E2");line((4-p.free_slots)+"/4 JUGADORES",1020,62,"#F05E07");
  for(let i=0;i<4;i++){ctx.fillStyle=i<4-p.free_slots?"#F05E07":"#24264e";ctx.fillRect(90+i*230,1070,205,85);}
  line(p.free_slots+" lugares libres · "+(p.mic?"Con micrófono":"Sin micrófono"),1240,38);
  line("INICIO / FIN (UTC)",1350,26,"#F05E07");line((p.starts_at||"").slice(0,16).replace("T"," ")+" UTC",1410,40);line((p.expires_at||"").slice(0,16).replace("T"," ")+" UTC",1470,40);
  line("ÚNETE A LA PARTIDA",1615,42,"#F05E07");line("thesoulnation.org/busco-equipo",1685,42);
  line("ID: "+p.id,1740,26,"#C5C8E2");
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw new Error("No se pudo generar la tarjeta.");
  const file=new File([blob],"soul-nation-busco-equipo.png",{type:"image/png"});
  const payload={files:[file],title:"Busco equipo · Soul Nation",text:publicUrl(p.id)};
  if(navigator.canShare?.(payload)){try{await navigator.share(payload);return;}catch(e){if(e instanceof DOMException&&e.name==="AbortError")return;}}
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function BuscoEquipo(){
  const [posts,setPosts]=useState<Post[]>([]),[now,setNow]=useState(0),[zone,setZone]=useState("UTC");
  const [loading,setLoading]=useState(true),[connection,setConnection]=useState(""),[notice,setNotice]=useState("");
  const [form,setForm]=useState<Form>(initial),[showForm,setShowForm]=useState(false),[busy,setBusy]=useState("");
  const [mode,setMode]=useState(""),[platform,setPlatform]=useState(""),[nowOnly,setNowOnly]=useState(false);
  const [owner,setOwner]=useState<Owner|null>(null),[saved,setSaved]=useState<{id:string;token:string;gamertag:string}[]>([]);
  const [selected,setSelected]=useState(""),[contact,setContact]=useState<{id:string;gamertag:string}|null>(null);
  const [report,setReport]=useState(""),[reason,setReason]=useState("Spam");
  const [shareLink,setShareLink]=useState("");
  const offset=useRef(0),lastRequest=useRef(0);
  const update=<K extends keyof Form>(key:K,value:Form[K])=>setForm(f=>({...f,[key]:value}));
  const refresh=useCallback(async()=>{
    const request=++lastRequest.current;
    try{const r=await api();if(request!==lastRequest.current)return;if(r.server_time)offset.current=Date.parse(r.server_time)-Date.now();setNow(Date.now()+offset.current);setPosts(r.posts||[]);setConnection("");}
    catch(e){if(request!==lastRequest.current)return;setPosts([]);setConnection((e as Error).message);}
    finally{if(request===lastRequest.current)setLoading(false);}
  },[]);
  async function manage(id:string,token:string,action="manage"){
    setBusy(action);setNotice("");
    try {const r=await api(action,{id,token});if(r.post){const post=r.post;setOwner({post,token,state:r.state||"inactive",days:r.days,start_time:r.start_time,end_time:r.end_time,zone:r.zone});setSaved(previous=>{const list=[{id:post.id,token,gamertag:post.gamertag},...previous.filter(x=>x.id!==post.id)].slice(0,20);try{localStorage.setItem("tsn-lfg-owner",JSON.stringify(list));}catch{/* private link remains visible */}return list;});}if(action==="activate")setNotice("Tu equipo está publicado para hoy.");if(action==="close"||action==="full")setNotice("La publicación ya no aparece en el tablero.");await refresh();}
    catch(e){setNotice((e as Error).message);}finally{setBusy("");}
  }
  useEffect(()=>{
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC");setNow(Date.now());setSelected(new URLSearchParams(location.search).get("post")||"");
    try{const own=JSON.parse(localStorage.getItem("tsn-lfg-owner")||"[]");if(Array.isArray(own))setSaved(own.filter(x=>x&&typeof x.id==="string"&&typeof x.token==="string"));}catch{/* storage disabled */}
    const match=location.hash.match(/^#gestion=([a-f0-9-]{36})\.([a-f0-9]{64})$/);if(match)void manage(match[1],match[2]);
    void refresh();
    const tick=window.setInterval(()=>setNow(Date.now()+offset.current),1000);
    const poll=window.setInterval(()=>{if(!document.hidden)void refresh();},20000);
    const resume=()=>{if(!document.hidden)void refresh();};
    document.addEventListener("visibilitychange",resume);
    return()=>{clearInterval(tick);clearInterval(poll);document.removeEventListener("visibilitychange",resume);};
  },[refresh]);
  async function publish(e:FormEvent){
    e.preventDefault();setBusy("publish");setNotice("");
    try{const r=await api("publish",{...form,zone,whatsapp:form.whatsapp.replace(/[\s()-]/g,"")});if(!r.post||!r.token)throw new Error("No se pudo recuperar tu enlace privado.");
      const o={post:r.post,token:r.token,state:r.state||"inactive",days:r.days,start_time:r.start_time,end_time:r.end_time,zone:r.zone};setOwner(o);
      const list=[{id:r.post.id,token:r.token,gamertag:r.post.gamertag},...saved].slice(0,20);setSaved(list);
      try{localStorage.setItem("tsn-lfg-owner",JSON.stringify(list));}catch{/* private link remains visible */}
      setShowForm(false);setNotice(form.kind==="recurring"?"Perfil creado. Usa «Hoy sí juego» en tus días elegidos.":"¡Tu equipo está publicado! Guarda el enlace privado.");await refresh();
    }catch(e){setNotice((e as Error).message);}finally{setBusy("");}
  }
  async function copy(value:string){try{await navigator.clipboard.writeText(value);setNotice("Copiado al portapapeles.");}catch{setNotice("No se pudo copiar. Selecciona el texto y cópialo manualmente.");}}
  async function join(p:Post){setBusy(p.id);setNotice("");setContact(null);
    try{const r=await api("join",{id:p.id});if(r.url&&r.url.startsWith("https://wa.me/"))location.assign(r.url);else setContact({id:p.id,gamertag:r.gamertag||p.gamertag});}
    catch(e){setNotice((e as Error).message);await refresh();}finally{setBusy("");}}
  async function share(p:Post){setBusy(p.id);setShareLink(publicUrl(p.id));setNotice("");
    try{await shareStory(p);setNotice("Tarjeta preparada. Puedes compartirla o copiar el enlace.");}catch(e){setNotice((e as Error).message);}finally{setBusy("");}}
  async function sendReport(){setBusy("report");try{await api("report",{id:report,reason});setReport("");setNotice("Reporte recibido. Gracias por cuidar la comunidad.");}catch(e){setNotice((e as Error).message);}finally{setBusy("");}}
  const current=posts.filter(p=>active(p,now));
  const shown=current.filter(p=>(!mode||p.mode===mode)&&(!platform||p.platform===platform)&&(!nowOnly||playing(p,now))).sort((a,b)=>Number(b.id===selected)-Number(a.id===selected)||Number(playing(b,now))-Number(playing(a,now))||Date.parse(a.starts_at||"")-Date.parse(b.starts_at||""));
  const isOwnerActive=owner?.state==="active"&&active(owner.post,now);
  return <div className="relative min-h-screen bg-[#060720] text-white [color-scheme:dark]">
    <header className="border-b border-white/15 bg-[#080b20]"><div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
      <Link to="/" className="flex items-center gap-2" aria-label="The Soul Nation — inicio"><img src={logo} alt="" className="h-9 w-9 object-contain"/><span className="text-xs font-bold tracking-widest sm:text-sm">THE SOUL <span className="text-[#F05E07]">NATION</span></span></Link>
      <Link to="/" className="inline-flex min-h-11 items-center gap-1 text-xs font-bold text-white/75 hover:text-white"><ArrowLeft size={16}/> Inicio</Link>
    </div></header>
    <main className="mx-auto max-w-6xl px-4 pb-28 pt-7 sm:px-8 sm:pt-12">
      <section className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#101252] p-5 sm:p-10">
        <div className="absolute inset-y-0 right-0 w-2 bg-[#F05E07]" aria-hidden="true"/>
        <p className="mb-3 text-xs font-bold uppercase tracking-[.22em] text-[#F05E07]">SOUL NATION / GEARS OF WAR E-DAY</p>
        <h1 className="text-4xl font-bold uppercase leading-none sm:text-6xl">Busco equipo</h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">Forma tu escuadra de 4 jugadores. Encuentra compañeros para multijugador, horda o campaña, sin crear una cuenta.</p>
        <div className="mt-6 flex flex-wrap gap-2"><button className={primary} onClick={()=>setShowForm(v=>!v)}><Plus size={18}/> {showForm?"Cancelar":"Publicar equipo"}</button><a href="#tablero" className={secondary}><Users size={18}/> Ver equipos</a></div>
      </section>
      <div className="my-5 flex flex-wrap items-center gap-3 text-xs text-white/70"><ShieldCheck size={17} className="text-[#F05E07]"/> Sin registro · Caducidad automática · Contacto privado <span className="ml-auto">Hora local: {zone.replaceAll("_"," ")}</span></div>
      <LfgCommunity />
      {notice&&<div role="status" className="sticky top-2 z-30 my-3 rounded-lg border border-[#F05E07]/40 bg-[#29182b] p-3 text-sm shadow-lg">{notice}<button onClick={()=>setNotice("")} className="ml-3 underline">Cerrar</button></div>}
      {showForm&&<section className={panel+" mb-6 p-4 sm:p-6"}><h2 className="mb-4 text-2xl font-bold">Publicar equipo</h2>
        <form onSubmit={publish} className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-bold">Gamertag <input className={input} value={form.gamertag} onChange={e=>update("gamertag",e.target.value)} required minLength={2} maxLength={32} autoComplete="off" placeholder="Tu gamertag"/></label>
          <label className="grid gap-1.5 text-sm font-bold">Modo <select className={input} value={form.mode} onChange={e=>update("mode",e.target.value)}>{MODES.map(m=><option key={m}>{m}</option>)}</select></label>
          <label className="grid gap-1.5 text-sm font-bold">Plataforma <select className={input} value={form.platform} onChange={e=>update("platform",e.target.value)}>{PLATFORMS.map(m=><option key={m}>{m}</option>)}</select></label>
          <label className="grid gap-1.5 text-sm font-bold">Lugares libres <select className={input} value={form.free_slots} onChange={e=>update("free_slots",Number(e.target.value))}>{[3,2,1].map(n=><option value={n} key={n}>{n} libre{n===1?"":"s"} · {4-n}/4</option>)}</select></label>
          <fieldset className="grid gap-2 sm:col-span-2"><legend className="mb-2 text-sm font-bold">¿Cuándo?</legend><div className="grid gap-2 sm:grid-cols-3">{([["now","Estoy jugando ahora"],["today","Horario de hoy"],["recurring","Horario fijo recurrente"]] as const).map(([value,label])=><label key={value} className={"flex min-h-12 items-center gap-2 rounded-lg border p-3 text-sm "+(form.kind===value?"border-[#F05E07] bg-[#F05E07]/10":"border-white/20")}><input type="radio" name="kind" checked={form.kind===value} onChange={()=>update("kind",value)}/>{label}</label>)}</div></fieldset>
          {form.kind!=="now"&&<><label className="grid gap-1.5 text-sm font-bold">Hora inicio<input className={input} type="time" required value={form.start_time} onChange={e=>update("start_time",e.target.value)}/></label><label className="grid gap-1.5 text-sm font-bold">Hora fin<input className={input} type="time" required value={form.end_time} onChange={e=>update("end_time",e.target.value)}/></label></>}
          {form.kind==="recurring"&&<fieldset className="sm:col-span-2"><legend className="mb-2 text-sm font-bold">Días de la semana</legend><div className="flex flex-wrap gap-2">{DAYS.map((d,i)=><label key={d} className={"flex items-center gap-1 rounded-lg border p-2 text-sm "+(form.days.includes(i)?"border-[#F05E07] bg-[#F05E07]/10":"border-white/20")}><input type="checkbox" checked={form.days.includes(i)} onChange={()=>update("days",form.days.includes(i)?form.days.filter(n=>n!==i):[...form.days,i])}/>{d}</label>)}</div><p className="mt-2 text-xs text-white/65">Tu perfil queda privado hasta que actives «Hoy sí juego» en uno de estos días.</p></fieldset>}
          <fieldset><legend className="mb-2 text-sm font-bold">¿Tienes micrófono?</legend><div className="flex gap-4">{[true,false].map(v=><label key={String(v)} className="flex min-h-11 items-center gap-2"><input type="radio" name="mic" checked={form.mic===v} onChange={()=>update("mic",v)}/>{v?"Sí":"No"}</label>)}</div></fieldset>
          <label className="grid gap-1.5 text-sm font-bold">WhatsApp (opcional)<input className={input} type="tel" value={form.whatsapp} onChange={e=>update("whatsapp",e.target.value)} placeholder="+52…" maxLength={24}/><span className="text-xs font-normal text-white/65">Incluye código de país. No se muestra en el tablero: solo se comparte al tocar Me uno. Si prefieres no compartir tu número, déjalo vacío.</span></label>
          <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2"><p className="text-xs text-white/60">{form.kind==="now"?"Caduca automáticamente en 2 horas.":"El horario se interpreta en "+zone+"."}</p><button disabled={!!busy} className={primary} type="submit">{busy==="publish"?"Guardando…":form.kind==="recurring"?"Crear perfil recurrente":"Publicar"}</button></div>
        </form></section>}
      {saved.length>0&&<section className={panel+" mb-4 p-4"}><label className="grid gap-2 text-sm font-bold">Mis publicaciones guardadas en este dispositivo<select className={input} value={owner?.post.id||""} onChange={e=>{const s=saved.find(x=>x.id===e.target.value);if(s)void manage(s.id,s.token);else setOwner(null);}}><option value="">Seleccionar una publicación</option>{saved.map(s=><option value={s.id} key={s.id}>{s.gamertag}</option>)}</select></label></section>}
      {owner&&<section className={panel+" mb-6 border-[#F05E07]/50 p-4 sm:p-6"}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">Gestionar · {owner.post.gamertag}</h2><span className="rounded-full border border-white/20 px-3 py-1 text-xs">{isOwnerActive?"Activa":owner.state==="full"?"Equipo completo":owner.state==="closed"?"Cerrada":"Inactiva"}</span></div>
        {owner.post.kind==="recurring"&&<p className="mt-2 text-sm text-white/70">{owner.days?.map(i=>DAYS[i]).join(", ")} · {owner.start_time?.slice(0,5)}–{owner.end_time?.slice(0,5)} · {owner.zone}</p>}
        <p className="mt-3 text-sm text-white/70">Guarda este enlace privado: es la única forma de gestionar tu publicación. No lo compartas con otros jugadores.</p>
        <div className="mt-2 flex flex-wrap gap-2"><input aria-label="Enlace privado" readOnly value={manageUrl(owner.post.id,owner.token)} className={input+" flex-1 min-w-0"} onFocus={e=>e.target.select()}/><button className={secondary} onClick={()=>copy(manageUrl(owner.post.id,owner.token))}><Copy size={16}/> Copiar</button></div>
        <div className="mt-4 flex flex-wrap gap-2">{owner.post.kind==="recurring"&&!isOwnerActive&&<button disabled={!!busy} className={primary} onClick={()=>manage(owner.post.id,owner.token,"activate")}><Radio size={17}/> Hoy sí juego</button>}{isOwnerActive&&<><button disabled={!!busy} className={primary} onClick={()=>manage(owner.post.id,owner.token,"full")}><Check size={17}/> Equipo completo</button><button disabled={!!busy} className={secondary} onClick={()=>manage(owner.post.id,owner.token,"close")}>Cerrar publicación</button><button disabled={!!busy} className={secondary} onClick={()=>share(owner.post)}><Share2 size={17}/> Compartir</button></>}</div>
      </section>}
      {shareLink&&<div className={panel+" mb-4 p-3"}><p className="mb-2 text-sm">Enlace público para acompañar la historia:</p><div className="flex flex-wrap gap-2"><input readOnly aria-label="Enlace público" value={shareLink} className={input+" flex-1 min-w-0"} onFocus={e=>e.target.select()}/><button className={secondary} onClick={()=>copy(shareLink)}>Copiar enlace</button></div></div>}
      <section id="tablero" className="scroll-mt-4">
        <div className="mb-4 flex items-center justify-between gap-2"><div><p className="text-xs font-bold tracking-widest text-[#F05E07]">TABLERO EN DIRECTO</p><h2 className="mt-1 text-3xl font-bold">Equipos activos</h2></div><span className="rounded-md border border-white/20 px-3 py-2 text-sm font-bold">{current.length} activos</span></div>
        <div className={panel+" mb-4 grid gap-3 p-3 sm:grid-cols-3"}>
          <label className="grid gap-1 text-xs font-bold">Modo<select className={input} value={mode} onChange={e=>setMode(e.target.value)}><option value="">Todos</option>{MODES.map(m=><option key={m}>{m}</option>)}</select></label>
          <label className="grid gap-1 text-xs font-bold">Plataforma<select className={input} value={platform} onChange={e=>setPlatform(e.target.value)}><option value="">Todas</option>{PLATFORMS.map(m=><option key={m}>{m}</option>)}</select></label>
          <label className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/15 text-sm font-bold sm:self-end"><input type="checkbox" checked={nowOnly} onChange={e=>setNowOnly(e.target.checked)}/> Jugando ahora</label>
        </div>
        {!loading&&!connection&&selected&&!current.some(p=>p.id===selected)&&current.length>0&&<p className="mb-4 rounded-lg border border-white/20 p-3 text-sm text-white/75">Ese equipo ya no está activo. Puedes buscar otros equipos en el tablero.</p>}
        {loading?<p role="status" className="p-6 text-white/70">Cargando equipos…</p>:connection?<div role="alert" className={panel+" p-6 text-center"}><p>{connection}</p><button className={secondary+" mt-3"} onClick={refresh}>Reintentar</button></div>:shown.length===0?<div className={panel+" p-8 text-center"}><Users className="mx-auto mb-3 text-[#F05E07]" size={36}/><h3 className="text-xl font-bold">{selected?"La publicación ya no está activa o no coincide con tus filtros.":"No hay equipos con estos filtros."}</h3><p className="mt-2 text-sm text-white/65">Publica tu equipo y encuentra compañeros.</p><button className={primary+" mt-4"} onClick={()=>{setShowForm(true);window.scrollTo({top:0,behavior:"smooth"});}}>Publicar equipo</button></div>:<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {shown.map(p=><article key={p.id} id={"equipo-"+p.id} className={panel+" flex min-w-0 flex-col gap-4 p-4 "+(p.id===selected?"ring-2 ring-[#F05E07]":"")}>
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-bold uppercase tracking-wider text-[#F05E07]">{p.mode} / {p.platform}</span><span className={"rounded-full px-2 py-1 text-[11px] font-bold "+(playing(p,now)?"bg-emerald-400/15 text-emerald-300":"bg-white/10 text-white/70")}>{playing(p,now)?"● Jugando ahora":"Programado"}</span></div>
            <h3 className="break-words text-2xl font-bold">{p.gamertag}</h3><Slots free={p.free_slots}/><p className="text-xs text-white/70">{p.free_slots} lugar{p.free_slots===1?"":"es"} libre{p.free_slots===1?"":"s"}</p>
            <div className="flex items-start gap-2 text-sm text-white/80"><Clock3 size={16} className="mt-0.5 shrink-0"/><span>{timing(p)}<small className="block text-white/50">Tu hora local</small></span></div>
            <div className="flex items-center gap-2 text-sm text-white/80">{p.mic?<Mic size={16}/>:<MicOff size={16}/>} {p.mic?"Con micrófono":"Sin micrófono"}</div>
            <div className="mt-auto flex flex-wrap gap-2"><button className={primary+" flex-1"} onClick={()=>join(p)} disabled={!!busy}>Me uno</button><button aria-label="Compartir tarjeta" title="Compartir tarjeta" className={secondary} disabled={!!busy} onClick={()=>share(p)}><Share2 size={17}/></button><button aria-label="Reportar publicación" title="Reportar publicación" className={secondary} onClick={()=>{setReport(p.id);setReason("Spam");}}><Flag size={17}/></button></div>
            {contact?.id===p.id&&<div className="rounded-lg border border-white/15 p-3"><p className="text-sm">Agrega este gamertag en tu plataforma:</p><p className="my-1 break-all font-bold">{contact.gamertag}</p><button className={secondary} onClick={()=>copy(contact.gamertag)}><Copy size={15}/> Copiar gamertag</button></div>}
            {report===p.id&&<div className="rounded-lg border border-white/15 p-3"><label className="grid gap-1 text-sm">Motivo del reporte<select className={input} value={reason} onChange={e=>setReason(e.target.value)}>{["Spam","Datos falsos","Conducta inapropiada","Otro"].map(r=><option key={r}>{r}</option>)}</select></label><div className="mt-2 flex flex-wrap gap-2"><button disabled={!!busy} className={primary} onClick={sendReport}>Enviar reporte</button><button className={secondary} onClick={()=>setReport("")}>Cancelar</button></div></div>}
          </article>)}
        </div>}
      </section>
      <footer className="mt-10 border-t border-white/10 pt-4 text-xs leading-relaxed text-white/55">The Soul Nation · Comunidad hispana. Esta herramienta conecta jugadores; no reserva lugares ni envía mensajes automáticamente a WhatsApp. El autor puede cerrar su publicación en cualquier momento.</footer>
    </main>
  </div>;
}
