/* In-app confirm / prompt boxes. They replace the browser's "lasha-elite.vercel.app says" windows.
   Usage: if(!(await askConfirm(t.sure)))return;   const name=await askPrompt(t.stageName,old); (null = cancelled) */
import {pushBack} from "./useBack";
export interface DialogOpts{ok?:string;cancel?:string;danger?:boolean;placeholder?:string}
const CSS=`
.dg-wrap{position:fixed;inset:0;z-index:300;background:rgba(3,8,20,.62);display:grid;place-items:center;padding:20px}
.dg{width:100%;max-width:400px;background:#0f1a33;color:#fff;border:1px solid #243456;border-radius:24px;padding:22px;box-shadow:0 24px 70px rgba(0,0,0,.55);font-family:Roboto,system-ui,-apple-system,"Segoe UI",Arial,sans-serif}
.dg p{margin:0 0 16px;font-size:1.08rem;font-weight:600;line-height:1.45;white-space:pre-line;overflow-wrap:anywhere}
.dg input{width:100%;box-sizing:border-box;height:50px;border-radius:16px;border:1px solid #2a3b60;background:transparent;color:#fff;font:inherit;font-size:1.05rem;padding:0 14px;margin:0 0 16px;outline:0}
.dg input:focus{border-color:#5b7bd6}
.dg-b{display:flex;gap:10px}
.dg-b button{flex:1;height:50px;border-radius:16px;font:inherit;font-weight:800;font-size:1.02rem;cursor:pointer;border:0;color:#fff}
.dg-c{background:none!important;border:1px solid #2a3b60!important}
.dg-o{background:#14275b}.dg-o.red{background:#c62828}
`;
function inject(){if(typeof document==="undefined"||document.getElementById("dg-css"))return;const s=document.createElement("style");s.id="dg-css";s.textContent=CSS;document.head.appendChild(s)}
const en=()=>{try{return (localStorage.getItem("lang")||localStorage.getItem("adm-lang"))==="en"}catch{return false}};
function show<T>(msg:string,input:boolean,def:string,o:DialogOpts,cancelVal:T,okVal:(v:string)=>T):Promise<T>{
 return new Promise<T>(res=>{
  inject();const prev=document.activeElement as HTMLElement|null;
  const w=document.createElement("div");w.className="dg-wrap";
  const box=document.createElement("div");box.className="dg";box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");
  const p=document.createElement("p");p.textContent=msg;box.appendChild(p);
  let inp:HTMLInputElement|null=null;
  if(input){inp=document.createElement("input");inp.type="text";inp.value=def;if(o.placeholder)inp.placeholder=o.placeholder;box.appendChild(inp)}
  const row=document.createElement("div");row.className="dg-b";
  const c=document.createElement("button");c.type="button";c.className="dg-c";c.textContent=o.cancel||(en()?"Cancel":"Soke");
  const k=document.createElement("button");k.type="button";k.className="dg-o"+(o.danger?" red":"");k.textContent=o.ok||(en()?"OK":"Ok");
  row.append(c,k);box.appendChild(row);w.appendChild(box);document.body.appendChild(w);
  let off=()=>{};
  const close=(v:T)=>{off();document.removeEventListener("keydown",key,true);w.remove();try{prev?.focus()}catch{/* ignore */}res(v)};
  function key(e:KeyboardEvent){if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close(cancelVal)}else if(e.key==="Enter"&&(!input||document.activeElement===inp)){e.preventDefault();e.stopPropagation();close(okVal(inp?inp.value:""))}}
  document.addEventListener("keydown",key,true);
  off=pushBack(()=>close(cancelVal));
  c.onclick=()=>close(cancelVal);k.onclick=()=>close(okVal(inp?inp.value:""));
  w.addEventListener("mousedown",e=>{if(e.target===w)close(cancelVal)});
  setTimeout(()=>{(inp||k).focus();inp?.select()},30)})}
export const askConfirm=(msg:string,o:DialogOpts={})=>show<boolean>(msg,false,"",o,false,()=>true);
export const askPrompt=(msg:string,def="",o:DialogOpts={})=>show<string|null>(msg,true,def,o,null,v=>v);
