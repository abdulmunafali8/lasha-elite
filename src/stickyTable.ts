// Table irin Copa Facil: TEAMS yana maƙalewa a sama, sunaye suna tsayawa a hagu.
const S="html body .standings .tw";
const css=`
${S}{overflow-x:auto !important;overflow-y:hidden !important;max-height:none !important;padding:0 !important;-webkit-overflow-scrolling:touch}
${S} table{width:max-content !important;min-width:100% !important;max-width:none !important;table-layout:auto !important;border-collapse:separate !important;border-spacing:0 !important}
${S} col{width:auto !important}
${S} th,${S} td{position:static !important;min-width:48px !important;width:auto !important;padding:14px 8px !important;text-align:center !important;white-space:nowrap !important;font-size:15px !important;background:#fff !important}
${S} th:first-child,${S} td:first-child{position:sticky !important;left:0 !important;min-width:50vw !important;max-width:50vw !important;padding-left:12px !important;text-align:left !important;z-index:2 !important}
${S} thead th{position:relative !important;transform:translateY(var(--th,0px));z-index:4 !important;border-bottom:1px solid #e3e8f2 !important}
${S} thead th:first-child{position:sticky !important;z-index:5 !important}
${S} .cr,${S} .cr img,${S} .cr .ph{width:28px !important;height:28px !important;min-width:28px !important;max-width:28px !important;flex-basis:28px !important}
${S} .tcell{gap:8px !important}
${S} .trank{min-width:20px !important;width:20px !important;flex-basis:20px !important;font-size:14px !important}
${S} .tlink{font-size:15px !important}
html[data-theme="dark"] body .standings .tw th,html[data-theme="dark"] body .standings .tw td{background:#111d33 !important}
`;

const update=()=>{
  document.querySelectorAll<HTMLElement>(".standings .tw").forEach(box=>{
    const r=box.getBoundingClientRect();
    const head=box.querySelector("thead")?.getBoundingClientRect().height??0;
    const y=Math.max(0,Math.min(-r.top,r.height-head*2));
    box.style.setProperty("--th",y+"px");
  });
};

if(typeof document!=="undefined"&&!document.getElementById("sticky-table-css")){
  const s=document.createElement("style");
  s.id="sticky-table-css";
  s.textContent=css;
  document.head.appendChild(s);
  // capture=true: yana aiki ko menene yake yin scroll
  document.addEventListener("scroll",update,{capture:true,passive:true});
  addEventListener("resize",update);
}
export {};
