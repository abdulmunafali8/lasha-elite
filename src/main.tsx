import React,{useEffect,useState} from "react";
import {createRoot} from "react-dom/client";
import Dashboard from "./Dashboard";
import {auth} from "./firebase";
import "./styles.css";

/* Only the home page is in the first download. Every other page is fetched when it is opened.
   After a new deploy an open tab may ask for an old file name: we reload once to get the new files. */
const RELOAD="lasha_chunk_reload";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const lazyRetry=<T extends React.ComponentType<any>>(f:()=>Promise<{default:T}>)=>React.lazy(()=>f().then(m=>{try{sessionStorage.removeItem(RELOAD)}catch{/* private mode */}return m}).catch(e=>{try{if(!sessionStorage.getItem(RELOAD)){sessionStorage.setItem(RELOAD,"1");location.reload();return new Promise<never>(()=>{})}}catch{/* private mode */}throw e}));

const CompetitionPage=lazyRetry(()=>import("./CompetitionPage"));
const Admin=lazyRetry(()=>import("./Admin"));
const Notifications=lazyRetry(()=>import("./Notifications"));
const Settings=lazyRetry(()=>import("./Settings"));
const Auth=lazyRetry(()=>import("./Auth"));
const Profile=lazyRetry(()=>import("./Profile"));
const CreateCompetition=lazyRetry(()=>import("./CreateCompetition"));
const MyTournaments=lazyRetry(()=>import("./MyTournaments"));
const ShortLink=lazyRetry(()=>import("./ShortLink"));
const Terms=lazyRetry(()=>import("./Terms"));
const Privacy=lazyRetry(()=>import("./Privacy"));
const OrganizerPage=lazyRetry(()=>import("./OrganizerPage"));
const Join=lazyRetry(()=>import("./Join"));
const Sponsors=lazyRetry(()=>import("./Sponsors"));
const Polls=lazyRetry(()=>import("./Polls"));

function Loading(){
  return <div role="status" aria-label="Loading" className="lz">
    <style>{".lz{display:grid;place-items:center;min-height:60vh}.lz-m{position:relative;width:68px;height:68px;display:grid;place-items:center;color:inherit}.lz-m img{width:44px;height:44px;border-radius:50%;object-fit:cover}.lz-m:before,.lz-m:after{content:\"\";position:absolute;inset:0;border-radius:50%;border:3px solid rgba(128,138,168,.3)}.lz-m:after{border-color:transparent;border-top-color:#e8bd60;animation:lsp .8s linear infinite}@keyframes lsp{to{transform:rotate(360deg)}}"}</style>
    <div className="lz-m"><img src="./icon-192.png" alt="" width={44} height={44}/></div>
  </div>;
}

/* English is the default language; Hausa is used only if the user picked it */
const isEn=()=>{try{return(localStorage.getItem("lang")||"en")==="en"}catch{return true}};

class Boundary extends React.Component<{children:React.ReactNode},{err:Error|null}>{
  state:{err:Error|null}={err:null};
  static getDerivedStateFromError(err:Error){return{err}}
  componentDidCatch(err:Error,info:React.ErrorInfo){console.error(err,info.componentStack)}
  render(){
    const e=this.state.err;
    if(!e)return this.props.children;
    const en=isEn();
    const stack=(e.stack??"").split("\n").slice(0,6).join("\n");
    return(<div className="app"><div className="pad">
      <h2>{en?"Something went wrong":"Kuskure ya faru"}</h2>
      <p className="muted">{en?"Please take a screenshot of this page and send it to us.":"Ku ɗauki hoton wannan shafin ku turo."}</p>
      <p className="toast" role="alert"><b>{e.name}: {e.message}</b></p>
      <pre style={{whiteSpace:"pre-wrap",fontSize:".75rem",overflowWrap:"anywhere"}}>{stack}</pre>
      <a className="btn" href="#/" onClick={()=>setTimeout(()=>location.reload(),50)}>{en?"Back home":"Koma gida"}</a>
    </div></div>);
  }
}

function Banner(){
  const [m,setM]=useState("");
  useEffect(()=>{
    const f=(e:ErrorEvent)=>{if(!/ResizeObserver/.test(e.message))setM(e.message)};
    const g=(e:PromiseRejectionEvent)=>setM(String((e.reason as {message?:string})?.message??e.reason));
    addEventListener("error",f);
    addEventListener("unhandledrejection",g);
    return()=>{removeEventListener("error",f);removeEventListener("unhandledrejection",g)};
  },[]);
  return m?<p className="toast" role="alert" onClick={()=>setM("")}>{m}</p>:null;
}

function route(h:string){
  const sp=h.match(/^#\/competition\/([^/]+)\/sponsors/);
  if(sp){
    const uid=auth?.currentUser?.uid??"";
    return <Sponsors key={sp[1]} cid={sp[1]} uid={uid} onClose={()=>location.hash=`#/competition/${sp[1]}/settings`}/>;
  }
  const pl=h.match(/^#\/competition\/([^/]+)\/polls/);
  if(pl){
    return <Polls key={pl[1]} cid={pl[1]} onClose={()=>location.hash=`#/competition/${pl[1]}/settings`}/>;
  }
  const og=h.match(/^#\/organizer\/([^/]+)/);if(og)return<OrganizerPage key={og[1]} id={og[1]}/>;
  const jn=h.match(/^#\/join\/([^/]+)/);if(jn)return<Join key={jn[1]} id={jn[1]}/>;
  const sl=h.match(/^#\/c\/([A-Za-z0-9]+)$/);if(sl)return<ShortLink key={sl[1]} code={sl[1].toLowerCase()}/>;
  const st=h.match(/^#\/competition\/([^/]+)\/settings/);if(st)return<Settings key={st[1]} id={st[1]}/>;
  const m=h.match(/^#\/competition\/([^/]+)/);
  if(h==="#/admin")return<Admin/>;
  if(h==="#/notifications")return<Notifications/>;
  if(h==="#/signin")return<Auth/>;
  if(h==="#/me")return<Profile/>;
  if(h==="#/terms")return<Terms/>;
  if(h==="#/privacy")return<Privacy/>;
  if(h==="#/new")return<CreateCompetition/>;
  if(h==="#/organize")return<MyTournaments/>;
  return m?<CompetitionPage key={m[1]} id={m[1]}/>:<Dashboard/>;
}

function App(){
  const [h,setH]=useState(location.hash);
  useEffect(()=>{const f=()=>setH(location.hash);addEventListener("hashchange",f);return()=>removeEventListener("hashchange",f)},[]);
  return<Boundary key={h}><Banner/><React.Suspense fallback={<Loading/>}>{route(h)}</React.Suspense></Boundary>;
}

createRoot(document.getElementById("root")!).render(<App/>);
