// Torre Orla · local X: -4.5..4.5, local Z: -12..0, north-facing exit.
// Ground, garden and loft share X/Z. Only altitude changes in a lift or on stairs.
import {malha} from './malha-livre.js?v=80ea9de2e00274';
import {limit} from './projecao.js?v=80ea9de2e00274';
const {abs,hypot,sin,cos,min,max,atan2}=Math;
export const alturaPiso=4.2;
export const pisos=Object.freeze(['Café Orla','Jardim de inverno','Loft do Mirante']);
const y=i=>i*alturaPiso;
const blend=t=>t*t*(3-2*t);
export const cabine=Object.freeze({x:-2.64,z:-2.02});
export const acesso=Object.freeze({x:-2.64,z:-4.13});
export const passagem=Object.freeze({x:0,z:-1.24});
export const alvos=Object.freeze([
 {x:-2.55,z:-8.34,nome:'Balcão de café'},
 {x:-1.29,z:-7.37,nome:'Flor da noite'},
 {x:.42,z:-1.56,nome:'Janela da cidade'}
].map(Object.freeze));
const geo=[
 [-4.5,-12,-4.44,0],[4.44,-12,4.5,0],[-4.5,-12,4.5,-11.92],
 [-4.5,-.07,-1.38,0],[1.38,-.07,4.5,0], // Rooftop exit
 [-4.11,-3.46,-4.02,-.56],[-1.26,-3.46,-1.17,-.56],[-4.1,-.62,-1.2,-.54],
 [-4.1,-3.43,-3.68,-3.36],[-1.6,-3.43,-1.2,-3.36],
 [1.85,-9.99,1.94,-2.01] // Stair guardrail
];
export const moveis=[
 [[-4.17,-10.3,-1.1,-9.29],[.17,-7.24,1.12,-6.28],[-4.17,-7.55,-3.26,-6.66]],
 [[-4.1,-10.9,-2.04,-9.56],[-4.06,-8.83,-2.4,-5.9],[.04,-7.5,1.46,-5.91]],
 [[-4.08,-10.91,-1.2,-9.06],[-4.11,-7.69,-3.3,-5.54],[-2.01,-7.4,-.76,-6.4]]
];
const meshes=moveis.map((items,i)=>{
 const walls=[...geo];
 // No lateral exit at the high landings. The stairs are entered only at their ends.
 if(i)walls.push([-1.38,-.07,1.38,0]);
 if(!i)walls.push([1.9,-10,4.5,-9.96]);
 if(i===2)walls.push([1.9,-2.04,4.5,-2]);
 const all=[...walls,...items,[1.88,-9.97,4.5,-2.03]];
 return malha({halfWidth:4.19,south:-11.62,north:i?-.25:.08,all,walls});
});
const entrada=q=>abs(q.x)<=1.03&&q.z>=-.57&&q.z<=.98;
const perto=(p,q,d)=>hypot(p.x-q.x,p.z-q.z)<=d;
const livre=(q,f)=>meshes[f].open(q.x,q.z);
const norm=(q,prev)=>{
 const dx=q.x-prev.x,dz=q.z-prev.z;
 return hypot(dx,dz)<.00001?null:atan2(dx,dz)
};
const MIN=-10.26,MAX=-1.74; // Approach clearance around the two landing nosings.
const tDegrau=z=>limit((-2-z)/8,0,1);
function boca(x,z){
 return x>=2.26&&x<=4.12&&z<=MAX&&z>=MIN;
}
export function torre({x=0,z=-15}={}){
 if(![x,z].every(Number.isFinite))throw Error('Posição da torre inválida.');
 const local=p=>({...p,x:p.x-x,z:p.z-z});
 const global=p=>({...p,x:p.x+x,z:p.z+z});
 const saida=global({x:0,z:.72,nome:'Mirante'});
 const frente=global({x:0,z:0,nome:'Torre Orla'});
 const spawned=()=>global({x:.68,z:-3.8,altura:y(2),yaw:-.05,pitch:-.048,walk:0});
 let f=0,escada=null,elevador=null,dentro=false;
 const start=(p,top=true)=>{
   if(dentro||p.transit)return false;
   if(top){
     f=2;Object.assign(p,spawned())
   }else{
     const q=local(p);
     if(!entrada(q)||q.z>.08||abs(p.altura||0)>.01)return false;
     f=0;p.altura=0
   }
   dentro=true;
   return true;
 };
 const aqui=p=>dentro&&!elevador&&escada===null&&perto(local(p),cabine,1.13);
 function label(p){
   if(!dentro)return '';
   if(elevador)return pisos[elevador.dest];
   if(escada!==null)return '';
   if(aqui(p))return 'Escolher andar';
   if(perto(local(p),acesso,1.05))return 'Entrar no elevador';
   return perto(local(p),alvos[f],1.16)?alvos[f].nome:''
 }
 function toggle(p,dest){
   if(!aqui(p)||!Number.isInteger(dest)||!pisos[dest]||dest===f||p.transit)return false;
   elevador={dest,partida:f,t:0,tempo:.85+abs(dest-f)*1.26,aberto:1};
   p.walk=0;return true
 }
 function deslocar(q,dx,dz){
   const ok=(a,b)=>{
     if(!f&&entrada({x:a,z:b}))return true;
     return meshes[f].open(a,b)
   };
   const test=(x,z)=>{
     if(escada!==null){
       if(x<2.24||x>4.13)return false;
       if(z>=MAX||z<=MIN){
         const novo=escada+(z<=MIN?1:0);
         if(!livre({x,z},novo))return false;
         f=novo;escada=null
       }
       return true
     }
     if(boca(x,z)){
       if(q.z>=MAX&&f<2){escada=f;return true}
       if(q.z<=MIN&&f>0){escada=f-1;return true}
       return false
     }
     return ok(x,z)
   };
   const n=max(1,Math.ceil(hypot(dx,dz)/.085));
   for(let i=0;i<n;i++){
     if(dx&&test(q.x+dx/n,q.z))q.x+=dx/n;
     if(dz&&test(q.x,q.z+dz/n))q.z+=dz/n;
     if(!f&&escada===null&&q.z>.12&&entrada(q)){dentro=false;break}
   }
   q.altura=escada===null?y(f):y(escada+tDegrau(q.z))
 }
 function move(p,dx,dz){
   if(!dentro||elevador||![dx,dz].every(Number.isFinite)||hypot(dx,dz)>8)return false;
   const q=local(p);
   deslocar(q,dx,dz);
   Object.assign(p,{x:q.x+x,z:q.z+z,altura:q.altura});
   return true
 }
 function step(p,dt,{dx=0,dz=0}={}){
   if(!dentro||!Number.isFinite(dt)||dt<0)return false;
   dt=min(dt,.1);
   if(elevador){
     const a=elevador;
     a.t+=dt;
     const porta=.48;
     const u=limit((a.t-porta)/a.tempo,0,1);
     p.altura=y(a.partida+(a.dest-a.partida)*blend(u));
     a.aberto=1-blend(limit(min(a.t,a.tempo+2*porta-a.t)/porta,0,1));
     if(a.t>=a.tempo+2*porta){
       f=a.dest;p.altura=y(f);elevador=null
     }
     return true
   }
   const prev={x:p.x,z:p.z};
   const k=dt*2.98/max(1,hypot(dx,dz));
   move(p,(dx*cos(p.yaw)+dz*sin(p.yaw))*k,(dz*cos(p.yaw)-dx*sin(p.yaw))*k);
   const h=norm(p,prev);
   if(h!==null)p.faceAngle=h;
   p.walk+=((h===null?0:1)-p.walk)*min(1,dt*14);
   return true
 }
 function route(p,dest){
   if(!dentro||elevador||escada!==null)return [];
   const a=local(p),b=local(dest);
   if(![a.x,a.z,b.x,b.z].every(Number.isFinite))return [];
   if(!f&&b.z>0){
     const path=meshes[0].route(a,passagem);
     return path.length?[...path.map(global),saida]:[]
   }
   return meshes[f].route(a,b).map(global)
 }
 // Optical transform: use height once only in camera.start; subtract the local
 // ground offset for a player or a tap-to-walk ray, then restore the world.
 function chao(r,p,d,u,v){
   if(!dentro||escada!==null||elevador)return null;
   r.start({...p,altura:0},d,r.eco);
   const q=r.chao(u,v);
   r.start(p,d,r.eco);
   if(!q)return null;
   const a=local(q);
   return livre(a,f)?q:null
 }
 function boom(p){
   if(!dentro)return 0;
   const a=local(p);
   if(elevador||escada!==null||perto(a,cabine,1.4))return 0;
   const raw=meshes[f].boom(a);
   return min(raw,3.25)
 }
 return {
   local,global,start,step,route,move,label,toggle,aqui,chao,boom,saida,frente,
   get dentro(){return dentro},get andar(){return f},get elevador(){return elevador},
   get escada(){return escada},get bloqueado(){return elevador!==null},
   get andarNome(){return elevador?'Elevador · '+pisos[elevador.dest]:escada===null?pisos[f]:'Escadaria'},
   get altura(){return y(f)},
   get entrada(){return global(acesso)},
   get cabine(){return global(cabine)},
   get alvo(){return global(alvos[f])},
   get subir(){return f<2?global({x:3.15,z:-1.06}):null},
   get descer(){return f>0?global({x:3.15,z:-10.94}):null}
 }
}
