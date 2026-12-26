// @ts-nocheck
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";

// PWA gaba ɗaya a nan: manifest, service worker da alamomi ana ƙirƙirar su lokacin build.
const MANIFEST = {
  "name": "LASHA ELITE",
  "short_name": "Lasha Elite",
  "description": "Shirya da bin diddigin gasa",
  "lang": "ha",
  "dir": "ltr",
  "id": "./",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#10224d",
  "theme_color": "#10224d",
  "categories": ["sports"],
  "icons": [
    { "src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
};

// AN GYARA: an canza v2 zuwa v3
const SW = "const V=\"lasha-elite-v11\";\nself.addEventListener(\"install\",e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.add(\"./\")).catch(()=>{}))});\nself.addEventListener(\"activate\",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});\nself.addEventListener(\"fetch\",e=>{const r=e.request;if(r.method!==\"GET\"||new URL(r.url).origin!==location.origin)return;\nif(r.mode===\"navigate\"){e.respondWith(fetch(r).then(x=>{const cp=x.clone();caches.open(V).then(c=>c.put(\"./\",cp));return x}).catch(()=>caches.match(\"./\")));return}\ne.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok){const cp=x.clone();caches.open(V).then(c=>c.put(r,cp))}return x})))});\n";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "pwa-inject",
      generateBundle() {
        // 1. Saka manifest da service worker
        this.emitFile({ type: "asset", fileName: "manifest.json", source: JSON.stringify(MANIFEST) });
        this.emitFile({ type: "asset", fileName: "sw.js", source: SW });
        
        // 2. Nemo hotunan a cikin fayilolin project din ka suka saka su
        const icons = ["icon-192.png", "icon-512.png", "icon-maskable-512.png"];
        for (const icon of icons) {
          const possiblePaths = [
            path.resolve(process.cwd(), 'public', icon),
            path.resolve(process.cwd(), 'src', icon),
            path.resolve(process.cwd(), icon)
          ];
          
          let iconData = null;
          for (const p of possiblePaths) {
            if (fs.existsSync(p)) {
              iconData = fs.readFileSync(p);
              break;
            }
          }

          if (iconData) {
            this.emitFile({ type: "asset", fileName: icon, source: iconData });
          } else {
            console.warn(`\n⚠️ An kasa samun hoton: ${icon}. Ka tabbatar yana cikin fayil din 'public' ko 'src'.\n`);
          }
        }
      }
    }
  ]
});
