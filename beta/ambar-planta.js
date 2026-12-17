// Cobertura de 44 x 56 m. Os móveis, o traçado e a câmera usam a mesma planta.
import {malha} from './malha-livre.js?v=80ea9de2e00274';
export const pontos=[
 {id:'cafe', nome:'Café Garapa', texto:'Lia gira a manivela do moedor. A luz da vitrine corre pelo fio até o cais.', x:-9.6,z:-10.72,yaw:0},
 {id:'radio', nome:'Rádio Cora', texto:'O acorde de abertura da Cora acende as cabines de número par.', x:9.6,z:4.28,yaw:0},
 {id:'roda', nome:'Cais da Roda', texto:'Você liga o refletor do cais. As sombras das cabines passam sobre a baía.',x:0,z:17.8,yaw:0,pitch:.29}
];
export const lojas=[
 {x:-9.6,z:-10,n:0,nome:'GARAPA',sub:'TORRA • COZINHA',cor:'#ffac5b',placa:'CAFÉ',aberta:true},
 {x: 9.6,z:-10,n:1,nome:'TELA 84',sub:'OFICINA DE MODA',cor:'#f181ad',placa:'TELA'},
 {x:-9.6,z:  5,n:2,nome:'FLOR & SAL',sub:'JARDIM AÉREO',cor:'#69efc1',placa:'FLOR'},
 {x: 9.6,z:  5,n:3,nome:'CORA',sub:'RÁDIO • 97.3 FM',cor:'#80e8ff',placa:'RÁDIO',aberta:true}
];
export const bancos=[],floreiras=[],postes=[];
const all=[],walls=[];
function block(x,z,w,d,tall=true){
 const rect=[x-w*.5,z-d*.5,x+w*.5,z+d*.5];
 all.push(rect);
 if(tall)walls.push(rect);
}
for(const {x,z,aberta} of lojas){
 if(!aberta){block(x,z,11.2,8);continue}
 block(x,z+3.2,11.2,1.6);
 for(const s of [-1,1])block(x+s*5.09,z,1.02,8);
 block(x,z+1.36,8.74,1.1,false);
 for(const s of [-1,1])block(x+s*3.83,z-2.35,1.15,1.3,false);
}
for(const s of [-1,1]){
 for(const z of [-23.5,-2.4,12.7,22.8])for(const x of [8,17.7]){
   if(z===-2.4&&x===8)continue;
   bancos.push([s*x,z]);block(s*x,z,3.5,.88,false)
 }
 for(const z of [-18.1,-2.4,12.7,22.8]){
   const x=s*(z===-18.1?13:z===-2.4?8:12.8);
   floreiras.push([x,z]);block(x,z,3,1.45);
 }
 for(const z of [-23,11.2,22.8]){
   const x=s*4.32;postes.push([x,z]);block(x,z,.22,.22)
 }
}
for(const s of [-1,1])block(s*3.85,-17.6,2.1,1.12,false);
export const {open,canSee,boom,move,route}=malha({halfWidth:22,south:-28,north:28,all,walls});
