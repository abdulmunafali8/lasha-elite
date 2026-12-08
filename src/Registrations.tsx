import {askConfirm,askPrompt} from "./dialog";
import {useEffect,useRef,useState} from "react";
import {collection,deleteDoc,doc,onSnapshot,orderBy,query,serverTimestamp,updateDoc,writeBatch} from "firebase/firestore";
import {db} from "./firebase";
import {useLang} from "./i18n";

/* Organizer panel (inside Settings): registration link, open/close switch, approve or reject team requests */

const X:Record<"ha"|"en",Record<string,string>>={
ha:{open:"Karɓar rajista a buɗe",openHint:"Duk wanda ya samu link ɗin zai iya aiko da buƙata.",closedHint:"An rufe. Ba za a karɓi sababbin buƙatu ba.",link:"Link ɗin rajista",copy:"Kwafa",copied:"An kwafa",share:"Raba",
pending:"Ana jira",none:"Babu buƙatar da ake jira.",approve:"Amince",reject:"Ƙi",history:"Tarihi",approved:"An amince",rejected:"An ƙi",del:"Goge",dup:"Akwai ƙungiya mai wannan suna riga. A amince ko da haka?",
ok:"An ƙara ƙungiyar a jerin Teams",err:"Wani abu ya faru, sake gwadawa",perm:"Ba ka da izinin ganin rajista.",delQ:"A goge wannan shigarwa?",wa:"WhatsApp",ago:"Aika"},
en:{open:"Accepting registrations",openHint:"Anyone with the link can send a request.",closedHint:"Closed. New requests will not be accepted.",link:"Registration link",copy:"Copy",copied:"Copied",share:"Share",
pending:"Pending",none:"No requests waiting.",approve:"Approve",reject:"Reject",history:"History",approved:"Approved",rejected:"Rejected",del:"Delete",dup:"A team with this name already exists. Approve anyway?",
ok:"Team added to the Teams list",err:"Something went wrong, try again",perm:"You do not have permission to see registrations.",delQ:"Delete this entry?",wa:"WhatsApp",ago:"Sent"}};

type Reg={id:string;name:string;contact:string;phone:string;note?:string;logoUrl?:string;status:"pending"|"approved"|"rejected";createdAt?:{toDate?:()=>Date}|null};
const wa=(p:string)=>{const d=p.replace(/\D/g,"");return d.startsWith("0")&&d.length===11?"234"+d.slice(1):d};
const when=(r:Reg,lang:string)=>{const d=r.createdAt?.toDate?.();return d?d.toLocaleDateString(lang==="en"?"en-GB":"ha-NG",{day:"numeric",month:"short"}):""};
const CSS=`
.rg{--navy:#10224d;--royal:#2a4a8f;--gold:#f2c14e;--rbg:var(--card,#fff);--rink:var(--ink,#0d1a3a);--rmu:var(--mu,#66728f);--rln:var(--line,#dfe5f1);--bad:#d92d3a;--okc:#15803d;margin:6px 0 16px;color:var(--rink)}
.rg *{box-sizing:border-box}
.rg-box{padding:16px;border-radius:20px;border:1px solid var(--rln);background:var(--rbg)}
.rg-sw{display:flex;align-items:center;justify-content:space-between;gap:12px;font-weight:800;cursor:pointer}
.rg-sw input{appearance:none;-webkit-appearance:none;width:52px;height:30px;border-radius:999px;background:rgba(120,130,160,.45);position:relative;cursor:pointer;flex:none;transition:background .2s;margin:0}
.rg-sw input::after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 1px 4px rgba(0,0,0,.3)}
.rg-sw input:checked{background:var(--okc)}.rg-sw input:checked::after{transform:translateX(22px)}
.rg-hint{margin:6px 0 0;font-size:.88rem;color:var(--rmu)}
.rg-link{margin:14px 0 10px;padding:12px 14px;border-radius:14px;background:rgba(42,74,143,.1);font-size:.86rem;word-break:break-all;color:var(--rink)}
.rg-acts{display:flex;gap:10px}
.rg button{font:inherit;cursor:pointer}
.rg-acts button{flex:1;height:46px;border-radius:14px;border:1.5px solid var(--rln);background:transparent;color:var(--rink);font-weight:800}
.rg-acts button.pri{border:0;background:linear-gradient(135deg,var(--navy),var(--royal));color:#fff}
.rg h4{margin:22px 2px 10px;font-size:1rem;font-weight:800;color:var(--rink)}
.rg-empty{margin:0 2px;color:var(--rmu);font-size:.92rem}
.rg-item{display:flex;flex-direction:column;gap:12px;margin-bottom:12px;padding:14px;border-radius:18px;border:1px solid var(--rln);background:var(--rbg)}
.rg-top{display:flex;gap:12px;align-items:center}
.rg-av{width:52px;height:52px;flex:none;border-radius:50%;background:rgba(42,74,143,.14);color:var(--royal);display:grid;place-items:center;font-weight:900;overflow:hidden}
.rg-av img{width:100%;height:100%;object-fit:cover}
.rg-nm{min-width:0}.rg-nm b{display:block;font-size:1.05rem;overflow-wrap:anywhere}.rg-nm small{display:block;margin-top:2px;color:var(--rmu)}
.rg-meta{display:flex;flex-wrap:wrap;gap:8px;font-size:.88rem}
.rg-meta a{padding:6px 12px;border-radius:999px;background:rgba(42,74,143,.1);color:var(--rink);text-decoration:none;font-weight:700}
.rg-meta a.w{background:rgba(21,128,61,.14);color:var(--okc)}
.rg-note{margin:0;font-size:.9rem;color:var(--rmu);font-style:italic;overflow-wrap:anywhere}
.rg-do{display:flex;gap:10px}
.rg-do button{flex:1;height:46px;border-radius:14px;border:0;font-weight:800;color:#fff}
.rg-do .ok{background:var(--okc)}.rg-do .no{background:transparent;border:1.5px solid var(--bad);color:var(--bad)}
.rg-do button:disabled{opacity:.5;cursor:default}
.rg-chip{padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:800}
.rg-chip.a{background:rgba(21,128,61,.14);color:var(--okc)}.rg-chip.r{background:rgba(217,45,58,.12);color:var(--bad)}
.rg-h{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid var(--rln)}
.rg-h .rg-nm{flex:1}.rg-h button{border:0;background:none;color:var(--rmu);padding:8px;font-size:1.1rem}
.rg summary{cursor:pointer;font-weight:800;padding:8px 2px;margin-top:14px}
.rg-toast{position:fixed;left:50%;bottom:calc(26px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:100001;padding:12px 18px;border-radius:14px;background:#10224d;color:#fff;font-weight:700;box-shadow:0 12px 30px rgba(0,0,0,.35)}
.rg-toast.bad{background:#b3261e}
`;

export default function Registrations({cid,names}:{cid:string;names:string[]}){
const {lang}=useLang();const L=X[lang==="en"?"en":"ha"];
const [open,setOpen]=useState(false);const [regs,setRegs]=useState<Reg[]>([]);const [denied,setDenied]=useState(false);const [busy,setBusy]=useState("");const [toast,setToast]=useState<{m:string;bad:boolean}|null>(null);
const tm=useRef<number>(0);
useEffect(()=>onSnapshot(doc(db,"competitions",cid),s=>setOpen(!!(s.data() as {regOpen?:boolean}|undefined)?.regOpen)),[cid]);
useEffect(()=>onSnapshot(query(collection(db,"competitions",cid,"registrations"),orderBy("createdAt","desc")),s=>{setDenied(false);setRegs(s.docs.map(d=>({id:d.id,...(d.data() as Omit<Reg,"id">)})))},()=>setDenied(true)),[cid]);
useEffect(()=>()=>window.clearTimeout(tm.current),[]);
const flash=(m:string,bad=false)=>{setToast({m,bad});window.clearTimeout(tm.current);tm.current=window.setTimeout(()=>setToast(null),2800)};
const link=`${location.origin}${location.pathname}#/join/${cid}`;
const copy=async()=>{try{await navigator.clipboard.writeText(link);flash(L.copied)}catch{(await askPrompt(L.link,link))}};
const share=async()=>{if(navigator.share){try{await navigator.share({title:L.link,url:link})}catch{/* an soke */}}else copy()};
const toggle=async(v:boolean)=>{try{await updateDoc(doc(db,"competitions",cid),{regOpen:v})}catch{flash(L.err,true)}};
const approve=async(r:Reg)=>{if(names.some(n=>n.trim().toLowerCase()===r.name.trim().toLowerCase())&&!(await askConfirm(L.dup)))return;setBusy(r.id);
try{const pref=doc(collection(db,"competitions",cid,"players"));const b=writeBatch(db);
b.set(pref,{name:r.name.trim(),...(r.logoUrl?{logoUrl:r.logoUrl}:{}),createdAt:serverTimestamp()});
b.update(doc(db,"competitions",cid,"registrations",r.id),{status:"approved",playerId:pref.id});await b.commit();flash(L.ok)}
catch{flash(L.err,true)}finally{setBusy("")}};
const reject=async(r:Reg)=>{setBusy(r.id);try{await updateDoc(doc(db,"competitions",cid,"registrations",r.id),{status:"rejected"})}catch{flash(L.err,true)}finally{setBusy("")}};
const remove=async(r:Reg)=>{if(!(await askConfirm(L.delQ)))return;try{await deleteDoc(doc(db,"competitions",cid,"registrations",r.id))}catch{flash(L.err,true)}};
const pend=regs.filter(r=>r.status==="pending"),hist=regs.filter(r=>r.status!=="pending");
const av=(r:Reg)=><span className="rg-av">{r.logoUrl?<img src={r.logoUrl} alt=""/>:(r.name.match(/\p{L}|\p{N}/u)?.[0]??"?").toUpperCase()}</span>;
return(<div className="rg"><style>{CSS}</style>
<div className="rg-box"><label className="rg-sw"><span>{L.open}</span><input type="checkbox" role="switch" checked={open} onChange={e=>toggle(e.target.checked)}/></label>
<p className="rg-hint">{open?L.openHint:L.closedHint}</p>
<div className="rg-link" aria-label={L.link}>{link}</div>
<div className="rg-acts"><button type="button" onClick={copy}>{L.copy}</button><button type="button" className="pri" onClick={share}>{L.share}</button></div></div>
{denied?<p className="rg-empty" style={{marginTop:16}}>{L.perm}</p>:<>
<h4>{L.pending} ({pend.length})</h4>
{!pend.length&&<p className="rg-empty">{L.none}</p>}
{pend.map(r=><div className="rg-item" key={r.id}><div className="rg-top">{av(r)}<div className="rg-nm"><b>{r.name}</b><small>{r.contact}{when(r,lang)?` · ${L.ago} ${when(r,lang)}`:""}</small></div></div>
<div className="rg-meta"><a href={`tel:${r.phone.replace(/\s/g,"")}`}>{r.phone}</a><a className="w" href={`https://wa.me/${wa(r.phone)}`} target="_blank" rel="noreferrer">{L.wa}</a></div>
{r.note&&<p className="rg-note">“{r.note}”</p>}
<div className="rg-do"><button type="button" className="no" disabled={busy===r.id} onClick={()=>reject(r)}>{L.reject}</button><button type="button" className="ok" disabled={busy===r.id} onClick={()=>approve(r)}>{L.approve}</button></div></div>)}
{hist.length>0&&<details><summary>{L.history} ({hist.length})</summary>{hist.map(r=><div className="rg-h" key={r.id}>{av(r)}<div className="rg-nm"><b>{r.name}</b><small>{r.contact}</small></div><span className={"rg-chip "+(r.status==="approved"?"a":"r")}>{r.status==="approved"?L.approved:L.rejected}</span><button type="button" onClick={()=>remove(r)} aria-label={L.del}>✕</button></div>)}</details>}
</>}
{toast&&<div className={"rg-toast"+(toast.bad?" bad":"")} role="status">{toast.m}</div>}
</div>)}
