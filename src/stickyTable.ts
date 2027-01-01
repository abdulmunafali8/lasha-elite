// Table irin Copa Facil: header da LEADERBOARD a tsaye, ƙungiyoyi kaɗai suke roll.
const A="html body .app.lb";
const S=A+" .standings";
const T=S+" .tw";
const css=`
${A}{display:flex !important;flex-direction:column !important;height:100vh !important;height:100dvh !important;min-height:0 !important;overflow:hidden !important;background:#101a33 !important}
${A}>header{flex:none !important}
${S}{flex:1 1 0 !important;min-height:0 !important;display:flex !important;flex-direction:column !important;margin:0 !important;padding:0 !important;background:#101a33 !important;color:#fff !important}
${S}>.pad{flex:none !important;background:#001524 !important;padding:16px 12px 12px !important;border-bottom:1px solid #202c48 !important}
${S} .eyebrow{color:#fff !important;font-size:12px !important;letter-spacing:2px !important}
${S} .sel{color:#fff !important;background-color:transparent !important;border:0 !important;font-size:21px !important;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'><path d='M1 1l5 5 5-5' fill='none' stroke='white' stroke-width='2'/></svg>") !important}
${S} .sel option{color:#000 !important;background:#fff !important}
${S} .halfpill{width:68px !important;height:23px !important;background:#142755 !important}
${T}{flex:1 1 0 !important;min-height:0 !important;overflow:auto !important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;max-height:none !important;margin:0 !important;padding:0 !important;border:0 !important;border-radius:0 !important;box-shadow:none !important;background:#101a33 !important}
${T} table{width:max-content !important;min-width:100% !important;max-width:none !important;table-layout:auto !important;border-collapse:separate !important;border-spacing:0 !important;background:#101a33 !important;color:#fff !important}
${T} col{width:auto !important}
${T} table tr>th,${T} table tr>td{position:static !important;left:auto !important;box-shadow:none !important;width:auto !important;min-width:36px !important;max-width:none !important;padding:0 6px !important;text-align:center !important;white-space:nowrap !important;border:0 !important;border-bottom:1px solid #202c48 !important;background:#101a33 !important;color:#fff !important}
${T} table tbody tr>td{height:57px !important;font-size:15px !important;font-weight:500 !important}
${T} table tbody tr>td:nth-child(2) b{color:#fff !important;font-size:16px !important}
${T} table thead tr>th{position:sticky !important;top:0 !important;z-index:4 !important;height:34px !important;font-size:12px !important;font-weight:800 !important}
${T} table tr>th:first-child,${T} table tr>td:first-child{display:table-cell !important;position:sticky !important;left:0 !important;z-index:2 !important;min-width:48vw !important;max-width:48vw !important;padding:0 6px 0 12px !important;text-align:left !important}
${T} table thead tr>th:first-child{z-index:5 !important}
${T} .tcell{gap:8px !important}
${T} .trank{width:20px !important;min-width:20px !important;flex:0 0 20px !important;color:#c5cee4 !important;font-size:14px !important}
${T} .cr{width:22px !important;height:26px !important;min-width:22px !important;max-width:22px !important;flex:0 0 22px !important;border-radius:0 !important;background:#fff !important}
${T} .cr img{width:22px !important;height:22px !important;border-radius:0 !important}
${T} .tlink{color:#fff !important;font-size:14px !important;font-weight:700 !important}
${T} .lbkey{position:sticky;left:0;width:100vw;max-width:100%;box-sizing:border-box;margin:0;padding:14px 12px 40px;font-size:12px;line-height:1.6;color:#8f9bb8;white-space:normal}
`;
if(typeof document!=="undefined"&&!document.getElementById("sticky-table-css")){
  const s=document.createElement("style");
  s.id="sticky-table-css";
  s.textContent=css;
  document.head.appendChild(s);
}
export {};
