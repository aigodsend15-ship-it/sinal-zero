// Atlas gerado uma vez. Iluminação de vitrines, letreiros e fachadas já incorporada.
import {tela,semente} from './prisma.js';
const cor=(c,h,x,y,w,l)=>{c.fillStyle=h;c.fillRect(x,y,w,l)};
const fod=(c,w,h,pares)=>{
 const g=c.createLinearGradient(0,0,0,h);
 for(const [a,b] of pares)g.addColorStop(a,b);
 cor(c,g,0,0,w,h)
}
function halo(c,x,y,l,t,c0,c1,c2){
 c.save();c.translate(x,y);c.scale(l,t);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,c0);g.addColorStop(.36,c1);g.addColorStop(1,c2);
 cor(c,g,-1,-1,2,2);c.restore();
}
function texto(c,msg,x,y,font,cor,l,w){
 c.save();c.textAlign='center';c.textBaseline='middle';c.font=font;c.fillStyle=cor;
 if(l){c.shadowBlur=l;c.shadowColor=cor;c.fillText(msg,x,y,w)}
 c.fillText(msg,x,y,w);c.restore()
}
function linha(c,x,y,x1,y1,co,l=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=co;c.lineWidth=l;c.stroke()
}
function mancha(b,r,n,w,h){
 for(let i=0;i<n;i++)cor(b,r()>.45?'#f5e8db12':'#04091735',r()*w,r()*h,1+r()*3,.8+r()*3)
}
const gel='#6effed',sol='#ff895f',rosa='#ff4f85',ouro='#ffd387',ceu='#75c7ff';
// Faixa habitada. Luz de cozinha, jardim suspenso e um corredor técnico
// têm ritmos diferentes; a torre não repete o mesmo módulo do chão ao topo.
function moradia(b,id,tonal,r){
 const placa=(x,y,w,h,k)=>cor(b,k,x,y,w,h);
 const fio=(x,y,u,v,k,l=2)=>linha(b,x,y,u,v,k,l);
 const sombra='#081323',aco='#304960',mar='#548a95';
 for(let i=0;i<6;i++){
   const y=54+i*120+(i%2?10:0),x=(id*79+i*131)%165+5;
   const tint=i%3===1?tonal:ouro;
   placa(x-2,y-9,193,75,'#020916cf');
   placa(x,y-8,187,6,aco);
   const a=(i+id)%4;
   if(a===2){
     // Exaustores, escotilhas e pequenas luzes de inspeção.
     for(let h=0;h<4;h++){
       const u=x+2+h*46;
       placa(u,y+1,42,39,aco);placa(u,y+2,42,2,mar);
       b.beginPath();b.arc(u+21,y+21,15,0,7);b.fillStyle=sombra;b.fill();
       for(let m=-2;m<3;m++)placa(u+9,y+20+m*4,24,1.8,aco);
     }
   }else{
     for(let n=0;n<3;n++){
       const u=x+n*61+4,acesa=n===a||r()>.61;
       placa(u,y+3,55,41,acesa?tint+'99':'#16374a');
       placa(u,y+3,55,8,'#141f365e');
       placa(u+37,y+2,13,42,'#091c34a1');
       placa(u+29,y+1,2,44,sombra);
       if(acesa){
         fio(u+13,y,u+13,y+13,sombra);
         placa(u+6,y+13,14,3,'#ffebc9');
         halo(b,u+13,y+17,32,36,'#fffbe492',tint+'50',tint+'00');
         placa(u+8,y+36,32,5,sombra);
         if(n!==a){
           placa(u+23,y+23,19,12,sombra);placa(u+25,y+25,15,8,ceu);
         }else{
           b.beginPath();b.arc(u+21,y+23,4,0,7);b.fillStyle=sombra;b.fill();
           placa(u+16,y+27,11,14,sombra)
         }
       }
     }
   }
   placa(x-3,y+42,194,12,'#172d40');placa(x-3,y+43,194,2,mar);
   placa(x+7,y+53,77,2,tonal+'bd');
   placa(x,y+28,188,16,'#235b7c55');
   for(let n=0;n<=8;n++)placa(x+23.4*n,y+27,2,19,sombra);
   placa(x,y+26,190,3,sombra);placa(x,y+26,190,1,'#8db6bf');
   if(a!==2)for(let j=0;j<5;j++){
     const u=x+(i%2?110:0)+j*13;
     for(let k=-2;k<=2;k++){
       const v=y+17+r()*22;
       fio(u,y+43,u+k*5,v,k%2?'#205553':'#428877',5);
       fio(u,y+43,u+r()*10,y+47+r()*19,'#163739',4);
     }
   }
 }
 const x=40+id*73;
 for(let n=0;n<2;n++){
   const u=x+12*n;
   placa(u,0,10,720,sombra);placa(u+1,0,5,720,n?aco:'#614442');placa(u+1,0,2,720,n?mar:'#e5a3708a');
   for(let j=18;j<720;j+=52)placa(u-2,j,14,5,'#0c1b2c')
 }
}
function predio(id,perto){
 const w=perto?384:192,h=perto?720:480,im=tela(w*.75,h*.75),b=im.getContext('2d'),r=semente(612+id*321);
 b.scale(.75,.75);
 const tonal=[ceu,gel,ouro,rosa,'#ca9aff'][id%5],janelas=perto?10:7;
 fod(b,w,h,[[0,'#193349'],[.47,'#102135'],[1,'#151d2b']]);
 for(let i=0;i<janelas;i++){
   const x=i*w/janelas;
   cor(b,'#00091387',x+2,0,w/janelas-4,h);
   cor(b,'#4572856b',x+2,0,1,h);
   if(r()>.5)cor(b,'#b2fbff09',x,0,w/janelas,h);
 }
 const fh=perto?40:26;
 for(let y=0;y<h;y+=fh){
   const luz=r()>.78;
   cor(b,'#07111ebf',0,y,w,6);cor(b,'#6bb2c52e',0,y+6,w,1.5);
   for(let i=0;i<janelas;i++){
     const x=i*w/janelas+4,l=w/janelas-7,u=r();
     const t=u>.95?ouro:u>.7?tonal:'#7bc2db';
     if((u>.62&&luz)||u>.85){
       cor(b,t+(r()>.6?'9d':'55'),x,y+8,l,fh*.63);
       cor(b,t+'ee',x+1,y+8,l-2,2);
       if(r()>.72)cor(b,'#1b1a2cb0',x+3,y+11,l/2,fh*.52);
       if(r()<.62)for(let k=0;k<3;k++)cor(b,'#081e306c',x,y+11+k*4,l,2);
     }else cor(b,r()>.5?'#79b5d719':'#0f223a',x,y+8,l,fh*.7);
     if(r()>.63)cor(b,'#092338a1',x+l*.54,y+6,2,fh*.7);
     if(r()>.9)cor(b,'#95ffff21',x+2,y+9,1,r()*100+23);
   }
   if(r()>.74){cor(b,'#020711',0,y+1,w,6);cor(b,tonal+'77',0,y+1,w,1)}
 }
 for(let i=0;i<3;i++){const x=(r()>.5?1:-1)*r()*144+w*.48;cor(b,'#071526',x,0,3,h);cor(b,'#93e5ff3c',x+3,0,2,h)}
 if(perto){
   moradia(b,id,tonal,r);
   const x=id%2?29:w-88,y=85+id%4*65;
   cor(b,'#050c1a',x-4,y-6,73,290);cor(b,tonal+'77',x,y,64,280);
   cor(b,'#102033',x+2,y+2,60,276);
   const label=['L U M E N','N E X O','V O L T','A U R A','E C O'][id%5].replaceAll(' ','');
   for(let i=0;i<label.length;i++)texto(b,label[i],x+32,y+35+i*51,'bold 43px sans-serif',tonal,13,52);
   cor(b,tonal,x+4,y+270,55,4);
   halo(b,x+40,y+130,148,210,tonal+'39',tonal+'14',tonal+'00');
 }
 mancha(b,r,w*3,w,h);return im;
}
function panorama(){
 const W=3328,H=960,a=tela(W*.75,H*.75),b=a.getContext('2d'),r=semente(3327);
 b.scale(.75,.75);
 fod(b,W,H,[[0,'#050d20'],[.33,'#0c223d'],[.65,'#265471'],[.86,'#996878'],[1,'#fa9777']]);
 for(let i=0;i<1400;i++){const x=r()*W,y=100+r()*700;cor(b,'#b9f0ff82',x,y,1,1)}
 // Atmospheric layers taper to the same meridian. A pale eclipsed moon makes orientation tangible.
 const x=W*.555,y=581;
 halo(b,x,y,370,290,'#fbd5b9b0','#ebafbb32','#ff8f9b00');
 // O arco orbital some atrás do disco e volta à frente dele. Ele aponta
 // para a silhueta da cidade sem virar um marcador do jogo.
 const orbita=frente=>{
   b.save();b.translate(x,y);b.rotate(-.32);
   for(const raio of [130,143]){
     b.beginPath();b.ellipse(0,0,raio,raio*.18,0,frente?0:Math.PI,frente?Math.PI:Math.PI*2);
     b.strokeStyle=raio===130?'#ffdebabb':'#b8e5ef61';b.lineWidth=raio===130?1.7:1;b.stroke()
   }
   if(frente){
     cor(b,'#fffcdf',-106,13,9,3);halo(b,-102,14,28,15,'#ffdfba','#ffc49465','#ffbc9e00')
   }
   b.restore()
 };
 orbita(false);
 b.save();b.shadowColor='#ffd8b8';b.shadowBlur=33;
 b.beginPath();b.arc(x,y,70,0,Math.PI*2);b.fillStyle='#ffe1b5';b.fill();b.restore();
 b.beginPath();b.arc(x-12,y-4,64,0,Math.PI*2);b.fillStyle='#41526a';b.fill();
 orbita(true);
 // Elevadores de altitude e pistas duplas, distantes, recortadas pela névoa.
 const nevoa=semente(513);
 for(const [u,v] of [[312,633],[785,705],[1211,572],[1520,678],[2036,625],[2304,588],[2696,715],[2990,655]]){
   const k='#3d566e';
   cor(b,k,u-6,v-65,13,390);cor(b,'#ffaa8e',u+5,v-65,1.7,181);
   cor(b,k,u-20,v,42,360);cor(b,'#293956',u-20,v,17,360);
   for(let i=0;i<4;i++){
     const y=v+45*i,w=69+i*16;
     cor(b,k,u-w/2,y,w,18);cor(b,'#253552',u-w/2,y+13,w,7);
     cor(b,'#ffb390',u-w/2,y+2,w,2.5);
     for(let n=0;n<12;n++)cor(b,'#eafbff87',u-w/2+4+n*w/13,y+7,nevoa()*5,3);
   }
   for(let n=0;n<6;n++)cor(b,'#ade5ff58',u-15+n*6,v+8,2,215);
   cor(b,k,u-1,v-119,2,58);
   halo(b,u,v-118,22,19,'#ffd8a2','#ff706030','#ff706000');
   cor(b,'#fff6c8',u-2,v-119,4,3);
   halo(b,u,v+76,179,93,'#b4737346','#e4797425','#ffa17c00');
 }
 for(let i=0;i<360;i++){
   const x=r()*W,y=240+r()*550;halo(b,x,y,34+r()*220,2+r()*14,'#95c7d822','#95c7d814','#95c7d800');
 }
 for(let j=0;j<3;j++){
   let x=-12;
   while(x<W){
     const w=12+r()*j*15+r()*37,h=40+(r()**2)*154+j*22,y=H-h+j*40,t=r()>.58?sol:ceu;
     const v=['#42617c','#2c465f','#182f48'][j];
     cor(b,v,x,y,w,H-y);cor(b,v,x+w*.15,y-10,w*.6,10);
     if(r()>.65){
       const h=12+r()*58;
       cor(b,v,x+7,y-h,1,h);cor(b,'#ffa181',x+6,y-h,3,1.4);
       cor(b,t+'7a',x,y+3,2,78);
     }
     for(let k=0;k<14;k++)if(r()<.65)cor(b,t+'60',x+5+r()*w*.3,y+8+k*6,w*.48*r()+2,1.3);
     x+=w+1+r()*6;
   }
 }
 // Split into sectors so the renderer only copies the part of the sky in view.
 const faixas=Array.from({length:8},(_,i)=>{
   const w=a.width/8,h=a.height,t=tela(w,h);
   t.getContext('2d').drawImage(a,i*w,0,w,h,0,0,w,h);return t
 });
 return {width:a.width,height:a.height,faixas};
}
// As dez vitrines são pintadas no carregamento. A altura do letreiro considera
// o toldo 3D; as silhuetas mais importantes ficam na linha de visão da calçada.
function barraca(i,mercado){
 const a=tela(384,269),b=a.getContext('2d'),r=semente(15321+i*57+(mercado?911:0));
 b.scale(.75,269/358);
 const id=i+(mercado?5:0),nome=['NEON','BROTO','BENTO','CICLO','SOM','NORI','PAPEL','TERRA','MISO','AMORA'][id];
 const l=[ceu,gel,sol,'#ca99ff',gel,ouro,sol,rosa,ouro,sol][id],f=[gel,'#bbff92',ouro,ceu,'#ff739c',sol,ouro,gel,sol,rosa][id];
 const quente=mercado||i===2,base=quente?'#341f31':'#132736',tinta='#080f1d',marfim='#ffefd0';
 const cx=(x,y,w,h,k)=>cor(b,k,x,y,w,h);
 const fio=(x,y,u,v,k=tinta,n=2)=>linha(b,x,y,u,v,k,n);
 function oval(x,y,rx,ry,k,ang=0){
   b.beginPath();b.ellipse(x,y,rx,ry,ang,0,7);b.fillStyle=k;b.fill()
 }
 function forma(k,...p){
   b.beginPath();b.moveTo(p[0],p[1]);
   for(let j=2;j<p.length;j+=2)b.lineTo(p[j],p[j+1]);b.fillStyle=k;b.fill()
 }
 function anel(x,y,d,k,n=2){
   b.beginPath();b.arc(x,y,d,0,7);b.strokeStyle=k;b.lineWidth=n;b.stroke()
 }
 function ramo(x,y,t){
   for(let j=-3;j<=3;j++){
     const h=t*(.63+r()*.45),ang=j*.36,u=x+Math.sin(ang)*h,v=y-Math.cos(ang)*h;
     fio(x,y,u,v,'#8ab28a');
     oval(u,v,h*.18,h*.4,j%2?'#175253':'#398571',ang);
     fio(u,v,u+Math.sin(ang)*h*.37,v-Math.cos(ang)*h*.37,'#9ae4a4',1.6);
     if(j%3===0)oval(u,v-2,4,5,id===7?rosa:ouro)
   }
   forma(base,x-21,y-6,x+21,y-6,x+15,y+22,x-15,y+22);
   cx(x-23,y-9,46,7,'#ce7757');cx(x-14,y-2,4,23,'#ba6855')
 }
 function disco(x,y,d,k){
   oval(x,y,d,d,tinta);
   for(let j=1;j<5;j++)anel(x,y,d-j*d*.115,j===1?k:'#26405c',1.6);
   oval(x,y,d*.32,d*.32,k);oval(x,y,2,2,tinta)
 }
 // Luminárias de papel montadas na oficina e nas barracas da linha.
 function dobra(x,y,d,k){
   b.save();b.translate(x,y);b.rotate(-.13);b.scale(d,d);
   forma(k,-19,0,0,-17,19,0,0,17);
   forma('#fff9ddcd',-19,0,0,-17,3,0);
   forma('#12263a90',0,17,3,0,19,0);
   fio(0,17,0,25,k,2);b.restore()
 }
 fod(b,512,358,[[0,tinta],[.31,base],[.65,quente?'#ac5740':'#196279'],[.79,base],[1,tinta]]);
 for(let j=0;j<25;j++)cx(11+j*20,68,2,201,'#000b1c55');
 for(let j=0;j<8;j++)cx(12,108+j*20,488,1,'#09162746');
 halo(b,256,204,250,106,f+'9b',f+'4c',f+'00');
 // Letreiro baixo. Na estufa, o vão da porta fica livre.
 const jardim=id===7;
 cx(0,0,512,88,tinta);cx(0,83,512,6,l+'87');
 for(let j=0;j<16;j++)cx(16+j*31,86,29,10+8*(j%2),l+'47');
 // A faixa superior aparece ao inclinar a câmera ou na galeria sem toldo.
 // A tinta lascada e as emendas mantêm a série no mesmo quarteirão.
 const metal=quente?'#613e43':'#215061';
 for(let n=0;n<3;n++){
   const x=n*168+5;
   cx(x,13,164,61,base);cx(x,13,164,3,metal);
   if((n+id)%3===1){
     for(let i=0;i<7;i++)cx(x+8,20+i*7,147,4,tinta);
   }else{
     fio(x+2,15,x+58,74,tinta,8);
     fio(x+162,15,x+106,74,tinta,8);
     cx(x+77,15,7,57,tinta);cx(x+79,15,1,57,metal);
   }
 }
 cx(0,50,512,4,tinta);cx(0,50,512,1,metal);
 for(const x of [25,415]){
   cx(x,56,72,10,tinta);cx(x+5,58,62,3,l+'d3');
   halo(b,x+35,63,73,27,l+'51',l+'18',l+'00')
 }
 // Bandejas de cabos, pequenos isoladores e vidro com duas temperaturas.
 for(const x of [22,457]){
   cx(x,82,33,180,tinta+'96');
   for(const u of [x+4,x+14,x+22]){
     cx(u,90,6,168,metal);cx(u+2,90,2,168,l+'53');
   }
   for(const y of [105,171,234])cx(x,y,31,6,tinta)
 }
 const lateral=b.createLinearGradient(0,0,512,0);
 for(const [x,k] of [[0,tinta+'be'],[.17,tinta+'20'],[.55,f+'10'],[.74,l+'25'],[1,tinta+'b3']])lateral.addColorStop(x,k);
 cx(0,88,512,174,lateral);
 const varal=(x,y,w,caida,k)=>{
   b.beginPath();b.moveTo(x,y);b.quadraticCurveTo(x+w*.5,y+caida*2,x+w,y);b.strokeStyle=k;b.lineWidth=3;b.stroke()
 };
 varal(22,90,468,44,tinta);varal(12,82,421,42,tinta);
 if(!jardim&&id!==5){
   for(const x of [67,362]){
     cx(x,117,83,6,tinta);cx(x+3,119,75,2,l+'92');
     for(let j=0;j<6;j++)cx(x+2+j*13,108,10,7,metal);
   }
 }
 if(jardim){
   for(let j=0;j<5;j++){
     const ang=j*Math.PI*.4;
     oval(110+17*Math.sin(ang),125-17*Math.cos(ang),7,15,l,ang)
   }
   oval(110,125,5,5,marfim)
 }else{
   cx(151,93,210,53,metal);cx(153,95,206,47,tinta);cx(170,140,172,2,l);
   for(const x of [158,352])for(const y of [101,136])oval(x,y,2,2,marfim);
   texto(b,nome,256,119,'bold 39px sans-serif',l,9,187)
 }
 for(const x of [36,476]){
   fio(x,82,x,146);
   oval(x,152,15,29,f);halo(b,x,147,54,62,f+'8f',f+'3c',f+'00');
   for(let k=0;k<8;k++)cx(x-14,130+k*6,28,1.5,'#34022d61');
   cx(x-9,180,18,5,tinta);fio(x,185,x,201,l,3)
 }
 if(id===0){
   // Oficina do letreiro da linha, com tubos sobre a bancada.
   b.save();b.shadowColor=f;b.shadowBlur=8;
   texto(b,'07',257,193,'bold 77px monospace',l,4,111);
   for(const x of [140,340]){
     for(let i=0;i<3;i++){
       const u=x+18*i;fio(u,173,u+14,196,f,4);fio(u+14,196,u,219,l,4)
     }
   }
   b.restore();
   dobra(91,227,.77,ouro);
   for(let i=0;i<3;i++)anel(410,228,8+i*6,i===1?sol:tinta,4)
 }else if(id===1||jardim){
   for(let j=0;j<6;j++){
     const u=87+65*j;
     if(jardim&&j>1)continue;
     if(j===0||j===5){fio(u,90,u,154);ramo(u,169,27)}
     ramo(u,238,38+26*r())
   }
   if(jardim){
     for(let j=0;j<4;j++)dobra(477-j*29,200+22*Math.cos(j*1.3),.6,ouro);
     ramo(397,240,51);
   }
 }else if(id===3){
   // Oficina: quadro preso por duas alças, rodas raiadas e ferramentas.
   for(const u of [186,330]){
     fio(u,88,u,177,tinta,4);
     for(let j=0;j<12;j++)fio(u,218,u+36*Math.cos(j*.524),218+36*Math.sin(j*.524),f+'8a',1.6);
     anel(u,218,38,tinta,11);anel(u,218,36,f,2.5)
   }
   for(const [x,y,u,v] of [[186,218,224,164],[186,218,250,220],[225,164,250,220],[225,164,304,163],[250,220,304,163],[296,147,330,218],[206,159,232,159],[296,147,316,147]]){
     fio(x,y,u,v,tinta,9);fio(x,y,u,v,l,4)
   }
   anel(250,220,12,marfim,3);fio(250,220,261,235);cx(252,234,17,4,tinta);
   for(let j=0;j<4;j++){
     const u=397+j*14;fio(u,177,u,222-j*6,tinta,5);anel(u,174,5,marfim,3)
   }
   for(let j=0;j<4;j++)oval(91,252-j*11,42,8,tinta)
 }else if(id===4){
   for(let j=0;j<5;j++){
     const x=85+j*86,y=171+j%2*27;
     if(j!==2)disco(x,y,33,j%2?l:f);
     for(let k=0;k<10;k++){
       const u=x-41+k*8,v=236+r()*10;
       cx(u,v,6,30,[l,f,ouro,base,tinta][k%5]);cx(u,v+4,6,3,tinta)
     }
   }
   disco(256,201,54,ouro)
 }else if(id===6){
   for(let j=0;j<6;j++){
     const x=430-j*66,y=175+Math.sin(j*1.54)*24+j*3;
     fio(x,94,x,y,f+'be',1.5);dobra(x,y,.56+j*.134,[marfim,l,f][j%3])
   }
   for(let j=0;j<22;j++)cx(233+(j%3)*52+r()*9,258-Math.floor(j/3)*4,59,4,[marfim,l,f,gel,base][j%5]);
   cx(411,227,32,34,base);for(let j=0;j<4;j++)fio(418+j*5,235,401+j*14,204,tinta,4)
 }else if(id===9){
   for(let j=0;j<4;j++){
     const x=43+j*108,k=[ouro,'#93c885',sol,rosa][j];
     for(let n=0;n<4;n++)for(let m=0;m<6-n;m++){
       const u=x+9+m*16+n*8,v=224-n*15+r()*5-(j%2)*21;
       oval(u,v,9,10,base);oval(u-1,v-1,8,9,k);oval(u-4,v-6,2,2,marfim,.6);if(m%2)oval(u+4,v-11,6,3,'#143a39',-.7)
     }
     for(let n=0;n<3+j%2*2;n++)cx(x,224+n*14-j%2*21,102,12,'#543040');
     cx(x,224-j%2*21,102,3,ouro)
   }
 }else{
   // Três balcões: refeições com senhas, cozinha de algas e casa de chá.
   const cha=id===8;
   for(const y of [188,231]){
     cx(48,y,416,6,base);
     for(let j=0;j<15;j++){
       const u=57+j*27,h=15+r()*15;
       cx(u,y-h,16,h,tinta+'bf');cx(u+2,y-h+6,13,7,j%2?f:l);
       cx(u+4,y-h+8,8,2,base);cx(u+1,y-h,2,h,marfim+'86');
       cx(u+4,y-h-5,6,6,tinta)
     }
   }
   if(id===5)for(const x of [58,108,356,406]){
     cx(x,91,46,69,'#1f3741');anel(x+23,126,13,ouro,3);
     cx(x,151,46,2,ouro)
   }
   if(id===2)for(let j=0;j<9;j++){
     const x=62+j*11;cx(x,97,10,31+r()*21,marfim);cx(x+3,101,3,19,sol)
   }
   const u=cha?291:id===2?318:166,pele=cha?'#af6545':id===2?'#f5ac76':'#c77c56';
   const roupa=cha?'#325751':id===2?base:'#182337';
   b.save();b.translate(u,0);
   cx(-6,208,13,17,pele);
   forma(pele,-19,180,12,184,11,204,-10,215,-18,213,-19,203,-24,202,-20,197);
   oval(-14,195,2,2,tinta);fio(-18,208,-14,207,base,1.5);
   oval(1,182,23,10,tinta);oval(13,195,13,20,tinta);
   if(cha){
     cx(-20,161,44,24,marfim);oval(2,162,22,5,ouro);
     oval(-6,208,11,4,tinta,.2);anel(-15,195,6,ouro)
   }else if(id===5){
     oval(4,176,24,14,'#684141');cx(-23,182,49,5,marfim)
   }else{
     oval(17,170,11,11,tinta);cx(-23,178,47,5,marfim)
   }
   oval(1,198,4,6,pele);oval(3,204,2,2,ouro);
   oval(5,256,38,40,roupa);fio(-12,225,-39,246,roupa,15);
   fio(-39,246,-63,233,pele,10);oval(-63,232,7,6,pele);
   fio(-22,221,-10,263,l,5);fio(7,219,-8,262,l,4);
   forma('#793f3659',-8,196,-3,209,-8,215,4,212,2,192);
   fio(-18,191,-10,192,tinta,1.8);oval(-12,201,4,2,'#f174477e');
   forma('#0a0e1e5c',-17,212,-5,210,9,207,4,215,-5,218);
   fio(14,184,18,193,sol,2);fio(18,193,17,200,sol);
   if(id===2){anel(18,168,9,'#834747',2);fio(20,165,36,152,ouro)}
   if(id===5){cx(-22,179,46,2,sol);fio(22,184,37,201,marfim,4)}
   if(cha)for(let j=0;j<4;j++)cx(-15+9*j,166,3,15,'#b58160aa');
   fio(-32,239,-28,247,marfim,3);fio(-53,233,-58,243,'#793f36',3);
   fio(-64,232,-66,213,marfim);fio(-66,213,-69,232,ouro);
   fio(-11,219,3,230,marfim,3);fio(3,230,11,217,marfim,3);
   for(let n=0;n<3;n++)oval(6,237+n*9,2,2,marfim);
   cx(14,230,13,9,ouro);cx(16,232,9,3,tinta);
   fio(16,230,36,257,base,4);b.restore();
   for(const x of [85,226,409]){
     if(Math.abs(u-x)<65)continue;
     if(cha&&x===226){
       anel(x+17,237,12,ouro,5);oval(x,239,22,17,tinta);
       forma(tinta,x-18,249,x-36,222,x-27,223,x-7,236);
       oval(x,223,13,4,ouro);oval(x,218,4,4,tinta);
       cx(x-52,239,15,15,marfim)
     }else if(cha)ramo(x,236,28);
     else if(id===5){
       for(const u of [x-13,x+13]){
         forma(marfim,u-12,252,u,228,u+12,252);cx(u-5,242,10,11,tinta)
       }
       cx(x-28,253,56,6,ouro)
     }
     else{
       oval(x,243,34,20,tinta);oval(x,235,35,6,marfim);
       oval(x,235,30,4,sol);fio(x-9,236,x-31,204,ouro,3);
       for(let n=0;n<8;n++)oval(x+5*Math.sin(n),224-n*4,8,9,'#ffeac41e')
     }
   }
 }
 // O selo de cerâmica faz parte da prensa. O rádio está em um cartaz
 // serigráfico da papelaria. Nenhuma das pistas é um botão ou um prêmio.
 if(id===3){
   const c='#8adde3';
   cx(65,132,76,64,tinta);cx(69,135,67,54,metal);
   cx(73,139,60,46,c);cx(73,171,60,14,'#4d95a7');
   texto(b,'07',96,157,'bold 34px monospace',tinta,0,37);
   fio(123,138,116,153,'#98632f',4);fio(116,153,124,160,'#98632f',4);
   fio(124,160,116,183,ouro,3);fio(122,138,115,153,ouro,2);
   for(const x of [69,127])cx(x,129,9,12,base);
   // Cubos, corrente, refletor e bateria encaixada na barra.
   for(const x of [186,330]){
     anel(x,218,7,tinta,4);anel(x,218,4,marfim,2);
     b.beginPath();b.arc(x,218,44,-2.83,-1.01);b.strokeStyle=metal;b.lineWidth=6;b.stroke()
   }
   fio(186,210,250,208,tinta);fio(186,226,250,232,tinta);
   fio(290,181,265,206,tinta,13);fio(290,181,265,206,marfim,7);
   fio(290,181,285,186,l,7);cx(304,165,12,5,marfim);
   cx(206,153,27,6,tinta);cx(204,158,5,3,sol);
   cx(388,229,64,28,base);cx(387,229,66,5,sol);
   for(let j=0;j<3;j++)cx(392+j*23,234,6,12,tinta)
 }else if(id===6){
   b.save();b.translate(131,214);b.rotate(-.077);
   cx(-59,-38,118,80,tinta);cx(-56,-36,111,74,marfim);
   cx(-51,-30,101,62,'#1a354b');cx(-48,-28,96,14,'#367181');
   const c='#ffb54d';
   fio(-41,-10,-16,-31,c);cx(-43,-12,87,37,c);
   cx(-39,-7,79,28,tinta);
   for(let i=0;i<5;i++)cx(-35,-4+i*5,22,2.7,'#85a7af');
   cx(-10,-4,43,13,'#b1f5fe');texto(b,'107.7',11,3,'bold 15px monospace',tinta,0,41);
   oval(28,15,5,5,c);cx(-8,13,23,3,c);
   for(const x of [-45,23])cx(x,-41,22,11,'#edc675b8');
   b.restore();
 }else if(id===0){
   // Transformadores do letreiro e maletas de manutenção.
   for(const x of [79,352]){
     cx(x,131,81,29,tinta);cx(x+3,134,75,11,'#1b4654');
     for(let n=0;n<7;n++)cx(x+6+n*10,137,6,6,n===id?sol:f);
     varal(x+8,150,59,21,base);
   }
   for(const x of [127,255]){
     cx(x,238,115,21,tinta);cx(x+2,238,111,4,metal);
     for(let j=0;j<6;j++)cx(x+8+j*9,245,4,11,metal);
     cx(x+79,245,25,5,l);
   }
 }else if(id===1||jardim){
   // Gotejadores e marcadores de mudas.
   for(let n=0;n<5;n++){
     const x=n*66+112;
     if(jardim&&n>0&&n<4)continue;
     fio(x,249,x+8,214,marfim,3);cx(x,211,23,9,marfim);cx(x+5,214,14,3,base);
   }
   for(const x of [58,416]){
     cx(x,237,39,23,'#123142');cx(x+4,240,31,14,'#7bdae1');
     for(let n=0;n<3;n++)cx(x+7+n*8,243,5,9-n*2,tinta)
   }
 }else if(id===4){
   // Reflexo nas duas faces do vinil e braço do toca-discos.
   for(const [x,y,d] of [[85,171,31],[171,198,31],[256,201,50],[343,198,31],[429,171,31]]){
     for(const u of [-1,1])forma('#d2e7ff2a',x+u*d*.18,y-u*d*.25,x+u*d*.34,y-u*d*.88,x+u*d*.68,y-u*d*.67);
   }
   oval(320,150,11,11,tinta);anel(320,150,7,marfim,3);fio(320,150,317,212,tinta,9);
   fio(320,150,317,212,marfim,4);fio(318,211,292,229,marfim,4);fio(297,225,287,231,f,8);
   for(const x of [67,367])for(let n=0;n<8;n++)cx(x+9*n,227-(n*7%13),6,7+n*7%13,n%2?l:f);
 }else if(id===9){
   // Apartado de amostras, alças das caixas e folhas no balcão.
   for(let j=0;j<4;j++){
     const x=43+108*j,y=224-j%2*21;
     cx(x+32,y+5,36,7,tinta);
     for(const u of [x+5,x+91])cx(u,y+3,6,31,base);
     oval(x+31,257,11,3,'#469767',.19);oval(x+35,254,9,3,'#77c27a',-.81);
   }
 }
 // Profundidade de balcão, reflexos no vidro e montantes do quarteirão.
 cx(0,262,512,96,tinta);
 for(let j=0;j<20;j++)cx(8+j*25,272,23,64,quente?'#472334':'#1b3043');
 cx(3,262,506,9,base);cx(3,263,506,3,f);cx(4,279,504,2,l+'77');
 // Ladrilhos de oficina e madeira envernizada, com sombra sob a borda.
 if(id===9||id===4||id===0||id===6){
   for(let j=0;j<17;j++){
     const x=3+29*j,k=j%3?l:f;
     cx(x,290,27,37,k+'37');
     forma(tinta+'bf',x,290,x+14,306,x+27,290);
     forma(k+'88',x+1,327,x+14,310,x+26,327);
     cx(x+11,302,5,5,k+'b3');
   }
 }else{
   for(let j=0;j<20;j++){
     const x=10+j*25;
     cx(x,274,2,60,f+'2f');cx(x+9,324,4,3,tinta)
   }
 }
 const sombra=b.createLinearGradient(0,276,0,342);
 sombra.addColorStop(0,'#010a1ad1');sombra.addColorStop(.54,'#09111c0a');sombra.addColorStop(1,'#040a1896');
 cx(0,277,512,65,sombra);
 cx(6,335,500,3,metal);cx(10,340,492,3,tinta);
 for(const x of [15,468]){
   cx(x,286,25,50,tinta);cx(x+2,288,21,46,metal);cx(x+4,293,17,24,tinta);
   cx(x+7,313,11,2,l);cx(x+6,326,12,2,tinta);
 }
 const q=i%2?51:389;
 cx(q,293,76,36,base);
 for(let j=0;j<5;j++)cx(q+7,296+6*j,62,4,tinta);
 cx(q+64,320,5,3,l);
 if(id===2||id===5)for(let j=0;j<4;j++){
   const x=79+118*j;
   cx(x-4,299,8,48,tinta);oval(x,344,26,6,tinta);
   oval(x,298,30,10,tinta);oval(x,293,30,8,'#7d3541');cx(x-24,289,48,2,sol)
 }
 for(const x of [0,10,494,504]){
   cx(x,79,8,279,tinta);cx(x,78,2,264,l+'7c')
 }
 for(const x of [117,433])forma('#c3edff11',x,94,x+32,94,x-31,262,x-64,262);
 for(let k=0;k<33;k++)cx(r()*512,100+r()*141,1,6+r()*32,'#d7f5ff20');
 mancha(b,r,270,512,358);return a;
}
function placa(tipo){
 const a=tela(768,160),b=a.getContext('2d'),co=tipo?ouro:gel;
 cor(b,'#07111e',0,0,768,160);cor(b,co,0,0,768,5);cor(b,co,0,150,768,5);
 cor(b,co,10,13,138,129);
 texto(b,'07',78,80,'bold 90px monospace','#112639',0,122);
 texto(b,tipo?'MERCADO':'LUMEN',456,85,'bold 104px sans-serif',co,11,564);return a;
}
export function criarAtlas(){
 const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 return {ceu:panorama(),torres:serie(5,i=>predio(i,true)),longe:serie(5,i=>predio(i,false)),
   lojas:[serie(5,i=>barraca(i,false)),serie(5,i=>barraca(i,true))],placas:[placa(0),placa(1)]};
}
