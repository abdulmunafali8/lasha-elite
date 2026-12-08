import {createPortal} from "react-dom";
import {Match,Player} from "./types";
import LineupPitch,{PLine} from "./Pitch";
import Safe from "./Safe";
import "./featStyles";
/* Match details (read-only): score, officials, lineups, visual lineup on the pitch, and the match moves. */
type X={homeLines?:PLine[];awayLines?:PLine[];refs?:string[];place?:string|null;date?:string|null;moves?:{at:number;min:number|null;side:string;ic:string;text:string}[]};
const BACK="M19 12H5M12 5l-7 7 7 7";
const when=(d?:string|null)=>{if(!d)return"";const x=new Date(d);return isNaN(+x)?String(d):x.toLocaleString(undefined,{weekday:"short",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})};
export default function MatchView({m,players,sub,t,onClose}:{m:Match;players:Player[];sub?:string;t:Record<string,string>;onClose:()=>void}){
 const ha=t.lang==="English";const x=m as unknown as X;const st=m.status as string;const played=st==="done"||st==="live";
 const linesOf=(side:"home"|"away"):PLine[]=>{
  const id=side==="home"?m.homeId:m.awayId;const sq=players.find(p=>p.id===id)?.squad??[];const stored=(side==="home"?x.homeLines:x.awayLines)??[];
  const out:PLine[]=sq.map(s=>{const f=stored.find(l=>l.n===s.name);return{n:s.name,r:f?.r??s.role,st:!!f?.st,g:f?.g??0,y:f?.y??0,rd:!!f?.rd}});
  stored.forEach(l=>{if(!sq.some(s=>s.name===l.n))out.push(l)});return out};
 const H=linesOf("home"),A=linesOf("away");
 const logoOf=(side:"home"|"away")=>side==="home"?m.homeLogo:m.awayLogo;
 const crest=(side:"home"|"away")=>{const nm=side==="home"?m.homeName:m.awayName;const lg=logoOf(side);return<span className="tp-cr">{lg?<img src={lg} alt=""/>:nm.slice(0,2).toUpperCase()}</span>};
 const ic=(l:PLine)=>[l.g>0?`⚽${l.g>1?"×"+l.g:""}`:"",l.y>0?"🟨".repeat(l.y):"",l.rd?"🟥":""].filter(Boolean).join(" ");
 const col=(lines:PLine[],name:string)=>{const starters=lines.filter(l=>l.st);const rest=lines.filter(l=>!l.st);const main=starters.length?starters:lines;const subs=starters.length?rest:[];
  return<div><div className="mv-h" style={{marginTop:0}}>{name}</div>{main.length===0?<p className="muted">{ha?"Babu 'yan wasa":"No players"}</p>:main.map(l=><div className="mv-pl" key={l.n}><span>{l.n}</span><span className="ic">{ic(l)}</span></div>)}
   {subs.length>0&&<><div className="mv-h">{ha?"Masu maye gurbi":"Substitutes"}</div>{subs.map(l=><div className="mv-pl" key={l.n}><span>{l.n}</span><span className="ic">{ic(l)}</span></div>)}</>}</div>};
 const moves=[...(x.moves??[])].sort((a,b)=>(a.min??999)-(b.min??999)||a.at-b.at);
 const stLbl=st==="done"?(ha?"An gama":"Finished"):st==="live"?"LIVE":(ha?"Ba a fara ba":"Not started");
 const meta=[m.place??x.place??"",when(x.date)].filter(Boolean).join(" · ");
 return createPortal(<div className="tp" role="dialog" aria-modal="true" aria-label={`${m.homeName} x ${m.awayName}`}>
  <div className="tp-top"><button type="button" aria-label="Back" onClick={onClose}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={BACK}/></svg></button>
   <div style={{minWidth:0}}><b style={{display:"block"}}>{m.homeName} x {m.awayName}</b>{sub&&<small style={{opacity:.75}}>{sub}</small>}</div></div>
  <div className="tp-in">
   <div className="mv-h" style={{textAlign:"center",marginTop:4}}>{stLbl}</div>
   <div className="mv-sc"><div className="tm">{crest("home")}<span>{m.homeName}</span></div><b className="big">{played?`${m.homeScore??0} : ${m.awayScore??0}`:"vs"}</b><div className="tm">{crest("away")}<span>{m.awayName}</span></div></div>
   {meta&&<p className="mv-meta">{meta}</p>}
   {(x.refs??[]).length>0&&<><div className="mv-h">{ha?"Alƙalai":"Officials"}</div>{(x.refs??[]).map((r,i)=><div className="mv-off" key={i}>{r}</div>)}</>}
   <div className="mv-h">{ha?"Jerin 'yan wasa":"Lineup"}</div>
   <div className="mv-cols">{col(H,m.homeName)}{col(A,m.awayName)}</div>
   <div className="mv-h">{ha?"Tsarin 'yan wasa a fili":"Visual lineup"}</div>
   <Safe><LineupPitch ha={ha} sides={[{name:m.homeName,logo:m.homeLogo,lines:H},{name:m.awayName,logo:m.awayLogo,lines:A}]}/></Safe>
   {moves.length>0&&<><div className="mv-h">{t.movesT}</div>{moves.map(q=><div className="mv-mv" key={q.at}><span className="mn">{q.min!=null?q.min+"'":"–"}</span><span>{q.ic}</span><span>{q.text} <small className="muted">({q.side==="home"?m.homeName:m.awayName})</small></span></div>)}</>}
  </div></div>,document.body)}
