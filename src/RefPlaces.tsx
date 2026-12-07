import {FormEvent,useMemo,useState} from "react";
import {addDoc,collection,deleteDoc,doc,orderBy,query,serverTimestamp,updateDoc} from "firebase/firestore";
import {db} from "./firebase";import {useLive} from "./hooks";
import "./featStyles";
/* Settings editors: Referees (name + role) and Places / venues (name + address). They live in competitions/{id}/referees and /places. */
const ROLES:[string,string,string][]=[["referee","Alƙali","Referee"],["head","Babban alƙali","Head referee"],["assistant","Mataimakin alƙali","Assistant referee"],["fourth","Alƙali na huɗu","Fourth official"],["var","VAR","VAR"]];
export const roleLabel=(k:string|undefined,ha:boolean)=>{const r=ROLES.find(x=>x[0]===k);return r?(ha?r[1]:r[2]):""};
interface Ref{id:string;name:string;role?:string}
interface Plc{id:string;name:string;address?:string}
export function RefsEditor({cid,t}:{cid:string;t:Record<string,string>}){
 const ha=t.lang==="English";
 const list=useLive<Ref>(useMemo(()=>query(collection(db,"competitions",cid,"referees"),orderBy("name")),[cid])).d;
 const [n,setN]=useState("");const [r,setR]=useState("referee");const [err,setErr]=useState("");
 const add=async(e:FormEvent)=>{e.preventDefault();setErr("");const nm=n.trim();if(nm.length<2)return setErr(t.req);
  try{await addDoc(collection(db,"competitions",cid,"referees"),{name:nm,role:r,createdAt:serverTimestamp()});setN("")}catch{setErr(t.err)}};
 const rename=async(x:Ref)=>{const v=prompt(t.referees,x.name)?.trim();if(v&&v!==x.name)try{await updateDoc(doc(db,"competitions",cid,"referees",x.id),{name:v})}catch{setErr(t.err)}};
 const setRole=(x:Ref,v:string)=>updateDoc(doc(db,"competitions",cid,"referees",x.id),{role:v}).catch(()=>setErr(t.err));
 const del=async(x:Ref)=>{if(confirm(t.sure))try{await deleteDoc(doc(db,"competitions",cid,"referees",x.id))}catch{setErr(t.err)}};
 return<div className="form">
  <form className="rp-add" onSubmit={add} noValidate><div className="r"><input value={n} onChange={e=>setN(e.target.value)} placeholder={t.referees} aria-label={t.referees} maxLength={60}/><select value={r} onChange={e=>setR(e.target.value)} aria-label="role">{ROLES.map(x=><option key={x[0]} value={x[0]}>{ha?x[1]:x[2]}</option>)}</select></div>
   <button className="btn sm" type="submit">{t.qAdd}</button>{err&&<p className="toast" role="alert" onClick={()=>setErr("")}>{err}</p>}</form>
  {list.length===0&&<p className="muted">{t.noData}</p>}
  {list.map(x=><div className="rp-row" key={x.id}><div className="g"><b>{x.name}</b></div>
   <select value={x.role??"referee"} onChange={e=>setRole(x,e.target.value)} aria-label="role">{ROLES.map(o=><option key={o[0]} value={o[0]}>{ha?o[1]:o[2]}</option>)}</select>
   <button type="button" className="ib sm" onClick={()=>rename(x)} aria-label={t.rename}>✎</button><button type="button" className="ib sm" onClick={()=>del(x)} aria-label={t.del}>✕</button></div>)}
 </div>}
export function PlacesEditor({cid,t}:{cid:string;t:Record<string,string>}){
 const list=useLive<Plc>(useMemo(()=>query(collection(db,"competitions",cid,"places"),orderBy("name")),[cid])).d;
 const ha=t.lang==="English";
 const [n,setN]=useState("");const [a,setA]=useState("");const [err,setErr]=useState("");
 const add=async(e:FormEvent)=>{e.preventDefault();setErr("");const nm=n.trim();if(nm.length<2)return setErr(t.req);
  try{await addDoc(collection(db,"competitions",cid,"places"),{name:nm,address:a.trim(),createdAt:serverTimestamp()});setN("");setA("")}catch{setErr(t.err)}};
 const edit=async(x:Plc)=>{const v=prompt(t.places,x.name)?.trim();if(!v)return;const ad=prompt(ha?"Adireshi (zaɓi)":"Address (optional)",x.address??"");if(ad===null)return;
  try{await updateDoc(doc(db,"competitions",cid,"places",x.id),{name:v,address:ad.trim()})}catch{setErr(t.err)}};
 const del=async(x:Plc)=>{if(confirm(t.sure))try{await deleteDoc(doc(db,"competitions",cid,"places",x.id))}catch{setErr(t.err)}};
 return<div className="form">
  <form className="rp-add" onSubmit={add} noValidate><input value={n} onChange={e=>setN(e.target.value)} placeholder={t.places} aria-label={t.places} maxLength={80}/><input value={a} onChange={e=>setA(e.target.value)} placeholder={ha?"Adireshi (zaɓi)":"Address (optional)"} aria-label="address" maxLength={140}/>
   <button className="btn sm" type="submit">{t.qAdd}</button>{err&&<p className="toast" role="alert" onClick={()=>setErr("")}>{err}</p>}</form>
  {list.length===0&&<p className="muted">{t.noData}</p>}
  {list.map(x=><div className="rp-row" key={x.id}><div className="g"><b>{x.name}</b>{x.address&&<small>{x.address}</small>}</div>
   <button type="button" className="ib sm" onClick={()=>edit(x)} aria-label={t.rename}>✎</button><button type="button" className="ib sm" onClick={()=>del(x)} aria-label={t.del}>✕</button></div>)}
 </div>}

/* Suggestions for the match sheet: datalist + quick-add chips. It has its own hooks so the sheet itself stays untouched. */
export function RefPick({base,have,ha,onPick}:{base:string;have:string[];ha:boolean;onPick:(name:string,role?:string)=>void}){
 const list=useLive<Ref>(useMemo(()=>query(collection(db,base,"referees"),orderBy("name")),[base])).d;
 if(!list.length)return null;
 return<><datalist id="lp-refs">{list.map(r=><option key={r.id} value={r.name}/>)}</datalist>
  <div className="ms-chips">{list.filter(r=>!have.some(h=>h.startsWith(r.name))).map(r=><button type="button" key={r.id} className="btn sm ghost" onClick={()=>onPick(r.name,r.role)}>+ {r.name}{r.role?` · ${roleLabel(r.role,ha)}`:""}</button>)}</div></>}
