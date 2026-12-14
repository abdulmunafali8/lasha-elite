import {useMemo,useState} from "react";
import {addDoc,collection,deleteDoc,doc,query,orderBy,updateDoc} from "firebase/firestore";
import {db} from "./firebase";
import {useLive} from "./hooks";
import "./sponsorsPollsStyles";

interface PollItem{
  id:string;kind:"poll"|"voting";title?:string;question?:string;alternatives?:string[];
  players?:string[];visible?:boolean;open?:boolean;showResults?:boolean;multi?:boolean;createdAt?:number
}
const Ico=({d,s=22}:{d:string;s?:number})=><svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg>;
const I={list:"M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",eye:"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6",users:"M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M23 21v-2a4 4 0 0 0-3-3.87"};

export default function Polls({cid,onClose}:{cid:string;onClose:()=>void}){
  const list=useLive<PollItem>(useMemo(()=>query(collection(db,"competitions",cid,"polls"),orderBy("createdAt","desc")),[cid])).d;
  const [addMenu,setAddMenu]=useState(false);
  const [formOpen,setFormOpen]=useState(false);
  const [ed,setEd]=useState<PollItem|null>(null);
  const [kind,setKind]=useState<"poll"|"voting">("poll");
  const [q,setQ]=useState("");
  const [title,setTitle]=useState("");
  const [visible,setVisible]=useState(true);
  const [open,setOpen]=useState(true);
  const [showRes,setShowRes]=useState(true);
  const [multi,setMulti]=useState(false);
  const [alts,setAlts]=useState<string[]>([]);
  const [players,setPlayers]=useState<string[]>([]);
  const [busy,setBusy]=useState(false);

  const startNew=(k:"poll"|"voting")=>{
    setKind(k);setEd(null);setQ("");setTitle("");
    setVisible(true);setOpen(true);setShowRes(true);setMulti(false);
    setAlts([]);setPlayers([]);setAddMenu(false);setFormOpen(true);
  };
  const startEdit=(x:PollItem)=>{
    setKind(x.kind);setEd(x);
    setQ(x.question??"");setTitle(x.title??"");
    setVisible(x.visible!==false);setOpen(x.open!==false);
    setShowRes(x.showResults!==false);setMulti(!!x.multi);
    setAlts(x.alternatives??[]);setPlayers(x.players??[]);
    setAddMenu(false);setFormOpen(true);
  };
  const closeForm=()=>{setFormOpen(false);setEd(null)};

  const save=async()=>{
    setBusy(true);
    try{
      const data:Record<string,unknown>={
        kind,visible,open,showResults:showRes,createdAt:ed?.createdAt??Date.now()
      };
      if(kind==="poll"){
        if(q.trim().length<2){setBusy(false);return}
        data.question=q.trim();
        data.alternatives=alts.map(a=>a.trim()).filter(Boolean);
        data.multi=multi;
      }else{
        if(title.trim().length<2){setBusy(false);return}
        data.title=title.trim();
        data.players=players.map(p=>p.trim()).filter(Boolean);
      }
      if(ed)await updateDoc(doc(db,"competitions",cid,"polls",ed.id),data);
      else await addDoc(collection(db,"competitions",cid,"polls"),data);
      closeForm();
    }finally{setBusy(false);}
  };

  const del=async(x:PollItem)=>{
    if(!confirm("Delete this item?"))return;
    await deleteDoc(doc(db,"competitions",cid,"polls",x.id)).catch(()=>{});
  };

  return(<div className="sp-page">
    <header className="sp-hd">
      <button onClick={onClose}>←</button>
      <h1>Polls</h1>
      <button onClick={()=>setAddMenu(true)}>＋</button>
    </header>

    <div className="sp-body">
      {list.map(x=><div key={x.id} className="sp-item" onClick={()=>startEdit(x)}>
        <div className="g"><b>{x.kind==="poll"?x.question:x.title}</b>
          <small>{x.kind==="poll"?"Poll":"Voting for players"} · {(x.alternatives??x.players??[]).length} items</small>
        </div>
        <button type="button" onClick={e=>{e.stopPropagation();del(x)}}>✕</button>
      </div>)}
    </div>

    {addMenu&&<div className="sp-menu" onClick={()=>setAddMenu(false)}>
      <div className="sp-mcard" onClick={e=>e.stopPropagation()}>
        <h3>Add</h3>
        <button className="sp-opt" onClick={()=>startNew("poll")}>
          <b>Polls</b><small>Users can vote on the alternatives.</small>
        </button>
        <button className="sp-opt" style={{borderBottom:0}} onClick={()=>startNew("voting")}>
          <b>Voting</b><small>Users can vote for players</small>
        </button>
      </div>
    </div>}

    {formOpen&&<div className="sp-menu" onClick={closeForm}>
      <div className="sp-mcard" onClick={e=>e.stopPropagation()}>
        <h3>Edit</h3>
        {kind==="poll"?<>
          <div className="sp-fl" style={{marginBottom:12}}><span>Question</span><input value={q} onChange={e=>setQ(e.target.value)}/></div>
          <div className="sp-line" onClick={()=>{const v=prompt("Add alternative");if(v?.trim())setAlts([...alts,v.trim()])}}>
            <span className="ic"><Ico d={I.list}/></span>Alternatives
          </div>
          {alts.map((a,i)=><div key={i} className="sp-line" style={{fontWeight:600}}>
            <span>• {a}</span>
            <button style={{marginLeft:"auto",background:"none",border:0,color:"#d92d3a"}} onClick={()=>setAlts(alts.filter((_,j)=>j!==i))}>✕</button>
          </div>)}
          <div className="sp-line"><span className="ic"><Ico d={I.eye}/></span>View votes</div>
          <label className="sp-line"><input type="checkbox" checked={visible} onChange={e=>setVisible(e.target.checked)}/>Visible</label>
          <label className="sp-line"><input type="checkbox" checked={showRes} onChange={e=>setShowRes(e.target.checked)}/>Show results</label>
          <label className="sp-line"><input type="checkbox" checked={open} onChange={e=>setOpen(e.target.checked)}/>Voting open</label>
          <label className="sp-line" style={{borderBottom:0}}><input type="checkbox" checked={multi} onChange={e=>setMulti(e.target.checked)}/>Choose more than 1</label>
        </>:<>
          <div className="sp-fl" style={{marginBottom:12}}><span>Title</span><input value={title} onChange={e=>setTitle(e.target.value)}/></div>
          <div className="sp-line"><span className="ic"><Ico d={I.eye}/></span>View votes</div>
          <div className="sp-line" onClick={()=>{const v=prompt("Add player");if(v?.trim())setPlayers([...players,v.trim()])}}>
            <span className="ic"><Ico d={I.users}/></span>Players
          </div>
          {players.map((p,i)=><div key={i} className="sp-line" style={{fontWeight:600}}>
            <span>• {p}</span>
            <button style={{marginLeft:"auto",background:"none",border:0,color:"#d92d3a"}} onClick={()=>setPlayers(players.filter((_,j)=>j!==i))}>✕</button>
          </div>)}
          <label className="sp-line"><input type="checkbox" checked={visible} onChange={e=>setVisible(e.target.checked)}/>Visible</label>
          <label className="sp-line"><input type="checkbox" checked={open} onChange={e=>setOpen(e.target.checked)}/>Voting open</label>
          <label className="sp-line" style={{borderBottom:0}}><input type="checkbox" checked={showRes} onChange={e=>setShowRes(e.target.checked)}/>Show results</label>
        </>}
        <div className="sp-foot"><button className="sp-save" disabled={busy} onClick={save}>{busy?"Saving...":"Save"}</button></div>
      </div>
    </div>}
  </div>);
}
