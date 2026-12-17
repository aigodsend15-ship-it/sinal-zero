// Lumen • locomotion stays in the same X,Z world as both plazas.
// Only the passenger's offset is local. The moving floor never counts as a step.
import {limit,tau} from './projecao.js?v=80ea9de2e00274';
import {bases} from './drone-lumen.js?v=80ea9de2e00274';
const {min,max,abs,hypot,sin,cos,atan2}=Math;
const railX=10, railA=19.5,railB=75.5, car=4.15;
const docks=[
 {vehicle:'train',direction:1,x:10,z:13.7},{vehicle:'train',direction:-1,x:10,z:81.3},
 ...bases
];
const ink='#101730',metal='#485271',silver='#ccd6ec',cream='#fff2ca',
 gold='#ffb470',pink='#ff748a',mint='#68ffea',glass='#80d6e422';
const smooth=t=>(t=limit(t,0,1),t*t*(3-2*t));
const mix=(a,b,t)=>a+(b-a)*t;
function pad(p){
 return docks.find(q=>hypot(p.x-q.x,p.z-q.z)<(q.vehicle==='train'?2.28:1.86));
}
function walk(p,vx,vz,dt){
 const k=min(1,15*dt);
 p.walk=((p.walk||0)*(1-k)+min(1,hypot(vx,vz)/max(.0001,dt*2.35))*k);
 const h=hypot(vx,vz)>.0001?atan2(vx,vz):p.yaw;
 const prev=p.faceAngle??h;
 p.faceAngle=prev+atan2(sin(h-prev),cos(h-prev))*k;
}
export function transit(){
 let a=null;
 function label(p){
   if(a)return a.phase==='stopped'?'Descer · '+(a.target?.nome??(a.direction===1?'Âmbar':'Mirante')):'';
   const q=pad(p);
   return !q?'':q.vehicle==='train'?'Embarcar · Expresso 07':'Voar · Drone';
 }
 function toggle(p,padId){
   if(a){
     if(a.phase!=='stopped')return false;
     a.phase='exit';a.timer=0;
     a.x0=p.x;a.z0=p.z;
     a.exitTime=a.vehicle==='train'?max(.8,abs(a.z+5.8*a.direction-p.z)/3.5):.38;
     return true;
   }
   const q=pad(p);
   if(!q)return false;
   const train=q.vehicle==='train';
   const target=train?null:bases.find(b=>b.id===(padId??q.par));
   if(!train&&(!target||target===q))return false;
   const direction=train?q.direction:Math.sign(target.z-q.z);
   const z=train?(direction>0?railA:railB):q.z;
   const dest=train?(direction>0?railB:railA):target.z;
   p.transit=a={...q,z,y:0,t:0,x0:p.x,z0:p.z,start:z,dest,
    speed:0,doors:1,phase:'boarding',timer:0,progress:0,offset:0,drift:0};
   if(!train){
     const dist=hypot(target.x-q.x,dest-z);
     // The Garapa / Cais airways turn over the shops. Lift vertically before
     // crossing the roofs; bring the cabin to rest before final descent.
     const alta=q.x!==0||target.x!==0;
     Object.assign(a,{direction,target,dist,startX:q.x,roll:0,hover:false,rate:1,heading:atan2(target.x-q.x,dest-z),
       lift:alta?3.2:0,cruise:alta?max(4,dist/9+2):(dist>50?10:6.5)});
   }
   p.altura=0;p.faceAngle=p.yaw;
   return true;
 }
 function step(p,dt,input={}){
   if(!a)return false;
   const {direction:s,start,dest,vehicle}=a,train=vehicle==='train';
   dt=limit(dt,0,.1);
   const x=p.x,z=p.z,old=a.z;
   const dx=limit(input.dx||0,-1,1),dz=limit(input.dz||0,-1,1);
   a.t+=dt;a.timer+=dt;
   const time=a.timer;
   if(a.phase==='exit'){
     const k=time/a.exitTime;
     if(train){
       // Rejoin the aisle, pass *through* the end doors, then release control.
       p.x=mix(a.x0,railX,smooth(k*2.45));
       p.z=mix(a.z0,a.z+s*5.8,smooth(k));
       walk(p,p.x-x,p.z-z,dt);
     }
     if(k>=1){p.transit=a=null;p.altura=0;p.walk=0}
     return true;
   }
   if(a.phase==='boarding'){
     const d=train?1.9:.74;
     p.x=mix(a.x0,a.x,smooth(time/(train?.64:d)));
     p.z=mix(a.z0,a.z-(train?s*2.13:0),smooth(time/(train?1.42:d)));
     a.doors=1-smooth((time-(train?1.31:.22))/(train?.51:.48));
     walk(p,p.x-x,p.z-z,dt);
     if(time>=d){a.timer=0;a.phase='ride'}
     return true;
   }
   if(a.phase==='ride'){
     // Two seconds to accelerate and brake; constant cruise in between.
     const duration=train?14:a.cruise,lift=train?0:a.lift,ramp=2;
     const pace=train?1:1+(dz>0?.43:.56)*dz;
     const total=duration+2*lift;
     let rate=1;
     if(!train){
       // Pairar brakes in half a second without freezing the city or camera.
       // Integrate the mean rate to keep the stopping point stable across FPS.
       const next=limit(a.rate+(a.hover?-2:2)*dt,0,1);
       rate=(a.rate+next)*.5;
       a.rate=next;
     }
     a.offset=min(total,a.offset+dt*pace*rate);
     const u=limit(a.offset-lift,0,duration);
     const distance=u<ramp?u*u/(2*ramp):u>duration-ramp?
       duration-ramp-(duration-u)**2/(2*ramp):u-ramp/2;
     a.progress=distance/(duration-ramp);
     a.z=mix(start,dest,a.progress);
     if(train)a.speed=abs(a.z-old)/max(.0001,dt);
     else{
       // Lateral authority increases with clearance, then hands back to
       // autopilot at either end. A held stick can't push a landing off-pad.
       const f=sin(Math.PI*a.progress),oldY=a.y;
       // When looking back, screen-left is starboard. Taper the stick
       // near a side view rather than swapping direction abruptly.
       const steer=dx*rate*limit(2*cos(p.yaw-a.heading),-1,1);
       if(f>.001)a.drift=limit(a.drift+steer*dt*2.28,-1.58,1.58);
       a.roll+=(steer*.061-a.roll)*min(1,dt*6.5);
       a.x=mix(a.startX,a.target.x,a.progress)+cos(a.heading)*f*a.drift;
       a.z-=sin(a.heading)*f*a.drift;
       a.y=lift?16*smooth(min(a.offset,total-a.offset)/lift):f*5;
       a.speed=hypot(a.z-old,a.x-x,a.y-oldY)/max(.0001,dt);
     }
     if(a.offset>=total){
       a.timer=0;a.phase='arrival';a.z=dest;a.speed=a.y=0;
       if(!train){a.x=a.target.x;a.hover=false}
     }
   }else if(a.phase==='arrival'){
     a.doors=smooth((time-.12)/.54);
     if(time>.71){a.phase='stopped';a.timer=0;a.doors=1}
   }
   if(train){
     // Collision runs in carriage coordinates: end windows, seats and walls.
     const k=dt*2.36/max(1,hypot(dx,dz));
     const side=(dx*cos(p.yaw)+dz*sin(p.yaw))*k;
     const forward=(dz*cos(p.yaw)-dx*sin(p.yaw))*k;
     const zLocal=z-old;
     const limitX=abs(zLocal)<1.94-1e-6?.61:1.19;
     const localX=limit(x-railX+side,-limitX,limitX);
     let localZ=limit(zLocal+forward,-3.73,3.73);
     if(abs(localX)>.61&&abs(localZ)<1.94-1e-6)localZ=zLocal<0?-1.94:1.94;
     p.x=railX+localX;p.z=a.z+localZ;
     walk(p,p.x-x,localZ-zLocal,dt);
     if(a.phase==='stopped'&&s*localZ>3.66&&abs(localX)<.54&&s*forward>.005)toggle(p);
   }else{
     p.x=a.x;p.z=a.z;p.altura=a.y;p.walk=0;
   }
   return true;
 }
 function draw(r,p,eco,first){
   const train=a?.vehicle==='train', drone=a?.vehicle==='drone';
   tracks(r);
   for(const s of [-1,1]){
     const z=s>0?13.7:81.3;
     station(r,z,s);
   }
   for(const base of bases)padLight(r,base,drone);
   if(train)carriage(r,a,true,p,first);
   else {
     const s=p.z<47.5?1:-1,z=s>0?railA:railB;
     // At the exit the follow camera may still be inside the parked car.
     // Do not place its return sign or door between the avatar and the camera.
     if(abs(r.X-railX)>1.83||abs(r.Z-z)>car+.33){
       carriage(r,{direction:s,z,doors:1,phase:'boarding',speed:0},false,p,false);
     }
   }
   if(drone)aircraft(r,a,p,first);
 }
 return {toggle,step,draw,label,
   get riding(){return !!a},get vehicle(){return a?.vehicle??null},
   get train(){return a?.vehicle==='train'?a:null},
   get range(){return a?.vehicle==='train'?2.69:4.48},
   boom(){
     if(!a||a.vehicle!=='train')return this.range;
     if(a.phase==='boarding')return mix(4.6,this.range,smooth(a.timer/1.5));
     if(a.phase==='exit')return mix(this.range,4.6,smooth(a.timer/a.exitTime));
     return this.range
   }
 };
}
const sides=[-1,1];
function tracks(r){
 // Sunken induction beam and dampers, clipped below both platforms.
 if(!r.visivel(10,0,47.5,33))return;
 // Project the deck edges down from the eye: a beam at depth D may
 // only appear in the gap between platforms, beyond the bridge's east edge.
 // Avoid drawing submerged pillars over opaque streets in the painter queue.
 const kx=max(0,3.56-r.X)/r.Y,ka=max(0,15.51-r.Z)/r.Y,kb=max(0,r.Z-79.52)/r.Y;
 function floor(x,z,d){
   return -max(0,min(kx?(x-3.56)/kx:13,ka?(z-d-15.51)/ka:13,kb?(79.52-z-d)/kb:13));
 }
 function slab(x,z,w,d,y,c){
   const left=max(x-w,3.56-y*kx),a=max(z-d,15.51-y*ka),b=min(z+d,79.52+y*kb);
   if(left<x+w&&a<b)r.piso([[left,y,a],[x+w,y,a],[x+w,y,b],[left,y,b]],c);
 }
 slab(10,47.5,1.26,32.1,-.52,ink);
 for(const s of sides){
   slab(10+s*.82,47.5,.18,32.1,-.52,metal);
   slab(10+s*.82,47.5,.035,32.1,-.52,s<0?gold:mint)
 }
 for(let j=0;j<16;j++){
   const z=17.5+j*4;
   if(!r.visivel(10,-1,z,4))continue;
   const near=abs(z-r.Z)<(r.eco?12:25);
   if(j%4===1){
     const foot=max(-12.6,floor(9.43,z,.65)),cap=max(-1.8,floor(8.46,z,.75));
     if(foot<-1.01)r.caixa(10,foot,z,1.14,-1.01-foot,1.3,ink,'#1f2543','#171f3f');
     if(cap<-.97)r.caixa(10,cap,z,3.08,-.97-cap,1.5,metal,'#303858',ink)
   }
   const u=r.X<10?8.74:11.26;
   if(abs(r.X-10)>1.26){
     const bottom=floor(u,z,2);
     if(bottom<-.52)r.parede(u,z-2,u,z+2,max(-1.09,bottom),-.52,'#232d4c');
     if(bottom<-.64)r.parede(u,z-1.85,u,z+1.85,max(-.71,bottom),-.64,j%2?gold:mint);
   }
   if(!near)continue;
   for(let k=-1;k<=1;k++)slab(10,z+k*1.33,.52,.28,-.52,'#403853');
   for(const s of sides){
     slab(10+s*1.13,z,.05,.68,-.52,cream);
     if(!r.eco&&floor(10+s*1.1,z,.2)<-.46)r.luz(10+s*1.1,-.46,z,1.22,j%2?gold:mint,.48)
   }
 }
}
function station(r,z,s){
 if(!r.visivel(10,1.5,z,4))return;
 const edge=z+s*1.56,c=s>0?gold:mint;
 const strip=(x,w,d,h,col)=>r.tapete(x-w,z+s*d,x+w,z+s*(d+h),col);
 strip(10,2.04,.39,1.31,ink);
 strip(10,2.04,.34,.08,c);
 strip(10,2.04,1.34,.12,c);
 strip(10,.77,1.33,.13,cream);
 const near=hypot(r.X-10,r.Z-z)<16;
 if(near){
   for(let j=-10;j<=10;j++)strip(10+j*.19,.062,.59,.43,c);
 }
 for(const v of sides){
   const x=10+v*1.83;
   r.caixa(x,0,edge,.2,3.41,.29,metal,ink,ink);
   r.linha([[x-v*.105,.1,edge],[x-v*.105,3.21,edge]],c,.049);
   r.luz(x,.23,edge,2.1,c,.71);
   if(near){
     r.caixa(x,0,edge,.33,.49,.37,'#757a9c','#343b63');
     r.caixa(x,.88,edge,.32,.72,.36,'#9590aa',ink);
     for(let j=0;j<3;j++)r.linha([[x-.08,.99+j*.1,edge-s*.188],[x+.08,.99+j*.1,edge-s*.188]],c,.034)
   }
 }
 r.caixa(10,3.28,edge,3.99,.46,.43,metal,ink);
 r.linha([[8,3.27,edge-s*.23],[12,3.27,edge-s*.23]],c,.072);
 if((edge-r.Z)*s>2)r.placa(10,3.505,edge-s*.25,'E X P R E S S O',.237,cream)
}
// A mesma direção do sol do canal (.38 rad, 177/650 de inclinação).
// A janela é a máscara da luz. Cada vértice desce pela direção do raio
// e o feixe é recortado nas paredes e no corredor antes de ser projetado.
const solX=sin(.38)*650/177,solZ=cos(.38)*650/177;
function recorte(q,e,maximo,t){
 const res=[];
 for(let i=0;i<q.length;i++){
   const a=q[i],b=q[(i+1)%q.length],s=a[e]-t,u=b[e]-t;
   const dentro=maximo?s<=0:s>=0;
   if(dentro)res.push(a);
   if(dentro!==(maximo?u<=0:u>=0)){
     const k=s/(s-u),p=[mix(a[0],b[0],k),mix(a[1],b[1],k)];
     p[e]=t;res.push(p);
   }
 }
 return res
}
function vidros(panorama){
 const formas=[];
 function janela(e,a,b,h0,h1){
   const faixa=(m,n,col)=>{
     let q=[[a+m,h0+n],[b-m,h0+n],[b-m,h1-n],[a+m,h1-n]].map(([u,y])=>
       e==0?[1.55-y*solX,u-y*solZ]:[u-y*solX,car-y*solZ]);
     q=recorte(recorte(q,1,false,-car+.013),1,true,car-.013);
     if(q.length<3)return;
     for(const [esq,dir,tom] of [[-1.55,-.768,0],[-.612,.612,1],[.768,1.55,0]]){
       const poly=recorte(recorte(q,0,false,esq),0,true,dir);
       if(poly.length>=3)formas.push([poly,col,tom]);
     }
   };
   faixa(0,0,0);faixa(.023,.019,1);
 }
 const y0=panorama?.69:.79,y1=panorama?2.35:2.20;
 for(let i=-2;i<=2;i++)janela(0,i*1.66-.756,i*1.66+.791,y0,y1);
 for(const [a,b,h0,h1] of [[-1.44,-.835,.749,2.31],[-.719,-.072,.666,2.21],
    [.068,.717,.666,2.21],[.839,1.44,.749,2.31]])janela(1,a,b,h0,h1);
 return formas
}
let luzPanorama,luzUrbana;
function solNoPiso(r,a){
 const z=a.z;
 // A rocha apaga a luz aos poucos. A única variável é onde está o vagão:
 // a ida e a volta no mesmo metro têm o mesmo sombreamento.
 const sombra=a.express?smooth((z-2215)/98)*smooth((2500-z)/59):0;
 const alpha=1-.89*sombra,ctx=r.ctx,global=ctx.globalAlpha;
 const luz=a.express?(luzPanorama??=vidros(true)):(luzUrbana??=vidros(false));
 ctx.globalAlpha=global*alpha;
 for(const [q,tipo,piso] of luz){
   // A faixa de penumbra é opcional no perfil econômico.
   if(r.eco&&!tipo)continue;
   r.piso(q.map(([x,d])=>[10+x,0,z+d]),tipo?(piso?'#ffd9933e':'#ffe7b233'):'#ffe2a81b');
 }
 ctx.globalAlpha=global;
}
export function carriage(r,a,on,p,first){
 const z=a.z,dir=a.direction,accent=dir>0?gold:mint;
 if(!r.visivel(10,1.4,z,5.2))return;
 const close=on||hypot(r.X-10,r.Z-z)<15, details=close&&!r.eco;
 const cut=on&&!first,panorama=!!a.express;
 // Floor painted before the avatar. No deck geometry can sort over their feet.
 r.tapete(8.45,z-car,11.55,z+car,'#25304c');
 if(close){
   r.tapete(9.23,z-car,10.77,z+car,'#121935');
   for(let i=-7;i<8;i++){
     const d=z+i*.55;
     r.tapete(8.46,d,11.54,d+.016,'#0a142c')
   }
   if(on)solNoPiso(r,a);
   for(const s of sides){
     const x=10+s*.69;
     r.tapete(x-.039,z-car,x+.039,z+car,accent);
     r.tapete(x-.07,z-car,x+.07,z+car,accent+'46');
     for(let i=-2;i<=2;i++)r.tapete(x-.06,z+i*1.5,x+.06,z+i*1.5+.18,ink)
   }
   for(const i of [-3,0,3]){
     const v=z+i;
     r.piso([[9.77,0,v],[10,0,v+dir*.17],[10.23,0,v],[10.23,0,v-.08*dir],[10,0,v+.09*dir],[9.77,0,v-.08*dir]],accent+'b9')
   }
 }
 const zMin=z-car,zMax=z+car;
 for(const s of sides){
   const end=z+s*car,sideX=10+s*1.55;
   // Third-person camera cuts only the wall between the lens and its subject.
   if(!cut||(r.Z-end)*s<-.16){
     let open=0;
     if(a.phase==='boarding'&&s===-dir)open=a.doors;
     else if(s===dir&&['arrival','stopped','exit'].includes(a.phase))open=a.doors;
     endWall(r,end,s,open,accent,a,close,details)
   }
   if(cut&&(r.X-sideX)*s>-.12)continue;
   const inside=(r.X-sideX)*s<0;
   for(let j=-2;j<=2;j++){
     const v=z+j*1.66,l=v-.83,u=v+.83;
     if(!r.visivel(sideX,1.34,v,2))continue;
     r.grupo(sideX,1.32,v,()=>{
       const slab=(y,h,c,l0=l,l1=u)=>r.parede(sideX,l0,sideX,l1,y,h,c);
       slab(0,.64,inside?'#384157':silver);
       slab(.09,.19,ink);slab(.24,.31,accent);
       if(panorama){
         // Larger, low-reflection glazing. The skylight above carries the load ribs.
         slab(.64,2.44,'#a6dfe10e');
         slab(.59,.68,ink);slab(2.39,2.48,metal);
         slab(.62,2.46,metal,l,l+.046);
         slab(.65,.69,'#ffdeb1');slab(2.348,2.362,'#fff7d4b3');
         if(details)r.face([[sideX,.69,l+.07],[sideX,.69,l+.196],[sideX,2.39,l+.998],[sideX,2.39,l+.76]],'#fff7da16');
         return;
       }
       slab(.64,2.31,glass);
       slab(2.31,2.78,inside?metal:silver);
       slab(2.69,2.94,ink);
       slab(2.4,2.47,inside?cream:accent);
       slab(.6,.73,ink);slab(2.21,2.34,ink);
       slab(.5,2.5,ink,l,l+.071);
       if(close){
         slab(.7,2.21,'#9c98b0',l+.069,l+.09);
         slab(1.89,2.2,'#f8b7a02d');
         r.face([[sideX,.73,l+.1],[sideX,.73,l+.29],[sideX,2.21,l+.99],[sideX,2.21,l+.67]],'#fff8dc24');
         slab(.76,.79,'#bdfcf9');
         if(details)slab(2.01,2.045,'#f8ecbe8e',l+.09,u-.035)
       }
     });
   }
   if(!close)continue;
   // Upholstered benches across from each other. Width matches collision boxes.
   const seat=10+s*1.231;
   for(let j=-1;j<=1;j++){
     const v=z+j*1.03;
     if(!r.visivel(seat,.71,v,.98))continue;
     r.caixa(seat,.13,v,.53,.27,1.01,metal,ink,ink);
     if(panorama){
       r.caixa(seat,.4,v,.63,.13,.99,'#74a5a5','#365c72','#284058');
       r.caixa(seat+s*.218,.53,v,.15,.58,.99,'#e1e5d5','#527987','#527987');
       r.caixa(seat+s*.158,1.012,v,.09,.096,.92,'#f8ecce','#dccfb5','#c5d6ca');
     }else{
       r.caixa(seat,.4,v,.63,.13,.99,'#faac76','#b56358','#74435d');
       r.caixa(seat+s*.218,.53,v,.15,.58,.99,'#ffe3b0','#84415c','#b05856');
     }
     const piping=seat-s*.317;
     r.parede(piping,v-.46,piping,v+.46,.398,.422,cream);
     if(details){
       for(let n=-1;n<=1;n++)r.linha([[seat+s*.139,.56,v+n*.21],[seat+s*.139,1.04,v+n*.21]],panorama?'#2e5464':'#6f414d',.016)
     }
   }
   const pole=10+s*(panorama?.94:.86);
   for(const j of sides){
     const v=z+j*1.62;
     r.linha([[pole,.025,v],[pole,panorama?1.028:2.54,v]],'#b9d8e0',.045);
     r.linha([[pole,.57,v],[pole+s*.6,.57,v]],'#cddee4',.05);
     if(panorama)r.linha([[pole,1.028,v],[pole+s*.22,1.17,v],[pole+s*.572,1.17,v]],'#edd2a9',.052);
     else if(details)r.linha([[pole,1.1,v],[pole,1.74,v]],accent,.055);
   }
   if(panorama)continue;
   // A warm diagonal grab rail and its leather loops frame the windows.
   for(let j=-1;j<=1;j++){
     const v=z+j*.94;
     r.linha([[pole,2.31,v],[pole,2.1,v]],'#f3bd8b',.039);
     r.linha([[pole,2.11,v],[pole,1.95,v-.108],[pole,1.95,v+.108],[pole,2.11,v]],accent,.026)
   }
   r.parede(pole,z-1.66,pole,z+1.66,2.295,2.345,'#c9ced8');
 }
 if(close){
   for(let j=-2;j<=2;j++){
     const v=z+j*1.66;
     if(!r.visivel(10,2.79,v,2.2))continue;
     if(panorama){
       // The center spine and two narrow stringers replace the urban opaque roof.
       const lo=v-.83,hi=v+.83;
       r.solo(9.59,lo,10.41,hi,2.91,'#273b53');
       for(const s of sides){
         const edge=10+s*1.55,spine=10+s*.41;
         r.face([[edge,2.42,lo],[edge,2.42,hi],[spine,2.91,hi],[spine,2.91,lo]],'#8fcad420');
         r.linha([[edge,2.42,lo],[spine,2.91,lo]],'#3e5365',.064);
         r.parede(spine,lo,spine,hi,2.857,2.902,cream);
       }
       continue
     }
     r.solo(8.46,v-.83,11.54,v+.83,2.77,'#202942');
     for(const s of sides){
       const x=10+s*.87;
       r.parede(x,v-.77,x,v+.77,2.607,2.693,cream);
       if(details)r.luz(x,2.61,v,2.04,accent,.27,.42)
     }
     r.linha([[9.7,2.72,v-.79],[10.3,2.72,v-.79]],'#60677c',.065)
   }
   if(!r.eco&&(r.X<10.91||!cut))passenger(r,z,p.t);
 }else if(r.Y>2.77)r.solo(8.45,zMin,11.55,zMax,2.77,metal)
}
function passenger(r,z,t){
 if(!r.visivel(11.15,.82,z,1.25))return;
 // A passenger checking her luminous route card. No imported or shared identity.
 r.caixa(11.21,.53,z,.32,.55,.39,'#b5b2ce','#824f74','#63477b');
 r.caixa(11.19,1.04,z,.243,.27,.26,'#efab90','#995552','#daa07f');
 r.caixa(11.23,1.25,z,.32,.11,.326,'#344360','#142341');
 r.caixa(11.32,.95,z,.18,.35,.325,'#273753','#141e35');
 // Smoked visor and copper temples; the stripe faces the route reader.
 r.caixa(11.082,1.157,z,.048,.083,.29,'#4d6888','#1b3152','#203957');
 r.parede(11.054,z-.106,11.054,z+.089,1.191,1.207,'#86e3df');
 r.caixa(11.097,1.221,z-.065,.079,.053,.198,'#384961','#1c2a45');
 r.caixa(11.32,1.274,z+.073,.184,.142,.164,'#405674','#162741');
 for(const s of sides){
   const u=z+s*.119;
   r.linha([[11.2,.59,u],[10.81,.51,u],[10.86,.145,u]],'#191d39',.161);
   r.linha([[10.93,.08,u],[10.69,.08,u]],'#503457',.117);
   r.linha([[11.18,1,z+s*.22],[11.04,.742,z+s*.253],[10.84,.86,u]],'#92649d',.12);
   r.caixa(11.198,1.147,z+s*.145,.111,.1,.043,'#efba8b','#38294e');
   r.caixa(11.198,1.162,z+s*.17,.07,.067,.029,'#ccf5e1',mint)
 }
 const y=.82+.015*sin(t*1.53);
 r.face([[10.83,y,z-.104],[10.83,y,z+.104],[10.79,y+.19,z+.104],[10.79,y+.19,z-.104]],'#82ebe5',ink,.81);
 r.luz(10.85,y+.12,z,.89,mint,.51)
}
function endWall(r,z,s,open,accent,a,near,details){
 if(!r.visivel(10,1.52,z,2.2))return;
 const outside=(r.Z-z)*s>0;
 r.grupo(10,1.4,z,()=>{
   const slab=(l,u,y,h,c)=>r.parede(10+l,z,10+u,z,y,h,c);
   for(const v of sides){
     const A=.74*v,B=1.55*v;
     slab(A,B,0,.63,silver);
     slab(A,B,.15,.23,accent);
     slab(A,B,.59,.74,ink);
     slab(A,B,.73,2.36,glass);
     slab(1.44*v,B,.01,2.5,ink);
     slab(.735*v,.813*v,0,2.57,metal);
     if(details)slab(.95*v,1.28*v,.83,.865,'#ffffff94');
     // Glazed sliding panel moves outward over the sidelights.
     const l=.74*v*open,u=l+.74*v;
     slab(l,u,.02,.5,metal);
     slab(l,u,.49,.58,ink);
     slab(l,u,.58,2.28,'#81d0e421');
     slab(l,u,2.25,2.43,silver);
     slab(l,u,.62,.66,'#e3f8ffb9');
     slab(l,u,.04,.092,accent);
     slab(l,l+v*.032,.02,2.39,ink);
     slab(l+v*.038,l+v*.056,.07,2.39,open>.8?mint:gold);
     if(near){
       slab(l+v*.145,l+v*.264,.71,.742,cream);
       r.face([[10+l+v*.09,1.81,z],[10+l+v*.32,2.24,z],[10+l+v*.55,2.24,z],[10+l+v*.16,1.81,z]],'#f8f5ed24');
       if(outside){
         slab(v*.98,v*1.39,.34,.44,cream);
         r.luz(10+v*1.17,.389,z,1.64,accent,.63)
       }
     }
   }
   slab(-1.55,1.55,2.41,2.9,ink);
   slab(-1.55,1.55,2.86,2.95,silver);
   slab(-1.55,1.55,2.38,2.44,accent);
   if(abs(r.Z-z)>1.24){
     const stop=s===a.direction&&open>.7;
     const dest=a.express?(a.direction===1?'S E R R A':'Â M B A R'):(a.direction===1?'Â M B A R':'M I R A N T E');
     r.placa(10,2.645,z,stop?'S A Í D A':(a.express?'01   •   ':'07   •   ')+dest,.245,stop?mint:cream);
     if(near)r.luz(10,2.5,z,3.3,accent,.28,.54)
   }
 })
}

// The fixed rings need no per-frame trig, even from the cockpit.
const padRings=new Map(bases.map(({id,x,z})=>[id,
 [1.56,1.47,1.42,1.16,1.13].map(d=>Array.from({length:24},(_,i)=>
    [x+d*cos(tau*i/24),0,z+d*sin(tau*i/24)]))]));
function padLight(r,{x,z,id,direction:s},active){
 if(!r.visivel(x,0,z,2.4))return;
 const c=s>0?gold:mint;
 const dist=hypot(r.X-x,r.Z-z),rings=padRings.get(id);
 r.piso(rings[0],'#101b37d9');
 r.piso(rings[1],c+'d6');r.piso(rings[2],'#162441');
 if(dist>22)return;
 r.piso(rings[3],c+'80');r.piso(rings[4],ink);
 for(const j of sides){
   r.tapete(x+j*.66,z-.52,x+j*.5,z+.52,cream);
   for(let i=0;i<3;i++){
     const v=z+j*(1.19+.09*i);
     r.tapete(x-.2,v-.02,x+.2,v+.02,c);
   }
 }
 r.tapete(x-.5,z-.08,x+.5,z+.08,cream);
 r.luz(x,.03,z,3.8,c,.42,.4);
 if(!active&&dist>3.8&&dist<17)r.placa(x,.43,z,'D R O N E',.24,cream);
}
// Civilian air taxi: four illuminated shrouds, a faceted glass canopy and
// a low dashboard. All surfaces follow the same camera as the streets.
function aircraft(r,a,p,first){
 const {x,y,z,direction:s}=a,c=s>0?gold:mint;
 const t=p.reduzido?0:p.t;
 const co=cos(a.heading),si=sin(a.heading);
 // Bank the body a few degrees while steering, never the viewer.
 const bank=first||p.reduzido?0:a.roll*sin(Math.PI*a.progress);
 const point=(u,h,v)=>{
   const side=u+(h-.86)*bank;
   return [x+side*co+v*si,y+h-u*bank,z+v*co-side*si];
 };
 const line=(pts,col,w)=>r.linha(pts.map(q=>point(...q)),col,w);
 const poly=(pts,col)=>r.face(pts.map(q=>point(...q)),col);
 if(!first){
   // A soft contact patch anchors the cabin only while near the ground.
   if(y<2.8){
     const shadow=padRings.get(a.id)[1].map(([u,_,v])=>[x+(u-a.startX)*.73,0,z+(v-a.start)*.89]);
     r.piso(shadow,y<1?'#02091e90':y<1.9?'#02091e57':'#02091e2e');
   }
   const profile=[[-.56,-1],[.56,-1],[1,-.65],[1,.46],[.53,1],[-.53,1],[-1,.46],[-1,-.65]];
   const bands=[
     [.27,.46,.83,0,ink],[.46,.62,1.1,0,'#3c4866'],
     [.61,.68,1.25,.05,silver],[.7,.68,1.26,.05,c],
     [.98,.635,1.05,.01,'#ece5df'],[1.02,.63,1.04,.01,ink],
     [1.47,.537,.83,-.13,'#344566'],[1.76,.39,.56,-.17,'#557b9c'],
     [1.83,.31,.47,-.17,'#c3deee']
   ];
   const rings=bands.map(([h,w,d,m])=>profile.map(([u,v])=>point(u*w,h,m+v*d)));
   for(let j=1;j<rings.length;j++){
     const a0=rings[j-1],a1=rings[j];
     for(let k=0;k<8;k++){
       const l=(k+1)%8;
       const face=[a0[k],a0[l],a1[l],a1[k]];
       r.face(face,bands[j][4]);
       if(k===1||k===6)r.face(face,'#14193967');
       if((k===2||k===7)&&j===7)r.face(face,'#6efff535')
     }
   }
   r.face(rings.at(-1),cream);
   for(const j of sides){
     for(const k of (j>0?[1,4]:[6,7]))r.linha([rings[5][k],rings[6][k],rings[7][k]],ink,.041);
     line([[j*.34,.86,-1.075],[j*.55,.82,-.94],[j*.64,.79,-.72]],ink,.137);
     line([[j*.34,.86,-1.086],[j*.55,.82,-.955],[j*.65,.79,-.729]],pink,.062);
     r.luz(...point(j*.43,.84,-1.06),1.2,pink,.65);
     line([[j*.3,.915,.964],[j*.56,.88,.677]],cream,.065);
     line([[j*.4,.43,-.52],[j*.47,.14,-.6],[j*.47,.14,.57],[j*.34,.43,.49]],metal,.078);
     line([[j*.48,.16,-.44],[j*.48,.16,.37]],mint,.023)
   }
   // Reflected sky ribbon across the smoked rear glass and sail panels.
   poly([[-.317,1.347,-.995],[.318,1.328,-.998],[.30,1.419,-.982],[-.307,1.449,-.978]],'#afc9e55c');
   poly([[-.28,1.562,-.904],[-.09,1.57,-.898],[.126,1.725,-.78],[.026,1.715,-.793]],'#ecf6ff2e');
   line([[-.265,1.498,-.952],[.264,1.498,-.952]],'#b7dbfdbd',.016);
   for(let j=-1;j<=1;j++)line([[-.23,.8+j*.052,-1.157],[.23,.8+j*.052,-1.157]],ink,.024);
 }else{
   // Separate in-world cockpit instead of a screen overlay; look sideways freely.
   // Struts are surfaces: a long centerline cut by a near plane would obtain
   // an incorrect apparent width when the rider turns to the side.
   for(const j of sides){
     poly([[j*.59,.65,1.23],[j*.665,1.81,.71],[j*.735,1.81,.71],[j*.675,.65,1.23]],ink);
     poly([[j*.665,1.81,.71],[j*.55,2.27,.26],[j*.61,2.27,.26],[j*.735,1.81,.71]],ink);
     poly([[j*.598,.65,1.2],[j*.665,1.81,.692],[j*.677,1.81,.692],[j*.61,.65,1.2]],c);
     poly([[j*.61,.86,1.16],[j*.72,.86,-.85],[j*.72,1.75,-.8],[j*.7,1.81,.71]],glass)
   }
   // Raise the instrument binnacle on wide displays without lifting the
   // camera or hiding the view through the windshield on narrow phones.
   const lift=limit(.64-.4*r.h/r.f,0,.18);
   const panel=(pts,col,w)=>r.linha(pts.map(([u,h,v])=>point(u,h+lift,v)),col,w);
   const bezel=(pts,col)=>r.face(pts.map(([u,h,v])=>point(u,h+lift,v)),col);
   bezel([[-.74,-.15,1.1],[-.74,.97,1.1],[-.48,1.15,1.12],[.48,1.15,1.12],[.74,.97,1.1],[.74,-.15,1.1]],ink);
   panel([[-.64,.96,1.07],[-.46,1.13,1.09],[.46,1.13,1.09],[.64,.96,1.07]],c,.012);
   if(cos(p.yaw-a.heading)>.35){
     // A recessed, live route instrument. The marker is distance traveled,
     // not an arbitrary timer. Labels face the rider only near head-on.
     bezel([[-.397,1.085,1.06],[.397,1.085,1.06],[.343,.762,1.06],[-.343,.762,1.06]],'#19304b');
     bezel([[-.369,1.067,1.05],[.369,1.067,1.05],[.326,.78,1.05],[-.326,.78,1.05]],'#0a182d');
     const v=-.269+a.progress*.538;
     panel([[-.269,.875,1.03],[.269,.875,1.03]],'#56688b',.009);
     if(a.progress>.01)panel([[-.269,.875,1.019],[v,.875,1.019]],mint,.01);
     panel([[v-.013,.875,1.004],[v+.013,.875,1.004]],cream,.027);
     for(const j of sides){
       panel([[j*.27,.846,1.014],[j*.27,.905,1.014]],c,.008);
       bezel([[j*.415,1.033,1.037],[j*.595,.897,1.037],[j*.507,.649,1.037],[j*.383,.723,1.037]],'#263750');
       for(let i=0;i<4;i++){
         const h=.78+.05*i;
         panel([[j*.433,h,1.016],[j*.494,h-.03,1.016]],i===3?c:'#828fac',.011)
       }
     }
     if(cos(p.yaw-a.heading)>.96)r.placa(...point(0,lift+.984,1.023),Math.round(a.y)+' m   /   '+Math.round(a.speed*3.6)+' km/h',.047,cream);
   }
 }
 for(const i of sides)for(const j of sides){
   const v=i*.82,u=j*1.046,h=.77+(i<0?.12:0);
   if(!r.visivel(...point(u,h,v),.58))continue;
   line([[.54*j,h-.13,v*.69],[u,h,v]],metal,.144);
   line([[.55*j,h-.079,v*.7],[u,h+.065,v]],c,.034);
   const ring=[],n=r.eco?10:16;
   for(let k=0;k<=n;k++){
     const b=tau*k/n;
     ring.push(point(u+.353*cos(b),h,v+.353*sin(b)))
   }
   r.linha(ring,ink,.104);
   r.linha(ring.map(([x,y,z])=>[x,y+.057,z]),i<0?mint:cream,.037);
   r.face(ring,'#71ffec38');
   if(!r.eco){
     const b=t*8+i+j;
     r.linha([point(u-.28*cos(b),h,v-.28*sin(b)),point(u+.28*cos(b),h,v+.28*sin(b))],silver,.055);
   }
   r.luz(...point(u,h-.08,v),1.08,mint,.75,1.5)
 }
}
