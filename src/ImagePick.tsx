import {useEffect,useMemo,useRef,useState,ChangeEvent,PointerEvent as RPointerEvent,CSSProperties} from "react";
import {createPortal} from "react-dom";
import {useLang} from "./i18n";

const Ic=({d}:{d:string})=><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
const P={camera:"M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8",gallery:"M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.5h.01",library:"M8 3h12v14H8zM4 7v14h12",back:"M19 12H5M12 5l-7 7 7 7"};

/* Shrink big phone photos so they fit the 2 MB upload limit */
async function shrink(f:File):Promise<File|null>{
if(f.size<=1.5*1024*1024)return f;
try{const bmp=await createImageBitmap(f);const k=Math.min(1,1600/Math.max(bmp.width,bmp.height));
const c=document.createElement("canvas");c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
c.getContext("2d")!.drawImage(bmp,0,0,c.width,c.height);
const b=await new Promise<Blob|null>(r=>c.toBlob(r,"image/jpeg",.85));
return b&&b.size<2*1024*1024?new File([b],f.name.replace(/\.\w+$/,"")+".jpg",{type:"image/jpeg"}):null}catch{return null}}

/* Built-in image library (drawn on a canvas, no external files) */
const PAL:[string,string][]=[["#10224d","#f2c14e"],["#b3261e","#ffffff"],["#16a34a","#ffffff"],["#2a4a8f","#ffffff"],["#111827","#f2c14e"],["#7c3aed","#ffffff"],["#ea580c","#ffffff"],["#0891b2","#ffffff"],["#be185d","#ffffff"],["#ca8a04","#111827"],["#475569","#ffffff"],["#0f766e","#f2c14e"]];
const COV:[string,string][]=[["#0b3d2e","#16a34a"],["#10224d","#2a4a8f"],["#3b0764","#7c3aed"],["#7f1d1d","#dc2626"],["#042f2e","#0891b2"],["#1f2937","#6b7280"],["#78350f","#ca8a04"],["#14532d","#65a30d"]];
function star(c:CanvasRenderingContext2D,x:number,y:number,r:number){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5;const rr=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();c.fill()}
function drawLogo(i:number,s:number){const cv=document.createElement("canvas");cv.width=cv.height=s;const c=cv.getContext("2d")!;const [a,b]=PAL[i%PAL.length];c.scale(s/400,s/400);
c.fillStyle=a;c.fillRect(0,0,400,400);const m=i%3;
if(m===1){c.fillStyle="rgba(255,255,255,.14)";for(let x=0;x<400;x+=80)c.fillRect(x,0,40,400)}
if(m===2){c.fillStyle="rgba(255,255,255,.14)";c.beginPath();c.moveTo(0,0);c.lineTo(400,0);c.lineTo(0,400);c.closePath();c.fill()}
c.strokeStyle=b;c.lineWidth=14;c.beginPath();c.arc(200,200,150,0,Math.PI*2);c.stroke();
c.fillStyle=b;star(c,200,206,95);return cv}
function drawCover(i:number,w:number){const h=Math.round(w/3);const cv=document.createElement("canvas");cv.width=w;cv.height=h;const c=cv.getContext("2d")!;const [a,b]=COV[i%COV.length];
const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h);
c.fillStyle="rgba(255,255,255,.07)";for(let x=-h;x<w;x+=h/2){c.beginPath();c.moveTo(x,h);c.lineTo(x+h/4,h);c.lineTo(x+h/4+h,0);c.lineTo(x+h,0);c.closePath();c.fill()}
c.strokeStyle="rgba(255,255,255,.35)";c.lineWidth=Math.max(2,w/300);c.beginPath();c.arc(w/2,h/2,h*.3,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();return cv}


/* Phone-style crop editor: aspect ratios, drag corners, move, rotate, reset */
type Rc={x:number;y:number;w:number;h:number};
const RAT:[string,number|null][]=[["1:1",1],["3:4",3/4],["Original",null],["3:2",3/2],["16:9",16/9]];
const CI={x:"M5 5l14 14M19 5L5 19",ok:"M5 12.5l4.5 4.5L19 7.5",crop:"M6 2v14h14M2 6h14v14",rot:"M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7",fit:"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"};
function Cropper({src,round,onCancel,onDone}:{src:string;round:boolean;onCancel:()=>void;onDone:(f:File)=>void}){
const ratios:[string,number|null][]=round?RAT:[["3:1",3],...RAT];
const [ri,setRi]=useState(0);const r=ratios[ri][1];
const cvRef=useRef<HTMLCanvasElement|null>(null);const orig=useRef<HTMLImageElement|null>(null);
const [pic,setPic]=useState<{url:string;w:number;h:number}|null>(null);
const [rc,setRc]=useState<Rc>({x:0,y:0,w:1,h:1});
const stage=useRef<HTMLDivElement>(null);const [box,setBox]=useState({w:300,h:400});
const drag=useRef<{m:"move"|"rs";ax:number;ay:number;ox:number;oy:number}|null>(null);
const sync=(c:HTMLCanvasElement)=>{cvRef.current=c;setPic({url:c.toDataURL("image/jpeg",.92),w:c.width,h:c.height})};
const build=(i:HTMLImageElement)=>{const k=Math.min(1,2000/Math.max(i.naturalWidth,i.naturalHeight));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(i.naturalWidth*k));c.height=Math.max(1,Math.round(i.naturalHeight*k));
const x=c.getContext("2d")!;x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);sync(c)};
useEffect(()=>{const i=new Image();i.onload=()=>{orig.current=i;build(i)};i.src=src},[src]);
useEffect(()=>{const el=stage.current;if(!el)return;const m=()=>{const q=el.getBoundingClientRect();setBox({w:q.width,h:q.height})};m();
if(typeof ResizeObserver==="undefined"){window.addEventListener("resize",m);return()=>window.removeEventListener("resize",m)}
const ro=new ResizeObserver(m);ro.observe(el);return()=>ro.disconnect()},[]);
useEffect(()=>{if(!pic)return;const ia=pic.w/pic.h;
if(r==null)setRc({x:0,y:0,w:1,h:1});
else if(r>=ia){const h=ia/r;setRc({x:0,y:(1-h)/2,w:1,h})}
else{const w=r/ia;setRc({x:(1-w)/2,y:0,w,h:1})}},[pic,ri]);
const kf=pic?Math.min(box.w/pic.w,box.h/pic.h)*.94:1;
const B=pic?{x:(box.w-pic.w*kf)/2,y:(box.h-pic.h*kf)/2,w:pic.w*kf,h:pic.h*kf}:{x:0,y:0,w:1,h:1};
const R={x:B.x+rc.x*B.w,y:B.y+rc.y*B.h,w:rc.w*B.w,h:rc.h*B.h};
const put=(q:Rc)=>setRc({x:(q.x-B.x)/B.w,y:(q.y-B.y)/B.h,w:q.w/B.w,h:q.h/B.h});
const cl=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v));
const pos=(e:RPointerEvent)=>{const q=stage.current!.getBoundingClientRect();return{px:e.clientX-q.left,py:e.clientY-q.top}};
const down=(e:RPointerEvent)=>{if(!pic)return;const {px,py}=pos(e);const H=34;let d:typeof drag.current=null;
for(const [cx,cy] of [[R.x,R.y],[R.x+R.w,R.y],[R.x,R.y+R.h],[R.x+R.w,R.y+R.h]]){if(Math.hypot(px-cx,py-cy)<H){d={m:"rs",ax:cx===R.x?R.x+R.w:R.x,ay:cy===R.y?R.y+R.h:R.y,ox:0,oy:0};break}}
if(!d&&px>R.x&&px<R.x+R.w&&py>R.y&&py<R.y+R.h)d={m:"move",ax:0,ay:0,ox:px-R.x,oy:py-R.y};
if(d){drag.current=d;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)}};
const move=(e:RPointerEvent)=>{const d=drag.current;if(!d)return;const {px,py}=pos(e);
if(d.m==="move"){put({x:cl(px-d.ox,B.x,B.x+B.w-R.w),y:cl(py-d.oy,B.y,B.y+B.h-R.h),w:R.w,h:R.h});return}
const cx=cl(px,B.x,B.x+B.w),cy=cl(py,B.y,B.y+B.h);const sx=cx>=d.ax?1:-1,sy=cy>=d.ay?1:-1;
let w=Math.abs(cx-d.ax),h=Math.abs(cy-d.ay);
if(r!=null){w=Math.max(w,h*r);h=w/r;const mw=sx>0?B.x+B.w-d.ax:d.ax-B.x,mh=sy>0?B.y+B.h-d.ay:d.ay-B.y;const k=Math.min(1,mw/w,mh/h);w*=k;h*=k;if(w<40){w=40;h=40/r}}
else{w=Math.max(w,40);h=Math.max(h,40)}
put({x:sx>0?d.ax:d.ax-w,y:sy>0?d.ay:d.ay-h,w,h})};
const up=()=>{drag.current=null};
const rotate=()=>{const s=cvRef.current;if(!s)return;const c=document.createElement("canvas");c.width=s.height;c.height=s.width;const x=c.getContext("2d")!;x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(s,0,0);sync(c)};
const reset=()=>{if(orig.current)build(orig.current)};
const save=async()=>{const s=cvRef.current;if(!s)return;const sx=rc.x*s.width,sy=rc.y*s.height,sw=rc.w*s.width,sh=rc.h*s.height;
const m=round?1024:1600;const k=Math.min(1,m/Math.max(sw,sh));const cw=Math.max(1,Math.round(sw*k)),ch=Math.max(1,Math.round(sh*k));
const c=document.createElement("canvas");c.width=cw;c.height=ch;const x=c.getContext("2d")!;x.fillStyle="#fff";x.fillRect(0,0,cw,ch);x.drawImage(s,sx,sy,sw,sh,0,0,cw,ch);
let b=await new Promise<Blob|null>(res=>c.toBlob(res,round?"image/png":"image/jpeg",.9));let ext=round?"png":"jpg";
if(b&&b.size>1.8*1024*1024){b=await new Promise<Blob|null>(res=>c.toBlob(res,"image/jpeg",.85));ext="jpg"}
if(b)onDone(new File([b],"crop."+ext,{type:b.type}))};
const ib:CSSProperties={background:"none",border:0,color:"#fff",padding:10,display:"grid",placeItems:"center",cursor:"pointer"};
const corner=(l:boolean,tp:boolean):CSSProperties=>({position:"absolute",width:22,height:22,[l?"left":"right"]:-3,[tp?"top":"bottom"]:-3,borderStyle:"solid",borderColor:"#fff",borderWidth:0,[tp?"borderTopWidth":"borderBottomWidth"]:4,[l?"borderLeftWidth":"borderRightWidth"]:4} as CSSProperties);
const line=(o:CSSProperties):CSSProperties=>({position:"absolute",background:"rgba(255,255,255,.45)",...o});
return createPortal(<div role="dialog" style={{position:"fixed",inset:0,zIndex:95,background:"#000",display:"flex",flexDirection:"column",color:"#fff",userSelect:"none"}}>
<div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"calc(env(safe-area-inset-top,0px) + 8px) 10px 8px"}}>
<button type="button" style={ib} aria-label="Cancel" onClick={onCancel}><Ic d={CI.x}/></button>
<b style={{fontSize:"1.15rem",flex:1,marginLeft:10}}>Crop Image</b>
<button type="button" style={ib} aria-label="Save" onClick={save}><Ic d={CI.ok}/></button></div>
<div ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{flex:1,position:"relative",touchAction:"none",overflow:"hidden"}}>
{pic&&<img src={pic.url} alt="" draggable={false} style={{position:"absolute",left:B.x,top:B.y,width:B.w,height:B.h,maxWidth:"none",pointerEvents:"none"}}/>}
{pic&&<div style={{position:"absolute",left:R.x,top:R.y,width:R.w,height:R.h,boxShadow:"0 0 0 9999px rgba(0,0,0,.6)",border:"1px solid rgba(255,255,255,.8)",boxSizing:"border-box"}}>
<i style={line({left:"33.33%",top:0,bottom:0,width:1})}/><i style={line({left:"66.66%",top:0,bottom:0,width:1})}/><i style={line({top:"33.33%",left:0,right:0,height:1})}/><i style={line({top:"66.66%",left:0,right:0,height:1})}/>
{round&&r===1&&<i style={{position:"absolute",inset:0,borderRadius:"50%",border:"2px dashed rgba(255,255,255,.7)"}}/>}
<i style={corner(true,true)}/><i style={corner(false,true)}/><i style={corner(true,false)}/><i style={corner(false,false)}/></div>}</div>
<div style={{background:"#fff",borderRadius:"24px 24px 0 0",padding:"14px 6px 12px",display:"flex",justifyContent:"space-around",color:"var(--navy,#10224d)"}}>
{ratios.map(([n],i)=><button key={n} type="button" onClick={()=>setRi(i)} style={{background:"none",border:0,font:"inherit",fontWeight:800,fontSize:"1.05rem",padding:"6px 8px",cursor:"pointer",color:i===ri?"#e8890c":"inherit",display:"grid",justifyItems:"center",gap:6}}>{n}<span style={{width:7,height:7,borderRadius:"50%",background:i===ri?"#e8890c":"transparent"}}/></button>)}</div>
<div style={{background:"#1d2127",display:"flex",justifyContent:"space-around",padding:"12px 0 calc(env(safe-area-inset-bottom,0px) + 12px)"}}>
<span style={{...ib,color:"#e8890c",gap:4,fontWeight:700,fontSize:".95rem"}}><Ic d={CI.crop}/>Crop</span>
<button type="button" style={ib} aria-label="Rotate" onClick={rotate}><Ic d={CI.rot}/></button>
<button type="button" style={ib} aria-label="Reset" onClick={reset}><Ic d={CI.fit}/></button></div>
</div>,document.body)}

export default function ImagePick({label,hint,file,onFile,onErr,current,round}:{label:string;hint:string;file:File|null;onFile:(f:File|null)=>void;onErr:(s:string)=>void;current?:string;round?:boolean}){
const {t}=useLang();
const [url,setUrl]=useState<string|undefined>(current);const [crop,setCrop]=useState<string|null>(null);const [open,setOpen]=useState(false);const [lib,setLib]=useState(false);const [clubs,setClubs]=useState<{n:string;u:string}[]>([]);
const cam=useRef<HTMLInputElement>(null);const gal=useRef<HTMLInputElement>(null);
useEffect(()=>{if(!file){setUrl(current);return}const u=URL.createObjectURL(file);setUrl(u);return()=>URL.revokeObjectURL(u)},[file,current]);
const n=round?PAL.length:COV.length;
const thumbs=useMemo(()=>lib?Array.from({length:n},(_,i)=>(round?drawLogo(i,120):drawCover(i,360)).toDataURL("image/png")):[],[lib,round,n]);
useEffect(()=>{if(lib&&round&&!clubs.length)void import("./teamLogos").then(m=>setClubs(m.CLUBS))},[lib,round,clubs.length]);
const done=()=>{setOpen(false);setLib(false)};
const pickClub=(u:string)=>{const im=new Image();im.onload=()=>{const S=256,c=document.createElement("canvas");c.width=c.height=S;const x=c.getContext("2d")!;x.fillStyle="#fff";x.fillRect(0,0,S,S);x.imageSmoothingQuality="high";const k=Math.min(S*.8/im.width,S*.8/im.height);const w=im.width*k,h=im.height*k;x.drawImage(im,(S-w)/2,(S-h)/2,w,h);c.toBlob(b=>{if(b){onFile(new File([b],"club.png",{type:"image/png"}));done()}},"image/png")};im.src=u};
const pick=async(e:ChangeEvent<HTMLInputElement>)=>{const f=e.target.files?.[0];e.target.value="";if(!f)return;
if(!f.type.startsWith("image/")){onErr("imgBad");return}const g=await shrink(f);if(!g){onErr("imgBad");return}done();setCrop(URL.createObjectURL(g))};
const closeCrop=()=>{if(crop)URL.revokeObjectURL(crop);setCrop(null)};
const pickLib=(i:number)=>(round?drawLogo(i,400):drawCover(i,1200)).toBlob(b=>{if(b){onFile(new File([b],"library.png",{type:"image/png"}));done()}},"image/png");
return(<>
<button type="button" className={"ipick"+(round?" r":"")} aria-label={label} style={url?{backgroundImage:`url(${url})`}:undefined} onClick={()=>setOpen(true)}>{!url&&<span>＋<br/>{label}<br/><small>{hint}</small></span>}</button>
<input ref={cam} type="file" accept="image/*" capture="environment" hidden onChange={pick}/>
<input ref={gal} type="file" accept="image/*" hidden onChange={pick}/>
{crop&&<Cropper src={crop} round={!!round} onCancel={closeCrop} onDone={f=>{closeCrop();onFile(f)}}/>}
{open&&createPortal(<div className="idlg-wrap" onClick={done}><div className="idlg" role="dialog" aria-label={t.selImg} onClick={e=>e.stopPropagation()}>
{!lib?<><h3>{t.selImg}</h3>
<button type="button" className="irow" onClick={()=>cam.current?.click()}><Ic d={P.camera}/><span>{t.camera}</span></button>
<button type="button" className="irow" onClick={()=>gal.current?.click()}><Ic d={P.gallery}/><span>{t.gallery}</span></button>
<button type="button" className="irow" onClick={()=>setLib(true)}><Ic d={P.library}/><span>{t.imgLib}</span></button></>
:<><div className="ihead"><button type="button" className="irow" aria-label="Back" onClick={()=>setLib(false)}><Ic d={P.back}/></button><h3>{t.imgLib}</h3></div>
<div className={"igrid"+(round?"":" wide")}>{round&&clubs.map(c=><button key={c.n} type="button" className="ith r" aria-label={c.n} title={c.n} onClick={()=>pickClub(c.u)}><img src={c.u} alt={c.n} style={{objectFit:"contain",padding:"14%",background:"#fff",boxSizing:"border-box"}}/></button>)}{thumbs.map((u,i)=><button key={i} type="button" className={"ith"+(round?" r":" wide")} onClick={()=>pickLib(i)}><img src={u} alt=""/></button>)}</div></>}
</div></div>,document.body)}
</>)}
