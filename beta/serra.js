// Esta paisagem só entra na memória ao se aproximar de Âmbar.
import {random,tau} from './projecao.js?v=80ea9de2e00274';
import {bancos} from './serra-planta.js?v=80ea9de2e00274';
import {flora} from './serra-flora.js?v=80ea9de2e00274';
import {forno} from './serra-forno.js?v=80ea9de2e00274';
const {sin,cos,abs,hypot,floor}=Math;
const F=tau*(3-Math.sqrt(5))/2;
const rnd=random(74812),aco='#284452',madeira='#9f5b43',mel='#ffc782',cal='#f7edda';
const oval=(x,z,w,d,n=20)=>Array.from({length:n},(_,i)=>[x+cos(tau*i/n)*w,0,z+sin(tau*i/n)*d]);
const pedras=Array.from({length:180},()=>[-24+rnd()*48,60*rnd(),.10+.95*rnd(),.09+.28*rnd()]);
const penhascos=[[-94,10,32,20],[-45,80,14,8],[-77,136,38,14],[6,135,17,10],[113,167,46,19],[104,82,32,24],[67,36,17,13]];
function vale(r,p){
 // Três planos de ilhotas no vale. O recorte entre as duas centrais deixa
 // ver o horizonte; a luneta mostra as casas e os pequenos aeróstatos.
 for(const [i,[x,z,w,h]] of penhascos.entries()){
   if(!r.visivel(x,-4,z,w+6))continue;
   const long=abs(r.Z-z)>115;
   const col=long?'#7593a7':'#506d78',base=-11;
   const n=16,f=[],g=[],m=[];
   for(let k=0;k<n;k++){
     const a=tau*k/n,u=cos(a),v=sin(a),d=w*(.97+.09*sin(k*2));
     const high=base+h;
     f.push([x+d*u,base,z+d*v]);
     m.push([x+d*u*.84,base+h*(.31+.17*sin(k*1.84+i)),z+d*v*.84]);
     g.push([x+d*u*.62,high-1.6+1.41*sin(i+k*3.78),z+d*v*.62])
   }
   const edge=long?'#778d95':'#497473',wet=long?'#b6cdd5':'#a6d3d7';
   for(let k=0;k<n;k++){
     const j=(k+1)%n;
     r.face([f[k],m[k],m[j],f[j]],k%3===1?edge:col);
     r.face([f[k],f[j],m[k]],k%2===0?'#3556634b':'#95b8b539');
     r.face([m[k],g[k],g[j],m[j]],k%4>1?long?'#a7b9aa':'#678778':edge);
     r.face([m[k],g[j],m[j]],k%3===1?'#b8d4b227':'#2f525c38');
     r.face([g[k],g[j],[x,base+h,z]],long?'#95b197':'#77986e');
     r.linha([f[k],f[j]],wet,.35)
   }
   if(h<8)continue;
   for(let j=-1;j<=1;j++){
     const mm=x+j*.27*w,y=base+h-.5,u=2.9+1.6*cos(j+i),v=z+sin(i+j)*1.89;
     r.caixa(mm,y,v,4.5,u,4.2,'#9f8a6c','#eed9ae','#b57958');
     r.caixa(mm,y+u,v,5.4,.42,5.1,'#7b5549','#804940');
     r.caixa(mm,y+u+.42,v,4.41,.36,4.12,'#996249','#b1735c');
     for(let a=-1;a<=1;a++)r.caixa(mm+1.25*a,y+u*.35,v-2.12,.78,u*.45,.11,'#52707a')
   }
   for(let j=-6;j<=6;j++){
     const t=j*F,u=x+.47*w*cos(t),v=z+.47*w*sin(t),y=base+h-1.79,hp=2.6+2.19*sin(t*2);
     r.face([[u-1.35,y,v],[u,y+hp,v],[u+1.31,y,v+.58]],long?'#4d6871':'#385c59')
   }
 }
 // Ondas no mesmo plano da base das encostas; as cristas variam em torno
 // da reflexão solar, sem pós-processamento ou framebuffer adicional.
 if(r.Z>23)for(let i=0;i<(r.eco?46:98);i++){
   const z=78+i*1.71,x=6+(z-58)*.39+sin(i*2.37)*(8+.31*i),w=.4+1.7*(1+cos(i+p.t*.8));
   if(r.visivel(x,-11,z,w))r.linha([[x-w,-11,z],[x+w,-11,z]],i%3?'#fff8d4bf':'#ccecf3bf',.12)
 }
 for(let i=0;i<3;i++){
   const x=[-24,26,46][i]+2.5*sin(.06*p.t+i),z=167-i*19,y=17+i*3+.71*sin(.18*p.t+i);
   if(!r.visivel(x,y,z,7))continue;
   const top=[x,y+3.1,z],base=[x,y-4.4,z];
   for(let j=0;j<10;j++){
     const a=j*tau/10,b=a+tau/10;
     const u=[x+2.9*cos(a),y,z+2.9*sin(a)],v=[x+2.9*cos(b),y,z+2.9*sin(b)];
     r.face([u,v,top],j%2?'#faead0':'#ee9679');
     r.face([u,v,base],j%2?'#cfbe9e':'#cf705e')
   }
   for(const s of [-1,1])r.linha([[x+s*1.14,y-2.84,z],[x+s*.48,y-5.3,z]],'#6e5449',.065);
   r.caixa(x,y-6,z,1.34,1.02,1.34,mel,'#7a5847')
 }
}
function piso(r){
 r.tapete(-24.4,-.4,24.4,60.4,'#8da866');
 const perto=r.Z>=-25;
 if(perto)for(const [x,z,d,w] of pedras){
   if(r.visivel(x,0,z,1.1))r.piso([[x-d,0,z],[x,0,z-w],[x+d,0,z],[x+d*.48,0,z+w]],w<.2?'#aac26f':'#739452')
 }
 function rua(x,z,u,w){
   r.tapete(x-.24,z-.24,u+.24,w+.24,'#92877a');
   r.tapete(x-.15,z-.15,u+.15,w+.15,'#e7d7b7');
   r.tapete(x,z,u,w,'#cabb9e')
 }
 rua(7.35,-.4,12.65,56);
 rua(-18.3,9.9,17.35,14.3);
 rua(-2.6,11.5,2.6,52.8);
 rua(-17.8,30.22,17,33.8);
 rua(-4,51.84,13,60.12);
 rua(-17.44,10,-13.4,52);
 rua(-16,49.5,.2,52.55);
 if(perto){
   // Juntas e reflexos da pedra variam em função da posição, não do relógio.
   const x0=floor(r.X/2)*2,z0=floor(r.Z/2)*2;
   for(let z=z0-14;z<z0+14;z+=2)for(let x=x0-12;x<x0+12;x+=2){
     if(!r.visivel(x+1,0,z+1,1.5)||z<0||z>58)continue;
     if(x>=8&&x<12&&z<56||abs(x+1)<=2&&z>=12&&z<52||x>=-16&&x<16&&(z===10||z===12||z===32)||x>=-4&&x<12&&z>=52){
       const u=sin(x*31+z*5);
       r.tapete(x,z,x+1.986,z+1.98,u>0?'#cfbd9e':'#d4c5ac');
       r.tapete(x,z,x+2,z+.022,'#927d6952');
       r.tapete(x,z,x+.021,z+2,'#967e6c52')
     }
   }
 }
 for(const t of [-1,1]){
   r.tapete(10+1.82*t,0,10+1.89*t,10,'#825e48');
   r.tapete(10+1.73*t,0,10+1.77*t,10,'#ffe29d')
 }
 for(const [rr,col] of [[8.02,'#697d63'],[7.8,'#dfba84'],[7.2,'#f7dcab'],[7,'#c6ab8f'],[4.8,'#b37956'],[4.64,'#efd0a8'],[3.9,'#809863']]){
   r.piso(oval(0,32,rr,rr,36),col)
 }
 for(let j=0;j<32;j++){
   const a=tau*j/32;
   r.piso([[6.5*sin(a),0,32+6.5*cos(a)],[5.8*sin(a-.034),0,32+5.8*cos(a-.034)],[5.1*sin(a),0,32+5.1*cos(a)],[5.8*sin(a+.034),0,32+5.8*cos(a+.034)]],j%4?'#a88268':'#fff1bd');
 }
}
function guarda(r){
 for(const [startX,startZ,u,v,n] of [[-24.4,-.36,3.05,0,16],[-24.4,60.36,3.05,0,16],[-24.4,-.36,0,3.036,20],[24.4,-.36,0,3.036,20]]){
   for(let j=0;j<n;j++){
     const x=startX+j*u,z=startZ+j*v;
     if((z<0&&u&&x<11.6&&x+u>8.4)||!r.visivel(x+.5*u,.16,z+.5*v,2.3))continue;
     r.parede(x,z,x+u,z+v,-1.46,.22,aco);
     r.parede(x,z,x+u,z+v,.2,1.04,'#456d712e');
     r.linha([[x,0,z],[x,1.06,z]],aco,.103);
     r.linha([[x,1.04,z],[x+u,1.04,z+v]],'#8d5641',.097);
     if(hypot(r.X-x,r.Z-z)<16){
       r.linha([[x,1.084,z],[x+u,1.084,z+v]],mel,.019);
       r.linha([[x,.2,z],[x+u,.2,z+v]],cal,.032)
     }
   }
 }
 for(const [x,z] of bancos){
   if(!r.visivel(x,.5,z,2.03))continue;
   r.tapete(x-2.02,z-.88,x+1.82,z+.43,'#28223844');
   r.caixa(x,.34,z,3.6,.14,.84,'#cc8f55',madeira);
   r.caixa(x,.54,z+.36,3.6,.33,.11,'#de9956',madeira);
   for(const k of [-1,1])r.caixa(x+k*1.4,0,z,.11,.87,.69,aco)
 }
}
export function serra(r,p){
 if(!r.visivel(0,4,30,43)&&r.Z<0)return;
 vale(r,p);r.flush();piso(r);
 if(r.Z> -64)guarda(r);
 flora(r,p);forno(r,p)
}
