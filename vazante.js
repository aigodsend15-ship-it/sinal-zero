// BAIRRO DA VAZANTE • praça pública ao norte do Mercado. Estruturas em
// escala de metros e fachadas do atlas comum; sem carregamento de modelos.
import {tela,semente} from './prisma.js';
import {oficina} from './oficina.js';
import {CAIS,PRACA,FIM,mistura} from './percurso.js';
const {PI,sin,cos,abs,min,max,hypot}=Math;
const TAU=PI*2,agua='#63f8e8',mel='#ffbe75',rosa='#ff6593',vidro='#6ad2df',ardosia='#14283b';
const placas=new Map();
function placa(texto,cor){
 const key=texto+cor;
 if(!placas.has(key)){
   const im=tela(448,80),g=im.getContext('2d');
   g.fillStyle='#08192a';g.fillRect(0,0,448,80);
   g.fillStyle=cor;g.fillRect(0,0,448,3);g.fillRect(0,76,448,4);
   g.fillRect(9,10,63,60);
   g.font='bold 41px sans-serif';g.textAlign='center';g.textBaseline='middle';
   g.save();g.translate(40,40);if(texto[0]==='←')g.rotate(-PI*.5);
   g.strokeStyle='#081d30';g.lineWidth=7;g.beginPath();g.moveTo(-16,-1);g.lineTo(0,-17);g.lineTo(16,-1);
   g.moveTo(0,-17);g.lineTo(0,19);g.stroke();g.restore();
   g.fillStyle=cor;g.fillText(texto.slice(1),258,42,348);
   placas.set(key,im);
 }
 return placas.get(key);
}
function faixa(r,x,y,z,titulo,c,w=6.5){
 const u=(r.Z>=z?1:-1)*w/2;
 r.fachada(x-u,z,x+u,z,y,y+w/5.6,placa(titulo,c));
 r.luz(x,y+w/11,z,w*1.5,c,.24,.41);
}
function visivel(p,x,z,raio){
 const u=x-p.x,v=z-p.z;
 // Um grupo completamente atrás da câmera não chega à etapa de projeção.
 return abs(p.pitch)>.65||u*sin(p.yaw)-v*cos(p.yaw)>-raio;
}
const sem=semente(94387);
const janelas=Array.from({length:16},(_,i)=>[-52-(sem()*9),-105-i*7.5,7.5+sem(),9+sem()*38,i%5]);
const ondas=Array.from({length:176},(_,i)=>[-31-sem()*23,-135-sem()*55,sem()*2.4+.42,i%4]);
function farol(r,p,t){
 const {parede,linha,luz}=r;
 const x=-42,z=-162,c=p.reles>=3?agua:mel;
 // Torre de telecomunicações no cais oposto; uma faixa percorre a antena
 // quando o último relé entra na rede.
 parede(x,z-2,x,z+2,-2.1,1.28,'#081629');
 parede(x,z-1.72,x,z+1.72,.85,1.04,c);
 for(const a of [-1,1]){
   linha([[x,0,z+a*1.3],[x,6.65,z+a*.35],[x,8,z+a*.22],[x,14,z]],ardosia,.27);
   linha([[x,0,z+a*1.4],[x,6.4,z+a*.44]],c,.04);
 }
 for(let i=1;i<7;i++){
   const d=1.5-.144*i;
   linha([[x,i-.2,z-d],[x,i+.8,z+d-.14]],'#375572',.08);
   linha([[x,i-.2,z+d],[x,i+.8,z-d+.14]],'#36526c',.08);
 }
 parede(x,z-1.76,x,z+1.76,7.1,8.2,'#0e2034');
 parede(x,z-1.8,x,z+1.8,7.15,7.28,c);
 for(let j=0;j<3;j++){
   const u=8.24+j*1.12;
   const pontos=[];
   for(let i=0;i<=24;i++){
     const a=i*TAU/24;
     pontos.push([x+cos(a)*(2.72-j*.42),u,z+sin(a)*(2.72-j*.42)]);
   }
   linha(pontos,'#07182a',.19);
   linha(pontos,j===1?'#fff2ca':c,.095);
   const a=j+t*1.14;
   luz(x+2.45*cos(a),u,z+2.45*sin(a),p.reles>=3?7.5:3.2,c,.94,.84);
 }
 const v=p.reles>=3;
 if(v){
   const y=11+4*((t*.52)%1);
   parede(x,z-.12,x,z+.12,10.4,y,agua);
   luz(x,y,z,4.8,agua,.88);
 }
 luz(x,14,z,3.1,rosa,.86);
 luz(x,8,z,14,c,.42);
}
function barca(r,t){
 const z=-191+(t*1.9+16)%70,x=-36,{parede,linha,luz}=r;
 r.face([[x,-1.8,z-3],[x,-1.15,z-4],[x,-1.15,z+4],[x,-1.8,z+3]],'#264563');
 parede(x,z-2.9,x,z+2.5,-1.14,.17,ardosia);
 for(let i=0;i<5;i++){
   const a=z+i*1.03-2.72;
   parede(x,a,x,a+.89,-.88,-.06,i===4?agua:'#ffce90');
 }
 parede(x,z-3,x,z+2.8,.12,.21,mel);
 parede(x,z-2,x,z-1.88,.2,.98,'#21425c');
 luz(x,.97,z-1.93,1.6,agua,.85);
 luz(x,-1.06,z+3.78,3,mel,.86);
 linha([[x,-1.69,z-2.8],[x+1,-1.69,z-7.6],[x+1.7,-1.69,z-10]],'#97e9f555',.13);
}
export function costa(r,p,a,t){
 const {fachada,parede,solo,linha,luz}=r;
 const perto=p.z< -115,aberto=p.z< -125;
 if(!perto&&cos(p.yaw)<-.2)return;
 // A face voltada para o canal recebe a textura do edifício, as laterais
 // estreitas usam a cor-base. A silhueta nunca ocupa o piso caminhável.
 if(visivel(p,-54,-159,38))for(const [x,z,w,h,k] of janelas){
   if(abs(z-r.Z)>(r.eco?31:46)||!visivel(p,x,z,6))continue;
   parede(x,z+w/2,x,z-w/2,-2,h,ardosia);
   fachada(x,z+w/2,x,z-w/2,-2,h,a.longe[k]);
   linha([[x,h,z],[x,h+2,z]],ardosia,.14);
   if(k%2===1)luz(x,h+2,z,2.65,rosa,.77);
 }
 if(visivel(p,-15,-174,19)){
   for(let i=0;i<4;i++){
     const x=-34+i*9.85,z=-173-i%2*2.6;
     const h=[11.5,29,17,36][i],u=r.X<x?x:x+10;
     parede(u,z,u,z-11,-2,h,'#0d1a2b');
     parede(x,z,x+10,z,-2,h,'#162236');
     fachada(x,z,x+10,z,-2,h,a.torres[(3+i)%5]);
     linha([[x,h,z],[x+10,h,z]],i%2?mel:agua,.077);
     for(let j=1;j<5;j++)linha([[u,0,z-j*2],[u,h,z-j*2]],'#253b4e',.1);
   }
 }
 if(visivel(p,2,-157,19)){
   for(let i=0;i<3;i++){
     const z=-176+i*11;
     const h=20+i*4,u=r.Z>z?z+11:z;
     parede(.54,u,8.2,u,-1,h,'#101d30');
     fachada(.54,z,.54,z+11,-1,h,a.torres[(3+i)%5]);
   }
 }
 if(!perto)return;
 solo(-56,-202,-2,-126.1,-1.82,'#0e2d43');
 if(visivel(p,-40,-162,22)){
   for(let i=0;i<(r.eco?68:ondas.length);i++){
     const [x,z,w,k]=ondas[i];
     if(abs(p.z-z)>28)continue;
     const zz=z+sin(t*.55+x)*.32;
     solo(x,zz,x+w,zz+.085,-1.794,['#e4d4baa0','#7df7eb79','#4891b680','#85b2da64'][k]);
   }
   const ativa=p.reles>=3;
   for(let i=0;i<14;i++){
     const x=-41+i*.84,z=-162+.55*sin(2*i+t*.74);
     solo(x,z-.87,x+.37,z+.52,-1.78,ativa?'#68ffe2a7':'#ffd58994');
   }
   farol(r,p,t);
   if(aberto)barca(r,t);
 }
 if(aberto)oficina(r,p,t);
}
// Guarda-corpos contínuos, dois feixes de metal e juntas de vidro.
function borda(r,p,x,z,u,v,cor){
 const {linha,parede,luz}=r;
 if(!visivel(p,(x+u)/2,(z+v)/2,hypot(x-u,z-v)/2+1.8))return;
 parede(x,z,u,v,.01,.13,'#0d1c2d');
 parede(x,z,u,v,.13,1.07,'#4793ac45');
 parede(x,z,u,v,.88,.91,'#254868');
 parede(x,z,u,v,1.045,1.14,'#193048');
 parede(x,z,u,v,1.11,1.14,cor);
 const n=Math.ceil(hypot(u-x,v-z)/2.65);
 for(let i=0;i<=n;i++){
   const a=mistura(x,u,i/n),b=mistura(z,v,i/n);
   linha([[a,0,b],[a,1.19,b]],'#0c1828',.092);
   if(i%2===0)luz(a,1.16,b,1.34,cor,.74,.81);
 }
}
function viaduto(r,p,t){
 const {linha,parede,luz,solo}=r;
 const ativa=p.reles>=1,cor=ativa?agua:mel;
 const dir=r.Z> -137?[-145,-136,-127]:[-127,-136,-145];
 for(const z of dir){
   if(!visivel(p,-8.5,z,8))continue;
   for(const s of [-1,1]){
     const x=-8.5+s*4.86,a=-8.5+s*3.75;
     const arco=[[x,0,z],[x,3.21,z],[a,4.97,z],[-8.5,5.53,z]];
     linha(arco,'#0e1828',.31);
     linha(arco,'#35536b',.176);
     linha(arco,cor,.042);
     luz(a,4.9,z,3.35,cor,.72);
     if(z!==-145){
       linha([[x,3.15,z],[x,3.15,z-9]],'#1b3854',.11);
       linha([[x,3.15,z],[x,1.13,z-4.5],[x,3.15,z-9]],'#498eb3',.044);
       if(ativa){
         const q=z-(t*3.5%9);
         luz(x,1.08,q,2,cor,.92);
       }
     }
   }
   if(z!==-136){
     const ida=p.z>=z;
     faixa(r,-8.5,3.25,z,ida?(z===-127?'↑PRAÇA':'←MIRANTE'):'↑BONDE 07',ida?agua:mel,7.25);
     for(const x of [-11.6,-5.4])linha([[x,4.51,z],[x,5.02,z]],'#526c80',.065);
   }
 }
 if(abs(p.z+136.5)<22)for(const x of [-12.5,-4.5]){
   solo(x-.55,PRACA,x+.55,CAIS,.018,'#030e1d77');
   for(let i=0;i<3;i++)solo(x+i*.078,PRACA,x+.041+i*.078,CAIS,.024,'#b1d8e364');
   for(let j=0;j<13;j++){
     const z=-127.16-j*1.53;
     solo(x-.09,z,x+.32,z+.29,.035,cor);
   }
 }
}
function galeria(r,p,a,t){
 const {parede,fachada,linha,luz,solo}=r;
 const y=FIM-.36;
 if(visivel(p,-16.5,y,17)){
   // Galeria térrea, toldos em 3D e varandas altas. O canal permanece aberto a oeste.
   for(let i=0;i<4;i++){
     const x=-30.4+i*6.96,c=[rosa,mel,agua,mel][i];
     fachada(x,y,x+6.98,y,0,4.5,a.lojas[i%2][[4,3,3,4][i]]);
     parede(x,y,x+6.98,y,4.5,6.05,ardosia);
     solo(x,y,x+6.98,y-5,6.05,'#0d182c');
     linha([[x,0,y],[x,6.15,y]],'#273953',.24);
     solo(x,y,x+6.98,y+1.7,4.5,'#0d1c31');
     parede(x,y+1.7,x+6.98,y+1.7,4.49,4.86,'#17263a');
     parede(x,y+1.7,x+6.98,y+1.7,4.5,4.58,c);
     if(abs(x+3-p.x)<12){
       for(let j=1;j<6;j++)linha([[x+j*1.15,4.44,y+.2],[x+j*1.15,4.44,y+1.31]],'#bbdada',.042);
       luz(x+3.42,4.24,y+1.46,6.4,c,.36,.61);
     }
   }
 }
 if(visivel(p,-2.6,-158,14)){
   const x=-2.62;
   for(let j=0;j<4;j++){
     const z=y+j*6.21;
     fachada(x,z,x,z+6.22,.02,4.46,a.lojas[j%2][[2,1,1,0][j]]);
     parede(x,z,x,z+6.22,4.45,6.24,'#173147');
     solo(x,z,x+5,z+6.22,6.24,'#0d182c');
     linha([[x,.02,z],[x,6.22,z]],'#162437',.29);
     linha([[x,4.48,z],[x,4.48,z+6.22]],j%2?rosa:agua,.12);
     if(!r.eco||abs(z+3-p.z)<7)luz(x,4.39,z+3,4.2,j%2?rosa:agua,.55,.46);
   }
 }
}
function luminaria(r,p,t){
 const {linha,luz}=r,x=-15,z=-157;
 if(!visivel(p,x,z,12))return;
 const ativa=p.reles>=2,c=ativa?agua:'#508ba9';
 // Escultura suspensa em três aros; a energia da praça se propaga
 // pelos tirantes, em vez de ocupar uma camada da interface.
 for(const [a,b] of [[-30.2,-170],[-2.6,-169],[-3,-146],[-30,-146]]){
   linha([[x,6.46,z],[a,8.5,b]],'#102239',.058);
   if(a< -28&&b===-146)linha([[a,0,b],[a,8.5,b]],'#182942',.21);
 }
 const n=r.eco?18:32;
 for(let j=0;j<3;j++){
   const d=1.36+j*1.12,y=6.42-j*.92,q=[];
   for(let i=0;i<=n;i++){
     const a=i*TAU/n;
     q.push([x+d*cos(a),y,z+d*sin(a)]);
   }
   linha(q,'#0b1425',.21);
   linha(q,j===1?(ativa?rosa:'#885577'):c,.081);
   if(ativa){
     const a=t*.63+j*1.6;
     luz(x+d*cos(a),y,z+d*sin(a),5.6,j===1?rosa:c,.81);
   }
 }
 for(let i=0;i<12;i++){
   const a=i*TAU/12,u=x+3.6*cos(a),v=z+3.6*sin(a);
   linha([[x,6.46,z],[u,4.58,v],[u,3.92,v]],'#445971',.047);
   linha([[u,3.92,v],[u,3.56,v]],ativa?mel:'#977882',.081);
   if(ativa)luz(u,3.63,v,2.1,mel,.88);
 }
 if(ativa)luz(x,5,z,12,agua,.28);
}
function pavimento(r,p){
 const {solo,linha}=r;
 const cor=p.reles>=1?agua:mel;
 for(const [x,z,u,v] of [[-30.4,FIM-.42,-2.6,PRACA],[-13.4,PRACA,-3.6,CAIS]]){
   if(!visivel(p,(x+u)/2,(z+v)/2,hypot(u-x,v-z)*.51+2))continue;
   for(let a=x;a<u;a+=1.64){
     solo(a,z,a+.021,v,.032,'#091324bd');
   }
   for(let b=z;b<v;b+=1.51){
     solo(x,b,u,b+.019,.032,'#081628ba');
     if(!r.eco)solo(x,b+.019,u,b+.034,.032,'#96bfd538');
   }
 }
 // Pista tátil contínua a partir do embarque e espiral da praça.
 if(p.z> -160)for(const x of [-9.2,-6.8]){
   solo(x-.048,-150.2,x+.048,-115.7,.04,cor+'aa');
   for(let j=0;j<16;j++){
     const z=-116-j*2.13;
     solo(x-.094,z,x+.094,z+.32,.042,cor);
   }
 }
 if(p.z< -133){
   for(let j=0;j<3;j++){
     const n=r.eco?24:44,d=3.58+j*.41,q=[];
     for(let i=0;i<=n;i++){
       const a=i*TAU/n;
       q.push([-15+d*cos(a),.041,-157+d*sin(a)]);
     }
     linha(q,j===1?(p.reles>=2?agua+'bb':'#c7e4f183'):'#071423be',j===1?.056:.17);
   }
 }
}
export function vazante(r,p,a,t){
 if(p.interior&&cos(p.yaw)<-.32)return;
 pavimento(r,p);
 if(p.z< -115)galeria(r,p,a,t);
 if(p.z< -121){
   borda(r,p,-30.36,PRACA,-30.36,FIM-.3,p.reles>=3?agua:mel);
   borda(r,p,-30.36,PRACA,-13.38,PRACA,vidro);
   borda(r,p,-3.62,PRACA,-2.62,PRACA,vidro);
   luminaria(r,p,t);
 }
 for(const x of [-13.38,-3.62]){
   const u=x<-8?-15.1:-1.98;
   borda(r,p,x,CAIS,u,CAIS,mel);
   borda(r,p,x,PRACA,x,CAIS,p.reles>=1?agua:mel);
 }
 viaduto(r,p,t);
}
