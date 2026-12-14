const css=`
.sp-page{min-height:100vh;background:#fff;color:#10224d}
.sp-hd{display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top) + 12px) 16px 12px;background:#10224d;color:#fff}
.sp-hd h1{flex:1;margin:0;font-size:1.35rem;font-weight:800;text-align:center}
.sp-hd button{background:none;border:0;color:#fff;font-size:1.6rem;cursor:pointer;padding:4px 10px}
.sp-body{padding:16px;display:grid;gap:14px}
.sp-sec{border:1px solid #dfe5f1;border-radius:16px;overflow:hidden;background:#fff}
.sp-sechead{display:flex;align-items:center;gap:12px;padding:14px 16px;background:#eef2fb;font-weight:800;color:#10224d}
.sp-sechead .ic{width:40px;height:40px;border-radius:12px;background:#e1e8f7;display:grid;place-items:center;color:#10224d}
.sp-sechead .cnt{margin-left:auto;width:36px;height:36px;border-radius:50%;background:#10224d;color:#fff;display:grid;place-items:center;font-weight:800}
.sp-empty{padding:20px;text-align:center;color:#10224d;font-weight:600}
.sp-item{display:flex;align-items:center;gap:12px;padding:12px 16px;border-top:1px solid #eef2fb;cursor:pointer}
.sp-item img{width:52px;height:52px;border-radius:10px;object-fit:cover;background:#eef2fb}
.sp-item .g{flex:1;min-width:0}.sp-item b{display:block;font-size:1rem}.sp-item small{color:#64748b}
.sp-item button{background:none;border:0;color:#d92d3a;font-size:1.1rem;cursor:pointer}
.sp-ov{position:fixed;inset:0;background:rgba(5,10,25,.6);z-index:120;display:flex;align-items:flex-end;justify-content:center}
.sp-sheet{width:100%;max-width:560px;max-height:92vh;overflow-y:auto;background:#fff;color:#10224d;border-radius:28px 28px 0 0;padding:22px 20px calc(24px + env(safe-area-inset-bottom))}
.sp-sheet-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.sp-sheet-top h2{margin:0;font-size:1.4rem;font-weight:800}
.sp-sheet-top button{background:none;border:0;font-size:1.6rem;color:#10224d;cursor:pointer}
.sp-row{display:flex;gap:14px;align-items:flex-start;margin-bottom:14px}
.sp-logo{width:78px;height:78px;border-radius:16px;border:1.5px solid #dfe5f1;background:#f4f6fb;display:grid;place-items:center;text-align:center;font-size:.72rem;color:#64748b;cursor:pointer;overflow:hidden;flex:none}
.sp-logo img{width:100%;height:100%;object-fit:cover}
.sp-fl{position:relative;flex:1;margin-top:8px}
.sp-fl input,.sp-fl select,.sp-fl textarea{width:100%;box-sizing:border-box;border:1.5px solid #cfd6e6;border-radius:10px;padding:16px 12px 6px;font:inherit;font-size:1rem;color:#10224d;background:#fff;outline:none}
.sp-fl span{position:absolute;top:-9px;left:12px;background:#fff;padding:0 6px;font-size:.78rem;font-weight:700;color:#64748b}
.sp-chk{display:flex;align-items:center;gap:12px;padding:10px 4px;font-weight:700}
.sp-chk input{width:24px;height:24px;accent-color:#10224d}
.sp-ban{border:1.5px solid #dfe5f1;border-radius:16px;padding:12px;margin-bottom:14px}
.sp-ban-hd{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:10px}
.sp-ban-hd small{color:#64748b;font-weight:600}
.sp-add{height:96px;border-radius:12px;background:#f4f6fb;display:grid;place-items:center;color:#10224d;font-weight:800;cursor:pointer;text-align:center;overflow:hidden;gap:4px}
.sp-add img{width:100%;height:100%;object-fit:cover}
.sp-time{display:flex;align-items:center;justify-content:space-between;font-weight:800;margin:14px 0 6px}
.sp-time b{color:#2a4a8f}
.sp-range{-webkit-appearance:none;width:100%;height:6px;border-radius:3px;background:#dfe5f1;outline:none;margin:10px 0 18px}
.sp-range::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#10224d;cursor:pointer}
.sp-foot{display:flex;justify-content:flex-end;border-top:1px solid #eef2fb;padding-top:14px;margin-top:10px}
.sp-save{background:#10224d;color:#fff;border:0;border-radius:999px;padding:14px 34px;font:inherit;font-weight:800;font-size:1.05rem;cursor:pointer}
.sp-save:disabled{opacity:.5}
.sp-menu{position:fixed;inset:0;background:rgba(5,10,25,.55);z-index:120;display:grid;place-items:center;padding:24px}
.sp-mcard{background:#f4f6fb;border-radius:24px;padding:20px;width:min(92vw,420px);max-height:90vh;overflow-y:auto}
.sp-mcard h3{margin:0 0 14px;font-size:1.2rem;color:#10224d}
.sp-opt{display:block;width:100%;text-align:left;background:none;border:0;padding:12px 4px;font:inherit;color:#10224d;cursor:pointer;border-bottom:1px solid #e3e8f2}
.sp-opt b{display:block;font-size:1.05rem}.sp-opt small{color:#475569;font-size:.88rem}
.sp-line{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #eef2fb;font-weight:700;color:#10224d;cursor:pointer}
.sp-line .ic{width:26px;display:grid;place-items:center;color:#10224d}
.sp-line input[type=checkbox]{width:22px;height:22px;accent-color:#10224d}
.sp-line.inp{display:grid;gap:6px;font-weight:700;padding:10px 0}
.sp-line.inp input{width:100%;height:48px;border:1.5px solid #cfd6e6;border-radius:10px;padding:0 12px;font:inherit;color:#10224d}
`;
if(typeof document!=="undefined"&&!document.getElementById("sp-pp-css")){
  const s=document.createElement("style");s.id="sp-pp-css";s.textContent=css;document.head.appendChild(s);
}
export {};
