// Antes da primeira música: a rega da Iara e o chá que Rui leva da Feira
// até a mesa da Harmônica. Moradores da cena, não visitantes da rede.
import {avatar} from './avatar.js?v=80ea9de2e00274';
import {canSee} from './rota-alta-toque.js?v=e918b706faba51';
import {limit,tau} from './projecao.js?v=80ea9de2e00274';
const {sin,cos,hypot,atan2,min,PI}=Math;
const iara={nome:'Iara',oficio:'jardineira',skin:'veloz-ciano',
 perfil:{corpo:'feminino',altura:'medio',cabelo:'tranca'}};
const rui={nome:'Rui',oficio:'entregador',skin:'orbita-brasa',
 perfil:{corpo:'masculino',altura:'medio',cabelo:'classico'}};
const suave=x=>x*x*(3-2*x);
const fase=x=>suave(limit(x,0,1));
const giro=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*fase(t);

// [segundo, x, z, direção de trabalho]. Waypoints repetidos são pausas.
// Os segmentos e as viradas são fechados no carregamento, não a cada frame.
function roteiro(quem,desfase,pontos){
 const trechos=pontos.slice(1).map(([fim,u,v],i)=>{
  const [inicio,x,z,olhar]=pontos[i],dx=u-x,dz=v-z;
  return {inicio,fim,x,z,dx,dz,olhar,rumo:dx||dz?atan2(dx,dz):olhar}
 });
 const n=trechos.length,ciclo=trechos[n-1].fim;
 return p=>{
  // A pausa e movimento reduzido já congelam p.t no controlador. Não
  // teletransportar ninguém ao alternar a preferência em pleno caminho.
  const t=((p.t||0)+desfase)%ciclo;
  const i=trechos.findIndex(k=>t<k.fim),k=trechos[i];
  const de=trechos[(i+n-1)%n],para=trechos[(i+1)%n];
  const a=t-k.inicio,b=k.fim-t;
  if(k.olhar!=null){
   const yaw=a<.72?giro(de.rumo,k.rumo,a/.72):giro(k.rumo,para.rumo,1-b/.72);
   return {...quem,t,x:k.x,z:k.z,yaw,walk:0,regar:fase((min(a,b)-.74)*2.7)}
  }
  // Rampas de velocidade só nas paradas, sem os pés deslizando nas quinas.
  const e=de.olhar==null?0:.46,f=para.olhar==null?0:.46;
  const v=1/(a+b-(e+f)/2);
  const s=a<e?a*a*v/(2*e):b<f?1-b*b*v/(2*f):(a-e/2)*v;
  let yaw=k.rumo;
  if(!e&&a<.28)yaw=giro(de.rumo,yaw,.5+a/.56);
  if(!f&&b<.28)yaw=giro(yaw,para.rumo,.5-b/.56);
  const walk=p.reduzido?0:min(1,a<e?a/e:b<f?b/f:1);
  return {...quem,t,x:k.x+s*k.dx,z:k.z+s*k.dz,yaw,walk,regar:0};
 };
}
// O lado leste do canteiro norte fica livre para a flor-lanterna.
// Iara volta pela passagem do meio, sem cruzar as raízes nem o balcão.
const jardim=roteiro(iara,1.6,[
 [0,9.08,3.98,0],[11.8,9.08,3.98],[18.8,9.08,-3.98,PI],
 [26.6,9.08,-3.98],[31,14,-3.98,PI],[40.2,14,-3.98],
 [48.5,9.08,3.98]
]);
const entrega=roteiro(rui,2.6,[
 [0,5.12,-5.15],[7.7,-5.25,-6],[11.9,-5.62,-.52],[14.2,-8.33,-.59],
 [16.2,-10.35,-1.97,PI],[23.1,-10.35,-1.97],[25.1,-8.33,-.59],
 [27.4,-5.62,-.52],[31.6,-5.25,-6],[39.3,5.12,-5.15,0],[45,5.12,-5.15]
]);
const perto=(p,q)=>hypot(p.x-q.x,p.z-q.z)<=2.23&&canSee(p,q);
export function vizinhoPerto(p){
 if(p.x>6.8&&perto(p,jardim(p)))return {nome:iara.nome,
  texto:'No Jardim de vidro, procure a flor-lanterna.'};
 if(p.x<7.4){
  const q=entrega(p);
  if(perto(p,q))return {nome:q.nome,texto:q.t<16.2?'Chá da Feira! Vou levar à Harmônica.':
   q.t<23.1?'O chá de capim-limão acabou de chegar.':'Volto à Feira. A chaleira já deve estar cheia.'}
 }
 return null
}

const sombra=Array.from({length:10},(_,i)=>[.39*cos(i*tau/10),.255*sin(i*tau/10)]);
const mel='#ffca75',gelo='#affff5',metal='#29384c',prata='#cbe0dc';
function material(r,q,detalhe){
 const {x,z,yaw,t,regar}=q,c=cos(yaw),s=sin(yaw);
 const pt=([a,y,b])=>[x+c*a+s*b,y,z+c*b-s*a];
 const fio=(cor,d,...v)=>r.linha(v.map(pt),cor,d);
 const face=(cor,...v)=>r.face(v.map(pt),cor);
 const rega=q.nome===iara.nome,cor=rega?gelo:mel;
 const l=rega?.16:.235,h=rega?1.34:1.51,f=rega?-.36:-.49;
 const lateral=rega?'#247579':'#b54733',frente=rega?'#184950':'#7d3834';
 // Módulo térmico nas costas. A cor da janela de Rui acompanha a entrega.
 face(frente,[-l,.93,f],[l,.93,f],[l,h,f],[-l,h,f]);
 for(const k of [-l,l])face(lateral,[k,.93,f],[k,.93,-.13],[k,h,-.13],[k,h,f]);
 face(rega?'#66abb5':'#f58b56',[-l,h,f],[l,h,f],[l,h,-.13],[-l,h,-.13]);
 fio(cor,.023,[-l,h-.055,-.13],[-l,h-.055,f-.01],[l,h-.055,f-.01],[l,h-.055,-.13]);
 if(detalhe){
  for(const k of [-1,1])fio(metal,.041,[k*.17,1.33,-.21],[k*.14,1.484,0],[k*.163,1.37,.141],[k*.114,1.02,.152]);
  fio(prata,.023,[-l+.03,.97,f-.01],[l-.03,.97,f-.01]);
 }
 if(!rega){
  const luz=t>17.6&&t<41.6?'#658293':mel;
  fio(metal,.162,[-.142,1.202,f-.016],[.142,1.202,f-.016]);
  fio(luz,.106,[-.107,1.202,f-.023],[.107,1.202,f-.023]);
  if(detalhe){
   for(const k of [-1,1])fio(metal,.031,[k*.09,1.502,-.37],[k*.09,1.565,-.37],[0,1.565,-.37]);
   for(const k of [-1,1])fio(cor,.024,[k*.237,1.04,-.381],[k*.237,1.04,-.246]);
  }
  return
 }
 // Braço de rega retrátil preso ao tanque. A água só sai depois de
 // alinhar o bico com a terra; a gravidade fecha a curva junto às folhas.
 const ponta=.13+.33*regar;
 fio(metal,.066,[.125,1.28,-.28],[.306,1.55,-.15],[.333,1.45,ponta]);
 fio(prata,.042,[.306,1.55,-.15],[.333,1.45,ponta]);
 fio(gelo,.077,[.333,1.45,ponta-.041],[.333,1.445,ponta+.045]);
 if(detalhe){
  fio(gelo,.024,[0,1.173,f-.014],[0,1.028,f-.014]);
  for(const k of [-1,1])face(k<0?'#5fb79c':gelo,[0,1.09,f-.021],[.111*k,1.144,f-.021],[.126*k,1.219,f-.021],[.047*k,1.193,f-.021]);
  fio('#64cb9b',.025,[-.136,1.286,-.234],[-.227,1.528,-.281]);
  face('#71d09d',[-.226,1.517,-.28],[-.39,1.607,-.294],[-.264,1.465,-.26]);
  face('#30886f',[-.223,1.513,-.28],[-.202,1.673,-.286],[-.272,1.543,-.3]);
 }
 if(regar<.99)return;
 const arco=(u,j)=>[.333+u*(.101*j+.1*sin(t*1.86)),1.445+.21*u-.92*u*u,ponta+.045+u*(.945+.046*j)];
 for(let j=detalhe?-1:0;j<=(detalhe?1:0);j++){
  const u=(t*1.83+1+j*.29)%1;
  fio('#b0f7ffc2',j?.009:.014,arco(0,j),arco(.32,j),arco(.57,j),arco(.8,j),arco(1,j));
  fio('#efffff',.023,arco(u*.93,j),arco(u*.93+.06,j));
 }
}

// Mesa sul já modelada em sala.js. O chá esfria até a próxima entrega.
function vapor(r,t){
 const calor=fase(t-17.6)*fase((35-t)/9);
 if(!calor||!r.visivel(-10.4,1.05,-3.03,.69)||hypot(r.X+10.4,r.Z+3.03)>8)return;
 for(const k of [-1,1]){
  const a=[];
  for(let i=0;i<11;i++){
   const u=i/10;
   a.push([-10.4+k*.19+u*.068*sin(9*u-2.8*t+k),.914+calor*.39*u,-3.03+k*.06])
  }
  r.linha(a,'#fff1db74',.015);
 }
}
// Placa paralela à tela, mas na mesma fila de profundidade que a pessoa.
// Cabe inteira mesmo no celular e mantém contraste em contraluz.
function cracha(r,p,q){
 const {x,z}=q,y=2.08,pt=r.ponto(x,y,z);
 if(!pt)return;
 const px=min(.14*pt[2],Math.max(10,min(r.w,r.h)*.027)),h=px/pt[2];
 if(px<8||min(pt[0],r.w-pt[0])<5.4*px||min(pt[1],r.h-pt[1])<px)return;
 const c=cos(p.yaw),s=sin(p.yaw),a=cos(r.pitch),b=sin(r.pitch);
 const ponto=(u,v)=>[x+h*(c*u-b*s*v),y+h*a*v,z-h*(s*u+b*c*v)];
 r.face([ponto(-5.3,-.75),ponto(5.3,-.75),ponto(5.3,.75),ponto(-5.3,.75)],'#111b30e3');
 r.placa(x,y,z,q.nome+' · '+q.oficio,h,'#ffedc7');
}
function desenhar(r,p,q,eco){
 const {x,z}=q,dx=x-r.X,dz=z-r.Z,d=hypot(dx,dz);
 if(d<.78||d>(eco?18:25)||!r.visivel(x,1,z,1.28)||hypot(p.x-x,p.z-z)<.48)return;
 // Não passar na frente do ombro da câmera nem tapar o avatar local.
 const u=p.x-r.X,v=p.z-r.Z,k=dx*u+dz*v,l=u*u+v*v;
 if(k>0&&k<l&&(dx*v-dz*u)**2<l*.35)return;
 r.piso(sombra.map(([a,b])=>[x+a,.024,z+b]),'#0b142288');
 if(x>-7)r.piso([[x-.17,0,z+.1],[x+.15,0,z],[x-.37,0,z-1.28],
  [x-.67,0,z-1.4],[x-.76,0,z-1.25]],'#31293847');
 avatar(r,q,p.t*.78,false,d>(eco?4.2:6.9));
 if(d<(eco?9.5:14))material(r,q,d<(eco?4.7:8.2));
 if(d<7.8&&canSee({x:r.X,z:r.Z},q))cracha(r,p,q);
}
export function vidaMirante(r,p,eco=r.eco){
 if(r.Z>32||r.Y>12||!r.visivel(1.8,1,-1,15))return;
 const q=entrega(p);
 vapor(r,q.t);
 desenhar(r,p,q,eco);
 desenhar(r,p,jardim(p),eco);
}
