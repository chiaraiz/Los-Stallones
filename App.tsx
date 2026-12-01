import React, { useEffect, useMemo, useRef, useState } from "react";
import { Home, Users, CalendarDays, BarChart3, MapPin, Trophy, Target, Sparkles, Heart, ListOrdered, Shield, Crown, CircleDot } from "lucide-react";
import instagramLogoUrl from "container:///mnt/data/src/assets/92b8c2b727dc6b41-image_search_0_instagram_official_logo_app_icon.png";
import tiktokLogoUrl from "container:///mnt/data/src/assets/2c6e33d09c1691be-image_search_1_tiktok_official_logo_app_icon.jpg";
import stallonesUrl from "container:///mnt/data/src/assets/c2fe8a3842b13144-los_stallones.jpg";
import jagermeisterUrl from "container:///mnt/data/src/assets/e64ef8ba93a09eda-jagermeister.jpg";
import titaniUrl from "container:///mnt/data/src/assets/473d08423977f7ba-titani.jpg";
import sobriUrl from "container:///mnt/data/src/assets/2395056cc52baf79-sobri.jpg";
import eaglesUrl from "container:///mnt/data/src/assets/5bd91d20ff15d80e-eagles.jpg";
import merliUrl from "container:///mnt/data/src/assets/c558b6aa5c64817c-merli.jpg";
import heroPhotoUrl from "container:///mnt/data/src/assets/398ec0d3ac9f3369-img-u7533610365869994734-1.jpg";

type Role = "Portiere" | "Difensore" | "Ala Destra" | "Ala Sinistra" | "Centrocampista" | "Attaccante";
type JerseyColor = "Rosa" | "Viola" | "Verde" | "Rosso" | "Blu" | "Giallo" | "Nero";
type Player = { id: string; name: string; number: number; role: Role; goals: number; assists: number; presenze: number; jerseyColor?: JerseyColor; isCaptain?: boolean };
type Match = { id: string; matchday?: number; date: string; opponent: string; homeAway: "Casa" | "Trasferta"; place: string; played: boolean; homeScore: number | null; awayScore: number | null; events?: any[] };
type Tab = "home" | "rosa" | "calendario" | "classifica" | "stats";

const TEAM_NAME = "Los Stallones";
const SITE_TITLE = "Los Stallones";
const COACH_NAME = "Fabrizio Carrabba";
const ROLES: Role[] = ["Portiere", "Difensore", "Ala Destra", "Ala Sinistra", "Centrocampista", "Attaccante"];
const JERSEY_COLORS: JerseyColor[] = ["Rosa", "Viola", "Verde", "Rosso", "Blu", "Giallo", "Nero"];
const JERSEY_STYLE: Record<JerseyColor, { bg: string; dark: string; text: string; trim: string }> = {
  Rosa: { bg: "#FF4FA3", dark: "#7A1C4F", text: "#ffffff", trim: "#FFD6EA" },
  Viola: { bg: "#A855F7", dark: "#3B1160", text: "#FF6FB5", trim: "#FF6FB5" },
  Verde: { bg: "#16a34a", dark: "#14532d", text: "#ffffff", trim: "#FF6FB5" },
  Rosso: { bg: "#dc2626", dark: "#7f1d1d", text: "#ffffff", trim: "#FF6FB5" },
  Blu: { bg: "#2563eb", dark: "#1e3a8a", text: "#ffffff", trim: "#FF6FB5" },
  Giallo: { bg: "#eab308", dark: "#a16207", text: "#1c1917", trim: "#FF4FA3" },
  Nero: { bg: "#27272a", dark: "#09090b", text: "#ffffff", trim: "#FF4FA3" },
};
const ROLE_COLOR: Record<Role, string> = { Portiere: "bg-pink-400/20 text-pink-200 border-pink-400/40", Difensore: "bg-purple-400/20 text-purple-200 border-purple-400/40", "Ala Destra": "bg-violet-400/20 text-violet-200 border-violet-400/40", "Ala Sinistra": "bg-fuchsia-400/20 text-fuchsia-200 border-fuchsia-400/40", Centrocampista: "bg-fuchsia-400/20 text-fuchsia-200 border-fuchsia-400/40", Attaccante: "bg-rose-400/20 text-rose-200 border-rose-400/40" };

const LOGOS: Record<string, string> = {
  "LOS STALLONES": stallonesUrl,
  "JÄGERMEISTER F.C.": jagermeisterUrl,
  "JAGERMEISTER F.C.": jagermeisterUrl,
  "TITANI": titaniUrl,
  "SOBRI & SINCERI F.C.": sobriUrl,
  "SOBRI & SINCERI": sobriUrl,
  "B.P. EAGLES": eaglesUrl,
  "MERLI FN": merliUrl,
  "MERLI FN Vimercate": merliUrl,
};
function normTeam(name: string) { return (name || "").trim().toUpperCase().replace(/\s+/g, " "); }
function logoFor(name: string): string | null {
  const n = normTeam(name);
  if (LOGOS[n]) return LOGOS[n];
  for (const k of Object.keys(LOGOS)) if (n.includes(k) || k.includes(n)) return LOGOS[k];
  if (n.includes("STALLON") || n.includes("TALLON")) return stallonesUrl;
  if (n.includes("JAGER") || n.includes("JÄGER")) return jagermeisterUrl;
  if (n.includes("TITAN")) return titaniUrl;
  if (n.includes("SOBRI")) return sobriUrl;
  if (n.includes("EAGLE")) return eaglesUrl;
  if (n.includes("MERLI")) return merliUrl;
  return null;
}
function calTeamName(name: string) {
  const n = normTeam(name);
  if (n.includes("JAGER") || n.includes("JÄGER")) return "JÄGERMEISTER";
  if (n === "SOBRI & SINCERI F.C.") return "SOBRI & SINCERI";
  return name;
}

type Standing = { name: string; pg: number; v: number; p: number; s: number; dr: number; pts: number };
const STANDINGS: Standing[] = [
  { name: "MERLI FN", pg: 4, v: 4, p: 0, s: 0, dr: 6, pts: 12 },
  { name: "B.P. EAGLES", pg: 5, v: 3, p: 0, s: 2, dr: 5, pts: 9 },
  { name: "SOBRI & SINCERI", pg: 5, v: 3, p: 0, s: 2, dr: 18, pts: 9 },
  { name: "TITANI", pg: 5, v: 2, p: 0, s: 3, dr: -10, pts: 6 },
  { name: "Los Stallones", pg: 4, v: 1, p: 0, s: 3, dr: -6, pts: 3 },
  { name: "JÄGERMEISTER F.C.", pg: 5, v: 1, p: 0, s: 4, dr: -13, pts: 3 },
];

function initials(name: string) { return name.trim().split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()).join("") || "?"; }
function fmtDate(iso: string) { try { return new Date(iso + "T12:00:00").toLocaleDateString("it-IT", { weekday:"short", day:"numeric", month:"short", year:"numeric" }); } catch { return iso; } }
function jerseyOf(p: Player): JerseyColor { return p.jerseyColor && JERSEY_COLORS.includes(p.jerseyColor) ? p.jerseyColor : "Viola"; }

const OPP_COLORS = ["#FF4FA3","#C084FC","#A855F7","#FF6FB5","#9333EA","#DB2777","#7C3AED","#E879F9"];
function oppColor(name: string) { let h = 0; for (let i=0;i<name.length;i++) h = (h*31 + name.charCodeAt(i)) >>> 0; return OPP_COLORS[h % OPP_COLORS.length]; }

function TeamLogo({ name, size = 44, rounded = "rounded-full" }: { name: string; size?: number; rounded?: string }) {
  const url = logoFor(name);
  if (url) return <img src={url} alt={`Logo ${name}`} width={size} height={size} className={`${rounded} object-cover shrink-0 border-2 border-white/85`} style={{ width: size, height: size, boxShadow: "0 4px 14px rgba(0,0,0,.35)" }} />;
  const c = oppColor(name);
  return <span className="rounded-full flex items-center justify-center font-cond font-bold shrink-0 border-2 border-white/85" style={{ width: size, height: size, background: `linear-gradient(145deg, ${c}, #12081f)`, color: "#fff", fontSize: size * 0.38, textShadow: "0 1px 3px rgba(0,0,0,.6)", boxShadow: "0 4px 14px rgba(0,0,0,.35)" }} title={name}>{initials(name)}</span>;
}
function OppCrest({ name, size = 44 }: { name: string; size?: number }) { return <TeamLogo name={name} size={size} />; }

function SocialButtons({ compact }: { compact?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 w-full max-w-full mx-auto">
      <a href="https://www.instagram.com/los_stallones" target="_blank" rel="noopener" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-2 py-3 rounded-2xl text-white font-bold text-[12px] sm:text-base active:scale-[.98] transition min-w-0" style={{ background: "linear-gradient(135deg,#FF4FA3 0%,#DB2777 100%)", boxShadow: "0 10px 24px rgba(255,79,163,.4)", border: "2px solid rgba(255,255,255,.35)" }}>
        <img src={instagramLogoUrl} alt="Logo ufficiale Instagram" width={compact ? 28 : 32} height={compact ? 28 : 32} className="shrink-0 object-cover rounded-lg border border-white/50" style={{ width: compact ? 28 : 32, height: compact ? 28 : 32, objectFit: "cover" }} /> <span className="text-center leading-tight [overflow-wrap:anywhere] whitespace-normal">@los_stallones</span>
      </a>
      <a href="https://www.tiktok.com/@los.stallones" target="_blank" rel="noopener" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-2 py-3 rounded-2xl text-white font-bold text-[12px] sm:text-base active:scale-[.98] transition min-w-0" style={{ background: "#2A0A3B", boxShadow: "0 10px 24px rgba(0,0,0,.35)", border: "2px solid #FF4FA3" }}>
        <img src={tiktokLogoUrl} alt="Logo ufficiale TikTok" width={compact ? 28 : 32} height={compact ? 28 : 32} className="shrink-0 object-cover rounded-lg border border-white/50" style={{ width: compact ? 28 : 32, height: compact ? 28 : 32, objectFit: "cover" }} /> <span className="text-center leading-tight [overflow-wrap:anywhere] whitespace-normal">@los.stallones</span>
      </a>
    </div>
  );
}

function CaptainBadge({ compact }: { compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-[#FF4FA3] text-white font-extrabold border border-white/60 shadow ${compact ? "text-[10px] px-1.5 py-0.5" : "text-[11px] px-2 py-1"}`} style={{ boxShadow: "0 4px 12px rgba(255,79,163,.5)" }}>
      <Crown size={compact ? 11 : 13} className="fill-white" /> C · CAPITANO
    </span>
  );
}

function PlayerAvatar({ player, size = 48 }: { player: Player; size?: number }) {
  const col = JERSEY_STYLE[jerseyOf(player)];
  return (
    <span className="shrink-0 inline-flex items-center justify-center relative" style={{ width: size, height: size }} aria-label={`${player.name} maglia ${jerseyOf(player)} numero ${player.number}${player.isCaptain ? " capitano" : ""}`}>
      <svg viewBox="0 0 64 64" width={size} height={size} role="img">
        <circle cx="32" cy="32" r="30" fill={col.dark} opacity="0.35"/>
        <path d="M22 12 L12 18 L16 28 L22 25 L22 50 Q32 54 42 50 L42 25 L48 28 L52 18 L42 12 Q38 16 32 16 Q26 16 22 12 Z" fill={col.bg} stroke={col.trim} strokeWidth="2.2" strokeLinejoin="round"/>
        <path d="M22 12 Q26 16 32 16 Q38 16 42 12" fill="none" stroke={col.trim} strokeWidth="2"/>
        <text x="32" y="41" textAnchor="middle" fontFamily="'Barlow Condensed',sans-serif" fontWeight="800" fontSize={player.number >= 10 ? "19" : "22"} fill={col.text} stroke="rgba(0,0,0,.25)" strokeWidth="0.4">{player.number}</text>
      </svg>
    </span>
  );
}

const SEED_PLAYERS = [
  { name:"Gianluca Spreafico", number:1, role:"Portiere", goals:0, assists:1, presenze:3, jerseyColor:"Viola", isCaptain:false },
  { name:"Minta Mecfedden", number:4, role:"Difensore", goals:0, assists:0, presenze:4, jerseyColor:"Viola", isCaptain:false },
  { name:"Riccardo Sorrentino", number:7, role:"Attaccante", goals:2, assists:0, presenze:4, jerseyColor:"Viola", isCaptain:false },
  { name:"Emanuele Rossetti", number:9, role:"Attaccante", goals:12, assists:3, presenze:3, jerseyColor:"Viola", isCaptain:false },
  { name:"Marco Zancanaro", number:10, role:"Centrocampista", goals:4, assists:4, presenze:3, jerseyColor:"Viola", isCaptain:false },
  { name:"Riccardo Croce", number:13, role:"Difensore", goals:0, assists:0, presenze:3, jerseyColor:"Viola", isCaptain:false },
  { name:"Luca Cuzzilla", number:17, role:"Ala Destra", goals:1, assists:0, presenze:4, jerseyColor:"Viola", isCaptain:false },
  { name:"Mario Rogazzo", number:21, role:"Difensore", goals:0, assists:2, presenze:4, jerseyColor:"Viola", isCaptain:true },
  { name:"Daniel Ligato", number:26, role:"Centrocampista", goals:0, assists:0, presenze:0, jerseyColor:"Viola", isCaptain:false },
  { name:"Andrea Chiarini", number:27, role:"Ala Sinistra", goals:1, assists:1, presenze:4, jerseyColor:"Viola", isCaptain:false },
  { name:"Matteo Mandelli", number:28, role:"Difensore", goals:1, assists:0, presenze:3, jerseyColor:"Viola", isCaptain:false },
  { name:"Gabriel Gadeschi", number:88, role:"Portiere", goals:1, assists:0, presenze:3, jerseyColor:"Rosa", isCaptain:false },
] as Omit<Player,"id">[];

const SEED_MATCHES: Omit<Match,"id">[] = [
  { matchday:1, date:"2026-10-02", opponent:"JÄGERMEISTER F.C.", homeAway:"Casa", place:"Campo Comunale", played:true, homeScore:9, awayScore:4, events:[] },
  { matchday:2, date:"2026-10-23", opponent:"B.P. EAGLES", homeAway:"Trasferta", place:"Campo B.P. Eagles", played:true, homeScore:6, awayScore:1, events:[] },
  { matchday:3, date:"2026-11-07", opponent:"TITANI", homeAway:"Trasferta", place:"Campo Titani", played:true, homeScore:9, awayScore:5, events:[] },
  { matchday:4, date:"2026-11-20", opponent:"SOBRI & SINCERI F.C.", homeAway:"Casa", place:"Campo Comunale", played:true, homeScore:8, awayScore:10, events:[] },
  { matchday:5, date:"2026-12-04", opponent:"MERLI FN", homeAway:"Trasferta", place:"Campo Merli FN", played:false, homeScore:null, awayScore:null, events:[] },
  { matchday:6, date:"2027-01-15", opponent:"JÄGERMEISTER F.C.", homeAway:"Casa", place:"Campo Comunale", played:false, homeScore:null, awayScore:null, events:[] },
  { matchday:7, date:"2027-02-06", opponent:"B.P. EAGLES", homeAway:"Trasferta", place:"Campo B.P. Eagles", played:false, homeScore:null, awayScore:null, events:[] },
  { matchday:8, date:"2027-02-13", opponent:"TITANI", homeAway:"Trasferta", place:"Campo Titani", played:false, homeScore:null, awayScore:null, events:[] },
  { matchday:9, date:"2027-03-05", opponent:"SOBRI & SINCERI F.C.", homeAway:"Casa", place:"Campo Comunale", played:false, homeScore:null, awayScore:null, events:[] },
  { matchday:10, date:"2027-03-20", opponent:"MERLI FN", homeAway:"Trasferta", place:"Campo Merli FN", played:false, homeScore:null, awayScore:null, events:[] },
];

async function api(action: string, args: any) {
  const res = await fetch("actions", { method:"POST", headers:{ "content-type":"application/json" }, body: JSON.stringify({ action, args }) });
  const json = await res.json().catch(()=>({}));
  if (!res.ok || json.error) throw new Error(json.error || "Errore di caricamento");
  return json.data;
}

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [teamName, setTeamName] = useState(TEAM_NAME);
  const [coachName, setCoachName] = useState(COACH_NAME);
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<"Tutti"|Role>("Tutti");
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addMsg, setAddMsg] = useState("");
  const [newName, setNewName] = useState("");
  const [newNumber, setNewNumber] = useState("");
  const [newRole, setNewRole] = useState<Role>("Centrocampista");
  const addKeyRef = useRef("");

  useEffect(()=>{ document.title = SITE_TITLE; },[]);

  useEffect(()=>{
    (async()=>{
      try {
        const [p, m, s] = await Promise.all([
          api("records.list", { collection: "players" }),
          api("records.list", { collection: "matches" }),
          api("records.list", { collection: "settings" }),
        ]);
        const pls: Player[] = (p.records||[]).map((r:any)=>({ id:r.id, ...r.value }));
        const mts: Match[] = (m.records||[]).map((r:any)=>({ id:r.id, ...r.value }));
        if (pls.length) setPlayers(pls.sort((a,b)=>a.number-b.number));
        else setPlayers(SEED_PLAYERS.map((x,i)=>({ id:"seed-"+i, ...x })));
        if (mts.length) setMatches(mts.sort((a,b)=>(a.matchday||99)-(b.matchday||99) || a.date.localeCompare(b.date)));
        else setMatches(SEED_MATCHES.map((x,i)=>({ id:"seed-m-"+i, ...x })));
        const setting = (s.records||[])[0];
        if (setting?.value?.teamName) setTeamName(setting.value.teamName);
        if (setting?.value?.coachName) setCoachName(setting.value.coachName);
      } catch {
        setPlayers(SEED_PLAYERS.map((x,i)=>({ id:"seed-"+i, ...x })));
        setMatches(SEED_MATCHES.map((x,i)=>({ id:"seed-m-"+i, ...x })));
        setCoachName(COACH_NAME);
      } finally { setLoading(false); }
    })();
  },[]);

  async function reloadRecords() {
    const res = await fetch("actions", { method:"POST", headers:{ "content-type":"application/json" }, body: JSON.stringify({ action:"records.list", args:{ collection:"players" } }) });
    const json = await res.json().catch(()=>({}));
    if (!res.ok || json.error) throw new Error(json.error || "Errore di caricamento");
    const pls: Player[] = (json.data.records||[]).map((r:any)=>({ id:r.id, ...r.value }));
    if (pls.length) setPlayers(pls.sort((a,b)=>a.number-b.number));
  }
  async function createRow(value: Record<string, unknown>) {
    const res = await fetch("actions", { method:"POST", headers:{ "content-type":"application/json" }, body: JSON.stringify({ action:"records.create", args:{ collection:"players", value, idempotency_key: addKeyRef.current } }) });
    const json = await res.json().catch(()=>({}));
    if (!res.ok || json.error) throw new Error(json.error || "Salvataggio non riuscito");
    return json.data;
  }
  async function handleAddPlayer() {
    const name = newName.trim(); const number = Number(newNumber);
    if (!name || !Number.isFinite(number) || number < 1 || number > 99) { setAddMsg("Inserisci nome e un numero di maglia tra 1 e 99."); return; }
    if (!addKeyRef.current) addKeyRef.current = "add-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2,8);
    setSaving(true); setAddMsg("");
    let saved = 0; let error: string | null = null;
    try { await createRow({ name, number, role:newRole, goals:0, assists:0, presenze:0, jerseyColor:"Viola", isCaptain:false }); saved += 1; }
    catch (e) { error = e instanceof Error ? e.message : String(e); }
    let reloadError: string | null = null;
    try { if (saved) await reloadRecords(); } catch (e) { reloadError = e instanceof Error ? e.message : String(e); }
    if (saved && !reloadError) { setAddMsg("Giocatore aggiunto e salvato."); setNewName(""); setNewNumber(""); addKeyRef.current=""; setShowAdd(false); }
    else setAddMsg(error || reloadError || "Salvataggio non riuscito.");
    setSaving(false);
  }

  const sortedMatches = useMemo(()=> [...matches].sort((a,b)=>(a.matchday||99)-(b.matchday||99) || a.date.localeCompare(b.date)), [matches]);
  const nextMatch = useMemo(()=> sortedMatches.find(m=>!m.played) || null, [sortedMatches]);
  const playedMatches = useMemo(()=> sortedMatches.filter(m=>m.played), [sortedMatches]);
  const wins = playedMatches.filter(m=>{
    const t = m.homeAway==="Casa"? m.homeScore : m.awayScore;
    const o = m.homeAway==="Casa"? m.awayScore : m.homeScore;
    return t!=null && o!=null && t>o;
  }).length;
  const draws = playedMatches.filter(m=>{
    const t = m.homeAway==="Casa"? m.homeScore : m.awayScore;
    const o = m.homeAway==="Casa"? m.awayScore : m.homeScore;
    return t!=null && o!=null && t===o;
  }).length;
  const losses = playedMatches.length - wins - draws;
  const goalsFor = playedMatches.reduce((s,m)=> s + ((m.homeAway==="Casa"? m.homeScore : m.awayScore) || 0), 0);
  const goalsAgainst = playedMatches.reduce((s,m)=> s + ((m.homeAway==="Casa"? m.awayScore : m.homeScore) || 0), 0);
  const GOAL_ORDER = [9,10,7,27,17,28,88,21,4,1,13,26];
  const sortedByGoals = (list: Player[]) => [...list].sort((a,b)=>{
    const ia = GOAL_ORDER.indexOf(a.number); const ib = GOAL_ORDER.indexOf(b.number);
    const ra = ia===-1? 99: ia; const rb = ib===-1? 99: ib;
    if (ra!==rb) return ra-rb;
    if (b.goals!==a.goals) return b.goals-a.goals;
    if (b.assists!==a.assists) return b.assists-a.assists;
    return b.presenze-a.presenze;
  });
  const topGoals = useMemo(()=> sortedByGoals(players).slice(0,5), [players]);
  const topAssists = useMemo(()=> [...players].sort((a,b)=>b.assists-a.assists).slice(0,5), [players]);
  const totalGoals = 23;
  const displayGoalsFor = goalsFor || 23;
  const displayGoalsAgainst = goalsAgainst || 29;
  const playedCount = playedMatches.length;
  const captain = useMemo(()=> players.find(p=>p.isCaptain) || null, [players]);
  const filteredPlayers = players.filter(p=> roleFilter==="Tutti"||p.role===roleFilter);

  if (loading) return <div className="min-h-screen flex items-center justify-center" style={{background:"var(--surface)"}}><div className="text-center"><div className="w-14 h-14 rounded-full border-4 animate-spin mx-auto" style={{borderColor:"rgba(255,79,163,.25)", borderTopColor:"#FF4FA3"}}/><p className="mt-4 text-sm" style={{color:"var(--muted)"}}>Caricamento squadra…</p></div></div>;

  return (
    <div data-safe-area-inset-root className="min-h-[100dvh] pitch-lines" style={{ background:"var(--surface)", color:"var(--text)", boxSizing:"border-box", paddingTop:"var(--safe-area-inset-top)" }}>
      <header data-safe-area-sticky-top className="sticky z-30 backdrop-blur border-b" style={{ top:"var(--safe-area-inset-top)", background:"rgba(42,10,59,.94)", borderColor:"var(--line)" }}>
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="bg-white rounded-2xl p-1 shrink-0 shadow"><img src={stallonesUrl} alt={`Logo ${teamName}`} className="w-11 h-11 object-cover rounded-xl"/></span>
            <div className="min-w-0">
              <p className="text-[11px] tracking-[.2em] uppercase font-bold" style={{color:"var(--accent)"}}>Squadra del cuore</p>
              <h1 className="font-cond leading-none truncate" style={{fontSize:"clamp(1.4rem,5vw,2rem)", fontWeight:800}}>{SITE_TITLE}</h1>
            </div>
          </div>
          <span className="shrink-0 px-3 py-2 rounded-xl text-xs font-bold border" style={{borderColor:"var(--line)", background:"var(--surface-3)", color:"var(--muted)"}}>SOLO LETTURA</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pb-28">
        {tab==="home" && (
          <div className="space-y-5 mt-4">
            <section className="rounded-3xl border p-6 flex flex-col items-center justify-center text-center" style={{borderColor:"#FF4FA3", background:`linear-gradient(160deg, rgba(59,17,96,.88) 0%, rgba(168,85,247,.72) 58%, rgba(255,79,163,.80) 125%), url(${heroPhotoUrl})`, backgroundSize:"cover", backgroundPosition:"center"}}>
              <div className="w-full flex flex-col items-center justify-center mx-auto">
                <div className="bg-white rounded-[2rem] p-2 mx-auto" style={{border:"4px solid #FF4FA3", boxShadow:"0 0 0 6px rgba(255,79,163,.25), 0 18px 45px rgba(255,79,163,.45)"}}>
                  <img src={heroPhotoUrl} alt={`Foto squadra ${teamName}`} className="w-64 h-64 sm:w-80 sm:h-80 object-cover rounded-[1.6rem] mx-auto block"/>
                </div>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 border border-white/40 bg-black/35"><img src={stallonesUrl} alt={`Logo ${teamName}`} className="w-8 h-8 object-cover rounded-full"/><span className="text-xs font-extrabold tracking-[.18em]">LOS STALLONES</span></div>
              </div>
              <h2 className="font-cond font-extrabold mt-4 leading-none text-center w-full mx-auto" style={{fontSize:"clamp(2rem,8vw,3rem)", color:"#FFFFFF", textShadow:"0 2px 18px rgba(255,79,163,.65)"}}>{SITE_TITLE}</h2>
              <p className="mt-2 text-base font-semibold text-center" style={{color:"#FFD6EA"}}>Squadra del cuore</p>
              <div className="mt-4 w-full max-w-md mx-auto flex justify-center"><SocialButtons /></div>
              <p className="text-sm mt-3 flex items-center justify-center gap-1 flex-wrap" style={{color:"var(--muted)"}}><Heart size={14} className="fill-[#FF4FA3] text-[#FF4FA3]"/> {players.length} giocatori · {playedCount} partite giocate · {totalGoals} gol segnati</p>
              {captain && (
                <div className="mt-4 mx-auto flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/10 border border-white/25 text-left">
                  <PlayerAvatar player={captain} size={48}/>
                  <span>
                    <span className="block text-[11px] font-bold tracking-widest uppercase text-pink-200">Capitano</span>
                    <span className="block font-bold leading-tight">{captain.name} <span style={{color:"#FF6FB5"}}>#{captain.number}</span></span>
                    <span className="block text-xs" style={{color:"var(--muted)"}}>{captain.role}</span>
                  </span>
                  <CaptainBadge compact />
                </div>
              )}
              <p className="text-xs mt-3" style={{color:"var(--muted)"}}>Allenatore: <b className="text-white">{coachName}</b></p>
            </section>

            <section className="rounded-3xl overflow-hidden border" style={{borderColor:"#A855F7", background:"linear-gradient(135deg,#3B1160 0%,#7A1C4F 58%,#FF4FA3 140%)"}}>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold tracking-[.2em] uppercase text-pink-200 flex items-center gap-1"><Sparkles size={13}/> Prossima partita{nextMatch?.matchday? ` · Giornata ${nextMatch.matchday}`:""}</span>
                  <span className="text-xs px-2 py-1 rounded-full bg-white/10 shrink-0">{nextMatch ? fmtDate(nextMatch.date) : "—"}</span>
                </div>
                {nextMatch ? (
                  <div className="w-full text-left mt-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex items-center gap-3">
                        <span className="bg-white rounded-2xl p-1 shrink-0"><img src={stallonesUrl} alt={`Logo ${teamName}`} className="w-12 h-12 object-cover rounded-xl"/></span>
                        <div className="min-w-0">
                          <p className="font-cond font-bold leading-tight [overflow-wrap:anywhere]" style={{fontSize:"clamp(1.3rem,5vw,1.9rem)"}}>{nextMatch.homeAway==="Casa"? teamName : nextMatch.opponent}</p>
                          <p className="text-center font-cond font-extrabold text-2xl my-0.5" style={{color:"var(--accent)"}}>VS</p>
                          <p className="font-cond font-bold leading-tight [overflow-wrap:anywhere]" style={{fontSize:"clamp(1.3rem,5vw,1.9rem)"}}>{nextMatch.homeAway==="Casa"? nextMatch.opponent : teamName}</p>
                        </div>
                      </div>
                      <OppCrest name={nextMatch.opponent} size={56}/>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4 text-sm">
                      <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/10"><MapPin size={14}/>{nextMatch.place||"—"}</span>
                      <span className="px-2 py-1 rounded-full bg-[#FF4FA3] text-white text-xs font-bold">{nextMatch.homeAway}</span>
                      <span className="px-2 py-1 rounded-full bg-white text-[#7A1C4F] text-xs font-extrabold">PROSSIMA</span>
                    </div>
                  </div>
                ) : <p className="mt-4 text-sm" style={{color:"var(--muted)"}}>Nessuna partita in calendario.</p>}
              </div>
            </section>

            <section className="rounded-3xl border p-5" style={{borderColor:"var(--line)", background:"var(--surface-2)"}}>
              <h2 className="font-cond font-bold text-xl flex items-center gap-2"><Trophy size={18} style={{color:"var(--accent)"}}/> Riepilogo stagione</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-center">
                <div className="rounded-2xl p-3 border" style={{borderColor:"var(--line)", background:"var(--surface)"}}><p className="font-cond font-bold text-3xl" style={{color:"var(--accent)"}}>{playedCount}</p><p className="text-xs mt-1" style={{color:"var(--muted)"}}>GIOCATE</p></div>
                <div className="rounded-2xl p-3 border" style={{borderColor:"var(--line)", background:"var(--surface)"}}><p className="font-cond font-bold text-3xl">{wins}V · {draws}P · {losses}S</p><p className="text-xs mt-1" style={{color:"var(--muted)"}}>VITTORIE / PAREGGI / SCONFITTE</p></div>
                <div className="rounded-2xl p-3 border" style={{borderColor:"var(--line)", background:"var(--surface)"}}><p className="font-cond font-bold text-3xl" style={{color:"var(--accent)"}}>{displayGoalsFor}</p><p className="text-xs mt-1" style={{color:"var(--muted)"}}>GOL FATTI</p></div>
                <div className="rounded-2xl p-3 border" style={{borderColor:"var(--line)", background:"var(--surface)"}}><p className="font-cond font-bold text-3xl">{displayGoalsAgainst}</p><p className="text-xs mt-1" style={{color:"var(--muted)"}}>GOL SUBITI</p></div>
              </div>
              <p className="text-xs mt-3" style={{color:"var(--muted)"}}>Differenza reti {displayGoalsFor-displayGoalsAgainst>0? `+${displayGoalsFor-displayGoalsAgainst}`: displayGoalsFor-displayGoalsAgainst} · {sortedMatches.length} giornate totali in calendario</p>
            </section>

            <section className="grid grid-cols-3 gap-3">
              {[{l:"Giocatori",v:players.length},{l:"Gol totali rosa",v:totalGoals},{l:"Partite giocate",v:playedCount}].map(x=>(
                <div key={x.l} className="rounded-2xl border p-4 text-center" style={{borderColor:"var(--line)", background:"var(--surface-2)"}}><p className="font-cond font-bold text-3xl" style={{color:"var(--accent)"}}>{x.v}</p><p className="text-xs mt-1" style={{color:"var(--muted)"}}>{x.l}</p></div>
              ))}
            </section>

            <section>
              <div className="flex items-center justify-between mb-3"><h2 className="font-cond font-bold text-xl flex items-center gap-2"><Trophy size={18} style={{color:"var(--accent)"}}/> Classifica marcatori</h2><button onClick={()=>setTab("stats")} className="text-sm font-semibold text-pink-300">Tutte le stats →</button></div>
              <div className="space-y-2">
                {topGoals.map((p,i)=>(
                  <div key={p.id} className="w-full flex items-center gap-3 p-3 rounded-2xl border text-left" style={{borderColor:"var(--line)", background:"var(--surface-2)"}}>
                    <span className="font-cond font-bold text-lg w-6 text-center" style={{color: i===0? "var(--accent)":"var(--muted)"}}>{i+1}</span>
                    <PlayerAvatar player={p} size={44}/>
                    <span className="flex-1 min-w-0"><span className="flex items-center gap-2 flex-nowrap"><span title={p.name} className="font-semibold whitespace-nowrap overflow-hidden text-ellipsis" style={{whiteSpace:"nowrap"}}>{p.name}</span>{p.isCaptain && <CaptainBadge compact/>}</span><span className="block text-xs whitespace-nowrap overflow-hidden text-ellipsis" style={{color:"var(--muted)", whiteSpace:"nowrap"}}>#{p.number} · {p.role} · maglia {jerseyOf(p)}</span></span>
                    <span className="font-cond font-bold text-2xl" style={{color:"var(--accent)"}}>{p.goals}</span>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h2 className="font-cond font-bold text-xl mb-3 flex items-center gap-2"><Target size={18} style={{color:"var(--lilac)"}}/> Top assist</h2>
              <div className="flex flex-wrap gap-2">{topAssists.map(p=>(<span key={p.id} className="px-3 py-2 rounded-full border text-sm font-semibold flex items-center gap-2" style={{borderColor:"var(--line)", background:"var(--surface-2)"}}><PlayerAvatar player={p} size={28}/>{p.name.split(" ")[0]} {p.isCaptain? "©":""} · <b style={{color:"var(--accent)"}}>{p.assists} assist</b></span>))}</div>
            </section>
          </div>
        )}

        {tab==="rosa" && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-cond font-bold text-2xl flex items-center gap-2"><Users size={20} style={{color:"var(--accent)"}}/> Rosa ufficiale</h2>
              <span className="text-xs px-2 py-1 rounded-full border shrink-0" style={{borderColor:"var(--line)", color:"var(--muted)"}}>{players.length} giocatori · per numero</span>
              <button onClick={()=>{ setShowAdd(v=>!v); setAddMsg(""); if(!addKeyRef.current) addKeyRef.current="add-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8); }} className="shrink-0 px-3 py-2 rounded-full text-sm font-extrabold text-white" style={{background:"#FF4FA3", border:"2px solid rgba(255,255,255,.5)"}} aria-expanded={showAdd}>＋ Aggiungi giocatore</button>
            </div>
            {showAdd && (
              <div className="rounded-3xl border p-4 space-y-3" style={{borderColor:"#FF4FA3", background:"var(--surface-2)"}}>
                <label className="block text-sm font-bold">Nome<input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Nome e cognome" className="mt-1 w-full px-3 py-2.5 rounded-xl border bg-black/25 text-white" style={{borderColor:"var(--line)"}} /></label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-sm font-bold">Numero<input value={newNumber} onChange={e=>setNewNumber(e.target.value)} inputMode="numeric" placeholder="Es. 11" className="mt-1 w-full px-3 py-2.5 rounded-xl border bg-black/25 text-white" style={{borderColor:"var(--line)"}} /></label>
                  <label className="block text-sm font-bold">Ruolo<select value={newRole} onChange={e=>setNewRole(e.target.value as Role)} className="mt-1 w-full px-3 py-2.5 rounded-xl border bg-black/25 text-white" style={{borderColor:"var(--line)"}}>{ROLES.map(r=>(<option key={r} value={r}>{r}</option>))}</select></label>
                </div>
                <button onClick={handleAddPlayer} disabled={saving} className="w-full py-3 rounded-2xl font-extrabold text-white disabled:opacity-60" style={{background:"#FF4FA3"}}>{saving? "Salvataggio…" : "Salva giocatore"}</button>
                {addMsg && <p className="text-sm font-semibold" style={{color: addMsg.includes("aggiunto")? "#FF6FB5":"#FCA5A5"}}>{addMsg}</p>}
              </div>
            )}
            {!showAdd && addMsg && <p className="text-sm font-semibold" style={{color:"#FF6FB5"}}>{addMsg}</p>}
            {captain && (
              <div className="w-full rounded-3xl border p-4 text-left flex items-center gap-4" style={{borderColor:"#FF4FA3", background:"linear-gradient(135deg, rgba(255,79,163,.28), rgba(168,85,247,.22))", boxShadow:"0 0 0 2px rgba(255,79,163,.45), 0 14px 30px rgba(255,79,163,.25)"}}>
                <PlayerAvatar player={captain} size={72}/>
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-2 flex-wrap"><span className="font-cond font-bold text-2xl leading-none">#{captain.number} {captain.name}</span><CaptainBadge/></span>
                  <span className="block text-sm mt-1" style={{color:"var(--muted)"}}>{captain.role} · {captain.goals} gol · {captain.assists} assist · {captain.presenze} presenze</span>
                </span>
              </div>
            )}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {(["Tutti",...ROLES] as const).map(r=>(<button key={r} onClick={()=>setRoleFilter(r as any)} className="shrink-0 px-3 py-2 rounded-full text-sm font-semibold border" style={{borderColor: roleFilter===r? "#FF4FA3":"var(--line)", background: roleFilter===r? "rgba(255,79,163,.18)":"var(--surface-2)", color: roleFilter===r? "#FFD6EA":"var(--muted)"}}>{r}</button>))}
            </div>
            <p className="text-sm" style={{color:"var(--muted)"}}>{filteredPlayers.length} giocatori · ordinati per numero di maglia</p>
            <div className="grid grid-cols-2 gap-3">
              {filteredPlayers.map(p=>(
                <div key={p.id} className="rounded-3xl border p-4 text-left" style={{borderColor: p.isCaptain? "#FF4FA3" : "var(--line)", background: p.isCaptain? "linear-gradient(160deg, rgba(255,79,163,.22), #2A0A3B)" : "linear-gradient(160deg,var(--surface-2),#2A0A3B)", boxShadow: p.isCaptain? "0 0 0 2px rgba(255,79,163,.55), 0 14px 30px rgba(255,79,163,.22)" : "none"}}>
                  <div className="flex items-start justify-between gap-2">
                    <PlayerAvatar player={p} size={64}/>
                    <span className="font-cond font-bold text-2xl px-2 py-1 rounded-xl border border-[#FF4FA3]/50 shrink-0" style={{color:"#FF6FB5", background:"#3B1160"}}>#{p.number}</span>
                  </div>
                  <p title={p.name} className="font-bold mt-3 leading-tight whitespace-nowrap overflow-hidden text-ellipsis" style={{whiteSpace:"nowrap"}}>{p.name}</p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold border ${ROLE_COLOR[p.role]}`}>{p.role}</span>
                    {p.isCaptain && <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-[#FF4FA3] text-white border border-white/60">© CAPITANO</span>}
                  </div>
                  <span className="inline-flex items-center gap-1.5 mt-2 text-[11px] font-semibold" style={{color:"var(--muted)"}}><span className="w-3 h-3 rounded-full border border-white/40 inline-block" style={{background:JERSEY_STYLE[jerseyOf(p)].bg}}/>{jerseyOf(p)}</span>
                  <div className="grid grid-cols-3 gap-1 mt-3 text-center">
                    <div><p className="font-cond font-bold text-xl" style={{color:"var(--accent)"}}>{p.goals}</p><p className="text-[10px]" style={{color:"var(--muted)"}}>GOL</p></div>
                    <div><p className="font-cond font-bold text-xl">{p.assists}</p><p className="text-[10px]" style={{color:"var(--muted)"}}>ASSIST</p></div>
                    <div><p className="font-cond font-bold text-xl">{p.presenze}</p><p className="text-[10px]" style={{color:"var(--muted)"}}>PRES.</p></div>
                  </div>
                </div>
              ))}
            </div>
            {filteredPlayers.length===0 && <p className="text-center py-10" style={{color:"var(--muted)"}}>Nessun giocatore in questo ruolo.</p>}

            <section className="rounded-3xl border p-5 mt-6" style={{borderColor:"#A855F7", background:"linear-gradient(135deg,#3B1160 0%,#4A1480 70%,#7A1C4F 130%)"}}>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="font-cond font-bold text-xl flex items-center gap-2"><Shield size={19} style={{color:"var(--accent)"}}/> Staff tecnico</h3>
              </div>
              <div className="flex items-center gap-4 p-4 rounded-2xl border bg-black/20" style={{borderColor:"rgba(255,255,255,.18)"}}>
                <span className="w-16 h-16 rounded-2xl flex items-center justify-center font-cond font-extrabold text-2xl shrink-0 border-2 border-white/70" style={{background:"linear-gradient(145deg,#FF4FA3,#A855F7)", boxShadow:"0 8px 20px rgba(255,79,163,.4)"}}>{initials(coachName)}</span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold tracking-[.2em] uppercase" style={{color:"#FF6FB5"}}>Allenatore</p>
                  <p className="font-cond font-bold text-2xl leading-tight [overflow-wrap:anywhere]">{coachName}</p>
                  <p className="text-sm" style={{color:"var(--muted)"}}>Guida tecnica dei {teamName}</p>
                </div>
              </div>
            </section>
          </div>
        )}

        {tab==="calendario" && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-cond font-bold text-2xl flex items-center gap-2"><CalendarDays size={20} style={{color:"var(--accent)"}}/> Calendario · 10 giornate</h2>
              <span className="text-xs px-2 py-1 rounded-full border shrink-0" style={{borderColor:"var(--line)", color:"var(--muted)"}}>{playedCount} giocate · {sortedMatches.length-playedCount} da giocare</span>
            </div>
            {sortedMatches.map(m=>{
              const teamScore = m.played ? (m.homeAway==="Casa"? m.homeScore : m.awayScore) : null;
              const oppScore = m.played ? (m.homeAway==="Casa"? m.awayScore : m.homeScore) : null;
              const result = m.played && teamScore!=null && oppScore!=null ? (teamScore>oppScore? "V" : teamScore===oppScore? "P":"S") : null;
              const isNext = nextMatch?.id === m.id;
              const homeName = m.homeAway==="Casa"? teamName : m.opponent;
              const awayName = m.homeAway==="Casa"? m.opponent : teamName;
              return (
                <div key={m.id} className="w-full rounded-3xl border p-3 text-left" style={{borderColor: isNext? "#FF4FA3":"var(--line)", background: isNext? "linear-gradient(135deg, rgba(255,79,163,.18), var(--surface-2))":"var(--surface-2)", boxShadow: isNext? "0 0 0 2px rgba(255,79,163,.5)":"none"}}>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="flex items-center gap-2 flex-wrap">
                      {m.matchday? <span className="text-[11px] font-extrabold px-2 py-1 rounded-full bg-[#FF4FA3] text-white">GIORNATA {m.matchday}</span> : null}
                      <span className="text-xs font-semibold" style={{color:"var(--muted)"}}>{fmtDate(m.date)}</span>
                    </span>
                    {result ? <span className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-sm ${result==="V"?"bg-[#FF4FA3] text-white":result==="P"?"bg-[#A855F7] text-white":"bg-rose-500 text-white"}`}>{result}</span> : <span className="text-[11px] px-2 py-1 rounded-full bg-white text-[#7A1C4F] border font-extrabold">PROSSIMA</span>}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-3">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="bg-white rounded-xl p-0.5 shrink-0"><img src={logoFor(homeName) || stallonesUrl} alt={`Logo ${homeName}`} width={44} height={44} className="w-11 h-11 object-cover rounded-lg"/></span>
                      <p title={calTeamName(homeName)} className="font-bold leading-none min-w-0 flex-shrink" style={{whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", fontSize:"13.5px", letterSpacing:"0.01em"}}>{calTeamName(homeName)}</p>
                    </div>
                    <div className="text-center shrink-0 px-1">
                      {m.played ? <p className="font-cond font-extrabold text-3xl sm:text-4xl leading-none" style={{color:"var(--accent)", whiteSpace:"nowrap"}}>{m.homeScore} - {m.awayScore}</p> : <p className="font-cond font-extrabold text-3xl leading-none" style={{color:"var(--accent)"}}>VS</p>}
                      <p className="text-[10px] font-bold mt-0.5" style={{color:"var(--muted)"}}>{m.homeAway}</p>
                    </div>
                    <div className="flex items-center gap-2 min-w-0 flex-1 justify-end">
                      <p title={calTeamName(awayName)} className="font-bold leading-none min-w-0 flex-shrink text-right" style={{whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", fontSize:"13.5px", letterSpacing:"0.01em"}}>{calTeamName(awayName)}</p>
                      <span className="bg-white rounded-xl p-0.5 shrink-0"><img src={logoFor(awayName) || stallonesUrl} alt={`Logo ${awayName}`} width={44} height={44} className="w-11 h-11 object-cover rounded-lg"/></span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3 gap-2">
                    <p className="text-xs flex items-center gap-1 min-w-0" style={{color:"var(--muted)"}}><MapPin size={12}/><span className="truncate">{m.place||"Luogo da definire"}</span></p>
                    <p className="text-xs shrink-0" style={{color:"var(--muted)"}}>{teamScore!=null && oppScore!=null ? `Noi ${teamScore} · Loro ${oppScore}` : "Risultato da giocare"}</p>
                  </div>
                </div>
              );
            })}
            {matches.length===0 && <p className="text-center py-10" style={{color:"var(--muted)"}}>Nessuna partita in calendario.</p>}
          </div>
        )}

        {tab==="classifica" && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center gap-2"><ListOrdered size={20} style={{color:"var(--accent)"}}/><h2 className="font-cond font-bold text-2xl">Classifica campionato</h2></div>
            <div className="rounded-3xl border overflow-hidden" style={{borderColor:"var(--line)", background:"var(--surface-2)"}}>
              <div className="overflow-x-auto no-scrollbar">
                <div className="min-w-[640px]">
              <div className="grid grid-cols-[1.4rem_2.2rem_minmax(165px,1fr)_repeat(5,1.9rem)_5.2rem] items-stretch gap-x-1 px-2 py-0 text-[10px] font-bold text-center" style={{color:"var(--muted)", background:"var(--surface-3)"}}>
                <span className="flex items-center justify-center" style={{whiteSpace:"nowrap"}}>#</span><span></span><span className="flex items-center justify-start text-left" style={{whiteSpace:"nowrap"}}>Squadra</span><span className="flex items-center justify-center" style={{whiteSpace:"nowrap"}}>PG</span><span className="flex items-center justify-center" style={{whiteSpace:"nowrap"}}>V</span><span className="flex items-center justify-center" style={{whiteSpace:"nowrap"}}>P</span><span className="flex items-center justify-center" style={{whiteSpace:"nowrap"}}>S</span><span className="flex items-center justify-center" style={{whiteSpace:"nowrap"}}>DR</span><span className="sticky right-0 z-20 flex items-center justify-center font-cond font-extrabold text-[13px] tracking-[0.08em] text-white" style={{whiteSpace:"nowrap", background:"linear-gradient(135deg,#FF4FA3 0%,#DB2777 55%,#A855F7 100%)", boxShadow:"-10px 0 16px rgba(0,0,0,.45)", borderLeft:"2px solid #FF6FB5", padding:"10px 12px 10px 4px", marginRight:"-8px"}}>PUNTI</span>
              </div>
              {STANDINGS.map((t, i)=>{
                const mine = normTeam(t.name) === normTeam(TEAM_NAME) || normTeam(t.name) === "LOS STALLONES";
                return (
                  <div key={t.name} className="grid grid-cols-[1.4rem_2.2rem_minmax(165px,1fr)_repeat(5,1.9rem)_5.2rem] items-stretch gap-x-1 px-2 py-0 border-t text-center" style={{borderColor:"var(--line)", background: mine? "linear-gradient(90deg, rgba(255,79,163,.38), rgba(168,85,247,.25))" : i%2? "rgba(168,85,247,.08)":"transparent", outline: mine? "2px solid #FF4FA3":"none", outlineOffset:"-2px"}}>
                    <span className="flex items-center justify-center font-cond font-bold text-lg" style={{color: i===0? "var(--accent)":"var(--muted)", whiteSpace:"nowrap"}}>{i+1}</span>
                    <span className="flex items-center justify-center"><TeamLogo name={t.name} size={36} rounded="rounded-lg"/></span>
                    <span className="flex items-center justify-start text-left min-w-0 overflow-hidden py-2.5">
                      <span>
                      <span title={t.name} className="block font-bold leading-tight" style={{whiteSpace:"nowrap", overflow:"hidden", textOverflow:"clip", fontSize:"13.5px", letterSpacing:"0.01em"}}>{t.name}</span>
                      {mine && <span className="inline-flex items-center gap-1 text-[10px] font-bold mt-0.5" style={{color:"var(--gold)", whiteSpace:"nowrap"}}><Heart size={10} className="fill-[#FF4FA3] text-[#FF4FA3]"/> Squadra del cuore</span>}
                      </span>
                    </span>
                    <span className="flex items-center justify-center font-semibold" style={{whiteSpace:"nowrap"}}>{t.pg}</span><span className="flex items-center justify-center" style={{whiteSpace:"nowrap"}}>{t.v}</span><span className="flex items-center justify-center" style={{whiteSpace:"nowrap"}}>{t.p}</span><span className="flex items-center justify-center" style={{whiteSpace:"nowrap"}}>{t.s}</span>
                    <span className="flex items-center justify-center" style={{color: t.dr>0? "#FF6FB5": t.dr<0? "#C084FC":"var(--muted)", whiteSpace:"nowrap"}}>{t.dr>0? `+${t.dr}`: t.dr}</span>
                    <span className="sticky right-0 z-10 flex items-center justify-center" style={{background: mine? "linear-gradient(135deg,#FF4FA3,#7A1C4F)" : "linear-gradient(180deg,#4A105E,#3B1160)", boxShadow:"-10px 0 16px rgba(0,0,0,.45)", borderLeft:"2px solid #FF4FA3", marginRight:"-8px", padding:"6px 12px 6px 4px"}}><span className="inline-flex items-center justify-center min-w-[48px] px-2 py-1.5 rounded-full bg-[#FF4FA3] text-white font-cond font-extrabold border-2 border-white/70" style={{fontSize:"17px", lineHeight:1, whiteSpace:"nowrap", boxShadow:"0 6px 16px rgba(255,79,163,.55)"}}>{t.pts}</span></span>
                  </div>
                );
              })}
                </div>
              </div>
            </div>
            <p className="text-xs" style={{color:"var(--muted)"}}>PG partite giocate · V vittorie · P pareggi · S sconfitte · DR differenza reti · <b style={{color:"#FF6FB5"}}>PUNTI</b> (colonna rosa, sempre visibile a destra). {teamName} evidenziata in rosa e viola.</p>
          </div>
        )}

        {tab==="stats" && (
          <div className="mt-4 space-y-6">
            <StatBlock title="Classifica marcatori" icon={<Trophy size={18} style={{color:"var(--gold)"}}/>} players={sortedByGoals(players)} field="goals" label="gol"/>
            <StatBlock title="Classifica assist" icon={<Target size={18} style={{color:"var(--pitch)"}}/>} players={[...players].sort((a,b)=>b.assists-a.assists)} field="assists" label="assist"/>
            <StatBlock title="Presenze" icon={<CircleDot size={18}/> } players={[...players].sort((a,b)=>b.presenze-a.presenze)} field="presenze" label="presenze"/>
          </div>
        )}

        <footer className="mt-10 rounded-3xl border p-5 text-center" style={{borderColor:"#FF4FA3", background:"linear-gradient(135deg, rgba(255,79,163,.14), rgba(168,85,247,.14))"}}>
          <p className="font-cond font-bold text-xl flex items-center justify-center gap-2 mb-3"><Heart size={17} className="fill-[#FF4FA3] text-[#FF4FA3]"/> {SITE_TITLE}</p>
          <SocialButtons compact />
          <p className="text-xs mt-3" style={{color:"var(--muted)"}}>{SITE_TITLE} · Instagram e TikTok ufficiali</p>
        </footer>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur" style={{background:"rgba(42,10,59,.97)", borderColor:"var(--line)", paddingBottom:"env(safe-area-inset-bottom)"}}>
        <div className="max-w-3xl mx-auto grid grid-cols-5" style={{minHeight:"82px"}}>
          {([{id:"home",l:"Home",I:Home},{id:"rosa",l:"Rosa",I:Users},{id:"calendario",l:"Calendario",I:CalendarDays},{id:"classifica",l:"Classifica",I:ListOrdered},{id:"stats",l:"Statistiche",I:BarChart3}] as const).map(({id,l,I})=>(
            <button key={id} onClick={()=>setTab(id)} className="py-2 flex flex-col items-center justify-center gap-1 font-extrabold px-0.5 min-h-[82px] leading-none" style={{color: tab===id? "#FF4FA3":"#E9D5FF", fontSize:"clamp(11px,3.4vw,14px)"}} aria-current={tab===id? "page": undefined}>
              <span className="flex items-center justify-center rounded-full shrink-0" style={{width:52, height:52, background: tab===id? "#FF4FA3":"rgba(255,255,255,.08)", border: tab===id? "2px solid #FFFFFF":"2px solid rgba(255,255,255,.18)", boxShadow: tab===id? "0 8px 22px rgba(255,79,163,.6)":"none", color: tab===id? "#FFFFFF":"#E9D5FF"}}><I size={30} strokeWidth={2.4}/></span>
              <span style={{whiteSpace:"nowrap"}}>{l}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function StatBlock({title, icon, players, field, label}:{title:string; icon:React.ReactNode; players:Player[]; field:"goals"|"assists"|"presenze"; label:string}) {
  const max = Math.max(1, ...players.map(p=>p[field]));
  const isGoals = field==="goals";
  return <section><h2 className="font-cond font-bold text-xl mb-3 flex items-center gap-2">{icon} {title}</h2><div className="space-y-2.5">
    {players.slice(0,12).map((p,i)=>(
      <div key={p.id} className="rounded-2xl border p-3" style={{borderColor: isGoals && (i===3||i===4)? "#FF4FA3":"var(--line)", background:"var(--surface-2)"}}>
        <div className="flex items-center gap-3">
          <span className="font-cond font-bold w-6 text-center shrink-0" style={{color: i===0? "var(--accent)":"var(--muted)", fontSize:"1.25rem"}}>{i+1}</span>
          <PlayerAvatar player={p} size={40}/>
          <span className="flex-1 min-w-0"><span title={p.name} className="block font-semibold whitespace-nowrap overflow-hidden text-ellipsis" style={{whiteSpace:"nowrap"}}>{p.name} {p.isCaptain? "©":""}</span><span className="block text-xs" style={{color:"var(--muted)", whiteSpace:"nowrap"}}>#{p.number} · {p.role}</span></span>
          {isGoals ? (
            <span className="text-right shrink-0"><span className="font-cond font-bold text-xl" style={{color:"var(--accent)"}}>{p.goals} <span className="text-xs" style={{color:"var(--muted)"}}>gol</span></span><span className="block text-xs" style={{color:"var(--muted)"}}>{p.assists} assist · {p.presenze} pres.</span></span>
          ) : (
            <span className="font-cond font-bold text-xl shrink-0" style={{color:"var(--accent)"}}>{p[field]} <span className="text-xs" style={{color:"var(--muted)"}}>{label}</span></span>
          )}
        </div>
        <div className="mt-2 h-2 rounded-full overflow-hidden" style={{background:"var(--surface-3)"}}><div className="h-full rounded-full" style={{width:`${(p[field]/max)*100}%`, background:"linear-gradient(90deg,#A855F7,#FF4FA3)"}}/></div>
      </div>
    ))}
  </div></section>;
}
