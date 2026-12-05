/* Turns whatever a person pastes (full link, hash, bare id, short code) into an in-app route, or null. */
export function resolveAppLink(raw:string):string|null{
let v=(raw||"").trim().replace(/^[<"'\s]+|[>"'\s]+$/g,"");
if(!v)return null;
try{v=decodeURIComponent(v)}catch{/* keep it as typed */}
const i=v.indexOf("#");const h=i>=0?v.slice(i):"";
let m:RegExpMatchArray|null;
if((m=h.match(/^#\/competition\/([A-Za-z0-9_-]+)/)))return"#/competition/"+m[1];
if((m=h.match(/^#\/organizer\/([A-Za-z0-9_-]+)/)))return"#/organizer/"+m[1];
if((m=h.match(/^#\/join\/([A-Za-z0-9_-]+)/)))return"#/join/"+m[1];
if((m=h.match(/^#\/c\/([A-Za-z0-9]+)/)))return"#/c/"+m[1].toLowerCase();
if(!h){if(/^[A-Za-z0-9]{15,}$/.test(v))return"#/competition/"+v;if(/^[A-Za-z0-9]{6}$/.test(v))return"#/c/"+v.toLowerCase()}
return null}
