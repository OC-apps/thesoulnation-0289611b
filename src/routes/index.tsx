import { useSiteAssets } from "@/hooks/use-site-assets";
import { useLegendsPhotos } from "@/hooks/use-legends-photos";
import { CURRENT_CREW, CURRENT_LEGENDS } from "@/lib/roster-current";
import { WAVES, type Social } from "@/lib/waves-defaults";
import { createFileRoute, Link } from "@tanstack/react-router";
import { EasterEgg } from "@/components/easter-egg";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "framer-motion";
import { Pause, Play, Share2, Youtube, Facebook } from "lucide-react";
import soulMascot from "@/assets/soul-mascot.svg";
import soulLogo from "@/assets/soul-logo-official.png";
import soulNationTeam from "@/assets/soul-nation-team.png";
import somosCover from "@/assets/somos-soul-nation-cover.png";
import soulBellatriix from "@/assets/soul-bellatriix.jpeg";
import soulCrewLogo from "@/assets/soul-crew.png";
import soulLegendsLogo from "@/assets/soul-legends.png";
import waveMaverick from "@/assets/wave-maverick.png";
import waveAleman from "@/assets/wave-aleman.png";
import waveGizzmo from "@/assets/wave-gizzmo.png";
import waveTempla from "@/assets/wave-templa.png";
import waveSystem from "@/assets/wave-system.png";
import waveEmix from "@/assets/wave-emix.png";
import waveEnri from "@/assets/wave-enri.png";
import jerseyFront from "@/assets/jersey-front.png";
import jerseyBack from "@/assets/jersey-back.png";
import wpOlimpo from "@/assets/wallpaper-olimpo.jpg";
import wpComic from "@/assets/wallpaper-comic.jpg";
import wpCinematic from "@/assets/wallpaper-cinematic.jpg";
import { RecruitmentForm } from "@/components/recruitment-form";
import { HoloSquadCard } from "@/components/holo-squad-card";
import { RosterSearch } from "@/components/roster-search";
import { useRoster } from "@/hooks/use-roster";
import { useWavesMembers } from "@/hooks/use-waves-members";
import { useWavesSocials } from "@/hooks/use-waves-socials";
import { useWavesHidden } from "@/hooks/use-waves-hidden";


import { Hero3D } from "@/components/hero-3d";
import { AudioProvider, useAudio } from "@/hooks/use-audio";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { X, Menu, Zap, Radio, Trophy, Crown } from "lucide-react";
import { useLiveStatus } from "@/hooks/use-live-status";
import { useSoulPosts } from "@/hooks/use-soul-posts";

const formatTime = (s: number) => {
  if (!isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
};

const WALLPAPERS = [
  {
    title: "OLIMPO SERIES",
    tagline: "Dioses, mármol y fuego sagrado",
    img: wpOlimpo,
    href: "https://drive.google.com/drive/u/1/folders/19khEVAVun8iSlS-GpWannb_AoK03cPNV",
    accent: "from-amber-500/40 via-orange-600/30 to-blue-500/40",
  },
  {
    title: "COMIC ESPORTS SERIES",
    tagline: "Estilo cómic, energía explosiva",
    img: wpComic,
    href: "https://drive.google.com/drive/u/1/folders/16YM8uh-zRjcJJb0DiWf2qY0IBs86oKT1",
    accent: "from-orange-500/50 via-red-500/30 to-blue-600/40",
  },
  {
    title: "CINEMATOGRAPHIC SERIES",
    tagline: "Atmósfera de película, cinemática pura",
    img: wpCinematic,
    href: "https://drive.google.com/drive/u/1/folders/1b_LO3nHQNPyjvtTqf-vLyq9GwrwCh5mU",
    accent: "from-blue-600/50 via-indigo-500/30 to-orange-500/40",
  },
];

const SOCIALS = {
  youtube: "https://www.youtube.com/@TheSoulNationHD",
  tiktok: "https://www.tiktok.com/@thesoulnation",
  facebook: "https://www.facebook.com/TheSoulNationHD",
  x: "https://x.com/TheSoulNation",
  discord: "https://discord.gg/ADPyNMFggc",
};

const VIDEOS = [
  { title: "¿Cómo unirte a The Soul Nation?", id: "MtgudmupERs" },
  { title: "Nuestro primer video como equipo", id: "Vnkmle9en6s" },
  { title: "Primer equipo mexicano en Clan Wars", id: "itqKDO_8GWs" },
  { title: "Nuestro torneo Xplicit Cup", id: "bq7tQexrbvI" },
  { title: "OSOKTAGE", id: "Ewxs6ufYpbc" },
];




export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Soul Nation | Comunidad gamer y creadores de contenido desde 2012" },
      { name: "description", content: "Sitio oficial de The Soul Nation, comunidad gamer mexicana fundada en 2012. Conoce nuestro roster Soul Waves, Soul Crew y Soul Legends, videos, torneos y reclutamiento." },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { property: "og:title", content: "The Soul Nation | Sitio oficial" },
      { property: "og:description", content: "Comunidad gamer mexicana y creadores de contenido desde 2012. Roster, videos, torneos y reclutamiento en el sitio oficial." },
      { property: "og:url", content: "https://thesoulnation.org/" },
      { name: "twitter:title", content: "The Soul Nation | Sitio oficial" },
      { name: "twitter:description", content: "Comunidad gamer mexicana y creadores de contenido desde 2012." },
    ],
    links: [{ rel: "canonical", href: "https://thesoulnation.org/" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "The Soul Nation",
        url: "https://thesoulnation.org/",
        description: "Comunidad gamer mexicana de creadores de contenido, streamers y jugadores fundada en 2012.",
        foundingDate: "2012-11-10",
        sameAs: [
          "https://www.youtube.com/@TheSoulNationHD",
          "https://www.tiktok.com/@thesoulnation",
          "https://www.facebook.com/TheSoulNationHD",
          "https://x.com/TheSoulNation",
        ],
      }),
    }],
  }),
  component: Index,
});

const waveSlug = (name: string) => name.toLowerCase().trim().replace(/\s+/g, "-");

function renderWaveCard(
  c: (typeof WAVES)[number],
  i: number,
  leader: boolean,
  onClick: () => void,
  isLive: boolean,
) {
  const exploreId = `member:${c.name.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <button onClick={onClick} data-explore={exploreId}
      className={`soul-portrait group ${leader ? "soul-portrait-leader" : ""}`}>
      <div className="soul-portrait-photo">
        <img src={c.photo} alt={c.name} loading="lazy" />
        {leader && <span className="soul-founder-mark"><Crown className="h-5 w-5" strokeWidth={1.75} /></span>}
        {isLive && <span className="soul-live-label">LIVE</span>}
      </div>
      <div className="soul-portrait-info">
        <span aria-hidden="true" className="soul-portrait-index">{String(i + 1).padStart(2, "0")}</span>
        <h4 className="font-display">{c.name.startsWith("SOUL ") ? <><span className="soul-lineup-prefix">SOUL</span><span className="soul-lineup-nickname">{c.name.slice(5)}</span></> : <span className="soul-lineup-nickname">{c.name}</span>}</h4>
        <div className="soul-portrait-status">
          <span className={isLive ? "bg-red-500" : "bg-[#F05E07]"} />
          {isLive ? "EN VIVO" : "Soul Waves"}
        </div>
        <span aria-hidden="true" className="soul-portrait-arrow">↗</span>
      </div>
    </button>
  );
}

function WavesHUD({ dynamicWaves, hiddenSet }: { dynamicWaves: ReturnType<typeof useWavesMembers>; hiddenSet: Set<string> }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const socialsMap = useWavesSocials();
  const extraWaves = dynamicWaves.map((w) => ({
    name: w.name,
    redes: w.redes,
    photo: w.photo_url,
    bio: w.bio,
    socials: w.social_label && w.social_href ? [{ label: w.social_label, href: w.social_href }] : undefined,
  }));
  const mergeSocials = (entry: { name: string; socials?: Social[] }): Social[] => {
    const base = entry.socials ? [...entry.socials] : [];
    const extra = socialsMap.get(entry.name.toUpperCase());
    if (extra) {
      const setLink = (label: string, href: string | null) => {
        if (!href) return;
        const idx = base.findIndex((s) => s.label.toLowerCase() === label.toLowerCase());
        if (idx >= 0) base[idx] = { label, href };
        else base.push({ label, href });
      };
      setLink("TikTok", extra.tiktok_url);
      setLink("Twitch", extra.twitch_url);
      setLink("YouTube", extra.youtube_url);
      setLink("X", extra.x_url);
      setLink("Facebook", extra.facebook_url);
      for (const link of extra.extra_links ?? []) {
        if (link.label && link.href) setLink(link.label, link.href);
      }
    }
    return base;
  };
  const WAVES_ALL = [...WAVES, ...extraWaves.filter((w) => !WAVES.some((base) => base.name.toUpperCase() === w.name.toUpperCase()))]
    .filter((w) => !hiddenSet.has(w.name.toUpperCase()) && w.name.trim().toUpperCase() !== "SOUL PXLMAA")
    .map((w) => {
      const extra = socialsMap.get(w.name.toUpperCase());
      return {
        ...w,
        socials: mergeSocials(w),
        photo: extra?.photo_url || (extraWaves.some(member=>member.name.toUpperCase()===w.name.toUpperCase()) ? w.photo : ""),
        bio: extra?.bio || w.bio,
        redes: extra?.redes || w.redes,
      };
    });


  const active = openIdx !== null ? WAVES_ALL[openIdx] : null;
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("wave");
    if (!requested) return;
    const found = WAVES_ALL.findIndex((entry) => waveSlug(entry.name) === requested);
    if (found >= 0) setOpenIdx(found);
  }, [dynamicWaves.length, socialsMap.size, hiddenSet.size]);

  const closeWave = () => {
    setOpenIdx(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has("wave")) {
      url.searchParams.delete("wave");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    }
  };

  const shareWave = async (name: string) => {
    const url = new URL(window.location.href);
    url.pathname = "/waves/" + waveSlug(name);
    url.search = "";
    url.hash = "";
    const link = url.toString();
    if (navigator.share) {
      try { await navigator.share({ title: name + " | The Soul Nation", url: link }); return; }
      catch { /* Sharing was canceled; allow copying instead. */ }
    }
    try { await navigator.clipboard.writeText(link); setCopiedWave(name); }
    catch { window.prompt("Copia el enlace del perfil:", link); }
  };

  const [copiedWave, setCopiedWave] = useState<string | null>(null);
  const liveSet = useLiveStatus();
  const isLiveFor = (name: string) => liveSet.has(name.toLowerCase().replace(/\s+/g, "-"));

  return (
    <>
      <div className="soul-waves-collection mb-20 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F05E07]/30 bg-[#01039E]/10 px-5 py-4">
          <div><p className="text-sm font-semibold text-white">StreamPack para Soul Waves</p><p className="text-xs text-white/70">Selecciona tu nickname oficial, agrega tus redes y descarga tus gráficos.</p></div>
          <a href="/streampack" className="rounded-xl bg-[#F05E07] px-5 py-3 text-sm font-bold text-[#080b20]">Crear mi StreamPack</a>
        </div>
        {(() => {
          const leaderIdx = WAVES_ALL.findIndex((c) => c.name === "SOUL MAVERICK Z");
          const ordered = [
            ...(leaderIdx >= 0 ? [{ c: WAVES_ALL[leaderIdx], i: leaderIdx, leader: true }] : []),
            ...WAVES_ALL.map((c, i) => ({ c, i, leader: false })).filter((x) => x.i !== leaderIdx),
          ];
          return (
            <>
              {ordered.length === 0 && <p role="status" className="text-sm text-muted-foreground">No se encontraron integrantes.</p>}
              <div className="soul-lineup" role="group" aria-label="Integrantes de Soul Waves">
                {ordered.map(({ c, i, leader }) => (
                  <div key={c.name} className="soul-lineup-slot">{renderWaveCard(c, i, leader, () => setOpenIdx(i), isLiveFor(c.name))}</div>
                ))}
              </div>
            </>
          );
        })()}
      </div>

      <Dialog open={active !== null} onOpenChange={(o) => !o && closeWave()}>
        <DialogContent className="soul-wave-profile w-[min(100vw-1rem,440px)] max-w-[min(100vw-1rem,440px)] max-h-[calc(100dvh-1rem)] overflow-y-auto border-white/15 bg-[#111329] p-0 [&>button]:hidden rounded-[24px] overscroll-contain">
          {active && (
            <div className="relative">
              {/* Editorial header */}
              <div className="flex items-center justify-between px-4 py-2 border-b border-flame/30 bg-background/40 font-mono text-[10px] uppercase tracking-[0.3em] text-flame">
                <div className="flex items-center gap-2">
                  <span>THE SOUL NATION / PERFIL OFICIAL</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="hidden sm:inline">ID · 0{(openIdx ?? 0) + 1}/0{WAVES_ALL.length}</span>
                  <button onClick={closeWave} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10 hover:text-foreground transition" aria-label="Cerrar">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <DialogTitle className="sr-only">{active.name}</DialogTitle>

              <div className="flex flex-col gap-0">
                {/* Photo panel */}
                <div className="relative aspect-[4/4.1] min-h-[280px] overflow-hidden bg-[#01039E] group">
                  {active.photo ? <img key={active.photo} src={active.photo} alt={active.name} className="absolute inset-0 w-full h-full object-cover" /> : <img src={soulLogo} alt="The Soul Nation" className="absolute inset-0 m-auto h-28 w-28 object-contain opacity-40" />}
                  {/* subtle edge fade only towards info side */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-background/70 via-transparent to-transparent" />
                  {/* Foto original del integrante sin decoraciones técnicas. */}
                </div>

                {/* Info panel */}
                <div className="md:col-span-3 p-5 sm:p-7 flex flex-col gap-4">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.4em] text-muted-foreground">Wave · 0{(openIdx ?? 0) + 1}</div>
                    <h3 className="mt-1 font-display font-bold text-3xl sm:text-4xl text-flame leading-none flex items-center gap-2 flex-wrap">
                      {active.name}
                      {active.name === "SOUL MAVERICK Z" && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono tracking-[0.3em] text-background bg-flame px-2 py-1 rounded shadow-[0_0_16px_var(--flame-glow)]">
                          <Crown className="w-3 h-3" /> LEADER · FOUNDER
                        </span>
                      )}
                    </h3>
                  </div>

                  <a href={"/roster/"+active.name.toLowerCase().replace(/^soul\\s+/,"").replace(/[^a-z0-9]+/g,"-")} className="inline-flex w-fit rounded-xl bg-[#F05E07] px-5 py-3 text-sm font-bold text-[#080b1c]">Ver perfil completo ↗</a>
                  <button type="button" onClick={() => void shareWave(active.name)}
                    className="soul-profile-share inline-flex w-fit items-center gap-2 rounded-full border border-flame/50 px-4 py-2 text-xs font-semibold text-white hover:bg-[#F05E07]/15"
                    aria-label={`Compartir perfil de ${active.name}`}>
                    <Share2 className="h-4 w-4 text-flame" />
                    {copiedWave === active.name ? "Enlace copiado" : "Compartir perfil"}
                  </button>

                  <div className="soul-wave-profile-meta">
                    <span>SOUL WAVES</span>
                    <span aria-hidden="true">·</span>
                    <span>{active.name === "SOUL MAVERICK Z" ? "Fundador y creador" : "Creador de contenido"}</span>
                    {isLiveFor(active.name) && <span className="soul-wave-profile-live">EN VIVO</span>}
                  </div>

                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-flame mb-1">Redes sociales</div>
                    {active.socials && active.socials.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {active.socials.map((s) => (
                          <a
                            key={s.label}
                            href={s.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-flame/50 bg-[#F05E07]/10 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-flame hover:text-background active:scale-[.98]"
                          >
                            ► {s.label}
                          </a>
                        ))}
                        {active.redes
                          .split("·")
                          .map((r) => r.trim())
                          .filter((r) => r && !active.socials!.some((s) => s.label.toLowerCase() === r.toLowerCase()))
                          .map((r) => (
                            <span key={r} className="inline-flex items-center text-[10px] uppercase tracking-[0.25em] border border-flame/20 text-muted-foreground px-2 py-1 rounded">
                              {r}
                            </span>
                          ))}
                      </div>
                    ) : (
                      <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{active.redes}</div>
                    )}
                  </div>

                  <div className="relative">
                    <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-flame mb-1">Sobre el integrante</div>
                    <div className="max-h-56 overflow-y-auto pr-2 text-sm text-foreground/90 leading-relaxed whitespace-pre-line border-l-2 border-flame/40 pl-3">
                      {active.bio}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-flame/20 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                    <button
                      onClick={(e) => { e.stopPropagation(); setOpenIdx((openIdx! - 1 + WAVES_ALL.length) % WAVES_ALL.length); }}
                      className="hover:text-flame transition"
                    >
                      ← Anterior
                    </button>
                    <span>THE SOUL NATION</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); setOpenIdx((openIdx! + 1) % WAVES_ALL.length); }}
                      className="hover:text-flame transition"
                    >
                      Siguiente →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function Index() {
  return <MotionConfig reducedMotion="user"><IndexContent /></MotionConfig>;
}

const HUB_SECTIONS = [
  { id: "top", label: "Inicio" },
  { id: "roster", label: "Roster" }, { id: "contenido", label: "Contenido" },
  { id: "reclutamiento", label: "Únete" },
];

function IndexContent() {
  const [destination, setDestination] = useState("top");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [headerCompact, setHeaderCompact] = useState(false);
  useEffect(() => {
    const update = () => setHeaderCompact(window.scrollY > 48);
    update();
    window.addEventListener("scroll",update,{passive:true});
    return () => window.removeEventListener("scroll",update);
  }, []);
  useEffect(() => {
    if (!mobileNavOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileNavOpen]);
  const rosterIds = ["waves", "legends", "crew"];
  const view = destination === "killers" || rosterIds.includes(destination) ? "roster" :
    ["about", "vision", "objetivo"].includes(destination) ? "top" :
    ["videos", "wallpapers", "music", "jersey", "redes", "xplicit-cup"].includes(destination) ? destination :
    destination === "contenido" ? "videos" : HUB_SECTIONS.some((s) => s.id === destination) ? destination : "top";
  const rosterView = destination === "killers" ? "crew" : rosterIds.includes(destination) ? destination : "waves";
  const contentView = ["videos", "wallpapers", "music", "jersey"].includes(view);
  useEffect(() => {
    const update = () => { setDestination(window.location.hash.slice(1) === "killers" ? "crew" : window.location.hash.slice(1) || "top"); setMobileNavOpen(false); };
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (["vision", "objetivo"].includes(destination)) {
        setAboutTab(destination as "vision" | "objetivo");
        document.getElementById("vision")?.scrollIntoView({ block: "start" });
      } else if (destination === "about") {
        document.getElementById("about")?.scrollIntoView({ block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [destination]);
  const { playing, toggle: toggleAudio, stop: stopAudio, skip: skipAudio, currentTime, duration, seek } = useAudio();
  const [socialsOpen, setSocialsOpen] = useState(false);
  const [aboutTab, setAboutTab] = useState<"vision" | "objetivo">("vision");
  const [jerseySpecsOpen, setJerseySpecsOpen] = useState(false);
  const siteAssets = useSiteAssets();
  const soulPosts = useSoulPosts();
  const roster = useRoster();
  const legendsPhotos = useLegendsPhotos();
  const dynamicWaves = useWavesMembers();
  const hiddenSet = useWavesHidden();
  // Until the admin applies the updated roster to Supabase, use the exact published list.
  // After synchronization, Supabase becomes authoritative for future admin changes.
  const visibleWaves = roster.synced ? dynamicWaves : [];
  const activeHiddenSet = roster.synced ? hiddenSet : new Set<string>();
  const waveNames = [...new Set([...WAVES.map(member => member.name), ...visibleWaves.map(member => member.name)])]
    .filter(name => !activeHiddenSet.has(name.toUpperCase()));
  const legendsList = roster.synced ? roster.legends : [...CURRENT_LEGENDS];
  const crewList = roster.synced ? roster.crew : [...CURRENT_CREW];
  const memberCount = new Set([...waveNames, ...legendsList, ...crewList].map((name) => name.trim().toUpperCase()).filter(Boolean)).size;



  return (
    <div className="soul-hub min-h-screen text-foreground relative" data-view={view} data-roster={rosterView}>
      <a href={`#${view}`} className="soul-skip-link" onClick={(event) => {
        event.preventDefault();
        const section = document.getElementById(view);
        if (section) { section.tabIndex = -1; section.focus({ preventScroll: true }); section.scrollIntoView({ block: "start", behavior: "instant" }); }
      }}>Saltar al contenido</a>
      {/* NAV — a single consistent responsive navigation system */}
      <header className={`soul-refined-header ${headerCompact ? "is-scrolled" : ""} fixed top-0 inset-x-0 z-50 border border-white/10 bg-[#06081c]/90 backdrop-blur-xl`}>
        <div className="soul-header-inner h-16 flex items-center justify-between gap-4">
          <a href="#top" aria-label="The Soul Nation — inicio" className="soul-brand flex shrink-0 items-center gap-3">
            <img src={soulLogo} alt="" width={1344} height={1785} className="h-10 w-auto object-contain" />
            <span className="soul-brand-name">THE SOUL NATION</span>
          </a>
          <nav className="soul-refined-desktop-nav" aria-label="Navegación principal">
            {HUB_SECTIONS.filter(section => section.id !== "reclutamiento").map(section =>
              <a key={section.id} href={`#${section.id}`} aria-current={(view === section.id || (section.id === "contenido" && contentView)) ? "page" : undefined} className="soul-header-link">{section.label}</a>
            )}
            <a href="#reclutamiento" aria-current={view === "reclutamiento" ? "page" : undefined} className="soul-refined-cta">Únete</a>
          </nav>
          <button type="button" className="soul-refined-menu-toggle" onClick={() => setMobileNavOpen(v => !v)} aria-label={mobileNavOpen ? "Cerrar menú" : "Abrir menú"} aria-controls="soul-mobile-navigation" aria-expanded={mobileNavOpen}>
            {mobileNavOpen ? <X size={22}/> : <Menu size={22}/>}
          </button>
        </div>
        {mobileNavOpen && (
          <>
            <button type="button" className="soul-mobile-nav-scrim" aria-label="Cerrar menú" onClick={() => setMobileNavOpen(false)} />
            <nav id="soul-mobile-navigation" className="soul-refined-mobile-nav soul-mobile-drawer" aria-label="Navegación móvil">
              <div className="soul-mobile-drawer-caption">EXPLORA THE SOUL NATION</div>
              {HUB_SECTIONS.map((section, index) => (
                <a key={section.id} href={`#${section.id}`} onClick={() => setMobileNavOpen(false)} aria-current={(view === section.id || (section.id === "contenido" && contentView)) ? "page" : undefined}>
                  <span className="soul-mobile-nav-number">{String(index + 1).padStart(2, "0")}</span>
                  <span>{section.label}</span>
                  <span className="soul-mobile-nav-arrow" aria-hidden="true">↗</span>
                </a>
              ))}
              <div className="soul-mobile-drawer-foot">SOUL WAVES · LEGENDS · CREW</div>
            </nav>
          </>
        )}
      </header>

      {/* HERO */}
      <section id="top" className="relative overflow-hidden grain">
        <Hero3D bannerUrl={siteAssets.home_banner} />


        <div className="pointer-events-none absolute bottom-4 right-4 z-20">
          <div className="pointer-events-auto">
            <EasterEgg id="soul-flame" label="Llama Soul oculta" size="sm" />
          </div>
        </div>
      </section>

      {/* ABOUT — integrado: foto + texto + tab animado (Visión / Objetivo) */}
      <section id="about" className="relative py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="soul-about-layout">
            {/* Imagen del equipo */}
            <div className="soul-about-photo group relative overflow-hidden rounded-3xl border border-white/10 bg-[#111329]">
              <img
                src={siteAssets.about_team || "/about-team-2026.jpg"}
                onError={(event) => { if (!event.currentTarget.src.includes("about-team-2026.jpg")) return; event.currentTarget.onerror = null; event.currentTarget.src = soulNationTeam; }}
                alt="The Soul Nation — equipo oficial con chamarras azul y naranja"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 scale-[1.18] group-hover:scale-[1.24]" decoding="async"
              />

              <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background via-background/30 to-transparent" />
              <div className="absolute left-4 top-4 px-3 py-1 rounded-full border border-flame/50 bg-background/60 backdrop-blur text-[10px] font-mono uppercase tracking-[0.3em] text-flame">
                ★ Roster Oficial
              </div>
              <div className="absolute left-4 bottom-4 right-4 grid grid-cols-3 gap-2">
                {[
                  { v: "12+", k: "Años" },
                  { v: String(memberCount), k: "Miembros" },
                  { v: "3", k: "Divisiones" },
                ].map((s) => (
                  <div key={s.k} className="rounded-lg bg-background/70 backdrop-blur border border-flame/20 px-2 py-2 text-center">
                    <div className="font-display font-black text-lg sm:text-xl text-flame leading-none">{s.v}</div>
                    <div className="mt-0.5 text-[9px] font-mono uppercase tracking-[0.2em] text-foreground/70">{s.k}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Columna derecha: título + texto + tab animado */}
            <div className="flex min-w-0 flex-col justify-center gap-5">
              <div>
                <div className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-flame">01</div>
                <h2 className="mt-2 font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[0.9]">
                  ¿Quiénes <span className="italic text-flame">Somos?</span>
                </h2>
              </div>
              <div className="space-y-4 text-sm sm:text-base text-foreground/85 font-light leading-relaxed">
                <p>The Soul Nation es una comunidad de gaming fundada el <strong className="text-flame font-semibold">10 de noviembre de 2012</strong>, nacida de nuestra pasión por Gears of War y la creación de clips y montajes.</p>
                <p>Desde nuestros inicios nos hemos caracterizado por la creatividad, la innovación y la búsqueda de nuevas formas de conectar a los jugadores. Fuimos <strong className="font-semibold text-foreground">el primer equipo hispano en organizar un torneo de Gears of War transmitido en vivo por YouTube</strong>, una iniciativa pionera para su época que logró reunir a una audiencia significativa y abrió camino a nuevas formas de crear contenido y organizar eventos dentro de la comunidad.</p>
                <p>A lo largo de nuestra trayectoria hemos impulsado proyectos e ideas que contribuyeron a la evolución del contenido de Gears of War en habla hispana, convirtiéndonos en un referente creativo para nuevas generaciones de jugadores y creadores.</p>
                <p>Hoy, The Soul Nation es una comunidad de jugadores, streamers y creadores de contenido que comparten mucho más que un videojuego. Nos apasiona competir, superar nuestros límites, crear contenido de calidad y disfrutar cada partida. Somos tryhards cuando toca competir, creativos cuando llega la inspiración y una familia cuando nos reunimos a jugar.</p>
                <p className="font-semibold text-foreground">Más que un equipo, somos una nación unida por el gaming.</p>
              </div>


            </div>
          </div>

          {/* Tab animado Visión / Objetivo — full width */}
          <div id="vision" className="soul-purpose rounded-[28px] mt-8 md:mt-12">
            <div className="soul-purpose-tabs">
              {([
                { id: "vision", n: "02", label: "Visión" },
                { id: "objetivo", n: "03", label: "Objetivo" },
              ] as const).map((tab) => {
                const active = aboutTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAboutTab(tab.id)}
                    className={`relative px-4 py-2 rounded-full text-xs font-mono uppercase tracking-[0.25em] transition ${
                      active ? "text-background" : "text-foreground/60 hover:text-flame"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="aboutTabPill"
                        className="absolute inset-0 rounded-full bg-flame shadow-[0_0_20px_var(--flame-glow)]"
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span className="relative flex items-center gap-2">
                      <span className="opacity-70">{tab.n}</span>
                      <span>{tab.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="soul-purpose-body">
              <AnimatePresence mode="wait">
                {aboutTab === "vision" ? (
                  <motion.div
                    key="vision"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="soul-purpose-copy"
                  >
                    <h3 className="font-display text-2xl sm:text-3xl font-bold italic text-flame leading-tight md:min-w-[140px]">Visión</h3>
                    <div className="space-y-3 text-sm sm:text-[15px] text-foreground/85 leading-relaxed">
                      <p>Consolidar a The Soul Nation como una comunidad referente del gaming en habla hispana, reconocida por su creatividad, autenticidad y capacidad de innovar.</p>
                      <p>Queremos seguir construyendo un legado que trascienda las generaciones de jugadores, donde la pasión por los videojuegos, el talento y las ideas originales nos permitan evolucionar, inspirar y mantener viva una comunidad que ha crecido junto a nosotros desde 2012.</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="objetivo"
                    id="objetivo"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="soul-purpose-copy"
                  >
                    <h3 className="font-display text-2xl sm:text-3xl font-bold italic text-flame leading-tight md:min-w-[140px]">Objetivo</h3>
                    <div className="space-y-3 text-sm sm:text-[15px] text-foreground/85 leading-relaxed">
                      <p>Construir una comunidad donde jugadores, streamers y creadores de contenido puedan desarrollar su talento, compartir su pasión y crecer juntos, manteniendo la excelencia como uno de nuestros principales compromisos.</p>
                      <p>Buscamos distinguirnos por la calidad de todo lo que hacemos, desde nuestra identidad gráfica y producción audiovisual hasta la organización de proyectos, eventos y actividades. Creemos que cada detalle cuenta y que la creatividad, la innovación y el profesionalismo deben reflejarse en cada iniciativa de The Soul Nation.</p>
                      <p>Parte fundamental de nuestro propósito es <strong className="font-semibold text-foreground">brindar a nuestros integrantes las herramientas y el conocimiento necesarios para elevar la calidad de su contenido</strong>, poniendo a su disposición recursos gráficos, paquetes para transmisiones, herramientas digitales, asesorías, tutoriales y acompañamiento que les permitan mejorar sus producciones y desarrollar sus habilidades como creadores.</p>
                      <p>Queremos fomentar una cultura de colaboración, aprendizaje y competitividad, donde cada miembro tenga la oportunidad de superarse, aportar sus ideas y representar con orgullo la identidad de nuestra comunidad.</p>
                      <p className="font-semibold text-foreground">Nuestra meta no es solamente crear contenido, sino hacerlo con excelencia, impulsar a quienes forman parte de nuestra nación y seguir elevando el estándar de calidad en todo lo que hacemos.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>


          </div>
        </div>
        {/* Accesos del inicio, después de Visión y Objetivo */}
        <div className="soul-refined-quick-title"><span>EXPLORA SOUL</span><h3 className="font-display">Descubre la Nación</h3></div>
        <div className="soul-home-grid soul-refined-access-grid mx-auto max-w-6xl px-6 py-8">
          {[
            {href:"#roster",title:"Roster",short:"Roster",sub:"Waves · Legends · Crew",image:siteAssets.home_roster || "/roster-team-card-2026.jpg"},
            {href:"#videos",title:"Nuestros Videos",short:"Videos",sub:"Clips & Highlights",image:siteAssets.home_videos || "/quick-videos-2026.jpg"},
            {href:"#wallpapers",title:"Wallpapers",short:"Wallpapers",sub:"OLIMPO SERIES",image:siteAssets.home_wallpapers || wpOlimpo},
            {href:"#jersey",title:"Jersey Oficial",short:"Jersey",sub:"The Soul Nation",image:siteAssets.home_jersey || jerseyFront},
            {href:"#reclutamiento",title:"Únete",short:"Únete",sub:"Forma parte de Soul",image:"/quick-join-2026.jpg"},
          ].map(item => <a key={item.href} href={item.href} className="soul-home-tile" aria-label={item.title}><img src={item.image} alt="" loading="lazy" /><span><strong><span className="soul-tile-title-full">{item.title}</span><span className="soul-tile-title-small" aria-hidden="true">{item.short}</span></strong><small>{item.sub}</small></span><span aria-hidden="true" className="soul-tile-arrow">↗</span></a>)}
        </div>
        <div className="mx-auto grid max-w-6xl gap-3 px-6 pb-4 md:grid-cols-2">
          <a href="/soul-news" className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F05E07]/25 bg-[#091540]/80 px-5 py-4 transition hover:border-[#F05E07]/70 hover:bg-[#0c1c52]">
            <span className="min-w-0"><strong className="block text-sm font-bold uppercase tracking-widest text-white">Soul News</strong><small className="mt-1 block text-xs text-slate-300">Noticias de Gears of War, comunidad y Gears al Carbón</small></span>
            <span className="shrink-0 text-sm font-semibold text-[#F05E07]">Leer noticias ↗</span>
          </a>
          <a href="/busco-equipo" className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F05E07]/50 bg-[#091540]/80 px-5 py-4 transition hover:border-[#F05E07]/70 hover:bg-[#0c1c52]">
            <span className="min-w-0"><strong className="block text-sm font-bold uppercase tracking-widest text-white">Busco equipo</strong><small className="mt-1 block text-xs text-slate-300">Encuentra compañeros para Gears of War E-Day y completa tu escuadra de 4.</small></span>
            <span className="shrink-0 text-sm font-semibold text-[#F05E07]">Buscar jugadores ↗</span>
          </a>
          <a href="/streampack" className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F05E07]/25 bg-[#091540]/80 px-5 py-4 transition hover:border-[#F05E07]/70 hover:bg-[#0c1c52]">
            <span className="min-w-0"><strong className="block text-sm font-bold uppercase tracking-widest text-white">StreamPack Studio</strong><small className="mt-1 block text-xs text-slate-300">Personaliza tus overlays y marcos para transmisión</small></span>
            <span className="shrink-0 text-sm font-semibold text-[#F05E07]">Abrir estudio ↗</span>
          </a>
        </div>
        <div className="mx-auto max-w-7xl px-5 sm:px-6 mt-6 flex justify-end">
          <EasterEgg id="og-member" label="Marca OG oculta" size="sm" />
        </div>
      </section>



      {/* ROSTER */}
      <section id="roster" className="relative py-16 md:py-24 border-t border-border">
        <div className="hidden" />
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="soul-section-intro text-center mb-20">
            <div className="text-xs uppercase tracking-[0.3em] text-flame">04</div>
            <h2 className="mt-6 font-display text-6xl md:text-8xl lg:text-9xl font-bold leading-[0.95]">
              Nuestro <span className="italic text-flame">Roster</span>
            </h2>
            <p className="mt-6 text-muted-foreground max-w-2xl mx-auto">
              Tres divisiones, una sola familia. Conoce a quienes representan a Soul dentro y fuera del juego.
            </p>
          </div>

          <RosterSearch waves={waveNames.filter(name => name.trim().toUpperCase() !== "SOUL PXLMAA")} legends={legendsList} crew={crewList} />
          {!roster.loaded && <p role="status" className="mx-auto mb-4 max-w-3xl text-xs text-white/60">Actualizando integrantes…</p>}
          {roster.error && <p role="status" className="mx-auto mb-4 max-w-3xl rounded-xl border border-[#F05E07]/30 bg-[#0c1029] px-4 py-3 text-sm text-white/80">{roster.error}</p>}

          {/* Division selector: always visible, including when Legends or Crew is active. */}
          <div className="soul-roster-switcher-layout">
            <div className="soul-roster-feature">
              {(() => {
                const banner = rosterView === "waves"
                  ? "/soul-waves-banner-2026.jpg"
                  : rosterView === "legends"
                    ? siteAssets.roster_legends_banner
                    : siteAssets.roster_crew_banner;
                return banner ? (
                  <img key={rosterView + banner} src={banner}
                    alt={rosterView === "waves" ? "Banner Soul Waves" : rosterView === "legends" ? "Banner Soul Legends" : "Banner Soul Crew"}
                    width={1600} height={533} className="soul-roster-feature-banner" loading="lazy" decoding="async" />
                ) : (
                  <div className="soul-roster-feature-empty">
                    <h3 className="font-display">{rosterView === "legends" ? "SOUL LEGENDS" : "SOUL CREW"}</h3>
                    <p>{rosterView === "legends" ? "Montagers · Clips & Highlights" : "Familia"}</p>
                  </div>
                );
              })()}
            </div>
            <nav className="soul-roster-switcher" aria-label="Seleccionar división del roster">
              <span className="soul-roster-switcher-label">EXPLORA LA NACIÓN <span aria-hidden="true">/ 03</span></span>
              {[{id:"waves",title:"SOUL WAVES",sub:"Creadores",number:"01"},{id:"legends",title:"SOUL LEGENDS",sub:"Montagers",number:"02"},{id:"crew",title:"SOUL CREW",sub:"Familia",number:"03"}].map(({id,title,sub,number}) => (
                <a key={id} href={`#${id}`} aria-current={rosterView === id ? "page" : undefined} className="soul-roster-option">
                  <span className="soul-roster-option-number">{number}</span>
                  <span className="soul-roster-option-copy"><strong>{title}</strong><small>{sub}</small></span>
                  <span className="soul-roster-option-indicator" aria-hidden="true" />
                </a>
              ))}
            </nav>
          </div>

          {/* WAVES — creators */}
          <div id="waves" className="soul-waves-heading mb-12 flex w-full flex-col items-start scroll-mt-24">
            <h3 className="sr-only">SOUL WAVES</h3>
            <p className="mt-6 text-muted-foreground max-w-2xl leading-7">
              Cada uno aporta su estilo, personalidad y forma de vivir el gaming. No se trata solo de clips o transmisiones: es constancia, identidad y conexión real con la comunidad.
            </p>
          </div>

          <WavesHUD dynamicWaves={visibleWaves} hiddenSet={activeHiddenSet} />


          {/* KILLERS + LEGENDS — holographic 3D squad cards */}
          <div className="mb-8 space-y-6">
            <HoloSquadCard
              id="legends"
              logo={soulLegendsLogo}
              title="SOUL LEGENDS"
              subtitle="Montagers · Clips & Highlights"
              desc="Jugadores habilidosos y creadores de clips para montajes editados."
              members={legendsList}
              legendsPhotos={legendsPhotos}
              accentSeed={1.7}
            />
          </div>

          {/* CREW — holographic 3D card */}
          <HoloSquadCard
            id="crew"
            logo={soulCrewLogo}
            title="SOUL CREW"
            subtitle="Familia"
            desc="Grupo de apoyo y seguidores fieles que forman parte oficial de la familia The Soul Nation."
            members={crewList}
            accentSeed={3.4}
          />

          <div className="mt-8 flex justify-center">
            <EasterEgg id="maverick-signal" label="Señal Maverick oculta" size="sm" />
          </div>
        </div>
      </section>









      {/* A single contextual navigator shared by all four Content destinations. */}
      {contentView && (
        <nav className="soul-content-tabs" aria-label="Secciones de Contenido">
          <div className="soul-content-tabs-inner">
            <span className="soul-content-tabs-heading">THE SOUL NATION <span aria-hidden="true">/</span> CONTENIDO</span>
            <div className="soul-content-tabs-options">
              {[
                {id:"videos",label:"Videos",number:"01"},
                {id:"wallpapers",label:"Wallpapers",number:"02"},
                {id:"music",label:"Música",number:"03"},
                {id:"jersey",label:"Jersey Oficial",number:"04"},
              ].map(tab => (
                <a key={tab.id} href={`#${tab.id}`}
                  aria-current={view === tab.id ? "page" : undefined}
                  className="soul-content-tab">
                  <span className="soul-content-tab-number" aria-hidden="true">{tab.number}</span>
                  <span className="soul-content-tab-name">{tab.label}</span>
                </a>
              ))}
            </div>
          </div>
        </nav>
      )}

      {/* VIDEOS */}
      <section id="videos" className="relative py-16 md:py-24 border-t border-border overflow-hidden">
        <div className="absolute -top-40 left-1/3 w-[600px] h-[600px] rounded-full bg-flame opacity-[0.08] blur-[160px]" />
        <div className="absolute -bottom-40 right-1/4 w-[500px] h-[500px] rounded-full bg-flame opacity-[0.06] blur-[140px]" />
        <div className="absolute inset-0 pointer-events-none opacity-30" style={{backgroundImage:"radial-gradient(circle at 20% 30%, color-mix(in oklab, var(--flame) 8%, transparent), transparent 40%), radial-gradient(circle at 80% 70%, color-mix(in oklab, var(--flame) 6%, transparent), transparent 45%)"}} />
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8 md:mb-12">
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-flame">05 · Reel</div>
              <h2 className="mt-6 font-display text-6xl md:text-8xl lg:text-9xl font-bold leading-[0.95]">
                Nuestros <span className="italic text-flame">Videos</span>
              </h2>
              <p className="mt-6 text-muted-foreground max-w-2xl">
                Una selección de momentos clave en la historia de The Soul Nation. Da clic en cualquiera para reproducir.
              </p>
            </div>
            <div className="hidden md:flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-flame" /> Archivo Soul · {VIDEOS.length} videos
            </div>
          </div>

          <div className="soul-content-channel-link mb-8">
            <div><strong>¿Buscas el contenido más reciente?</strong><span>Explora el canal oficial de The Soul Nation para ver los nuevos videos y transmisiones.</span></div>
            <a href={SOCIALS.youtube} target="_blank" rel="noopener noreferrer">Canal oficial de YouTube ↗</a>
          </div>

          {/* Mobile carrusel */}
          <div className="soul-editorial-mobile-carousel md:hidden">
            <MobileCarousel>
              {VIDEOS.map((v, i) => (
                <div key={v.id} className="snap-center shrink-0 w-[85%]">
                  <VideoCard video={v} index={i} />
                </div>
              ))}
            </MobileCarousel>
          </div>

          {/* Desktop grid */}
          <div className="soul-editorial-video-grid hidden md:grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {VIDEOS.map((v, i) => (
              <VideoCard key={v.id} video={v} index={i} featured={i === 0} />
            ))}
          </div>
          {soulPosts.length > 0 && (
            <div className="soul-editorial-feed mt-12">
              <div className="soul-editorial-heading">
                <div>
                  <span>THE SOUL NATION / ACTUALIDAD</span>
                  <h3 className="font-display">Novedades y próximos eventos</h3>
                </div>
                <span className="soul-editorial-count">{soulPosts.length} publicaciones</span>
              </div>
              <div className="soul-editorial-grid">
                {soulPosts.map(post => (
                  <article key={post.id} className="soul-editorial-card">
                    <div className="soul-editorial-card-label">
                      {post.kind === "event" ? "AGENDA" : post.kind === "video" ? "VIDEO" : "NOTICIA"}
                      {post.event_at && post.kind === "event" && <time dateTime={post.event_at}>{new Date(post.event_at).toLocaleString("es-MX",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})}</time>}
                    </div>
                    <h4>{post.title}</h4>
                    {post.summary && <p>{post.summary}</p>}
                    {post.link_url && <a href={post.link_url} target="_blank" rel="noopener noreferrer" aria-label={"Ver "+post.title}>Ver publicación ↗</a>}
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10 flex justify-end">
            <EasterEgg id="hall-of-champions" label="Salón de Campeones oculto" size="sm" />
          </div>
        </div>
      </section>

      {/* WALLPAPERS */}
      <WallpapersSection />


      {/* JERSEY */}
      <section id="jersey" className="relative py-10 md:py-16 border-t border-border overflow-hidden">
        <div className="absolute top-3 right-3 z-30"><EasterEgg id="jersey-code" label="Código del jersey oculto" size="xs" /></div>

        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-flame opacity-10 blur-[160px]" />
        <div className="absolute inset-x-0 top-0 h-px bg-flame" />

        {/* Marquee superior con specs */}
        <div className="relative overflow-hidden border-y border-border bg-background/40 backdrop-blur py-2 mb-8">
          <div className="flex gap-10 whitespace-nowrap animate-marquee font-display text-sm md:text-base font-bold tracking-[0.25em] uppercase">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="flex gap-10 items-center shrink-0">
                {["Edición Oficial", "★", "Tela Premium", "★", "Diseño 2025", "★", "Bordado Soul", "★", "Drop Limitado", "★", "The Soul Nation", "★"].map((t, j) => (
                  <span key={j} className={j % 2 === 0 ? "text-flame" : "text-foreground/60"}>{t}</span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto max-w-7xl px-5 sm:px-6 grid md:grid-cols-12 gap-6 md:gap-10 items-start">
          {/* Texto */}
          <div className="md:col-span-5 md:order-1 order-2">
            <div className="text-xs uppercase tracking-[0.3em] text-flame">06</div>
            <h2 className="mt-3 font-display text-5xl md:text-7xl lg:text-8xl font-bold leading-[0.95]">
              Jersey <span className="italic text-flame">Oficial</span>
            </h2>
            <p className="mt-3 text-sm md:text-base text-foreground/85 leading-relaxed">
              Los colores de la nación. Diseño oficial de The Soul Nation, hecho para representar dentro y fuera del juego.
            </p>

            {/* Hint: toca la imagen */}
            <button
              type="button"
              onClick={() => setJerseySpecsOpen((v) => !v)}
              aria-expanded={jerseySpecsOpen}
              aria-controls="jersey-specs"
              
              className="mt-4 inline-flex min-h-11 items-center gap-2 px-4 py-2 rounded-full border border-flame/50 bg-flame/10 text-flame text-[10px] font-mono uppercase tracking-[0.25em] hover:bg-flame hover:text-background transition active:scale-95"
            >
              <span className={`transition-transform ${jerseySpecsOpen ? "rotate-180" : ""}`}>▾</span>
              {jerseySpecsOpen ? "Ocultar specs" : "Ver especificaciones"}
            </button>

            {/* Specs colapsables */}
            <div id="jersey-specs"
              inert={!jerseySpecsOpen}
              aria-hidden={!jerseySpecsOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                jerseySpecsOpen ? "grid-rows-[1fr] opacity-100 mt-4" : "grid-rows-[0fr] opacity-0 mt-0"
              }`}
            >
              <div className="overflow-hidden">
                <ul className="space-y-2">
                  {[
                    { k: "Material", v: "Poliéster premium dry-fit" },
                    { k: "Diseño", v: "The Soul Nation Blue/Orange" },
                    { k: "Edición", v: "Drop oficial · cantidades limitadas" },
                    { k: "Para", v: "Player · Streamer · Soul Family" },
                  ].map((s) => (
                    <li key={s.k} className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-border bg-card/40 backdrop-blur hover:border-flame hover:bg-card/60 transition group">
                      <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground group-hover:text-flame transition">{s.k}</span>
                      <span className="text-xs md:text-sm font-bold text-right">{s.v}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-border bg-card/40 backdrop-blur p-4">
              <p className="text-sm text-foreground/85 leading-relaxed">
                Puedes pedir tu Jersey enviando un <span className="font-bold text-flame">mensaje privado por TikTok</span>.
              </p>
              <a
                href="https://www.tiktok.com/@thesoulnation"
                target="_blank"
                rel="noopener noreferrer"
                
                className="mt-3 inline-flex items-center gap-2 bg-flame text-primary-foreground px-5 py-2.5 rounded-full font-bold text-sm shadow-[0_0_60px_-10px_var(--flame-glow)] hover:scale-105 transition"
              >
                @thesoulnation en TikTok
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
              </a>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-flame animate-pulse" />
                  Stock limitado
                </span>
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-flame/40 text-[9px] uppercase tracking-[0.25em] text-flame font-bold">
                  Drop 2026
                </span>
              </div>
            </div>
          </div>

          {/* Showcase interactivo */}
          <div className="md:col-span-7 md:order-2 order-1">
            <JerseyShowcase front={jerseyFront} back={jerseyBack} />
          </div>
        </div>
      </section>

      {/* XPLICIT CUP — CTA a página dedicada */}
      <section id="xplicit-cup" className="relative py-16 md:py-24 border-t border-border overflow-hidden scroll-mt-24">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full blur-[140px] opacity-25" style={{ background: "oklch(0.55 0.24 255)" }} />
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full blur-[140px] opacity-25" style={{ background: "oklch(0.70 0.24 45)" }} />
        <div className="relative mx-auto max-w-5xl px-5 sm:px-6">
          <Link
            to="/xplicit-cup"
            data-explore="nav:xplicit-cup"
            className="group relative block rounded-3xl border border-flame/40 bg-gradient-to-br from-background/90 via-background/70 to-background/40 backdrop-blur p-8 md:p-12 overflow-hidden shadow-[0_30px_80px_-30px_var(--flame-glow)] hover:border-flame transition"
          >
            <span className="absolute top-4 left-4 w-6 h-6 border-l-2 border-t-2 border-flame" />
            <span className="absolute top-4 right-4 w-6 h-6 border-r-2 border-t-2 border-flame" />
            <span className="absolute bottom-4 left-4 w-6 h-6 border-l-2 border-b-2 border-flame" />
            <span className="absolute bottom-4 right-4 w-6 h-6 border-r-2 border-b-2 border-flame" />
            <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full blur-[80px] opacity-30 pointer-events-none" style={{ background: "var(--flame-glow)" }} />
            <div className="relative flex flex-col md:flex-row md:items-center gap-8">
              <div className="flex-1">
                <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.35em] text-flame font-mono mb-4">
                  <span className="w-2 h-2 rounded-full bg-flame animate-pulse" />
                  Archivo histórico · 2013
                </div>
                <h2 className="font-display text-4xl md:text-6xl font-black leading-[0.95]">
                  Xplicit <span className="italic text-flame">Cup</span>
                </h2>
                <p className="mt-4 text-foreground/80 leading-relaxed max-w-xl">
                  El torneo que marcó historia en la escena competitiva latina de <span className="font-bold text-foreground">Gears of War</span>. Entra al archivo interactivo: historia, broadcast, leyendas y campeones.
                </p>
                <span className="mt-6 inline-flex items-center gap-2 bg-flame text-primary-foreground px-5 py-2.5 rounded-full font-bold text-sm shadow-[0_0_60px_-10px_var(--flame-glow)] group-hover:scale-105 transition">
                  Explorar Xplicit Cup
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 md:w-72 shrink-0">
                {[
                  { k: "2013", v: "Debut" },
                  { k: "LIVE", v: "YouTube" },
                  { k: "01", v: "Soul Nation" },
                  { k: "∞", v: "Legado" },
                ].map((s) => (
                  <div key={s.k} className="rounded-xl border border-flame/20 bg-background/60 p-3">
                    <div className="font-display text-2xl font-black text-flame" style={{ textShadow: "0 0 20px var(--flame-glow)" }}>{s.k}</div>
                    <div className="mt-0.5 text-[10px] uppercase tracking-[0.25em] text-foreground/60 font-mono">{s.v}</div>
                  </div>
                ))}
              </div>
            </div>
          </Link>
        </div>
      </section>



      {/* MUSIC — SPOTIFY */}
      <section id="music" className="relative py-16 md:py-24 border-t border-border overflow-hidden">
        <div className="absolute bottom-3 left-3 z-30"><EasterEgg id="soul-anthem" label="Himno Soul oculto" size="xs" /></div>
        <div className="absolute -top-40 right-0 w-[600px] h-[600px] rounded-full bg-emerald-500 opacity-10 blur-[160px]" />
        <div className="absolute -bottom-40 left-0 w-[500px] h-[500px] rounded-full bg-flame opacity-10 blur-[160px]" />
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="soul-section-intro text-center mb-12">
            <div className="text-xs uppercase tracking-[0.3em] text-flame">07</div>
            <h2 className="mt-6 font-display font-bold leading-tight">
              The Soul Nation <span className="text-flame">Music</span>
            </h2>
            <p className="mt-6 text-muted-foreground max-w-2xl mx-auto">
              El sonido oficial de The Soul Nation. Dale play y siente la nación.
            </p>
          </div>

          {/* MUSIC APP CHROME */}
          <div className="relative rounded-[28px] border border-[#2a5cff]/40 bg-gradient-to-br from-[#0a1a4a]/80 via-background/60 to-[#0a1a4a]/40 backdrop-blur-xl shadow-[0_40px_120px_-30px_rgba(0,0,0,0.8)] overflow-hidden">
            {/* Top bar */}
            <div className="flex items-center justify-between px-5 md:px-7 py-4 border-b border-white/10 bg-[#081245]/60">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-[#F05E07]" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/85">The Soul Nation Music</span>
              </div>
              <span className="hidden sm:inline text-[11px] font-medium tracking-[0.06em] text-white/55">Reproductor integrado</span>
            </div>

            <div className="soul-music-layout grid min-w-0 lg:grid-cols-12 gap-0">
              {/* LEFT: Album art + meta */}
              <div className="min-w-0 lg:col-span-4 p-4 sm:p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-white/10 bg-gradient-to-b from-[#081245]/40 to-[#0a1a4a]/20">
                <div className="relative aspect-square rounded-2xl overflow-hidden shadow-[0_20px_60px_-15px_rgba(255,107,53,0.5)]">
                  <img
                    src={somosCover}
                    alt="Somos The Soul Nation - cover"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 ring-1 ring-inset ring-white/10" />
                  <div className="absolute bottom-0 inset-x-0 h-1/3 bg-gradient-to-t from-[#081245]/80 to-transparent" />
                </div>

                <div className="mt-6">
                  <div role="status" className="text-[11px] uppercase tracking-[0.3em] text-flame">{playing ? "Reproduciendo" : "En pausa"}</div>
                  <h3 className="mt-2 font-display text-2xl md:text-3xl font-bold leading-tight text-white">
                    Somos <span className="italic text-flame">The Soul Nation</span>
                  </h3>
                  <p className="text-sm text-white/60 mt-1">The Soul Nation · Official Artist</p>
                </div>

                {/* Equalizer visualizer */}
                <div className="mt-5 flex items-end gap-1 h-10">
                  {[0.4, 0.7, 0.5, 0.9, 0.6, 1, 0.55, 0.8, 0.45, 0.7, 0.5, 0.85, 0.6, 0.4, 0.75, 0.5, 0.9, 0.6, 0.7, 0.4].map((h, i) => (
                    <span
                      key={i}
                      className={`flex-1 rounded-sm origin-bottom ${playing ? "animate-pulse" : ""}`}
                      style={{
                        height: `${h * 100}%`,
                        background: i % 3 === 0 ? "linear-gradient(to top, var(--flame), rgba(255,107,53,0.3))" : "linear-gradient(to top, #2a5cff, rgba(42,92,255,0.3))",
                        animationDelay: `${i * 80}ms`,
                        animationDuration: `${800 + (i % 5) * 200}ms`,
                      }}
                    />
                  ))}
                </div>

                {/* TRANSPORT CONTROLS */}
                <div className="mt-5 rounded-2xl border border-white/10 bg-[#040a2a]/70 p-3 sm:p-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => skipAudio(-10)}
                      aria-label="Retroceder 10s"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white transition active:scale-95"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M11 6V2L5 8l6 6V10c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H3c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg>
                    </button>
                    <button
                      type="button"
                      onClick={toggleAudio}
                      aria-label={playing ? "Pausar" : "Reproducir"}
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-flame text-primary-foreground shadow-[0_0_30px_-5px_var(--flame-glow)] hover:scale-105 transition active:scale-95"
                    >
                      {playing ? <Pause className="h-6 w-6" fill="currentColor" /> : <Play className="h-6 w-6 ml-0.5" fill="currentColor" />}
                    </button>
                    <button
                      type="button"
                      onClick={stopAudio}
                      aria-label="Detener"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white transition active:scale-95"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="1.5"/></svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => skipAudio(10)}
                      aria-label="Adelantar 10s"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white transition active:scale-95"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M13 6V2l6 6-6 6v-4c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8z"/></svg>
                    </button>
                  </div>

                  {/* Progress */}
                  <div className="mt-4">
                    <input
                      type="range"
                      min={0}
                      max={duration || 0}
                      step={0.1}
                      value={Math.min(currentTime, duration || 0)}
                      onChange={(e) => seek(parseFloat(e.target.value))}
                      className="w-full h-1 accent-flame cursor-pointer"
                      aria-label="Progreso"
                    />
                    <div className="mt-1.5 flex justify-between text-[10px] font-mono uppercase tracking-[0.2em] text-white/50">
                      <span>{formatTime(currentTime)}</span>
                      <span>{formatTime(duration)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-white/10 bg-[#081245]/60 p-3">
                    <div className="font-display text-xl font-bold text-flame">12</div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/50 mt-0.5">Tracks</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#081245]/60 p-3">
                    <div className="font-display text-xl font-bold text-white">HD</div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/50 mt-0.5">Quality</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#081245]/60 p-3">
                    <div className="font-display text-xl font-bold text-[#5a8aff]">∞</div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/50 mt-0.5">Vibes</div>
                  </div>
                </div>

                <a
                  href="https://open.spotify.com/intl-es/artist/56ieAbEEuRbD3pg8xtIRt7?si=1IirEmBPSKKvZSjk2_Q4JA"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 w-full inline-flex items-center justify-center gap-3 bg-flame text-primary-foreground px-6 py-3.5 rounded-full font-bold shadow-[0_0_60px_-10px_var(--flame-glow)] hover:scale-[1.02] transition"
                >
                  Abrir en Spotify
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 17L17 7M9 7h8v8"/>
                  </svg>
                </a>
              </div>

              {/* RIGHT: Spotify embed */}
              <div className="min-w-0 lg:col-span-8 p-4 md:p-6 bg-gradient-to-br from-[#081245]/30 to-[#0a1a4a]/40">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3 px-2">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-white/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-flame animate-pulse" />
                    Playlist · The Soul Nation Music
                  </div>
                  <div className="flex items-center gap-3 text-white/50">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 1l4 4-4 4M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 01-4 4H3"/></svg>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13M9 9l12-2"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="md:row-span-2 rounded-2xl overflow-hidden border border-white/10 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]">
                    <iframe
                      title="The Soul Nation · Álbum"
                      src={view === "music" ? "https://open.spotify.com/embed/album/0BA5VLFK2p44KzjuRqmlyF?utm_source=generator&theme=0" : undefined}
                      width="100%"
                      height="352"
                      loading="lazy"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      className="border-0 block"
                    />
                  </div>
                  {["1wmiGzheoOkSnVqeZ6TZ5f", "14RYTx4G2qVYMz56Og4pKC"].map((id, i) => (
                    <div key={id} className="rounded-2xl overflow-hidden border border-white/10 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]">
                      <iframe
                        title={`The Soul Nation · Single ${i + 1}`}
                        src={view === "music" ? `https://open.spotify.com/embed/album/${id}?utm_source=generator&theme=0` : undefined}
                        width="100%"
                        height="152"
                        loading="lazy"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        className="border-0 block w-full h-[152px]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* RECLUTAMIENTO */}
      <section id="reclutamiento" className="relative py-16 md:py-24 border-t border-border overflow-hidden">
        <div className="absolute top-3 left-3 z-30"><EasterEgg id="recruitment-key" label="Llave de reclutamiento oculta" size="xs" /></div>
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-flame opacity-10 blur-[160px]" />
        <div className="relative mx-auto max-w-6xl px-6">
          <div className="soul-section-intro text-center mb-16">
            <div className="text-xs uppercase tracking-[0.3em] text-flame">08</div>
            <h2 className="mt-6 font-display text-6xl md:text-8xl lg:text-9xl font-bold leading-[0.95]">
              Únete al <span className="italic text-flame">Equipo</span>
            </h2>
            <p className="mt-6 text-muted-foreground max-w-2xl mx-auto">
              Aplica al área en la que destaques. Revisamos cada postulación y respondemos por las redes oficiales.
            </p>
          </div>

          {/* Áreas info */}
          <div className="grid md:grid-cols-3 gap-5 mb-14">
            {[
              { t: "The Soul Legends (Montagers)", d: "Buscamos a los mejores jugadores de exhibición (no competitivos). Envía un video con 10 de tus mejores clips de Gears of War — partida normal (no OSOK, no evento), preferentemente DPE." },
              { t: "The Soul Waves (Streamers y CC)", d: "La calidad de tu contenido y la conexión con tu comunidad es lo que importa. Comparte tus redes y plataformas y cuéntanos tu estilo y enfoque como creador." },
              { t: "The Soul Crew (Familia)", d: "Grupo de apoyo y seguidores fieles que forman parte oficial de la familia The Soul Nation." },
            ].map((a) => (
              <div key={a.t} className="rounded-2xl border border-border bg-card/40 backdrop-blur p-6 hover:border-flame transition">
                <h4 className="font-display font-bold text-lg text-flame">{a.t}</h4>
                <p className="mt-2 text-sm text-foreground/80 leading-relaxed">{a.d}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-sm text-muted-foreground mb-10">
            Para todo RC debes incluir la intro oficial de The Soul Nation.{" "}
            <a
              href="https://drive.google.com/file/d/1fBD9_mETYpvAAazyzAft7e2wcBEdrK-J/view?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
              className="text-flame font-bold hover:underline"
            >
              Descárgala aquí
            </a>
            .
          </p>

          {/* FORM */}
          <RecruitmentForm />
        </div>
      </section>

      {/* REDES */}
      <section id="redes" className="relative py-16 md:py-24 overflow-hidden border-t border-border">
        <div aria-hidden className="soul-social-backdrop pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] max-w-[720px] aspect-square">
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,var(--flame-glow)_0%,transparent_60%)] opacity-60 animate-pulse" />
          <div className="absolute inset-[15%] rounded-full bg-[radial-gradient(circle,var(--flame-glow)_0%,transparent_70%)] opacity-50 blur-2xl" />
          <img src={soulLogo} alt="" width={720} height={720} loading="lazy" className="relative w-full h-full opacity-40 drop-shadow-[0_0_60px_var(--flame-glow)] animate-[pulse_4s_ease-in-out_infinite]" />
        </div>
        <div className="relative mx-auto max-w-5xl px-6 text-center">
          <div className="text-xs uppercase tracking-[0.3em] text-flame">07</div>
          <h2 className="mt-6 font-display text-5xl md:text-7xl font-bold leading-[0.95]">
            síguenos en nuestras <br /><span className="text-flame italic">redes sociales</span>
          </h2>
          <p className="mt-6 text-base md:text-lg text-foreground/70 max-w-2xl mx-auto">
            Únete a la comunidad y vive el día a día de <span className="text-flame font-bold">The Soul Nation</span>.
          </p>
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Social3DCard href={SOCIALS.discord} name="Discord" handle="ADPyNMFggc" icon="discord" />
            <Social3DCard href={SOCIALS.youtube} name="YouTube" handle="@TheSoulNationHD" icon="youtube" />
            <Social3DCard href={SOCIALS.tiktok} name="TikTok" handle="@thesoulnation" icon="tiktok" />
            <Social3DCard href={SOCIALS.facebook} name="Facebook" handle="TheSoulNationHD" icon="facebook" />
            <Social3DCard href={SOCIALS.x} name="X / Twitter" handle="@TheSoulNation" icon="x" />
          </div>

        </div>
      </section>

      <nav className="soul-footer-links" aria-label="Comunidad">
        <a href="#jersey">Jersey Oficial</a><Link to="/xplicit-cup">Xplicit Cup</Link><a href="#redes">Redes</a><a href={SOCIALS.discord} target="_blank" rel="noopener noreferrer">Discord</a>
      </nav>
      {/* FOOTER */}
      <footer className="border-t border-border py-12">
        <div className="mx-auto max-w-7xl px-6 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3 font-display font-bold text-xl">
            <img src={soulLogo} alt="" width={32} height={32} loading="lazy" />
            THE SOUL <span className="text-flame">NATION</span>
          </div>
          <span className="text-xs text-muted-foreground uppercase tracking-widest">desde el 2012</span>
        </div>
      </footer>
    </div>
  );
}

function RosterName({ name }: { name: string }) {
  if (name.toUpperCase().startsWith("SOUL ")) {
    const rest = name.slice(5);
    return (
      <span className="inline-flex items-baseline gap-1 min-w-0">
        <span className="text-flame text-[0.7em] font-semibold tracking-wider">SOUL</span>
        <span className="truncate">{rest}</span>
      </span>
    );
  }
  return <span className="truncate">{name}</span>;
}

function JerseyShowcase({ front, back }: { front: string; back: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [t, setT] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  const [side, setSide] = useState<"front" | "back">("front");

  const onMove = (e: MouseEvent) => {
    const el = ref.current;
    if (!el || reducedMotion) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    setT({ rx: (0.5 - y) * 18, ry: (x - 0.5) * 22, mx: x * 100, my: y * 100, active: true });
  };
  const onLeave = () => setT((s) => ({ ...s, rx: 0, ry: 0, active: false }));

  return (
    <div className="relative mx-auto w-full max-w-[640px] select-none">
      <div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="relative aspect-square"
        style={{ perspective: "1400px" }}
      >
        {/* Halo */}
        <div
          aria-hidden
          className="absolute inset-0 rounded-[2rem] transition-opacity duration-500"
          style={{
            opacity: t.active ? 1 : 0.55,
            background: `radial-gradient(circle at ${t.mx}% ${t.my}%, var(--flame-glow), transparent 55%)`,
            filter: "blur(50px)",
          }}
        />
        {/* Tarjeta 3D con flip */}
        <div
          className="relative w-full h-full rounded-[2rem] border-2 border-flame bg-blue-deep overflow-hidden"
          style={{
            transform: `rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
            transformStyle: "preserve-3d",
            boxShadow: "0 40px 80px -20px rgba(0,0,0,.6), 0 0 60px -10px var(--flame-glow)",
            transition: "transform 200ms ease-out",
          }}
        >
          {/* Grid */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
          {/* Etiquetas */}
          <div className="absolute top-5 left-5 z-20 flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] bg-background/70 backdrop-blur border border-border rounded-full px-3 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-flame animate-pulse" />
            Drop · 2026
          </div>
          <div className="absolute top-5 right-5 z-20 text-[10px] uppercase tracking-[0.3em] bg-flame text-primary-foreground rounded-full px-3 py-1.5 font-bold">
            {side === "front" ? "Frente" : "Espalda"}
          </div>

          {/* Flip container */}
          <div
            className="absolute inset-0"
            style={{
              transformStyle: "preserve-3d",
              transition: "transform 700ms cubic-bezier(.2,.8,.2,1)",
              transform: `translateZ(80px) scale(${t.active ? 1.36 : 1.3}) rotateY(${side === "front" ? 0 : 180}deg)`,
            }}
          >
            <img
              src={front}
              alt="Jersey oficial The Soul Nation - frente"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-contain p-1"
              style={{ backfaceVisibility: "hidden", filter: "drop-shadow(0 25px 60px var(--flame-glow))" }}
            />
            <img
              src={back}
              alt="Jersey oficial The Soul Nation - espalda"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-contain p-1"
              style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)", filter: "drop-shadow(0 25px 60px var(--flame-glow))" }}
            />

          </div>

          {/* Shine */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none mix-blend-overlay transition-opacity duration-300"
            style={{
              opacity: t.active ? 0.9 : 0,
              background: `radial-gradient(circle at ${t.mx}% ${t.my}%, rgba(255,255,255,0.35), transparent 35%)`,
            }}
          />
        </div>
      </div>

      {/* Toggle frente / espalda */}
      <div className="mt-6 flex items-center justify-center gap-2">
        <div className="inline-flex p-1 rounded-full border border-border bg-card/60 backdrop-blur">
          {(["front", "back"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSide(s)}
              aria-pressed={side === s}
              data-explore={s === "front" ? "jersey:front" : "jersey:back"}
              className={`min-h-11 px-5 py-2 rounded-full text-[11px] uppercase tracking-[0.3em] font-bold transition ${
                side === s ? "bg-flame text-primary-foreground shadow-[0_0_30px_-5px_var(--flame-glow)]" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {s === "front" ? "Frente" : "Espalda"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function VideoCard({ video, index, featured }: { video: { title: string; id: string }; index: number; featured?: boolean }) {
  return (
    <article
      className="soul-video-card group relative overflow-hidden rounded-3xl border border-white/10 bg-[#111329]"
    >
      <div className="relative aspect-video overflow-hidden bg-[#111329]">
        <a
          href={`https://www.youtube.com/watch?v=${video.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0 w-full h-full group/play"
          aria-label={`Ver ${video.title} en YouTube`}
        >
          <img
            src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
            onError={event => { if (!event.currentTarget.dataset.fallback) { event.currentTarget.dataset.fallback = "true"; event.currentTarget.src = soulNationTeam; } }}
            alt={video.title}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover/play:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070819] via-[#070819]/20 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="relative flex items-center justify-center w-20 h-20 rounded-full bg-flame/90 text-primary-foreground shadow-[0_0_60px_-5px_var(--flame-glow)] transition-transform duration-300 group-hover/play:scale-110">

              <svg viewBox="0 0 24 24" className="relative w-8 h-8 ml-1 fill-current"><path d="M8 5v14l11-7z" /></svg>
            </span>
          </div>
          <span className="absolute top-4 left-4 text-[10px] uppercase tracking-[0.3em] text-flame bg-background/70 backdrop-blur px-2 py-1 rounded-full border border-border">
            #{String(index + 1).padStart(2, "0")}
          </span>
          <div className="absolute bottom-0 left-0 right-0 p-5 text-left">
            <h3 className="font-sans text-base font-semibold leading-snug text-white">{video.title}</h3>
            <div className="mt-2 text-[10px] uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-flame" /> Ver en YouTube ↗
            </div>
          </div>
        </a>
      </div>
    </article>
  );
}

function MobileCarousel({ children, label }: { children: React.ReactNode; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };
  return (
    <div className="relative">
      <div
        ref={ref}
        className="-mx-6 px-6 flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden scroll-smooth"
      >
        {children}
      </div>
      <button
        type="button"
        aria-label="Anterior"
        onClick={() => scroll(-1)}
        className="absolute left-1 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/70 backdrop-blur border border-border flex items-center justify-center text-foreground/80 active:scale-95 transition shadow-lg"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>
      </button>
      <button
        type="button"
        aria-label="Siguiente"
        onClick={() => scroll(1)}
        className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/70 backdrop-blur border border-border flex items-center justify-center text-foreground/80 active:scale-95 transition shadow-lg"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M8.59 16.59 10 18l6-6-6-6-1.41 1.41L13.17 12z"/></svg>
      </button>
      {label && <div className="mt-1 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{label}</div>}
    </div>
  );
}

function SocialIcon({ name }: { name: string }) {
  const cls = "w-6 h-6 fill-current";
  switch (name) {
    case "youtube":
      return <svg viewBox="0 0 24 24" className={cls}><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6z"/></svg>;
    case "tiktok":
      return <svg viewBox="0 0 24 24" className={cls}><path d="M19.6 6.3a5.6 5.6 0 0 1-3.4-1.2 5.6 5.6 0 0 1-2.1-3.5h-3.5v13.2a3.1 3.1 0 1 1-2.2-3 3.1 3.1 0 0 1 .9.1V8.3a6.6 6.6 0 0 0-1-.1A6.6 6.6 0 1 0 14.1 15V8.7a9 9 0 0 0 5.5 1.9V7.1a5.6 5.6 0 0 1 0-.8z"/></svg>;
    case "facebook":
      return <svg viewBox="0 0 24 24" className={cls}><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.5 2.9h-2.4v7A10 10 0 0 0 22 12z"/></svg>;
    case "x":
      return <svg viewBox="0 0 24 24" className={cls}><path d="M18.2 2H21l-6.5 7.4L22.5 22h-6.4l-5-6.6L5.3 22H2.5l7-8L1.5 2h6.6l4.5 6 5.6-6zm-1.1 18.2h1.6L7 3.7H5.3z"/></svg>;
    case "discord":
    default:
      return <svg viewBox="0 0 24 24" className={cls}><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.3.5a18.3 18.3 0 0 1 4.4 1.4 16 16 0 0 0-13 0A18.3 18.3 0 0 1 11 3.5L10.7 3a19.8 19.8 0 0 0-4.9 1.4A20.7 20.7 0 0 0 2.3 18a20 20 0 0 0 6 3l1.3-1.9a13 13 0 0 1-2-1l.5-.4a14.3 14.3 0 0 0 12 0l.5.4a13 13 0 0 1-2 1L19.7 21a20 20 0 0 0 6-3 20.7 20.7 0 0 0-5.4-13.6zM9 15.3a2.4 2.4 0 0 1-2.2-2.5A2.4 2.4 0 0 1 9 10.3a2.4 2.4 0 0 1 2.2 2.5A2.4 2.4 0 0 1 9 15.3zm6 0a2.4 2.4 0 0 1-2.2-2.5 2.4 2.4 0 0 1 4.4 0 2.4 2.4 0 0 1-2.2 2.5z"/></svg>;
  }
}

function Social3DCard({ href, name, handle, icon }: { href: string; name: string; handle: string; icon: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex min-h-20 items-center gap-3 rounded-2xl border border-border bg-card/60 p-3 text-left backdrop-blur transition hover:-translate-y-1 hover:border-flame hover:bg-flame hover:text-primary-foreground hover:shadow-[0_18px_50px_-28px_var(--flame-glow)] active:scale-95 lg:min-h-36 lg:flex-col lg:items-start lg:justify-between"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#0a1e8f] bg-[#0a1e8f] text-white transition">
        <SocialIcon name={icon} />
      </span>
      <span className="min-w-0 flex-1 lg:w-full">
        <span className="block font-display text-base font-bold text-foreground transition group-hover:text-primary-foreground lg:text-lg">{name}</span>
        <span className="mt-1 block truncate text-xs text-muted-foreground transition group-hover:text-primary-foreground/80 lg:text-[11px]">{handle}</span>
      </span>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#0a1e8f] bg-[#0a1e8f] text-white transition group-hover:translate-x-1 lg:self-end">
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current"><path d="M5 12h12.2l-4.6-4.6L14 6l7 6-7 6-1.4-1.4 4.6-4.6H5z"/></svg>
      </span>
    </a>
  );
}

function WallpapersSection() {
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const wp = WALLPAPERS[active];

  const onMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  };

  return (
    <section id="wallpapers" className="relative py-20 md:py-28 border-t border-border overflow-hidden">
      <div
        className="absolute -top-32 right-1/4 w-[600px] h-[600px] rounded-full blur-[160px] opacity-30 transition-all duration-1000"
        style={{ background: `radial-gradient(circle, var(--flame), transparent 70%)` }}
      />
      <div className="relative mx-auto max-w-7xl px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
          <div>
            <div className="text-xs uppercase tracking-[0.3em] text-flame">06 · Wallpapers</div>
            <h2 className="mt-4 font-display text-5xl md:text-7xl lg:text-8xl font-bold leading-[0.95]">
              Wallpapers para tu <span className="italic text-flame">pantalla</span>
            </h2>
          </div>
          <div className="font-sans text-foreground/70 text-sm md:text-base max-w-sm leading-relaxed">
            Explora las colecciones y abre tu favorita para ver los diseños disponibles.
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 lg:gap-10">
          {/* PREVIEW */}
          <div className="lg:col-span-8 perspective">
            <a
              href={wp.href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseMove={onMove}
              onMouseLeave={() => setPos({ x: 50, y: 50 })}
              className="group relative block aspect-[4/5] sm:aspect-[16/10] overflow-hidden rounded-2xl border border-border bg-deep"
              aria-label={`Abrir colección ${wp.title}`}
            >
              {WALLPAPERS.map((w, i) => (
                <img
                  key={w.title}
                  src={w.img}
                  alt={i === active ? w.title : ""}
                  aria-hidden={i !== active}
                  className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
                  style={{
                    opacity: i === active ? 1 : 0,
                    transform: i === active
                      ? "scale(1)"
                      : "scale(1.02)",
                    filter: "none",
                  }}
                />
              ))}

              {/* spotlight */}
              <div
                className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: `radial-gradient(400px circle at ${pos.x}% ${pos.y}%, oklch(1 0 0 / 0.18), transparent 50%)`,
                  mixBlendMode: "overlay",
                }}
              />

              {/* gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className={`absolute inset-0 bg-gradient-to-br ${wp.accent} opacity-40 mix-blend-overlay transition-all duration-700`} />

              {/* corner ticks */}
              {[
                "top-3 left-3 border-t-2 border-l-2",
                "top-3 right-3 border-t-2 border-r-2",
                "bottom-3 left-3 border-b-2 border-l-2",
                "bottom-3 right-3 border-b-2 border-r-2",
              ].map((c) => (
                <span key={c} className={`absolute w-5 h-5 sm:w-6 sm:h-6 border-flame ${c} transition-opacity duration-500 opacity-60 group-hover:opacity-100`} />
              ))}

              {/* badge */}
              <span className="absolute top-3 left-3 sm:top-5 sm:left-5 text-[9px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.3em] text-flame bg-background/70 backdrop-blur px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full border border-flame/40 font-mono">
                Serie · 0{active + 1} / 0{WALLPAPERS.length}
              </span>

              {/* live counter */}
              <span className="absolute top-3 right-3 sm:top-5 sm:right-5 flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.3em] text-foreground/80 bg-background/70 backdrop-blur px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full border border-border font-mono">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flame opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-flame" />
                </span>
                4K
              </span>

              {/* info */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-10">
                <div key={wp.title} className="animate-fade-up">
                  <h3 className="font-display font-bold text-2xl sm:text-3xl md:text-5xl leading-[1] text-foreground text-3d">
                    {wp.title}
                  </h3>
                  <p className="mt-2 sm:mt-3 text-sm sm:text-base md:text-lg text-foreground/85 max-w-lg line-clamp-2">{wp.tagline}</p>
                  <div className="mt-4 sm:mt-5 inline-flex items-center gap-2 sm:gap-3 bg-flame text-primary-foreground font-display font-bold px-4 py-2.5 sm:px-5 sm:py-3 rounded-full text-xs sm:text-sm uppercase tracking-wider transition-transform group-hover:translate-x-1">
                    <span>Descargar</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </a>
          </div>

          {/* THUMBS — horizontal scroll on mobile, vertical stack on desktop */}
          <div className="lg:col-span-4 -mx-6 px-6 lg:mx-0 lg:px-0 overflow-x-auto lg:overflow-visible">
            <div className="flex lg:flex-col gap-3 lg:gap-4 snap-x snap-mandatory lg:snap-none pb-2 lg:pb-0">
              {WALLPAPERS.map((w, i) => (
                <button
                  key={w.title}
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                  className={`group relative overflow-hidden rounded-xl border text-left transition-all duration-500 shrink-0 w-[260px] lg:w-auto snap-start ${
                    i === active
                      ? "border-flame lg:scale-[1.02] shadow-[0_20px_60px_-20px_var(--flame-glow)]"
                      : "border-border opacity-70 hover:opacity-100"
                  }`}
                >
                  <div className="relative flex items-center gap-3 p-2.5 lg:p-3">
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg">
                      <img src={w.img} alt={w.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <div className={`absolute inset-0 bg-gradient-to-br ${w.accent} opacity-40 mix-blend-overlay`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[10px] tracking-[0.25em] text-flame">0{i + 1}</div>
                      <div className="font-sans font-semibold text-sm leading-snug break-words">{w.title}</div>
                      <div className="text-xs leading-relaxed text-muted-foreground">{w.tagline}</div>
                    </div>
                    <svg
                      width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      className={`shrink-0 transition-all ${i === active ? "text-flame translate-x-0" : "text-muted-foreground -translate-x-2"}`}
                    >
                      <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  {i === active && (
                    <span className="absolute bottom-0 left-0 h-0.5 w-full bg-flame/30">
                      <span className="block h-full bg-flame animate-[marquee_3s_linear]" style={{ width: "100%" }} />
                    </span>
                  )}
                </button>
              ))}
            </div>



            {/* stats */}
            <div className="mt-2 grid grid-cols-3 gap-2 text-center">
              {[
                { k: "03", l: "Series" },
                { k: "4K", l: "Calidad" },
                { k: "∞", l: "Gratis" },
              ].map((s) => (
                <div key={s.l} className="rounded-lg border border-border bg-card/40 backdrop-blur p-3">
                  <div className="font-display font-bold text-2xl text-flame">{s.k}</div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
