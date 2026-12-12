import {useEffect,useMemo,useRef,useState} from "react";
import {addDoc,collection,doc,limit,orderBy,query,serverTimestamp,setDoc} from "firebase/firestore";
import type {User} from "firebase/auth";
import {db} from "./firebase";import {useLive} from "./hooks";import {useLang} from "./i18n";import {useSupportUnread} from "./supportHooks";
import "./sheetStyles";
interface Msg{id:string;text:string;from:"user"|"admin";createdAt?:{toMillis():number}|null}
export const hm=(m?:{toMillis():number}|null)=>m?new Date(m.toMillis()).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"";
export const SendIc=()=><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M3 11.5L21 3l-8.5 18-2.5-7.5z"/></svg>;
export default function SupportChat({user,onClose}:{user:User|null;onClose:()=>void}){
const {t}=useLang();const uid=user?.uid;
const msgs=useLive<Msg>(useMemo(()=>uid?query(collection(db,"supportChats",uid,"messages"),orderBy("createdAt","asc"),limit(300)):null,[uid]));
const un=useSupportUnread(uid);
const [tx,setTx]=useState("");const [busy,setBusy]=useState(false);const [err,setErr]=useState("");const end=useRef<HTMLDivElement>(null);
useEffect(()=>{if(uid&&un)setDoc(doc(db,"supportChats",uid),{uid,userUnread:false},{merge:true}).catch(()=>{})},[uid,un]);
useEffect(()=>{end.current?.scrollIntoView({block:"end"})},[msgs.d.length]);
const send=async()=>{const x=tx.trim();if(!x||!user||busy)return;setBusy(true);setErr("");
try{await addDoc(collection(db,"supportChats",user.uid,"messages"),{text:x,from:"user",uid:user.uid,createdAt:serverTimestamp()});
await setDoc(doc(db,"supportChats",user.uid),{uid:user.uid,name:user.displayName||(user.email??"").split("@")[0]||"user",email:user.email??null,photo:user.photoURL??null,lastText:x.slice(0,120),lastAt:serverTimestamp(),adminUnread:true,userUnread:false},{merge:true});
setTx("")}catch(e){setErr(t.err+" ("+((e as {code?:string}).code??"")+")")}finally{setBusy(false)}};
return<div className="sp" role="dialog" aria-label={t.chatSupport}>
<header className="sp-h"><button type="button" className="sp-b" onClick={onClose} aria-label={t.home}>←</button><h2>{t.chatSupport}</h2></header>
{!user?<div className="sp-m"><p className="sp-note">{t.signin} <a href="#/signin" onClick={onClose}>→</a></p></div>:<>
<div className="sp-m"><div className="sp-bub them">{t.spWelcome}</div>
{msgs.d.map(m=><div key={m.id} className={"sp-bub "+(m.from==="user"?"me":"them")}>{m.text}<span className="sp-t">{hm(m.createdAt)}</span></div>)}
<div ref={end}/></div>
{err&&<p className="sp-err" role="alert">{err}</p>}
<form className="sp-c" onSubmit={e=>{e.preventDefault();send()}}><input className="sp-in" value={tx} onChange={e=>setTx(e.target.value)} placeholder={t.spPh} aria-label={t.spPh} maxLength={1000}/><button className="sp-send" disabled={busy||!tx.trim()} aria-label="Send"><SendIc/></button></form></>}
</div>}
