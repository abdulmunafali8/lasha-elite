import {useEffect,useMemo,useState,FormEvent,ReactNode} from "react";
import {createPortal} from "react-dom";
import {onAuthStateChanged,User} from "firebase/auth";
import {addDoc,collection,doc,getDoc,query,setDoc,updateDoc,where,serverTimestamp} from "firebase/firestore";
import {uniqueCode,defaultCountry,linkFor} from "./linkUtil";import {useBack} from "./useBack";import {askPrompt} from "./dialog";import {auth,db} from "./firebase";import {useLang} from "./i18n";import {useLive} from "./hooks";
interface Cp{id:string;name:string;logoUrl?:string;status?:string;sport?:string;kind?:string;parentId?:string;createdAt?:{toMillis():number};followers?:string[];shortCode?:string}
type Step=null|"type"|"sport"|"soccer"|"new"|"cname";type Fmt="rr"|"rrko"|"ko";
export const SPORTS:[string,string,string,string][]=[["efootball","eFootball","🎮","#0f1b4d"],["futsal","Futsal","⚽","#0f1b4d"],["soccer","Soccer","⚽","#0a7d22"],["handball","Handball","🤾","#0f2a7a"],["dodgeball","Dodgeball","🏐","#0f2a7a"],["basketball","Basketball","🏀","#f57c00"],["volleyball","Volleyball","🏐","#9e9e9e"],["beachvolley","Beach Volleyball","🏐","#0f2a7a"],["footvolley","Footvolley","🏖️","#2b8fd6"],["tabletennis","Table Tennis","🏓","#b39ddb"],["tennis","Tennis","🎾","#66bb6a"],["beachtennis","Beach Tennis","🏸","#a5d6d6"],["chess","Chess","♟️","#43b88c"],["bocce","Bocce","🎱","#0f1b4d"]];
export const SOCCER:[string,string][]=[["soccer","Soccer"],["soccer7","Soccer 7"]];
const sportName=(k?:string)=>SPORTS.find(s=>s[0]===k)?.[1]??SOCCER.find(s=>s[0]===k)?.[1]??"";
export const Ic=({d,s=24}:{d:string;s?:number})=><svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
export const TROPHY="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3";
export const BALL="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 8l3.2 2.3-1.2 3.7h-4l-1.2-3.7zM12 3v5M15.2 10.3L20 8.8M14 14l3 4M10 14l-3 4M8.8 10.3L4 8.8";
const PAD="M6 6h12a4 4 0 0 1 4 4v3a3 3 0 0 1-5.5 1.7L15 13H9l-1.5 1.7A3 3 0 0 1 2 13v-3a4 4 0 0 1 4-4zM7 10h4M9 8v4M15 10.5h.01M17 12.5h.01";
const STORE="M4 9l1.5-5h13L20 9M4 9v10h16V9M4 9h16M9 19v-5h6v5";
export const PLUS="M12 5v14M5 12h14";
export const Dlg=({icon,title,sub,onClose,children}:{icon:ReactNode;title:string;sub?:string;onClose:()=>void;children:ReactNode})=>createPortal(<div className="mt-wrap" onClick={onClose}><div className="mt-dg" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><div className="mt-dh"><span className="mt-ic">{icon}</span><button type="button" className="mt-x" aria-label="Close" onClick={onClose}>✕</button></div><h2>{title}</h2>{sub?<p className="mt-sub">{sub}</p>:null}{children}</div></div>,document.body);

const COPY="M9 9h11v11H9zM5 15H4V4h11v1";const CHEV="M9 5l7 7-7 7";
const CSS=`
html body .app.mtx{background:#001524 !important;color:#fff;min-height:100dvh;padding-bottom:110px}
.mtx>header.ch{position:sticky;top:0;z-index:20;background:#15275a;box-shadow:none;padding:calc(env(safe-area-inset-top,0px) + 14px) 10px 16px}
.mtx .chr h1{font-weight:400;font-size:1.4rem;margin-left:10px;color:#fff}
.mtx .mtq{display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#fff;color:#15275a;font-weight:900;font-size:.9rem}
.mtx .mtl{padding:12px 12px 0;display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
.mtx .mtc{display:flex;align-items:center;min-height:90px;border:1px solid #26385c;border-radius:14px;background:#101a33}
.mtx .mtc>a{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:11px 0 11px 11px;color:#fff}
.mtx .mtlg{width:68px;height:68px;flex:none;border-radius:12px;background:#18233f;color:#aeb9d6;display:grid;place-items:center;overflow:hidden}
.mtx .mtlg img{width:100%;height:100%;object-fit:cover;background:#fff}
.mtx .mtn{min-width:0;display:grid;gap:8px}
.mtx .mtn b{font-size:1.05rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mtx .mtn small{display:flex;align-items:center;gap:6px;color:#9aa6c0;font-size:.82rem;font-weight:600;text-transform:capitalize}
.mtx .mts{display:grid;justify-items:center;align-content:space-between;align-self:stretch;padding:10px 8px 6px}
.mtx .mts a,.mtx .mts button{display:grid;place-items:center;width:38px;height:34px;border:0;background:none;color:#dbe2f4;padding:0;cursor:pointer}
html body .app.mtx .mt-fab{right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 74px);width:54px;height:54px;border-radius:14px;background:#15275a;color:#fff}
html body .app.mtx .mt-nav{background:#101a33;border:0}
html body .app.mtx .mt-nav button{color:#9aa6c0}
html body .app.mtx .mt-nav button.on{color:#fff}
html body .app.mtx .mt-empty h2,html body .app.mtx .mt-orgc h2,html body .app.mtx .mt-cnt{color:#fff}
html body .app.mtx .mt-empty p,html body .app.mtx .mt-orgc .muted{color:#9aa6c0}
.mtx .mtok{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:30;background:#fff;color:#15275a;border-radius:20px;padding:8px 18px;font-weight:800}
`;

export default function MyTournaments(){
const {t,lang}=useLang();const [user,setUser]=useState<User|null|undefined>(undefined);const [ok,setOk]=useState<boolean|null>(null);
const [tab,setTab]=useState<"mine"|"org">("mine");const [step,setStep]=useState<Step>(null);const [sport,setSport]=useState("efootball");const [name,setName]=useState("");const [fmt,setFmt]=useState<Fmt>("rr");const [busy,setBusy]=useState(false);const [msg,setMsg]=useState("");const [help,setHelp]=useState(false);
const [menu,setMenu]=useState(false);const [ok2,setOk2]=useState("");
useBack(!!step,()=>setStep(null));useBack(help,()=>setHelp(false));useBack(menu,()=>setMenu(false));
useEffect(()=>onAuthStateChanged(auth,async u=>{setUser(u);if(u){try{const s=await getDoc(doc(db,"users",u.uid));setOk(["organizer","superadmin"].includes(s.data()?.role))}catch{setOk(false)}}}),[]);
const mine=useLive<Cp>(useMemo(()=>user?query(collection(db,"competitions"),where("ownerId","==",user.uid)):null,[user]));
const list=[...mine.d].filter(c=>!c.parentId).sort((a,b)=>(b.createdAt?.toMillis()??0)-(a.createdAt?.toMillis()??0));
const head=<header className="ch"><div className="chr"><a className="ib" href="#/" aria-label="Back">←</a><h1>{t.mtTitle}</h1><button type="button" className="ib" aria-label="Help" onClick={()=>setHelp(true)}><span className="mtq">?</span></button>
<div className="mwrap"><button type="button" className="ib" aria-label={t.menu} aria-expanded={menu} onClick={()=>setMenu(!menu)}><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg></button>
{menu&&<><div className="mscrim" onClick={()=>setMenu(false)}/><div className="pmenu">{user&&<a href={`#/organizer/${user.uid}`}>{t.mtOrg}</a>}<a href="#/">{t.home}</a></div></>}</div></div></header>;
if(user===undefined||(user&&ok===null))return<div className="app">{head}<p className="muted pad">{t.loading}</p></div>;
if(!user)return<div className="app">{head}<div className="pad"><p>{t.signin}</p><a className="btn" href="#/signin">{t.btnIn}</a></div></div>;
if(ok===false)return<div className="app">{head}<div className="pad"><p className="toast">{t.orgOnly}</p></div></div>;
const stLabel=(s?:string)=>({prep:t.prep,run:t.sRun,done:t.sDone} as Record<string,string>)[s??"prep"];
const create=async(e:FormEvent)=>{e.preventDefault();const n=name.trim();if(n.length<3)return setMsg(t.req+": "+t.mtName);setBusy(true);setMsg("");
try{const r=doc(collection(db,"competitions"));
await setDoc(r,{shortCode:await uniqueCode(),country:defaultCountry(),lang,name:n,subhead:"",description:"",startDate:null,endDate:null,mode:"person",location:"",isPrivate:false,status:"prep",ownerId:user.uid,organizerName:user.displayName??"",logoUrl:null,coverUrl:null,followers:[],createdAt:serverTimestamp()});
for(const i of fmt==="rrko"?[1,2]:[1])await addDoc(collection(db,"competitions",r.id,"stages"),{name:`${t.stage} ${i}`,order:i});
try{await updateDoc(r,{sport})}catch{/* ba muhimmi ba */}
location.hash=`#/competition/${r.id}`}catch{setMsg(t.err);setBusy(false)}};
const createCats=async(e:FormEvent)=>{e.preventDefault();const n=name.trim();if(n.length<3)return setMsg(t.req+": "+t.mtName);setBusy(true);setMsg("");
try{const r=doc(collection(db,"competitions"));
await setDoc(r,{shortCode:await uniqueCode(),country:defaultCountry(),lang,kind:"categories",name:n,subhead:"",description:"",startDate:null,endDate:null,mode:"person",location:"",isPrivate:false,status:"prep",ownerId:user.uid,organizerName:user.displayName??"",logoUrl:null,coverUrl:null,followers:[],createdAt:serverTimestamp()});
location.hash=`#/competition/${r.id}`}catch{setMsg(t.err);setBusy(false)}};
const copy=async(c:Cp)=>{const u=linkFor(c.id,c.shortCode);try{await navigator.clipboard.writeText(u);setOk2(t.exCopied);setTimeout(()=>setOk2(""),1600)}catch{await askPrompt(t.shareLink,u)}};
const startNew=(k:string)=>{setSport(k);setName("");setFmt("rr");setMsg("");setStep("new")};
const nm=(user.displayName||user.email||"").trim();
return(<div className="app mt-page mtx"><style>{CSS}</style>{head}{ok2&&<p className="mtok" role="status">{ok2}</p>}{msg&&step===null&&<p className="toast" role="alert" onClick={()=>setMsg("")}>{msg}</p>}
{tab==="mine"&&(mine.loading?<p className="muted pad">{t.loading}</p>:list.length===0?<div className="mt-empty"><span className="mt-big"><Ic d={TROPHY} s={44}/></span><h2>{t.mtEmpty}</h2><p>{t.mtEmptySub}</p></div>
:<div className="mtl">{list.map(c=>{const n=c.followers?.length??0;return<div key={c.id} className="mtc"><a href={`#/competition/${c.id}`}><span className="mtlg">{c.logoUrl?<img src={c.logoUrl} alt=""/>:<Ic d={TROPHY} s={26}/>}</span><span className="mtn"><b>{c.name}</b><small><Ic d={TROPHY} s={13}/>{n} {n===1?t.followerOne:t.followers}</small></span></a>
<span className="mts"><a href={`#/competition/${c.id}`} aria-label={t.open_}><Ic d={CHEV} s={20}/></a><button type="button" aria-label={t.shareLink} onClick={()=>copy(c)}><Ic d={COPY} s={20}/></button></span></div>})}</div>)}
{tab==="org"&&<div className="pad"><div className="mt-orgc"><span className="mt-lg big">{user.photoURL?<img src={user.photoURL} alt=""/>:<b>{(nm||"?").slice(0,2).toUpperCase()}</b>}</span><h2>{nm}</h2><p className="muted">{user.email}</p><p className="mt-cnt"><b>{list.length}</b> {t.mtTitle}</p></div></div>}
{tab==="mine"&&<button type="button" className="mt-fab" aria-label={t.createComp} onClick={()=>setStep("type")}><Ic d={PLUS} s={30}/></button>}
<nav className="mt-nav"><button type="button" className={tab==="mine"?"on":""} onClick={()=>setTab("mine")}><Ic d={TROPHY} s={26}/>{t.mtTitle}</button><button type="button" className={tab==="org"?"on":""} onClick={()=>setTab("org")}><Ic d={STORE} s={26}/>{t.mtOrg}</button></nav>
{help&&<Dlg icon="?" title={t.mtTitle} onClose={()=>setHelp(false)}><p className="mt-sub">{t.mtHelp}</p><button type="button" className="mt-cancel" onClick={()=>setHelp(false)}>{t.mtCancel}</button></Dlg>}
{step==="type"&&<Dlg icon={<Ic d={TROPHY} s={26}/>} title={t.mtType} sub={t.mtTypeSub} onClose={()=>setStep(null)}>
<button type="button" className="mt-opt" onClick={()=>setStep("sport")}><Ic d={TROPHY} s={26}/><b>{t.mtSingle}</b><small>{t.mtSingleD}</small></button>
<button type="button" className="mt-opt" onClick={()=>{setName("");setMsg("");setStep("cname")}}><Ic d={PAD} s={26}/><b>{t.mtCats}</b><small>{t.mtCatsD}</small></button>
<button type="button" className="mt-cancel" onClick={()=>setStep(null)}>{t.mtCancel}</button></Dlg>}
{step==="cname"&&<Dlg icon={<Ic d={PLUS} s={26}/>} title={t.mtNew} sub={t.mtNewSub} onClose={()=>setStep(null)}><form onSubmit={createCats} noValidate>
<label className="mt-lab" htmlFor="mtc">{t.mtName}</label><input id="mtc" className="mt-in" value={name} placeholder={t.ctitle} onChange={e=>setName(e.target.value)} autoFocus/>
{msg&&<p className="toast" role="alert">{msg}</p>}
<div className="mt-btns"><button type="button" className="mt-cancel" onClick={()=>setStep(null)}>{t.mtCancel}</button><button className="mt-go" disabled={busy}>{busy?t.saving:t.mtCreate}</button></div></form></Dlg>}
{(step==="sport"||step==="soccer")&&<Dlg icon={<Ic d={BALL} s={26}/>} title={t.mtMod} sub={t.mtModSub} onClose={()=>setStep(null)}>
{SPORTS.map(([k,n,e,c])=><button type="button" key={k} className="mt-li" onClick={()=>k==="soccer"?setStep("soccer"):startNew(k)}><span className="mt-sp" style={{background:c}}>{e}</span>{n}<i>›</i></button>)}</Dlg>}
{step==="soccer"&&<Dlg icon={<Ic d={BALL} s={26}/>} title={t.mtMod} sub={t.mtModSub} onClose={()=>setStep("sport")}>
{SOCCER.map(([k,n])=><button type="button" key={k} className="mt-li" onClick={()=>startNew(k)}><span className="mt-sp" style={{background:"#0a7d22"}}>⚽</span>{n}<i>›</i></button>)}</Dlg>}
{step==="new"&&<Dlg icon={<Ic d={PLUS} s={26}/>} title={t.mtNew} sub={t.mtNewSub} onClose={()=>setStep(null)}><form onSubmit={create} noValidate>
<label className="mt-lab" htmlFor="mtn">{t.mtName}</label><input id="mtn" className="mt-in" value={name} placeholder={t.ctitle} onChange={e=>setName(e.target.value)} autoFocus/>
<p className="mt-h3">{t.mtStages}</p>
{([["rr",t.mtRR],["rrko",t.mtRRKO],["ko",t.mtKO]] as [Fmt,string][]).map(([k,l])=><label key={k} className="mt-rad"><input type="radio" name="fmt" checked={fmt===k} onChange={()=>setFmt(k)}/>{l}</label>)}
<p className="mt-hint">{t.mtLater}</p>{msg&&<p className="toast" role="alert">{msg}</p>}
<div className="mt-btns"><button type="button" className="mt-cancel" onClick={()=>setStep(null)}>{t.mtCancel}</button><button className="mt-go" disabled={busy}>{busy?t.saving:t.mtCreate}</button></div></form></Dlg>}
</div>)}
