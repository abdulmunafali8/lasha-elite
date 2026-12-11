import {useMemo} from "react";
import {collection,query,where} from "firebase/firestore";
import {db} from "./firebase";import {useLive} from "./hooks";
/** Ids ɗin gasoshin da wannan mai amfani ke bi, ya mallaka, ko yake gudanarwa (moderator). */
export function useRelevantIds(uid?:string){
const fol=useLive<{id:string}>(useMemo(()=>uid?query(collection(db,"competitions"),where("followers","array-contains",uid)):null,[uid]));
const own=useLive<{id:string}>(useMemo(()=>uid?query(collection(db,"competitions"),where("ownerId","==",uid)):null,[uid]));
const mod=useLive<{id:string}>(useMemo(()=>uid?query(collection(db,"competitions"),where(`mods.${uid}.name`,">","")):null,[uid]));
const ids=useMemo(()=>new Set([...fol.d,...own.d,...mod.d].map(c=>c.id)),[fol.d,own.d,mod.d]);
return{ids,loading:fol.loading||own.loading||mod.loading};
}
