import {useEffect,useRef,useState} from "react";
import {useBack} from "./useBack";
import {Stage,Round,Match,Player} from "./types";import {standings} from "./standings";
type Props={name:string;stages:Stage[];rounds:Round[];matches:Match[];stageId:string;roundId:string;color?:string;coverUrl?:string;t:Record<string,string>;onClose:()=>void;onMsg:(s:string)=>void;kind?:"matches"|"table";players?:Player[];gid?:string;groupName?:string};
type Lg={homeLogo?:string|null;awayLogo?:string|null};
const SIZES={STORIES:[1080,1920],SQUAD:[1080,1080],FEED:[1080,1350],DYNAMIC:[1080,0]} as const;
type WK=keyof typeof SIZES;
const FONT="Roboto,Arial,sans-serif";
const IC={print:"M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M6 14h12v7H6z",image:"M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01",excel:"M4 4h16v16H4zM4 12h16M12 4v16",text:"M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",html:"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",back:"M19 12H5M12 5l-7 7 7 7",share:"M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4"};
const Ic=({d}:{d:string})=><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
const abbr=(n:string)=>n.replace(/[^\p{L}\p{N} ]/gu,"").trim().slice(0,3).toUpperCase()||"?";
const score=(m:Match)=>m.status==="done"?`${m.homeScore} - ${m.awayScore}`:"x";
const esc=(s:unknown)=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c] as string));
const save=(blob:Blob,fn:string)=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
const crest=(x:CanvasRenderingContext2D,cx:number,cy:number,r:number,nm:string,im:HTMLImageElement|null)=>{
if(im){const s=Math.min(2*r*1.1/im.width,2*r*1.1/im.height);const w=im.width*s,h=im.height*s;x.drawImage(im,cx-w/2,cy-h/2,w,h);return}
x.save();x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.closePath();x.clip();x.fillStyle="#e1e8f7";x.fillRect(cx-r,cy-r,2*r,2*r);
x.fillStyle="#10224d";x.font=`800 ${Math.round(r*0.8)}px ${FONT}`;x.textAlign="center";x.textBaseline="middle";x.fillText(abbr(nm).slice(0,2),cx,cy);x.restore()};

const XCSS=`
html body .exfull.exdk{background:#001524 !important;color:#fff}
.exdk .xin{max-width:520px;margin:0 auto;padding:14px 14px calc(30px + env(safe-area-inset-bottom,0px))}
.exdk .xpv{position:relative;width:100%;aspect-ratio:1;background:#404b55;display:flex;align-items:center;justify-content:center;overflow:hidden}
.exdk .xpv canvas{max-width:100%;max-height:100%;width:auto;height:auto;display:block}
.exdk .xpv .xsp{position:absolute}
.xsp{display:block;width:38px;height:38px;border-radius:50%;border:4px solid transparent;border-top-color:#fff;border-right-color:#fff;animation:xsp .8s linear infinite}
@keyframes xsp{to{transform:rotate(360deg)}}
.exdk .xh{margin:16px 0 10px;font-weight:800}
.exdk .xsel{width:100%;height:52px;border:1px solid #26385c !important;border-radius:5px;background:#001524 !important;color:#fff !important;padding:0 12px;font:inherit;font-size:1rem}
.exdk .xw{padding-left:54px}
.exdk .xw>div{display:flex;flex-wrap:wrap;gap:8px}
html body .exdk .xw button{height:38px;padding:0 16px;border-radius:8px;border:1px solid #888 !important;background:#fff !important;color:#222 !important;font:inherit;font-weight:700;font-size:.85rem}
html body .exdk .xw button.on{background:#111c38 !important;border-color:#1d3066 !important;color:#8ea6e8 !important}
.exdk input[type=checkbox]{width:18px;height:18px;flex:none;accent-color:#fff}
.exdk .xt{display:flex;align-items:center;gap:14px;padding:22px 0 6px 14px}
.exdk .xt label{position:relative;flex:1;min-width:0}
.exdk .xt label span{position:absolute;top:-8px;left:10px;font-size:.75rem;color:#c5cee4}
.exdk .xt label input{width:100%;box-sizing:border-box;height:44px;border:1px solid #4a5775 !important;border-radius:6px;background:#111c38 !important;color:#fff !important;padding:6px 12px 0;font:inherit;font-size:1rem}
.exdk .xr{position:relative;display:flex;align-items:center;gap:12px;height:40px;padding:0 4px;border-bottom:1px solid #8a93a8;font-weight:600;font-size:.9rem}
.exdk .xr b{margin-left:4px}.exdk .xr i{width:10px;height:10px}
.exdk .xr input{position:absolute;inset:0;width:100%;height:100%;opacity:0}
.exdk .xc{display:flex;align-items:center;justify-content:space-between;height:56px;padding:0 30px 0 16px;border-bottom:1px solid #8a93a8}
.exdk .xdl{display:block;width:100%;height:48px;margin-top:20px;border:0;border-radius:24px;background:#14275b;color:#fff;font:inherit;font-weight:800}
.exdk .xdl:disabled{opacity:.5}
.xdg{display:grid;justify-items:center;gap:10px;width:min(68vw,300px);padding:28px 20px;border-radius:24px;background:#111c38;color:#fff}
.xdg button{height:40px;padding:0 22px;border:0;border-radius:20px;background:#16286b;color:#fff;font:inherit;font-weight:600}
.xdg button.no{background:#ff5252}
`;
export default function ExportMatches({name,stages,rounds,matches,stageId,roundId,coverUrl,t,onClose,onMsg,kind="matches",players,gid,groupName}:Props){
const [step,setStep]=useState<"menu"|"scope"|"image">("menu");const [scope,setScope]=useState<"stage"|"round">(roundId?"round":"stage");
const [wk,setWk]=useState<WK>("DYNAMIC");const [showT,setShowT]=useState(true);const [tt,setTt]=useState(name);const [showR,setShowR]=useState(true);const [rt,setRt]=useState("");
const [sd,setSd]=useState(false);const [ty,setTy]=useState<"1"|"2"|"3"|"4">("1");const [bg,setBg]=useState(kind==="table"?"#15275a":"#ffffff");const [cov,setCov]=useState(false);const [ab,setAb]=useState(false);
const [col2,setCol2]=useState("#eaf3fa");const [compact,setCompact]=useState(false);const [ready,setReady]=useState(false);
useBack(sd,()=>setSd(false));
const cv=useRef<HTMLCanvasElement>(null);const cache=useRef(new Map<string,HTMLImageElement|null>());
const stage=stages.find(s=>s.id===stageId);const round=rounds.find(r=>r.id===roundId);
const rn=(rid:string)=>rounds.find(r=>r.id===rid)?.name??"";const ri=(rid:string)=>rounds.findIndex(r=>r.id===rid);
const all=matches.filter(m=>m.stageId===stageId).sort((a,b)=>ri(a.roundId)-ri(b.roundId));
const list=scope==="round"?all.filter(m=>m.roundId===roundId):all;
const rows=kind==="table"?standings((players??[]).filter(p=>!gid||p.groupId===gid),all.filter(m=>!gid||m.groupId===gid)):[];
const label=kind==="table"?[stage?.name,groupName].filter(Boolean).join(" · "):scope==="round"?round?.name??"":stage?.name??"";
const HEAD=["Pts","MP","W","D","L","F","A","GD","%"];const nums=(r:(typeof rows)[number])=>[r.pts,r.mp,r.w,r.d,r.l,r.gf,r.ga,r.gd,r.mp?Math.round(r.pts/(r.mp*3)*100):0];
const tableRows=()=>`<meta charset="utf-8"><table border="1" cellpadding="6" style="border-collapse:collapse;font-family:sans-serif"><caption><b>${esc(name)} - ${esc(label)}</b></caption><tr><th>#</th><th>Team</th>${HEAD.map(h=>`<th>${h}</th>`).join("")}</tr>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td>${nums(r).map(v=>`<td align="center">${v}</td>`).join("")}</tr>`).join("")}</table>`;
useEffect(()=>{setRt(label)},[label]);
const table=()=>kind==="table"?tableRows():`<meta charset="utf-8"><table border="1" cellpadding="6" style="border-collapse:collapse;font-family:sans-serif"><caption><b>${esc(name)} - ${esc(stage?.name)}</b></caption><tr><th>${esc(t.round)}</th><th>${esc(t.homeP)}</th><th>Score</th><th>${esc(t.awayP)}</th></tr>${all.map(m=>`<tr><td>${esc(rn(m.roundId))}</td><td>${esc(m.homeName)}</td><td align="center">${esc(score(m))}</td><td>${esc(m.awayName)}</td></tr>`).join("")}</table>`;
const doPrint=()=>{const f=document.createElement("iframe");f.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0";document.body.appendChild(f);const d=f.contentWindow?.document;if(!d)return;d.open();d.write(`<!doctype html><title>${esc(name)}</title>${table()}`);d.close();setTimeout(()=>{f.contentWindow?.focus();f.contentWindow?.print();setTimeout(()=>f.remove(),3000)},300);onClose()};
const doExcel=()=>{save(new Blob([table()],{type:"application/vnd.ms-excel"}),`${name}.xls`);onClose()};
const doText=()=>{if(kind==="table"){const o=[name,label,"",["#","Team",...HEAD].join("\t")];rows.forEach((r,i)=>o.push([i+1,r.name,...nums(r)].join("\t")));save(new Blob([o.join("\n")],{type:"text/plain;charset=utf-8"}),`${name}.txt`);onClose();return}let cur="";const out=[name,stage?.name??"",""];all.forEach(m=>{if(m.roundId!==cur){cur=m.roundId;out.push(`# ${rn(cur)}`)}out.push(`${m.homeName} ${score(m)} ${m.awayName}`)});save(new Blob([out.join("\n")],{type:"text/plain;charset=utf-8"}),`${name}.txt`);onClose()};
const doHtml=async()=>{try{await navigator.clipboard.writeText(table());onMsg(t.exCopied)}catch{prompt("HTML",table())}onClose()};
const load=(u?:string|null)=>new Promise<HTMLImageElement|null>(res=>{if(!u)return res(null);const k=cache.current;if(k.has(u))return res(k.get(u)??null);const i=new Image();i.crossOrigin="anonymous";i.onload=()=>{k.set(u,i);res(i)};i.onerror=()=>{k.set(u,null);res(null)};i.src=u});
const drawStyled=async(c:HTMLCanvasElement,off:()=>boolean)=>{
const [CW,CH]=SIZES[wk];const n=rows.length;
const covImg=cov?await load(coverUrl):null;const imgs=await Promise.all(rows.map(r=>load(r.logoUrl)));
if(off())return;
const v=ty;const yr=new Date().getFullYear();const season=`${yr}/${yr+1}`;
const form=new Map<string,string[]>();
for(const m of all){if(m.status!=="done"||m.homeScore==null||m.awayScore==null)continue;if(gid&&m.groupId!==gid)continue;
const h=m.homeScore,a=m.awayScore;const put=(id:string,r:string)=>{const l=form.get(id)??[];l.push(r);form.set(id,l)};put(m.homeId,h>a?"W":h===a?"D":"L");put(m.awayId,a>h?"W":a===h?"D":"L")}
const TH=({"2":{bg0:"#0a0a10",bg1:"#240609",hd0:"#e3131b",hd1:"#9b0b11",row:["#ffffff","#eef0f4"],txt:"#111111",pts:"#0d0d14",ptsTxt:"#ffffff",title:"#ffffff",sub:"#ffffff",foot0:"#e3131b",foot1:"#7d090f",tag:"#ffffff"},
"3":{bg0:"#1a0638",bg1:"#43107a",hd0:"#4b13a0",hd1:"#2a0a63",row:["#ffffff","#f3effc"],txt:"#14102a",pts:"#3a0e8a",ptsTxt:"#ffffff",title:"#ffffff",sub:"#f6c431",foot0:"#3a0e8a",foot1:"#c2188f",tag:"#f6c431"},
"4":{bg0:"#040a30",bg1:"#0b2fb0",hd0:"#0a1a63",hd1:"#0a1a63",row:["#0a1450","#0f1c66"],txt:"#ffffff",pts:"",ptsTxt:"#ffe600",title:"#ffd23a",sub:"#ffffff",foot0:"#070f45",foot1:"#070f45",tag:"#ffd23a"}} as Record<string,{bg0:string;bg1:string;hd0:string;hd1:string;row:string[];txt:string;pts:string;ptsTxt:string;title:string;sub:string;foot0:string;foot1:string;tag:string}>)[v];
const ZC:Record<string,string>={a:v==="4"?"#1fae3a":"#1565ff",b:v==="4"?"#1e5bff":"#f4cf00",r:"#e41d27"};
const zone=(i:number)=>n>=16?(i<4?"a":i<6?"b":i>=n-3?"r":""):n>=8?(i<2?"a":i>=n-2?"r":""):(i<1?"a":"");
const ZL:Record<string,string>={a:"Qualification",b:"Next places",r:"Relegation Zone"};
const HH=v==="3"?340:300,hdr=64,legH=72,footH=100,tabTop=HH+20;
const pitch=CH?Math.max(40,Math.min(64,Math.floor((CH-tabTop-hdr-legH-footH-10)/Math.max(n,1)))):56;
const H=Math.max(CH,Math.ceil(tabTop+hdr+Math.max(n,1)*pitch+legH+footH+10));c.width=CW;c.height=H;
const x=c.getContext("2d");if(!x)return;
const lg=(y0:number,y1:number,a:string,b:string)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const rr=(a:number,b:number,w:number,h:number,r:number)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)};
x.fillStyle=lg(0,H,TH.bg0,TH.bg1);x.fillRect(0,0,CW,H);
x.globalAlpha=0.16;x.fillStyle=v==="4"?"#4aa3ff":v==="3"?"#b05cff":"#ff2b36";x.beginPath();x.arc(CW*0.15,HH*0.3,260,0,Math.PI*2);x.fill();x.beginPath();x.arc(CW*0.9,HH*0.2,220,0,Math.PI*2);x.fill();x.globalAlpha=1;
if(covImg){const k2=Math.max(CW/covImg.width,HH/covImg.height);const w=covImg.width*k2,h=covImg.height*k2;x.save();x.beginPath();x.rect(0,0,CW,HH);x.clip();x.drawImage(covImg,(CW-w)/2,(HH-h)/2,w,h);x.fillStyle="rgba(0,0,0,0.55)";x.fillRect(0,0,CW,HH);x.restore()}
x.textAlign="center";x.textBaseline="middle";
const fit=(txt:string,st:string,max:number,w:number)=>{let f=max;x.font=`${st} ${f}px ${FONT}`;while(x.measureText(txt).width>w&&f>30){f-=4;x.font=`${st} ${f}px ${FONT}`}return f};
const T0=tt.toUpperCase();
if(v==="2"){if(showT){fit(T0,"italic 900",100,CW-90);x.fillStyle=TH.title;x.fillText(T0,CW/2,HH*0.4,CW-90)}
x.fillStyle="#e3131b";x.fillRect(60,HH*0.72,200,5);x.fillRect(CW-260,HH*0.72,200,5);x.fillStyle=TH.sub;x.font=`italic 800 56px ${FONT}`;x.fillText(`Season ${season}`,CW/2,HH*0.72)}
else if(v==="3"){if(showT){fit(T0,"900",86,CW-90);x.fillStyle=TH.title;x.fillText(T0,CW/2,HH*0.3,CW-90)}
x.fillStyle=TH.sub;x.font=`900 76px ${FONT}`;x.fillText(season,CW/2,HH*0.6);x.fillStyle=TH.tag;x.font=`italic 600 36px ${FONT}`;x.fillText("Dream • Compete • Win",CW/2,HH*0.79)}
else{if(showT){fit(T0,"italic 900",92,CW-90);x.fillStyle=TH.title;x.fillText(T0,CW/2,HH*0.38,CW-90)}
x.fillStyle="#0a1560";rr(CW/2-330,HH*0.62,660,84,42);x.fill();x.fillStyle="#ffffff";x.font=`italic 800 50px ${FONT}`;x.fillText(`SEASON ${yr}/${yr+1}`,CW/2,HH*0.62+42)}
if(showR&&rt){x.fillStyle="rgba(255,255,255,0.85)";x.font=`600 28px ${FONT}`;x.fillText(rt.toUpperCase(),CW/2,HH-18,CW-80)}
const left=v==="4"?30:20;const R=CW-left;
const lab=v==="4"?["Pts","MP","W","D","L","F","A","GD","%"]:["MP","W","D","L","GF","GA","GD"];
const posW=v==="4"?90:76,clubW=v==="4"?300:270;const numStart=left+posW+clubW;
const nc=v==="4"?9:7;const colW=v==="4"?(R-numStart)/9:62;
const ptsX=numStart+7*colW,ptsW=86,lastX=ptsX+ptsW;
x.fillStyle=lg(tabTop,tabTop+hdr,TH.hd0,TH.hd1);x.fillRect(left,tabTop,R-left,hdr);
x.fillStyle="#ffffff";x.font=`800 26px ${FONT}`;x.textAlign="center";
x.fillText(v==="4"?"RANK":"Pos",left+posW/2,tabTop+hdr/2);x.textAlign="left";x.fillText(v==="4"?"TEAM":"Club",left+posW+16,tabTop+hdr/2);x.textAlign="center";
lab.forEach((h,j)=>x.fillText(h,numStart+colW*(j+0.5),tabTop+hdr/2));
if(v!=="4"){x.fillText("Pts",ptsX+ptsW/2,tabTop+hdr/2);x.fillText("Last 5",lastX+(R-lastX)/2,tabTop+hdr/2)}
const pct=(r:(typeof rows)[number])=>r.mp?Math.round(r.pts/(r.mp*3)*100):0;
rows.forEach((r,i)=>{const y0=tabTop+hdr+i*pitch+4,h=pitch-4,cy=y0+h/2,z=zone(i);
x.fillStyle=v==="3"&&z==="r"?"#fde4ea":TH.row[i%2];x.fillRect(left,y0,R-left,h);
if(z){x.fillStyle=ZC[z];x.fillRect(left,y0,posW,h)}else if(v==="3"&&i>=6&&i<8){}
if(v==="3"&&z==="b"){x.fillStyle=ZC.b;x.fillRect(left,y0,6,h)}
x.fillStyle=z?"#ffffff":TH.txt;x.font=`800 ${Math.min(32,h*0.62)}px ${FONT}`;x.textAlign="center";x.fillText(String(i+1),left+posW/2,cy);
const cs=Math.min(h*0.8,46),im=imgs[i],cX=left+posW+14;
if(im){const k3=Math.min(cs/im.width,cs/im.height);const w=im.width*k3,hh2=im.height*k3;x.drawImage(im,cX+(cs-w)/2,cy-hh2/2,w,hh2)}
else{x.fillStyle=v==="4"?"#ffffff":"#e7eaf1";x.fillRect(cX,cy-cs/2,cs,cs);x.fillStyle="#1c2a6e";x.font=`800 ${cs*0.4}px ${FONT}`;x.fillText(String(r.name||"?").slice(0,2).toUpperCase(),cX+cs/2,cy)}
const nm=String(r.name||t.tbd);x.fillStyle=TH.txt;x.font=`700 ${Math.min(30,h*0.58)}px ${FONT}`;x.textAlign="left";x.fillText(ab?abbr(nm):nm,cX+cs+14,cy,clubW-cs-34);
x.textAlign="center";
const vals=v==="4"?[r.pts,r.mp,r.w,r.d,r.l,r.gf,r.ga,r.gd,pct(r)]:[r.mp,r.w,r.d,r.l,r.gf,r.ga,r.gd>0?`+${r.gd}`:r.gd];
vals.forEach((val,j)=>{x.fillStyle=v==="4"&&j===0?TH.ptsTxt:TH.txt;x.font=v==="4"&&j===0?`900 ${Math.min(32,h*0.64)}px ${FONT}`:`600 ${Math.min(30,h*0.58)}px ${FONT}`;x.fillText(String(val),numStart+colW*(j+0.5),cy)});
if(v!=="4"){x.fillStyle=TH.pts;rr(ptsX+4,cy-h*0.42,ptsW-8,h*0.84,10);x.fill();x.fillStyle=TH.ptsTxt;x.font=`900 ${Math.min(32,h*0.64)}px ${FONT}`;x.fillText(String(r.pts),ptsX+ptsW/2,cy);
const fl=(form.get(r.id)??[]).slice(-5),ic=Math.min(14,h*0.34),sp=(R-lastX)/5;
fl.forEach((res,k)=>{const px=lastX+sp*(k+0.5);x.fillStyle=res==="W"?"#2ecc40":res==="D"?"#9aa3ad":"#e53935";x.beginPath();x.arc(px,cy,ic,0,Math.PI*2);x.fill();x.strokeStyle="#ffffff";x.lineWidth=3;x.beginPath();
if(res==="W"){x.moveTo(px-ic*0.45,cy);x.lineTo(px-ic*0.1,cy+ic*0.4);x.lineTo(px+ic*0.5,cy-ic*0.4)}else if(res==="D"){x.moveTo(px-ic*0.5,cy);x.lineTo(px+ic*0.5,cy)}else{x.moveTo(px-ic*0.4,cy-ic*0.4);x.lineTo(px+ic*0.4,cy+ic*0.4);x.moveTo(px+ic*0.4,cy-ic*0.4);x.lineTo(px-ic*0.4,cy+ic*0.4)}x.stroke()})}
if(v==="4"){x.strokeStyle="rgba(120,160,255,0.45)";x.lineWidth=1;x.beginPath();for(let j=0;j<=nc;j++){const gx=numStart+colW*j;x.moveTo(gx,y0);x.lineTo(gx,y0+h)}x.moveTo(left,y0+h);x.lineTo(R,y0+h);x.stroke()}});
const used=["a","b","r"].filter(k=>rows.some((_,i)=>zone(i)===k));
const ly=tabTop+hdr+n*pitch+4+legH/2+4;x.font=`700 28px ${FONT}`;x.textBaseline="middle";
const wd=used.map(k=>40+x.measureText(ZL[k]).width+36);let lx=(CW-wd.reduce((a,b)=>a+b,0)+36)/2;
used.forEach((k,j)=>{x.fillStyle=ZC[k];x.fillRect(lx,ly-15,30,30);x.fillStyle="#ffffff";x.textAlign="left";x.fillText(ZL[k],lx+42,ly);lx+=wd[j]});
x.fillStyle=lg(H-footH,H,TH.foot0,TH.foot1);x.fillRect(0,H-footH,CW,footH);
x.textAlign="left";x.fillStyle="#ffffff";x.font=`italic 900 44px ${FONT}`;x.fillText("LASHA ELITE",36,H-footH/2);
x.textAlign="center";x.fillStyle=TH.tag;x.font=`italic 700 34px ${FONT}`;x.fillText(v==="4"?"The Best Always!":"Football Unites Us",CW*0.62,H-footH/2);
x.textAlign="right";x.fillStyle="#ffffff";x.font=`800 30px ${FONT}`;x.fillText(season,CW-36,H-footH/2);
x.textBaseline="alphabetic"};
const drawTable=async(c:HTMLCanvasElement,off:()=>boolean)=>{
if(ty!=="1")return drawStyled(c,off);
const [CW,CH]=SIZES[wk];const n=rows.length;const covImg=cov?await load(coverUrl):null;
const imgs=await Promise.all(rows.map(r=>load(r.logoUrl)));
if(off())return;
const bgc=/^#[0-9a-f]{6}$/i.test(bg)?bg:"#15275a";const kk=parseInt(bgc.slice(1),16);const barLight=(0.299*(kk>>16)+0.587*((kk>>8)&255)+0.114*(kk&255))/255>0.6;
const s=CW/800,P=(v:number)=>v*s;
const covH=covImg?P(220):0,barH=showT?P(46):0,cardTop=covH+barH;
const rowsTop=cardTop+P(71);
const pitch=CH?Math.max(P(32),Math.min(P(70),Math.floor((CH-rowsTop-P(44))/Math.max(n,1)))):P(compact?33:41);
const rh=pitch*0.855;const H=Math.max(CH,Math.ceil(rowsTop+Math.max(n,1)*pitch+P(44)));c.width=CW;c.height=H;
const x=c.getContext("2d");if(!x)return;
x.fillStyle="#ffffff";x.fillRect(0,0,CW,H);
if(covImg){const k2=Math.max(CW/covImg.width,covH/covImg.height);const w=covImg.width*k2,h=covImg.height*k2;x.save();x.beginPath();x.rect(0,0,CW,covH);x.clip();x.drawImage(covImg,(CW-w)/2,(covH-h)/2,w,h);x.restore()}
if(showT){x.fillStyle=bgc;x.fillRect(0,covH,CW,barH);x.fillStyle=barLight?"#14203f":"#ffffff";x.font=`700 ${P(22)}px ${FONT}`;x.textAlign="center";x.textBaseline="middle";x.fillText(tt,CW/2,covH+barH/2,CW-P(40))}
x.strokeStyle="#dfe3ea";x.lineWidth=Math.max(1,s);x.strokeRect(0.5,cardTop,CW-1,H-cardTop-P(24));
x.textBaseline="middle";x.textAlign="center";
x.fillStyle="#1c2a6e";x.font=`400 ${P(15)}px ${FONT}`;x.fillText(t.leaderboard.toUpperCase(),CW/2,cardTop+P(28),CW-P(40));
const X0=P(17),RW=P(57),TX=P(74),NX=P(274),CWc=P(56.5);
x.fillStyle="#1b1f3a";x.font=`700 ${P(14.5)}px ${FONT}`;
x.fillText("Rank",X0+RW/2,cardTop+P(55));x.fillStyle="#222222";x.font=`400 ${P(14.5)}px ${FONT}`;x.textAlign="left";x.fillText("TEAM",P(83),cardTop+P(55));x.textAlign="center";
HEAD.forEach((h,j)=>x.fillText(h,NX+CWc*(j+0.5),cardTop+P(55)));
const line="#e2e6ed";const shade=ty==="2"?"#ffffff":col2;
rows.forEach((r,i)=>{const y0=rowsTop+i*pitch,cy=y0+rh/2;const zb=ty==="3"&&i%2===1?"#f4f7fb":"#ffffff";
x.fillStyle=bgc;x.fillRect(X0,y0,RW,rh);
x.fillStyle=zb;x.fillRect(TX,y0,NX-TX,rh);
nums(r).forEach((v,j)=>{x.fillStyle=ty!=="2"&&ty!=="3"&&j%2===0?shade:zb;x.fillRect(NX+CWc*j,y0,CWc,rh)});
x.strokeStyle=line;x.lineWidth=Math.max(1,s*0.8);x.beginPath();x.moveTo(TX,y0+0.5);x.lineTo(NX+CWc*9,y0+0.5);x.moveTo(TX,y0+rh);x.lineTo(NX+CWc*9,y0+rh);x.stroke();
x.fillStyle=barLight?"#14203f":"#ffffff";x.font=`400 ${P(15)}px ${FONT}`;x.textAlign="center";x.fillText(String(i+1),X0+RW/2,cy);
const cs=Math.min(P(30),rh*0.86),cx=P(84),im=imgs[i];
if(im){const k3=Math.min(cs/im.width,cs/im.height);const w=im.width*k3,h=im.height*k3;x.drawImage(im,cx+(cs-w)/2,cy-h/2,w,h)}
else{x.fillStyle="#eef1f6";x.fillRect(cx,cy-cs/2,cs,cs);x.fillStyle="#1c2a6e";x.font=`700 ${cs*0.4}px ${FONT}`;x.fillText(String(r.name||"?").slice(0,2).toUpperCase(),cx+cs/2,cy)}
const nm=String(r.name||t.tbd);x.fillStyle="#222222";x.font=`400 ${P(15)}px ${FONT}`;x.textAlign="left";x.fillText(ab?abbr(nm):nm,P(121),cy,NX-P(121)-P(8));
x.textAlign="center";nums(r).forEach((v,j)=>x.fillText(String(v),NX+CWc*(j+0.5),cy))});
x.textBaseline="alphabetic"};
const draw=async(c:HTMLCanvasElement,off:()=>boolean)=>{
if(kind==="table")return drawTable(c,off);
const [CW,CH]=SIZES[wk];const n=list.length;const covImg=cov?await load(coverUrl):null;
const imgs=await Promise.all(list.map(async m=>[await load((m as Match&Lg).homeLogo),await load((m as Match&Lg).awayLogo)] as const));
if(off())return;
const bgc=/^#[0-9a-f]{6}$/i.test(bg)?bg:"#ffffff";const k=parseInt(bgc.slice(1),16);const light=(0.299*(k>>16)+0.587*((k>>8)&255)+0.114*(k&255))/255>0.55;
const fg=light?"#333333":"#ffffff",ln=light?"#e4e4e4":"rgba(255,255,255,.28)",gr=light?"#9a9a9a":"#cfd6e6";
if(ty==="1"){const s=CW/800,P=(v:number)=>v*s;
const covH=covImg?P(220):0;const headH=P(!showT&&!showR?0:showT&&showR?111:64);const top=covH+headH;
const rowH=CH?Math.max(P(48),Math.min(P(122),(CH-top-2)/Math.max(n,1))):P(122);
const H=Math.max(CH,Math.ceil(top+Math.max(n,1)*rowH+2));c.width=CW;c.height=H;
const x=c.getContext("2d");if(!x)return;const k=rowH/P(122),Q=(v:number)=>P(v)*k;
const main=light?"#212529":"#ffffff",soft=light?"#9a9a9a":"#cfd6e6",sep=light?"#dddddd":"rgba(255,255,255,.28)";
x.fillStyle=bgc;x.fillRect(0,0,CW,H);
if(covImg){const z=Math.max(CW/covImg.width,covH/covImg.height);const w=covImg.width*z,h=covImg.height*z;x.save();x.beginPath();x.rect(0,0,CW,covH);x.clip();x.drawImage(covImg,(CW-w)/2,(covH-h)/2,w,h);x.restore()}
const txt=(v:string,px:number,py:number,size:number,weight:number,col:string,max?:number)=>{x.font=`${weight} ${size}px ${FONT}`;x.fillStyle=col;x.textAlign="center";x.textBaseline="middle";x.fillText(v,px,py,max)};
const line=(y:number)=>{x.fillStyle=sep;x.fillRect(0,y,CW,Math.max(1,s))};
if(showT)txt(tt,CW/2,covH+P(26),P(36),700,main,CW-P(40));
if(showR&&rt)txt(rt.toUpperCase(),CW/2,covH+P(showT?72:32),P(24),800,main,CW-P(40));
if(headH)line(top);
list.forEach((m,i)=>{const y0=top+i*rowH;
([[P(136),String(m.homeName||t.tbd),imgs[i][0]],[P(664),String(m.awayName||t.tbd),imgs[i][1]]] as [number,string,HTMLImageElement|null][]).forEach(([cx,nm,im])=>{
if(im){const z=Math.min(Q(60)/im.width,Q(60)/im.height);const w=im.width*z,h=im.height*z;x.drawImage(im,cx-w/2,y0+Q(48)-h/2,w,h)}else crest(x,cx,y0+Q(48),Q(27),nm,null);
txt(ab?abbr(nm):nm,cx,y0+Q(98),Q(21),400,main,P(250))});
if(m.status==="done"){txt("CLOSED",CW/2,y0+Q(38),Q(13),700,main);txt(String(m.homeScore??0),CW/2-Q(32),y0+Q(66),Q(36),700,main);txt("x",CW/2,y0+Q(64),Q(21),400,soft);txt(String(m.awayScore??0),CW/2+Q(32),y0+Q(66),Q(36),700,main)}
else txt("x",CW/2,y0+Q(60),Q(24),400,soft);
line(y0+rowH)});
x.textBaseline="alphabetic";return}
const covH=covImg?280:0;const top=covH+30+(showT?60:0)+(showR?46:0)+14;
const rowH=ty!=="1"?(CH?Math.max(70,Math.min(130,Math.floor((CH-top-20)/Math.max(n,1)))):120):CH?Math.max(70,Math.min(200,Math.floor((CH-top-20)/Math.max(n,1)))):165;
const H=CH||top+Math.max(n,1)*rowH+20;c.width=CW;c.height=H;
const x=c.getContext("2d");if(!x)return;
x.fillStyle=bgc;x.fillRect(0,0,CW,H);
if(covImg){const s=Math.max(CW/covImg.width,covH/covImg.height);const w=covImg.width*s,h=covImg.height*s;x.save();x.beginPath();x.rect(0,0,CW,covH);x.clip();x.drawImage(covImg,(CW-w)/2,(covH-h)/2,w,h);x.restore()}
x.textAlign="center";x.textBaseline="alphabetic";x.fillStyle=fg;let y=covH+30;
if(showT){y+=46;x.font=`600 48px ${FONT}`;x.fillText(tt,CW/2,y,CW-60);y+=14}
if(showR){y+=32;x.font=`700 32px ${FONT}`;x.fillText(rt.toUpperCase(),CW/2,y,CW-60);y+=14}
const r=Math.min(38,rowH*0.23),cx1=CW*0.17,cx2=CW*0.83,fs=Math.max(20,Math.min(30,Math.round(rowH*0.165)));
x.strokeStyle=ln;x.lineWidth=2;
for(let i=0;i<=n;i++){const yy=top+i*rowH;x.beginPath();x.moveTo(0,yy);x.lineTo(CW,yy);x.stroke()}
list.forEach((m,i)=>{const y0=top+i*rowH,cy=y0+rowH*0.4;
if(ty!=="1"){const cyy=y0+rowH/2,r2=Math.min(34,rowH*0.3),fs2=Math.max(22,Math.min(32,Math.round(rowH*0.26))),x1=CW/2-150,x2=CW/2+150,gap=r2+16,mw=x1-gap-30;
if(ty==="3"&&i%2===0){x.fillStyle=light?"rgba(0,0,0,.05)":"rgba(255,255,255,.1)";x.fillRect(0,y0,CW,rowH)}
crest(x,x1,cyy,r2,String(m.homeName||t.tbd),imgs[i][0]);crest(x,x2,cyy,r2,String(m.awayName||t.tbd),imgs[i][1]);
x.fillStyle=fg;x.font=`500 ${fs2}px ${FONT}`;x.textBaseline="middle";
const hn=String(m.homeName||t.tbd),an=String(m.awayName||t.tbd);x.textAlign="right";x.fillText(ab?abbr(hn):hn,x1-gap,cyy,mw);x.textAlign="left";x.fillText(ab?abbr(an):an,x2+gap,cyy,mw);
const dn=m.status==="done";x.fillStyle=dn?fg:gr;x.font=dn?`800 50px ${FONT}`:`400 26px ${FONT}`;x.textAlign="center";x.fillText(score(m),CW/2,cyy);if(dn){x.fillStyle=fg;x.font=`800 18px ${FONT}`;x.fillText("CLOSED",CW/2,cyy+Math.min(36,rowH*0.28))}x.textBaseline="alphabetic";return}
const sides:[number,string,HTMLImageElement|null][]=[[cx1,String(m.homeName||t.tbd),imgs[i][0]],[cx2,String(m.awayName||t.tbd),imgs[i][1]]];
sides.forEach(([cx,nm,im])=>{crest(x,cx,cy,r,nm,im);x.fillStyle=fg;x.font=`500 ${fs}px ${FONT}`;x.textAlign="center";x.textBaseline="alphabetic";x.fillText(ab?abbr(nm):nm,cx,y0+rowH*0.82,CW*0.3)});
const done=m.status==="done";x.fillStyle=done?fg:gr;x.font=done?`800 52px ${FONT}`:`400 26px ${FONT}`;x.textAlign="center";x.textBaseline="middle";x.fillText(score(m),CW/2,y0+rowH*0.52);if(done){x.fillStyle=fg;x.font=`800 20px ${FONT}`;x.fillText("CLOSED",CW/2,y0+rowH*0.76)}x.textBaseline="alphabetic"})};
useEffect(()=>{if(step!=="image")return;let off=false;const c=cv.current;if(c){setReady(false);void draw(c,()=>off).finally(()=>{if(!off)setReady(true)})}return()=>{off=true}},[step,wk,ty,showT,tt,showR,rt,bg,col2,compact,cov,ab,scope,matches,kind,players,gid]);
const blob=()=>new Promise<Blob|null>(res=>{const c=cv.current;if(!c)return res(null);try{c.toBlob(b=>res(b),"image/png")}catch{res(null)}});
const doOpen=async()=>{const w=window.open("","_blank");const b=await blob();if(!b){w?.close();return onMsg(t.err)}if(w)w.location.href=URL.createObjectURL(b);else save(b,`${name}-${label}.png`);setSd(false)};
const doShare=async()=>{const b=await blob();if(!b)return onMsg(t.err);const f=new File([b],`${name}-${label}.png`,{type:"image/png"});try{if(typeof navigator.canShare==="function"&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:name});else save(b,f.name)}catch{/* an soke */}setSd(false)};
const download=()=>{try{cv.current?.toBlob(b=>{if(b)save(b,`${name}-${label}.png`)},"image/png")}catch{onMsg(t.err)}};
if(step==="menu")return<div className="exscrim" onClick={onClose}><div className="exmenu" onClick={e=>e.stopPropagation()}>
<button onClick={doPrint}><Ic d={IC.print}/>{t.exPrint}</button><button onClick={()=>{if(kind==="table"){setScope("stage");setStep("image")}else setStep("scope")}}><Ic d={IC.image}/>{t.exImage}</button><button onClick={doExcel}><Ic d={IC.excel}/>Excel</button><button onClick={doText}><Ic d={IC.text}/>{t.exText}</button><button onClick={doHtml}><Ic d={IC.html}/>{t.exHtml}</button></div></div>;
if(step==="scope")return<div className="exscrim" onClick={onClose}><div className="exdlg" onClick={e=>e.stopPropagation()}><h3>{t.exImage}</h3>
<label className="chk"><input type="radio" checked={scope==="stage"} onChange={()=>setScope("stage")}/>{stage?.name}</label>
{roundId&&<label className="chk"><input type="radio" checked={scope==="round"} onChange={()=>setScope("round")}/>{round?.name}</label>}
<div className="exact"><button className="btn sm" onClick={()=>setStep("image")}>{t.exImage}</button></div></div></div>;
{const en=t.lang==="Hausa";const tb=kind==="table";
const color=(v:string,set:(x:string)=>void,l?:string)=><label className="xr"><Ic d="M4 20l1-4L15 6l3 3L8 19zM14 5l5 5M16 4a2.1 2.1 0 0 1 4 4"/><span>{l??(en?"Table color":"Launin table")}</span><b>{en?"Edit":"Canza"}</b><i style={{background:v}}/><input type="color" value={v} onChange={e=>set(e.target.value)}/></label>;
const check=(l:string,v:boolean,set:(x:boolean)=>void,off?:boolean)=><label className="xc"><span>{l}</span><input type="checkbox" checked={v} disabled={off} onChange={e=>set(e.target.checked)}/></label>;
return<div className="exfull exdk"><style>{XCSS}</style>
<header className="ch"><div className="chr"><button className="ib" onClick={onClose} aria-label={t.cancel}><Ic d={IC.back}/></button><h1>{tb?t.table:en?"Matches":"Wasanni"}</h1><button className="ib" onClick={()=>setSd(true)} aria-label={t.share}><Ic d={IC.share}/></button></div></header>
<div className="xin">
<div className="xpv"><canvas ref={cv} style={{visibility:ready?"visible":"hidden"}}/>{!ready&&<i className="xsp"/>}</div>
<p className="xh">{t.exType}</p>
<select className="xsel" value={ty} onChange={e=>setTy(e.target.value as "1"|"2"|"3"|"4")} aria-label={t.exType}>{(tb?["1","2","3","4"]:["1","2","3"]).map(k=><option key={k} value={k}>{t.exOpt} {k}</option>)}</select>
<div className="xw"><p className="xh">{t.exWidth}</p><div>{(Object.keys(SIZES) as WK[]).map(k=><button key={k} type="button" className={wk===k?"on":""} onClick={()=>setWk(k)}>{wk===k?"✓  ":""}{k}</button>)}</div></div>
<div className="xt"><input type="checkbox" checked={showT} onChange={e=>setShowT(e.target.checked)} aria-label={t.exTitle}/><label><span>{t.exTitle}</span><input value={tt} onChange={e=>setTt(e.target.value)}/></label></div>
{!tb&&<div className="xt"><input type="checkbox" checked={showR} onChange={e=>setShowR(e.target.checked)} aria-label={t.exTitle}/><label><span>{t.exTitle}</span><input value={rt} onChange={e=>setRt(e.target.value)}/></label></div>}
{color(bg,setBg,tb?undefined:t.exBg)}
{tb&&ty==="1"&&color(col2,setCol2)}
{tb&&ty==="1"&&check(en?"Compact":"Matse layuka",compact,setCompact)}
{check(t.cover,cov,setCov,!coverUrl)}
{check(t.exAbbr,ab,setAb)}
<button type="button" className="xdl" disabled={!ready} onClick={download}>{t.exDl}</button>
</div>
{sd&&<div className="exscrim" onClick={()=>setSd(false)}><div className="xdg" role="dialog" onClick={e=>e.stopPropagation()}>{ready?<><button type="button" onClick={doOpen}>{t.exOpen}</button><button type="button" onClick={doShare}>{t.share}</button></>:<><i className="xsp"/><button type="button" className="no" onClick={()=>setSd(false)}>{t.cancel}</button></>}</div></div>}
</div>}
}
