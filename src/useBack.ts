// Back na waya yana rufe abin da yake buɗe a sama (export, match sheet, team, menu), ba shafin ba.
import {useEffect,useRef} from "react";

type Layer={close:()=>void};
const stack:Layer[]=[];
let pushed=0;        // adadin shigarwar history da muka ƙara
let hash="";         // shafin da aka buɗe abubuwan a kai
let skip=false;      // popstate ɗin da mu muka jawo
let timer=0;

function sync(){
  timer=0;
  if(skip)return;
  if(pushed&&location.hash!==hash)pushed=0;   // an tafi wani shafi: kar a koma baya
  if(!pushed)hash=location.hash;
  while(pushed<stack.length){history.pushState({layer:++pushed},"")}
  if(pushed>stack.length){const n=pushed-stack.length;pushed=stack.length;skip=true;history.go(-n)}
}
const schedule=()=>{if(!timer)timer=window.setTimeout(sync,0)};

if(typeof window!=="undefined"){
  try{history.scrollRestoration="manual"}catch{/* tsohon browser */}
  window.addEventListener("popstate",()=>{
    if(skip){skip=false;schedule();return}
    if(!pushed)return;
    if(location.hash!==hash){pushed=0;return}
    pushed--;
    stack.pop()?.close();
    schedule();
  });
}

/* Ana kira idan an buɗe abu; abin da ya dawo ana kira idan an rufe shi. */
export function pushBack(close:()=>void){
  const layer={close};
  stack.push(layer);schedule();
  return()=>{const i=stack.indexOf(layer);if(i>=0){stack.splice(i,1);schedule()}};
}

export function useBack(open:boolean,close:()=>void){
  const ref=useRef(close);
  ref.current=close;
  useEffect(()=>{if(open)return pushBack(()=>ref.current())},[open]);
}
