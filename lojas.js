// Lumen • interiores em metros. u cresce para a direita de quem olha
// a vitrine; d é a profundidade a partir da guia, +d para dentro da loja.
import {tela,semente} from './prisma.js';
import {vidro} from './asfalto.js';
const {abs,cos,sin,hypot,PI}=Math;
const tinta='#091322',aco='#243654',marfim='#fff6cf',sol='#ff9460',
 ouro='#ffce87',lilas='#c79bff',azul='#73d9ff',gelo='#81ffef',manga='#d45e36';
const D=3.8,L=2.76,H=2.60,piso=.2;

// Só as superfícies fixas recebem texturas; não há foto de interior nem
// móveis gravados no fundo. Tipos e pátina preparados uma vez por cidade.
function acabamento(ciclo){
 const luz=ciclo?azul:ouro,cor=ciclo?lilas:sol,base=ciclo?'#192c4b':'#512a35',
 metal=ciclo?'#3c5c7b':'#a95839',rng=semente(ciclo?991:285);
 let c;
 function telaNova(w,h){const s=tela(w,h);c=s.getContext('2d');return s}
 function bloco(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
 function letra(s,x,y,h,k,l,glow=0){
   c.textAlign='center';c.textBaseline='middle';
   c.font='bold '+h+'px '+(ciclo?'monospace':'sans-serif');
   c.fillStyle=k;c.shadowColor=k;c.shadowBlur=glow;c.fillText(s,x,y,l);c.shadowBlur=0
 }
 function halo(x,y,w,h,k){
   const g=c.createRadialGradient(x,y,0,x,y,w);
   g.addColorStop(0,k+'b7');g.addColorStop(1,k+'00');
   c.save();c.translate(x,y);c.scale(1,h/w);c.translate(-x,-y);
   bloco(x-w,y-w,w*2,w*2,g);c.restore()
 }
 const placa=telaNova(660,162);
 bloco(0,0,660,162,tinta);
 for(let i=0;i<60;i++){
   bloco(i*11,0,9,158,base);bloco(i*11,3,1,154,metal)
 }
 for(const x of [13,477]){
   bloco(x,3,170,72,tinta);
   for(let j=0;j<7;j++)bloco(x+9,7+j*9,152,5,base)
 }
 bloco(0,135,660,26,tinta);bloco(0,143,660,2,cor);
 halo(330,119,300,81,cor);
 for(const x of [29,513]){
   bloco(x,89,118,43,tinta);bloco(x+4,93,110,34,base)
 }
 letra(ciclo?'OFICINA':'CAFÉ',88,112,22,marfim,98);
 letra(ciclo?'ELÉTRICA':'COZINHA',572,112,22,marfim,98);
 bloco(169,75,322,80,tinta);bloco(175,78,310,3,luz);
 letra(ciclo?'C I C L O':'B E N T O',330,119,59,cor,280,10);
 for(const x of [177,480])for(const y of [89,144])bloco(x,y,3,3,marfim);
 const fundo=telaNova(500,220);
 bloco(0,0,500,220,base);
 for(let i=0;i<25;i++){
   bloco(i*20,4,17,219,metal+'68');bloco(i*20,4,1,219,cor+'71')
 }
 for(let j=0;j<11;j++)bloco(0,j*20,500,2,tinta+'75');
 for(let i=0;i<3;i++){
   const x=13+i*158;
   halo(x+77,80,135,113,i%2?cor:luz);
   bloco(x,15,149,8,tinta);bloco(x+7,22,135,3,marfim);
   if(i===(ciclo?0:1)){
     bloco(x+5,37,141,82,tinta);bloco(x+8,40,135,76,base);
     letra(ciclo?'VOLTS':'BENTO',x+76,62,30,luz,121,4);
     for(let j=0;j<3;j++){
       bloco(x+21,84+j*11,85-j*12,3,marfim);bloco(x+114,84+j*11,14,3,cor)
     }
   }else if(ciclo){
     for(let j=0;j<24;j++)for(let a=0;a<11;a++)bloco(x+j*6,33+a*8,2,2,tinta+'75');
     for(let j=0;j<7;j++){
       const a=x+j*19+15,b=39+rng()*13,h=24+rng()*39;
       bloco(a-2,b,5,h,tinta);bloco(a-2,b,1,h,luz);
       bloco(a-6,b-5,12,11,tinta);bloco(a-3,b-5,6,6,luz);
       bloco(a-4,b+h-13,9,20,j%2?cor:manga);bloco(a-3,b+h-11,2,16,marfim)
     }
   }else for(const y of [76,118]){
     for(let a=x+5;a<x+135;){
       const w=7+rng()*12|0,h=13+rng()*18|0,k=[marfim,manga,tinta,'#486b5b'][rng()*4|0];
       bloco(a,y-h,w,h,k);bloco(a+w*.25,y-h-5,w*.5,6,k);
       bloco(a+1,y-h+3,w*.78,h*.42,k===marfim?base:ouro);
       bloco(a+2,y-h+1,1,h-2,'#fff9cd8c');a+=w+3
     }
     bloco(x,y,149,5,tinta);bloco(x,y,149,1,marfim)
   }
   for(let j=0;j<3;j++){
     bloco(x+j*50,147,47,71,tinta);bloco(x+j*50,148,45,65,base);
     bloco(x+j*50+5,152,14,3,metal)
   }
 }
 for(let i=0;i<950;i++)bloco(rng()*500,rng()*220,1+rng()*2,2,i%2?'#00052333':'#fff3cc22');
 for(const x of [0,464])bloco(x,0,36,220,'#060b1d65');
 // Laqueado das gavetas ou azulejos esmaltados da cozinha.
 const frente=telaNova(324,108);
 bloco(0,0,324,108,tinta);
 for(let i=0;i<(ciclo?3:12);i++)for(let j=0;j<(ciclo?3:4);j++){
   const x=i*(ciclo?108:27),y=j*(ciclo?36:27);
   if(ciclo){
     bloco(x,y,106,33,metal);bloco(x,y+2,106,31,base);
     bloco(x+11,y+5,83,4,tinta);bloco(x+83,y+21,14,5,i%2?luz:cor)
   }else{
     bloco(x,y,26,26,(i+j)%2?base:metal);
     c.fillStyle=(i+j)%2?'#ffb560':'#ff8754';c.beginPath();
     c.moveTo(x+1,y+25);c.lineTo(x+13,y+1);c.lineTo(x+25,y+25);c.fill();
     bloco(x+11,y+16,5,5,base)
   }
 }
 const sombra=c.createLinearGradient(0,0,0,108);
 sombra.addColorStop(0,'#080a1ed2');sombra.addColorStop(.29,'#080a1e09');sombra.addColorStop(1,'#04091bbe');
 bloco(0,0,324,108,sombra);
 // Serigrafias laterais iluminadas no próprio suporte.
 const poster=telaNova(168,118);
 bloco(0,0,168,118,tinta);bloco(3,3,162,112,metal);bloco(5,5,158,108,base);
 halo(84,45,113,67,cor);
 const arco=(x,y,w,h,k,n=3)=>{
   c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.strokeStyle=k;c.lineWidth=n;c.stroke()
 };
 if(ciclo){
   for(let i=0;i<4;i++)arco(84,46,28-4*i,28-4*i,i%2?base:luz);
   for(let i=-1;i<=1;i++){
     bloco(i*6+23,40+i*7,31,3,cor);bloco(i*6+114,40+i*7,31,3,cor)
   }
 }else{
   arco(107,49,13,10,marfim,5);arco(84,68,36,3,sol);
   bloco(60,38,47,26,marfim);arco(83,38,22,4,tinta,5);
   for(let i=0;i<3;i++)bloco(72+10*i,14+i*3,4,12,ouro)
 }
 letra(ciclo?'ROTA 07':'CAFÉ COADO',84,91,22,marfim,142,4);
 return {placa,fundo,frente,poster,cor,luz,base,metal}
}

function interior(r,a,x,z,perto,ativo,t,ciclo){
 const {cor,luz,base,metal}=a,uCam=z-r.Z;
 const pos=(u,y,d)=>[x-d,y,z-u];
 const faixa=(d,u,v,y,h,k)=>r.parede(x-d,z-u,x-d,z-v,y,h,k);
 const chao=(y,u,v,d,b,k)=>r.solo(x-d,z-u,x-b,z-v,y,k);
 const lado=(u,d,b,y,h,k)=>r.parede(x-d,z-u,x-b,z-u,y,h,k);
 const painel=(d,u,v,y,h,im)=>r.fachada(x-d,z-u,x-d,z-v,y,h,im);
 const fio=(u,y,d,v,h,b,k,n)=>r.linha([pos(u,y,d),pos(v,h,b)],k,n);
 const brilho=(u,y,d,w,k,j,s=1)=>r.luz(...pos(u,y,d),w,k,j,s);
 function caixa(u,v,d,b,y,h,k,l=metal,s=base){
   if(uCam<u)lado(u,d,b,y,h,s);else if(uCam>v)lado(v,d,b,y,h,s);
   if(r.Y>h)chao(h,u,v,d,b,l);else if(r.Y<y)chao(y,u,v,d,b,s);
   faixa(d,u,v,y,h,k)
 }
 function pendente(u,d,h){
   fio(u,H,d,u,h,d,tinta,.024);
   const w=ciclo?.41:.175;
   caixa(u-w,u+w,d-.12,d+.12,h-.17,h,tinta);
   chao(h-.19,u-w,u+w,d-.12,d+.12,marfim);
   faixa(d-.12,u-w,u+w,h-.17,h-.133,luz);
   brilho(u,h-.2,d,1.7,luz,.48,.7)
 }
 const movel={pos,faixa,chao,lado,painel,fio,brilho,caixa,pendente,uCam,perto,ativo,t,r,a,x};
 // A perspectiva dos rodapés, do piso, dos caixilhos e das ripas é
 // geométrica. As duas divisórias laterais de cada portal ficam ocultas
 // quando vistas por fora do próprio salão.
 chao(piso,-L,L,0,D,base);chao(H,-L,L,0,D,tinta);
 for(const i of [-1,1]){
   if((uCam-i*L)*i>0)continue;
   const u=i*L;
   lado(u,0,D,piso,H,base);
   lado(u,0,D,.9,2.4,metal+'7a');
   lado(u,0,D,.88,.9,cor);
   lado(u,0,D,2.35,2.38,luz);
   for(let j=1;j<5;j++)lado(u,.74*j,.74*j+.06,piso,H,tinta);
   for(const y of [.22,2.5])lado(u,0,D,y,y+.06,tinta);
   if(perto&&abs(u-uCam)>.84){
     const m=1.8+.72*i,n=1.8-.72*i;
     r.painel(x-m,z-u,x-n,z-u,1.18,2.2,a.poster)
   }
 }
 if(perto){
   for(let j=0;j<7;j++)chao(piso,-L,L,j*.54,j*.54+.018,tinta);
   for(let j=-4;j<=4;j++)chao(piso,j*.55,j*.55+.014,0,D,tinta);
 }
 painel(D,-L,L,piso,H,a.fundo);
 caixa(-L,L,3.18,D,.98,1.05,tinta,luz);
 faixa(3.18,-L,L,1.015,1.03,cor);
 for(const i of [-1,1]){
   caixa(i*1.79-.066,i*1.79+.066,2.27,2.44,piso,H,tinta);
   faixa(2.27,i*1.79-.04,i*1.79-.016,.3,2.49,luz);
   brilho(i*1.79,.21,2.27,1.7,cor,.29,.28)
 }
 if(ciclo)oficina(movel);else cozinha(movel)
}

// O cavalete sustenta uma só bicicleta, em diagonal à vitrine. O quadro
// passa de um plano a outro. Os aros vazados deixam o fundo à mostra.
function oficina({r,a,pos,caixa,chao,painel,faixa,pendente,fio,brilho,ativo,t,perto}){
 const aro=ativo?gelo:azul,y=1.35;
 caixa(-2.7,-1.49,.8,2,piso,1.05,tinta,aco);
 painel(.795,-2.68,-1.51,.26,1.03,a.frente);
 caixa(-2.47,-1.84,.95,1.4,1.05,1.32,manga,sol);
 faixa(.95,-2.47,-1.84,1.22,1.25,tinta);
 for(const i of [-2.36,-1.99])faixa(.95,i,i+.045,1.18,1.28,marfim);
 caixa(1.64,2.64,1.34,1.97,piso,1.6,tinta,aco);
 painel(1.34,1.66,2.61,.31,1.56,a.frente);
 pendente(-1.2,1.97,2.48);pendente(1.16,1.97,2.48);
 caixa(-1.33,1.33,.35,1.68,.22,.53,tinta,aco);
 faixa(.35,-1.29,1.29,.45,.49,ativo?gelo:lilas);
 caixa(-.13,.13,.97,1.25,.53,1.43,tinta);
 faixa(.97,-.04,.04,.53,1.43,a.metal);
 const curva=perto&&!r.eco?28:18;
 for(const j of [-1,1]){
   const u=.72*j,d=.94-.22*j;
   function roda(R,K,k,ang=0,arco=2*PI){
     const v=[];
     for(let i=0;i<=curva;i++){
       const b=ang+arco*i/curva;
       v.push(pos(u+R*cos(b),y+R*sin(b),d))
     }
     for(let i=curva;i>=0;i--){
       const b=ang+arco*i/curva;
       v.push(pos(u+K*cos(b),y+K*sin(b),d))
     }
     r.face(v,k)
   }
   const giro=ativo?-2.35*t:.16;
   const n=perto&&!r.eco?7:4;
   for(let i=0;i<n;i++){
     const b=giro+PI*i/n,w=.39*cos(b),h=.39*sin(b);
     fio(u-w,y-h,d,u+w,y+h,d,ativo?'#9bfffdb9':'#84c6e3a2',.009)
   }
   roda(.46,.359,tinta);
   roda(.403,ativo?.37:.384,aro);
   roda(.441,.403,ativo?marfim:lilas,giro,1.1);
   roda(.083,.028,a.metal);
   if(ativo)brilho(u,y,d,1.65,gelo,.36);
   brilho(u,.53,d,1.4,aro,ativo?.65:.23,.23)
 }
 const tubos=[[-.72,y,-.38,1.85],[-.72,y,-.08,1.27],[-.4,1.99,-.08,1.27],[-.38,1.85,.44,1.93],[-.08,1.27,.47,1.83],[.39,2.09,.72,y]];
 for(const [u,h,v,k] of tubos){
   const d=.94-.31*u,b=.94-.31*v;
   fio(u,h,d,v,k,b,tinta,.105);
   fio(u,h,d,v,k,b,lilas,.062);
   if(perto&&!r.eco)fio(u,h+.018,d,v,k+.018,b,marfim,.012)
 }
 fio(.07,1.42,.91,.36,1.71,.82,marfim,.098);
 fio(-.56,1.99,1.1,-.26,1.99,1.02,tinta,.082);
 fio(.39,2.09,.79,.56,2.09,.79,tinta,.065);
 fio(.56,2.09,.54,.56,2.09,1.05,tinta,.06);
 fio(.56,2.09,.54,.56,2.09,.69,aro,.05);
 const w=.137*cos(t*(ativo?2:0)+.74),h=.137*sin(t*(ativo?2:0)+.74);
 fio(-.08-w,1.27-h,.94,w-.08,1.27+h,.94,marfim,.026);
 fio(-.08-w,1.27-h,.94,-.08-w,1.27-h,.72,tinta,.05)
}

function cozinha({r,a,pos,caixa,faixa,chao,painel,pendente,fio,brilho,ativo,t,perto,uCam,x}){
 // Bancos, duas mesas com louça, guardanapo na borda, máquina de café.
 caixa(-2.69,-.41,2.56,3.12,.22,1.19,'#762f37',manga);
 caixa(-2.69,-.41,2.2,2.58,.52,.67,'#472039',sol);
 for(const [u,d] of [[-1.25,1.94],[-1.6,.73]]){
   const h=d>1?.88:.79;
   chao(.2,u-.58,u+.58,d-.42,d+.42,'#0f102995');
   caixa(u-.055,u+.055,d-.055,d+.055,.2,h,tinta);
   caixa(u-.49,u+.49,d-.32,d+.32,h,h+.065,'#6d2931','#f7a557');
   caixa(u-.09,u+.055,d-.14,d+.01,h+.065,h+.25,marfim,'#795545');
   faixa(d-.14,u-.09,u+.055,h+.08,h+.113,manga);
   if(perto)caixa(u+.16,u+.26,d,d+.11,h+.065,h+.285,'#561f31',ouro);
   brilho(u,h+.09,d,1.48,ouro,.32,.44)
 }
 for(const i of (uCam< -1.6?[1,-1]:[-1,1])){
   const u=-1.6+i*.704;
   for(const k of [-1,1])fio(u+.082*i,.57,.7+.1*k,u+.17*i,.2,.7+.2*k,tinta,.046);
   caixa(u-.22,u+.22,.48,.94,.49,.6,'#6a2931',manga);
   const v=u+i*.18;
   caixa(v-.037,v+.037,.48,.94,.6,.97,'#ff9152',ouro,'#a5402b')
 }
 pendente(-1.25,1.94,2.36);pendente(-1.6,.73,2.58);
 caixa(.14,2.65,1.72,2.37,.2,1.06,a.base,sol);
 caixa(1.48,2.51,1.8,2.3,1.06,1.77,aco,marfim);
 faixa(1.8,1.55,2.46,1.14,1.5,tinta);
 for(let i=0;i<3;i++){
   const v=1.66+i*.27;
   faixa(1.8,v,v+.06,1.56,1.62,i?ouro:gelo);
   caixa(v-.045,v+.11,1.74,1.89,1.12,1.28,marfim,manga)
 }
 pendente(1.55,1.04,2.48);
 caixa(-.26,L,.013,.93,piso,1.06,tinta,marfim);
 painel(.013,-.24,L,.25,1.011,a.frente);
 faixa(.013,-.26,L,1.02,1.05,sol);
 caixa(1.72,2.18,.29,.74,1.06,1.23,'#813a39',marfim);
 for(let i=0;i<3;i++)faixa(.29,1.725,2.175,1.08+i*.049,1.101+i*.049,ouro);
 faixa(.009,1.96,2.32,.54,1.06,'#f5d7ae');
 chao(1.062,1.96,2.32,.009,.29,'#fff4c7');
 for(const i of [.6,.65])faixa(.009,1.96,2.32,i,i+.022,manga);
 // Chaleira sobre a chapa de indução. Corpo torneado e alça.
 const u=.95,d=.45,w=ativo?ouro:'#cd7a58';
 caixa(.56,1.34,.14,.79,1.06,1.13,tinta,aco);
 faixa(.14,.58,1.32,1.08,1.11,w);
 // A semicircunferência visível muda conforme a pessoa passa pelo balcão.
 const eixo=Math.atan2(u-uCam,r.X-x+d);
 const curva=(rad,h,frente=true)=>Array.from({length:13},(_,j)=>{
   const k=eixo+PI*j/12*(frente?1:-1);
   return pos(u+rad*cos(k),h,d-rad*sin(k))
 });
 const alca=[];
 for(let i=0;i<=10;i++)alca.push(pos(u+.207*cos(PI*i/10),1.36+.34*sin(PI*i/10),d));
 for(let j=10;j>=0;j--){
   const k=PI*j/10;
   alca.push(pos(u+.165*cos(k),1.36+.299*sin(k),d))
 }
 r.face(alca,tinta);
 r.face([pos(.81,1.18,.46),pos(.435,1.49,.46),pos(.55,1.48,.46),pos(.82,1.32,.46)],w);
 r.face([...curva(.264,1.32),...curva(.264,1.32,false).reverse()],w);
 r.face([...curva(.235,1.13),...curva(.264,1.32).reverse()],'#aa4f37');
 r.face([...curva(.264,1.32),...curva(.16,1.43).reverse()],w);
 r.face([...curva(.165,1.43),...curva(.165,1.43,false).reverse()],marfim);
 caixa(.905,.995,.405,.495,1.43,1.5,tinta);
 r.linha([curva(.256,1.26)[8],curva(.237,1.35)[8]],marfim,.035);
 if(ativo){
   brilho(u,1.22,d,2.15,sol,.87,.75);
   brilho(u,1.132,d,1.53,ouro,.87,.22);
   for(let i=0;i<7;i++){
     const v=(t*.78+i/7)%1;
     brilho(.5-.2*v+.095*sin(9*v+t*2.5),1.5+v*.85,.45,.19+.44*v,marfim,.97*(1-v*v),1.65)
   }
 }
}

export function vitrines(){
 const salas=[acabamento(false),acabamento(true)];
 return function vitrine(r,p,x,z,i,t){
   // Rejeição por abertura. Inclusive em ângulos rasantes: só descartar
   // fora da tela se os quatro cantos estiverem à frente do plano próximo.
   const q=[[x,piso,z+L],[x,piso,z-L],[x,H,z-L],[x,H,z+L]];
   const v=q.map(a=>r.ponto(...a)),a=salas[i],ctx=r.ctx;
   const vis=v.filter(Boolean);
   if(!vis.length&&!r.ponto(x,4.28,z+3)&&!r.ponto(x,4.28,z-3))return;
   const fora=vis.length===4&&(v.every(a=>a[0]<0)||v.every(a=>a[0]>r.W)||v.every(a=>a[1]<0)||v.every(a=>a[1]>r.H));
   if(vis.length&&!fora){
     // Se o olho está entre os batentes, o salão convexo já fica
     // inteiramente dentro da abertura: evitar o recorte nesse caso.
     const recorte=abs(z-r.Z)>L;
     // face sem tinta produz apenas o contorno; o PRISMA recorta o plano
     // próximo antes da divisão por W, mesmo com o nariz colado ao vidro.
     if(recorte){ctx.save();ctx.beginPath();r.face(q,null);ctx.clip()}
     const dist=hypot(x-r.X,z-r.Z);
     interior(r,a,x,z,dist<(r.eco?7:10),p.oficio===(i?'ciclo':'bento'),t,i);
     if(recorte)ctx.restore()
   }
   r.fachada(x,z+3,x,z-3,H,4.28,a.placa);
   r.parede(x,z+3,x,z-3,.03,piso,tinta);
   r.parede(x,z+3,x,z-3,.154,.184,a.luz);
   for(const s of [-1,1]){
     r.parede(x,z+s*L,x,z+s*3,.04,H,tinta);
     r.parede(x+.05,z+s*L,x+.05,z+s*2.815,.27,2.55,a.metal)
   }
   for(const m of i?[-1.39,1.44]:[-.26]){
     r.parede(x,z-m-.025,x,z-m+.025,piso,H,tinta);
     r.parede(x,z-m-.027,x,z-m-.019,piso,H,a.luz)
   }
   vidro(r,x,z,t)
 }
}
