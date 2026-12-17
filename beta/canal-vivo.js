// Ponte do Pulso · 65 m. Todos os planos usam a mesma perspectiva das duas praças.
// A água e as fundações são resolvidas antes da superfície opaca da passarela.
import {tau,random,layer} from './projecao.js?v=80ea9de2e00274';
import {avatar} from './avatar.js?v=80ea9de2e00274';
const {sin,cos,abs,hypot,max,atan2}=Math;
const mel='#ffbb71',menta='#88ffed',neve='#fff3d1',flor='#ff7598',violeta='#bf9efe';
const aco='#493d60',sombra='#10162c',azul='#172742';
const lados=[-1,1],cor=s=>s<0?mel:menta;
const perto=(r,x,z,d)=>abs(r.X-x)<d&&abs(r.Z-z)<d;
// Um campo de pontos no mundo, não ruído no espaço da tela: não cintila ao girar.
const pedras=[],riscos=[];
{
 const rnd=random(817);
 for(let i=0;i<276;i++){
   const s=i%2?1:-1,x=s*(.35+rnd()*2.97),z=15.5+rnd()*64;
   pedras.push([x,z,.056+rnd()*.46,.012+rnd()*.037,cor(s)+(i%7?'29':'6e')]);
   const a=(rnd()-.5)*60,b=20+rnd()*55;
   riscos.push([a,b,.26+rnd()*1.91,(i%3?'#b7dce1':'#ffe1af')+(i%5?'46':'83')]);
 }
}
// O canal usa metros também abaixo do espelho. Para um ponto H acima da
// superfície, o raio refletido intercepta o plano em (Y-mar)/(Y-mar+H).
// Empregamos esse fator nas silhuetas: a base não desliza quando se caminha.
const mar=-12.5,azimute=.38;
function reflexos(r,p,t,eco){
 const {Y,X,Z,ctx:b,horizon,h}=r;
 if(horizon>=h||Z>=110||Z<0&&abs(X)<11)return;
 const visibilidade=Math.min(1,(110-Z)*.125,Math.max(Z*.18,(abs(X)-11)*.3));
 if(visibilidade<=0)return;
 const alpha=b.globalAlpha;
 b.globalAlpha=alpha*visibilidade;
 const altura=Y-mar;
 function faixa(x,z,l,andares){
   const d=hypot(X-x,Z-z);
   if(d<1||!r.visivel(x,mar-4,z,l+10))return;
   const u=(Z-z)/d,v=(x-X)/d,fase=(x+z)*1.16+t*1.32;
   const q=(H,d)=>{
     const k=altura/(altura+H);
     return [X+k*(x-X+u*d),mar,Z+k*(z-Z+v*d)]
   };
   const curva=(i,H)=>Math.min(1,H*.23)*(.56*sin(fase+i*2.42)+.29*sin(i*5.8-fase*.66));
   let L=q(0,-l),R=q(0,l),i=0;
   for(const [H,larg,cor] of andares){
     const a=q(H,-larg+curva(i++,H)),c=q(H,larg+curva(i++,H));
     r.piso([L,R,c,a],cor);L=a;R=c
   }
 }
 // O sinal refletido troca de cor junto com o estúdio. As faixas escuras
 // no pé dos edifícios são oclusão de contato, não iluminação extra.
 faixa(-19.5,56.5,4.55,[
   [1,4.72,'#142939bc'],[4.9,4.1,'#172e46a1'],[6.1,2.54,'#203c4fb0'],
   [9.1,2.31,'#233a4f99'],[10,2.5,'#172a4990'],[11.3,1.75,'#29466691'],
   [12.9,2.7,'#d7dad246'],[15.4,2.08,'#172a496e'],[17.4,5.5,'#1929487f'],
   [17.75,5.7,p.luzes&2?'#7cf5cda7':'#fe91a2a7'],
   [18.1,5.3,'#ffbd8f93'],[18.52,5.9,'#db925a49'],[19.18,5.1,'#ffaa7972'],[20.4,4,'#25284b63']
 ]);
 for(const [x,z] of [[-30,29],[22,39],[28,70]]){
   faixa(x,z,5.52,[
     [1.35,5.17,'#172e4a8d'],[3.38,5.61,'#314a5f8b'],[4.67,5.2,'#a1c4d15b'],
     [5.36,5.43,'#1e355188'],[6.91,5.68,'#8aaeb654'],[7.12,5.27,'#dfd4b154'],
     [8.3,5.57,'#19344d7f'],[10,5.58,'#9cc8d240'],[12.3,5.22,'#203e5552'],
     [13.02,5.24,'#ffae6841'],[15.48,5.1,'#30607760'],[20.6,5.4,'#3656754d']
   ])
 }
 for(const s of lados)for(const z of [29.5,65.5]){
   faixa(s*3.53,z,1.14,[[.9,1.21,'#152538b8'],[6,.71,'#1126458c'],[6.55,.67,'#ffc07a67'],[13.5,.8,'#122c4b68']])
 }
 // A mancha solar é definida pelo mesmo vetor do céu, nunca pela tela.
 // Lâminas estreitas, mais concentradas onde o reflexo seria perfeito.
 const sx=sin(azimute),sz=cos(azimute),dist=altura*650/177;
 if(r.visivel(X+sx*dist,mar,Z+sz*dist,20)){
   const rnd=random(2312);
   for(let i=0;i<(eco?72:130);i++){
     const a=rnd()*6.28,q=rnd(),luz=.67+.61*rnd();
     const d=dist*(.61+q*.8),j=(rnd()+rnd()-1)*(.12+.16*abs(.5-q))*d;
     const c=sin(a+t*1.71),u=j+c*.42;
     const pt=r.ponto(X+sx*d+sz*u,mar,Z+sz*d-sx*u);
     if(!pt)continue;
     const [x,y,k]=pt,l=k*(1+.65*c)*luz;
     b.fillStyle=i%4?'#fff3c58d':'#fff7def0';
     b.fillRect(x-l,y,l*2,max(.5,k*.086));
   }
 }
 laminas(r,p,t);
 b.globalAlpha=alpha;
}
// Capilares sobre o mar. Uma única telha panorâmica translúcida (384 KiB),
// deslocada pela posição lateral da câmera; o padrão fecha a volta inteira.
let mare;
function laminas(r,p,t){
 const {w,f,horizon,ctx:b}=r;
 if(!mare){
   const m=layer(512,192),rnd=random(3499);
   for(let i=0;i<2800;i++){
     const a=rnd(),x=rnd()*512,y=(.07+a*a)*192,l=(1+rnd()*16)*(.32+a*1.8);
     const v=.23+rnd()*(.23+a)*1.11;
     m.globalAlpha=Math.min(1,(1-a)*7);
     m.fillStyle=i%4===0?'#d5fbff3e':i%3===0?'#80d4d735':'#05293b2c';
     for(let x0=x-l;x0<512;x0+=512){
       m.beginPath();m.moveTo(x0,y);m.lineTo(x0+l*.58,y-v);m.lineTo(x0+l,y);
       m.lineTo(x0+l*.44,y+v*.62);m.fill()
     }
   }
   mare=m.canvas
 }
 const lat=r.X*cos(p.yaw)-r.Z*sin(p.yaw);
 const W=f*tau/4,alto=W*.89;
 const a=(p.yaw+Math.atan(lat/65))/tau*4;
 const off=w*.5-W*(a+.33+t*.005);
 for(let x=(off%W+W)%W-W;x<w;x+=W)b.drawImage(mare,x,horizon,W+.45,alto);
}
function canal(r,p,t,eco){
 const y=mar;
 const agua=(x,z,a,b,c)=>r.piso([[x,y,z],[x,y,b],[a,y,b],[a,y,z]],c);
 const g=r.ctx.createLinearGradient(0,r.horizon,0,r.horizon+.9*r.f);
 g.addColorStop(0,'#c2d7dc00');g.addColorStop(.25,'#77a2b6db');
 g.addColorStop(.64,'#3b7187');g.addColorStop(1,'#28495d');
 agua(-620,-620,620,620,g);
 reflexos(r,p,t,eco);
 // Rejeite traços submersos pela própria cobertura antes da projeção.
 // A fração no plano zero é constante para todos os pontos do canal.
 const k=r.Y/(r.Y-y);
 const longe=(r.Z<1||r.Z>96)&&abs(r.X)<11;
 for(let i=0;!longe&&i<(eco?12:44);i++){
   const [x,z,d,c]=riscos[i];
   const u0=abs(r.X+(x-r.X)*k),v0=r.Z+(z-r.Z)*k;
   if(u0<3.05||(v0<15.5&&u0<18)||(v0>79.5&&u0<22)||!r.visivel(x,y,z,1.2))continue;
   const u=x+.21*sin(z+t*.96);
   agua(u,z,u+d,z+.13,c)
 }
 radio(r,p,t,eco);
 terrazas(r,eco);
 // As laterais das duas coberturas revelam o desnível na aproximação.
 for(const [z,w] of [[15.51,18.6],[79.52,22.5]]){
   if((z<20?r.Z<z:r.Z>z)||!r.visivel(0,-3,z,w))continue;
   // O próprio piso mascara inteiramente a base do cais na praça oposta.
   if(longe)continue;
   r.grupo(0,-3.1,z,()=>{
   r.parede(-w,z,w,z,y,-.02,azul);
   for(const h of [-1.47,-5.8]){
     r.parede(-w,z,w,z,h-.28,h,aco);
     r.parede(-w,z,w,z,h,h+.055,h===-1.47?menta:mel)
   }
   for(let i=-4;i<=4;i++){
     const x=i*w*.21;
     r.parede(x-w*.087,z,x+w*.087,z,-4.87,-2.28,i%3?'#b47165':'#3b5178');
     if(!eco){
       r.parede(x-.095,z,x+.095,z,-4.97,-2.14,sombra);
       r.parede(x-w*.087,z,x+w*.087,z,-4.82,-3.84,'#29305394');
       r.parede(x-w*.087,z,x+w*.087,z,-2.56,-2.48,neve);
     }
     r.parede(x-.49,z,x+.49,z,-12.5,-5.94,'#10192f');
     r.parede(x-.49,z,x-.37,z,-9,-5.99,'#4e7191');
     r.parede(x-.5,z,x+.5,z,-7.62,-7.45,mel)
   }
   r.parede(-w,z,w,z,-11.26,-10.88,'#694862');
   r.parede(-w,z,w,z,-11.37,-11.24,'#faa373');
   })
 }
 // Duas balsas elétricas; o rastro acompanha a proa no mesmo plano da água.
 for(const s of lados){
   const z=s>0?52:26,x=s*((t*3.7+(s>0?82:50))%152-76);
   if(longe||!r.visivel(x,y+1,z,7))continue;
   const c=cor(s),a=x-4*s,h=y+.16+.065*sin(t*1.86);
   // A sombra e a faixa quente acompanham o casco, não o relógio da câmera.
   const k=(r.Y-y)/(r.Y-y+1.7),u=r.X+(x-.63*s-r.X)*k,v=r.Z+(z-r.Z)*k;
   r.piso([[x-3.7,y,z],[x+3.7,y,z],[u+2,y,v],[u-2,y,v]],'#12283eb0');
   agua(u-2.16,v-.69,u+2.16,v+.73,'#edaa8157');
   agua(x-3.94,z-1.54,x+3.94,z+1.54,'#1529489e');
   for(const j of lados){
     const v=z+j*1.31;
     r.piso([[x+s*4.2,y,v],[a,y,v+j*.11],[x+s*2,y,v+j*(.32+.12*sin(t*2.1))]],'#ddfff2a6')
   }
   for(const j of lados)r.face([[a,h,z+j],[a-8*s,h,z+2.44*j],[a-2*s,h,z+.73*j]],'#ffe3bf69');
   r.caixa(x,h,z,7.6,.72,2.7,'#a38e9d',sombra,aco);
   r.caixa(x-.63*s,h+.72,z,4.3,1.12,2.32,c,'#fda878','#974e6a');
   r.caixa(x-.63*s,h+1.84,z,4.63,.14,2.54,neve);
   if(!eco)for(let i=-1;i<=1;i++)r.caixa(x-.63*s+i,h+.74,z,.094,1.07,2.36,azul);
   r.luz(x+3.6*s,h+.82,z,3,c,.8)
 }
 // Pilares, perfil estrutural e contraventamento sob o tabuleiro.
 for(const s of lados){
   const x=s*3.53;
   if((r.X-x)*s>0){
     r.parede(x,15.45,x,79.6,-.91,0,sombra);
     r.parede(x,15.45,x,79.6,-.81,-.69,cor(s));
   }
   if(!longe)for(const z of [29.5,65.5]){
     r.caixa(x,-13,z,1.32,13,1.58,azul,aco,azul);
     r.linha([[x,-6.4,z-1.12],[x,-5.6,z-1.12]],mel,.46)
   }
 }
 r.flush()
}
function pavimento(r,t,eco){
 const z0=15.28,z1=79.86;
 const g=r.ctx.createLinearGradient(0,r.horizon,0,r.horizon+r.f*.71);
 for(const [v,c] of [[0,'#9ea7b5'],[.18,'#52617a'],[.49,'#35475e'],[1,'#202f49']])g.addColorStop(v,c);
 r.tapete(-3.56,z0,3.56,z1,g);
 for(const s of lados){
   const a=s*2.7,c=cor(s);
   r.tapete(3.56*s,z0,a,z1,'#060e25a7');
   r.tapete(a-.32,z0,a+.32,z1,c+'24');
   r.tapete(a-.135,z0,a+.135,z1,'#0d142c');
   r.tapete(a-.048,z0,a+.048,z1,c);
   r.tapete(a*.48,z0,a*.48+.027,z1,'#13172e');
   r.tapete(3.34*s,z0,3.38*s,z1,c+'a7');
 }
 for(let k=0;k<32;k++){
   const z=15.5+k*2;
   if(!r.visivel(0,0,z,4))continue;
   r.tapete(-3.55,z,3.55,z+.032,'#0d1028be');
   if(abs(r.Z-z)>23)continue;
   for(const s of lados){
     const x=s*2.7;
     r.tapete(x-.07,z,x+.07,z+.16,sombra);
     if(!eco)r.tapete(x*.91,z+.13,x*.91+.067,z+.18,neve)
   }
 }
 for(let i=0;i<(eco?58:pedras.length);i++){
   const [x,z,w,h,c]=pedras[i];
   if(abs(r.Z-z)<18&&r.visivel(x,0,z,.6))r.tapete(x-w*.5,z,x+w*.5,z+h,c)
 }
 // Setas embutidas nas faixas, quentes para Âmbar e frias para o Mirante.
 for(let i=0;i<8;i++)for(const s of lados){
   const x=s*1.79,z=19.5+8*i;
   if(!r.visivel(x,0,z,.68)||abs(r.Z-z)>30)continue;
   const c=cor(s),f=s<0?1:-1;
   r.piso([[x-.32,0,z],[x,0,z+.36*f],[x+.32,0,z],[x+.32,0,z-.12*f],[x,0,z+.24*f],[x-.32,0,z-.12*f]],c+'b0');
   if(!eco)r.luz(x,.04,z,2.6,c,.17+.13*cos(t*2.18-i*f*1.5),.39);
 }
}
function gradil(r,eco){
 for(const s of lados){
   const x=s*3.55,c=cor(s);
   for(let i=0;i<16;i++){
     const z=15.5+4*i;
     if(i%4===0&&abs(r.Z-z-8)>(eco?24:39)){
       i+=3;
       if(!r.visivel(x,.6,z+8,8.5))continue;
       r.parede(x,z,x,z+16,0,.24,azul);
       r.parede(x,z,x,z+16,.24,1.1,'#74e5fa25');
       r.linha([[x,1.13,z],[x,1.13,z+16]],c,.072);
       for(const a of [0,4,8,12])r.linha([[x,0,z+a],[x,1.16,z+a]],sombra,.14);
       continue
     }
     if(!r.visivel(x,.6,z+2,2.5))continue;
     const perto=abs(r.Z-z)<(eco?12:23);
     r.parede(x,z,x,z+4,0,.24,azul);
     r.parede(x,z,x,z+4,.24,1.1,'#74e5fa25');
     r.linha([[x,1.13,z],[x,1.13,z+4]],c,.072);
     r.linha([[x,0,z],[x,1.16,z]],sombra,.14);
     if(!perto)continue;
     r.linha([[x,.22,z],[x,.22,z+4]],c,.038);
     r.linha([[x,.02,z+2],[x,1.11,z+2]],aco,.069);
     r.linha([[x,1.05,z],[x,1.05,z+4]],sombra,.09);
     r.luz(x,.25,z,2.1,c,.54,.47);
     if(!eco){
       r.face([[x,.32,z+.18],[x,.32,z+.81],[x,1,z+1.68],[x,1,z+1.27]],'#ffece126');
       r.linha([[x,.32,z+2.1],[x,.32,z+2.89]],neve,.041)
     }
   }
 }
}
// Pórticos ogivais de dois planos. Centro livre até 9,23 m no corredor aéreo.
function portico(r,z,t,eco){
 if(!r.visivel(0,6,z,9.5))return;
 const d=abs(z-r.Z),det=d<(eco?14:34);
 for(const s of lados){
   const c=cor(s),a=3.71*s,b=5.77*s,q=3.92*s;
   const pts=[[a,0],[b,6.61],[q,9.63],[0,11.38]];
   if(d>(eco?42:73)){
     const f=pts.map(([x,y])=>[x,y,z]);
     r.linha(f,aco,.56);
     r.linha(f,c,.1);
     r.luz(b,6.62,z,3.6,c,.56);
     for(const j of lados)r.linha([[b,6.2,z],[3.62*s,.29,z+10*j]],'#b69ab1',.057);
     continue
   }
   for(let j=0;j<3;j++){
     const [x,y]=pts[j],[u,v]=pts[j+1];
     const w=s*(j===0?.68:j===1?.52:.31);
     const dy=j===0?-.15:.43;
     const f=z+(r.Z<z?-.48:.48);
     r.face([[x,y,f],[u,v,f],[u+w,v+dy,f],[x+w,y+dy,f]],j===1?'#714562':aco);
     if(j===0)r.face([[u,v,f],[u+w,v+dy,f],[u+w,v+.46,f]],aco);
     r.face([[x,y,z-.48],[x,y,z+.48],[u,v,z+.48],[u,v,z-.48]],azul);
     r.linha([[x,y,f],[u,v,f]],c,.106);
     if(det){
       r.linha([[x,y,2*z-f],[u,v,2*z-f]],'#d8c8c4',.042);
       r.linha([[x+w*.78,y+dy*.78,f],[u+w*.78,v+dy*.78,f]],'#ffa871',.04)
     }
   }
   r.luz(b,6.62,z,4.4,c,.68);
   // Estais fora do guarda-corpo: a faixa de pedestres não corta os cabos.
   for(const j of lados){
     for(let k=0;k<(eco?2:4);k++){
       const v=z+j*(5+k*(eco?5:2.53));
       r.linha([[b,6.35-k*.39,z],[3.62*s,.29,v]],k%2?'#bea7b5':'#724f72',.056);
       if(det)r.luz(3.62*s,.34,v,1.1,c,.6)
     }
   }
   r.caixa(s*3.88,0,z,.68,1.61,1.38,'#928292','#352f4e',azul);
   if(det)for(const u of [-1,1]){
     r.linha([[s*3.62,1.13,z+u*.72],[s*4.13,1.13,z+u*.72]],c,.087)
   }
 }
 if(d<=(eco?42:73))for(const s of lados){
   r.caixa(5.92*s,6.42,z,.74,.49,1.04,'#a8838c',aco,azul);
   r.caixa(3.99*s,9.56,z,.62,.42,1.01,'#a8838c',aco,azul);
   r.luz(4.19*s,9.71,z,2.21,cor(s),.61)
 }
 r.caixa(0,11.19,z,.92,.68,1.04,neve,aco,azul);
 // Coração óptico, voltado para os dois sentidos da travessia.
 const f=z+(r.Z<z?-.6:.6),c=r.Z<z?mel:menta;
 r.face([[-2.59,9.7,f],[0,10.99,f],[2.59,9.7,f],[2.17,9.23,f],[-2.17,9.23,f]],sombra,c,1.18);
 if(d>3&&r.f*.45/d>5)r.placa(0,9.82,f,r.Z<z?'Â M B A R':'M I R A N T E',.45,neve);
 else if(d>3){const u=f+(r.Z<z?-.07:.07);r.linha([[-1.03,9.79,u],[1.03,9.79,u]],c,.08)}
 r.luz(0,10.62,f,3.3,c,.68+.08*sin(t*2.1));
}
// A antena de transmissão da Rádio Cora; os mirantes em anel têm posição real
// no canal. Quando a loja está acesa, o sinal muda para verde no coroamento.
function radio(r,p,t,eco){
 const x=-19.5,z=56.5;
 if(!r.visivel(x,4,z,12))return;
 const acesa=!!(p.luzes&2),c=acesa?menta:flor,perto=abs(r.Z-z)<(eco?18:35);
 const laterais=eco||!perto?8:12;
 const ponto=(a,y,d)=>[x+d*cos(a),y,z+d*sin(a)];
 const lado=atan2(r.Z-z,r.X-x);
 const faixas=[
   [-12.51,4.2,-8,3.9,azul],[-8,3.9,-6.8,2.5,aco],
   [-6.8,2.5,2.85,2.08,'#22203d'],[2.85,2.08,4.5,5.63,azul],
   [4.5,5.63,5.0,5.64,aco],[5.0,5.37,6.72,5.37,'#462948'],
   [6.72,5.81,7.21,5.81,azul],[7.21,5.81,7.46,3.5,'#b97773'],
   [7.46,3.5,8.35,1.42,azul]
 ];
 for(let j=0;j<laterais;j++){
   const a=tau*j/laterais,b=tau*(j+1)/laterais,m=(a+b)*.5;
   if(cos(m-lado)<-.06)continue;
   for(const [u,d,v,e,cor] of faixas){
     if((r.Z<1||r.Z>96)&&abs(r.X)<11&&u<-6.8)continue;
     const f=(y,h,D,E,color)=>r.face([ponto(a,y,D),ponto(b,y,D),ponto(b,h,E),ponto(a,h,E)],color);
     const cen=ponto(m,(u+v)*.5,(d+e)*.5);
     r.grupo(...cen,()=>{
       f(u,v,d,e,cor);
       if(j%3===0&&perto)f(u,v,d,e,'#dd937a25');
       if(u===-6.8){
         r.linha([ponto(a,u,d),ponto(a,v,e)],j%2?'#946079':'#8b7494',.09);
         if(perto)for(let i=-6;i<=2;i+=2)f(i,i+.19,d,e,'#6579a0')
       }
       if(u===4.5||u===6.72)f(u,u+.13,d,e,u===6.72?neve:c);
       if(u===5){
         f(5.19,6.55,d,e,j%2?'#ff9967':'#ffbc74');
         f(5.19,5.67,d,e,'#a55666');
         r.linha([ponto(a,u,d),ponto(a,v,e)],sombra,.17);
         if(perto){
           r.linha([ponto(m,u,d*.93),ponto(m,v,e*.93)],sombra,.085);
           r.linha([ponto(a,6.39,d),ponto(b,6.39,e)],neve,.071)
         }
       }
     });
   }
 }
 // Girassol cinético de transmissão, com um aro deslizante em torno do núcleo.
 r.linha([[x,7.42,z],[x,15.52,z]],azul,.38);
 r.linha([[x,9.21,z],[x,15.48,z]],c,.101);
 const n=perto?24:14;
 for(const h of [9.13,10.98]){
   const v=[],u=t*.34+(h>10?2:0);
   for(let i=0;i<=n;i++){
     const a=tau*i/n+u;
     v.push(ponto(a,h+sin(a-u)*1.09,3.86))
   }
   const pt=r.ponto(x,h,z);
   if(pt)r.face(v,null,h>10?c:menta,max(1,pt[2]*.097));
   const q=v[0];r.luz(...q,3.5,h>10?c:menta,.86)
 }
 const v=ponto(lado,2.14,2.74);
 r.grupo(...v,()=>{
   r.placa(...v,'C O R A',1.04,neve);
   r.placa(v[0],1.08,v[2],'97.3   •   FM',.47,c);
   r.luz(...v,7.6,c,.48,.65);
 });
 r.luz(x,15.49,z,4.13,c,.82);
 r.luz(x,10.24,z,8.52,c,.47+.09*cos(t*1.85));
}
// O beiral fica para fora do vidro, inclusive pela janela do trem. Cada
// fachada ordena seus próprios planos; longe, os detalhes viram faixas.
function terrazas(r,eco){
 for(const [x,z,h,c] of [[22,39,12,violeta],[28,70,18,mel],[-30,29,8,menta]]){
   if(!r.visivel(x,2,z,h+2))continue;
   const dx=r.X-x,dz=r.Z-z,dist=hypot(dx,dz);
   const det=dist<(eco?23:40),perto=dist<(eco?17:29),longe=dist>58;
   const sx=dx>0?1:-1,sz=dz>0?1:-1;
   if(det)r.piso([[x-4,-12.46,z+4],[x-8,-12.46,z-7],[x+1,-12.46,z-12],[x+4,-12.46,z+4]],'#2149686e');
   for(let j=0;j<2;j++){
     if(abs(j?dz:dx)<=4)continue;
     const ax=x+(j?-4:sx*4),az=z+(j?sz*4:-4);
     const sol=(j?sz:sx)>0,cor=sol?'#667987':'#384c66';
     r.grupo(ax+j*4,h*.4,az+(1-j)*4,()=>{
       const pt=(l,y,d=0)=>[ax+(j?l:sx*d),y,az+(j?sz*d:l)];
       const faixa=(y0,y1,l,f,col,d=0)=>{
         const a=pt(l,0,d),b=pt(f,0,d);
         r.parede(a[0],a[2],b[0],b[2],y0,y1,col)
       };
       faixa(-12.5,h,0,8,longe?'#61758d':cor);
       faixa(h-.18,h,0,8,longe?'#aecbd2':sol?'#fae7c8':'#9bb9c4');
       for(let k=h-3,i=0;k>=-10;k-=3,i++){
         if(!det&&k<-4)break;
         const v=(i*3+j+abs(x))%7;
         const janela=longe?(v===2?'#bca896':'#839daf'):v===2?'#dba87c':v===0?'#425871':sol?'#9fbbcc':'#688da5';
         const l=v===1?1.61:.54,u=v===4?6.31:7.52;
         if(det||!eco)faixa(k+.52,k+2.58,l-.15,u+.15,longe?'#50657b':'#192e45');
         faixa(k+.63,k+2.45,l,u,janela);
         faixa(k+.63,k+2.45,v%2?2.86:4.54,v%2?4.08:5.73,longe?'#6d8196':'#283e56');
         if(!det)continue;
         faixa(k+.65,k+1.18,l,u,'#0e284461');
         for(const m of [2.26,5.79])faixa(k+.65,k+2.47,m,m+.113,'#1e3247');
         const balc=(v+i)%3!==0;
         if(!balc){faixa(k+.51,k+.62,l-.16,u+.14,'#95afbf');continue}
         const d=v%2?.39:.68;
         const y=k+.53,t=y+.8;
         r.face([pt(.29,y),pt(.29,y,d),pt(7.71,y,d),pt(7.71,y)],r.Y>y?'#8196a6':'#19293d');
         faixa(y-.14,y,.29,7.71,sol?'#c9bbab':'#53687a',d);
         if(perto&&v%3===1){
           const m=i%2?1.29:6.62;
           faixa(y,y+.31,m-.49,m+.49,'#ad8066',d*.86);
           for(let l=-1;l<2;l++){
             r.face([pt(m,y+.27,d*.8),pt(m+l*.27+.15,y+.31,d*.8),pt(m+l*.49,y+.79-.14*abs(l),d*.54),pt(m+l*.23-.13,y+.42,d*.8)],l>0?'#82a56a':'#427769')
           }
         }
         faixa(y,t,.31,7.69,'#89c6e138',d);
         faixa(t,t+.069,.29,7.71,v===2?c:sol?'#e8d8bf':'#adc8d3',d);
       }
     });
   }
   if(r.Y>h)r.solo(x-4,z-4,x+4,z+4,h,'#90a5b1');
   r.caixa(x,h,z,5.62,1.1,4.15,'#a8b7bc',longe?'#6e8295':'#415369','#38465d');
   r.linha([[x,h+1,z],[x,h+3.5,z]],longe?'#6e8295':azul,.13);
   if(!longe)r.luz(x,h+3.5,z,1.57,flor,.39)
 }
}
// Duas pessoas locais em percursos de ida e volta. Dão espaço ao visitante;
// não usam apelidos, colisão, placar nem o canal de presença.
const figuras=[
 {lado:-1,skin:'prisma-iris',perfil:{corpo:'feminino',altura:'medio',cabelo:'crista'}},
 {lado:1,skin:'orbita-ouro',perfil:{corpo:'masculino',altura:'alto',cabelo:'undercut'}}
];
function passantes(r,p,t,eco){
 for(const q of figuras){
   const s=q.lado,a=t*.051+s*1.24-.72,z=47.5+25.8*sin(a);
   const x=s*(2.19+.25*cos(a)),d=hypot(r.X-x,r.Z-z);
   if(!r.visivel(x,1,z,1.29)||d>(eco?25:40)||d<.84||hypot(p.x-x,p.z-z)<.62)continue;
   if(abs(p.x-x)<.63&&abs(p.z-z)<4.76&&d<5.26)continue;
   const dx=x-r.X,dz=z-r.Z,u=p.x-r.X,v=p.z-r.Z,k=u*u+v*v,m=dx*u+dz*v;
   if(m>0&&m<k&&(dx*v-dz*u)**2<k*.32)continue;
   const yaw=atan2(-s*.25*sin(a),25.8*cos(a)),walk=p.reduzido?0:.86*abs(cos(a));
   r.tapete(x-.28,z-.18,x+.28,z+.16,'#0a0b2179');
   avatar(r,{...q,x,z,yaw,walk},t*.82,false,d>(eco?3.1:6.1));
 }
}
export function ponte(r,p,eco=r.eco){
 const t=p.reduzido?0:p.t;
 if(r.Z>87&&cos(p.yaw)>.68&&abs(r.X)<10)return;
 if(r.Z<7&&cos(p.yaw)<-.68&&abs(r.X)<10)return;
 canal(r,p,t,eco);
 pavimento(r,t,eco);
 gradil(r,eco);
 portico(r,29.5,t,eco);
 portico(r,65.5,t,eco);
 passantes(r,p,t,eco);
}
