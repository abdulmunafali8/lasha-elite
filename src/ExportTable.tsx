import {useEffect,useRef,useState} from "react";

/* Export the standings TABLE (not the fixtures): image (download / share), print, Excel, text, HTML */

type Row={id:string;name:string;logoUrl?:string|null;pts:number;mp:number;w:number;d:number;l:number;gf:number;ga:number;gd:number};
type Props={name:string;sub:string;rows:Row[];color?:string;coverUrl?:string;t:Record<string,string>;onClose:()=>void;onMsg:(s:string)=>void};
const SIZES={STORIES:[1080,1920],SQUAD:[1080,1080],FEED:[1080,1350],DYNAMIC:[1080,0]} as const;
type WK=keyof typeof SIZES;
const FONT="Roboto,Arial,sans-serif";
const HEAD=["PTS","MP","W","D","L","GF","GA","GD"] as const;
const IC={print:"M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M6 14h12v7H6z",image:"M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01",excel:"M4 4h16v16H4zM4 12h16M12 4v16",text:"M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",html:"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",back:"M19 12H5M12 5l-7 7 7 7",share:"M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4"};
const Ic=({d}:{d:string})=><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
const abbr=(n:string)=>n.replace(/[^\p{L}\p{N} ]/gu,"").trim().slice(0,3).toUpperCase()||"?";
const esc=(s:unknown)=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c] as string));
const save=(blob:Blob,fn:string)=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
const val=(r:Row,h:(typeof HEAD)[number])=>({PTS:r.pts,MP:r.mp,W:r.w,D:r.d,L:r.l,GF:r.gf,GA:r.ga,GD:r.gd}[h]);
const crest=(x:CanvasRenderingContext2D,cx:number,cy:number,r:number,nm:string,im:HTMLImageElement|null)=>{
if(im){const s=Math.min(2*r*1.1/im.width,2*r*1.1/im.height);const w=im.width*s,h=im.height*s;x.drawImage(im,cx-w/2,cy-h/2,w,h);return}
x.save();x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.closePath();x.clip();x.fillStyle="#e1e8f7";x.fillRect(cx-r,cy-r,2*r,2*r);
x.fillStyle="#10224d";x.font=`800 ${Math.round(r*0.8)}px ${FONT}`;x.textAlign="center";x.textBaseline="middle";x.fillText(abbr(nm).slice(0,2),cx,cy);x.restore()};

export default function ExportTable({name,sub,rows,color,coverUrl,t,onClose,onMsg}:Props){
const [step,setStep]=useState<"menu"|"image">("menu");const [wk,setWk]=useState<WK>("DYNAMIC");
const [showT,setShowT]=useState(true);const [tt,setTt]=useState(name);const [showS,setShowS]=useState(true);const [st,setSt]=useState(sub?`${sub} · ${t.table}`:t.table);
const [bg,setBg]=useState("#ffffff");const [cov,setCov]=useState(false);const [ab,setAb]=useState(false);const [lg,setLg]=useState(true);const [sd,setSd]=useState(false);
const cv=useRef<HTMLCanvasElement>(null);const cache=useRef(new Map<string,HTMLImageElement|null>());
const fn=`${name}-${t.table}.png`;
const html=()=>`<meta charset="utf-8"><table border="1" cellpadding="6" style="border-collapse:collapse;font-family:sans-serif"><caption><b>${esc(name)}${sub?` - ${esc(sub)}`:""}</b></caption><tr><th>#</th><th>${esc(t.players)}</th>${HEAD.map(h=>`<th>${h}</th>`).join("")}</tr>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.name)}</td>${HEAD.map(h=>`<td align="center">${val(r,h)}</td>`).join("")}</tr>`).join("")}</table>`;
const doPrint=()=>{const f=document.createElement("iframe");f.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0";document.body.appendChild(f);const d=f.contentWindow?.document;if(!d)return;d.open();d.write(`<!doctype html><title>${esc(name)}</title>${html()}`);d.close();setTimeout(()=>{f.contentWindow?.focus();f.contentWindow?.print();setTimeout(()=>f.remove(),3000)},300);onClose()};
const doExcel=()=>{save(new Blob([html()],{type:"application/vnd.ms-excel"}),`${name}-${t.table}.xls`);onClose()};
const doText=()=>{const out=[name,sub,""];rows.forEach((r,i)=>out.push(`${i+1}. ${r.name}  ${HEAD.map(h=>`${h} ${val(r,h)}`).join("  ")}`));save(new Blob([out.join("\n")],{type:"text/plain;charset=utf-8"}),`${name}-${t.table}.txt`);onClose()};
const doHtml=async()=>{try{await navigator.clipboard.writeText(html());onMsg(t.exCopied)}catch{prompt("HTML",html())}onClose()};
const load=(u?:string|null)=>new Promise<HTMLImageElement|null>(res=>{if(!u)return res(null);const k=cache.current;if(k.has(u))return res(k.get(u)??null);const i=new Image();i.crossOrigin="anonymous";i.onload=()=>{k.set(u,i);res(i)};i.onerror=()=>{k.set(u,null);res(null)};i.src=u});
const draw=async(c:HTMLCanvasElement,off:()=>boolean)=>{
const [CW,CH]=SIZES[wk];const n=Math.max(rows.length,1);
const covImg=cov?await load(coverUrl):null;const imgs=await Promise.all(rows.map(r=>load(lg?r.logoUrl:null)));
if(off())return;
const M=44,TW=CW-M*2,heroH=covImg?330:300,headH=82,footH=112;
const rowH=CH?Math.max(48,Math.min(96,Math.floor((CH-heroH-headH-footH-44)/n))):88;
const H=CH?Math.max(CH,heroH+headH+n*rowH+footH+44):heroH+headH+n*rowH+footH+44;
c.width=CW;c.height=H;
const x=c.getContext("2d");if(!x)return;
const grad=x.createLinearGradient(0,0,CW,H);grad.addColorStop(0,"#071633");grad.addColorStop(.55,"#102b59");grad.addColorStop(1,"#07142d");
x.fillStyle=grad;x.fillRect(0,0,CW,H);
x.globalAlpha=.18;x.fillStyle="#d9ad45";x.beginPath();x.arc(CW*.08,heroH*.15,250,0,Math.PI*2);x.fill();x.beginPath();x.arc(CW*.94,heroH*.7,210,0,Math.PI*2);x.fill();x.globalAlpha=1;
if(covImg){const s=Math.max(CW/covImg.width,heroH/covImg.height),w=covImg.width*s,h=covImg.height*s;x.save();x.beginPath();x.rect(0,0,CW,heroH);x.clip();x.globalAlpha=.28;x.drawImage(covImg,(CW-w)/2,(heroH-h)/2,w,h);x.restore()}
const round=(a:number,b:number,w:number,h:number,r:number)=>{x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h)};
x.fillStyle="rgba(255,255,255,.07)";round(M,28,TW,heroH-42,28);x.fill();
x.fillStyle="#d9ad45";x.fillRect(CW/2-54,58,108,7);
x.textAlign="center";x.textBaseline="middle";x.fillStyle="#f5d889";x.font=`800 24px ${FONT}`;x.fillText("OFFICIAL STANDINGS",CW/2,104);
let hy=showT?174:148;
if(showT){x.fillStyle="#ffffff";x.font=`900 58px ${FONT}`;x.fillText(tt,CW/2,hy,CW-100);hy+=66}
if(showS){x.fillStyle="#e9c66d";x.font=`800 30px ${FONT}`;x.fillText(st.toUpperCase(),CW/2,hy,CW-100);hy+=50}
x.fillStyle="rgba(255,255,255,.68)";x.font=`600 20px ${FONT}`;x.fillText(`${rows.length} TEAMS  •  LEAGUE TABLE`,CW/2,heroH-38);
const top=heroH+18,rankW=78,ptsW=116,numW=Math.max(70,Math.round(TW*.072)),teamW=TW-rankW-ptsW-7*numW;
x.fillStyle="#d9ad45";round(M,top,TW,headH,18);x.fill();
x.fillStyle="#10224d";x.font=`900 23px ${FONT}`;x.textBaseline="middle";x.textAlign="center";x.fillText("#",M+rankW/2,top+headH/2);
x.textAlign="left";x.fillText(t.players.toUpperCase(),M+rankW+18,top+headH/2,teamW-22);
let cx=M+rankW+teamW;HEAD.forEach((h,i)=>{const w=i===0?ptsW:numW;x.textAlign="center";x.fillText(h,cx+w/2,top+headH/2);cx+=w});
rows.forEach((row,i)=>{const y0=top+headH+i*rowH,cy=y0+rowH/2;
x.fillStyle=i%2===0?"rgba(255,255,255,.97)":"rgba(235,241,250,.97)";round(M,y0,TW,rowH-4,14);x.fill();
x.textBaseline="middle";x.textAlign="center";
const medal=i===0?"#e5b94f":i===1?"#b8c4d4":i===2?"#c98b5b":"#dce4f0";
x.fillStyle=medal;x.beginPath();x.arc(M+rankW/2,cy,Math.min(25,rowH*.32),0,Math.PI*2);x.fill();
x.fillStyle="#10224d";x.font=`900 ${Math.max(22,Math.min(30,Math.round(rowH*.34))}px ${FONT}`;x.fillText(String(i+1),M+rankW/2,cy);
let tx=M+rankW+18;const rad=Math.min(29,rowH*.31);
if(lg){crest(x,tx+rad,cy,rad,row.name,imgs[i]);tx+=2*rad+14}
x.fillStyle="#14294d";x.font=`800 ${Math.max(21,Math.min(31,Math.round(rowH*.34))}px ${FONT}`;x.textAlign="left";x.fillText(ab?abbr(row.name):row.name,tx,cy,M+rankW+teamW-tx-10);
let nx=M+rankW+teamW;HEAD.forEach((h,j)=>{const w=j===0?ptsW:numW;x.textAlign="center";if(j===0){x.fillStyle="#102b59";round(nx+7,cy-25,w-14,50,15);x.fill();x.fillStyle="#f5d889";x.font=`900 25px ${FONT}`}else{x.fillStyle="#263b5d";x.font=`700 22px ${FONT}`}x.fillText(String(val(row,h)),nx+w/2,cy);nx+=w});
});
const fy=top+headH+n*rowH+18;
x.fillStyle="rgba(255,255,255,.08)";round(M,fy,TW,footH-12,20);x.fill();
x.fillStyle="#d9ad45";x.fillRect(M+24,fy+24,5,footH-60);
x.fillStyle="#ffffff";x.textAlign="left";x.textBaseline="middle";x.font=`900 25px ${FONT}`;x.fillText("LASHA ELITE",M+46,fy+40);
x.fillStyle="#c7d2e5";x.font=`600 19px ${FONT}`;x.fillText("EFOOTBALL LEAGUE  •  OFFICIAL TABLE",M+46,fy+72);
x.fillStyle="#e9c66d";x.textAlign="right";x.font=`800 18px ${FONT}`;x.fillText("POWERED BY LASHA ELITE",M+TW-24,fy+58);
};
useEffect(()=>{if(step!=="image")return;let off=false;const c=cv.current;if(c)void draw(c,()=>off);return()=>{off=true}},[step,wk,showT,tt,showS,st,bg,cov,ab,lg,rows]);
const blob=()=>new Promise<Blob|null>(res=>{const c=cv.current;if(!c)return res(null);try{c.toBlob(b=>res(b),"image/png")}catch{res(null)}});
const doOpen=async()=>{const w=window.open("","_blank");const b=await blob();if(!b){w?.close();return onMsg(t.err)}if(w)w.location.href=URL.createObjectURL(b);else save(b,fn);setSd(false)};
const doShare=async()=>{const b=await blob();if(!b)return onMsg(t.err);const f=new File([b],fn,{type:"image/png"});try{if(typeof navigator.canShare==="function"&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:name});else save(b,f.name)}catch{/* an soke */}setSd(false)};
const download=async()=>{const b=await blob();if(!b)return onMsg(t.err);save(b,fn)};
if(step==="menu")return<div className="exscrim" onClick={onClose}><div className="exmenu" onClick={e=>e.stopPropagation()}>
<button onClick={doPrint}><Ic d={IC.print}/>{t.exPrint}</button><button onClick={()=>setStep("image")}><Ic d={IC.image}/>{t.exImage}</button><button onClick={doExcel}><Ic d={IC.excel}/>Excel</button><button onClick={doText}><Ic d={IC.text}/>{t.exText}</button><button onClick={doHtml}><Ic d={IC.html}/>{t.exHtml}</button></div></div>;
return<div className="exfull"><header className="ch"><div className="chr"><button className="ib" onClick={onClose} aria-label={t.cancel}><Ic d={IC.back}/></button><h1>{t.table}</h1><button className="ib" onClick={()=>setSd(true)} aria-label={t.share}><Ic d={IC.share}/></button></div></header>
<div className="expv"><canvas ref={cv}/></div>
<div className="sform">
<p className="sec dark">{t.exWidth}</p>
<div className="wseg">{(Object.keys(SIZES) as WK[]).map(k=><button key={k} type="button" className={wk===k?"on":""} onClick={()=>setWk(k)}>{wk===k?"✓ ":""}{k}</button>)}</div>
<div className="drow"><input type="checkbox" checked={showT} onChange={e=>setShowT(e.target.checked)}/><label className="fl"><span>{t.exTitle}</span><input value={tt} onChange={e=>setTt(e.target.value)}/></label></div>
<div className="drow"><input type="checkbox" checked={showS} onChange={e=>setShowS(e.target.checked)}/><label className="fl"><span>{t.exTitle}</span><input value={st} onChange={e=>setSt(e.target.value)}/></label></div>
<label className="srow"><span>{t.exBg}</span><input type="color" value={/^#[0-9a-f]{6}$/i.test(bg)?bg:"#172B59"} onChange={e=>setBg(e.target.value)}/></label>
<label className="srow"><span>{t.cover}</span><input type="checkbox" checked={cov} disabled={!coverUrl} onChange={e=>setCov(e.target.checked)}/></label>
<label className="srow"><span>{t.exAbbr}</span><input type="checkbox" checked={ab} onChange={e=>setAb(e.target.checked)}/></label>
<label className="srow"><span>Logo</span><input type="checkbox" checked={lg} onChange={e=>setLg(e.target.checked)}/></label>
<button className="btn" onClick={download}>{t.exDl}</button></div>
{sd&&<div className="exscrim" onClick={()=>setSd(false)}><div className="shd" role="dialog" onClick={e=>e.stopPropagation()}><button type="button" onClick={doOpen}>{t.exOpen}</button><button type="button" onClick={doShare}>{t.share}</button></div></div>}</div>}
