import {useEffect,useState,FormEvent} from "react";
import {onAuthStateChanged,User} from "firebase/auth";
import {addDoc,collection,doc,getDoc,onSnapshot,serverTimestamp} from "firebase/firestore";
import {auth,db} from "./firebase";
import {useLang} from "./i18n";
import ImagePick from "./ImagePick";

/* Public page: a team registers itself for a championship. The organizer approves or rejects it in Settings. */

const X:Record<"ha"|"en",Record<string,string>>={
ha:{title:"Rajistar ƙungiya",sub:"Cika bayanan ƙungiyarka. Mai gasa zai duba ya amince ko ya ƙi.",name:"Sunan ƙungiya",contact:"Sunan wakilin ƙungiya",phone:"Lambar waya (WhatsApp)",note:"Saƙo (ba dole ba)",logo:"Tambari (ba dole ba)",send:"Aika buƙata",sending:"Ana aikawa",
eName:"Sunan ƙungiya ya yi gajeru (aƙalla haruffa 2).",eContact:"Shigar da sunan wakilin ƙungiya.",ePhone:"Shigar da lambar waya mai inganci.",eImg:"Zaɓi hoto (JPG ko PNG) wanda bai wuce 2 MB ba.",eClosed:"An rufe rajista, ko mai gasa bai karɓa ba.",err:"Wani abu ya faru, sake gwadawa",
closed:"An rufe rajista",closedSub:"Mai gasa ya rufe karɓar sababbin ƙungiyoyi a yanzu.",nf:"Ba a sami gasar ba",sent:"An aika buƙatarka",sentSub:"Mai gasa zai duba ya amince ko ya ƙi. Ka sake buɗe wannan link ɗin don ganin sakamako.",
pending:"Ana jiran amincewa",approved:"An amince da ƙungiyarka",rejected:"An ƙi buƙatarka",another:"Yi rajistar wata ƙungiya",view:"Duba gasar",back:"Koma baya",fr:"Rajistar ƙungiya"},
en:{title:"Team registration",sub:"Fill in your team details. The organizer will review and approve or reject.",name:"Team name",contact:"Team representative",phone:"Phone (WhatsApp)",note:"Note (optional)",logo:"Logo (optional)",send:"Send request",sending:"Sending",
eName:"Team name is too short (at least 2 characters).",eContact:"Enter the representative’s name.",ePhone:"Enter a valid phone number.",eImg:"Pick an image (JPG or PNG) under 2 MB.",eClosed:"Registration is closed, or the organizer is not accepting teams.",err:"Something went wrong, try again",
closed:"Registration is closed",closedSub:"The organizer is not accepting new teams right now.",nf:"Championship not found",sent:"Request sent",sentSub:"The organizer will review it. Open this link again to see the result.",
pending:"Waiting for approval",approved:"Your team was approved",rejected:"Your request was rejected",another:"Register another team",view:"View championship",back:"Back",fr:"Team registration"}};

type Comp={name?:string;coverUrl?:string;logoUrl?:string;regOpen?:boolean};
type Mine={id:string;name:string;status:"pending"|"approved"|"rejected"};
/* keep the logo tiny: it is stored inside the registration document */
async function toDataUrl(f:File,max=256){const u=URL.createObjectURL(f);try{
const i=await new Promise<HTMLImageElement>((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=u});
const k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(i.naturalWidth*k));c.height=Math.max(1,Math.round(i.naturalHeight*k));
const g=c.getContext("2d")!;g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);
let q=.85,d=c.toDataURL("image/jpeg",q);while(d.length>120000&&q>.4){q-=.15;d=c.toDataURL("image/jpeg",q)}return d}finally{URL.revokeObjectURL(u)}}

const CSS=`
.jn{--navy:#10224d;--royal:#2a4a8f;--gold:#f2c14e;--bg:#f4f6fb;--card:#fff;--ink:#0d1a3a;--mu:#66728f;--ln:#dfe5f1;--bad:#d92d3a;--okc:#15803d;min-height:100vh;background:var(--bg);color:var(--ink);padding-bottom:calc(40px + env(safe-area-inset-bottom,0px));box-sizing:border-box}
html[data-theme="dark"] .jn{--bg:#0b1424;--card:#111d33;--ink:#e8edf8;--mu:#9aa6c0;--ln:#25324b;--bad:#ff6b73;--okc:#4ade80}
.jn *,.jn *::before,.jn *::after{box-sizing:border-box}
.jn-wrap{max-width:520px;margin:0 auto;padding:0 16px}
.jn-bar{display:flex;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top,0px)) 0 10px}
.jn .jn-bar h1{flex:1;margin:0;font-size:1.2rem;font-weight:800;color:var(--ink)}
.jn-ib{width:44px;height:44px;flex:none;border-radius:50%;border:1px solid var(--ln);background:var(--card);color:var(--ink);display:grid;place-items:center;cursor:pointer;padding:0;text-decoration:none}
.jn-lang{height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--ln);background:var(--card);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}
.jn button:focus-visible,.jn input:focus-visible,.jn textarea:focus-visible,.jn a:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.jn-hero{position:relative;overflow:hidden;margin-top:8px;border-radius:26px;padding:26px 20px 24px;text-align:center;color:#fff;background:linear-gradient(135deg,#10224d,#1d3a7a)}
.jn-hero::before{content:"";position:absolute;inset:0;background:var(--cv,none) center/cover;opacity:.3}
.jn-hero::after{content:"";position:absolute;left:0;right:0;bottom:0;height:6px;background:var(--gold)}
.jn-hero>*{position:relative}
.jn-logo{width:84px;height:84px;margin:0 auto 12px;border-radius:50%;background:#fff;color:var(--navy);display:grid;place-items:center;overflow:hidden;font-weight:900;font-size:1.8rem;box-shadow:0 0 0 4px var(--gold)}
.jn-logo img{width:100%;height:100%;object-fit:cover}
.jn .jn-hero h2{margin:0;font-size:1.5rem;line-height:1.2;font-weight:800;color:#fff!important;overflow-wrap:anywhere}
.jn .jn-hero p{margin:6px 0 0;font-weight:700;color:var(--gold)!important}
.jn-card{margin-top:16px;padding:20px 18px;border-radius:26px;border:1px solid var(--ln);background:var(--card);box-shadow:0 14px 34px -22px rgba(16,34,77,.45)}
.jn-card .lead{margin:0 0 16px;color:var(--mu);font-size:.95rem;line-height:1.5}
.jn-f{position:relative;margin-top:14px}
.jn .jn-f input,.jn .jn-f textarea{width:100%;padding:24px 15px 8px;border-radius:14px;border:1.5px solid var(--ln);background:var(--card);color:var(--ink);font:inherit;font-size:1.02rem;outline:0;transition:border-color .15s,box-shadow .15s}
.jn .jn-f input{height:58px}
.jn .jn-f textarea{min-height:92px;resize:vertical}
.jn .jn-f input:focus,.jn .jn-f textarea:focus{border-color:var(--royal);box-shadow:0 0 0 4px rgba(42,74,143,.18)}
.jn-f label{position:absolute;left:16px;top:10px;font-size:.74rem;font-weight:700;color:var(--mu);pointer-events:none}
.jn-pick{display:flex;justify-content:center;margin:4px 0 6px}
.jn-pick .ipick{width:110px;flex:none}
.jn-msg{margin:16px 0 0;padding:12px 14px;border-radius:14px;font-size:.92rem;font-weight:600;line-height:1.4;background:rgba(217,45,58,.1);color:var(--bad)}
.jn-go{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:56px;margin-top:20px;border:0;border-radius:16px;background:linear-gradient(135deg,var(--navy),var(--royal));color:#fff;font:inherit;font-weight:800;font-size:1.05rem;cursor:pointer;box-shadow:0 12px 24px -12px rgba(16,34,77,.8)}
.jn-go:disabled{opacity:.7;cursor:default}
.jn-spin{width:18px;height:18px;border-radius:50%;border:2.5px solid rgba(255,255,255,.35);border-top-color:#fff;animation:jnr .7s linear infinite}
@keyframes jnr{to{transform:rotate(360deg)}}
.jn-state{text-align:center;padding:12px 4px}
.jn-state .ic{width:68px;height:68px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;font-size:2rem}
.jn-state h3{margin:0 0 6px;font-size:1.25rem;color:var(--ink)}
.jn-state p{margin:0 0 18px;color:var(--mu);line-height:1.5}
.jn-lnk{display:flex;align-items:center;justify-content:center;width:100%;height:52px;margin-top:10px;border-radius:16px;border:1.5px solid var(--ln);background:transparent;color:var(--ink);font:inherit;font-weight:800;text-decoration:none;cursor:pointer}
@media (prefers-reduced-motion:reduce){.jn *{animation:none!important;transition:none!important}}
`;

export default function Join({id}:{id:string}){
const {t,toggle,lang}=useLang();const L=X[lang==="en"?"en":"ha"];
const KEY="lasha_reg_"+id;
const [comp,setComp]=useState<Comp|null|undefined>(undefined);const [user,setUser]=useState<User|null>(null);
const [f,setF]=useState({name:"",contact:"",phone:"",note:""});const [logo,setLogo]=useState<File|null>(null);
const [busy,setBusy]=useState(false);const [err,setErr]=useState("");const [mine,setMine]=useState<Mine|null>(null);
useEffect(()=>onAuthStateChanged(auth,setUser),[]);
useEffect(()=>onSnapshot(doc(db,"competitions",id),s=>setComp(s.exists()?(s.data() as Comp):null),()=>setComp(null)),[id]);
useEffect(()=>{let ok=true;let rid="";try{rid=localStorage.getItem(KEY)||""}catch{/* private mode */}
if(!rid)return;getDoc(doc(db,"competitions",id,"registrations",rid)).then(s=>{if(ok&&s.exists()){const d=s.data() as {name:string;status:Mine["status"]};setMine({id:rid,name:d.name,status:d.status})}}).catch(()=>{});return()=>{ok=false}},[id]);
const set=(k:keyof typeof f,v:string)=>setF(p=>({...p,[k]:v}));
const back=()=>{location.hash="#/competition/"+id};
const submit=async(e:FormEvent)=>{e.preventDefault();setErr("");
const name=f.name.trim(),contact=f.contact.trim(),phone=f.phone.trim(),note=f.note.trim();
if(name.length<2)return setErr(L.eName);if(contact.length<2)return setErr(L.eContact);if(!/^[+0-9][0-9 +-]{6,19}$/.test(phone))return setErr(L.ePhone);
setBusy(true);
try{const logoUrl=logo?await toDataUrl(logo):"";
const r=await addDoc(collection(db,"competitions",id,"registrations"),{name,contact,phone,status:"pending",uid:user?.uid??null,createdAt:serverTimestamp(),...(note?{note}:{}),...(logoUrl?{logoUrl}:{})});
try{localStorage.setItem(KEY,r.id)}catch{/* private mode */}
setMine({id:r.id,name,status:"pending"})}
catch(x){setErr((x as {code?:string})?.code==="permission-denied"?L.eClosed:L.err)}finally{setBusy(false)}};
const again=()=>{try{localStorage.removeItem(KEY)}catch{/* private mode */}setMine(null);setF({name:"",contact:"",phone:"",note:""});setLogo(null);setErr("")};
const ini=((comp?.name??"").match(/\p{L}|\p{N}/u)?.[0]??"?").toUpperCase();
const st=mine?{pending:["⏳",L.pending,"rgba(242,193,78,.2)"],approved:["✅",L.approved,"rgba(21,128,61,.14)"],rejected:["✖",L.rejected,"rgba(217,45,58,.12)"]}[mine.status]:null;
return(<div className="jn"><style>{CSS}</style><div className="jn-wrap">
<div className="jn-bar"><button type="button" className="jn-ib" onClick={back} aria-label={L.back}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M12 5l-7 7 7 7"/></svg></button><h1>{L.title}</h1><button type="button" className="jn-lang" onClick={toggle}>{t.lang}</button></div>
{comp===undefined&&<p style={{textAlign:"center",color:"var(--mu)",marginTop:40}}>…</p>}
{comp===null&&<section className="jn-card"><div className="jn-state"><div className="ic" style={{background:"rgba(217,45,58,.12)"}}>?</div><h3>{L.nf}</h3></div></section>}
{comp&&<>
<section className="jn-hero" style={comp.coverUrl?{["--cv" as string]:`url(${comp.coverUrl})`}:undefined}><div className="jn-logo">{comp.logoUrl?<img src={comp.logoUrl} alt=""/>:<span aria-hidden="true">{ini}</span>}</div><h2>{comp.name}</h2><p>{L.fr}</p></section>
{mine&&st?<section className="jn-card"><div className="jn-state"><div className="ic" style={{background:st[2]}}>{st[0]}</div><h3>{mine.status==="pending"?L.sent:st[1]}</h3><p><b>{mine.name}</b><br/>{mine.status==="pending"?L.sentSub:""}</p><button type="button" className="jn-lnk" onClick={again}>{L.another}</button><button type="button" className="jn-lnk" onClick={back}>{L.view}</button></div></section>
:comp.regOpen!==true?<section className="jn-card"><div className="jn-state"><div className="ic" style={{background:"rgba(120,130,160,.16)"}}>🔒</div><h3>{L.closed}</h3><p>{L.closedSub}</p><button type="button" className="jn-lnk" onClick={back}>{L.view}</button></div></section>
:<form className="jn-card" onSubmit={submit} noValidate><p className="lead">{L.sub}</p>
<div className="jn-pick"><ImagePick round label={L.logo} hint="" file={logo} onFile={setLogo} onErr={()=>setErr(L.eImg)} current={undefined}/></div>
<div className="jn-f"><input id="jn-name" value={f.name} maxLength={40} autoComplete="off" onChange={e=>set("name",e.target.value)} disabled={busy}/><label htmlFor="jn-name">{L.name}</label></div>
<div className="jn-f"><input id="jn-contact" value={f.contact} maxLength={60} autoComplete="name" onChange={e=>set("contact",e.target.value)} disabled={busy}/><label htmlFor="jn-contact">{L.contact}</label></div>
<div className="jn-f"><input id="jn-phone" type="tel" inputMode="tel" value={f.phone} maxLength={20} autoComplete="tel" onChange={e=>set("phone",e.target.value)} disabled={busy}/><label htmlFor="jn-phone">{L.phone}</label></div>
<div className="jn-f"><textarea id="jn-note" value={f.note} maxLength={200} onChange={e=>set("note",e.target.value)} disabled={busy}/><label htmlFor="jn-note">{L.note}</label></div>
{err&&<p className="jn-msg" role="alert">{err}</p>}
<button className="jn-go" disabled={busy}>{busy&&<i className="jn-spin" aria-hidden="true"/>}{busy?L.sending:L.send}</button></form>}
</>}
</div></div>)}
