// Linha 01 · Âmbar → Serra Alta. Mesma escala em metros dos dois bairros.
// express().toggle(p) embarca/desembarca; step(p, segundos, {dx,dz}) é a única
// fonte de tempo. No loop de desenho: scenery() antes e draw() depois do avatar.
// skip(p) adianta só a viagem, sem tirar o controle do desembarque.
import {carriage} from './open-transit.js?v=80ea9de2e00274';
import {limit} from './projecao.js?v=80ea9de2e00274';
// Compartilha uma promessa de carregamento com a entrada de Serra Alta.
// Enquanto a pessoa está na primeira praça, a rota ainda não trafega na rede.
let panorama,loading;
export function preload(){
 return loading??=import('./express-vista.js?v=80ea9de2e00274').then(mod=>panorama=mod,
   error=>{loading=undefined;throw error})
}

const {min,max,abs,cos,sin,hypot,atan2}=Math;
const lerp=(a,b,t)=>a+(b-a)*t;
const curve=x=>(x=limit(x,0,1),x*x*(3-2*x));
const X=10, platformA=134.5, platformB=3134.5, platformGap=5.8;
const A=platformA+platformGap, B=platformB-platformGap;
const length=B-A, duration=52, maxVelocity=80;
const ramp=duration-length/maxVelocity;
const roundEnd=2; // rampa linear de aceleração nas pontas (segundos)
const accel=maxVelocity/(ramp-roundEnd);
// Integral fechada de um perfil com arranque, aceleração constante e alívio.
// Não se somam incrementos à posição: o mesmo instante dá a mesma paisagem,
// mesmo após mudar a cadência de renderização ou o sentido da viagem.
function accelerating(t){
 if(t<roundEnd)return accel*t*t*t/(6*roundEnd);
 if(t>ramp-roundEnd){
   const u=ramp-t;
   return maxVelocity*(ramp/2-u)+accel*u*u*u/(6*roundEnd)
 }
 return accel*(t*t/2-roundEnd*t/2+roundEnd*roundEnd/6)
}
export function distanceAt(t){
 if(t<=0)return 0;
 if(t>=duration)return length;
 if(t<ramp)return accelerating(t);
 if(t>duration-ramp)return length-accelerating(duration-t);
 return maxVelocity*(t-ramp/2)
}

function direction(p){
 return hypot(p.x-X,p.z-platformA)<2.18?1:
        hypot(p.x-X,p.z-platformB)<2.18?-1:0
}
function animate(p,x,z,dt){
 const k=min(1,dt*15),speed=hypot(x,z);
 p.walk=lerp(p.walk||0,min(1,speed/max(.00001,dt*2.35)),k);
 const facing=speed>.0001?atan2(x,z):p.yaw,old=p.faceAngle??facing;
 p.faceAngle=old+k*atan2(sin(facing-old),cos(facing-old));
}
export function express(){
 let a=null;
 function label(p){
   if(!a)return direction(p)?'Embarcar · Trem-bala':'';
   return a.phase==='stopped'?'Descer · '+(a.direction>0?'Serra Alta':'Âmbar'):''
 }
 function toggle(p){
   if(a){
     if(a.phase!=='stopped')return false;
     a.phase='exit';a.timer=0;a.x0=p.x;a.z0=p.z;
     a.exitTime=max(.85,abs(a.z+platformGap*a.direction-p.z)/3.5);
     return true
   }
   const s=direction(p);
   if(!s||p.transit)return false;
   const z=s>0?A:B, dest=s>0?B:A;
   a=p.transit={express:true,vehicle:'train',direction:s,x:X,z,y:0,t:0,
     x0:p.x,z0:p.z,start:z,dest,phase:'boarding',timer:0,progress:0,
     speed:0,doors:1,offset:0,distance:length,heading:s>0?'Serra Alta':'Âmbar'};
   p.faceAngle=p.yaw;p.altura=0;
   return true
 }
 function arrive(){
   a.phase='arrival';a.timer=0;a.z=a.dest;a.progress=1;
   a.offset=duration;a.speed=0;a.doors=0
 }
 function skip(p){
   if(!a||a.phase!=='boarding'&&a.phase!=='ride')return false;
   if(a.phase==='boarding'){p.x=X;p.z=a.dest-2.13*a.direction}
   else p.z=a.dest+(p.z-a.z);
   p.altura=0;p.walk=0;
   arrive();
   return true
 }
 function step(p,dt,input={}){
   if(!a)return false;
   if(!Number.isFinite(dt)||dt<=0)return true;
   dt=min(.1,dt);
   const oldX=p.x, oldZ=p.z, prev=a.z, s=a.direction;
   a.t+=dt;a.timer+=dt;
   if(a.phase==='boarding'){
     p.x=lerp(a.x0,X,curve(a.timer/.64));
     p.z=lerp(a.z0,a.z-s*2.13,curve(a.timer/1.42));
     a.doors=1-curve((a.timer-1.31)/.51);
     animate(p,p.x-oldX,p.z-oldZ,dt);
     if(a.timer>=1.9){a.phase='ride';a.timer=0}
     return true
   }
   if(a.phase==='exit'){
     const k=a.timer/a.exitTime;
     p.x=lerp(a.x0,X,curve(k*2.45));
     p.z=lerp(a.z0,s>0?platformB:platformA,curve(k));
     animate(p,p.x-oldX,p.z-oldZ,dt);
     if(k>=1){a=p.transit=null;p.altura=0;p.walk=0}
     return true
   }
   if(a.phase==='ride'){
     a.offset=min(duration,a.timer);
     const d=distanceAt(a.offset);
     a.progress=d/length;a.z=a.start+s*d;
     a.speed=abs(a.z-prev)/dt;
     if(a.offset>=duration)arrive()
   }else if(a.phase==='arrival'){
     a.doors=curve((a.timer-.12)/.54);
     if(a.timer>.71){a.phase='stopped';a.timer=0;a.doors=1}
   }
   // A pessoa se move no referencial do piso. Percurso do trem não vira passo.
   const dx=limit(input.dx||0,-1,1),dz=limit(input.dz||0,-1,1);
   const k=dt*2.36/max(1,hypot(dx,dz)), vx=(dx*cos(p.yaw)+dz*sin(p.yaw))*k;
   const vz=(dz*cos(p.yaw)-dx*sin(p.yaw))*k;
   const u=oldZ-prev,w=abs(u)<1.94-1e-6?.61:1.19;
   const x=limit(p.x-X+vx,-w,w);
   let z=limit(u+vz,-3.73,3.73);
   if(abs(x)>.61&&abs(z)<1.94-1e-6)z=u<0?-1.94:1.94;
   p.x=X+x;p.z=a.z+z;
   animate(p,p.x-oldX,z-u,dt);
   if(a.phase==='stopped'&&s*z>3.66&&abs(x)<.54&&s*vz>.005)toggle(p);
   return true
 }
 function scenery(r,p,eco){
   if(r.Z<44||r.Z>platformB+115)return;
   panorama?.travessia(r,p,eco,A,B);
 }
 function draw(r,p,eco,first){
   if(r.Z<44||r.Z>platformB+115)return;
   const north=p.z>(A+B)*.5;
   const s=north?-1:1,z=north?B:A;
   if(abs(r.Z-z)<128){
     const dock=north?platformB:platformA;
     const leaving=!first&&(!a||a.phase==='exit')&&(p.z-dock)*s<1.58&&s*cos(p.yaw)<-.12;
     panorama?.terminal(r,dock,s,leaving)
   }
   if(a){
     carriage(r,a,true,p,first);
     panorama?.capsula(r,a,true)
   }else if(abs(r.Z-z)<105&&(abs(r.X-X)>1.83||abs(r.Z-z)>4.48)){
     const parked={direction:s,z,doors:1,phase:'boarding',speed:0,express:true};
     carriage(r,parked,false,p,false);
     panorama?.capsula(r,parked,false)
   }
 }
 return {label,toggle,step,skip,scenery,draw,
   get riding(){return !!a},get train(){return a},
   get vehicle(){return a?'train':null},get range(){return 2.69},
   boom(){
     if(a?.phase==='boarding')return lerp(4.6,this.range,curve(a.timer/1.5));
     if(a?.phase==='exit')return lerp(this.range,4.6,curve(a.timer/a.exitTime));
     return this.range
   }
 }
}
