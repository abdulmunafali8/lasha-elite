import {askConfirm,askPrompt} from "./dialog";
import {Fragment,useEffect,useMemo,useState} from "react";
import {createPortal} from "react-dom";
import {onAuthStateChanged,User} from "firebase/auth";
import {
  collection,doc,query,orderBy,onSnapshot,addDoc,deleteDoc,updateDoc,
  writeBatch,serverTimestamp,arrayUnion,arrayRemove,increment,deleteField
} from "firebase/firestore";
import {auth,db} from "./firebase";
import {useLang} from "./i18n";
import {useLive} from "./hooks";
import TeamPage from "./TeamPage";
import MatchView from "./MatchView";
import Players from "./Players";
import Generate from "./Generate";
import Bracket from "./Bracket";
import MatchSheet from "./MatchSheet";
import Media from "./Media";
import "./sheetStyles";
import type {Mod} from "./Moderators";
import ShareSheet from "./ShareSheet";
import CategoriesTab from "./CategoriesTab";
import {uniqueCode,linkFor} from "./linkUtil";
import Messages from "./Messages";
import ExportMatches from "./ExportMatches";
import SponsorBanner from "./SponsorBanner";
import {Competition,Stage,Round,Match,Player} from "./types";
import {standings,ranking} from "./standings";

type Tab="home"|"games"|"table"|"ranking"|"videos"|"cats";

const TabIc=({k}:{k:Tab})=>(
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {k==="home"?<><path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6.5 14v3a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-3"/></>
    :k==="games"?<><rect x="2.8" y="6" width="18.4" height="12" rx="3" strokeWidth="1.6"/><path d="M12 6v12" strokeWidth="1.6"/><circle cx="12" cy="12" r="2.1" strokeWidth="1.6"/><rect x="4.9" y="9.6" width="1.7" height="4.8" rx=".7" strokeWidth="1.4"/><rect x="17.4" y="9.6" width="1.7" height="4.8" rx=".7" strokeWidth="1.4"/></>
    :k==="table"?<><path d="M5.2 4l1.9 .7v1.9c0 1.1-.8 1.8-1.9 2.3-1.1-.5-1.9-1.2-1.9-2.3v-1.9z" fill="currentColor" stroke="none"/><path d="M5.2 9.8l1.9 .7v1.9c0 1.1-.8 1.8-1.9 2.3-1.1-.5-1.9-1.2-1.9-2.3v-1.9z" fill="currentColor" stroke="none"/><path d="M5.2 15.6l1.9 .7v1.9c0 1.1-.8 1.8-1.9 2.3-1.1-.5-1.9-1.2-1.9-2.3v-1.9z" fill="currentColor" stroke="none"/><path d="M9.3 6.5h11.2M9.3 12.3h11.2M9.3 18.1h11.2" strokeWidth="1.7"/></>
    :k==="cats"?<><path d="M4 7h16M4 12h16M4 17h16"/></>
    :k==="ranking"?<><path d="M3 17h4V9.5h9.5v5H21"/><path d="M10 13.2h3.5" strokeWidth="1.3"/></>
    :<><rect x="3" y="5.5" width="18" height="13" rx="4"/><path d="M10.4 9.8v4.4l3.9-2.2z" fill="currentColor" strokeWidth="1"/></>}
  </svg>
);

const IC={
  pin:"M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  groupsIc:"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  stagesIc:"M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  linesIc:"M4 7h16M4 12h16M4 17h16",
  ratingIc:"M10 6h11M10 12h11M10 18h11M3 7l1.5 1.5L7 6M3 13l1.5 1.5L7 12M3 19l1.5 1.5L7 18",
  reorderIc:"M17 3l4 4-4 4M21 7H8M7 21l-4-4 4-4M3 17h13",
  home:"M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V11z",
  games:"M3 6h18v12H3zM12 6v12M3 10h3v4H3M21 10h-3v4h3M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4",
  table:"M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  ranking:"M4 18h5v-6h5V6h6",
  videos:"M3 6h18v12H3zM10 9l5 3-5 3z",
  back:"M19 12H5M12 5l-7 7 7 7",
  share:"M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4",
  gear:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  addRound:"M8 8h12v12H8zM4 16V4h12M14 11v6M11 14h6",
  addMatch:"M12 5v14M5 12h14",
  editRound:"M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  exportIc:"M12 3v12M7 10l5 5 5-5M5 21h14",
  ext:"M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  person:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  globe:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"
};

const Ic=({d,s=22}:{d:string;s?:number})=>(
  <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>
);

const safeUrl=(u?:string)=>{try{const x=new URL(u??"");return x.protocol==="https:"||x.protocol==="http:"?x.href:null}catch{return null}};

const Crest=({url,name}:{url?:string;name:string})=>url?<img src={url} alt="" loading="lazy"/>:<span className="ph">{name.slice(0,2).toUpperCase()}</span>;

export default function CompetitionPage({id}:{id:string}){
  const langCtx = useLang() as unknown as {t:Record<string,string>&{lang?:string}; lang?:string};
  const t = langCtx.t;
  const currentLang = langCtx.lang ?? t.lang ?? "ha";
  const enUi = currentLang === "Hausa" || currentLang === "en" || currentLang === "English";

  const [user,setUser]=useState<User|null>(null);
  const [c,setC]=useState<Competition&{status?:string;isPrivate?:boolean;color?:string;website?:string;subhead?:string;description?:string;location?:string;mode?:string}|null>(null);
  const [missing,setMissing]=useState(false);
  const [sh,setSh]=useState(false);

  const [teamId,setTeamId]=useState("");
  const [viewId,setViewId]=useState("");
  const [tab,setTab]=useState<Tab>("home");
  const [stageId,setStageId]=useState("");
  const [roundId,setRoundId]=useState("");

  const [rk,setRk]=useState<"scorers"|"assists"|"penalties"|"gk">("scorers");
  const [rs,setRs]=useState("");
  const [adding,setAdding]=useState(false);
  const [gen,setGen]=useState(false);
  const [br,setBr]=useState(false);
  const [editing,setEditing]=useState("");
  const [msg,setMsg]=useState("");
  const [mo,setMo]=useState(false);
  const [ex,setEx]=useState(false);
  const [exK,setExK]=useState<"matches"|"table">("matches");
  const [needP,setNeedP]=useState(false);
  const [tp,setTp]=useState(false);
  const [gp,setGp]=useState(false);
  const [rsOpen,setRsOpen]=useState(false);
  const [sheetId,setSheetId]=useState("");
  const [menuId,setMenuId]=useState("");
  const [tmId,setTmId]=useState("");
  const [tmH,setTmH]=useState("");
  const [tmA,setTmA]=useState("");

  useEffect(()=>onAuthStateChanged(auth,setUser),[]);
  useEffect(()=>onSnapshot(doc(db,"competitions",id),s=>s.exists()?setC({id:s.id,...s.data()} as never):setMissing(true),()=>setMissing(true)),[id]);

  useEffect(()=>{
    try{const k="v_"+id;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1")}catch{/* babu ajiya */}
    updateDoc(doc(db,"competitions",id),{views:increment(1)}).catch(()=>{/* rules */})
  },[id]);

  useEffect(()=>{
    if(!user||!c||!c.followers?.includes(user.uid))return;
    if((c as unknown as {followerInfo?:Record<string,unknown>}).followerInfo?.[user.uid])return;
    updateDoc(doc(db,"competitions",id),{
      ["followerInfo."+user.uid]:{name:user.displayName||(user.email??"").split("@")[0]||"user",photo:user.photoURL??null}
    }).catch(()=>{/* rules */})
  },[user,c,id]);

  const col=(n:string)=>query(collection(db,"competitions",id,n),orderBy(n==="matches"?"createdAt":"order"));
  const stages=useLive<Stage>(useMemo(()=>col("stages"),[id])).d;
  const rounds=useLive<Round>(useMemo(()=>col("rounds"),[id])).d;
  const matchesRaw=useLive<Match>(useMemo(()=>query(collection(db,"competitions",id,"matches"),orderBy("createdAt")),[id])).d;
  const players=useLive<Player>(useMemo(()=>query(collection(db,"competitions",id,"players"),orderBy("name")),[id])).d;
  const places=useLive<{id:string;name:string}>(useMemo(()=>query(collection(db,"competitions",id,"places"),orderBy("name")),[id])).d;

  const matches=useMemo(()=>matchesRaw.map(m=>{
    const hl=players.find(p=>p.id===m.homeId)?.logoUrl,al=players.find(p=>p.id===m.awayId)?.logoUrl;
    return (hl&&hl!==m.homeLogo)||(al&&al!==m.awayLogo)?{...m,homeLogo:hl??m.homeLogo,awayLogo:al??m.awayLogo}:m
  }),[matchesRaw,players]);

  const groups=useLive<{id:string;name:string}>(useMemo(()=>query(collection(db,"competitions",id,"groups"),orderBy("order")),[id])).d;
  const [gid,setGid]=useState("");

  useEffect(()=>{if(!stageId&&stages[0])setStageId(stages[0].id)},[stages,stageId]);

  const sRounds=rounds.filter(r=>r.stageId===stageId);
  useEffect(()=>{if(!sRounds.find(r=>r.id===roundId))setRoundId(sRounds[0]?.id??"")},[stageId,rounds]);

  if(missing)return<div className="app"><p className="muted pad">{t.err}</p></div>;
  if(!c)return<div className="app"><p className="muted pad">{t.loading}</p></div>;

  const mod=user?(c as unknown as {mods?:Record<string,Mod>}).mods?.[user.uid]:undefined;
  const owner=user?.uid===c.ownerId||!!mod?.tournament;
  const canRes=(x:Match)=>!!mod&&x.status!=="done"&&(!!mod.result||(!!mod.team&&(x.homeId===mod.team||x.awayId===mod.team)));
  const following=!!user&&c.followers?.includes(user.uid);

  const base=`competitions/${id}`;
  const sub=(n:string)=>collection(db,base,n);

  const champOf=(sid:string):{id?:string|null;name:string;logo?:string|null;kind:"ko"|"league"}|null=>{
    const sm=matches.filter(m=>m.stageId===sid);
    if(!sm.length)return null;
    if(sm.some(m=>m.ko)){
      const f=sm.find(m=>m.ko&&!m.third&&m.total!=null&&(m.rIdx??0)===m.total&&m.status==="done"&&m.homeScore!=null&&m.awayScore!=null);
      if(!f)return null;
      const w=(f.homeScore??0)>(f.awayScore??0);
      return {id:w?f.homeId:f.awayId,name:(w?f.homeName:f.awayName)??"",logo:w?f.homeLogo:f.awayLogo,kind:"ko"};
    }
    if(sm.some(m=>m.groupId)||!sm.every(m=>m.status==="done"))return null;
    const ids=new Set(sm.flatMap(m=>[m.homeId,m.awayId]));
    const top=standings(players.filter(p=>ids.has(p.id)),sm)[0];
    return top?{id:top.id,name:top.name,logo:top.logoUrl,kind:"league"}:null;
  };

  const champBanner=(ch:ReturnType<typeof champOf>)=>ch?(
    <div className="champ">
      <span className="cpc"><Crest url={ch.logo??undefined} name={ch.name}/></span>
      <div><small>🏆 {t.champ}</small><b>{ch.name}</b><em>{ch.kind==="league"?t.champLeague:t.champKo}</em></div>
    </div>
  ):null;

  const ask=async(label:string)=>{const v=(await askPrompt(label))?.trim();return v||null};
  const addStage=async()=>{const n=await ask(t.stageName);if(n)await addDoc(sub("stages"),{name:n,order:stages.length+1})};
  const addRound=async()=>{
    if(!stageId)return setMsg(t.pickRound);
    const n=(await ask(t.roundName))??`${t.round} ${sRounds.length+1}`;
    await addDoc(sub("rounds"),{stageId,name:n,order:sRounds.length+1});
  };

  const toggleFollow=async()=>{
    if(!user)return setMsg(t.signin);
    const r=doc(db,"competitions",id);
    try{
      await updateDoc(r,{followers:following?arrayRemove(user.uid):arrayUnion(user.uid)});
    }catch(e){
      return setMsg("Follow: "+((e as {message?:string}).message??""));
    }
    updateDoc(r,{
      ["followerInfo."+user.uid]:following?deleteField():{name:user.displayName||(user.email??"").split("@")[0]||"user",photo:user.photoURL??null}
    }).catch(()=>{/* rules */});
  };

  const share=()=>setSh(true);
  const code=(c as unknown as {shortCode?:string}).shortCode;
  const genCode=()=>{uniqueCode().then(sc=>updateDoc(doc(db,"competitions",id),{shortCode:sc})).catch(()=>{/* rules */})};
  const del=async(path:string)=>{if(await askConfirm(t.sure,{danger:true}))await deleteDoc(doc(db,path))};

  const resetStage=async()=>{
    if(!(await askConfirm(t.sure)))return;
    try{
      const refs=[
        ...matches.filter(m=>m.stageId===stageId).map(m=>doc(db,base,"matches",m.id)),
        ...sRounds.map(r=>doc(db,base,"rounds",r.id))
      ];
      for(let i=0;i<refs.length;i+=400){
        const b=writeBatch(db);
        refs.slice(i,i+400).forEach(r=>b.delete(r));
        await b.commit();
      }
      setRoundId("");
    }catch{setMsg(t.err)}
  };

  const stageMatches=matches.filter(m=>m.stageId===stageId);
  const goSet=(k:string)=>{try{sessionStorage.setItem("openSec",k)}catch{}location.hash=`#/competition/${id}/settings`};

  const editRound=async()=>{
    const r=sRounds.find(x=>x.id===roundId);
    if(!r)return;
    const n=(await askPrompt(t.roundName,r.name))?.trim();
    if(n&&n!==r.name)try{await updateDoc(doc(db,`${base}/rounds/${roundId}`),{name:n})}catch{setMsg(t.err)}
  };

  const stageSel=(
    <select className="sel" value={stageId} onChange={e=>setStageId(e.target.value)} aria-label={t.stage}>
      {stages.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}
    </select>
  );

  const xk=c as unknown as {kind?:string;parentId?:string};
  const isCats=xk.kind==="categories";
  const tabs:Tab[]=isCats?["home","cats","videos"]:["home","games","table","ranking","videos"];
  const label:Record<Tab,string>={cats:t.cats,home:t.home,games:t.games,table:t.table,ranking:t.ranking,videos:t.mediaT};

  return(
    <div className="app">
      <header className="ch" style={c.color?{background:c.color}:undefined}>
        <div className="chr">
          <a className="ib" href={xk.parentId?"#/competition/"+xk.parentId:"#/"} aria-label={t.home}><Ic d={IC.back}/></a>
          <h1>{c.name}</h1>
          <button className="ib" onClick={share} aria-label={t.share}><Ic d={IC.share}/></button>
          {sh&&createPortal(
            <ShareSheet name={c.name} url={linkFor(id,code)} t={t} onClose={()=>setSh(false)} gen={owner&&!code?genCode:undefined}/>,
            document.body
          )}
          {owner&&(
            <div className="mwrap">
              <button className="ib" onClick={()=>setMo(!mo)} aria-label={t.menu} aria-expanded={mo}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
                  <circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>
                </svg>
              </button>
              {mo&&<>
                <div className="mscrim" onClick={()=>setMo(false)}/>
                <div className="pmenu">
                  <a href={`#/competition/${id}/settings`} onClick={()=>setMo(false)}>
                    <Ic d={IC.editRound} s={20}/>{t.edit}
                  </a>
                </div>
              </>}
            </div>
          )}
        </div>
        <nav className="tabs">
          {tabs.map(k=>(
            <button key={k} className={tab===k?"on":""} onClick={()=>setTab(k)} aria-label={label[k]}>
              <TabIc k={k}/>{tab===k&&<span>{label[k]}</span>}
            </button>
          ))}
        </nav>
      </header>

      {msg&&<p className="toast" role="alert" onClick={()=>setMsg("")}>{msg}</p>}
      <datalist id="lp-places">{places.map(p=><option key={p.id} value={p.name}/>)}</datalist>

      {tab==="home"&&(
        <section>
          <div className="hero" style={c.coverUrl?{backgroundImage:`url(${c.coverUrl})`}:undefined}/>
          <div className="sheet">
            <div className="hrow">
              <div className="big"><Crest url={c.logoUrl} name={c.name}/></div>
              <button className={"follow"+(following?" on":"")} onClick={toggleFollow}>
                {following?"✓ "+t.following:t.followBtn}
              </button>
            </div>
            <div className="pad">
              <p className="muted"><span className="gdot">●</span> {c.isPrivate?t.priv:t.pub} · {c.followers?.length??0} {t.followers}</p>
              <h2 className="title">{c.name}</h2>
              {c.subhead&&<p><span className="schip">{c.subhead}</span></p>}
              {c.description&&<p>{c.description}</p>}
              {champBanner(stages.length?champOf(stages[stages.length-1].id):null)}
              <dl className="info">
                <div className="irow"><i className="sdot"/><span><dt>{t.status}</dt><dd className="blue">{({prep:t.prep,run:t.sRun,done:t.sDone} as Record<string,string>)[c.status??"prep"]}</dd></span></div>
                <div className="irow"><Ic d={IC.person}/><span><dt>{t.organizer}</dt><dd>{c.organizerName}</dd></span></div>
                {safeUrl(c.website)&&(
                  <div>
                    <a className="irow" href={safeUrl(c.website)!} target="_blank" rel="noopener noreferrer">
                      <Ic d={IC.globe}/><span><dt>{t.site}</dt><dd>{t.site}</dd></span><Ic d={IC.ext} s={18}/>
                    </a>
                  </div>
                )}
              </dl>
              {c.location&&(
                <div className="loc">
                  <div className="lochd">
                    <span>{t.locationT}</span>
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.location)}`} target="_blank" rel="noopener noreferrer">
                      {t.openMaps} →
                    </a>
                  </div>
                  <div className="locrow"><Ic d={IC.pin}/><span>{c.location}</span></div>
                </div>
              )}
              <SponsorBanner scope="tournament" cid={id} variant="site" label="Sponsored"/>
              <SponsorBanner scope="tournament" cid={id} variant="app" label="Sponsored"/>
              <Messages cid={id} user={user} t={t}/>
            </div>
          </div>
        </section>
      )}

      {tab==="games"&&(
        <section className="pad rel">
          {owner&&(
            <button className="halfpill" onClick={()=>setGp(!gp)} aria-label={t.menu} aria-expanded={gp}>+</button>
          )}
          {owner&&gp&&(
            <div className="apanel tpanel">
              <button onClick={addRound}><i style={{background:"#3b9cf0"}}><Ic d={IC.addRound} s={26}/></i>{t.addRound}</button>
              <button disabled={!roundId} onClick={()=>setAdding(true)}><i style={{background:"#ff9800"}}><Ic d={IC.addMatch} s={26}/></i>{t.addMatch}</button>
              <button disabled={!roundId} onClick={editRound}><i style={{background:"#6b7cf0"}}><Ic d={IC.editRound} s={24}/></i>{t.editRound}</button>
              <button disabled={!stageMatches.length} onClick={()=>{setExK("matches");setEx(true)}}><i style={{background:"#f5c518"}}><Ic d={IC.exportIc} s={24}/></i>{t.exportCsv}</button>
            </div>
          )}
          {owner&&roundId&&adding&&(
            <AddMatch
              players={players} t={t}
              onCancel={()=>setAdding(false)} onErr={setMsg}
              onSave={async(h,a,date)=>{
                await addDoc(sub("matches"),{
                  competitionId:id,stageId,roundId,
                  homeId:h.id,awayId:a.id,
                  homeName:h.name,awayName:a.name,
                  homeLogo:h.logoUrl??null,awayLogo:a.logoUrl??null,
                  status:"upcoming",date:date||null,createdAt:serverTimestamp()
                });
                setAdding(false);
              }}
            />
          )}
          <div className="sh">
            <div>
              <p className="eyebrow">{t.matches}</p>
              <select className="sel" value={stageId} onChange={e=>setStageId(e.target.value)} aria-label={t.stage}>
                {stages.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            {owner&&(
              <div className="acts">
                <button className="ib sm" onClick={addStage}>+ {t.stage}</button>
                {stageId&&<button className="ib sm" onClick={()=>sRounds.length?resetStage():del(`${base}/stages/${stageId}`)} aria-label={t.del}>🗑</button>}
              </div>
            )}
          </div>
          <div className="pills">
            {sRounds.map(r=>(
              <button key={r.id} className={"pill"+(r.id===roundId?" on":"")} onClick={()=>setRoundId(r.id)}>{r.name}</button>
            ))}
            {owner&&<button className="pill plus" onClick={addRound} aria-label={t.addRound}>+</button>}
          </div>
          {sRounds.some(r=>r.ko)&&(
            <>
              <button className="pill" onClick={()=>setBr(!br)}>🏆 {t.bracket}</button>
              {br&&<Bracket rounds={sRounds} matches={stageMatches} t={t}/>}
            </>
          )}
          {owner&&!sRounds.length&&(
            <div className="empty">
              <button className="btn" onClick={()=>players.length<2?setNeedP(true):setGen(true)}>{t.gen}</button>
              <p>{t.or}</p>
              <button className="btn" onClick={addRound}>{t.addRound}</button>
            </div>
          )}
          {gen&&owner&&stageId&&(
            <Generate
              cid={id} stageId={stageId} players={players}
              hasMatches={stageMatches.length>0} allMatches={matches}
              stages={stages} groups={groups} t={t}
              onDone={()=>setGen(false)} onErr={setMsg}
            />
          )}
          {!stages.length&&<p className="muted">{t.pickRound}</p>}
          {stages.length>0&&!stageMatches.length&&!(owner&&!sRounds.length)&&<p className="muted">{t.noData}</p>}

          {(()=>{
            const cur=sRounds.find(r=>r.id===roundId);
            const rm=matches.filter(m=>m.roundId===roundId);
            const gi=(g?:string|null)=>{const k=groups.findIndex(x=>x.id===g);return k<0?999:k};
            const list=cur?.ko?[...rm].sort((a,b)=>(a.slot??0)-(b.slot??0)):[...rm].sort((a,b)=>gi(a.groupId)-gi(b.groupId));
            const done=rm.filter(m=>m.status==="done"&&m.homeScore!=null&&m.awayScore!=null);
            const sum=(f:(m:Match)=>number)=>done.reduce((s,m)=>s+f(m),0);
            const goals=sum(m=>(m.homeScore??0)+(m.awayScore??0));
            const draws=done.filter(m=>m.homeScore===m.awayScore).length;
            const nm=(r:number)=>sRounds.find(x=>x.id===`${stageId}_r${r}`)?.name??`${t.round} ${r}`;
            const place=(n:number)=>enUi
              ? `${n}${n%100>=11&&n%100<=13?"th":(["th","st","nd","rd"][n%10]??"th")} ${t.kPlace}`
              : `${t.kPlace} ${n}`;

            const hdr=(m:Match)=>{
              if(m.third)return t.third;
              if(!m.ko)return groups.find(g=>g.id===m.groupId)?.name??"";
              const r=m.rIdx??1,s=m.slot??0;
              if(r>1)return `${nm(r)} #${s+1} - ${nm(r-1)} #${2*s+1} X ${nm(r-1)} #${2*s+2}`;
              return `${nm(r)} #${s+1}`+(m.homeSeed&&m.awaySeed?` - ${place(m.homeSeed)} X ${place(m.awaySeed)}`:"");
            };

            const mini=(m:Match)=>{
              const r=m.rIdx??1,s=m.slot??0;
              const nx=matches.find(x=>x.id===`${m.stageId}_r${r+1}_s${s>>1}`);
              const d=nx?.status==="done";
              return(
                <button type="button" key={"mn"+m.id} className="km" onClick={()=>setRoundId(`${m.stageId}_r${r+1}`)}>
                  <small>{nm(r+1)} #{(s>>1)+1} - {nm(r)} #{2*(s>>1)+1} X {nm(r)} #{2*(s>>1)+2}</small>
                  <div className="kmr">
                    <div className="side"><div className="cb"><Crest url={nx?.homeLogo} name={nx?.homeName||"?"}/></div><b>{nx?.homeName||t.tbd}</b></div>
                    <div className={"score"+(d?"":" idle")}>
                      {d?<><em className="chip">{t.closed}</em><b>{nx?.homeScore} : {nx?.awayScore}</b></>:"⋮"}
                    </div>
                    <div className="side"><div className="cb"><Crest url={nx?.awayLogo} name={nx?.awayName||"?"}/></div><b>{nx?.awayName||t.tbd}</b></div>
                  </div>
                </button>
              );
            };

            return(
              <>
                {champBanner(champOf(stageId))}
                {done.length>0&&(
                  <>
                    <div className="rst">
                      <div><b>{done.length}</b><span>{t.games}</span></div>
                      <div><b>{draws}</b><span>{t.sDraws}</span></div>
                      <div><b>{goals}</b><span>{t.sGoals}</span></div>
                      <div><b>{(goals/done.length).toFixed(1)}</b><span>{t.sAvg}</span></div>
                    </div>
                    <button type="button" className="rsb" aria-expanded={rsOpen} onClick={()=>setRsOpen(!rsOpen)}>
                      <Ic d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" s={20}/>
                      {t.sRound}
                      <Ic d={rsOpen?"M6 15l6-6 6 6":"M6 9l6 6 6-6"} s={20}/>
                    </button>
                    {rsOpen&&(
                      <div className="rsx">
                        <div><span>{t.assists}</span><b>{sum(m=>(m.homeAssists??0)+(m.awayAssists??0))}</b></div>
                        <div><span>{t.penalties}</span><b>{sum(m=>(m.homePens??0)+(m.awayPens??0))}</b></div>
                        <div><span>{t.cs}</span><b>{sum(m=>(m.homeScore===0?1:0)+(m.awayScore===0?1:0))}</b></div>
                        <div><span>{t.sTop}</span><b>{Math.max(...done.map(m=>(m.homeScore??0)+(m.awayScore??0)))}</b></div>
                      </div>
                    )}
                  </>
                )}
                {list.map(m=>{
                  const s=m.slot??0;
                  const ko=!!m.ko&&!m.third&&(m.rIdx??0)<(m.total??0);
                  const sib=ko&&list.some(x=>x.id!==m.id&&!x.third&&x.slot===(s^1));
                  const mn=ko?mini(m):null;
                  return(
                    <Fragment key={m.id}>
                      {ko&&s%2===1&&!sib?mn:null}
                      <MatchCard
                        all={matches} m={m}
                        owner={owner||canRes(m)}
                        open={editing===m.id}
                        setOpen={o=>setEditing(o?m.id:"")}
                        base={base} cid={id} t={t}
                        onDel={()=>del(`${base}/matches/${m.id}`)}
                        onErr={setMsg}
                        hdr={hdr(m)}
                        conn={ko?(s%2===0?"cdn":"cup"):""}
                        fin={!!m.ko&&(m.rIdx??0)===(m.total??0)}
                        end={ko&&(s%2===1||!sib)}
                        onSheet={()=>owner?setSheetId(m.id):setViewId(m.id)}
                        onMenu={()=>setMenuId(m.id)}
                      />
                      {ko&&s%2===0?mn:null}
                    </Fragment>
                  );
                })}
              </>
            );
          })()}
          {roundId&&!matches.some(m=>m.roundId===roundId)&&<p className="muted">{t.noMatches}</p>}
        </section>
      )}

      {tab==="table"&&(
        <section className="standings standings-clean">
          <style>{`
            .standings-clean{
              background: transparent !important;
              color: inherit !important;
              width: 100% !important;
              box-sizing: border-box !important;
            }
            .standings-clean *{box-sizing: border-box !important}
            .standings-clean .pad.rel{padding-top: 14px !important}
            .standings-clean .halfpill{top: 6px !important;right: 12px !important;z-index: 6 !important}
            .standings-clean .tw{
              width: 100% !important;
              max-width: 100% !important;
              overflow-x: hidden !important;
              padding: 0 4px !important;
            }
            .standings-clean table{
              width: 100% !important;
              min-width: 0 !important;
              max-width: 100% !important;
              table-layout: fixed !important;
              border-collapse: collapse !important;
              background: transparent !important;
              color: inherit !important;
              font-size: 11.5px !important;
            }
            .standings-clean col.c-num{width: 20px !important}
            .standings-clean col.c-team{width: auto !important}
            .standings-clean col.c-pts{width: 27px !important}
            .standings-clean col.c-mp{width: 22px !important}
            .standings-clean col.c-wdl{width: 17px !important}
            .standings-clean col.c-g{width: 21px !important}
            .standings-clean col.c-gd{width: 23px !important}

            .standings-clean thead th{
              background: transparent !important;
              color: inherit !important;
              opacity: .78 !important;
              font-size: 10px !important;
              font-weight: 700 !important;
              padding: 9px 1px !important;
              text-align: center !important;
              border: 0 !important;
              border-bottom: 1px solid rgba(128,128,128,.25) !important;
              white-space: nowrap !important;
              overflow: hidden !important;
            }
            .standings-clean thead th.l{
              text-align: left !important;
              padding-left: 4px !important;
              font-size: 11px !important;
            }

            .standings-clean tbody td{
              padding: 10px 1px !important;
              text-align: center !important;
              border: 0 !important;
              border-bottom: 1px solid rgba(128,128,128,.15) !important;
              color: inherit !important;
              background: transparent !important;
              font-size: 11.5px !important;
              font-variant-numeric: tabular-nums !important;
              white-space: nowrap !important;
              overflow: hidden !important;
              vertical-align: middle !important;
            }
            .standings-clean tbody td:first-child{
              color: inherit !important;
              opacity: .7 !important;
              font-weight: 600 !important;
            }
            .standings-clean tbody td.l{
              text-align: left !important;
              padding-left: 3px !important;
              padding-right: 2px !important;
              overflow: hidden !important;
            }

            .standings-clean .tcell{
              display: flex !important;
              align-items: center !important;
              gap: 5px !important;
              min-width: 0 !important;
              width: 100% !important;
            }
            .standings-clean .cr{
              width: 20px !important;
              height: 20px !important;
              min-width: 20px !important;
              max-width: 20px !important;
              flex: 0 0 20px !important;
              display: inline-flex !important;
              align-items: center !important;
              justify-content: center !important;
              margin: 0 !important;
              padding: 0 !important;
              overflow: hidden !important;
            }
            .standings-clean .cr img{
              width: 20px !important;
              height: 20px !important;
              object-fit: contain !important;
              border-radius: 50% !important;
              display: block !important;
            }
            .standings-clean .cr .ph{
              width: 20px !important;
              height: 20px !important;
              border-radius: 50% !important;
              display: inline-flex !important;
              align-items: center !important;
              justify-content: center !important;
              font-size: 7.5px !important;
              font-weight: 800 !important;
              line-height: 1 !important;
              background: color-mix(in srgb, currentColor 20%, transparent) !important;
              color: inherit !important;
              opacity: .95 !important;
            }
            .standings-clean .tlink{
              display: block !important;
              flex: 1 1 auto !important;
              min-width: 0 !important;
              background: none !important;
              border: 0 !important;
              padding: 0 !important;
              margin: 0 !important;
              font: inherit !important;
              font-size: 12px !important;
              font-weight: 700 !important;
              color: inherit !important;
              cursor: pointer !important;
              overflow: hidden !important;
              text-overflow: ellipsis !important;
              white-space: nowrap !important;
              text-align: left !important;
            }

            .standings-clean tbody td:nth-child(3) b{
              font-weight: 800 !important;
              color: inherit !important;
            }

            .standings-clean tr.win td{
              background: rgba(34,197,94,.18) !important;
              font-weight: 700 !important;
            }
            .standings-clean tr.win td:first-child{
              box-shadow: inset 3px 0 0 #22c55e !important;
            }
          `}</style>

          <div className="pad rel">
            {owner&&(
              <button className="halfpill" onClick={()=>setTp(!tp)} aria-label={t.menu} aria-expanded={tp}>+</button>
            )}
            {tp&&(
              <div className="apanel tpanel">
                <button onClick={()=>goSet("players")}><i style={{background:"#3b9cf0"}}><Ic d={IC.table} s={26}/></i>{t.players}</button>
                <button onClick={()=>goSet("groups")}><i style={{background:"#ff9800"}}><Ic d={IC.groupsIc} s={26}/></i>{t.groups}</button>
                <button onClick={()=>goSet("stages")}><i style={{background:"#4caf50"}}><Ic d={IC.stagesIc} s={26}/></i>{t.stage}</button>
                <button disabled={!players.length} onClick={()=>{setTp(false);setExK("table");setEx(true)}}><i style={{background:"#f5c518"}}><Ic d={IC.exportIc} s={26}/></i>{t.exportCsv}</button>
                <button onClick={()=>setMsg(t.soon)}><i style={{background:"#f44336"}}><Ic d={IC.linesIc} s={26}/></i>{label.table}</button>
                <button onClick={()=>setMsg(t.soon)}><i style={{background:"#795548"}}><Ic d={IC.ratingIc} s={26}/></i>{t.rating}</button>
                <button onClick={()=>setMsg(t.soon)}><i style={{background:"#00bcd4"}}><Ic d={IC.reorderIc} s={26}/></i>{t.reorder}</button>
              </div>
            )}
            <p className="eyebrow">{t.leaderboard}</p>
            {stageSel}
            {groups.length>0&&(
              <div className="pills">
                <button className={"pill"+(!gid?" on":"")} onClick={()=>setGid("")}>{t.all}</button>
                {groups.map(g=><button key={g.id} className={"pill"+(gid===g.id?" on":"")} onClick={()=>setGid(g.id)}>{g.name}</button>)}
              </div>
            )}
          </div>

          {(()=>{
            const ch=champOf(stageId);
            const rows=standings(
              players.filter(p=>!gid||p.groupId===gid),
              stageMatches.filter(m=>!gid||m.groupId===gid)
            );
            return(
              <>
                {ch?.kind==="league"&&<div className="pad">{champBanner(ch)}</div>}
                <div className="tw">
                  <table>
                    <colgroup>
                      <col className="c-num"/>
                      <col className="c-team"/>
                      <col className="c-pts"/>
                      <col className="c-mp"/>
                      <col className="c-wdl"/>
                      <col className="c-wdl"/>
                      <col className="c-wdl"/>
                      <col className="c-g"/>
                      <col className="c-g"/>
                      <col className="c-gd"/>
                    </colgroup>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th className="l">{t.players}</th>
                        {["PTS","MP","W","D","L","GF","GA","GD"].map(h=><th key={h}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r,i)=>{
                        const isChamp=ch?.kind==="league"&&ch?.id===r.id;
                        return(
                          <tr key={r.id} className={isChamp?"win":undefined}>
                            <td>{i+1}</td>
                            <td className="l">
                              <div className="tcell">
                                <span className="cr"><Crest url={r.logoUrl} name={r.name}/></span>
                                <button type="button" className="tlink" onClick={()=>setTeamId(r.id)}>
                                  {r.name}{isChamp?" 🏆":""}
                                </button>
                              </div>
                            </td>
                            <td><b>{r.pts}</b></td>
                            <td>{r.mp}</td>
                            <td>{r.w}</td>
                            <td>{r.d}</td>
                            <td>{r.l}</td>
                            <td>{r.gf}</td>
                            <td>{r.ga}</td>
                            <td>{r.gd}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            );
          })()}
          {owner&&user&&<Players cid={id} uid={user.uid} t={t}/>}
        </section>
      )}

      {tab==="ranking"&&(()=>{
        const rows=ranking(players,matches.filter(m=>!rs||m.stageId===rs),rk);
        return(
          <section className="pad">
            <div className="pills">
              {(["scorers","assists","penalties","gk"] as const).map(k=>(
                <button key={k} className={"pill"+(rk===k?" on":"")} onClick={()=>setRk(k)}>{t[k]}</button>
              ))}
            </div>
            <div className="sh">
              <select className="sel" value={rs} onChange={e=>setRs(e.target.value)} aria-label={t.stage}>
                <option value="">{t.allStages}</option>
                {stages.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
              <span className="muted">{rows.length} {t.players}</span>
            </div>
            {rows.length===0?(
              <p className="muted ctr bigmu">{t.noData}</p>
            ):rows.map((r,i)=>(
              <div key={r.id} className="prow" style={{cursor:"pointer"}} onClick={()=>setTeamId(r.id)}>
                <b className="rk">{i+1}</b>
                <span className="cr">{r.logoUrl?<img src={r.logoUrl} alt=""/>:r.name.slice(0,2).toUpperCase()}</span>
                <div className="grow"><b>{r.name}</b>{r.sub&&<p className="muted">{r.sub}</p>}</div>
                <b className="rv">{r.value}</b>
              </div>
            ))}
          </section>
        );
      })()}

      {tab==="cats"&&isCats&&<CategoriesTab cid={id} owner={owner} user={user} t={t}/>}
      {tab==="videos"&&(
        <Media
          cid={id} user={user} owner={owner||!!mod?.media}
          name={c.name} logoUrl={c.logoUrl} t={t}
          allowComments={(c as unknown as {allowComments?:boolean}).allowComments!==false}
        />
      )}

      {needP&&(
        <div className="exscrim" onClick={()=>setNeedP(false)}>
          <div className="exdlg alert" onClick={e=>e.stopPropagation()}>
            <p className="atitle">{t.noPlayers}</p>
            <div className="exact">
              <a className="alink" href={`#/competition/${id}/settings`} onClick={()=>{try{sessionStorage.setItem("openSec","players")}catch{}setNeedP(false)}}>
                {t.addPlayers}
              </a>
            </div>
          </div>
        </div>
      )}

      {menuId&&(()=>{
        const mm=matches.find(q=>q.id===menuId);
        if(!mm)return null;
        const st=mm.status as string;
        const close=()=>setMenuId("");
        const nx=mm.ko?matches.find(q=>q.id===`${mm.stageId}_r${(mm.rIdx??0)+1}_s${(mm.slot??0)>>1}`):undefined;

        const restore=async()=>{
          close();
          if(nx&&(nx.status as string)==="done")return setMsg(t.lockedKO);
          if(!(await askConfirm(t.sure)))return;
          try{
            const b=writeBatch(db);
            b.update(doc(db,base,"matches",mm.id),{
              status:"upcoming",homeScore:null,awayScore:null,
              homeAssists:null,awayAssists:null,homePens:null,awayPens:null,
              clock:{run:false,base:0,at:0}
            });
            if(nx){
              const sd=(mm.slot??0)%2===0?"home":"away";
              b.update(doc(db,base,"matches",nx.id),{[sd+"Id"]:null,[sd+"Name"]:null,[sd+"Logo"]:null});
            }
            await b.commit();
          }catch{setMsg(t.err)}
        };

        const shareM=async()=>{
          close();
          const txt=`${mm.homeName} ${st==="done"||st==="live"?`${mm.homeScore??0} : ${mm.awayScore??0}`:"vs"} ${mm.awayName}`;
          try{
            if(typeof navigator.share==="function")await navigator.share({title:c.name,text:txt,url:location.href});
            else{await navigator.clipboard.writeText(txt+" "+location.href);setMsg(t.exCopied)}
          }catch{/* an soke */}
        };

        return createPortal(
          <div className="mm-wrap" onClick={close}>
            <div className="mm" role="menu" onClick={e=>e.stopPropagation()}>
              <button type="button" onClick={()=>{close();setViewId(mm.id)}}><Ic d={IC.groupsIc}/>{t.mmView}</button>
              <button type="button" onClick={()=>{close();if(st==="done")return setMsg(t.reopenFirst);setTmH(mm.homeId??"");setTmA(mm.awayId??"");setTmId(mm.id)}}><Ic d={IC.person}/>{t.mmTeams}</button>
              <button type="button" onClick={()=>{close();setSheetId(mm.id)}}><Ic d="M5 13l4 4L19 7"/>{t.mmResult}</button>
              <button type="button" onClick={()=>{close();setEditing(mm.id)}}><Ic d={IC.editRound}/>{t.mmEdit}</button>
              <button type="button" onClick={shareM}><Ic d={IC.exportIc}/>{t.mmShare}</button>
              <div className="lt">
                <button type="button" disabled={st==="upcoming"} onClick={restore}><Ic d="M4 4v6h6M4.5 15a8 8 0 1 0 2-8L4 10"/>{t.mmRestore}</button>
                <button type="button" onClick={()=>{close();del(`${base}/matches/${mm.id}`)}}><Ic d="M6 6l12 12M18 6L6 18"/>{t.mmRemove}</button>
              </div>
            </div>
          </div>,
          document.body
        );
      })()}

      {tmId&&(()=>{
        const mm=matches.find(q=>q.id===tmId);
        if(!mm)return null;
        const close=()=>setTmId("");
        const go=async()=>{
          const hp=players.find(p=>p.id===tmH),ap=players.find(p=>p.id===tmA);
          if(!hp||!ap)return setMsg(t.err);
          if(hp.id===ap.id)return setMsg(t.same);
          try{
            await updateDoc(doc(db,base,"matches",mm.id),{
              homeId:hp.id,awayId:ap.id,homeName:hp.name,awayName:ap.name,
              homeLogo:hp.logoUrl??null,awayLogo:ap.logoUrl??null
            });
            close();
          }catch{setMsg(t.err)}
        };
        return createPortal(
          <div className="mm-wrap" onClick={close}>
            <div className="mm-dg" role="dialog" onClick={e=>e.stopPropagation()}>
              <h3>{t.mmTeams}</h3>
              <label>{t.homeP}
                <select value={tmH} onChange={e=>setTmH(e.target.value)} style={{width:"100%"}}>
                  <option value=""/>
                  {players.filter(p=>p.id!==tmA).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
              <label>{t.awayP}
                <select value={tmA} onChange={e=>setTmA(e.target.value)} style={{width:"100%"}}>
                  <option value=""/>
                  {players.filter(p=>p.id!==tmH).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </label>
              <div className="r">
                <button className="btn sm ghost" onClick={close}>{t.cancel}</button>
                <button className="btn sm" onClick={go}>{t.save}</button>
              </div>
            </div>
          </div>,
          document.body
        );
      })()}

      {sheetId&&(()=>{
        const sm=matches.find(q=>q.id===sheetId);
        return sm?(
          <MatchSheet
            m={sm} all={matches} players={players} base={base}
            owner={owner||canRes(sm)} t={t}
            onClose={()=>setSheetId("")}
            onDetails={()=>setViewId(sm.id)}
            onErr={setMsg}
            closeMatch={(hn,an)=>closeMatch(
              {all:matches,base,cid:id,t},sm,hn,an,
              [sm.homeAssists??0,sm.awayAssists??0,sm.homePens??0,sm.awayPens??0]
            )}
          />
        ):null;
      })()}

      {teamId&&(()=>{
        const tm=players.find(p=>p.id===teamId);
        return tm?(
          <TeamPage
            team={tm} matches={matches} groups={groups} t={t}
            onClose={()=>setTeamId("")}
            onMatch={mid=>{setTeamId("");setViewId(mid)}}
          />
        ):null;
      })()}

      {viewId&&(()=>{
        const vm=matches.find(q=>q.id===viewId);
        return vm?<MatchView m={vm} players={players} sub={c.name} t={t} onClose={()=>setViewId("")}/>:null;
      })()}

      {ex&&(
        <ExportMatches
          kind={exK} players={players} gid={gid}
          groupName={groups.find(g=>g.id===gid)?.name}
          name={c.name} stages={stages} rounds={rounds} matches={matches}
          stageId={stageId} roundId={roundId}
          color={c.color} coverUrl={c.coverUrl} t={t}
          onClose={()=>setEx(false)} onMsg={setMsg}
        />
      )}
    </div>
  );
}

async function closeMatch(
  ctx:{all:Match[];base:string;cid:string;t:Record<string,string>},
  m:Match,hn:number,an:number,st:number[]
):Promise<string|null>{
  const {all,base,cid,t}=ctx;
  if(!Number.isInteger(hn)||!Number.isInteger(an)||hn<0||an<0||st.some(x=>!Number.isInteger(x)||x<0))return t.badScore;
  if(st[0]>hn||st[2]>hn||st[1]>an||st[3]>an)return t.statBad;
  if(m.ko&&hn===an)return t.noDraw;

  const adv=!!m.ko&&(m.rIdx??0)<(m.total??0);
  const nr=(m.rIdx??0)+1,ns=(m.slot??0)>>1,sd=(m.slot??0)%2===0?"home":"away",nid=`${m.stageId}_r${nr}_s${ns}`;
  const win=hn>an?{id:m.homeId,name:m.homeName,logo:m.homeLogo??null}:{id:m.awayId,name:m.awayName,logo:m.awayLogo??null};
  const nx=adv?all.find(x=>x.id===nid):undefined;
  if(nx?.status==="done"&&(sd==="home"?nx.homeId:nx.awayId)!==win.id)return t.lockedKO;

  const semi=!!m.ko&&(m.total??0)>=2&&m.rIdx===(m.total??0)-1&&((m.total??0)>2||all.filter(x=>x.ko&&!x.third&&x.rIdx===1).length>=2);
  const lose=hn>an?{id:m.awayId,name:m.awayName,logo:m.awayLogo??null}:{id:m.homeId,name:m.homeName,logo:m.homeLogo??null};
  const tid=`${m.stageId}_third`;
  const t3=semi?all.find(x=>x.id===tid):undefined;
  if(t3?.status==="done"&&(sd==="home"?t3.homeId:t3.awayId)!==lose.id)return t.lockedKO;

  const b=writeBatch(db);
  b.update(doc(db,base,"matches",m.id),{
    homeScore:hn,awayScore:an,
    homeAssists:st[0],awayAssists:st[1],homePens:st[2],awayPens:st[3],
    status:"done"
  });
  if(adv)b.set(doc(db,base,"matches",nid),{
    competitionId:cid,stageId:m.stageId,roundId:`${m.stageId}_r${nr}`,ko:true,slot:ns,rIdx:nr,total:m.total,
    ...(nx?{}:{status:"upcoming",date:null,createdAt:serverTimestamp()}),
    [sd+"Id"]:win.id,[sd+"Name"]:win.name,[sd+"Logo"]:win.logo
  },{merge:true});
  if(semi)b.set(doc(db,base,"matches",tid),{
    competitionId:cid,stageId:m.stageId,roundId:`${m.stageId}_r${m.total}`,ko:true,third:true,slot:1,rIdx:m.total,total:m.total,
    ...(t3?{}:{status:"upcoming",date:null,createdAt:serverTimestamp()}),
    [sd+"Id"]:lose.id,[sd+"Name"]:lose.name,[sd+"Logo"]:lose.logo
  },{merge:true});

  try{await b.commit()}catch{return t.err}

  addDoc(collection(db,"activity"),{
    type:"result",homePlayer:m.homeName,awayPlayer:m.awayName,
    competitionId:cid,createdAt:serverTimestamp()
  }).catch(()=>{/* rules */});

  return null;
}

const fmtDate=(d?:string|null)=>{
  if(!d)return "";
  const x=new Date(d);
  if(isNaN(+x))return d;
  return x.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})+" · "+x.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",hour12:false});
};

function MatchCard({
  all,m,owner,open,setOpen,base,cid,t,onDel,onErr,hdr,conn,fin,end,onSheet,onMenu
}:{
  all:Match[];m:Match;owner:boolean;open:boolean;setOpen:(o:boolean)=>void;base:string;cid:string;
  t:Record<string,string>;onDel:()=>void;onErr:(s:string)=>void;hdr?:string;conn?:string;fin?:boolean;end?:boolean;
  onSheet:()=>void;onMenu:()=>void;
}){
  const pl0=(m as Match&{place?:string|null}).place??"";
  const [pl,setPl]=useState(pl0);
  const [dtv,setDtv]=useState(m.date??"");
  const [h,setH]=useState(String(m.homeScore??""));
  const [a,setA]=useState(String(m.awayScore??""));
  const [ha,setHa]=useState(String(m.homeAssists??""));
  const [aa,setAa]=useState(String(m.awayAssists??""));
  const [hp,setHp]=useState(String(m.homePens??""));
  const [ap,setAp]=useState(String(m.awayPens??""));

  useEffect(()=>{
    if(!open)return;
    setH(String(m.homeScore??""));
    setA(String(m.awayScore??""));
    setHa(String(m.homeAssists??""));
    setAa(String(m.awayAssists??""));
    setHp(String(m.homePens??""));
    setAp(String(m.awayPens??""));
    setPl((m as Match&{place?:string|null}).place??"");
    setDtv(m.date??"");
  },[open,m.id]);

  const save=async()=>{
    try{
      await updateDoc(doc(db,base,"matches",m.id),{place:pl.trim()||null,date:dtv||null});
    }catch{return onErr(t.err)}
    if(h===""&&a===""){onErr("");return setOpen(false)}
    const hn=Number(h),an=Number(a);
    if(h===""||a===""||!Number.isInteger(hn)||!Number.isInteger(an)||hn<0||an<0)return onErr(t.badScore);
    const st=[ha,aa,hp,ap].map(x=>x===""?0:Number(x));
    const e=await closeMatch({all,base,cid,t},m,hn,an,st);
    if(e)return onErr(e);
    setOpen(false);
  };

  return(
    <div className={"mc kc"+(conn?" "+conn:"")+(fin?" fin":"")+(end&&conn?" end":"")}>
      {hdr?<p className="kh">{hdr}</p>:null}
      <div className="kw">
        <button className="mrow" onClick={()=>{
          if(!m.homeId||!m.awayId)return;
          if(owner)onMenu();else onSheet();
        }}>
          <div className="side"><div className="cb"><Crest url={m.homeLogo} name={m.homeName||"?"}/></div><b>{m.homeName||t.tbd}</b></div>
          <div className={"score"+(m.status==="done"||(m.status as string)==="live"?"":" idle")}>
            {m.status==="done"?<><em className="chip">{t.closed}</em><b>{m.homeScore} : {m.awayScore}</b></>
            :(m.status as string)==="live"?<><em className="chip live">{t.live}</em><b>{m.homeScore??0} : {m.awayScore??0}</b></>
            :"⋮"}
          </div>
          <div className="side"><div className="cb"><Crest url={m.awayLogo} name={m.awayName||"?"}/></div><b>{m.awayName||t.tbd}</b></div>
        </button>
        {conn?<i className="lnk" aria-hidden="true"/>:null}
      </div>
      {(pl0||m.date)&&<p className="muted ctr vl">{[pl0,fmtDate(m.date)].filter(Boolean).join(" · ")}</p>}
      {open&&(
        <div className="edit">
          <input type="number" min={0} inputMode="numeric" value={h} onChange={e=>setH(e.target.value)} aria-label={m.homeName}/>
          <span>:</span>
          <input type="number" min={0} inputMode="numeric" value={a} onChange={e=>setA(e.target.value)} aria-label={m.awayName}/>
          <div className="stat">
            <input type="number" min={0} inputMode="numeric" placeholder="0" value={ha} onChange={e=>setHa(e.target.value)} aria-label={t.assists+" "+m.homeName}/>
            <span>{t.assists}</span>
            <input type="number" min={0} inputMode="numeric" placeholder="0" value={aa} onChange={e=>setAa(e.target.value)} aria-label={t.assists+" "+m.awayName}/>
          </div>
          <div className="stat">
            <input type="number" min={0} inputMode="numeric" placeholder="0" value={hp} onChange={e=>setHp(e.target.value)} aria-label={t.penalties+" "+m.homeName}/>
            <span>{t.penalties}</span>
            <input type="number" min={0} inputMode="numeric" placeholder="0" value={ap} onChange={e=>setAp(e.target.value)} aria-label={t.penalties+" "+m.awayName}/>
          </div>
          <div className="dt">
            <input value={pl} placeholder={t.venue} list="lp-places" onChange={e=>setPl(e.target.value)}/>
            <label className="dtl"><span>{t.date}</span><input type="datetime-local" value={dtv} onChange={e=>setDtv(e.target.value)} aria-label={t.date}/></label>
          </div>
          <button className="btn sm" onClick={save}>{t.save}</button>
          <button className="btn sm ghost" onClick={onSheet}>{t.sheetT}</button>
          <button className="btn sm danger" onClick={onDel}>{t.del}</button>
        </div>
      )}
    </div>
  );
}

function AddMatch({
  players,t,onSave,onCancel,onErr
}:{
  players:Player[];t:Record<string,string>;onSave:(h:Player,a:Player,d:string)=>Promise<void>;onCancel:()=>void;onErr:(s:string)=>void;
}){
  const [h,setH]=useState("");
  const [a,setA]=useState("");
  const [d,setD]=useState("");
  const go=()=>{
    const hp=players.find(p=>p.id===h),ap=players.find(p=>p.id===a);
    if(!hp||!ap)return onErr(t.err);
    if(hp.id===ap.id)return onErr(t.same);
    onSave(hp,ap,d).catch(()=>onErr(t.err));
  };
  return(
    <div className="form">
      <label>{t.homeP}
        <select value={h} onChange={e=>setH(e.target.value)}>
          <option value=""/>
          {players.filter(p=>p.id!==a).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
      <label>{t.awayP}
        <select value={a} onChange={e=>setA(e.target.value)}>
          <option value=""/>
          {players.filter(p=>p.id!==h).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
      <label>{t.date}<input type="datetime-local" value={d} onChange={e=>setD(e.target.value)}/></label>
      <div className="acts">
        <button className="btn sm" onClick={go}>{t.save}</button>
        <button className="btn sm ghost" onClick={onCancel}>{t.cancel}</button>
      </div>
    </div>
  );
}
