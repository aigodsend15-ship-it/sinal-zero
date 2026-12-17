// Moradores de Âmbar. São personagens locais, sem conta, colisão ou rede.
import {avatar} from './avatar.js?v=80ea9de2e00274';
import {limit,tau} from './projecao.js?v=80ea9de2e00274';

const {sin,cos,abs,hypot,atan2}=Math;
const azul='#8ef8eb',brasa='#ffac65',creme='#fff3cd',tinta='#10192e';
const moradores=[
 {id:'taina',nome:'Tainá',texto:'Deixei a Pulso e a Nimbus na Garagem Âmbar, ali na plataforma.',
  x:-2.3,z:-20.1,yaw:1.91,skin:'prisma-brasa',perfil:{corpo:'feminino',altura:'medio',cabelo:'tranca'},cor:brasa},
 {id:'zeca',nome:'Zeca',texto:'Quer medalha? Abra a Corrida Âmbar no mapa. É a pé e de graça.',
  x:3.9,z:16,yaw:-2.36,skin:'veloz-ciano',perfil:{corpo:'masculino',altura:'alto',cabelo:'undercut'},cor:azul}
];
const passantes=[
 {skin:'orbita-ouro',perfil:{corpo:'neutro',altura:'medio',cabelo:'classico'},lado:1,centro:-11,raio:4.45,fase:-.91,cor:brasa},
 {skin:'prisma-iris',perfil:{corpo:'feminino',altura:'baixo',cabelo:'crista'},lado:-1,centro:15.5,raio:6.35,fase:-.47,cor:'#d4bcff'}
];
// Círculo de conversa fixo: os dois pontos estão em trechos abertos da rua.
export function pessoaPerto(p){
 return moradores.find(q=>hypot(p.x-q.x,p.z-q.z)<=2.3)??null
}
const sombra=Array.from({length:12},(_,i)=>[.36*cos(i*tau/12),.28*sin(i*tau/12)]);
function acessorios(r,q,perto){
 const {x,z,yaw,cor}=q,c=cos(yaw),s=sin(yaw);
 const escala=q.perfil.altura==='alto'?1.09:q.perfil.altura==='baixo'?.9:1;
 function pt(a,b,d){return [x+a*c+d*s,b*escala,z+d*c-a*s]}
 function fio(a,b,col,w){r.linha([pt(...a),pt(...b)],col,w)}
 function painel(a,b,d,u,v,col){
   r.face([pt(a,b,d),pt(a+u,b,d),pt(a+u,b+v,d),pt(a,b+v,d)],col)
 }
 function estojo(a,b,d,u,v,w,col){
   painel(a,b,d,u,v,col);
   painel(a,b,d+w,u,v,col);
   for(const l of [a,a+u])r.face([pt(l,b,d),pt(l,b+v,d),pt(l,b+v,d+w),pt(l,b,d+w)],tinta);
   r.face([pt(a,b+v,d),pt(a+u,b+v,d),pt(a+u,b+v,d+w),pt(a,b+v,d+w)],creme)
 }
 if(q.id==='taina'){
   // Maleta de ferramentas, etiqueta e passe da garagem no cordão.
   const u=-.276;
   estojo(u-.058,.48,-.11,.116,.27,.395,'#964149');
   fio([u,.75,.074],[u,.835,.074],tinta,.051);
   for(const a of [-1,1])fio([a*.09,1.49,.121],[0,1.24,.194],creme,.013);
   painel(-.046,1.15,.201,.092,.117,azul);
   if(perto){
     painel(-.034,1.19,.204,.069,.059,tinta);
     painel(u-.053,.659,.288,.105,.029,brasa);
     for(const y of [.52,.59,.66])fio([u-.061,y,-.081],[u-.061,y,.259],brasa,.013)
   }
 }else if(q.id==='zeca'){
   // Câmera com objetiva saliente. Os aros usam um único polígono por disco.
   for(const a of [-1,1])fio([a*.103,1.49,.13],[a*.09,1.21,.201],brasa,.018);
   estojo(-.128,1.077,.162,.256,.155,.101,'#222f44');
   for(const [d,rad,col] of [[.269,.071,tinta],[.301,.059,azul],[.302,.046,'#143153']]){
     r.face(sombra.map(([u,v])=>pt(u*rad/.36,1.16+v*rad/.28,d)),col)
   }
   if(perto){
     painel(.076,1.18,.264,.033,.023,brasa);
     fio([-.025,1.179,.306],[-.003,1.186,.306],creme,.011)
   }
 }else{
   // A mochila térmica vai com o entregador; a outra passageira leva uma bolsa.
   const u=q.lado>0?.22:.151,h=q.lado>0?.45:.27;
   estojo(-u,1.01,-.353,u*2,h,.185,q.lado>0?'#c0614f':'#61487d');
   painel(-u,1.01+.68*h,-.357,u*2,.037,cor);
   if(perto)painel(-.064,1.067,-.358,.128,.057,creme)
 }
}
function desenhar(r,p,q,eco){
 const {x,z}=q;
 if(!r.visivel(x,1,z,1.23))return;
 const dx=x-r.X,dz=z-r.Z,d=hypot(dx,dz);
 if(d<.78||d>(eco?23:38)||hypot(x-p.x,z-p.z)<.48)return;
 // Evita que um passante tape o jogador na câmera sobre o ombro.
 const vx=p.x-r.X,vz=p.z-r.Z,proj=dx*vx+dz*vz,l=vx*vx+vz*vz;
 if(proj>0&&proj<l&&(dx*vz-dz*vx)**2<l*.35)return;
 r.piso(sombra.map(([u,v])=>[x+u,.018,z+v]),'#040820ad');
 avatar(r,q,q.tempo,false,d>(eco?7:10.5));
 if(d<(eco?7:13))acessorios(r,q,d<4.3);
 if(q.id&&d<11){
   r.placa(x,q.id==='zeca'?2.27:2.12,z,q.nome,.14,creme);
   r.luz(x,.077,z,1.72,q.cor,.43,.31)
 }
}
export function vida(r,p,eco=r.eco){
 // O relógio do bairro já pára em pausa. No modo reduzido, ninguém anda.
 const t=p.reduzido?0:p.t;
 for(const q of moradores){
   const dx=p.x-q.x,dz=p.z-q.z;
   const dif=atan2(dx,dz)-q.yaw;
   const giro=limit(atan2(sin(dif),cos(dif)),-.88,.88)*limit((5-hypot(dx,dz))*.48,0,1);
   desenhar(r,p,{...q,yaw:q.yaw+giro,walk:0,tempo:t},eco)
 }
 for(const q of passantes){
   // Percursos nas calçadas, sem cruzar os três portais ou as vitrines.
   const a=q.fase+t*1.39/q.raio,z=q.centro+q.raio*sin(a);
   const lateral=-q.lado*.23*sin(a),frente=q.raio*cos(a);
   const x=q.lado*(3.08+.23*cos(a));
   const walk=p.reduzido?0:limit(abs(cos(a))*.87,0,1);
   desenhar(r,p,{...q,x,z,yaw:atan2(lateral,frente),walk,tempo:t*.74},eco)
 }
}
