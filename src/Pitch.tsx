import {useState} from "react";
import "./featStyles";
/* Visual lineup: the starters of one team drawn on a pitch. Positions come from the player's role; if no roles are filled in, a 4-4-2 style layout is made automatically. */
export type PLine={n:string;r?:string;st:boolean;g:number;y:number;rd:boolean};
export interface PSide{name:string;logo?:string|null;lines:PLine[]}
const GK=0,DF=1,MF=2,FW=3;
function grp(r?:string):number{
 const s=(r||"").toLowerCase().trim();if(!s)return -1;
 if(/(^|\b)(gk|gkp|goal|keeper|golan|mai ?gadi)/.test(s))return GK;
 if(/wing-?back|^wb$|^rwb$|^lwb$/.test(s))return DF;
 if(/(mid|^cm$|^cdm$|^cam$|^dm$|^am$|^rm$|^lm$|tsakiya)/.test(s))return MF;
 if(/(fw|forward|strik|^st$|^cf$|^ss$|wing|^lw$|^rw$|gaba|kai hari)/.test(s))return FW;
 if(/(def|back|^cb$|^rb$|^lb$|baya|tsaro)/.test(s))return DF;
 return -1}
export function formation(lines:PLine[]):PLine[][]{
 const st=lines.filter(l=>l.st).slice(0,11);const g:PLine[][]=[[],[],[],[]];const unk:PLine[]=[];
 st.forEach(l=>{const k=grp(l.r);if(k<0)unk.push(l);else g[k].push(l)});
 if(unk.length&&unk.length===st.length){const gk=unk.shift() as PLine;g[GK].push(gk);const r=unk.length;const d=Math.round(r*.4),f=r?Math.max(1,Math.round(r*.2)):0;const m=Math.max(0,r-d-f);g[DF]=unk.slice(0,d);g[MF]=unk.slice(d,d+m);g[FW]=unk.slice(d+m)}
 else g[MF].push(...unk);
 return[g[FW],g[MF],g[DF],g[GK]].filter(a=>a.length)}
const short=(n:string)=>{const p=n.trim().split(/\s+/);const last=p[p.length-1]||n;return(last.length>9?last.slice(0,8)+".":last)};
const init=(n:string)=>n.trim().split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase()||"?";
export default function LineupPitch({sides,ha}:{sides:[PSide,PSide];ha:boolean}){
 const [i,setI]=useState(0);const s=sides[i];const rows=formation(s.lines);const away=i===1;
 const W=320,H=460,top=56,bot=410;
 return<div>
  <div className="pt-tabs">{sides.map((x,k)=><button key={k} type="button" className={"pt-tab"+(i===k?" on":"")} onClick={()=>setI(k)}>{x.logo?<img src={x.logo} alt=""/>:null}<span>{x.name}</span></button>)}</div>
  {rows.length===0?<p className="muted pt-note">{ha?"Ba a zaɓi 'yan wasan farawa (starter) ba tukuna.":"No starters selected yet."}</p>:
  <svg className="pt-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={s.name}>
   <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f9a4a"/><stop offset="1" stopColor="#157a37"/></linearGradient></defs>
   <rect width={W} height={H} fill="url(#pg)"/>
   {[0,1,2,3,4,5].map(k=><rect key={k} x="0" y={k*(H/6)} width={W} height={H/12} fill="#000" opacity=".06"/>)}
   <g fill="none" stroke="#fff" strokeWidth="2" opacity=".85"><rect x="14" y="14" width={W-28} height={H-28}/><line x1="14" y1={H/2} x2={W-14} y2={H/2}/><circle cx={W/2} cy={H/2} r="38"/>
    <rect x="86" y="14" width="148" height="62"/><rect x="122" y="14" width="76" height="26"/><rect x="86" y={H-76} width="148" height="62"/><rect x="122" y={H-40} width="76" height="26"/></g>
   {rows.map((row,ri)=>{const y=rows.length===1?(top+bot)/2:top+ri*((bot-top)/(rows.length-1));
    return row.map((p,pi)=>{const x=(W/(row.length+1))*(pi+1);
     return<g key={p.n+pi} transform={`translate(${x} ${y})`}>
      <circle r="18" fill={away?"#fff":"#10224d"} stroke={away?"#10224d":"#fff"} strokeWidth="2.5"/>
      <text y="5" textAnchor="middle" fontSize="12" fontWeight="800" fill={away?"#10224d":"#e8bd60"} fontFamily="Roboto,Arial,sans-serif">{init(p.n)}</text>
      <text y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff" stroke="#0b3d1d" strokeWidth="3" paintOrder="stroke" fontFamily="Roboto,Arial,sans-serif">{short(p.n)}</text>
      {p.g>0&&<g transform="translate(15 -15)"><circle r="8" fill="#fff"/><text y="3.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#10224d">{p.g>1?p.g:"⚽"}</text></g>}
      {p.y>0&&<rect x="-24" y="-24" width="9" height="12" rx="1.5" fill="#f5c518" stroke="#fff" strokeWidth="1"/>}
      {p.rd&&<rect x="-24" y="-10" width="9" height="12" rx="1.5" fill="#e5484d" stroke="#fff" strokeWidth="1"/>}
     </g>})})}
  </svg>}
 </div>}
