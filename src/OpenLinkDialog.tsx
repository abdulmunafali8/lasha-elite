import {useEffect,useRef} from "react";
import {createPortal} from "react-dom";

/* "Open link" dialog (replaces the browser prompt) */
type Props={title:string;sub:string;placeholder:string;cancel:string;open:string;value:string;error:string;onChange:(v:string)=>void;onClose:()=>void;onSubmit:()=>void};
const CSS=`
.olx{--olc:#fff;--oln:#dfe5f1;--oli:#f4f6fb;--olt:#0d1a3a;--olm:#66728f;--olb:rgba(16,34,77,.07);position:fixed;inset:0;z-index:100000;display:grid;place-items:center;padding:16px;background:rgba(3,8,20,.62);animation:olf .15s ease-out}
html[data-theme="dark"] .olx{--olc:#111c36;--oln:#25324b;--oli:#0d1730;--olt:#f2f5fb;--olm:#aab6d0;--olb:rgba(255,255,255,.07)}
.olx *{box-sizing:border-box}
.olc{width:min(100%,460px);padding:22px;border-radius:28px;border:1.5px solid var(--oln);background:var(--olc);color:var(--olt);box-shadow:0 30px 70px -20px rgba(0,0,0,.6);animation:olp .2s ease-out}
.olh{display:flex;align-items:center;justify-content:space-between}
.olic{width:56px;height:56px;border-radius:18px;background:#13266a;color:#fff;display:grid;place-items:center}
.olxb{width:44px;height:44px;border-radius:50%;border:0;background:var(--olb);color:var(--olm);display:grid;place-items:center;cursor:pointer;padding:0}
.olc h2{margin:18px 0 8px;font-size:1.8rem;line-height:1.15;font-weight:800;color:var(--olt)}
.olc p.olsub{margin:0 0 18px;color:var(--olm);font-size:1.02rem;line-height:1.5;font-weight:600}
.olin{display:flex;align-items:center;gap:12px;height:60px;padding:0 16px;border-radius:18px;border:1.5px solid var(--oln);background:var(--oli);color:var(--olm);transition:border-color .15s,box-shadow .15s}
.olin:focus-within{border-color:#2a4a8f;box-shadow:0 0 0 4px rgba(42,74,143,.25)}
.olin input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:var(--olt);font:inherit;font-size:1.1rem;padding:0}
.olin input::placeholder{color:var(--olm);opacity:.8}
.olerr{margin:10px 4px 0;color:#ff6b73;font-weight:700;font-size:.92rem}
html:not([data-theme="dark"]) .olerr{color:#d92d3a}
.olbt{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:20px}
.olbt button{height:58px;border-radius:18px;font:inherit;font-weight:800;font-size:1.08rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px}
.olcn{border:1.5px solid var(--oln);background:transparent;color:var(--olt)}
.olgo{border:0;background:linear-gradient(135deg,#13266a,#1f3f8f);color:#fff}
.olx button:focus-visible{outline:3px solid #f2c14e;outline-offset:2px}
@keyframes olf{from{opacity:0}to{opacity:1}}@keyframes olp{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.olx,.olc{animation:none}}
`;
const Ic=({d,s=24}:{d:string;s?:number})=><svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
const LINK="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1";

export default function OpenLinkDialog({title,sub,placeholder,cancel,open,value,error,onChange,onClose,onSubmit}:Props){
const ref=useRef<HTMLInputElement>(null);
useEffect(()=>{const id=window.setTimeout(()=>ref.current?.focus(),60);const k=(e:KeyboardEvent)=>{if(e.key==="Escape")onClose()};addEventListener("keydown",k);return()=>{window.clearTimeout(id);removeEventListener("keydown",k)}},[onClose]);
return createPortal(<div className="olx" onClick={onClose}><style>{CSS}</style>
<form className="olc" role="dialog" aria-modal="true" aria-label={title} onClick={e=>e.stopPropagation()} onSubmit={e=>{e.preventDefault();onSubmit()}} noValidate>
<div className="olh"><span className="olic"><Ic d={LINK} s={26}/></span><button type="button" className="olxb" aria-label={cancel} onClick={onClose}><Ic d="M6 6l12 12M18 6L6 18" s={22}/></button></div>
<h2>{title}</h2><p className="olsub">{sub}</p>
<div className="olin"><Ic d={LINK} s={22}/><input ref={ref} type="text" inputMode="url" autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder={placeholder} aria-label={placeholder} aria-invalid={!!error} value={value} onChange={e=>onChange(e.target.value)}/></div>
{error&&<p className="olerr" role="alert">{error}</p>}
<div className="olbt"><button type="button" className="olcn" onClick={onClose}>{cancel}</button><button type="submit" className="olgo">{open}<Ic d="M5 12h14M13 6l6 6-6 6" s={22}/></button></div>
</form></div>,document.body)}
