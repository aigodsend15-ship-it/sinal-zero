// Estufa Celeste • quatro planos de profundidade: cidade, vidro, vegetação,
// copa. Geometria e texturas criadas sob demanda; sem pacotes ou rede.
import {semente,tela} from './prisma.js';
import {clamp,suave} from './percurso.js';
const {cos,sin,PI,min,max,hypot,abs}=Math,TAU=2*PI;
const mel='#ffc078',flor='#ffa8c6',frio='#69fbe2';
const porta=[-14.92,1.64,-111.62],saida=[0,1.64,10.71];
const radial=(a,d,y)=>[sin(a)*d,y,cos(a)*d];
const anel=(d,y,n=40)=>Array.from({length:n+1},(_,i)=>radial(TAU*i/n,d,y));
const em=(t,d,f)=>suave(clamp((t-d)/(f-d),0,1));
let jardim,entrada,volta;
function cartao(texto){
 const m=tela(224,314),c=m.getContext('2d'),r=semente(127);
 const grad=c.createLinearGradient(0,0,0,314);
 grad.addColorStop(0,'#062536');grad.addColorStop(.5,'#43254e');grad.addColorStop(1,'#0c2536');
 c.fillStyle=grad;c.fillRect(0,0,224,314);
 c.strokeStyle='#dccba9';c.lineWidth=4;c.strokeRect(3,3,218,308);
 c.strokeStyle='#67ffdc';c.lineWidth=6;c.beginPath();
 c.moveTo(14,310);c.lineTo(14,129);c.arc(112,129,98,PI,TAU);
 c.lineTo(210,310);c.stroke();
 c.strokeStyle='#8d7c8c';c.lineWidth=2;
 for(let i=0;i<6;i++)c.strokeRect(31+9*i,130+10*i,162-18*i,173-10*i);
 c.beginPath();c.arc(112,192,46,0,TAU);c.fillStyle='#fff2cd';c.fill();
 c.fillStyle='#213448';c.beginPath();c.arc(105,184,43,0,TAU);c.fill();
 for(let i=0;i<220;i++){
   c.fillStyle=i%3?'#f597c2':'#fff0de';
   c.beginPath();c.ellipse(52+120*r(),145+124*r(),1.4+r()*3,.5+r()*1.5,r()*PI,0,TAU);c.fill()
 }
 c.fillStyle='#051627';c.fillRect(0,68,224,46);
 c.fillStyle='#fff2c5';c.font='bold 34px sans-serif';c.textAlign='center';c.fillText(texto,112,103,196);
 return m
}
export function portal(r){
 const [x,,z]=porta;
 entrada??=cartao('ESTUFA');
 r.fachada(x,z+1.11,x,z-1.11,.025,3.23,entrada);
 r.luz(x+.05,1.67,z,4.5,flor,.44);
 for(const s of [-1,1]){
   const a=z+s*1.15;
   r.linha([[x,.05,a],[x,3.25,a]],frio,.055);
   r.luz(x,.11,a,1.6,frio,.76);
 }
 for(let k=0;k<6;k++){
   const xx=x+k*.29;
   r.solo(xx,z-.91,xx+.075,z+.91,.053,k%2?'#f6d0c0b5':'#71efd888');
 }
}
export function tocarEstufa(r,p,x,y){
 if(!p.estacao||!r.F||!['rua','estufa'].includes(p.modo))return '';
 const dentro=p.modo==='estufa';
 const perto=(v,l,h)=>{
   const q=r.ponto(...v);
   return q&&abs(x-q[0])<l*q[2]&&abs(y-q[1])<h*q[2]
 };
 // Do outro lado do espelho d'água, a árvore pode ocultar a saída.
 const planta=dentro&&(perto([0,3.95,0],2.7,1.75)||perto([0,1.48,0],1.57,1.37));
 if(planta&&p.z<=0)return 'arvore';
 if(perto(dentro?saida:porta,1.15,1.62))return 'porta';
 if(planta)return 'arvore';
 return ''
}
function folha(c,x,y,w,h,a,cor){
 c.fillStyle=cor;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill()
}
// O mesmo conjunto de galhos suporta folhas translúcidas e flores abertas.
function buque(sementeInicial,rosa){
 const m=tela(216,144),c=m.getContext('2d'),u=semente(sementeInicial);
 const pal=rosa?['#5c264f','#ae4574','#ee77a1','#ffa9b8','#ffdde1','#fff0d5']:['#073139','#0c5054','#187777','#34ad9e','#75dac0','#c7ffdc'];
 for(let i=0;i<31;i++){
   const a=u()*TAU,k=Math.sqrt(u()),x=107+81*k*cos(a),y=69+47*k*sin(a);
   c.strokeStyle='#624153';c.lineWidth=1.5;c.beginPath();c.moveTo(108,106);c.quadraticCurveTo(100,83,x,y);c.stroke();
   for(let j=0;j<38;j++){
     const h=u()*TAU,q=Math.sqrt(u()),X=x+21*q*cos(h),Y=y+14*q*sin(h);
     const shade=clamp(Math.floor(4.65-(Y-y)*.143-u()*1.95+(62-y)*.021),0,5);
     const f=pal[shade],r=u()*4+2;
     if(rosa&&j%5===0){
       for(let g=0;g<5;g++){
         const v=h+g*TAU/5;folha(c,X+cos(v)*r*.62,Y+sin(v)*r*.62,r*.73,r*.43,v,f)
       }
       folha(c,X,Y,1.43,1.43,0,'#ffe5a2')
     }else folha(c,X,Y,r,r*(rosa?.65:.38),h*.75,f);
   }
 }
 return m
}
function plantas(seed){
 const m=tela(214,230),c=m.getContext('2d'),g=semente(seed);
 for(let i=0;i<46;i++){
   const x=108+(g()-.5)*130,y=225-22*g(),dx=(g()-.5)*70,dy=-20-g()*176;
   const tons=['#0a3345','#0d5254','#226967','#2e8b73','#4caa86','#7dc89b'];
   c.strokeStyle=tons[i%5];c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);
   c.quadraticCurveTo(x+dx*.52,y+dy*1.4,x+dx,y+dy);c.stroke();
   for(let j=0;j<12;j++){
     const f=j/12+.12,X=x+dx*f,Y=y+dy*f*(2.8-1.8*f);
     for(const s of [-1,1])folha(c,X+s*(1-f)*9,Y,1.8+(1-f)*15,1.8+2.4*g(),s*-.71+dx*.005,tons[(i+1+j%2)%6]);
   }
   if(i%4===1)folha(c,x+dx,y+dy,3.7,6,dx*.019,i%3?'#ffbba8':'#bbffb3');
 }
 return m
}
function germinar(){
 const selva=[],galhos=[],copas=[],s=semente(727);
 for(let j=0;j<5;j++)selva.push(plantas(283+j));
 const folhas=[],flores=[];
 for(let j=0;j<4;j++){folhas.push(buque(131+j,false));flores.push(buque(131+j,true))}
 const galho=(v,e)=>galhos.push({v,e});
 for(let i=0;i<11;i++){
   const a=i*2.394,raiz=radial(a,1.62,.236);
   galho([raiz,radial(a+.19,1.25,.29),radial(a+.26,.9,.48),radial(a+.37,.55,.82),radial(a+.54,.37,1.26),radial(a+.87,.26,1.73),radial(a+1.12,.24,2.04),radial(a+1.4,.14,2.21)],.15);
 }
 for(let i=0;i<18;i++){
   const a=i*2.399,h=i/18,base=1.78+h*1.4,top=3.06+h*2.8+.16*s(),w=2.53-h*h*1.89;
   const v=radial(a+.22,w*.7,top-.41);
   galho([radial(a,.11,base),radial(a+.48,.81*w*.5,base+.77),v,radial(a,w,top)],.12-.058*h);
   for(let j=0;j<3;j++){
     const beta=a+.34*(j-1),z=w+(.5-s())*.68,y=top+(j===1?.09:-.2)+.31*s(),q=radial(beta,z,y);
     if(j!==1)galho([v,q],.044);
     copas.push({x:q[0],y,z:q[2],id:i*3+j,w:1.1+s()*.94})
   }
 }
 return {folhas,flores,selva,galhos,copas};
}
function estrutura(r,p,a,g,t,u){
 const {linha,parede,luz,leque,face,eco}=r;
 const partes=18,inc=TAU/partes;
 const color=u>.5?flor:frio;
 for(let i=0;i<partes;i++){
   const ang=(i-.5)*inc,d=ang+inc,rad=ang+inc*.5;
   const v=radial(ang,11,0),w=radial(d,11,0);
   const a0=radial(ang,11,5.3),a1=radial(d,11,5.3);
   const b0=radial(ang,8.53,8.58),b1=radial(d,8.53,8.58);
   const c0=radial(ang,5.1,10.42),c1=radial(d,5.1,10.42);
   const e0=radial(ang,1.58,11.13),e1=radial(d,1.58,11.13);
   const led=i%3?'#689393':'#ffd9ad';
   face([v,w,a1,a0],i%2?'#319b9950':'#3d819b47');
   face([a0,a1,b1,b0],'#1a5f7554');
   face([b0,b1,c1,c0],'#344f7547');
   face([c0,c1,e1,e0],'#1d555b47');
   linha([v,a0,b0,c0,e0],'#0c2235',.167);
   linha([v,a0,b0,c0,e0],led,.035);
   linha([a0,a1],'#0f2735',.15);
   linha([a0,a1],mel,.034);linha([b0,b1],led,.054);
   linha([c0,c1],'#94e0db',.052);linha([e0,e1],mel,.12);
   linha([a0,b1],'#799bae90',.025);
   linha([radial(ang,11,1.21),radial(d,11,1.21)],'#091528',.14);
   linha([radial(ang,11,3.86),radial(d,11,3.86)],'#56828c',.068);
   parede(v[0],v[2],w[0],w[2],0,.76,'#0e2c37');
   if(!i)continue;
   for(let j=0;j<3;j++){
     const b=rad+(j-1)*.114;
     leque(...radial(b,10.28,1.13+.14*sin(i*9+j)),g.selva[(i+j)%5],1.94,2.14+.36*cos(i+j),1,.11*sin(i*12+j));
   }
   if(i%3===1){
     // Luminária de vidro suspensa. O cabo e o vidro têm profundidade.
     const y=6.17+.73*cos(i*2.91),x=6.9*sin(rad),z=6.9*cos(rad);
     linha([[x,9.4,z],[x,y+.23,z]],'#192c34',.027);
     const corpo=[[x,y+.34,z],[x,y-.35,z]];
     linha(corpo,'#d78b59',.14);linha(corpo,'#fff3bf',.086);
     luz(x,y,z,2.47,mel,.67);
     for(const k of [-1,1]){
       const an=anel(.13,y+k*.27,8).map(a=>[a[0]+x,a[1],a[2]+z]);
       linha(an,'#e7cab9',.033);
     }
   }
   const pt=radial(rad,10.47,4.35);
   linha([radial(rad,10.47,5.14),pt],'#0f121c',.037);
   leque(...radial(rad,10.47,4.26),g.selva[i%5],1.2,1.42,.89,PI);
   luz(...radial(rad,9.93,1.31),2.38,i%3?color:mel,.4);
   luz(...radial(rad,10.33,3.65),1.3,mel,.61);
 }
 volta??=cartao('SAÍDA');
 r.fachada(1.18,saida[2],-1.18,saida[2],.05,3.28,volta);
 luz(...saida,3.64,mel,.5);
}
function pavimento(r,u,t){
 const {face,linha,solo,eco}=r;
 solo(-13,-13,13,13,0,'#0b202a');
 for(let i=0;i<36;i++){
   const a=i*TAU/36,b=(i+1)*TAU/36;
   face([radial(a,2,.01),radial(a,10.91,.01),radial(b,10.91,.01),radial(b,2,.01)],i%2?'#132e38':'#14313c');
   linha([radial(a,2.13,.02),radial(a,10.79,.02)],i%3?'#0b1b29':'#99816a',i%3?.023:.036);
   if(i%3===0){
     face([radial(a,6.65,.03),radial(a-.045,7.23,.03),radial(a,8.18,.03),radial(a+.045,7.23,.03)],'#928766aa');
     face([radial(a,6.84,.04),radial(a-.03,7.23,.04),radial(a,7.85,.04),radial(a+.03,7.23,.04)],'#122f3c');
   }
 }
 for(const j of [2.14,2.31,4.71,4.85,7.16,9.43,9.68])linha(anel(j,.05,54),j%1>.5?'#887c60':'#45606b',.028);
 const cor=u>.53?flor:frio;
 // Lâmina de água, borda com espessura e iluminação rasante nas juntas.
 for(let i=0;i<32;i++){
   const a=TAU*i/32,b=TAU*(i+1)/32;
   face([radial(a,2.15,.03),radial(a,2.15,.26),radial(b,2.15,.26),radial(b,2.15,.03)],i%2?'#765557':'#593742');
   if(i%4===0){
     const k=radial(a,2.29,.07);
     r.luz(...k,2.54,cor,.20,.56);
   }
 }
 face(anel(2.15,.26),u>.53?'#47284e':'#013d4b');
 for(let j=0;j<4;j++){
   const d=.7+1.36*((j*.25+t*.31)%1);
   linha(anel(d,.269,30),u>.5?'#ffd1b884':'#81f0dc7e',.017);
 }
 linha(anel(2.14,.28,42),cor,.05);
 linha(anel(2.04,.28,42),'#ffcd90',.027);
 face(anel(1.05,.36), '#173c37', '#9d9f67',1.4);
 if(!eco)for(let i=0;i<94;i++){
   const a=i*2.381+t*.016,d=1.79+.19*sin(i*7.1);
   linha([radial(a,d,.287),radial(a+.05,.01+d,.287)],i%3?cor+'80':'#ffd599aa',.022);
 }
}
function copa(r,p,g,u,t){
 const {linha,luz,leque,eco}=r;
 // Os cachos de folhas são sprites independentes presos a galhos no espaço.
 for(const {v,e} of g.galhos){
   linha(v,'#382436',e*1.45);linha(v,'#81504c',e*.88);linha(v,'#e6a975',e*.145);
 }
 luz(0,2.99,0,8.5,'#76eedf',.5*(1-u));
 luz(0,2.99,0,9,flor,u*.58);

 for(const k of g.copas)k.d=(k.x-p.x)**2+(k.z-p.z)**2+(k.y-1.64)**2;
 g.copas.sort((a,b)=>b.d-a.d);
 for(const {x,y,z,id,w} of g.copas){
   const e=em(u,.002+(y-2.5)*.116,.5+(y-2.5)*.128);
   const k=w*(1+.017*sin(1.8*t+id*81)),s=.084*sin(1.52*t+id*12);
   if(e<.99)leque(x,y,z,g.folhas[id%4],k,k*.66,1,s);
   if(e>.01)leque(x,y,z,g.flores[id%4],k,k*.66,e,s);
   if(id%3===0){
     const h=.52+.72*(.5+.5*sin(id)),co=e>.45?flor:frio;
     linha([[x,y-.21,z],[x,y-h,z]],'#e8d9a2c6',.013);
     luz(x,y-h,z,.53,co,.88);linha([[x,y-h-.015,z],[x,y-h+.035,z]],'#fff7cd',.044);
   }
 }
 const q=radial(Math.atan2(p.x,p.z),.53,1.55);
 luz(...q,2.65,mel,.54+.15*sin(3.2*t));
 for(let i=0;i<3;i++){
   const x=sin(t*.65+i*2.1)*.92,z=cos(t*.65+i*2.1)*.92;
   luz(x,.97+i*.24,z,1.21,mel,.51);
 }
 const pulso=p.flor?max(0,p.t-p.pulso):20;
 const ativo=p.flor&&!p.reduzido?(1-em(pulso,2.4,4.7)):0;
 const n=eco?46:114,c=r.ctx,cor=u>.53?'#ffc1d2':'#a4ffcd';
 for(let j=0;j<n;j++){
   const a=j*13.628+(p.reduzido?p.pulso*.59:t*(.2+.06*sin(j))),dist=1.3+2.47*(.5+sin(j*4.1)*.5)+ativo*(7.6*(1-(1-clamp(pulso*.43,0,1))**2));
   const l=(j*.763-t*.107)%1,h=.13+5.44*(l<0?l+1:l);
   const x=sin(a)*dist,z=cos(a)*dist,b=r.ponto(x,h,z);
   if(!b||b[0]<-10||b[0]>r.W+10||b[1]<-10||b[1]>r.H+10)continue;
   const k=clamp(.051*b[2],.92,19);
   if(j%7===0&&!eco)luz(x,h,z,.36,mel,.69);
   folha(c,b[0],b[1],k,k*.47,j+t*1.25,cor)
 }
}
export function desenharEstufa(r,p,a,t){
 jardim??=germinar();
 const u=p.flor?(p.reduzido?1:em(p.t-p.flor,0,2.12)):0;
 // A cidade visível pelos vidros serve de referência ao caminhar em volta da árvore.
 for(let i=0;i<19;i++){
   const rot=i*TAU/19+.16,pt=radial(rot,33+i%5*1.85,1+i%4*2.65);
   r.leque(...pt,a.torres[i%5],12,14+(i*7%5)*4,.64);
 }
 pavimento(r,u,t);estrutura(r,p,a,jardim,t,u);copa(r,p,jardim,u,t);
 if(p.revelado){
   // Os peixes do Mercado encontram o jardim, sem bloquear a passagem.
   for(let j=0;j<8;j++){
     const ang=j*2.398+t*(.23+.06*sin(j)),d=3.8+.77*sin(1.7*j),x=sin(ang)*d,z=cos(ang)*d;
     if(x*p.x+z*p.z<0||hypot(x-p.x,z-p.z)<1.26)continue;
     const y=2.05+.63*cos(j+t*.61);
     r.leque(x,y,z,a.peixe[j%4],.72,.33,.89,.1*sin(t+j));
     r.luz(x,y,z,1.22,mel,.27);
   }
 }

}
