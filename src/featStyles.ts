// Salon sabbin abubuwa: filin wasa (lineup), shafin ƙungiya, Referees da Places.
// Ana saka shi kai tsaye ta JavaScript, don haka ba sai an canza styles.css ba.
const css=`
.pt-tabs{display:flex;gap:8px;margin:6px 0 10px}
.pt-tab{flex:1;min-width:0;display:flex;align-items:center;gap:8px;justify-content:center;padding:8px 10px;border-radius:14px;border:1px solid rgba(128,138,168,.4);background:transparent;font:inherit;font-weight:800;font-size:.85rem;cursor:pointer;color:inherit}
.pt-tab span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pt-tab.on{background:var(--navy,#10224d);color:#fff;border-color:transparent}
.pt-tab img{width:20px;height:20px;object-fit:contain;border-radius:50%;background:#fff;flex:none}
.pt-svg{width:100%;height:auto;display:block;border-radius:14px}
.pt-note{margin:8px 2px 0;font-size:.8rem;opacity:.7}
.tlink{background:none;border:0;padding:0;margin-left:8px;font:inherit;font-weight:800;color:inherit;cursor:pointer;text-align:left}
.tp{position:fixed;inset:0;z-index:80;background:var(--bg,#f5f6fa);overflow-y:auto;color:var(--ink,#14204a)}
.tp-top{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 10px;background:var(--navy,#10224d);color:#fff}
.tp-top button{background:none;border:0;color:#fff;width:40px;height:40px;display:grid;place-items:center;border-radius:50%;cursor:pointer}
.tp-top b{font-size:1.05rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tp-in{max-width:760px;margin:0 auto;padding:16px 14px 60px}
.tp-head{display:flex;align-items:center;gap:14px;margin-bottom:14px}
.tp-head h2{margin:0;font-size:1.3rem}
.tp-cr{width:64px;height:64px;border-radius:50%;background:#fff;display:grid;place-items:center;overflow:hidden;border:1px solid rgba(128,138,168,.35);flex:none;font-weight:800;color:#10224d}
.tp-cr img{width:100%;height:100%;object-fit:contain;padding:6px;box-sizing:border-box}
.tp-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(54px,1fr));gap:8px;margin-bottom:14px}
.tp-sum div{background:var(--card,#fff);border:1px solid rgba(128,138,168,.28);border-radius:14px;padding:8px 4px;text-align:center}
.tp-sum b{display:block;font-size:1.15rem}.tp-sum span{font-size:.68rem;font-weight:800;opacity:.65;letter-spacing:.04em}
.tp-tabs{display:flex;gap:8px;margin:4px 0 10px}
.tp-tabs button{flex:1;padding:10px;border-radius:14px;border:0;background:rgba(128,138,168,.18);font:inherit;font-weight:800;cursor:pointer;color:inherit}
.tp-tabs button.on{background:var(--navy,#10224d);color:#fff}
.tp-th,.tp-ar{display:grid;grid-template-columns:minmax(0,1fr) repeat(4,44px);align-items:center;gap:2px}
.tp-th{padding:6px 4px;font-size:.7rem;font-weight:800;opacity:.65;text-align:center;letter-spacing:.03em}.tp-th span:first-child{text-align:left}
.tp-ar{padding:10px 4px;border-bottom:1px solid rgba(128,138,168,.25);text-align:center}
.tp-ar .nm{display:flex;align-items:center;gap:10px;text-align:left;min-width:0}
.tp-ar .nm div{min-width:0}.tp-ar .nm b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tp-ar .nm small{opacity:.65}
.tp-av{width:36px;height:36px;border-radius:50%;background:var(--navy,#10224d);color:#e8bd60;display:grid;place-items:center;font-weight:800;font-size:.8rem;flex:none}
.tp-mm{display:flex;align-items:center;gap:10px;width:100%;padding:12px 4px;border:0;border-bottom:1px solid rgba(128,138,168,.25);background:none;font:inherit;color:inherit;cursor:pointer;text-align:left}
.tp-mm .tm{flex:1;min-width:0}.tp-mm .tm b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tp-mm .tm small{opacity:.65}
.tp-mm .sc{font-weight:800;min-width:56px;text-align:right}
.rp-add{display:grid;gap:8px;margin:8px 0 12px}
.rp-add .r{display:flex;gap:8px}.rp-add input,.rp-add select{flex:1;min-width:0;height:42px;border-radius:12px;border:1px solid rgba(128,138,168,.45);padding:0 12px;font:inherit;background:transparent;color:inherit}
.rp-row{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid rgba(128,138,168,.25)}
.rp-row .g{flex:1;min-width:0}.rp-row .g b{display:block;overflow-wrap:anywhere}.rp-row .g small{opacity:.65}
.rp-row select{height:34px;border-radius:10px;border:1px solid rgba(128,138,168,.45);background:transparent;color:inherit;font:inherit;max-width:42%}
.ms-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.ms-more{position:absolute;right:10px;top:calc(100% - 4px);z-index:5;min-width:210px;background:#fff;color:#14204a;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.45);overflow:hidden;display:grid}
.ms-more button{background:none;border:0;text-align:left;padding:13px 16px;font:inherit;font-weight:700;color:#14204a;cursor:pointer;border-bottom:1px solid #e6e9f3}.ms-more button:last-child{border-bottom:0}
.ms-top{position:relative}
.mv-sc{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;text-align:center;margin:10px 0 4px}
.mv-sc .tm{display:grid;justify-items:center;gap:6px;font-weight:800}.mv-sc .tm .tp-cr{width:56px;height:56px}
.mv-sc b.big{font-size:2.4rem;font-weight:900;letter-spacing:2px}
.mv-meta{text-align:center;opacity:.7;font-size:.85rem;margin:2px 0 14px}
.mv-h{margin:18px 2px 6px;font-size:.78rem;font-weight:800;letter-spacing:.08em;opacity:.65;text-transform:uppercase}
.mv-off{display:flex;align-items:center;gap:8px;padding:8px 2px;border-bottom:1px solid rgba(128,138,168,.25)}
.mv-cols{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.mv-pl{display:flex;align-items:center;gap:6px;padding:7px 2px;border-bottom:1px solid rgba(128,138,168,.2);font-size:.9rem}
.mv-pl span.ic{margin-left:auto;white-space:nowrap}
.mv-mv{display:flex;gap:10px;padding:8px 2px;border-bottom:1px solid rgba(128,138,168,.2);font-size:.9rem}
.mv-mv .mn{font-weight:800;min-width:34px}`;
if(typeof document!=="undefined"&&!document.getElementById("feat-css")){const s=document.createElement("style");s.id="feat-css";s.textContent=css;document.head.appendChild(s)}
export {};
