// Serra Alta: coordenadas locais. Piso em metros, borda protegida.
import {malha} from './malha-livre.js?v=80ea9de2e00274';
export const origemSerra=3133;
export const naSerra=q=>({...q,z:q.z-origemSerra});
export const absoluta=q=>({...q,z:q.z+origemSerra});
export const estacao=volta=>({x:10,z:volta?3134.5:134.5,yaw:volta?Math.PI:0,nome:'Trem-bala'});
export const trilhas=[
 {id:'forno',nome:'Forno da Serra',x:12,z:14.65,yaw:0,pitch:0},
 {id:'ipe',nome:'Ipê do Vento',x:0,z:24,yaw:0,pitch:.33},
 {id:'bosque',nome:'Bosque de araucárias',x:-15,z:43,yaw:0,pitch:.2},
 {id:'miradouro',nome:'Varanda do vale',x:6,z:58,yaw:.36,pitch:.11}
];
export const pinheiros=[[-17,5,9],[-11,9,5.2],[-20,13,12],[20,5,7],[21,24,9],[17,27,6.8],
 [-21,33,8],[-11,35,9],[-18,39,12],[-10,44,10],[-21,46,7.6],[-18,51,11],[-10,53,7.5],
 [-20,54,8.5],[-4,56,5.2],[21,51,10],[18,55,6.9]];
export const jardineiras=[[-6,8],[16,9],[3,14],[17,33],[-8,22],[-6,50],[15,50]];
export const bancos=[[-4,13],[16,37],[-7,30],[11,53],[-11,48]];
const all=[],walls=[];
function block(x,z,w,d,tall=true){
 const box=[x-w/2,z-d/2,x+w/2,z+d/2];all.push(box);if(tall)walls.push(box);
}
block(12,19.5,8.4,6.6); // Forno
block(0,32,2.5,2.5);   // Ipê
for(const [x,z] of pinheiros)block(x,z,.78,.78);
for(const [x,z] of bancos)block(x,z,3.6,.84,false);
for(const [x,z] of jardineiras)block(x,z,3.6,1.5,false);
export const alta=malha({halfWidth:24,south:0,north:60,all,walls});
export function visita(p){
 const {x,z}=naSerra(p);
 if(x>=8.2&&x<=15.8&&z>13&&z<16.2)return 'forno';
 if(Math.hypot(x,z-32)<8.7)return 'ipe';
 if(z>55&&x>0&&x<12)return 'miradouro';
 if(x<-8&&z>34)return 'bosque';
 return '';
}
