// Retratos da Linha 07. Cada peça é pintada em escala de 100 px por metro
// e montada em uma pequena superfície por pessoa. Nada é baixado da rede.
import {tela} from './prisma.js';
import {clamp,suave} from './percurso.js';
const {sin,cos,hypot,min,max,abs,round,PI}=Math,TAU=2*PI;
const noite='#0b1325',mar='#75fff0',lua='#fff4c8',cobre='#ff9461',rosa='#ff7a98';
const intervalo=(t,a,b)=>suave(clamp((t-a)/(b-a),0,1));
function arte(c){
 const pincel=(cor,d,l)=>{
   const p=new Path2D(d);
   if(l){c.strokeStyle=cor;c.lineWidth=l;c.stroke(p)}
   else{c.fillStyle=cor;c.fill(p)}
 };
 const bol=(cor,x,y,r,h=r,a=0)=>{c.beginPath();c.ellipse(x,y,r,h,a,0,TAU);c.fillStyle=cor;c.fill()};
 const cor=(a,b,...cores)=>{
   const g=c.createLinearGradient(a,0,b,0);
   cores.forEach((k,i)=>g.addColorStop(i/(cores.length-1),k));
   return g
 };
 const brilho=(x,y,r,k)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,k+'d0');g.addColorStop(.34,k+'57');g.addColorStop(1,k+'00');
   bol(g,x,y,r)
 };
 return [pincel,bol,cor,brilho]
}
function recorte(w,h,x,y,pintar){
 const folha=tela(w,h),c=folha.getContext('2d');
 c.translate(x,y);c.lineJoin=c.lineCap='round';pintar(c,...arte(c));
 return (g,u=0,v=0,a=0)=>{
   if(!a){g.drawImage(folha,u-x,v-y);return}
   g.save();g.translate(u,v);g.rotate(a);g.drawImage(folha,-x,-y);g.restore()
 }
}
// Positivo para a direita. A nuca faz parte do pivô: o olhar pode acompanhar
// a subida da baleia sem deslocar o corpo ou a câmera.
function costura(id){
 const capa=id===0,moto=id===1,som=id===2,flor=id===3,papel=id===4;
 const cor=[cobre,mar,'#dcabff',rosa,'#95cafa','#ffdf8f'][id];
 const pele=['#c37754','#b97248','#914739','#ca815c','#b67a5f','#a96342'][id];
 const cabelo=papel?'#ddd3ce':flor?'#753042':'#171527';
 const cabeca=recorte(75,60,47,44,(c,p,b,g,luz)=>{
   if(moto){
     p(g(-15,16,'#77d7cb','#22405a',noite),'M-10 -1 Q-25 -28 1 -33 Q16 -33 19 -19 L17 -9 L11 -1 L3 -4Z');
     p(g(-5,20,mar,'#255370',lua),'M-3 -21 L19 -19 Q21 -8 4 -10 L-3 -17Z');
     p('#cfffff','M2 -19 L17 -17 M-12 -28 Q0 -36 10 -29',1.4);
     b(noite,-5,-16,6);b(mar,-5,-16,3);return
   }
   if(capa||flor){
     b(cabelo,-13,-17,11,12);
     for(let j=0;j<5;j++)b(cabelo,-14-j*4,-8+j*5,8-j,7,.67);
     p(cor,'M-17 -9 L-11 -5 M-30 4 L-26 8',2);
   }
   if(som)for(let k=0;k<13;k++)b(cabelo,-7+12*sin(k*2.4),-18+12*cos(k*2.4),7);
   p(pele,'M-6 -14 L11 -20 L12 -14 L15 -9 L12 -9 L10 -3 L5 -3 L6 5 L-5 5Z');
   p('#ffd39a','M11 -18 L11 -14 L14 -10 L12 -10 M10 -5 L8 -4',1.2);
   p('#351e31','M6 -13 L10 -14',1.7);b(lua,9,-13,.77);
   p(g(-14,14,cor,cabelo,cabelo),'M-7 0 C-28 -17 -7 -39 10 -27 L15 -20 L7 -21 L2 -14 L-1 -10 L-4 -4Z');
   b(pele,-2,-10,3,4);b(lua,-3,-6,1.1);
   if(som||capa){
     p(cor,'M-6 -9 Q-10 -29 4 -30',2);
     b(noite,-6,-12,6);b(cor,-6,-12,4.3);b('#53456a',-6,-12,2.6);b(lua,-6,-12,1.4)
   }
   if(flor){b(cabelo,-8,-28,9);b(rosa,1,-26,5);b(lua,1,-25,2)}
   if(papel){p('#77cdff','M-2 -14 L14 -14 L12 -10 L7 -10 L5 -14',1);p('#a7efff','M-11 -24 L-13 -13',1.5)}
   if(!flor&&!som&&!papel&&!capa){
     p(cor,'M-15 -15 Q-15 -36 9 -26 L14 -19 L22 -15 L5 -17Z');
     p(noite,'M-11 -15 L-9 -25',2)
   }
   b('#ffd8c77a',7,-10,1.5,.6)
 });
 const origami=(capa||papel)&&recorte(46,40,23,19,(c,p,b,g,luz)=>{
   luz(0,0,17,mar);
   p('#42eee3','M-3 7 L-16 -7 L1 0 L10 -8 L6 4Z');
   p(lua,'M-16 -7 L1 0 L6 4 L-4 2Z');
   p('#b2fff5','M6 4 L10 -8 L14 -3 L10 -5Z')
 });
 const corpo=recorte(146,180,73,0,(c,p,b,g,luz)=>{
   if(capa||papel){
     c.save();c.translate(-3,27);c.rotate(-.09);
     const verniz=c.createLinearGradient(0,-12,0,21);
     verniz.addColorStop(0,papel?'#89fff2':'#ffe782');verniz.addColorStop(.55,papel?'#1c8da7':'#fa5254');verniz.addColorStop(1,'#431738');
     p(verniz,'M-62 19 Q-48 -9 3 -12 Q50 -7 63 22 Q39 14 32 21 Q14 15 0 21 Q-19 17 -32 21 Q-45 15 -62 19Z');
     p(cor,'M-62 19 Q-48 -9 3 -12 Q50 -7 63 22 M3 -17 L3 -11',2);
     for(const i of [-2,-1,0,1,2]){
       const x=31*i;
       p('#ffe09d99','M3 -12 Q'+x+' 0 '+x+' 20',1.2);
       b(lua,x,20,1.4)
     }
     p(lua,'M-51 8 Q-35 -3 -12 -8 M23 -6 Q37 -1 42 3',1.5);
     p('#87e6fc','M-61 20 L-61 27 M61 22 L61 25',.9);
     c.restore();p(noite,'M0 46 L19 116 Q19 123 14 121',3);p('#e6c9a9','M1 46 L18 113',1.1)
   }
   if(som){
     p('#381837','M-9 79 Q-46 57 -56 82 Q-33 75 -16 98Z');
     p(rosa,'M-14 78 Q-37 70 -54 80',1.4)
   }
   if(moto||flor||som){
     const pack=moto?'#ff7441':flor?'#99435d':'#483171';
     p(g(-39,-12,pack,'#681935',noite),'M-38 85 L-13 81 L-9 133 L-40 130Z');
     p(cor,'M-38 84 L-15 81 M-39 116 L-16 117',2.8);
     p(noite,'M-33 85 L-36 128 M-20 85 L-19 130',2);
     if(moto){
       p(lua,'M-32 99 L-27 108 L-22 99',2.6);
       p('#5c7881','M-38 85 L-42 51',1.4);b(rosa,-42,51,2.5);luz(-42,51,9,rosa)
     }
     if(flor){
       for(let j=0;j<11;j++){
         const x=-25+16*sin(j*2.35),y=56+20*cos(j*1.73);
         p('#51b593','M-24 84 L'+x+' '+y,2);
         b('#18645c',x+2,y+8,4,12,.7);
         for(let k=0;k<5;k++)b([rosa,lua,'#d785ff'][j%3],x+sin(k*1.26)*4,y+cos(k*1.26)*4,3.5);
         b('#ffcd78',x,y,2.4)
       }
       luz(-24,61,29,rosa)
     }
   }
   const tono=capa?g(-27,21,'#7a2e40','#ec742a','#ffcf52'):papel?g(-25,24,'#0a152d','#145179','#51b3b9'):g(-18,22,cor,'#2c324a',noite,'#28445b');
   const bajo=capa||papel?162:flor?151:133;
   p(tono,'M-17 80 L-5 72 L12 76 L20 90 L16 112 L24 '+(bajo-6)+' Q4 '+(bajo+6)+' -33 '+bajo+' L-21 115Z');
   p('#10133077','M-17 84 L-5 108 L-11 116 L-14 '+(bajo-7)+' L-30 '+(bajo-4)+' L-22 116Z');
   p('#ffe0b775','M-1 102 L-4 109 L3 112 M-11 123 L-13 138 M-13 83 L-14 90',1.3);
   if(capa||papel){
     p('#ffd28373','M-30 154 L-16 139 L-19 153 L-10 129 L-10 154 L-28 159Z');
     p('#46152775','M8 123 L7 155 L-7 157Z');
     p(lua,'M-29 153 Q0 158 20 150 M-26 153 L-30 153',1.4);
     p('#be704f','M-23 110 L-30 155',1);
     for(let i=0;i<5;i++)b('#fcffe2b3',13+i,118+i*7,1.2)
   }
   p(cor,'M-18 81 L-22 114 L-33 '+bajo+' L11 '+(bajo-3),1.8);
   p(lua,'M8 78 L15 111 L18 '+(bajo-9),1.6);
   p('#061231','M-19 119 L18 115',5);
   p(cor,'M-5 88 L-2 103 L4 100 L2 85Z');
   p(noite,'M-13 79 L17 118',4);p('#739aa8','M-13 79 L17 118',.8);
   p(noite,'M-14 69 L10 72 L15 86 L-12 83 L-19 75Z');
   p(som?rosa:cor,'M-17 72 L-7 79 L10 77 L12 85 L-13 83Z');
   if(capa||papel){
     p('#412437','M-19 91 L-22 115 L-7 119 L17 108',14);
     p(tono,'M-19 91 L-22 111 L-6 115 L13 107',12);
     b(pele,17,106,6);p(lua,'M11 104 L15 113',2.5);
     p('#16324b','M-22 116 L-3 114 L-1 132 L-23 132Z');
     p('#284868','M-22 116 L-3 114 L-4 124 L-20 124Z');
     p(mar,'M-19 120 L-6 119 M-14 125 L-11 128 L-9 125',1.5);b(lua,-12,120,1.9)
   }else{
     p(noite,'M-13 91 L-19 117 L-23 136',12);
     p(cor,'M-19 93 L-25 121',2);
     b(pele,-23,138,4,6)
   }
   if(flor||papel)p('#ffe1bea1','M-13 120 L11 118 L17 143 L-14 147Z');
   if(som||moto)p(cor,'M15 132 L-16 136 M-18 86 L5 84',2.2)
 });
 const manga=recorte(70,64,9,37,(c,p,b,g,luz)=>{
   p(g(1,31,noite,capa?'#f28a24':'#384362',cor),'M-7 1 Q-3 -10 7 -6 L20 7 L35 1 L39 10 L18 22 L9 20Z');
   p(cor,'M0 -6 L15 6 M31 4 L35 12',1.7);
   b(pele,40,4,6,4,-.31);p('#ffd79a','M38 6 L46 3',1.4);
   if(moto||som){
     p(noite,'M36 5 L32 -10 L42 -12 L45 4Z');
     p(mar,'M36 2 L32 -9 L35 -9 L39 2Z');
     luz(37,-5,21,mar)
   }else{
     p(pele,'M39 2 L39 -2 M40 3 L48 0',2.4);
     if(capa||papel){
       luz(43,-5,12,mar)
     }
   }
 });
 return {cor,cabeca,corpo,manga,origami}
}
// A maré em miniatura: o gato tem uma cauda que termina em nadadeira.
// Ela oscila no ar e reaparece, partida em faixas, no asfalto.
function sal(){
 const corpo=recorte(52,48,26,47,(c,p,b,g,luz)=>{
   p(g(-16,15,mar,'#1b4b62',noite,'#808593',lua),'M-14 -1 Q-24 -19 2 -26 L4 -33 L14 -28 L11 -15 L14 -1Z');
   p('#efefdb','M7 -23 L14 -26 L11 -15 L13 -4 L16 -2 L6 -2Z');
   p('#8ce0da','M-12 -19 L-5 -15 M-15 -13 L-9 -9',2);
   p('#051426','M-6 -5 L4 -5 L5 -14 M9 -3 L8 -11',2);
   p(lua,'M0 -2 L7 -2 M10 -2 L16 -2',2.5);
   p(rosa,'M-1 -24 L13 -20',3);b(lua,9,-20,1.6)
 });
 const cabeca=recorte(46,40,23,27,(c,p,b,g,luz)=>{
   p(g(-10,11,mar,'#1e354b',noite,'#304058',lua),'M-9 -2 L-13 -19 L-5 -13 L4 -13 L12 -20 L10 -2 Q2 8 -9 -2Z');
   p(rosa,'M-10 -15 L-6 -11 L-9 -10Z M6 -12 L11 -16 L9 -10Z');
   p('#f5e9dc','M-2 -5 L7 -5 L9 -1 L3 3 L-1 2Z');
   p(noite,'M1 -4 L5 -4 L3 -2Z');
   p('#b6fbff','M0 0 L-15 -3 M-3 0 L-12 1 M6 -2 L17 -4 M7 0 L18 1',.7);
   for(const i of [-3,7]){b(mar,i,-6.5,2.2,2);b(noite,i,-6.5,.75,1.4);luz(i,-6.5,6,mar)}
 });
 return {corpo,cabeca,cor:mar}
}
function perna(c,cor,s,u,v){
 const x=u+s*10,y=222-v,joelho=x*.64+5+v;
 const linha=(k,l,...p)=>{
   c.strokeStyle=k;c.lineWidth=l;c.beginPath();c.moveTo(p[0],p[1]);
   for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()
 };
 linha(s>0?'#293649':noite,14,s*9,130,joelho,174-v*.62,x,y);
 linha(s>0?'#69929e':'#4e5573',1.5,s*9+6,138,joelho+6,173-v*.62,x+6,y);
 linha('#0c1223',14,x*.72+joelho*.28,y-19,x,y,x+9,y+2);
 linha(cor,3,x-5,y-16,x+5,y-15);linha('#aec2c7',2,x-6,y+7,x+14,y+7)
}
function montar(a,t,olhar,aceno,ritmo){
 const {id,im,pecas}=a,gato=id===6;
 const c=im.getContext('2d');
 c.save();c.clearRect(0,0,im.width,im.height);
 c.translate(im.width/2,0);c.lineJoin=c.lineCap='round';
 if(gato){
   c.translate(0,im.height);
   const q=sin(2.6*t),p=-31+6*q,y=-23+8*cos(t*1.63)-olhar*12;
   c.lineWidth=6;c.strokeStyle='#107081';
   c.beginPath();c.moveTo(-9,-5);c.bezierCurveTo(-43,-1,-21,y+14,p,y);c.stroke();
   c.lineWidth=1.4;c.strokeStyle=mar;c.stroke();
   c.save();c.translate(p,y);c.rotate(-.54+q*.31);
   c.fillStyle=mar;c.beginPath();c.moveTo(0,3);c.quadraticCurveTo(-11,-2,-10,-11);
   c.lineTo(.3,-5);c.lineTo(8,-14);c.quadraticCurveTo(11,-5,0,3);c.fill();c.restore();
   pecas.corpo(c);pecas.cabeca(c,7,-27,-.15+.12*q-.43*olhar);
 }else{
   const passo=sin(ritmo*4.95),andar=a.anda?1:0;
   for(const i of [-1,1])perna(c,pecas.cor,i,i*passo*22*andar,10*max(0,-i*cos(ritmo*4.95))*andar);
   c.translate(0,round(1.2*sin(t*1.96+id)+2.3*andar*passo*passo));
   pecas.corpo(c);
   const ouvindo=id===2,celular=id===1||ouvindo;
   const compasso=ouvindo?sin(t*5.3):sin(t*1.74+id);
   const ang=(celular?.31:.15)+.075*compasso-.55*olhar-.21*aceno;
   pecas.cabeca(c,2,74,ang);
   const arm=(celular?-.27:.21)+.07*compasso-.6*olhar-(celular?.22:1.03)*aceno;
   pecas.manga(c,11,91,arm);
   if(pecas.origami){
     // O pássaro dobrado se desprende da mão para saudar o visitante.
     const voo=max(aceno,olhar*.84);
     const x=11+42*cos(arm)-4*sin(arm)+5*voo;
     const y=91+42*sin(arm)+4*cos(arm)-13-12*voo+2*sin(t*3.8);
     pecas.origami(c,x,y,.15*sin(t*3.8)-voo*.3)
   }
 }
 c.restore()
}
function morador(id,x,z,dir=1,esc=1,range=0){
 const gato=id===6,guarda=id===0||id===4;
 return {id,x,z,dir,esc,range,anda:false,base:z,aceno:-9,perto:false,
   altura:(gato?.49:guarda?2.21:1.86)*esc,raio:(gato?.31:guarda?.53:.35)*esc}
}
function preparar(a){
 if(a.im)return;
 a.im=a.id===6?tela(100,64):tela(154,230);
 a.pecas=a.id===6?sal():costura(a.id)
}
// Cada reflexo corresponde à posição projetada sob o piso e se desfaz
// em faixas levemente desencontradas, não em uma sombra presa à tela.
function chao(r,a,t){
 const {im,x,z,esc,alfa,d,dirTela}=a,c=r.ctx;
 const pe=r.ponto(x,.032,z);
 if(!pe||pe[1]>r.H+4||pe[2]>r.F*1.85)return;
 const [u,v,k]=pe,gato=a.id===6;
 const largura=k*esc*im.width/100;
 c.save();c.globalAlpha=alfa;c.fillStyle='#0309175b';
 for(const radius of [.32,.23,.16]){
   c.beginPath();c.ellipse(u,v,largura*radius,min(.29,1.24/d)*largura*radius,0,0,TAU);c.fill()
 }
 if(v<r.H&&d<(r.eco?9:12)){
   const q=r.ponto(x,.032-im.height*esc*.01,z);
   if(q&&q[1]>v+.01&&q[2]<r.F*1.5){
     const n=r.eco?4:9,H=im.height/n;
     c.translate(u,v);c.transform(dirTela,0,(u-q[0])/(q[1]-v),-1,0,0);
     for(let i=0;i<n;i++){
       const k=i/n,h=(q[1]-v)/n;
       if(v+h*i>r.H)break;
       c.globalAlpha=alfa*(gato?.58:.38)*(1-.54*k);
       const w=largura*(1.02+.07*k),offset=sin(17*i+a.id+t*1.78)*w*.026;
       c.drawImage(im,0,im.height-H*(i+1),im.width,H,offset-w*.5,-h*(i+1),w,h+.45)
     }
   }
 }
 c.restore()
}
function retrato(r,a){
 const {im,x,z,esc,alfa,dirTela}=a,c=r.ctx;
 const pe=r.ponto(x,.032,z),q=r.ponto(x,.032+im.height*esc/100,z);
 if(!q&&!pe)return;
 const h=im.height*.01*esc,ref=r.ponto(x,h*.51,z);
 if(!ref||ref[2]>r.F*1.8)return;
 // Estender somente a porção visível quando a ponta estiver atrás da câmera.
 const u=pe||[ref[0],ref[1]+h*ref[2]*.5,ref[2]];
 const v=q||[ref[0],ref[1]-h*ref[2]*.5,ref[2]];
 const w=im.width*.01*esc*ref[2];
 if(v[1]>=u[1]||v[1]>r.H||u[1]<0)return;
 c.save();c.globalAlpha=alfa;
 c.transform(dirTela*w/im.width,0,(u[0]-v[0])/im.height,(u[1]-v[1])/im.height,v[0],v[1]);
 c.drawImage(im,-im.width*.5,0);c.restore();
}
// O estado pertence à cena e não ao jogador. Sem temporizadores nem ouvintes;
// a câmera nunca é puxada. A saudação é disparada uma vez por aproximação.
export function vizinhanca(r){
 const visitas=[[
   morador(0,-4.48,-.74),morador(6,-3.67,-.55),
   morador(1,-7.58,.2,1,1.02,11.7),morador(2,-8.15,11.43,-1,.957)
 ],[
   morador(3,-11.8,4.13,-1,.96),morador(4,-11.58,-5.88,1,1.03),
   morador(5,-7.43,7.47,1,.95,5.25)
 ]];
 const lista=r.pessoas=[];
 function refletir(p,s,b,t){
   if(typeof Path2D==='undefined')return;
   for(const a of visitas[s]){
     const {id,range,base,x}=a;
     const fase=s?t*.193+1.09:t*.095+.06;
     const ritmo=range*sin(fase);
     a.anda=range>0&&!p.reduzido;
     a.z=b+base+ritmo;
     const d=a.d=hypot(x-r.X,a.z-r.Z);
     const gato=id===6;
     if(d>4.7)a.perto=false;
     if(d>(r.eco?21:28)||d<(gato?.5:.76))continue;
     const q=r.ponto(x,a.altura*.5,a.z);
     if(!q||q[2]>r.F*1.9||q[0]<-q[2]||q[0]>r.W+q[2]||q[1]<-q[2]*2||q[1]>r.H+q[2]*1.2)continue;
     if(!a.perto&&d<3.6&&!p.interior){a.perto=true;a.aceno=p.t}
     const u=p.t-a.aceno;
     const aceno=p.reduzido?0:intervalo(u,0,.31)*intervalo(u,1.35,.68)*(.91+.15*sin(11*u));
     let olhar=0;
     if(!s&&p.mare){
       const v=p.t-p.mare.inicio;
       olhar=p.reduzido?1:intervalo(v,.74,2.89)*intervalo(v,10.4,8)
     }else if(s&&p.revelado)olhar=p.reduzido?1:p.luz;
     if(gato)olhar=max(olhar,intervalo(d,4.1,2));
     a.alfa=intervalo(d,gato?.5:.76,gato?.96:1.41)*intervalo(d,r.eco?21:28,r.eco?17:24);
     // A orientação de quem anda depende do lado da calçada que o jogador vê.
     a.dirTela=range?(cos(fase)*(r.X-x)>0?-1:1):a.dir;
     const f=round(t*(r.eco?9:16)),g=round(olhar*20),j=round(aceno*16);
     if(f!==a.f||g!==a.g||j!==a.j||p.reduzido!==a.reduzido){
       preparar(a);montar(a,t,olhar,aceno,ritmo);
       a.f=f;a.g=g;a.j=j;a.reduzido=p.reduzido
     }
     lista.push(a)
   }
   lista.sort((a,b)=>b.d-a.d);
   if(!p.interior)for(const a of lista)chao(r,a,t)
 }
 function desenhar(){
   for(const a of lista){
     if(a.d<10&&(!r.eco||a.id===6||a.id===0)){
       const gato=a.id===6;
       r.luz(a.x,gato?.09:.24,a.z,gato?.92:1.32,a.pecas.cor,a.alfa*(gato?.65:.21),gato?.44:.26);
       if(gato||a.id===0||a.id===4)r.luz(a.x,gato?.31:1.98,a.z,gato?.75:1.75,a.pecas.cor,a.alfa*(gato?.28:.27),.68)
     }
     retrato(r,a)
   }
 }
 return {refletir,desenhar}
}
