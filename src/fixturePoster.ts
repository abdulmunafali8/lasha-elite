/* Fixtures posters drawn on a canvas. One bar per match with both crests.
   theme "night" = stadium-night look (Option 2), theme "gold" = LASHA ELITE navy and gold (Option 3).
   Pure canvas code, no React, so it can be tested or reused anywhere. */
export type PosterRow={home:string;away:string;homeImg:HTMLImageElement|null;awayImg:HTMLImageElement|null;done:boolean;hs?:number|string;as?:number|string};
export type PosterTheme="night"|"gold";
export type PosterOpts={w:number;h:number;title:string;round:string;showTitle:boolean;showRound:boolean;abbr:boolean;brand:string;rows:PosterRow[];theme?:PosterTheme};
const FONT="Roboto,Arial,sans-serif";
const ab=(n:string)=>n.replace(/[^\p{L}\p{N} ]/gu,"").trim().slice(0,3).toUpperCase()||"?";
const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v));

type Th={sky:[string,string,string,string];glowA:string;glowB:string;beam:number;pitch:boolean;tagL:string;tagR:string;tagCol:string;tagItalic:boolean;tagRot:number;
 ban:[string,string,string];banTxt:string;pill:[string,string];pillTxt:string;pillStroke:string;
 row:[string,string];rowEdge:[string,string,string];rowPill:boolean;name:string;crestEdge:string;badge:[string,string];badgeTxt:string;badgeEdge:string;foot:string};
const TH:Record<PosterTheme,Th>={
 night:{sky:["#1b0c52","#3a1ba5","#1c2a8a","#0b3b2a"],glowA:"rgba(226,43,222,.55)",glowB:"rgba(54,120,255,.5)",beam:.1,pitch:true,tagL:"More Than a League!",tagR:"Football Unites Us All!",tagCol:"#ffd84a",tagItalic:true,tagRot:-.07,
  ban:["#f7f8fc","#b9c0d2","#eef0f7"],banTxt:"#16183a",pill:["#f02ca8","#a3126f"],pillTxt:"#ffffff",pillStroke:"",
  row:["#ffffff","#d9deee"],rowEdge:["#f7b733","#ffd36b","#e8770c"],rowPill:false,name:"#1b1f4a",crestEdge:"#f0b43c",badge:["#6a2bd6","#2a0d7a"],badgeTxt:"#ffffff",badgeEdge:"rgba(255,255,255,.85)",foot:"#ffd84a"},
 gold:{sky:["#081230","#10224d","#172b59","#0a1736"],glowA:"rgba(232,189,96,.28)",glowB:"rgba(70,110,200,.38)",beam:.07,pitch:false,tagL:"MATCHDAY",tagR:"FIXTURES",tagCol:"#e8bd60",tagItalic:false,tagRot:0,
  ban:["#f8e3a6","#e8bd60","#b98a2e"],banTxt:"#0e1c42",pill:["#16306d","#0e1f4d"],pillTxt:"#f3d58a",pillStroke:"#e8bd60",
  row:["rgba(255,255,255,.14)","rgba(255,255,255,.05)"],rowEdge:["#f8e3a6","#e8bd60","#b98a2e"],rowPill:true,name:"#ffffff",crestEdge:"#e8bd60",badge:["#f8e3a6","#d5a43c"],badgeTxt:"#0e1c42",badgeEdge:"rgba(255,255,255,.7)",foot:"#e8bd60"}};

function crest(x:CanvasRenderingContext2D,cx:number,cy:number,r:number,nm:string,im:HTMLImageElement|null,edge:string){
 x.save();x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.closePath();x.fillStyle="#fff";x.fill();x.lineWidth=3;x.strokeStyle=edge;x.stroke();x.restore();
 if(im){const s=Math.min(2*r*.74/im.width,2*r*.74/im.height);const w=im.width*s,h=im.height*s;x.drawImage(im,cx-w/2,cy-h/2,w,h);return}
 x.save();x.fillStyle="#10224d";x.font=`800 ${Math.round(r*.7)}px ${FONT}`;x.textAlign="center";x.textBaseline="middle";x.fillText(ab(nm).slice(0,2),cx,cy);x.restore()}

function hex(x:CanvasRenderingContext2D,x0:number,y0:number,x1:number,y1:number,sl:number){
 const my=(y0+y1)/2;x.beginPath();x.moveTo(x0+sl,y0);x.lineTo(x1-sl,y0);x.lineTo(x1,my);x.lineTo(x1-sl,y1);x.lineTo(x0+sl,y1);x.lineTo(x0,my);x.closePath()}
function pill(x:CanvasRenderingContext2D,x0:number,y0:number,x1:number,y1:number){
 const r=(y1-y0)/2;x.beginPath();x.moveTo(x0+r,y0);x.lineTo(x1-r,y0);x.arc(x1-r,y0+r,r,-Math.PI/2,Math.PI/2);x.lineTo(x0+r,y1);x.arc(x0+r,y0+r,r,Math.PI/2,Math.PI*1.5);x.closePath()}

function layout(o:PosterOpts){
 const n=Math.max(o.rows.length,1);
 let y=64;const tagY=y;y=o.showTitle?y+76:y+10;const banY=y;if(o.showTitle)y+=150;
 const pillY=o.showRound?(o.showTitle?y-14:y):y;if(o.showRound)y=pillY+70;
 const top0=y+34;const foot=190;
 const rowH=o.h?clamp(Math.floor((o.h-top0-foot)/n),64,160):124;
 const H=o.h||top0+n*rowH+foot;
 const extra=o.h?Math.max(0,Math.floor((o.h-top0-foot-n*rowH)/2)):0;
 return{tagY,banY,pillY,top:top0+extra,foot,rowH,H}}

export function posterHeight(o:PosterOpts){return layout(o).H}

export function drawPoster(c:HTMLCanvasElement,o:PosterOpts){
 const T=TH[o.theme||"night"];const L=layout(o);const W=o.w,H=L.H;c.width=W;c.height=H;
 const x=c.getContext("2d");if(!x)return;
 /* sky + glow */
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,T.sky[0]);g.addColorStop(.45,T.sky[1]);g.addColorStop(.75,T.sky[2]);g.addColorStop(1,T.sky[3]);x.fillStyle=g;x.fillRect(0,0,W,H);
 const glow=(cx:number,cy:number,r:number,col:string)=>{const q=x.createRadialGradient(cx,cy,0,cx,cy,r);q.addColorStop(0,col);q.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=q;x.fillRect(0,0,W,H)};
 glow(W*.08,H*.05,W*.65,T.glowA);glow(W*.97,H*.18,W*.65,T.glowB);
 x.save();x.globalAlpha=T.beam;x.fillStyle="#fff";for(const [a,b] of [[.1,.28],[.34,.46],[.58,.7],[.78,.94]]){x.beginPath();x.moveTo(W*(a+b)/2,0);x.lineTo(W*a-120,H*.58);x.lineTo(W*b+120,H*.58);x.closePath();x.fill()}x.restore();
 if(T.pitch){
  const py=H*.62;x.save();x.beginPath();x.rect(0,py,W,H-py);x.clip();
  const pg=x.createLinearGradient(0,py,0,H);pg.addColorStop(0,"rgba(30,150,60,0)");pg.addColorStop(.35,"rgba(30,150,60,.55)");pg.addColorStop(1,"rgba(8,70,30,.92)");x.fillStyle=pg;x.fillRect(0,py,W,H-py);
  x.globalAlpha=.12;x.fillStyle="#000";const bands=14,bh=(H-py)/bands;for(let i=1;i<bands;i+=2)x.fillRect(0,py+i*bh,W,bh);x.restore()
 }else{
  /* fine diagonal texture + gold glow at the bottom */
  x.save();x.globalAlpha=.05;x.strokeStyle="#fff";x.lineWidth=2;for(let i=-H;i<W;i+=38){x.beginPath();x.moveTo(i,H);x.lineTo(i+H,0);x.stroke()}x.restore();
  glow(W*.5,H*1.02,W*.7,"rgba(232,189,96,.30)")}
 /* top texts */
 const tag=(t:string,px:number,left:boolean)=>{x.save();x.fillStyle=T.tagCol;x.font=`${T.tagItalic?"italic ":""}700 ${T.tagItalic?38:30}px ${FONT}`;x.textAlign=left?"left":"right";x.translate(px,L.tagY+24);x.rotate(T.tagRot);x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=8;x.fillText(t,0,0,340);x.restore()};
 tag(T.tagL,46,true);tag(T.tagR,W-46,false);
 /* title banner */
 if(o.showTitle){const bx0=110,bx1=W-110,by0=L.banY,by1=L.banY+138;
  x.beginPath();x.moveTo(bx0+40,by0);x.lineTo(bx1-40,by0);x.lineTo(bx1,by1);x.lineTo(bx0,by1);x.closePath();
  const sg=x.createLinearGradient(0,by0,0,by1);sg.addColorStop(0,T.ban[0]);sg.addColorStop(.5,T.ban[1]);sg.addColorStop(1,T.ban[2]);x.fillStyle=sg;x.shadowColor="rgba(0,0,0,.5)";x.shadowBlur=18;x.fill();x.shadowBlur=0;
  x.fillStyle=T.banTxt;x.font=`900 92px ${FONT}`;x.textAlign="center";x.textBaseline="middle";x.fillText(o.title,W/2,(by0+by1)/2+4,bx1-bx0-120);x.textBaseline="alphabetic"}
 /* round pill + footer pill */
 const tagPill=(txt:string,pyy:number,fsz:number,minW:number,ph:number)=>{x.font=`800 ${fsz}px ${FONT}`;const tw=Math.min(x.measureText(txt).width+110,W-240);const pw=Math.max(tw,minW),px=(W-pw)/2;
  x.beginPath();x.moveTo(px+22,pyy);x.lineTo(px+pw-22,pyy);x.lineTo(px+pw,pyy+ph);x.lineTo(px,pyy+ph);x.closePath();
  const mg=x.createLinearGradient(0,pyy,0,pyy+ph);mg.addColorStop(0,T.pill[0]);mg.addColorStop(1,T.pill[1]);x.fillStyle=mg;x.shadowColor="rgba(0,0,0,.4)";x.shadowBlur=10;x.fill();x.shadowBlur=0;
  if(T.pillStroke){x.lineWidth=3;x.strokeStyle=T.pillStroke;x.stroke()}
  x.fillStyle=T.pillTxt;x.textAlign="center";x.textBaseline="middle";x.fillText(txt,W/2,pyy+ph/2+2,pw-60);x.textBaseline="alphabetic"};
 if(o.showRound)tagPill(o.round.toUpperCase(),L.pillY,40,320,58);
 /* match bars */
 const rh=L.rowH-14,x0=44,x1=W-44,sl=rh*.32,fs=clamp(Math.round(rh*.36),22,42);
 o.rows.forEach((m,i)=>{const y0=L.top+i*L.rowH,y1=y0+rh,cy=(y0+y1)/2;
  if(T.rowPill)pill(x,x0,y0,x1,y1);else hex(x,x0,y0,x1,y1,sl);
  const bg=x.createLinearGradient(0,y0,0,y1);bg.addColorStop(0,T.row[0]);bg.addColorStop(1,T.row[1]);
  x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=14;x.shadowOffsetY=5;x.fillStyle=bg;x.fill();x.shadowBlur=0;x.shadowOffsetY=0;
  const gg=x.createLinearGradient(x0,0,x1,0);gg.addColorStop(0,T.rowEdge[0]);gg.addColorStop(.5,T.rowEdge[1]);gg.addColorStop(1,T.rowEdge[2]);x.lineWidth=T.rowPill?4:6;x.strokeStyle=gg;x.stroke();
  const r=rh*.4,inset=T.rowPill?rh*.14:sl;const cx1=x0+inset+r*.55+(T.rowPill?r*.45:0),cx2=x1-inset-r*.55-(T.rowPill?r*.45:0);
  crest(x,cx1,cy,r,m.home,m.homeImg,T.crestEdge);crest(x,cx2,cy,r,m.away,m.awayImg,T.crestEdge);
  /* centre badge */
  const bw=Math.min(150,W*.15),bh2=rh*.74,bx=W/2-bw/2,by=cy-bh2/2;
  if(T.rowPill)pill(x,bx,by,bx+bw,by+bh2);else hex(x,bx,by,bx+bw,by+bh2,bh2*.28);
  const pgd=x.createLinearGradient(0,by,0,by+bh2);pgd.addColorStop(0,T.badge[0]);pgd.addColorStop(1,T.badge[1]);x.fillStyle=pgd;x.fill();x.lineWidth=3;x.strokeStyle=T.badgeEdge;x.stroke();
  x.fillStyle=T.badgeTxt;x.textAlign="center";x.textBaseline="middle";
  if(m.done){x.font=`900 ${Math.round(bh2*.5)}px ${FONT}`;x.fillText(`${m.hs??0} - ${m.as??0}`,W/2,cy+2,bw-24)}else{x.font=`900 ${Math.round(bh2*.62)}px ${FONT}`;x.fillText("X",W/2,cy+2)}
  /* names */
  x.fillStyle=T.name;x.font=`800 ${fs}px ${FONT}`;
  const zl0=cx1+r+14,zl1=bx-12,zr0=bx+bw+12,zr1=cx2-r-14;
  x.fillText(o.abbr?ab(m.home):m.home,(zl0+zl1)/2,cy+1,zl1-zl0);x.fillText(o.abbr?ab(m.away):m.away,(zr0+zr1)/2,cy+1,zr1-zr0);x.textBaseline="alphabetic"});
 /* footer */
 const fy=H-L.foot;x.textAlign="center";x.save();x.fillStyle=T.foot;x.font=`${T.tagItalic?"italic ":""}700 40px ${FONT}`;x.shadowColor="rgba(0,0,0,.6)";x.shadowBlur=8;
 x.fillText("Stay Tuned \u2022 Support Your Team \u2022 Enjoy the Games",W/2,fy+66,W-90);x.restore();
 const lab=[o.showTitle?o.title:"",o.showRound?o.round:""].filter(Boolean).join(" \u2013 ");
 if(lab)tagPill(lab,fy+84,36,0,56);
 x.fillStyle="rgba(255,255,255,.75)";x.font=`700 24px ${FONT}`;x.textAlign="center";x.fillText(o.brand,W/2,H-14)}
