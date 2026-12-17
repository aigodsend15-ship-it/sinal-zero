// Vivência opcional: banco, movimento e circuito de arte interativa.
// Não sincroniza gestos, não recompensa com itens, não toca ou mira personagens.
import {tau} from './projecao.js?v=80ea9de2e00274';
import {bancos as serra,origemSerra} from './serra-planta.js?v=80ea9de2e00274';
import {open,move} from './open-routes.js?v=80ea9de2e00274';
const {sin,cos,min,max,hypot,abs,atan2}=Math,dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
export const repouso=Object.freeze({x:-10,z:-10.36,yaw:0,nome:'Banco do Mirante'});
export const circuito=Object.freeze({x:5.85,z:-9.84,yaw:2.98,nome:'Jardim de Ressonância'});
const bancoLocal=[[-10,-11.4],[10,-11.4],[-10,11.4],[10,11.4]].map(([x,z])=>
 Object.freeze({x,z,piso:.53,face:z>0?Math.PI:0}));
export const lugares=Object.freeze([...bancoLocal,...serra.map(([x,z])=>Object.freeze({x,z:z+origemSerra,piso:.48,face:Math.PI}))]);
export const cristais=Object.freeze([
 {x:5.95,z:-12.87,y:1.72,col:'#f4b568',key:'Ámbar',cor:'#ac6988'},
 {x:8.34,z:-12.7,y:1.16,col:'#e196df',key:'Íris',cor:'#6e78bd'},
 {x:4.35,z:-11.83,y:1.29,col:'#87efd6',key:'Lumen',cor:'#498c9d'}
].map(Object.freeze));
const corPiso='#4f4660',contorno='#6d94a6',cobre='#d19570',marfim='#ffeac8';
const bancosDist=(a,p)=>abs(a.x-p.x)<=1.58&&cos(a.face)*(p.z-a.z)>.74&&cos(a.face)*(p.z-a.z)<1.76;
const anel=(x,y,z,a,b,n)=>Array.from({length:n},(_,i)=>[x+a*cos(tau*i/n),y,z+b*sin(tau*i/n)]);
const bandeja=anel(circuito.x,0,circuito.z,3.28,4.32,40);
const interior=anel(circuito.x,0,circuito.z,3.25,4.27,40);
const ranhura=anel(circuito.x,0,circuito.z,3.18,4.2,40);
const base=Object.freeze([.196,.105,.044].map((r,i)=>[r,-.002+i*.028]));
function pose(s){
 const k=s.piso+.102;
 return {quadril:[.106,k,-.14],joelho:[.157,k-.063,.235],ombro:[.237,k+.446,-.051],
   pe:[.145,.038,.306],cotovelo:[.278,k+.216,.016],mao:[.141,k+.026,.287]}
}
function ponto(r,t,i,ativo,sugerido,tempo){
 const {x,z,y,key,col,cor}=t;
 const cores=ativo?[col,marfim,col]:[cor,cobre,'#aab4d1'];
 const d=hypot(r.X-x,r.Z-z);
 if(!r.visivel(x,.5*y,z,1.14))return;
 r.piso(anel(x,0,z,.29,.28,14),'#181723a1');
 for(const [w,y] of base)r.caixa(x,y,z,w*2,.038,w*2,corPiso,'#3b354b');
 r.linha([[x,.102,z],[x,y-.44,z]],corPiso,.112);
 if(d<17){
   r.caixa(x,.124,z,.209,.13,.2,cobre,corPiso);
   for(const k of [-1,1])r.linha([[x+k*.143,.062,z],[x+k*.079,.53*y,z]],contorno,.028);
 }
 const f=.11+.04*sin(tempo*.824+i),g=y+.049*sin(tempo*1.87+i);
 const topo=[x,g+.36,z],baixo=[x,g-.27,z],n=d<20?8:4;
 const pts=anel(x,g,z,.225,.225,n);
 for(let j=0;j<n;j++){
   const u=pts[j],v=pts[(j+1)%n];
   r.face([topo,u,v],cores[j%3],sugerido?marfim:corPiso,.68);
   r.face([baixo,u,v],cores[(j+2)%3],corPiso,.51)
 }
 if(ativo||sugerido)r.luz(x,g,z,ativo?1.45:.75,col,ativo?.61:.43,1.22);
 if(d<16){
   const p=anel(x,g,z,.45+f,.45+f,24);p.push(p[0]);
   r.linha(p,ativo?col:contorno,.016)
 }
 if(d>3&&d<21)r.placa(x,y+.76,z,key,.138,ativo?marfim:'#c9d1e3')
}
export function criarVivencia(p){
 let seat=null,sprint=false,glide=null,onda=null,clock=0,mark=new Set();
 function banco(){
   return lugares.find(a=>bancosDist(a,p)&&open(p.x,p.z))??null
 }
 function sentar(){
   if(seat){seat=null;return 'Você se levantou.'}
   const a=banco();if(!a)return '';
   // O avatar visual senta, a posição de navegação continua no piso livre.
   seat={...a,x:a.x+max(-1.3,min(1.3,p.x-a.x)),
     z:a.z+.34*cos(a.face)};
   glide=null;sprint=false;
   return 'Aproveite a vista. Ande ou toque em Levantar para sair.'
 }
 function alternarCorrida(){
   if(seat)return sprint=false;
   return sprint=!sprint
 }
 function campo(){
   return p.z>-14.91&&dist(circuito,p)<5;
 }
 function alvo(){
   let v=-1,d=2.68;
   cristais.forEach((a,i)=>{
     const w=dist(p,a);
     if(!mark.has(i)&&w<d){d=w;v=i}
   });
   return v
 }
 function pulso(){
   if(!campo()||seat||onda&&clock-onda.t<.28)return '';
   if(mark.size===cristais.length){
     mark=new Set();onda=null;
     return 'Circuito pronto. Aproxime-se de cada cristal e use Pulso.'
   }
   const i=alvo();
   if(i===-1)return 'Chegue mais perto da luz que falta.';
   mark.add(i);onda={x:p.x,z:p.z,t:clock,d:dist(p,cristais[i])};
   return mark.size===cristais.length?'Acorde completo. A luz fica acesa até repetir.':
     cristais[i].key+' acendeu · '+mark.size+'/'+cristais.length
 }
 function avancar(x,z){
   if(!campo()||seat||glide||p.reduzido)return false;
   const k=1/max(1,hypot(x,z));
   if(!x&&!z)z=1;
   const dx=(x*cos(p.yaw)+z*sin(p.yaw))*k,dz=(z*cos(p.yaw)-x*sin(p.yaw))*k;
   glide={dx,dz,t:0};
   return true
 }
 function step(dt,deslocando,permitir){
   if(!Number.isFinite(dt)||dt<=0)return false;
   dt=min(dt,.1);clock+=dt;
   if(!permitir){glide=null;sprint=false;seat=null;return false}
   if(deslocando)seat=null;
   if(!glide)return false;
   // Passo curto: integra a curva de velocidade suavemente, sem atravessar a malha.
   const fim=.24,a=glide.t,b=min(fim,a+dt);
   const d=b===fim?1-a/fim+sin(tau*a/fim)/tau:(b-a)/fim-(sin(tau*b/fim)-sin(tau*a/fim))/tau;
   move(p,glide.dx*d*1.32,glide.dz*d*1.32);
   glide.t=b;if(b===fim)glide=null;
   return true
 }
 function vista(){
   return seat?{...p,x:seat.x,z:seat.z,altura:(p.altura||0)-.39}:p
 }
 function pessoa(q){
   return seat?{...q,x:seat.x,z:seat.z,yaw:seat.face,walk:0,piloto:pose(seat)}:q
 }
 function cena(r){
   if(!r.visivel(circuito.x,.48,circuito.z,4.8)||r.Z>21||r.Z< -26)return;
   for(const [poly,col] of [[bandeja,contorno],[interior,cobre],[ranhura,corPiso]])r.piso(poly,col);
   for(let j=0;j<3;j++){
     const t=cristais[j],a=atan2(t.z-circuito.z,t.x-circuito.x);
     for(let i=-3;i<=3;i++)r.piso(anel(circuito.x+i*.348*cos(a),0,circuito.z+i*.348*sin(a),.054,.054,5),mark.has(j)?t.col:'#8a7892')
   }
   const em=campo(),proximo=em?alvo():-1,tempo=p.reduzido?0:p.t;
   cristais.forEach((a,i)=>{
     const ligado=mark.has(i), perto=proximo===i;
     if(perto||ligado){
       const f=perto?.53:.37;
       const q=anel(a.x,.008,a.z,f,f,20);q.push(q[0]);
       r.linha(q,a.col+(perto?'cb':'80'),.025)
     }
     ponto(r,a,i,ligado,perto,tempo);
   });
   if(onda&&!p.reduzido){
     const t=(clock-onda.t)/.53;
     if(t<1){
       const f=.72+onda.d*t; // luz apenas: não atravessa ou toca avatares
       const a=anel(onda.x,.093,onda.z,f,f,r.eco?16:36);a.push(a[0]);
       const alpha=Math.round(175*(1-t)).toString(16).padStart(2,'0');
       r.linha(a,'#b8f4ec'+alpha,.032)
     }
   }
 }
 return {
   banco,sentar,alternarCorrida,campo,pulso,avancar,step,vista,pessoa,cena,
   suspender(){glide=null;sprint=false},
   get sentado(){return !!seat},get correndo(){return sprint},
   get perto(){return alvo()!==-1},get ativos(){return mark.size},get salto(){return !!glide},get efeito(){return !!onda&&clock-onda.t<.53}
 };
}
