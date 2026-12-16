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
function gato(a,t,olhar){
 const c=a.im.getContext('2d'),q=sin(2.6*t);
 c.save();c.clearRect(0,0,100,64);c.translate(50,64);
 c.lineWidth=5;c.lineCap='round';c.strokeStyle='#1e4358';
 c.beginPath();c.moveTo(-9,-5);c.bezierCurveTo(-43,-1,-21,-24,-31+6*q,-23+8*cos(t*1.63)-olhar*12);c.stroke();
 c.lineWidth=1;c.strokeStyle=mar;c.stroke();
 a.pecas.corpo(c);a.pecas.cabeca(c,7,-27,-.15+.12*q-.43*olhar);c.restore()
}

// Costura 3D • centímetros. Um z-buffer local permite intercalar mãos, rosto,
// cabelos, alças e acessórios sem depender da ordem de desenho. Um único
// espaço de trabalho é reutilizado em todos os moradores da cena.
const cores=[cobre,mar,'#dcabff',rosa,'#95cafa','#ffdf8f'];
const {atan2,ceil}=Math;
const tintas=new Map(),aneis=[];
function tinta(k){
 if(!tintas.has(k)){
   const pal=[],R=k>>16,G=k>>8&255,B=k&255;
   for(let i=0;i<12;i++){
     // Reflexos frios do trilho, luz principal âmbar das fachadas.
     const u=sin(i*TAU/12),v=cos(i*TAU/12);
     const l=.59+.39*max(0,.76*v-.66*u)+.17*max(0,-v);
     const f=max(0,u-.51),d=max(0,-u-.68);
     pal.push(0xff000000| min(255,R*l+d*135+6)| min(255,G*l+f*125+d*96+7)<<8 | min(255,B*l+f*178+16)<<16)
   }
   tintas.set(k,pal)
 }
 return tintas.get(k)
}
function cor(k){return 0xff000000|(k>>16)|k&65280|(k&255)<<16}
function oficina(){
 let Z=new Float32Array(),buf,w,h,D,esc,Y,cc,ss,lim;
 let nTri=0;
 function tri(a,b,c,k,aberto=false){
   let x=a[0],y=a[1],z=a[2],u=b[0],v=b[1],d=b[2],p=c[0],q=c[1],s=c[2];
   const area=(u-x)*(q-y)-(v-y)*(p-x);
   if((aberto?abs(area):-area)<.04)return;
   nTri++;
   if(y>v){let j=x;x=u;u=j;j=y;y=v;v=j;j=z;z=d;d=j}
   if(v>q){let j=u;u=p;p=j;j=v;v=q;q=j;j=d;d=s;s=j}
   if(y>v){let j=x;x=u;u=j;j=y;y=v;v=j;j=z;z=d;d=j}
   const top=max(0,ceil(y)),fim=min(h,ceil(q)),meio=ceil(v);
   if(top>=fim)return;
   const ax=(p-x)/(q-y),az=(s-z)/(q-y),kx=(u-x)/(v-y),kz=(d-z)/(v-y),bx=(p-u)/(q-v),bz=(s-d)/(q-v);
   for(let r=top;r<fim;r++){
     let L=x+(r-y)*ax,A=z+(r-y)*az;
     let R=r<meio?x+(r-y)*kx:u+(r-v)*bx,B=r<meio?z+(r-y)*kz:d+(r-v)*bz;
     if(L>R){let j=L;L=R;R=j;j=A;A=B;B=j}
     const l=max(0,ceil(L)),f=min(w,ceil(R));
     if(l>=f)continue;
     const dz=(B-A)/(R-L);let zi=A+(l-L)*dz;
     for(let i=r*w+l,end=r*w+f;i<end;i++,zi+=dz){
       if(zi>Z[i]){buf[i]=k;Z[i]=zi}
     }
   }
 }
 function ponto(x,y,z){
   const k=1/(1-(ss*x+cc*z)/D);
   return [w*.5+(cc*x-ss*z)*esc*k,h-(Y+(y-Y)*k+lim)*esc,k]
 }
 function curva(n){
   if(!aneis[n]){
     const a=[];
     for(let i=0;i<n;i++){
       const x=(i+.5)*TAU/n;
       a.push(n===4?[sin(x)>0?1:-1,cos(x)>0?1:-1]:[sin(x),cos(x)])
     }
     aneis[n]=a
   }
   return aneis[n]
 }
 // Perfil: [altura,raioX,raioZ,deslocamentoX,deslocamentoZ,cor do trecho].
 function tecido(k,x,z,n,perfis,fechar=true){
   let ultimo=null;
   const C=curva(n);
   for(let j=0;j<perfis.length;j++){
     const [y,a,b=a,dx=0,dz=0,mat=k]=perfis[j],anel=[];
     for(let i=0;i<n;i++)anel.push(ponto(x+dx+C[i][0]*a,y,z+dz+C[i][1]*b));
     const pal=tinta(mat);
     if(ultimo)for(let i=0;i<n;i++){
       const l=(i+1)%n,col=pal[round((i+1)*12/n)%12];
       tri(ultimo[i],ultimo[l],anel[l],col);
       tri(ultimo[i],anel[l],anel[i],col)
     }
     if(fechar&&(!j||j===perfis.length-1))for(let i=1;i<n-1;i++){
       if(j)tri(anel[0],anel[i],anel[i+1],pal[0]);
       else tri(anel[0],anel[i+1],anel[i],pal[4])
     }
     ultimo=anel
   }
 }
 function caixa(k,x,y,z,a,b,c){
   tecido(k,x,z,4,[[y-b,a,c],[y+b,a,c]])
 }
 function globo(k,x,y,z,a,b=a,c=a,n=7){
   tecido(k,x,z,n,[[y-b,.38*a,.38*c],[y-.26*b,a,c],[y+.54*b,.85*a,.85*c],[y+b,.31*a,.31*c]])
 }
 function placa(k,a,b,c,d){
   const u=ponto(...a),v=ponto(...b),s=ponto(...c),col=cor(k);
   tri(u,v,s,col,true);if(d)tri(s,ponto(...d),u,col,true)
 }
 // Fios do fone, costura refletiva e luzes: interpolar profundidade também.
 function fio(k,l,...args){
   const col=cor(k);
   let p=ponto(args[0],args[1],args[2]);
   for(let i=3;i<args.length;i+=3){
     const q=ponto(args[i],args[i+1],args[i+2]);
     const dx=q[0]-p[0],dy=q[1]-p[1],f=max(.49,l*esc*.25*(p[2]+q[2]))/(hypot(dx,dy)||1);
     const u=dy*f,v=-dx*f;
     const a=[p[0]+u,p[1]+v,p[2]],b=[q[0]+u,q[1]+v,q[2]],c=[q[0]-u,q[1]-v,q[2]],d=[p[0]-u,p[1]-v,p[2]];
     tri(a,b,c,col,true);tri(c,d,a,col,true);p=q
   }
 }
 const arg={tecido,globo,caixa,placa,fio};
 function montar(a,t,olhar,aceno,passo,angulo,nivel){
   const guarda=a.id===0||a.id===4;
   esc=[.47,1.27,1.96,2.88][nivel];
   w=round((guarda?196:112)*esc);
   lim=nivel<2?21:a.range?85:41;
   h=round(((guarda?238:184)+lim)*esc);
   if(!a.im||w!==a.im.width||h!==a.im.height){
     if(a.im){a.im.width=w;a.im.height=h}
     else{a.im=tela(w,h);a.c=a.im.getContext('2d')}
     a.img=a.c.createImageData(w,h);a.buf=new Uint32Array(a.img.data.buffer);
     a.escala=esc;a.lim=lim
   }
   const tam=w*h;
   if(Z.length<tam)Z=new Float32Array(tam);
   else Z.fill(0,0,tam);
   buf=a.buf;buf.fill(0);nTri=0;
   Y=160/a.esc;D=max(126,a.d*100/a.esc);cc=cos(angulo);ss=sin(angulo);
   corte(arg,a,t,olhar,aceno,passo,nivel,angulo);
   a.c.putImageData(a.img,0,0);a.tris=nTri
 }
 return montar
}

// Seis moradores da Linha 07: a moça da capa, o entregador, o DJ, a
// florista, o arquiteto e a estudante. A mochila identifica a profissão
// mesmo vista de costas; os dispositivos têm uma função em cada rotina.
const noite3=0x101627,led=0x9ffff1,aco=0x6789a4,ouro=0xffd887,rosa3=0xff6790;
const peles=[0xe79a69,0xb2573a,0x954c37,0xd78761,0xad6548,0xcf8250];
const casacos=[0xf17f21,0x20364b,0x713677,0xc64455,0x1d6988,0xd2b88a];
const cabelo=[0x241727,0x121730,0x241829,0x60233b,0xbcc8d5,0x211822];
function corte(o,a,t,olhar,aceno,passo,nivel,angulo){
 const {tecido:T,caixa:B,globo:G,placa:P,fio:F}=o;
 const id=a.id,capa=id===0,moto=id===1,dj=id===2,flor=id===3,papel=id===4;
 const guarda=capa||papel,tel=dj||moto;
 const perto=nivel>0,det=nivel>=2,n=det?12:perto?8:6;
 const pele=peles[id],casaco=a.alternativo||casacos[id],luz=parseInt(cores[id].slice(1),16);
 const onda=sin((dj?5:1.93)*t+id),subida=.88*onda+2*passo*passo;
 const b=subida,p=passo*22;
 for(const i of [-1,1]){
   const x=10*i,z=i*p,l=a.anda?8*max(0,i*cos(a.fase)):0;
   const j=48+l*.6+b*.4,v=z*.54+l*.73+2;
   T(id===5?0x42557b:0x293347,x,0,perto?7:5,[
     [11+l,6.2,6,1*i,z],[21+l,7,7,1*i,z*.91],[j,7.4,8,.7*i,v],[77+b,10,10.5,0,z*.15],[94+b,9,10]
   ]);
   T(noite3,x+i,z,perto?8:5,[
     [l,7.2,13.5,0,6,aco],[l+3,7.7,13.7,0,6,0xbad6d6],[l+8,7.9,13.5,0,6],[l+13,7,8.6,0,1],[l+18,7.5,7],[l+20,7.5,7,0,0,luz]
   ]);
   if(perto){
     F(aco,1.2,x+i*6.7,l+21,z,x+i*8,j,v,x+i*9.4,b+76,z*.15);
     F(luz,1.4,x-6+i,l+8,z+15,x+i,l+9,z+18,x+6+i,l+8,z+15);
     if(det)for(let k=0;k<3;k++)F(0xb9c7ce,1,x+i-4,10+l+k*1.4,z+14-k*2,x+i+4,10+l+k*1.4,z+14-k*2)
   }
 }
 const barra=guarda?64:flor?79:88;
 T(casaco,0,0,n,[
   [barra+b,guarda?30:25,guarda?20:15,0,-1,noite3],[barra+3+b,guarda?29:25,guarda?19:15,0,-1,luz],
   [94+b,22,14],[111+b,19,12],[129+b,22.5,14.7],[140+b,23,12],[147+b,11,10]
 ]);
 T(noite3,0,0,n,[[102+b,21,13.5],[107+b,21,14]]);
 T(pele,0,1,8,[[140+b,8],[157+b,7]]);
 T(dj?rosa3:noite3,0,0,n,[[136+b,13,14],[142+b,17,15],[148+b,14,12,0,-3]]);
 if(perto){
   F(luz,1.7,-14,143+b,5,0,137+b,16,14,143+b,5);
   F(0xffe6b2,1.3,0,136+b,14.5,0,119+b,14,0,106+b,14,0,96+b,14,0,barra+b,guarda?19:15);
   for(const i of [-1,1]){
     F(0x567889,1,i*16,barra+2+b,guarda?16:12,i*12,99+b,12);
     F(aco,2,i*19,134+b,8,i*11,130+b,13,i*7,130+b,15);
     F(luz,1.6,i*19,134.8+b,8,i*12,131+b,13.6)
   }
   // Bolsa transversal com passe eletrônico translúcido.
   F(noite3,5,-18,144+b,8,-6,128+b,15,6,110+b,14,17,99+b,10);
   F(aco,.85,-19,144+b,8.2,-7,128+b,15.5,5,110+b,14.5,16,99+b,10.5);
   B(0x1c3350,12,99+b,14,8,7.3,3.5);
   B(0x406684,12,102+b,17.6,7.6,3.4,.3);
   F(led,1.5,6,101+b,18.1,16,101+b,18.1);
   if(det){
     F(ouro,2,10,97+b,18.1,13,97+b,18.1);
     for(let k=0;k<4;k++)F(k===0?led:luz,1.6,8+k*1.95,121+b,14.1,8+k*1.95,126+b-k%3,14.1);
     F(aco,1.2,-16,109+b,9,-10,111+b,12,-6,111+b,13)
   }
 }
 if(tel||flor){
   const pack=moto?0xdb4a24:flor?0x673442:0x303252;
   T(pack,0,-21,4,[[95+b,16,9],[99+b,19,11],[132+b,19,11],[135+b,17,10,0,0,luz],[140+b,16,10]]);
   if(perto){
     for(const i of [-1,1]){
       F(noite3,3,i*12,95+b,-31,i*12,136+b,-33,i*15,142+b,-17,i*14,143+b,7,i*16,116+b,9,i*19,107+b,0);
       F(luz,1.3,19*i,103+b,-10,i*19.4,103+b,-32,i*9,103+b,-32.5)
     }
     if(moto){
       F(0xffe7b2,3,-8,123+b,-33,0,113+b,-33,8,123+b,-33);
       F(aco,1.7,14,138+b,-23,15,164+b,-25);G(rosa3,15,164+b,-25,2.3)
     }
     if(dj)for(let u=-4;u<=4;u++)F(u%2?luz:led,2,u*2.3,111+b,-33,u*2.3,119+b+6*sin(t*6.2+u),-33)
   }
   if(flor)for(let k=0;k<(det?10:5);k++){
     const x=22*sin(1.73*k),y=149+b+12*cos(k*2.34),z=-25+6*sin(k*1.14),f=[rosa3,ouro,0xd495fa][k%3];
     F(0x4d946a,1.5,x*.5,136+b,-21,x,y,z);
     G(f,x,y,z,5,4.4,4.6,5);
     if(det)for(const i of [-1,1]){
       P(0x34a382,[x,139+b,z],[x+5*i,146+b,z],[x+i,147+b,z+2]);
       G(0xffca77,x,y+.7,z+4*i,1.9,1.8,1.3,5)
     }
   }
 }else if(perto){
   F(aco,2,-14,130+b,-12,-4,126+b,-15,4,126+b,-15,14,130+b,-12);
   F(luz,1.2,-13,129+b,-12,-4,125+b,-15,4,125+b,-15,13,129+b,-12);
   F(led,1.4,-3.6,121+b,-14.5,3.7,121+b,-14.5,0,112+b,-13)
 }
 // Leitura no celular, saudação ou sustentação da haste pelo punho.
 for(const i of [-1,1]){
   const pega=guarda&&i===1,gesto=i<0?aceno:0,cel=i===1&&tel;
   const x=i*(pega?18:cel?15:26+10*gesto),y=b+(pega?119:cel?131:86+66*gesto),z=pega?21:cel?33:7-i*.92*p+23*gesto;
   const ex=i*(25+10*gesto),ey=b+111+11*gesto,ez=pega?8:cel?15:-5-i*p*.46+13*gesto;
   T(casaco,0,0,perto?8:5,[[ey-4,7.5,8,ex,ez],[ey+13,8.1,8.6,i*24,ez*.54],[135+b,9.3,9,i*21,0],[141+b,5.8,7,i*19,0]]);
   // Junta orientada pelo cotovelo e punho inclusive quando horizontal.
   const A=atan2(z-ez,y-ey),sn=sin(A),cs=cos(A),ra=perto?8:5;
   let ant;
   for(const f of [0,.73,.93,1]){
     const pts=[],u=ex+(x-ex)*f,v=ey+(y-ey)*f,q=ez+(z-ez)*f,R=f===0?8.4:f<1?6.6:5.2;
     for(let j=0;j<ra;j++){
       const m=j/ra*TAU;
       pts.push([u+cos(m)*R,v-sin(m)*sn*R,q+sin(m)*cs*R])
     }
     if(ant)for(let j=0;j<ra;j++){
       const l=(j+1)%ra;
       P(f===1?luz:f===.93?noite3:(j<ra*.43?casaco:0x344260),ant[j],ant[l],pts[l],pts[j])
     }
     ant=pts
   }
   G(pele,x,y,z,4.7,5.8,4.3,perto?7:5);
   if(perto){
     F(luz,1.5,i*28,135+b,4,i*31,124+b,ez*.46,i*32,ey,ez);
     G(pele,x-i*4,y+1,z+2,2.3,3.5,2.3,5);
     if(det)for(let j=-1;j<=2;j++){
       const xx=x+j*1.7;
       F(pele,1.55,xx,y+2,z+2,xx+gesto*j,y+(gesto>.4?11-abs(j)*1.6:-4),z+3)
     }
   }
   if(cel){
     B(noite3,x,y+6,z+1,5,8,1.3);
     B(0x305388,x,y+6,z-.5,4.3,7.2,.4);
     F(led,1.3,x-3,y+11,z-1.1,x+3,y+11,z-1.1);
     F(led,1.3,x-3,y+11,z+2.6,x-1,y+11,z+2.6);
     if(perto)for(let j=0;j<3;j++)F(0x8fcdfa,.74,x-3,y+7-j*2,z-1.2,x+2-j,y+7-j*2,z-1.2)
   }
 }
 if(guarda){
   // O guarda-chuva mantém um desvio real em relação ao eixo do corpo.
   const cupula=papel?0x248ba9:0xe94c37,dx=8;
   F(0x7995a4,2.4,19,113+b,22,10,197+b,4,8,221+b,0);
   F(ouro,.75,18,113+b,22,9,197+b,4);
   const arcos=perto?12:8;
   for(let j=0;j<arcos;j++){
     const ang=j*TAU/arcos,ang2=(j+1)*TAU/arcos;
     const pt=(u,r,y)=>[dx+r*sin(u),y+b,r*cos(u)];
     const k=j%2?cupula:papel?0x176984:0xb93934;
     const D=pt(ang,66,192),E=pt(ang2,66,192),M=pt(ang,45,208),N=pt(ang2,45,208);
     P(k,D,E,N,M);P(j%2?luz:cupula,M,N,[dx,218+b,0]);
     F(luz,1.6,...D,...E);
     if(perto){
       F(0xffebb2,1,...D,...M,dx,218+b,0);
       F(0x71445a,1.5,10,198+b,3,...D)
     }
   }
 }
 rosto(o,id,b,t,onda,olhar,aceno,perto,det,angulo)
}
function rosto(o,id,b,t,onda,olhar,aceno,perto,det,angulo){
 const {tecido:T,caixa:B,globo:G,placa:P,fio:F}=o;
 const pele=peles[id],hair=cabelo[id],luz=parseInt(cores[id].slice(1),16);
 const dj=id===2,flor=id===3,papel=id===4,fone=id===0||dj;
 const n=det?14:8,frente=abs(angulo)<1.95;
 const y=162+b+(dj?onda*1.3:.2*onda)+olhar;
 if(id===1){
   T(0x26445a,0,1,n,[[y-13,9,12],[y-9,14,15],[y+2,15,16],[y+11,13,14],[y+16,8,10],[y+17,4,4,0,0,luz]]);
   T(0x0d1e33,0,4,n,[[y-6,14,17],[y+4,15,17],[y+8,14,15]]);
   F(led,1.5,-15,y+2,4,-10,y+3,18,-5,y+3,20.8,0,y+3,21.5,5,y+3,20.8,10,y+3,18,15,y+2,4);
   F(0x67d9d7,1.3,-15,y-2,4,-10,y-2,18,-5,y-2,20.8,0,y-2,21.5,5,y-2,20.8,10,y-2,18,15,y-2,4);
   if(perto)for(const i of [-1,1]){
     G(0x122235,i*14,y,1,3.7,6,6);G(luz,i*16,y,1,2.3,4,4);
     F(led,2,i*13,y+10,5,i*9,y+13,-8,i*8,y+7,-12,i*8,y-5,-14)
   }
   return
 }
 const a=papel?12.5:11.5;
 T(pele,0,1,n,[[y-13,4.4,5,0,4.5],[y-10,8,8,0,3],[y-4,a,11.5,0,1],[y+3,a,12.4,0,.45],[y+10,a-2,11],[y+12,6,7]]);
 T(hair,0,-3,n,[[y-10,9,8,0,-2],[y+2,13,11],[y+9,14,15],[y+14,10,11],[y+16,5,6]]);
 if(dj&&perto)for(let j=0;j<9;j++){
   const s=j*2.4;G(hair,11*sin(s),y+12+3*cos(2*s),11*cos(s)-3,6.3,6.8,6,5)
 }
 if(flor||id===0){
   G(hair,-4,y+(flor?13:6),-13,10,flor?14:10,10);
   G(luz,-5,y+2,-19,6.2,2,4.4,6);
   for(let j=0;j<4;j++)G(hair,-5+2*sin(j+.7*t),y-2-j*6,-20+sin(t+j),6-j*.83,6,5-j*.5,6)
 }
 if(id===5){
   T(0xbb7937,0,1,9,[[y+4,14,14],[y+12,14,14],[y+17,8,8]]);
   T(0xf9ce7f,0,10,9,[[y+4,14,12],[y+5.5,14,12]]);
   if(perto)F(0xffeeeb,1.5,-3,y+12,14,.5,y+9,15,4,y+12,14)
 }
 if(!perto)return;
 // Lateral, costeletas, brinco, fones com um anel de indução.
 for(const i of [-1,1]){
   G(pele,i*11.4,y-2,1,2.6,4,3,6);
   G(hair,i*10.4,y+4,4,2.7,7,5,7);
   if(fone){
     F(noite3,3.6,i*14,y,1,i*12,y+12,-2,i*6,y+16,-2,0,y+17,-2);
     F(luz,1.2,i*15,y,1,i*13,y+12,-2,i*6,y+17,-2,0,y+17.7,-2);
     G(noite3,i*13,y-2,0,4.5,6.9,6.7,8);
     G(luz,i*16,y-2,0,2.4,5.4,5.1,8);
     G(0x2d3851,i*17,y-2,0,2,3.8,3.8,8);
     F(led,1.3,i*19.1,y-4,-1.3,i*19.1,y-.5,-.3,i*19.1,y-3,1.2)
   }else{
     G(ouro,i*12,y-5.5,1.3,1.2,1.7,1.2,6);
     if(flor)F(luz,1.2,i*12,y-6,1.3,i*12,y-10,1.3)
   }
 }
 if(flor){
   G(rosa3,11,y+11,6,5.2,5.3,3.8,6);
   G(ouro,12,y+11,9,2.5,2.4,1.8,5)
 }
 if(!frente)return;
 if(papel){
   T(0x77737b,0,2,10,[[y-15,5,6,0,4],[y-12,8,8,0,3.4],[y-8.5,8.2,8.7,0,2.5]]);
   F(0xe6dcd8,1.2,-3,y-10,13,0,y-11,13.6,3,y-10,13)
 }
 if(id!==5&&!dj){
   // Franja assimétrica, fora do contorno da testa.
   for(let j=0;j<5;j++){
     const x=-10+j*4.3,z=13.8-.038*x*x;
     P(hair,[x-1,y+9,z-1],[x+6,y+10,z-.4],[x+1-j*.8,y+6-j%3,z+1]);
     F(papel?0xd8f5ff:0x554357,.6,x+2,y+10,z+.3,x,y+6.5,z+1)
   }
 }
 const olhos=sin(t*1.3+id*1.1)>.993,delta=clamp(angulo,-1,1)*aceno*.7;
 for(const i of [-1,1]){
   const u=y+.45+olhar*.82+.11*onda,v=4.8*i;
   F(0x381d28,1.5,i*2,u+2.8,14,i*6,u+3.5,13.4,i*8.4,u+3,11.3);
   if(!olhos){
     P(0xffead5,[i*2.2,u,14.1],[i*5.3,u+1.25,13.8],[i*8.1,u+.7,11.3],[i*5,u-1.65,13.6]);
     G(0x241727,v+delta,u,13.8,1.47,1.58,1,6);
     F(0xffefbe,.73,v+delta-.55,u+.69,14.85,v+delta+.16,u+.69,14.85)
   }
   F(noite3,1.03,2.15*i,u+.56,14.3,i*5,u+1.16,14.45,i*8.3,u+.82,11.78);
   if(papel)F(0x89e1ed,.83,i*.1,u+.2,15.4,i*2,u+1,15.5,i*9,u+1,13,i*8,u-2.6,13,i*2,u-2.6,15.3,i*2,u+1,15.5);
   if(det&&flor)for(let j=0;j<3;j++)F(0xffdda1,.6,i*(5+j),u-3+j%2,13.4,i*(5.5+j),u-3+j%2,13.5)
 }
 P(0xc17a59,[-1,y+.2,14],[-1.6,y-4.6,14],[.4,y-4.4,16.3]);
 P(0x894534,[.4,y-4.4,16.3],[1.9,y-4.5,14],[.4,y+.2,14]);
 F(0x6a3230,1,-3.4,y-7+aceno,12.9,0,y-7.5,13.4,3.4,y-7+aceno,12.9);
 F(0xffba96,.65,-1.3,y-8.5,13,1.8,y-8.5,13)
}

// Mesmo eixo de projeção que o prisma. A malha é rasterizada em um plano
// tangente à direção do visitante, então reaproveitada no reflexo do asfalto.
// A escala do recorte varia em 4 níveis, com histerese para evitar piscadas.
function retrato(r,a){
 const {im,x,z,esc,alfa,dirTela,escala,lim}=a,c=r.ctx;
 const h=im.height*.01*esc/escala,y=.032-lim*.01*esc;
 const pe=r.ponto(x,y,z),q=r.ponto(x,y+h,z),ref=r.ponto(x,y+h*.51,z);
 if(!ref||ref[2]>r.F*1.8)return;
 const u=pe||[ref[0],ref[1]+h*ref[2]*.5,ref[2]];
 const v=q||[ref[0],ref[1]-h*ref[2]*.5,ref[2]];
 const w=im.width*.01*esc*ref[2]/escala;
 if(v[1]>=u[1]||v[1]>r.H||u[1]<0)return;
 c.save();c.globalAlpha=alfa;
 c.transform(dirTela*w/im.width,0,(u[0]-v[0])/im.height,(u[1]-v[1])/im.height,v[0],v[1]);
 c.drawImage(im,-im.width*.5,0);c.restore()
}
function chao(r,a,t){
 const {im,x,z,esc,alfa,d,dirTela,escala,lim}=a,c=r.ctx;
 const pe=r.ponto(x,.032,z);
 if(!pe||pe[1]>r.H+4||pe[2]>r.F*1.85)return;
 const [u,v,k]=pe,gato=a.id===6;
 const largura=k*esc*im.width/(100*escala);
 c.save();c.globalAlpha=alfa;c.fillStyle='#0309175b';
 for(const radius of [.32,.23,.16]){
   c.beginPath();c.ellipse(u,v,largura*radius,min(.29,1.24/d)*largura*radius,0,0,TAU);c.fill()
 }
 const h=im.height-lim*escala;
 if(v<r.H&&d<(r.eco?9:12)){
   const q=r.ponto(x,.032-h*esc*.01/escala,z);
   if(q&&q[1]>v+.01&&q[2]<r.F*1.5){
     const n=r.eco?4:9,H=h/n;
     c.translate(u,v);c.transform(dirTela,0,(u-q[0])/(q[1]-v),-1,0,0);
     for(let i=0;i<n;i++){
       const k=i/n,altura=(q[1]-v)/n;
       if(v+altura*i>r.H)break;
       c.globalAlpha=alfa*(gato?.58:.38)*(1-.54*k);
       const w=largura*(1.02+.07*k),offset=sin(17*i+a.id+t*1.78)*w*.026;
       c.drawImage(im,0,h-H*(i+1),im.width,H,offset-w*.5,-altura*(i+1),w,altura+.45)
     }
   }
 }
 c.restore()
}
export function vizinhanca(r){
 const visitas=[[],[]],montar=oficina();
 const lista=r.pessoas=[];
 function adicionar(s,id,x,z,dir=1,esc=1,range=0,azimute=PI/2,alternativo){
   const gato=id===6,guarda=id===0||id===4;
   visitas[s].push({id,x,z,dir,esc,range,anda:false,base:z,aceno:-9,perto:false,azimute,alternativo,
     altura:(gato?.49:guarda?2.21:1.86)*esc,raio:(gato?.31:guarda?.53:.35)*esc,
     escala:1,lim:0,pecas:gato?sal():{cor:cores[id]}})
 }
 adicionar(0,0,-4.48,-.74,1,1,0,.085);
 adicionar(0,6,-3.67,-.55);
 adicionar(0,1,-7.58,.2,1,1.02,11.7);
 adicionar(0,2,-8.15,11.43,-1,.957);
 adicionar(1,3,-11.8,4.13,-1,.96);
 adicionar(1,4,-11.58,-5.88,1,1.03);
 adicionar(1,5,-7.43,7.47,1,.95,5.25);
 // Os pedestres permanecem nos recuos laterais. Passagem central livre.
 adicionar(1,5,-5.48,-18.8,1,.98,2.8,0,0x427685);
 adicionar(1,2,-11.9,-27.4,1,1.05,0,1.15,0x354f6b);
 adicionar(1,1,-5.65,-44.3,1,1,6.2,0,0x385555);
 adicionar(1,0,-14.21,-37.44,1,.98,0,-1.86,0xac503c);
 adicionar(1,3,-16.5,-38.1,1,1,0,1.25,0x8c5377);
 adicionar(1,4,-24.51,-54.87,1,1.015,0,.51,0x28645b);
 adicionar(1,5,-28.45,-45.28,1,.94,7.1,0,0x78466c);
 function refletir(p,s,b,t){
   for(const a of visitas[s]){
     const {id,range,base,x}=a;
     const fase=s?t*.193+1.09+(base< -12?base*.23:0):t*.095+.06;
     const ritmo=range*sin(fase);
     a.anda=range>0&&!p.reduzido;a.z=b+base+ritmo;
     const d=a.d=hypot(x-r.X,a.z-r.Z);
     const pet=id===6;
     if(d>4.7)a.perto=false;
     if(d>20||d<(pet?.5:.76))continue;
     const q=r.ponto(x,a.altura*.5,a.z);
     if(!q||q[2]>r.F*1.9||q[0]<-q[2]||q[0]>r.W+q[2]||q[1]<-q[2]*2||q[1]>r.H+q[2]*1.2)continue;
     if(!a.perto&&d<3.6&&!p.interior){a.perto=true;a.aceno=p.t}
     const u=p.t-a.aceno;
     const aceno=p.reduzido?0:intervalo(u,0,.31)*intervalo(u,1.35,.68)*(.91+.15*sin(11*u));
     let olhar=s&&p.revelado?(p.reduzido?1:p.luz||0):0;
     if(pet)olhar=max(olhar,intervalo(d,4.1,2));
     a.alfa=intervalo(d,pet?.5:.76,pet?.96:1.18)*intervalo(d,20,17);
     if(a.alfa<=0)continue;
     a.dirTela=pet?a.dir:1;
     const an=atan2(r.X-x,r.Z-a.z)-(range?(cos(fase)>0?0:PI):a.azimute);
     const ang=atan2(sin(an),cos(an));
     const P=q[2]*a.esc;
     const nivel=pet?0:P<(a.nivel>0?56:66)?0:P<(a.nivel>=2?120:146)?1:r.eco||P<(a.nivel===3?205:239)?2:3;
     const j=round(aceno*12),g=round(olhar*10);
     const f=round(t*(pet?10:nivel>=2?(r.eco?10:15):nivel?(r.eco?7:10):range?5:0));
     if(f!==a.f||g!==a.g||j!==a.j||p.reduzido!==a.reduzido||a.nivel!==nivel||
        !pet&&(abs(a.ang-ang)>[.12,.056,.025,.016][nivel]||abs(d-a.dist)>d*(nivel?.047:.15))){
       if(pet){a.im??=tela(100,64);gato(a,t,olhar)}
       else{
         a.fase=ritmo*4.95;
         montar(a,t,olhar,aceno,a.anda?sin(a.fase):0,ang,nivel)
       }
       a.f=f;a.g=g;a.j=j;a.reduzido=p.reduzido;
       a.nivel=nivel;a.ang=ang;a.dist=d
     }
     lista.push(a)
   }
   lista.sort((a,b)=>b.d-a.d);
   if(!p.interior)for(const a of lista)chao(r,a,t)
 }
 function desenhar(){
   for(const a of lista){
     if(a.d<10&&(!r.eco||a.id===6||a.id===0)){
       const pet=a.id===6;
       r.luz(a.x,pet?.09:.24,a.z,pet?.92:1.32,a.pecas.cor,a.alfa*(pet?.65:.21),pet?.44:.26);
       if(pet||a.id===0||a.id===4)r.luz(a.x,pet?.31:1.98,a.z,pet?.75:1.75,a.pecas.cor,a.alfa*(pet?.28:.27),.68)
     }
     retrato(r,a)
   }
 }
 return {refletir,desenhar,adicionar}
}
