import {useEffect,useMemo,useState} from "react";
import {useLang} from "./i18n";
/* Club crest picker: league chips + search. Picking a club hands back a normal 256px PNG File. */
type Club={n:string;l:string;u:string};
const LG:[string,string][]=[["PL","Premier League"],["LL","La Liga"],["SA","Serie A"],["BL","Bundesliga"],["L1","Ligue 1"]];
const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const line="1px solid rgba(128,128,150,.35)";
export default function ClubPicker({onFile}:{onFile:(f:File)=>void}){
const {lang}=useLang();const ha=lang==="ha";
const [all,setAll]=useState<Club[]>([]);const [lg,setLg]=useState("");const [q,setQ]=useState("");
useEffect(()=>{void import("./teamLogos").then(m=>setAll(m.CLUBS))},[]);
const list=useMemo(()=>{const k=norm(q.trim());return all.filter(c=>(!lg||c.l===lg)&&(!k||norm(c.n).includes(k)))},[all,lg,q]);
const pick=(u:string)=>{const im=new Image();im.onload=()=>{const S=256,c=document.createElement("canvas");c.width=c.height=S;const x=c.getContext("2d")!;x.fillStyle="#fff";x.fillRect(0,0,S,S);x.imageSmoothingQuality="high";const k=Math.min(S*.8/im.width,S*.8/im.height);const w=im.width*k,h=im.height*k;x.drawImage(im,(S-w)/2,(S-h)/2,w,h);c.toBlob(b=>{if(b)onFile(new File([b],"club.png",{type:"image/png"}))},"image/png")};im.src=u};
const chips:[string,string][]=[["",ha?"Duka":"All"],...LG.filter(([k])=>!all.length||all.some(x=>x.l===k))];
return(<div style={{display:"grid",gap:10,margin:"4px 0 10px"}}>
<input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder={ha?"Nemo kulob…":"Search club…"} aria-label={ha?"Nemo kulob":"Search club"} autoCapitalize="off" autoCorrect="off" spellCheck={false} style={{height:42,borderRadius:14,border:line,padding:"0 14px",font:"inherit",background:"transparent",color:"inherit",minWidth:0}}/>
<div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{chips.map(([k,n])=>{const on=lg===k;const cnt=k?all.filter(c=>c.l===k).length:all.length;return<button key={k||"all"} type="button" onClick={()=>setLg(k)} style={{padding:"6px 12px",borderRadius:999,border:on?"1px solid transparent":line,background:on?"#10224d":"transparent",color:on?"#fff":"inherit",font:"inherit",fontWeight:700,fontSize:".85rem",cursor:"pointer"}}>{n}{all.length?` (${cnt})`:""}</button>})}</div>
{list.length===0?<p style={{margin:0,opacity:.7}}>{ha?"Ba a sami kulob ba":"No club found"}</p>:
<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(78px,1fr))",gap:8,maxHeight:"38vh",overflowY:"auto"}}>{list.map(c=><button key={c.n} type="button" onClick={()=>pick(c.u)} style={{background:"none",border:0,color:"inherit",display:"grid",justifyItems:"center",alignContent:"start",gap:4,padding:4,cursor:"pointer",font:"inherit"}}>
<img src={c.u} alt="" style={{width:62,height:62,borderRadius:"50%",background:"#fff",padding:8,boxSizing:"border-box",objectFit:"contain",border:"1px solid rgba(128,128,150,.25)"}}/>
<span style={{fontSize:".7rem",fontWeight:700,textAlign:"center",lineHeight:1.15}}>{c.n}</span></button>)}</div>}
</div>)}
