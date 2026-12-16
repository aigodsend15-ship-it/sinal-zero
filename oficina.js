// Mirante • laboratório de meteorologia suspenso sobre o canal.
// A bancada fica além do guarda-corpo; nenhum objeto invade a rota a pé.
import {tela,semente} from './prisma.js';
const {sin,cos,PI,abs,hypot}=Math,TAU=2*PI;
const mar='#132737',breu='#071120',sol='#ffb473',cobre='#c16c4f',lima='#85ffe2',claro='#ffebba';
const X=-31.15,Z=-153.4;
let mapas;
function texturas(){
 // As chapas são estáticas; o mecanismo, a água e o vapor têm paralaxe.
 const fundo=tela(512,272),faixa=tela(576,80),vapor=tela(246,124);
 const rand=semente(93012);
 let c=fundo.getContext('2d');
 const bloco=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
 const disco=(x,y,r,k)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=k;c.fill()};
 const texto=(s,x,y,l,k,w)=>{c.fillStyle=k;c.textAlign='center';c.font='bold '+l+'px sans-serif';c.fillText(s,x,y,w)};
 const traco=(x,y,u,v,k,w=1)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
 bloco(0,0,512,272,breu);
 // Chapas sobrepostas e dois bancos de manômetros laterais.
 for(let i=0;i<16;i++){
   const x=i*32;
   bloco(x,0,29,272,i%2?mar:'#202836');
   bloco(x,0,2,272,'#849a9c70');
   bloco(x+5,12,20,150,'#101625');
   for(let j=0;j<18;j++)bloco(x+6,16+j*7,17,2,j%4===1?'#715548':'#355163');
 }
 for(const x of [62,450]){
   bloco(x-43,25,86,209,'#3f3640');bloco(x-40,28,80,201,'#142231');
   for(let j=0;j<2;j++){
     const y=65+j*70;
     disco(x,y,34,breu);disco(x,y,31,cobre);disco(x,y,29,'#272630');disco(x,y,24,claro);
     for(let k=0;k<13;k++){
       const a=PI*(.8+k*.117);
       traco(x+16*cos(a),y+16*sin(a),x+22*cos(a),y+22*sin(a),breu,1.5);
     }
     traco(x,y,x+rand()*29-14,y-11,cobre,3);disco(x,y,3,breu);
   }
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
     bloco(x-31+16*i,177+15*j,13,11,breu);
     bloco(x-29+16*i,178+15*j,9,6,rand()<.4?sol:'#74dfc7');
   }
 }
 for(const [r,k] of [[132,breu],[127,cobre],[123,claro],[121,mar],[103,sol],[101,breu]])disco(256,135,r,k);
 for(let i=0;i<72;i++){
   const a=i*TAU/72;
   traco(256+104*cos(a),135+104*sin(a),256+117*cos(a),135+117*sin(a),i%6===0?lima:cobre,i%6===0?5:2);
 }
 for(let i=0;i<32;i++){
   const a=i*TAU/32;
   disco(256+94*cos(a),135+94*sin(a),1.8,claro);
 }
 for(let i=0;i<920;i++)bloco(512*rand(),272*rand(),2*rand(),2*rand(),'#e4fffd18');
 c=faixa.getContext('2d');
 bloco(0,0,576,80,'#081621');bloco(0,2,576,4,sol);bloco(0,72,576,2,cobre);
 disco(48,35,22,sol);
 for(let i=0;i<3;i++)bloco(14+i*6,35+i*9,66,6,i%2?sol:breu);
 texto('OFICINA DAS NUVENS',321,52,38,claro,437);
 for(const x of [8,566])for(const y of [12,64])disco(x,y,2.5,cobre);
 c=vapor.getContext('2d');
 // Cúmulo com topo de luz quente e base úmida, em camadas sobrepostas.
 for(const [u,v,w] of [[47,75,31],[82,68,40],[122,55,48],[161,73,35],[196,80,25],[135,82,32],[87,82,24]]){
   for(let i=0;i<13;i++){
     const a=i*TAU/12,x=u+.63*w*cos(a),y=v+.49*w*sin(a),r=w*(.38+.25*rand());
     const g=c.createLinearGradient(x-r*.29,y-r,x,y+r);
     g.addColorStop(0,'#ffedc1');g.addColorStop(.24,'#efafaa');
     g.addColorStop(.69,'#a88cc0');g.addColorStop(1,'#604d72');
     disco(x,y,r,g);
   }
 }
 const g=c.createLinearGradient(0,31,0,118);
 g.addColorStop(0,'#ffcfa23d');g.addColorStop(1,'#1e286bd6');
 c.globalCompositeOperation='source-atop';bloco(0,0,246,124,g);
 const grades=tela(112,198);c=grades.getContext('2d');
 bloco(0,0,112,198,'#1c2831');
 for(let j=0;j<3;j++){
   const x=7+j*34;
   bloco(x,6,29,186,breu);bloco(x+4,8,21,171,'#265263');
   for(let i=0;i<14;i++)bloco(x+7,169-i*11,15,7,i<12&&i<6+j*3?i>7?claro:sol:'#1b2d38');
   for(let i=0;i<3;i++)bloco(x+3,14+i*9,23,4,'#539bab');
   disco(x+14,183,5,cobre);
 }
 return {fundo,faixa,vapor,grades};
}
// Recorte angular conservador: a caixa engloba a torre e a ponta da hélice.
function enquadra(r,p,x,z,raio){
 const u=x-r.X,v=z-r.Z,h=cos(p.yaw),s=sin(p.yaw);
 const frente=u*s-v*h;
 if(abs(p.pitch)>.7)return true;
 const w=r.hW/r.F;
 return frente> -raio&&abs(u*h+v*s)<w*(frente+8*abs(p.pitch))+raio*hypot(1,w);
}
function rotor(r,t,luz,detalhe){
 const x=X-1,z=Z+1.67,y=6.49;
 const {linha,parede,face}=r;
 // Anemômetro vertical. Gira mais rápido na breve partida da rede.
 linha([[x,4.12,z],[x,7.16,z]],breu,.21);
 linha([[x+.1,4.39,z],[x+.1,7.25,z]],'#61787e',.053);
 for(const k of [4.89,5.19,5.79])parede(x,z-.18,x,z+.18,k,k+.1,sol);
 for(const s of [-1,1]){
   linha([[x,4.79,z+s*.92],[x,5.7,z]],mar,.16);
   linha([[x,4.83,z+s*.87],[x,5.68,z]],cobre,.047);
 }
 for(let i=0;i<4;i++){
   const a=t*1.32+i*TAU*.25;
   const pt=(b,d,h=0)=>[x+h,y+d*sin(a+b),z+d*cos(a+b)];
   const borda=[pt(0,.21),pt(-.08,1.04),pt(.12,1.23),pt(.32,.92),pt(.24,.28)];
   face(borda,i%2?sol:'#286275',breu,1);
   if(detalhe)linha([pt(-.055,.7),pt(-.08,1.04),pt(.12,1.23)],luz,.068);
 }
 parede(x+.06,z-.17,x+.06,z+.17,y-.17,y+.17,breu);
 r.luz(x+.12,y,z,1.42,luz,.85);
}
// Duas cortinas de emissão. A curvatura e cada filamento são calculados
// só na primeira descoberta; depois o vento desloca os planos em ritmos distintos.
let veu;
function boreal(k){
 const w=480,h=216,m=tela(w,h),b=m.getContext('2d'),r=semente(290+k);
 const c=k?'#ff86c2':'#36fce6';
 for(let x=0;x<w;x++){
   const u=x/w,onda=u*13+k*.95;
   const z=147+23*sin(onda)+10*cos(1.74*onda)+7*sin(2.54*onda);
   const topo=z-(68+45*cos(onda*1.4)+40*r());
   const f=b.createLinearGradient(0,topo,0,z+21);
   f.addColorStop(0,'#aa85ff00');f.addColorStop(.4,'#aa85ff33');
   f.addColorStop(.71,c+'ad');f.addColorStop(.8,c+'ed');
   f.addColorStop(.85,'#cafffabc');f.addColorStop(1,c+'00');
   b.globalAlpha=sin(u*PI)*(.56+.44*r());b.fillStyle=f;b.fillRect(x,0,1,h);
 }
 return m;
}
function aurora(r,t){
 veu??=[boreal(0),boreal(1)];
 const a=1.7*sin(t*.24),y=.69*sin(t*.45);
 if(!r.eco)r.fachada(X-11,Z+19+a,X-14,Z-16+a,3.2+y,25.7+y,veu[1],.76);
 r.fachada(X-6,Z+12-a,X-7,Z-13-a,2.5-y*.45,19.7-y*.45,veu[0]);
 r.luz(X-6,6.29,Z-2-a,11,lima,.36);
}
export function oficina(r,p,t){
 const d=hypot(r.X-X,r.Z-Z);
 if(d>(r.eco?35:43))return;
 const sintonia=p.acervo===7;
 if(sintonia&&enquadra(r,p,X-9,Z,23))aurora(r,t);
 if(!enquadra(r,p,X-1.8,Z,6))return;
 const {parede,solo,luz,linha,fachada}=r;
 const cor=sintonia||p.reles>=3?lima:sol;
 const perto=d<(r.eco?11:18),x=X,z=Z,u=x-3.35,h=3.96;
 const {fundo,faixa,vapor,grades}=mapas??=texturas();
 // Fundação de concreto e seu deságue; poste e casa de máquinas em planos distintos.
 parede(x,z-3.61,x,z+3.61,-1.81,.4,breu);
 for(const s of [-1,1]){
   const a=z+s*3.42;
   parede(x-.08,a,u-.1,a,-1.8,.38,mar);
   parede(x,a-.18,x,a+.18,-1.8,.52,'#2c3f50');
   parede(x,a-.18,x,a+.18,-1.12,-.86,cobre);
   if(perto)for(let i=0;i<4;i++)parede(x,a-.15,x,a+.15,-.31+i*.16,-.26+i*.16,claro);
 }
 solo(u,z-3.72,x,z+3.72,.36,'#43515b');
 fachada(u,z+3.45,u,z-3.45,.38,h,fundo);
 const s=r.Z>z?1:-1;
 const lado=(k)=>{
   const a=z+k*3.45;
   parede(u,a,x,a,.41,h,'#13263b');
   for(let j=0;j<4;j++){
     const b=u+.18+j*.8;
     parede(b,a,b+.65,a,.76,3.64,j===1?cobre:'#3b5160');
     parede(b,a,b+.65,a,3.38,3.59,sol);
     if(perto)for(let i=0;i<8;i++)parede(b+.05,a,b+.58,a,1.2+i*.21,1.36+i*.21,mar);
   }
   parede(u,a,x,a,3.65,4.73,breu);
   linha([[u,4.52,a],[x,4.52,a]],cor,.045);
 };
 lado(-s);
 // Módulo de pressão: nuvem em suspensão entre dois anéis e chuva reciclada.
 const cx=x-1.52,cy=2.39+.06*sin(t*1.81);
 for(let k=0;k<2;k++){
   const y=k===0?.73:3.39,a=k?1.38:1.12;
   const pontos=[];
   const n=r.eco?10:18;
   for(let i=0;i<=n;i++){
     const b=i*TAU/n;
     pontos.push([cx+a*cos(b)*.73,y,z+a*sin(b)]);
   }
   linha(pontos,breu,.19);linha(pontos,cor,.056);
   if(perto){
     const b=t*.95+k*PI;
     luz(cx+.73*a*cos(b),y,z+a*sin(b),1.73,cor,.84);
   }
 }
 if(d<22){
   const n=perto?(r.eco?12:18):7;
   for(let j=0;j<n;j++){
     const v=z+sin(2.36*j)*.81,w=cx+cos(3.7*j)*.49;
     const y=2-((j*.29+t*.81)%1)*1.01;
     linha([[w,y,v],[w,y-.19,v]],j%4?'#89dff3bf':claro,.018);
   }
 }
 luz(cx,cy,z,4.31,cor,.51,.63);
 r.leque(cx,cy,z,vapor,2.35,1.23,.96);
 if(sintonia)luz(cx+.92,cy-.09,z,3.25,lima,.63,.57);
 lado(s);
 // A moldura de cobre na frente do vidro revela a profundidade da sala.
 solo(u,z-3.73,x+.18,z+3.73,h,breu);
 for(const a of [-3.43,-1.56,1.56,3.43]){
   const q=z+a,b=x-.5;
   linha([[b,.51,q],[b,3.1,q],[b-.47,h,q]],breu,.26);
   linha([[b,.51,q],[b,3.1,q],[b-.47,h,q]],cobre,.148);
   linha([[b,.51,q+.023],[b,3.1,q+.023]],sol,.023);
   if(perto&&!r.eco)for(let j=0;j<5;j++){
     const y=.6+j*.57;
     parede(b+.05,q-.104,b+.05,q+.104,y,y+.113,mar);
     parede(b+.05,q-.104,b+.05,q+.104,y,y+.029,'#abc3bf');
   }
 }
 parede(x-.4,z-3.41,x-.4,z+3.41,.42,3.53,'#70d1e30f');
 for(const s of [-1,1]){
   const a=z+2.54*s;
   if(!r.eco||d<9)fachada(x-.3,a+.61,x-.3,a-.61,1.12,3.22,grades,.94);
   luz(x-.12,2.28,a,3.4,sol,.29,.63);
 }
 parede(x,z-3.72,x,z+3.72,.33,.92,mar);
 parede(x,z-3.72,x,z+3.72,.44,.48,cor);
 parede(x,z-3.72,x,z+3.72,.88,.94,sol);
 rotor(r,t+(p.luz||0),cor,perto);
 fachada(x+.19,z+3.74,x+.19,z-3.74,3.65,4.74,faixa);
 luz(x+.19,4.15,z+3.1,2.7,sol,.59);
 luz(x+.19,4.65,z,8,sol,.22,.41);
}

