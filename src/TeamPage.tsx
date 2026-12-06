import {useMemo,useState} from "react";
import {createPortal} from "react-dom";
import {Match,Player} from "./types";
import {standings} from "./standings";
import "./featStyles";
/* Team page: team summary, players with their stats (taken from the digital match sheets), and the team's matches. */
type L={n:string;r?:string;st:boolean;g:number;y:number;rd:boolean};
type X=Match&{homeLines?:L[];awayLines?:L[];place?:string|null};
type A={n:string;r:string;g:number;mp:number;y:number;rd:number};
const init=(n:string)=>n.trim().split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase()||"?";
const when=(d?:string|null)=>{if(!d)return"";const x=new Date(d);return isNaN(+x)?String(d):x.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})};
const BACK="M19 12H5M12 5l-7 7 7 7";
export default function TeamPage({team,matches,groups,t,onClose,onMatch}:{team:Player;players?:Player[];matches:Match[];groups?:{id:string;name:string}[];t:Record<string,string>;onClose:()=>void;onMatch:(id:string)=>void}){
 const ha=t.lang==="English";const [tab,setTab]=useState<"p"|"m">("p");
 const mine=useMemo(()=>(matches as X[]).filter(m=>m.homeId===team.id||m.awayId===team.id),[matches,team.id]);
 const sum=useMemo(()=>standings([team],mine)[0],[team,mine]);
 const ath=useMemo(()=>{const map=new Map<string,A>();
  (team.squad??[]).forEach(s=>{if(s.name)map.set(s.name,{n:s.name,r:s.role??"",g:0,mp:0,y:0,rd:0})});
  for(const m of mine){if(m.status!=="done"&&(m.status as string)!=="live")continue;const ls=(m.homeId===team.id?m.homeLines:m.awayLines)??[];
   for(const l of ls){let a=map.get(l.n);if(!a){a={n:l.n,r:l.r??"",g:0,mp:0,y:0,rd:0};map.set(l.n,a)}
    if(l.st||l.g>0||l.y>0||l.rd)a.mp++;a.g+=l.g||0;a.y+=l.y||0;if(l.rd)a.rd++}}
  return[...map.values()].sort((a,b)=>b.g-a.g||b.mp-a.mp||a.n.localeCompare(b.n))},[team,mine]);
 const grp=groups?.find(g=>g.id===team.groupId)?.name;
 const ordered=[...mine].sort((a,b)=>String(a.date??"").localeCompare(String(b.date??"")));
 const cr=team.logoUrl?<img src={team.logoUrl} alt=""/>:<>{team.name.slice(0,2).toUpperCase()}</>;
 const box=(v:number|string,l:string)=><div key={l}><b>{v}</b><span>{l}</span></div>;
 return createPortal(<div className="tp" role="dialog" aria-modal="true" aria-label={team.name}>
  <div className="tp-top"><button type="button" aria-label="Back" onClick={onClose}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={BACK}/></svg></button><b>{team.name}</b></div>
  <div className="tp-in">
   <div className="tp-head"><span className="tp-cr">{cr}</span><div><h2>{team.name}</h2>{grp&&<p className="muted" style={{margin:0}}>{grp}</p>}</div></div>
   <div className="tp-sum">{box(sum?.pts??0,"PTS")}{box(sum?.mp??0,"MP")}{box(sum?.w??0,"W")}{box(sum?.d??0,"D")}{box(sum?.l??0,"L")}{box(sum?.gf??0,"GF")}{box(sum?.ga??0,"GA")}</div>
   <div className="tp-tabs"><button type="button" className={tab==="p"?"on":""} onClick={()=>setTab("p")}>{ha?"'Yan wasa":"Players"}</button><button type="button" className={tab==="m"?"on":""} onClick={()=>setTab("m")}>{ha?"Wasanni":"Matches"}</button></div>
   {tab==="p"&&(ath.length===0?<p className="muted">{ha?"Babu 'yan wasa tukuna. Ƙara su a sashen Teams.":"No players yet. Add them in the Teams section."}</p>:<>
    <div className="tp-th"><span>{ha?"Ɗan wasa":"Player"}</span><span>⚽</span><span>MP</span><span>🟨</span><span>🟥</span></div>
    {ath.map(a=><div className="tp-ar" key={a.n}><div className="nm"><span className="tp-av">{init(a.n)}</span><div><b>{a.n}</b>{a.r&&<small>{a.r}</small>}</div></div><b>{a.g}</b><span>{a.mp}</span><span>{a.y}</span><span>{a.rd}</span></div>)}
    <p className="pt-note">{ha?"Ƙididdiga na fitowa daga takardun wasa na dijital.":"Stats come from the digital match sheets."}</p></>)}
   {tab==="m"&&(ordered.length===0?<p className="muted">{t.noMatches}</p>:ordered.map(m=>{const home=m.homeId===team.id;const opp=home?m.awayName:m.homeName;const st=m.status as string;
    const sc=st==="done"||st==="live"?`${m.homeScore??0} : ${m.awayScore??0}`:"vs";
    return<button type="button" className="tp-mm" key={m.id} onClick={()=>onMatch(m.id)}><div className="tm"><b>{home?"":(ha?"@ ":"@ ")}{opp||t.tbd}</b><small>{[m.place??"",when(m.date)].filter(Boolean).join(" · ")}</small></div><span className="sc">{sc}</span></button>}))}
  </div></div>,document.body)}
