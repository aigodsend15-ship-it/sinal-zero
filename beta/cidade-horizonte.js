import {atmosfera} from './horizonte.js?v=80ea9de2e00274';
import {random,layer,tau,limit,camera} from './projecao.js?v=80ea9de2e00274';
const {PI,sin,cos,abs,hypot,min,max}=Math;
const ice='#93ffec',amber='#ffb66e',iris='#b4a8ff',rose='#ff729a';
// A baía fica entre duas fitas de paralaxe. O reflexo, o nevoeiro, a ponte
// estaiada e as fachadas são pintados uma vez nas mesmas texturas da praça.
function halo(b,x,y,d,col){
 const g=b.createRadialGradient(x,y,0,x,y,d);
 g.addColorStop(0,col+'91');g.addColorStop(.25,col+'3b');g.addColorStop(1,col+'00');
 b.fillStyle=g;b.fillRect(x-d,y-d,2*d,2*d)
}
function faixa(b,y,h,colors){
 const g=b.createLinearGradient(0,y,0,y+h);
 colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
 return g
}
function baia(b,k){
 const rnd=random(167),x=2048;
 b.save();b.translate(x,0);
 // O relevo vem da camada distante; só o porto está neste plano.
 for(let i=-300;i<300;i+=3){
   const h=3+rnd()*(6+abs(i)*.095);
   b.fillStyle='#704567';b.fillRect(i,243-h,3.2,h);
   b.fillStyle='#ffdf9c';b.fillRect(i,241-rnd()*(h-1),1.5,1.2)
 }
 b.fillStyle=faixa(b,242,380,['#c3d9df','#79a7b5','#4d7f92','#305672','#274768']);
 b.fillRect(-420,242,840,394);
 halo(b,0,232,141,'#ffad77');
 for(let i=0;i<1450*k;i++){
   const t=rnd(),y=242+223*t*t,v=(rnd()+rnd()+rnd()-1.5)*206;
   b.globalAlpha=(.13+rnd()*.64)*(1-t*.85);
   b.fillStyle=abs(v)<18+t*25?'#ffe29f':rnd()<.42?'#ffb3a1':'#2c2947';
   b.fillRect(v,y,(1+t*12)*rnd()+1,1+rnd()*t*2)
 }
 b.globalAlpha=1;
 // Os cabos compartilham um único traço por torre em vez de milhares de vértices 3D.
 for(const s of [-1,1]){
   b.save();b.scale(s,1);
   const x=108;
   b.beginPath();
   for(let j=0;j<12;j++)for(const d of [-1,1]){
     b.moveTo(x,150+j*2.7);b.lineTo(x+(92-j*7)*d,229)
   }
   b.strokeStyle='#77395ad1';b.lineWidth=1;b.stroke();
   b.beginPath();b.moveTo(x-21,238);b.lineTo(x,147);b.lineTo(x+21,238);b.lineTo(x+11,238);b.lineTo(x,166);b.lineTo(x-11,238);
   b.fillStyle='#502e50';b.fill();
   b.beginPath();b.moveTo(x-21,236);b.lineTo(x,147);b.lineTo(x+21,236);
   b.strokeStyle='#ffcf91';b.lineWidth=1.3;b.stroke();
   b.fillStyle='#473254';b.fillRect(x-14,230,28,62);
   b.fillStyle='#ca7473';b.fillRect(x-14,230,3,62);
   halo(b,x,148,18,'#ff9b73');
   b.fillStyle='#fff6c2';b.fillRect(x-1,146,2.4,3.3);
   b.restore()
 }
 b.fillStyle='#493253';b.fillRect(-340,228,680,6);
 b.fillStyle='#ffbb87';b.fillRect(-340,228,680,1.6);
 for(let i=-240;i<240;i+=7){
   b.fillStyle=i%3?'#fff8c9':'#ff8290';
   b.fillRect(i,225,3.8,1.7)
 }
 b.restore()
}

// Iluminação fixa do cais. Os pigmentos quentes das janelas e os reflexos no
// casco ficam prontos antes do primeiro quadro, nas duas fitas que já existem.
function poligono(b,col,...q){
 b.fillStyle=col;b.beginPath();b.moveTo(q[0],q[1]);
 for(let j=2;j<q.length;j+=2)b.lineTo(q[j],q[j+1]);
 b.closePath();b.fill()
}
function trilho(b,col,d,...q){
 b.strokeStyle=col;b.lineWidth=d;b.beginPath();b.moveTo(q[0],q[1]);
 for(let j=2;j<q.length;j+=2)b.lineTo(q[j],q[j+1]);
 b.stroke()
}
function aro(b,x,y,w,h,col,d=0){
 b.beginPath();b.ellipse(x,y,w,h,0,0,tau);
 if(d){b.lineWidth=d;b.strokeStyle=col;b.stroke()}
 else{b.fillStyle=col;b.fill()}
}
function cais(b,k){
 const rnd=random(151);
 b.save();b.translate(2048,0);
 // A roda agora é uma só, no mundo 3D, aos 139 metros.
 const sol='#ffe39d';
 // Embarcadouro e suportes vistos através da névoa.
 for(let side of [-1,1]){
   b.save();b.scale(side,1);
   b.fillStyle='#563151';b.fillRect(137,208,99,154);
   b.fillStyle='#e89082';b.fillRect(137,208,99,3);
   for(let i=0;i<9;i++){
     b.fillStyle=i%4?'#f5a978':'#ffda86';b.fillRect(139+i*11,216,7,6);
     b.fillStyle='#251e43';b.fillRect(139+i*11,224,7,31)
   }
   trilho(b,'#eb8d7a',3,130,256,217,256);
   poligono(b,faixa(b,292,121,['#301f41','#281b3980','#281b3900']),95,292,121,292,127,414,86,414);
   for(let i=0;i<132*k;i++){
     const d=rnd(),x=102+(rnd()-.5)*(22+32*d);
     b.fillStyle=rnd()<.46?'#ffb4756c':'#ae405b82';
     b.fillRect(x,290+d*124,1+rnd()*8,1.6);
   }
   b.restore()
 }
 // O sol se desfaz em traços cada vez mais largos no rumo da câmera.
 for(let i=0;i<410*k;i++){
   const d=rnd(),x=(rnd()+rnd()+rnd()-1.5)*(10+d*42);
   b.fillStyle=d<.36?'#ffeaadac':d<.71?'#ffb6759f':'#da7b7170';
   b.fillRect(x-d*7,244+d*d*208,1.5+rnd()*d*15,1.2+rnd()*1.4)
 }
 // Barco de passageiros e duas velas, com rastro curto.
 for(const [x,y,a] of [[-36,278,.8],[57,303,1.24],[-50,420,1.52]]){
   b.save();b.translate(x,y);b.scale(a,a);
   poligono(b,'#ffdc9c89',-22,1,13,-1,17,0,-40,2);
   poligono(b,'#382448',-11,-5,14,-5,9,0,-8,0);
   if(y===303){
     b.fillStyle='#743c54';b.fillRect(-10,-11,19,6);
     b.fillStyle=sol;b.fillRect(-11,-12,19,1.8);
     for(let i=-9;i<8;i+=4)b.fillRect(i,-9,2.6,2)
   }else{
     trilho(b,'#492744',1.2,0,-35,0,-5);
     poligono(b,'#ffd9a9',-1,-34,-1,-7,-12,-7);
     poligono(b,'#f68c72',2,-27,2,-7,10,-7)
   }
   for(let i=0;i<14;i++){
     b.fillStyle=i%3?'#ffb7886a':'#57346760';
     b.fillRect(-8+rnd()*14,1+i*1.4,4+rnd()*4,1)
   }
   b.restore()
 }
 b.restore()
}

// Conjuntos urbanos assimétricos para reconhecer leste e oeste sem letreiro.
function observatorio(b,x,y,tam,col){
 b.save();b.translate(x,y);b.scale(tam,tam);
 const rnd=random(340+x);
 // Núcleo com fenda, terraços escalonados e cúpula panorâmica.
 poligono(b,faixa(b,14,310,['#495373','#18284b','#100f2f']),-13,16,13,16,36,347,-35,347);
 poligono(b,'#0e17358a',-11,24,-2,27,-8,353,-32,353);
 for(let i=1;i<38;i++){
   const d=9+i*.5,h=i*7.3+51;
   b.fillStyle=i%4?col+'73':'#ffc897b7';
   b.fillRect(-d,h,4.4,1.6);b.fillRect(d*.37,h,d*.58,1.6);
 }
 for(const s of [-1,1]){
   trilho(b,'#87badc',2.7,s*11,38,s*27,228);
   trilho(b,col,1.8,s*9,34,s*18,175);
 }
 halo(b,0,27,89,col);
 aro(b,0,14,31,15,faixa(b,-2,18,['#ffe4af','#ff8c79','#41385f']));
 trilho(b,'#1d2343',2,0,-21,0,14);halo(b,0,-21,12,'#ff7a82');
 b.fillStyle='#fff4db';b.fillRect(-1.25,-22,2.5,2.5);
 for(const [h,d] of [[58,26],[40,43],[17,56]]){
   poligono(b,'#151d3a',-d,h,d,h,d*.69,h+12,d*.33,h+17,-d*.4,h+16,-d*.7,h+12);
   aro(b,0,h+10,d*.8,6,'#19173c');
   aro(b,0,h,d,7,'#75516b');
   aro(b,0,h,d,7,col,2.2);
   for(let i=-d*.7;i<d*.7;i+=4.7){
     const j=h+9-2*(i/d)**2;
     b.fillStyle=rnd()<.4?'#ffca82':col+'ce';b.fillRect(i,j,2.7,3.4);
   }
   halo(b,d*.47,h+5,d*.5,col);
 }
 b.restore()
}
function passarelas(b,k){
 const rnd=random(57);
 // Viadutos em dois níveis. Vãos variáveis deixam o sol e a ponte livres.
 for(const [x,y,u,f,c] of [[78,181,358,53,ice],[476,202,384,-39,amber],[990,262,727,-74,rose],[2354,146,379,61,ice],[2790,252,466,-51,amber],[3552,196,473,63,iris]]){
   b.save();b.translate(x,y);
   const h=i=>f*i/u+11*sin(i/u*PI);
   for(const i of [0,u]){
     const a=h(i);
     b.fillStyle=faixa(b,a-28,220,['#47385c','#172440','#131731']);
     b.fillRect(i-13,a-28,26,332);
     b.fillStyle='#0e203d';b.fillRect(i-11,a-39,18,12);
     b.fillStyle=c;b.fillRect(i-13,a-29,26,1.9);
     b.fillStyle='#512c50';b.fillRect(i+1,a-53,1.7,15);
     b.fillStyle='#ff9a75';b.fillRect(i+1,a-53,2,2.3);
     for(let j=0;j<24;j++){
       b.fillStyle=(j%4?c:'#ffd4a7')+'aa';b.fillRect(i-9,a-19+j*6,j%3?9:17,2.1)
     }
   }
   for(let i=23;i<u;i+=59){
     const a=h(i);
     trilho(b,'#151a34',5,i,a,i,a+306);
     trilho(b,'#090e24',3,i-13,a,i,a+15,i+13,a);
     trilho(b,c+'91',1.3,i+3,a+4,i+3,a+22);
   }
   for(let i=-1;i<u;i+=12){
     const a=h(i),d=h(i+12);
     poligono(b,'#101530',i,a,i+12.5,d,i+12.5,d+9,i,a+9);
     trilho(b,c,1.8,i,a+1,i+12,d+1);
     trilho(b,'#625280',1.5,i,a+7,i+12,d+7);
     if(rnd()>.23){
       b.fillStyle=rnd()>.41?'#ffeece':'#ff8d88';
       b.fillRect(i,a-2.2,4.8,1.7)
     }
   }
   for(let i=10;i<u;i+=44){
     const a=h(i);
     trilho(b,'#151731',1.4,i,a,i,a-11,i+4,a-12);
     b.fillStyle='#ffe5aa';b.fillRect(i+2,a-12,4,2);halo(b,i+4,a-11,11,'#ffbe7d')
   }
   b.restore()
 }
 // Braços da baía, em níveis abaixo das passarelas.
 for(const s of [-1,1]){
   b.save();b.translate(2048,0);b.scale(s,1);
   poligono(b,'#0c1832',142,270,899,414,899,659,328,659,142,364);
   for(let j=0;j<3;j++){
     const a=130+j*28,y=267+j*29;
     trilho(b,'#242442',23,a,y,909,y+149);
     trilho(b,j===1?'#ea7278':ice,2,a,y,909,y+149);
     for(let i=0;i<78*k;i++){
       const x=rnd()*556,h=y+149*x/(909-a);
       b.fillStyle=i%2?'#ffcf89':'#ff7a8a';
       b.fillRect(a+x,h-5+rnd()*2,2+rnd()*7,1.9)
     }
   }
   b.restore()
 }
}

// Estufa, com estrutura em leque e jardins iluminados em vários andares.
function estufa(b,x,y,k){
 b.save();b.translate(x,y);b.scale(k,k);
 const rnd=random(x),cor='#98e6cc';
 b.fillStyle=faixa(b,3,240,['#37646c','#202d4c','#0b1129']);b.fillRect(-46,18,91,282);
 for(let j=0;j<4;j++){
   const u=j*45;
   if(j===0){
     aro(b,0,0,48,52,faixa(b,-52,70,['#ffd3b2','#4a7893','#142340']));
     for(const d of [48,36,20])aro(b,0,0,d,52,'#203959',2.8);
     aro(b,0,0,48,52,cor,1.4)
   }
   for(let i=-6;i<=6;i++){
     const a=i*7+2;
     b.fillStyle=rnd()>.36?i%3?'#da9183':'#ffcca9':'#346374';
     b.fillRect(a-4,u-4,4,17);b.fillRect(a-4,u-14,4,6);
     const v=u+10+rnd()*13;
     for(let s of [-1,1]){
       poligono(b,s<0?'#163948':'#429f7a',a,u+24,a+s*5,v-14,a+s*7,v+1);
     }
   }
   poligono(b,'#102039',-58,u+22,58,u+22,47,u+32,-47,u+32);
   b.fillStyle=cor;b.fillRect(-58,u+22,116,2.2);
   b.fillStyle='#45627d';b.fillRect(-53,u+28,106,2);
   halo(b,27,u+19,28,'#66e6c7')
 }
 for(const s of [-1,1]){
   trilho(b,'#142443',6,s*33,-36,s*63,11,s*49,94,s*69,251);
   trilho(b,'#87ddc4',1.6,s*33,-36,s*63,11,s*49,94,s*69,251);
 }
 b.restore()
}
// Torres em leque da margem sul. Os vãos seguem a inclinação da fachada.
function velas(b,x,y,s,col){
 b.save();b.translate(x,y);b.scale(s,1);
 for(const [u,h] of [[42,54],[0,0]]){
   b.save();b.translate(u,h);
   poligono(b,faixa(b,9,216,['#744b6b','#49395f','#181a37']),-9,0,48,105,35,314,-12,314);
   poligono(b,'#1d1a3ebe',-9,0,2,88,0,315,-24,315);
   for(let j=1;j<=27;j++){
     const v=8*j+9,d=12+min(v,104)*.54;
     b.fillStyle=j%3?col+'a8':'#fbc69aad';b.fillRect(-8,v,d-7,1.4);
     b.fillStyle='#11162eb0';b.fillRect(-10,v,19,4)
   }
   trilho(b,col,2.3,-9,0,48,105,40,222);
   trilho(b,'#f6a891',1.6,-13,122,-9,0);
   halo(b,-9,8,26,col);b.restore()
 }
 b.restore()
}

function skyline(seed,near,k){
 const rnd=random(seed),w=4096,b=layer(w*k,630*k);b.scale(k,k);
 const glass=['#ffdda8','#a5d6da','#bccae2','#f1b097','#a0c9e4'];
 if(!near)baia(b,k);
 function torre(x,y,a,j,style){
   const col=glass[~~(rnd()*5)],s=x<2048?1:-1;
   const top=(near?['#5a7c97','#3f5878']:['#a1b3bf','#859cb1','#6986a2'])[j];
   b.fillStyle=faixa(b,y,410,[top,near?'#2b4864':'#677e9b','#162a43']);b.fillRect(x,y,a,640-y);
   // Façade chanfrada. As arestas voltadas para a baía apanham a luz do sol.
   const l=x+(s<0?a*.79:0),edge=x+(s>0?a-2:0);
   b.fillStyle='#070e2685';b.fillRect(l,y,a*.21,630-y);
   b.fillStyle=faixa(b,y,174,['#ffb2a373','#d38bb500']);b.fillRect(edge,y,2,174);
   if(style===1||style===3){
     b.fillStyle=top;b.fillRect(x+a*.18,y-8,a*.59,8);
     const t=y-14-rnd()*28;
     b.fillStyle='#2e294e';b.fillRect(x+a*.41,t,1.5,y-t);
     b.fillStyle='#ff997e';b.fillRect(x+a*.41,t,2,2)
   }
   const pad=near?5:4,step=near?7:6;
   for(let yy=y+4;yy<(near?485:318);yy+=step){
     const lit=rnd()<(style===2?.12:.048);
     b.fillStyle=lit?col:glass[~~(rnd()*5)];
     b.globalAlpha=(lit?.6:.12)+.12*rnd();
     if(lit&&style===2)b.fillRect(x+2,yy,a-4,1.4);
     else for(let xx=x+2;xx<x+a-3;xx+=pad)if(lit||rnd()<.29)b.fillRect(xx,yy,pad-2,near?2:1)
   }
   b.globalAlpha=1;
   if(near){
     if(style===3)for(let i=5;i<a;i+=6){b.fillStyle='#05092074';b.fillRect(x+i,y,2,310)}
     if(style!==0){
       b.fillStyle=col;b.fillRect(x,y,a*.73,2);
       b.fillRect(edge,y+7,1.5,62);
       b.fillStyle=col+'26';b.fillRect(edge-3,y+7,6,62);
       halo(b,edge,y+6,21,col)
     }
   }
 }
 for(let j=0;j<(near?2:3);j++){
   let x=-2;
   while(x<w){
     const wide=~~((near?22:7)+rnd()*(near?53:23)),d=abs(x+wide/2-2048);
     const ht=(near?30:49)+rnd()*(near?102:89);
     const y=~~(236-ht+(near?98:32)*j);
     // Mantém o canal aberto à frente da ponte.
     if(d-wide*.5>(near?183:148)){
       const base=near?232:214;
       torre(x,max(y,base-(d-130)*.89+rnd()*38),wide,j,~~(rnd()*5))
     }
     x+=wide+~~(rnd()*(near?16:6))
   }
   if(!near){
     b.fillStyle=faixa(b,21,330,['#fff6e300','#dbe6ea4a','#c3dae300']);b.fillRect(0,21,4096,330)
   }
   if(!near&&j===2)cais(b,k);
   if(!j&&near){
     passarelas(b,k);
     for(const [u,y,s] of [[-496,81,1.15],[735,74,1.09],[1891,112,1.39]])estufa(b,2048+u,y,s);
     for(const [u,y,s,col] of [[-1839,38,1,rose],[-694,26,-1,amber],[1379,38,1,iris]])velas(b,2048+u,y,s,col);
     for(const [u,y,a,col] of [[-1120,43,1.29,amber],[343,51,1.14,ice]]){
       observatorio(b,2048+u,y,a,col)
     }
     for(const [u,y,a,s] of [[-337,38,56,1],[422,82,51,3],[-883,27,57,2],[1085,51,84,1]]){
       const x=2048+u;
       torre(x+18,y, a*.6,0,s);
       torre(x+9,y+23,a*.88,0,3);
       torre(x,y+49,a+11,0,2);
       b.fillStyle='#91fbe3';b.fillRect(x+15,y+38,a*.43,2);
       halo(b,x+15,y+38,31,'#65f9e6')
     }
   }
 }
 if(near){
   b.fillStyle=faixa(b,445,181,['#31567400','#334d66b5','#26445d']);
   b.fillRect(0,445,4096,185)
 }
 b.globalCompositeOperation='source-atop';
 b.fillStyle=faixa(b,0,461,near?['#a9d4ee25','#b4e2ee4d','#8abfea0c']:['#d5e7f28a','#d3e9f587','#a6c5dc39']);
 b.fillRect(0,0,4096,630);
 // Imersão da base dos edifícios na névoa marítima; evita uma linha
 // rígida no fim da textura ao olhar para baixo do trem ou do drone.
 b.globalCompositeOperation='destination-out';
 b.fillStyle=faixa(b,301,329,['#00000000','#0000007d','#000000ff']);
 b.fillRect(0,301,4096,329);b.globalCompositeOperation='source-over';
 return b.canvas;
}
function backdrop(r,p,textures){
 textures[0](r,p,textures[1],textures[2]);
 if(r.Z>=218)return;
 // Parallax below the parapet, visible in the gaps and from the edge.
 const fracao=r.Y/(r.Y+7.87);
 for(let s of [-1,1]){
   // Descartar vias escondidas pelo próprio piso.
   if(abs(r.X)+(52-abs(r.X))*fracao<18.6&&abs(r.Z)<15.6&&abs(r.Z+(s*34-r.Z)*fracao)<15.6)continue;
   for(let i=-6;i<6;i++){
     const z=s*32,x=i*8,t=p.t;
     r.caixa(x,-8.9,z,8,.8,4,'#142039','#090b22');
     r.linha([[x-4,-8.09,z-2],[x+4,-8.09,z-2]],'#62d1cd',.06);
     r.linha([[x-4,-8.09,z+2],[x+4,-8.09,z+2]],'#ff8a8c',.06);
     const q=((t*5.85+i*7.3+58)%89-44)*s;
     r.linha([[q,-7.88,z],[q+2,-7.88,z]],i%2?amber:ice,.15)
   }
 }
 r.flush();
}
// Longe da câmera, desenhamos a volta inteira de uma vez. Perto dela,
// mantemos o recorte de perspectiva e a espessura por segmento.
function contorno(r,q,centro,raio,col,esp){
 if(centro&&centro[2]*raio*1.8<r.f)r.face(q,null,col,max(.6,centro[2]*esp));
 else r.linha(q,col,esp)
}
function ring(r,x,y,z,a,b,width,col,n=38){
 if(!r.visivel(x,y,z,max(a,b)))return;
 const q=[];
 for(let j=0;j<=n;j++)q.push([x+a*cos(tau*j/n),y,z+b*sin(tau*j/n)]);
 contorno(r,q,r.ponto(x,y,z),max(a,b),col,width)
}
// A pedra captura fachos quebrados pelo rejunte. Amostragem em metros, não
// em pixels: o reflexo não pisca quando um objeto sai do campo de visão.
function faixaMolhada(r,x,z,d,w,col){
 if(!r.visivel(x,0,z,w))return;
 const a=r.ponto(x,0,z);
 if(a)r.luz(x,.025,z,w*4.5,col,.56*limit(r.f/a[2]-1.6,0,1),d);
}
const brilho=[];
{
 const rnd=random(518);
 for(let i=0;i<320;i++){
   const s=i%3===0?0:i%2===1?-1:1;
   const x=s*3.66+(rnd()+rnd()-1)*(s?.91:2.4);
   const z=rnd()*30-15,w=rnd()*.34+.042;
   brilho.push([x,z,w,.011+rnd()*.053,(s===1?ice:s===-1?amber:'#ffa492')+(i%7?'2b':'68')])
 }
}
function reflexos(r){
 for(const s of [-1,1])for(const z of [-8.2,8.2]){
   const x=s*3.72;
   if(!r.visivel(x,0,z,4))continue;
   const cor=s>0?ice:amber;
   r.tapete(x-.53,z-.36,x+.53,z+.34,'#010819ac');
   faixaMolhada(r,x,z-.3,.36,1.52,cor);
   faixaMolhada(r,x,z,1.15,.44,cor);
 }
 for(const z of [-8.5,7.5])faixaMolhada(r,0,z,.4,2.7,'#fa8678');
 for(let i=0;i<(r.eco?68:241);i++){
   const [x,z,w,h,col]=brilho[i];
   if(r.visivel(x,0,z,.52))r.tapete(x-w,z,x+w,z+h,col)
 }
 for(const x of [-10,10])for(const z of [-11.4,11.4])r.tapete(x-2.18,z-.95,x+2.18,z+.53,'#01091a9c');
 r.tapete(4.41,-4.47,8,-2.9,'#01091aae');
}
// A luz nordeste projeta os pilares, as marquises e os vasos no plano
// horizontal. Recortamos na borda da praça, antes de projetar pela câmera.
const sombra=[];
function lancar(x0,x1,z,h,cor){
 const dz=min(h*2.43,z+15.5),dx=dz*.399;
 sombra.push([[[x0,0,z],[x1,0,z],[x1-dx,0,z-dz],[max(-18.4,x0-dx),0,z-dz]],cor])
}
for(const s of [-1,1])for(const z of [-8.2,8.2]){
 for(const a of [3.72,7.38])lancar(s*a-.29,s*a+.29,z+.12,4.98,'#11244043');
 if(z>0){
   const x=s*5.2;
   const u=x-4.86,v=z-12.17;
   sombra.push([[[u-2.96,0,v-1.26],[u+2.96,0,v-1.26],[u+2.96,0,v+1.26],[u-2.96,0,v+1.26]],'#16254247'])
 }
}
for(const x of [9,14])for(const z of [-5.9,5.9])lancar(x-1.62,x+1.62,z-.98,.65,'#0c203e6e');
for(const x of [-10,10])for(const z of [-11.4,11.4])lancar(x-2.1,x+2.1,z-.42,.56,'#10274557');
lancar(4.44,7.93,-4.02,1.07,'#101c3b5a');
// Silhueta econômica, com a mesma passada das botas do avatar. A luz da
// lanterna não existe em primeira pessoa nem quando o item é guardado.
function passos(v,p,angulo,montado,item){
 const {x,z,t=0,walk=0}=p;
 if(angulo==null||p.transit||abs(x)>17.5||abs(z)>14.5||
    hypot(v.X-x,v.Z-z)<.56||!v.visivel(x,-1,z,1.36))return;
 const a=p.perfil?.altura,esc=a==='alto'?1.09:a==='baixo'?.9:1;
 const c=cos(angulo),s=sin(angulo);
 const pt=(u,y,d=0)=>[x+u*c+d*s,-y*esc,z+d*c-u*s];
 const fase=t*9.5,passo=sin(fase)*walk,cor='#091127';
 if(montado){
   v.linha([pt(0,.22,-.74),pt(0,.22,.74)],cor,.31);
   v.linha([pt(0,.2,0),pt(0,.86,-.11)],'#13223d',.37);
 }else for(const i of [-1,1]){
   const subir=max(0,-cos(fase)*i)*.135*walk;
   const pe=i*passo*.265-.02-subir*.32;
   v.linha([pt(i*.116,.067+subir,pe),pt(i*.103,.93)],cor,.158);
   v.linha([pt(i*.116,.078+subir,pe-.085),pt(i*.116,.078+subir,pe+.185)],'#040f24',.146)
 }
 v.linha([pt(0,.83),pt(0,1.43)],'#17203b',.49);
 v.linha([pt(0,1.4),pt(0,1.79)],cor,.255);
 if(item==='lanterna'){
   const y=1.39+.09*sin(t*2),a=x+.57*c,b=z-.57*s;
   v.linha([[a,-y,b],[a,-y-.225,b]],'#ffdb95',.14)
 }
}
// O segundo olho só vê os volumes luminosos do Mirante, invertidos em Y.
// Projetá-los abaixo do piso, em vez de virar a imagem da tela, preserva a
// paralaxe até quando a fonte já saiu do quadro. A baixa resolução faz a
// difusão da pedra polida. Não gera outra cópia da cidade nem do céu.
let espelho;
function porcelanato(r,p,angulo,montado,item){
 const {X,Y,Z,f,w,h,ctx,eco,pitch}=r;
 // Dentro do retângulo, o raio cruza o piso entre câmera e fonte. Dissolver
 // antes do parapeito evita desenhar reflexos no mar ou dentro do trem.
 const peso=limit(min(18.36-abs(X),15.62-abs(Z),5.8-Y)*.85,0,1);
 if(!peso||r.horizon>=h||Y<=0)return;
 const k=min(eco ? .235 : .31,(eco?154:276)/max(w,h));
 const W=max(1,Math.round(w*k)),H=max(1,Math.round(h*k));
 let a=espelho;
 if(!a||a.w!==W||a.h!==H){
   const b=layer(W,H);
   a=espelho={w:W,h:H,b,v:camera(b.canvas)}
 }
 const {b,v}=a,t=p.t||0;
 // Com a câmera parada o metal move no máximo a 15/24 atualizações.
 // Virar ou caminhar invalida de imediato, inclusive com movimento reduzido.
 const passo=Math.floor(t*(eco?15:24)),veiculo=!!p.transit;
 if(a.x!==X||a.y!==Y||a.z!==Z||a.rot!==p.yaw||a.incl!==pitch||
    a.angulo!==angulo||a.montado!==montado||a.item!==item||a.andar!==p.walk||
    a.passo!==passo||a.f!==f||a.eco!==eco||a.veiculo!==veiculo){
   Object.assign(a,{x:X,y:Y,z:Z,rot:p.yaw,incl:pitch,passo,f,eco,angulo,montado,item,veiculo,andar:p.walk});
   v.start({x:X,z:Z,yaw:p.yaw,pitch,altura:Y-1.624,lente:p.lente},0,eco);
   b.clearRect(0,0,W,H);
   for(const s of [-1,1])for(const z of [-8.2,8.2]){
     if(!v.visivel(s*5.4,-2.5,z,4.7))continue;
     const col=s>0?ice:amber;
     v.solo(2.25*s,z-1.3,8.21*s,z+1.3,-4.9,'#101b37ad');
     for(let j=0;j<5;j+=eco?2:1){
       const x=s*(2.85+1.19*j);
       v.linha([[x,-4.84,z-1.3],[x,-4.84,z+1.3]],col,.067,.87)
     }
     for(const x of [3.72*s,7.38*s]){
       if(!v.visivel(x,-2.52,z,2.74))continue;
       v.caixa(x,-5.03,z,.44,5.03,.44,'#172237','#0a1830','#0a1629');
       // Fita interior; na face frontal há outra, mais estreita.
       if((X-x)*s<-.21)v.linha([[x-.21*s,-.35,z],[x-.21*s,-4.84,z]],col,.076,.98);
       if(Z<z-.21)v.linha([[x,-.34,z-.214],[x,-4.84,z-.214]],col,.052,.76);
     }
   }
   if(v.visivel(6.2,-1.5,-3.5,3.6)){
     v.caixa(6.2,-1.07,-3.5,3.56,1.07,1.2,'#914964','#502d47','#2c3042');
     v.caixa(6.2,-3.02,-3.5,3.6,.34,1.75,'#513046','#562c44','#341c37');
     v.linha([[4.4,-2.68,-4.4],[8,-2.68,-4.4]],'#ffd0a2',.07,.9)
   }
   orrery(v,p,true);
   passos(v,p,angulo,montado,item);
   v.flush();
 }
 const alfa=ctx.globalAlpha;
 ctx.globalAlpha=alfa*peso*.36;
 const ini=max(0,Math.floor(H*r.horizon/h)-2);
 ctx.drawImage(b.canvas,0,ini,W,H-ini,0,ini*h/H,w,(H-ini)*h/H);
 ctx.globalAlpha=alfa;
}
function floor(r,p,angulo,montado,item){
 const {ctx:b,h,horizon}=r;
 const g=b.createLinearGradient(0,horizon,0,max(horizon+1,h+1));
 g.addColorStop(0,'#a5b3bc');g.addColorStop(.23,'#63768a');g.addColorStop(.7,'#30445e');g.addColorStop(1,'#22344a');
 r.tapete(-18.7,-15.7,18.7,15.7,g);
 porcelanato(r,p,angulo,montado,item);
 for(let z=-15;z<16;z+=1.5)r.tapete(-18.38,z,18.38,z+.024,'#070d20a0');
 for(let x=-18;x<19;x+=2)r.tapete(x,-15.35,x+.026,15.35,'#070d20a0');
 for(const [q,cor] of sombra)r.piso(q,cor);
 for(let side of [-1,1]){
   const x=side*2.7;
   r.tapete(x-.33,-14.9,x+.33,14.9,side===1?'#5af9f120':'#ffbd7521');
   r.tapete(x-.16,-14.9,x+.16,14.9,'#111b30');
   r.tapete(x-.048,-14.9,x+.048,14.9,side===1?ice:'#ffcf96');
   for(let z=-14;z<15;z+=2){
     r.tapete(x-.15,z,x+.15,z+.12,'#22203b');
     r.tapete(x+side*.42,z-.18,x+side*.46,z+.2,'#ffd3b1a0');
   }
   for(let z of [-1.35,1.35])r.tapete(3.3*side,z,16*side,z+.06,side===1?ice:'#ffcf96')
 }
 reflexos(r);
 for(let [x,z,d,col] of [[0,0,3.6,'#214160'],[-10,0,3.8,'#f2929322'],[11,0,3.8,'#51ffb923']]){
   const q=[];
   for(let i=0;i<40;i++)q.push([x+d*cos(i*tau/40),0,z+d*sin(i*tau/40)]);
   r.piso(q,col);
 }
 ring(r,0,.01,0,3.6,3.6,.044,ice);
 ring(r,0,.01,0,3.25,3.25,.025,'#9187c7');
 ring(r,0,.01,0,2.3,2.3,.046,'#8376bc');
 ring(r,0,.01,0,1.8,1.8,.023,'#efb69e');
 for(let i=0;i<24;i++){
   const a=i*tau/24,m=cos(a),n=sin(a);
   r.linha([[m*2.48,.02,n*2.48],[m*3.04,.02,n*3.04]],i%3?'#584e74':ice,.05);
 }
}
export function destino(r,p,goal){
 if(goal){
   ring(r,goal.x,.04,goal.z,.35,.35,.06,ice,16);
   ring(r,goal.x,.04,goal.z,.52+.04*sin(p.t*6),.52+.04*sin(p.t*6),.02,ice,20);
   r.luz(goal.x,.04,goal.z,2,ice,.67,.38);
 }
}
function rails(r){
 for(let [x,z,u,v,n] of [[-18.4,15.4,2.3,0,16],[-18.4,-15.4,2.3,0,16],[-18.4,-15.4,0,2.2,14],[18.4,-15.4,0,2.2,14]]){
   for(let i=0;i<n;i++,x+=u,z+=v){
     if(z>15&&u>0&&(i>=6&&i<=9||i>=11&&i<=13))continue;
     if(!r.visivel(x+u*.5,.6,z+v*.5,1.43))continue;
     r.parede(x,z,x+u,z+v,.11,1.17,'#7bfffa30');
     r.parede(x,z,x+u,z+v,.06,.28,'#16273d');
     r.linha([[x,0,z],[x,1.21,z]],'#101833',.074);
     r.linha([[x,1.17,z],[x+u,1.17,z+v]],'#9ffff5',.054);
     r.linha([[x,.29,z],[x+u,.29,z+v]],'#5b96a8',.03);
     r.linha([[x+u*.5,.54,z+v*.5],[x+u*.54,.73,z+v*.54]],'#fff7ec6b',.028);
   }
 }
}
// Balcão coberto da feira. O visitante alcança o lado sul pelo corredor livre.
function feira(r){
 const x=6.2,z=-3.5;
 if(!r.visivel(x,1.6,z,2.96))return;
 r.caixa(x,0,z,3.42,.98,1.15,'#b57262','#4f2945','#202537');
 r.caixa(x,.98,z,3.6,.09,1.32,'#ffa379','#d57664','#b15767');
 for(const side of [-1,1]){
   r.caixa(x+side*1.62,.88,z,.112,1.96,.15,'#907177','#19223d');
   r.linha([[x+side*1.62,1.04,z-.091],[x+side*1.62,2.77,z-.091]],amber,.04);
 }
 for(let i=0;i<8;i++){
   const u=x-1.575+i*.45,d=i%2?iris:amber;
   r.caixa(u,1.07,z,.26,.35+sin(i*2.4)*.09,.34,d,'#6c355e','#384664');
   r.luz(u,1.39,z,.75,d,.61);
   r.caixa(u,2.68,z,.45,.34,1.75,'#ac6179','#4c2640','#271e37');
   r.linha([[u-.225,2.68,z-.9],[u+.225,2.68,z-.9]],amber,.046);
 }
 r.placa(x,2.86,z-.92,'F E I R A',.25,'#fff9d5');
 r.luz(x,2.68,z-.94,4.71,amber,.46,.5);
}
export const blocos=[];
for(let s of [-1,1])for(let z of [-8.2,8.2]){
 for(let x of [3.72,7.38])blocos.push([x*s-.21,z-.21,x*s+.21,z+.21]);
}
for(let X of [9,14])for(let Z of [-5.9,5.9])blocos.push([X-1.63,Z-1.02,X+1.63,Z+1.02]);
for(let X of [-10,10])for(let Z of [-11.4,11.4])blocos.push([X-2.1,Z-.48,X+2.1,Z+.48]);
blocos.push([4.49,-4.08,7.91,-2.92]);
function frame(r){
 for(let s of [-1,1])for(let z of [-8.2,8.2]){
   for(let a of [3.72,7.38]){
     const x=a*s;
     if(!r.visivel(x,2.5,z,2.6))continue;
     r.caixa(x,0,z,.42,5.05,.42,'#536078','#1b2540','#131830');
     r.caixa(x,0,z,.52,.23,.52,'#647386','#15182d');
     const col=s>0?ice:amber;
     r.linha([[x-.21*s,.35,z],[x-.21*s,4.84,z]],col,.076);
     r.linha([[x,.34,z-.214],[x,4.84,z-.214]],col,.052);
     r.luz(x,.28,z,3.9,col,.34,.42);
     if(!r.eco&&hypot(r.X-x,r.Z-z)<11){
       const y=r.Z<z?z-.219:z+.219;
       for(const h of [.31,3.9]){
         r.parede(x-.198,y,x+.198,y,h,h+.044,'#96aac5')
       }
       r.linha([[x+.139*s,.37,y],[x+.139*s,4.82,y]],'#677b93',.018);
       r.linha([[x-.121*s,.37,y],[x-.121*s,4.82,y]],'#435978',.022);
     }
     r.luz(x,4.7,z,2.4,col,.29);
   }
   for(let i=0;i<5;i++){
     const x=(2.85+i*1.19)*s;
     r.caixa(x,4.9,z,1.2,.31,2.6,'#303459','#1b2946','#101329');
     r.linha([[x,4.84,z-1.3],[x,4.84,z+1.3]],s>0?ice:amber,.054)
   }
 }
}
// Estrelícias de Mirante. As raízes, a curva e a direção de cada lâmina
// ficam fixas em metros. A versão econômica troca nervuras por duas faces.
const canteiros=[];
for(const X of [9,14])for(const Z of [-5.9,5.9]){
 const rnd=random(804+10*X+100*Z),sentido=Z<0?-1:1;
 const mudas=[];
 const cores=[['#23605c','#398460'],['#327562','#7dab71'],['#296955','#5d9d73'],['#154f52','#428775']];
 for(const [u,v,altura,raio,n] of [[.46,.23,1.36,1.23,10],[-.77,.18,.65,.89,8],[.99,-.38,.38,.69,7],[-.19,-.51,.11,.61,6],[-1.12,-.5,.08,.52,5]]){
   const x=X+u+(rnd()-.5)*.22,z=Z+v*sentido+(rnd()-.5)*.23;
   const base=[x,.71,z],nexo=[x+(rnd()-.5)*.21,.72+altura,z+.12];
   const folhas=[];
   for(let i=0;i<n;i++){
     const a=i*2.39996+X+Z+u,g=cos(a),s=sin(a),tam=raio*(.71+rnd()*.38);
     const largo=tam*(.15+.08*rnd()),rise=tam*(.39+sin(i*1.9)*.35);
     const at=(t,y,d)=>[nexo[0]+tam*g*t+s*d,nexo[1]+y,nexo[2]+tam*s*t-g*d];
     const ponta=at(1,rise-.26*tam,0),vinco=at(.53,rise+.09*tam,0);
     const ramo=nexo.map((v,j)=>v+(vinco[j]-v)*.34);
     const lado=l=>[at(.34,rise*.73,l*largo*.66),at(.56,rise+l*.048,l*largo),at(.8,rise-.067*tam,l*largo*.64)];
     const curva=at(.79,rise-.009*tam,0);
     folhas.push({ramo,vinco,ponta,curva,esq:lado(-1),dir:lado(1),cor:cores[(i+~~(rnd()*3))%4]})
   }
   mudas.push({base,nexo,folhas,raio})
 }
 canteiros.push({X,Z,mudas});
}
function garden(r,p){
 for(const {X,Z,mudas} of canteiros){
   if(!r.visivel(X,1.7,Z,3.1))continue;
   r.caixa(X,0,Z,3.21,.59,2.02,'#44525a','#334254','#26384d');
   r.caixa(X,.59,Z,3.26,.08,2.04,'#b6c9bc','#91b0a1','#65888f');
   r.caixa(X,.68,Z,3.09,.04,1.91,'#29443b');
   const d=hypot(r.X-X,r.Z-Z),perto=d<(r.eco?5.8:9),det=perto&&!r.eco;
   if(perto)for(const s of [-1,1]){
     r.parede(X-1.37,Z+s*1.013,X+1.37,Z+s*1.013,.4,.44,'#79978f');
   }
   for(const {base,nexo,folhas,raio} of mudas){
     if(!r.visivel(...nexo,raio+.19))continue;
     const [x,y,z]=nexo;
     if(hypot(r.X-x,r.Z-z)<.58)continue;
     r.linha([base,nexo],'#486144',.057);
     if(perto&&raio>.6)r.linha([[base[0]-.025,base[1],base[2]],[x-.025,y,z]],'#739461',.018);
     const n=perto?folhas.length:d<19?5:3;
     for(let i=0;i<n;i++){
       const {ramo,vinco,ponta,esq,dir,cor,curva}=folhas[i];
       if(!perto){
         r.face([nexo,esq[1],esq[2],ponta,curva,vinco],cor[0]);
         r.face([nexo,dir[1],dir[2],ponta,curva,vinco],cor[1]);
         continue
       }
       // Movimento só nas pontas. A silhueta não muda com a taxa de quadros.
       const vento=p.reduzido||r.eco?0:.037*sin(p.t*1.62+i+z);
       const fim=vento?[ponta[0]+vento,ponta[1]+vento*.6,ponta[2]]:ponta;
       r.face([ramo,...esq,fim,curva,vinco],cor[0]);
       r.face([ramo,...dir,fim,curva,vinco],cor[1]);
       r.linha([nexo,ramo],'#446e49',.026);
       if(det&&raio>.7)r.linha([ramo,vinco,curva,fim],'#b9d8869f',.008)
     }
     if(raio>.62){
       const u=x-.19,v=z+.14,h=y+.52*raio;
       r.linha([nexo,[u,h,v]],'#527857',.023);
       r.face([[u-.21,h+.11,v-.09],[u,h-.056,v],[u+.19,h+.06,v+.04],[u,h+.08,v]],'#d46535');
       for(let j=0;j<3;j++){
         r.face([[u-.086,h,v],[u+.04,h+.02,v],[u+.22*j-.14,h+.26-.04*j,v+.13*(j-1)]],j===1?'#ffe7a9':'#ff994d')
       }
     }
   }
 }
 for(let X of [-10,10])for(let Z of [-11.4,11.4]){
   r.caixa(X,.18,Z,4.18,.35,.94,'#ce8d67','#664265','#35243a');
   for(let j of [-1.57,1.57])r.caixa(X+j,0,Z,.3,.22,.72,'#4a4456','#202535');
   for(let j=-4;j<=4;j++)r.linha([[X+j*.45,.54,Z-.46],[X+j*.45,.54,Z+.46]],'#614449',.024)
 }
}
function orrery(r,p,reflexo=false){
 // A peça e a imagem virtual têm a mesma geometria e o mesmo relógio.
 const sinal=reflexo?-1:1;
 if(!r.visivel(0,4.33*sinal,0,4))return;
 const t=p.t||0,n=reflexo?(r.eco?20:32):44;
 for(let j=0;j<3;j++){
   const q=[],tilt=j===0?.43:j===1?-.38:.02,rot=t*.27+j*.84;
   const c=cos(rot),s=sin(rot);
   for(let i=0;i<=n;i++){
     const a=i*tau/n,u=cos(a)*(3.25-.42*j),v=sin(a)*(3.25-.42*j);
     q.push([u*c-v*s,sinal*(4.52+tilt*u),u*s+v*c]);
   }
   if(reflexo){
     r.face(q,null,['#87ebd6','#ff9066','#74a4dd'][j],max(.84,r.f*.087/max(2,hypot(r.X,r.Z))));
     continue
   }
   contorno(r,q,r.ponto(0,4.52,0),3.8,j===0?'#579996':j===1?'#e78a66':'#5d81ba',.086);
   for(let i=0;i<44;i+=11)r.luz(...q[i],1.34,j?rose:ice,.31)
 }
 for(let i=0;i<12;i+=reflexo&&r.eco?2:1){
   const a=i*tau/12+t*.18,x=2.47*cos(a),z=2.47*sin(a),y=3.79+.3*sin(t*1.4+i*2);
   r.linha([[x,sinal*y,z],[x,sinal*4.52,z]],i%2?'#ffc2bd':ice,.048,reflexo ? .8 : .6);
   if(!reflexo)r.luz(x,y,z,.77,i%2?amber:ice,.6)
 }
 if(reflexo)return;
 r.luz(0,4.22,0,3.8,iris,.23,.72);
 r.luz(0,.14,0,5,iris,.3,.21);
}
export function cidade(){
 const k=(Math.min(innerWidth,innerHeight)<=600||navigator.deviceMemory<=4)?.5:1;
 const tex=[atmosfera(k),skyline(336,false,k),skyline(654,true,k)];
 return {
   fundo:(r,p)=>backdrop(r,p,tex),
   praca(r,p,angulo,montado,item){
     if(!r.visivel(0,1,0,23))return;
     if(r.Z>53){
       r.tapete(-18.7,-15.7,18.7,15.7,'#342b4f');
       for(const k of [-1,1]){
         r.tapete(k*2.64,-15.6,k*2.76,15.6,k>0?ice:amber);
         r.linha([[k*18.4,1.17,15.4],[k*3.67,1.17,15.4]],ice,.06);
         for(let i=-14;i<16;i+=3){
           r.tapete(3*k,i,18.4*k,i+.04,'#655675');
           r.tapete(2.61*k,i,2.81*k,i+.22,'#695575')
         }
       }
       ring(r,0,.01,0,3.6,3.6,.044,ice,24);
       orrery(r,p);
       feira(r);
       for(const s of [-1,1])for(const z of [-8.2,8.2]){
         r.caixa(s*3.72,0,z,.42,5,.42,ice,'#2b3a59');
         r.caixa(s*7.38,0,z,.42,5,.42,ice,'#2b3a59');
         r.linha([[s*3.72,5,z],[s*7.38,5,z]],s>0?ice:amber,.1);
       }
       return;
     }
     floor(r,p,angulo,montado,item);rails(r);feira(r);frame(r);garden(r,p);orrery(r,p);
   }
 }
}
