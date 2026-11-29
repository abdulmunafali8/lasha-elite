import {useEffect,useRef,useState} from "react";

/* Winner poster: a shareable image for the champion (download / share) */

type Props={name:string;champ:{name:string;logo?:string|null};label:string;year:string;coverUrl?:string;t:Record<string,string>;onClose:()=>void;onMsg:(s:string)=>void};
const SIZES={STORIES:[1080,1920],FEED:[1080,1350],SQUAD:[1080,1080]} as const;
type WK=keyof typeof SIZES;
const THEMES=[{id:"navy",a:"#0b1a3a",b:"#27458f",gold:"#f2c14e"},{id:"green",a:"#05341a",b:"#168a46",gold:"#ffd84d"},{id:"black",a:"#050505",b:"#2c2c2c",gold:"#f5c542"},{id:"royal",a:"#2a0a4a",b:"#6b2fb3",gold:"#ffd166"}] as const;
const FONT="Roboto,Arial,sans-serif";
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const ini=(n:string)=>n.replace(/[^\p{L}\p{N} ]/gu,"").trim().slice(0,2).toUpperCase()||"?";
const save=(blob:Blob,fn:string)=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
const rnd=(seed:number)=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(s:string)=>[...s].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7);
function trophy(x:CanvasRenderingContext2D,cx:number,cy:number,h:number,col:string){
x.save();x.translate(cx,cy);x.scale(h,h);x.fillStyle=col;x.strokeStyle=col;x.lineCap="round";
x.beginPath();x.moveTo(-.34,-.5);x.lineTo(.34,-.5);x.bezierCurveTo(.34,-.05,.2,.08,0,.1);x.bezierCurveTo(-.2,.08,-.34,-.05,-.34,-.5);x.fill();
x.lineWidth=.06;x.beginPath();x.arc(-.34,-.34,.15,Math.PI*.5,Math.PI*1.5);x.stroke();x.beginPath();x.arc(.34,-.34,.15,-Math.PI*.5,Math.PI*.5);x.stroke();
x.fillRect(-.06,.1,.12,.2);x.fillRect(-.2,.3,.4,.07);x.fillRect(-.28,.37,.56,.07);
x.fillStyle="rgba(255,255,255,.35)";x.beginPath();x.moveTo(-.24,-.44);x.lineTo(-.15,-.44);x.bezierCurveTo(-.15,-.15,-.12,-.02,-.05,.03);x.bezierCurveTo(-.2,-.02,-.25,-.2,-.24,-.44);x.fill();x.restore()}

export default function WinnerPoster({name,champ,label,year,coverUrl,t,onClose,onMsg}:Props){
const [wk,setWk]=useState<WK>("STORIES");const [th,setTh]=useState(0);const [cov,setCov]=useState(false);const [showC,setShowC]=useState(true);const [sd,setSd]=useState(false);
const cv=useRef<HTMLCanvasElement>(null);const cache=useRef(new Map<string,HTMLImageElement|null>());
const fn=`${champ.name}-${t.champ}.png`;
const load=(u?:string|null)=>new Promise<HTMLImageElement|null>(res=>{if(!u)return res(null);const k=cache.current;if(k.has(u))return res(k.get(u)??null);const i=new Image();i.crossOrigin="anonymous";i.onload=()=>{k.set(u,i);res(i)};i.onerror=()=>{k.set(u,null);res(null)};i.src=u});
const draw=async(c:HTMLCanvasElement,off:()=>boolean)=>{
const [W,H]=SIZES[wk];const T=THEMES[th];const tt=(H-1080)/840;
const [logo,cover]=await Promise.all([load(champ.logo),cov?load(coverUrl):Promise.resolve(null)]);if(off())return;
c.width=W;c.height=H;const x=c.getContext("2d");if(!x)return;
const crestD=lerp(300,480,tt),crestCY=lerp(430,900,tt);
/* background */
const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,T.a);g.addColorStop(1,T.b);x.fillStyle=g;x.fillRect(0,0,W,H);
if(cover){const s=Math.max(W/cover.width,(H*.55)/cover.height);const w=cover.width*s,h=cover.height*s;x.save();x.globalAlpha=.28;x.drawImage(cover,(W-w)/2,0,w,h);x.restore();const f=x.createLinearGradient(0,H*.1,0,H*.6);f.addColorStop(0,"rgba(0,0,0,0)");f.addColorStop(1,T.a);x.fillStyle=f;x.fillRect(0,0,W,H*.62)}
/* sunburst rays */
x.save();x.translate(W/2,crestCY);const N=28,R=Math.hypot(W,H);for(let i=0;i<N;i++){if(i%2)continue;x.fillStyle="rgba(255,255,255,.055)";x.beginPath();x.moveTo(0,0);x.arc(0,0,R,i*2*Math.PI/N,(i+1)*2*Math.PI/N);x.closePath();x.fill()}x.restore();
const gl=x.createRadialGradient(W/2,crestCY,crestD*.3,W/2,crestCY,crestD*1.5);gl.addColorStop(0,T.gold+"88");gl.addColorStop(1,T.gold+"00");x.fillStyle=gl;x.fillRect(0,0,W,H);
/* confetti */
const r=rnd(hash(champ.name));const cols=[T.gold,"#ffffff",T.gold,"#ffffff99"];
for(let i=0;i<110;i++){const px=r()*W,py=r()*H,s=6+r()*14,a=r()*Math.PI;x.save();x.translate(px,py);x.rotate(a);x.globalAlpha=.25+r()*.55;x.fillStyle=cols[i%cols.length];x.fillRect(-s/2,-s/4,s,s/2);x.restore()}
/* trophy + title */
trophy(x,W/2,lerp(100,215,tt),lerp(130,260,tt),T.gold);
x.textAlign="center";x.textBaseline="alphabetic";x.fillStyle=T.gold;const ts=lerp(66,130,tt);x.font=`900 ${ts}px ${FONT}`;
(x as unknown as {letterSpacing:string}).letterSpacing=`${Math.round(ts*.08)}px`;x.shadowColor="rgba(0,0,0,.35)";x.shadowBlur=18;x.fillText(t.champ.toUpperCase(),W/2,lerp(225,470,tt),W-80);x.shadowBlur=0;
(x as unknown as {letterSpacing:string}).letterSpacing="0px";
/* crest */
const rr=crestD/2;x.save();x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=40;x.fillStyle="#ffffff";x.beginPath();x.arc(W/2,crestCY,rr,0,Math.PI*2);x.fill();x.restore();
x.lineWidth=Math.max(8,crestD*.025);x.strokeStyle=T.gold;x.beginPath();x.arc(W/2,crestCY,rr,0,Math.PI*2);x.stroke();
x.save();x.beginPath();x.arc(W/2,crestCY,rr-4,0,Math.PI*2);x.clip();
if(logo){const s=Math.min(rr*1.5/logo.width,rr*1.5/logo.height);const w=logo.width*s,h=logo.height*s;x.drawImage(logo,W/2-w/2,crestCY-h/2,w,h)}
else{x.fillStyle="#e1e8f7";x.fillRect(W/2-rr,crestCY-rr,2*rr,2*rr);x.fillStyle=T.a;x.font=`900 ${rr*.9}px ${FONT}`;x.textBaseline="middle";x.fillText(ini(champ.name),W/2,crestCY+rr*.04);x.textBaseline="alphabetic"}
x.restore();
/* team name (max 2 lines) */
let ns=lerp(72,120,tt);const maxW=W-120;x.font=`900 ${ns}px ${FONT}`;
const wrap=(sz:number)=>{x.font=`900 ${sz}px ${FONT}`;const ws=champ.name.split(/\s+/);const L:string[]=[];let cur="";for(const w of ws){const nx=cur?cur+" "+w:w;if(x.measureText(nx).width>maxW&&cur){L.push(cur);cur=w}else cur=nx}if(cur)L.push(cur);return L};
let L=wrap(ns);while(L.length>2&&ns>44){ns-=4;L=wrap(ns)}if(L.length>2)L=[L[0],L.slice(1).join(" ")];
x.font=`900 ${ns}px ${FONT}`;x.fillStyle="#ffffff";x.shadowColor="rgba(0,0,0,.4)";x.shadowBlur=14;
let y=crestCY+rr+lerp(55,110,tt);L.forEach((ln,i)=>{y+=ns*.95;x.fillText(ln,W/2,y,maxW);if(i<L.length-1)y+=ns*.15});x.shadowBlur=0;
/* label pill */
const pf=lerp(30,40,tt);x.font=`800 ${pf}px ${FONT}`;const ptxt=label.toUpperCase();const pw=Math.min(W-140,x.measureText(ptxt).width+pf*2.4),ph=pf*1.9;y+=lerp(42,70,tt);
x.fillStyle=T.gold;x.beginPath();x.roundRect(W/2-pw/2,y-ph/2,pw,ph,ph/2);x.fill();x.fillStyle=T.a;x.textBaseline="middle";x.fillText(ptxt,W/2,y+pf*.04,pw-pf);x.textBaseline="alphabetic";
/* competition + year */
y+=ph/2+lerp(50,80,tt);const cs=lerp(34,46,tt);x.font=`700 ${cs}px ${FONT}`;x.fillStyle=T.gold;x.fillText(name,W/2,y,W-120);
if(year){y+=lerp(42,64,tt);x.font=`600 ${cs*.9}px ${FONT}`;x.fillStyle="rgba(255,255,255,.75)";x.fillText(year,W/2,y)}
if(showC){x.font=`700 ${lerp(22,28,tt)}px ${FONT}`;x.fillStyle="rgba(255,255,255,.5)";(x as unknown as {letterSpacing:string}).letterSpacing="6px";x.fillText("LASHA ELITE",W/2,H-lerp(40,70,tt));(x as unknown as {letterSpacing:string}).letterSpacing="0px"}};
useEffect(()=>{let off=false;const c=cv.current;if(c)void draw(c,()=>off);return()=>{off=true}},[wk,th,cov,showC,champ.name,champ.logo,label,year,name]);
const blob=()=>new Promise<Blob|null>(res=>{const c=cv.current;if(!c)return res(null);try{c.toBlob(b=>res(b),"image/png")}catch{res(null)}});
const doOpen=async()=>{const w=window.open("","_blank");const b=await blob();if(!b){w?.close();return onMsg(t.err)}if(w)w.location.href=URL.createObjectURL(b);else save(b,fn);setSd(false)};
const doShare=async()=>{const b=await blob();if(!b)return onMsg(t.err);const f=new File([b],fn,{type:"image/png"});try{if(typeof navigator.canShare==="function"&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:champ.name});else save(b,f.name)}catch{/* an soke */}setSd(false)};
const download=async()=>{const b=await blob();if(!b)return onMsg(t.err);save(b,fn)};
const Ic=({d}:{d:string})=><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
return<div className="exfull"><header className="ch"><div className="chr"><button className="ib" onClick={onClose} aria-label={t.cancel}><Ic d="M19 12H5M12 5l-7 7 7 7"/></button><h1>{t.champ}</h1><button className="ib" onClick={()=>setSd(true)} aria-label={t.share}><Ic d="M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></button></div></header>
<div className="expv"><canvas ref={cv}/></div>
<div className="sform">
<p className="sec dark">{t.exWidth}</p>
<div className="wseg">{(Object.keys(SIZES) as WK[]).map(k=><button key={k} type="button" className={wk===k?"on":""} onClick={()=>setWk(k)}>{wk===k?"✓ ":""}{k}</button>)}</div>
<div className="srow" style={{gap:10,justifyContent:"flex-start"}}>{THEMES.map((o,i)=><button key={o.id} type="button" aria-label={o.id} aria-pressed={th===i} onClick={()=>setTh(i)} style={{width:44,height:44,borderRadius:"50%",border:th===i?"3px solid #f2c14e":"2px solid rgba(128,128,128,.4)",background:`linear-gradient(135deg,${o.a},${o.b})`,cursor:"pointer",padding:0}}/>)}</div>
<label className="srow"><span>{t.cover}</span><input type="checkbox" checked={cov} disabled={!coverUrl} onChange={e=>setCov(e.target.checked)}/></label>
<label className="srow"><span>LASHA ELITE</span><input type="checkbox" checked={showC} onChange={e=>setShowC(e.target.checked)}/></label>
<button className="btn" onClick={download}>{t.exDl}</button></div>
{sd&&<div className="exscrim" onClick={()=>setSd(false)}><div className="shd" role="dialog" onClick={e=>e.stopPropagation()}><button type="button" onClick={doOpen}>{t.exOpen}</button><button type="button" onClick={doShare}>{t.share}</button></div></div>}</div>}
