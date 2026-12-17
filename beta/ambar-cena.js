// Píer da Linha 07. O horizonte é um panorama procedural, mas a roda,
// as janelas, as coberturas e os corredores estão em coordenadas do bairro.
import {layer,random,tau,limit} from './projecao.js?v=80ea9de2e00274';
import {bancos,floreiras,postes,lojas,pontos} from './ambar-planta.js?v=80ea9de2e00274';
import {mercado} from './ambar-feira.js?v=80ea9de2e00274';
const {sin,cos,abs,min,max,hypot,PI}=Math;
const mel='#ffb96e',rosa='#f9799d',menta='#83fbe6',mar='#141b34',branco='#fff1cd';
function panorama(){
 const w=4096,h=760,l=layer(w,h),rnd=random(807);
 const cores=[mel,rosa,menta,'#bdacff','#ffe8b2','#a5c8ff'];
 function box(x,y,u,v,c){l.fillStyle=c;l.fillRect(x,y,u,v)}
 for(let n=0;n<1500;n++)box(w*rnd(),rnd()*390,rnd()*1.8,1.4,'#feefcf77');
 for(let n=0;n<212;n++){
   const x=rnd()*w,y=80+310*rnd(),j=60+240*rnd();
   const g=l.createLinearGradient(x,y,x+j,y+4);
   g.addColorStop(0,'#ffa29900');g.addColorStop(.58,'#ffb89f36');g.addColorStop(1,'#ffb39900');
   box(x,y,j,1+4*rnd(),g)
 }
 // Três profundidades, com uma abertura no cais.
 for(let k=0;k<3;k++){
   for(let x=-10;x<w;){
     const d=~~(10+9*k+rnd()*(24+12*k)),t=~~((52+260*rnd())*(.92-.16*k)*min(1,.14+abs(x-w/2)*.0027));
     const y=408-t,col=cores[~~(rnd()*6)];
     const g=l.createLinearGradient(0,y,0,h);
     g.addColorStop(0,['#975a84','#543f6b','#212744'][k]);g.addColorStop(.46,'#141d40');g.addColorStop(1,'#09122d');
     box(x,y,d,h-y,g);box(x,y,d*.21,h-y,'#07173070');
     if(rnd()<.42){box(x+2,y-8,d*.48,8,'#30314c');box(x+6,y-22,1,18,'#171b33');box(x+5,y-22,3,2,'#ffab83')}
     for(let j=y+5;j<h;j+=4+k){
       const on=rnd()<.09;
       for(let a=x+2;a<x+d-3;a+=4+k){
         if(on||rnd()>.7)box(a,j,k+2,k===2?2:1,col+(on?'e4':rnd()<.5?'48':'89'))
       }
     }
     if(k>0&&rnd()<.52){
       box(x+d-5,y+3,2,t*.74,col);box(x+d-8,y+3,7,t*.74,col+'35');
       box(x,y+3,d-4,1.5,col)
     }
     x+=d+~~((2+8*k)*rnd())
   }
 }
 return l.canvas
}
function horizonte(r,p,torres){
 const {ctx:b,w,h,horizon:f}=r,u=r.f/650;
 const céu=b.createLinearGradient(0,f-640*u,0,f+222*u);
 for(const [y,c] of [[0,'#070e28'],[.26,'#1a2150'],[.43,'#544578'],[.56,'#cb6280'],[.66,'#ff9d68'],[.73,'#ffe5a1'],[.99,'#27315b']])céu.addColorStop(y,c);
 b.fillStyle=céu;b.fillRect(0,0,w,h);
 const placar=(p.yaw+(r.X*cos(p.yaw)-r.Z*sin(p.yaw))/260)/tau;
 const largura=4096*u,base=w*.5-largura*(.5+placar);
 const luz=w*.5-Math.atan2(sin(p.yaw),cos(p.yaw))*r.f;
 aurora(r,p);
 const g=b.createRadialGradient(luz,f-106*u,16*u,luz,f-106*u,260*u);
 g.addColorStop(0,'#ffeabdc8');g.addColorStop(1,'#ff875900');b.fillStyle=g;b.fillRect(0,0,w,h);
 for(let x=((base%largura+largura)%largura)-largura;x<w;x+=largura)b.drawImage(torres,x,f-408*u,largura,760*u);
 // Trânsito entre as coberturas, abaixo do parapeito.
 for(let s of [-1,1]){
   for(let j=-6;j<=6;j++){
     const x=j*8;
     r.caixa(x,-4.6,42*s,8,.58,4.8,'#232b4a','#1e2044');
     r.linha([[x-4,-4,42*s-2.4],[x+4,-4,42*s-2.4]],menta,.05);
     const v=s*((p.t*6+j*7.6+62)%98-49);
     r.linha([[v,-3.85,42*s],[v+2,-3.85,42*s]],j%2?mel:rosa,.14)
   }
 }
 r.flush()
}
export function aurora(r,p){
 const {ctx:b,w,horizon:f}=r,u=r.f/650;
 if(p.luzes===7){
   // A luz refratada colore o céu diurno sem somar três faixas brancas.
   b.save();b.globalAlpha*=.55;
   const n=r.eco?40:80;
   for(let i=0;i<3;i++){
     const cor=[menta,rosa,mel][i];
     for(let j=0;j<n;j++){
       const x=w*j/n,ang=(x-w*.5)/r.f+p.yaw;
       const y=f-u*(234+i*50+83*sin(ang*4+i*.8+p.t*.31)+37*cos(ang*8+i*2));
       const g=b.createLinearGradient(x,y,x,y-100*u);
       g.addColorStop(0,cor+'79');g.addColorStop(.12,cor+'51');g.addColorStop(1,cor+'00');
       b.fillStyle=g;b.fillRect(x,y,w/n+1,-100*u)
     }
   }
   b.restore()
 }
}
function roda(r,p,unido=false){
 if(!r.visivel(0,10,31,12))return;
 const t=p.t*.056,centro=10.3;
 function xy(a,d,z=31){return [d*cos(a),centro+d*sin(a),z]}
 function arco(d,z,col,e,n=48){
   const linha=[];
   for(let i=0;i<=n;i++)linha.push(xy(i*tau/n+t,d,z));
   r.linha(linha,col,e)
 }
 for(let j of [-1,1]){
   r.linha([[j*5,-3,32],[0,centro,32]],'#473549',.47);
   r.linha([[j*4.73,-3,31.7],[0,centro,31.7]],mel,.075);
   r.linha([[j*5,-3,29.8],[0,centro,29.8]],mar,.38);
   r.linha([[j*4.82,-3,29.7],[0,centro,29.7]],p.luzes&4?menta:mel,.052);
 }
 arco(8.63,31.7,mar,.21);arco(8.44,31.5,'#fff2ba',.071);
 arco(8.31,31,'#802e51',.15);arco(7.61,30.9,mar,.13);
 arco(7.54,30.8,p.luzes&4?menta:'#ffd6a0',.076);
 for(let j=0;j<24;j++){
   const a=j*tau/24+t,col=j%2?mel:menta,on=p.luzes&(j%2?1:2);
   r.linha([xy(a-.13,8.31),xy(a,7.61),xy(a+.13,8.31)],'#503449',.06);
   r.linha([xy(a,7.61),xy(a+.36,1.48)],j%2?mar:'#773552',.042);
   if(!r.eco)r.linha([xy(a,7.61),xy(a-.36,1.48)],on?col:'#843c57',.024);
   if(j%2&&r.eco)continue;
   const [x,y,z]=xy(a,8.54,30.46);
   r.linha([[x,y+.14,z],[x,y-.62,z]],mar,.086);
   r.caixa(x,y-1.13,z,.96,.67,.83,'#fae3b3','#202445','#52365b');
   r.caixa(x,y-.98,z-.43,.74,.32,.03,on?branco:'#f89f71',on?branco:'#f89f71');
   r.linha([[x-.46,y-1.13,z-.46],[x+.46,y-1.13,z-.46]],on?col:'#f9695f',.08);
   if(on)r.luz(x,y-.8,z-.51,2.97,col,.89)
 }
 if(!unido)r.flush();
 arco(1.52,29.75,mar,.29,24);arco(1.29,29.68,branco,.14,24);
 const disco=Array.from({length:24},(_,i)=>xy(i*tau/24,1.3,29.72));
 r.face(disco,mar);if(!unido)r.flush();r.placa(0,centro,29.59,'07',1.1,p.luzes===7?menta:branco);
 r.luz(0,centro,29.5,6,mel,.56);
 if(!unido)r.flush()
}
function trem(r){
 for(let i=-5;i<=5;i++){
   const x=i*5.2,z=-30;
   if(!r.visivel(x,1.5,z,4.1))continue;
   r.caixa(x,-.27,z,5.16,3.53,2.88,'#dfdbec','#abb4cf','#14243e');
   r.caixa(x,.85,z+1.46,5.14,1.93,.04,'#14243e');
   for(let j of [-1,1]){
     r.caixa(x+j*1.63,1.21,z+1.5,1.57,1.27,.06,'#463859');
     r.caixa(x+j*1.63,1.22,z+1.55,1.43,.48,.03,'#ffb66e');
     r.caixa(x+j*.34,.04,z+1.51,.65,2.57,.11,'#dfdbec');
     r.caixa(x+j*.34,1.2,z+1.575,.44,1.13,.03,mar);
   }
   r.linha([[x-2.59,.63,z+1.6],[x+2.59,.63,z+1.6]],'#96fbea',.12);
   r.linha([[x-2.59,2.98,z+1.6],[x+2.59,2.98,z+1.6]],branco,.064);
   if(i%2===0)r.placa(x,2.84,z+1.63,'07   •   MIRANTE ZERO',.21,'#112646')
 }
 r.flush()
}
function piso(r,p,reflexos){
 const g=r.ctx.createLinearGradient(0,r.horizon,0,r.h+10);
 g.addColorStop(0,'#85516a');g.addColorStop(.3,'#41334f');g.addColorStop(.76,'#1e2440');g.addColorStop(1,'#101a34');
 r.tapete(-22.55,-28.56,22.55,28.55,g);
 for(const x of [-3.4,3.4])r.tapete(x,-28,x*6.57,28,'#080e2452');
 for(let z=-28;z<29;z+=1.25)r.tapete(-22.52,z,22.52,z+.026,'#030920b3');
 for(let x=-22;x<23;x+=1.6)r.tapete(x,-28.55,x+.023,28.55,'#03092099');
 for(let s of [-1,1]){
   for(let u of [.06,.35])r.tapete(s*(2.7+u),-27.8,s*(2.74+u),28.4,u>.1?'#d69c7e':'#b28c86');
   r.tapete(s*2.81,-27.8,s*2.97,28.4,'#0d1626');
   for(let z=-27;z<=28;z+=2){
     r.tapete(s*2.84,z,s*2.94,z+1.84,p.luzes===7?menta:mel);
     r.tapete(s*2.46,z,s*2.61,z+.055,'#ffd7b7')
   }
   for(let z of [-16,-3,12,23]){
     r.tapete(s*3.14,z,s*21,z+.076,'#ffb583b3');
     r.tapete(s*3.14,z-.27,s*21,z-.23,'#86f6ecaf')
   }
 }
 for(let j=0;j<reflexos.length;j++){
   if(r.eco&&j%2)continue;
   const [x,z,w,d,c]=reflexos[j];
   if(r.eco&&abs(z-r.Z)>17)continue;
   if(r.visivel(x,0,z,w))r.tapete(x-w,z,x+w,z+d,c)
 }
 for(let j=0;j<2;j++){
   const q=pontos[j],t=q.z-4.54;
   r.tapete(min(0,q.x),t-.06,max(0,q.x),t+.06,menta);
   r.tapete(q.x-.06,t,q.x+.06,q.z,menta);
   r.tapete(q.x-4.6,q.z-3.28,q.x+4.6,q.z+3.2,j?'#10172c':'#4c2a37');
   for(let k=-8;k<=8;k++)r.tapete(q.x+k*.51,q.z-3.27,q.x+k*.51+.017,q.z+3.2,'#130d22b1')
 }
 r.tapete(-22.5,-27.95,22.5,-27.61,'#fcab54');
 for(let i=-29;i<30;i++)r.tapete(i*.75,-27.93,i*.75+.06,-27.63,mar);
}
function mobiliario(r,p,unido=false){
 for(let [x,z,u,v,n] of [[-22.4,28.4,2.8,0,16],[-22.4,-28.4,0,2.84,20],[22.4,-28.4,0,2.84,20]]){
   for(let j=0;j<n;j++,x+=u,z+=v){
     if(unido&&z===28.4&&x<11.6&&x+u>8.4)continue;
     if(!r.visivel(x+u*.5,.6,z+v*.5,1.72))continue;
     r.parede(x,z,x+u,z+v,.1,1.15,'#66f6ff23');
     r.parede(x,z,x+u,z+v,0,.26,mar);
     r.linha([[x,0,z],[x,1.18,z]],mar,.095);
     r.linha([[x,1.18,z],[x+u,1.18,z+v]],menta,.062)
   }
 }
 for(const [x,z] of bancos){
   if(!r.visivel(x,.63,z,1.93))continue;
   r.caixa(x,.26,z,3.48,.22,.88,'#cf7963','#693a46',mar);
   r.caixa(x,.51,z+.36,3.48,.48,.14,'#edac76','#8c4653',mar);
   for(let a of [-1.38,1.38])r.caixa(x+a,.01,z,.18,.42,.87,mar);
   r.linha([[x-1.62,.28,z-.46],[x+1.62,.28,z-.46]],mel,.024)
 }
 for(const [x,z] of postes){
   if(!r.visivel(x,2,z,2.5))continue;
   const u=x*.83;
   r.caixa(x,0,z,.19,4.4,.19,mar);r.caixa(x,0,z,.31,.32,.31,'#745160');
   r.linha([[x,4.31,z],[u,4.31,z]],mar,.18);
   r.linha([[u,4.14,z],[u,3.67,z]],branco,.27);
   r.luz(u,3.9,z,3.48,mel,.97);r.luz(u,.1,z,4.82,mel,.44,.43)
 }
 for(const [x,z] of floreiras){
   if(!r.visivel(x,1.4,z,2.6))continue;
   r.caixa(x,.01,z,3,.68,1.45,'#4f6351','#323352',mar);
   r.caixa(x,.68,z,3.05,.078,1.51,'#1f504d','#62c5ab',menta);
   const n=hypot(x-r.X,z-r.Z)<13&&!r.eco?27:12;
   for(let j=0;j<n;j++){
     const a=j*2.37,u=x+cos(a)*.93,v=z+sin(a)*.39,h=1.3+.43*cos(2.1*j);
     const top=[u+.51*cos(a),h+.31+.083*sin(j+p.t),v+.41*sin(a)];
     const base=[u*.98,.7,z],m=[u,h,v];
     r.face([base,[u-.21,h-.04,v-.12],top,m],'#1e665f');
     r.face([base,[u+.21,h+.07,v+.12],top,m],'#45aa87')
   }
   r.luz(x,.76,z,3,menta,.25)
 }
}
function fios(r,p){
 for(const z of [-13.75,-7.7,1.2,7.6,11.2,22.8]){
   if(!r.visivel(0,4.68,z,5))continue;
   const y=z>10?4.3:6.65;
   const cur=[];
   for(let j=-8;j<=8;j++){
     const x=j*.54,h=y-.85+.85*j*j/64;
     cur.push([x,h,z]);
     if(j%2===0)continue;
     const c=j%3?mel:menta;
     r.linha([[x,h,z],[x,h-.19,z]],mar,.024);
     r.caixa(x,h-.34,z,.147,.2,.147,c,branco,c);
     r.luz(x,h-.25,z,1.35,c,.77)
   }
   r.linha(cur,'#111427',.034)
 }
}
function alvo(r,x,z,c,t,rad){
 const q=[];
 for(let j=0;j<=24;j++)q.push([x+rad*cos(tau*j/24),.05,z+rad*sin(tau*j/24)]);
 r.linha(q,c,.046);
 r.luz(x,.05,z,rad*4,c,.46+.14*sin(t*2),.41)
}
function vitrine(r,{x,z,n,cor,nome}){
 if(!r.visivel(x,5,z,10.51))return;
 const proximo=r.Z>-78;
 const h=4+(1+(n+1)%3)*3;
 r.grupo(x,4,z-4,()=>{
   r.caixa(x,0,z,11.2,h,8,'#925969','#453852','#302642');
   for(let y=4.5;y<h;y+=3){
     r.parede(x-5.41,z-4.1,x+5.41,z-4.1,y,y+1.99,mar);
     for(let j=-3;j<=3;j++){
       const u=x+j*1.6;
       r.parede(u-.61,z-4.11,u+.61,z-4.11,y+.06,y+1.94,(n+j+Math.round(y))%3?(j%2?mel:cor):'#435776');
       if(proximo)r.linha([[u-.62,y+1.4,z-4.13],[u+.62,y+1.4,z-4.13]],mar,.09);
     }
   }
   r.parede(x-5.48,z-4.18,x+5.48,z-4.18,0,3.76,'#1b1b36');
   r.parede(x-4.5,z-4.19,x+4.5,z-4.19,.33,2.42,cor+'5c');
   r.linha([[x-5.4,3.68,z-4.2],[x+5.4,3.68,z-4.2]],cor,.13);
   r.placa(x,3.08,z-4.21,nome,.68,branco)
 })
}
export function bairro(unido=false){
 const torres=unido?null:panorama(),rnd=random(622),reflexos=[];
 for(let j=0;j<510;j++){
   const x=(rnd()-.5)*12,z=rnd()*56-28;
   reflexos.push([x,z,rnd()*.68+.03,.015+rnd()*.065,abs(x)<1.52?'#ffd3a234':x<0?'#ff9e642d':'#b8f9fa27'])
 }
 return function(r,p,goal){
   if(unido){
     if(!r.visivel(0,3,0,38))return;
     if(r.Z < (r.eco?-35:-39)){
       // Mesma implantação das lojas: à distância substituímos cada interior
       // por uma vitrine e preservamos a cadência de luz no piso e nas janelas.
       const proximo=r.Z > -78;
       r.tapete(-22.55,-28.56,22.55,28.55,'#3a304a');
       r.tapete(-3.3,-27.85,3.3,28.3,'#222542');
       r.linha([[-22,.03,-27.73],[22,.03,-27.73]],mel,.24);
       for(const k of [-1,1]){
         r.tapete(k*2.84,-27.8,k*2.96,28.1,p.luzes===7?menta:mel);
         r.linha([[k*22.4,1.18,-28.4],[k*22.4,1.18,28.4]],menta,.064);
         for(const z of [-23,11.2,22.8]){
           r.linha([[4.32*k,0,z],[4.32*k,4.31,z],[3.6*k,4.31,z]],mar,.16);
           r.linha([[3.6*k,4.28,z],[3.6*k,3.73,z]],branco,.27);
           r.luz(3.6*k,3.9,z,3.75,mel,.83)
         }
       }
       for(const l of lojas)vitrine(r,l);
       if(r.visivel(0,10,31,12)){
         const q=[],q2=[];
         for(let i=0;i<=24;i++){
           const a=i*tau/24+p.t*.056,h=10.3+8.5*sin(a),x=8.5*cos(a);
           if(i%2===0)r.linha([[x,h,31],[0,10.3,31]],'#734665',.08);
           if(i%2===0||proximo)r.caixa(x,h-.75,30.46,.93,.73,.36,i%4?mel:menta);
           q.push([x,h,31]);q2.push([7.6*cos(a),10.3+7.6*sin(a),31])
         }
         for(const k of [-1,1])r.linha([[k*5,-1,30],[0,10.3,30]],mar,.4);
         r.linha(q,branco,.15);r.linha(q2,mel,.08);
         r.placa(0,10.3,29.8,'07',1.16,branco)
       }
       return;
     }
     roda(r,p,true);
   }else{horizonte(r,p,torres);roda(r,p);trem(r)}
   piso(r,p,reflexos);
   for(let j=0;j<3;j++){
     const q=pontos[j];
     if(r.visivel(q.x,.1,q.z,2))alvo(r,q.x,q.z,p.luzes&(1<<j)?menta:mel,p.t,1.22)
   }
   if(goal)alvo(r,goal.x,goal.z,menta,p.t,.47);
   if(!unido)r.flush();
   mobiliario(r,p,unido);fios(r,p);
   if(!unido)mercado(r,p,lojas);
   else for(const l of lojas){
     if(r.Z < l.z-(r.eco?20:28))vitrine(r,l);
     else mercado(r,p,[l])
   }
 }
}
