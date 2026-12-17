// Uma só malha em metros. Os grafos dentro de cada bairro continuam locais;
// a passarela convexa permite uni-los sem procurar caminho a cada quadro.
import * as zero from './rota-alta-toque.js?v=e918b706faba51';
import * as cais from './ambar-planta.js?v=80ea9de2e00274';
import {alta,origemSerra,naSerra,absoluta} from './serra-planta.js?v=80ea9de2e00274';
export const offset=108;
export const local=q=>({...q,z:q.z-offset});
export const global=q=>({...q,z:q.z+offset});
export const pontaA={x:0,z:15},pontaB={x:0,z:80};
const area=z=>z<=15?0:z<80?1:2;
export function open(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 if(z>=origemSerra)return alta.open(x,z-origemSerra);
 return z<=15?zero.open(x,z):z>=80?cais.open(x,z-offset):Math.abs(x)<=3.2;
}
export function move(p,dx,dz){
 // Evita cortar quinas mesmo nos quadros mais lentos do celular.
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15));
 for(let i=0;i<n;i++){
   if(open(p.x+dx/n,p.z))p.x+=dx/n;
   if(open(p.x,p.z+dz/n))p.z+=dz/n;
 }
}
export function boom(p){
 if(p.z>=origemSerra)return alta.boom(naSerra(p));
 return p.z<=20?zero.boom(p):p.z>=75?cais.boom(local(p)):4.6;
}
export const canSee=zero.canSee;
export function route(p,q){
 if(!open(p.x,p.z)||!open(q.x,q.z))return [];
 // A serra não tem passeio sobre os trilhos. Só o trem atravessa o vale.
 if(p.z>=origemSerra||q.z>=origemSerra){
   if(p.z<origemSerra||q.z<origemSerra)return [];
   return alta.route(naSerra(p),naSerra(q)).map(absoluta)
 }
 const a=area(p.z),b=area(q.z);
 if(a===b)return a===0?zero.route(p,q):a===2?cais.route(local(p),local(q)).map(global):[q];
 const red=a===0?zero.route(p,pontaA):a===2?cais.route(local(p),local(pontaB)).map(global):[];
 const blue=b===0?zero.route(pontaA,q):b===2?cais.route(local(pontaB),local(q)).map(global):[q];
 if(a!==1&&!red.length||!blue.length)return [];
 if(b!==1)red.push(b===2?pontaB:pontaA);
 return [...red,...blue];
}
