// Viveiro da Serra • formas em metros. A árvore nasce uma vez a partir de uma
// semente fixa. No desenho só há projeção, seleção de detalhe e vento local.
import {tau,random} from './projecao.js?v=80ea9de2e00274';
import {pinheiros,jardineiras} from './serra-planta.js?v=80ea9de2e00274';
const {sin,cos,sqrt,hypot,min,max}=Math;
const F=tau*(3-sqrt(5))/2; // ângulo áureo, usado na distribuição de folhas
const rnd=random(82160);
const oval=(x,z,w,d,n=12)=>Array.from({length:n},(_,i)=>[x+w*cos(i*tau/n),0,z+d*sin(i*tau/n)]);
const ramos=[],copa=[],folhas=[],grama=[];
const rama=(a,b,w,tom='#654143')=>ramos.push([a,b,w,tom]);
// Um tronco curvado, com raízes abertas e 13 pernadas de tamanhos diferentes.
const tronco=[[0,0,32],[-.49,1.52,31.93],[-.35,2.72,32.1],[.32,4.3,32],[.1,5.21,32.2],[.29,6.4,32.55],[0,8.7,32]];
for(let i=1;i<tronco.length;i++){
 const a=tronco[i-1],b=tronco[i],w=1.04-i*.133;
 rama(a,b,w,'#5c373c');rama([a[0]+w*.22,a[1],a[2]-.19],[b[0]+w*.22,b[1],b[2]-.19],w*.18,'#a96751');
}
for(let i=0;i<9;i++)rama([-.33,1.15,32],[1.44*cos(i*F),.05,32+1.44*sin(i*F)],.29,'#683f43');
function flor(x,y,z,w,h,seed){
 const faces=[],top=[x+.27*w,y+h,z+.14*w],bottom=[x-.13*w,y-.82*h,z-.13*w];
 const rim=[];
 const colors=seed%3?['#aa4e69','#cf637d','#e9898d','#f8ada1','#ffd1b0']:['#914268','#c35f85','#df7b94','#f89f9f','#ffc0aa'];
 for(let i=0;i<10;i++){
   const a=seed+tau*i/10,m=w*(.8+.45*rnd());
   rim.push([x+m*sin(a),y+h*(rnd()-.43),z+m*.84*cos(a)])
 }
 for(let i=0;i<10;i++){
   const a=rim[i],b=rim[(i+1)%10],shade=cos(seed+tau*(i+.5)/10-.38);
   faces.push([[bottom,b,a],colors[shade>0?1:0]],[[a,b,top],colors[shade>.54?4:shade>-.22?3:2]]);
 }
 // A borda de pequenas flores claras rompe o contorno sem repetir um cartão.
 const buds=[];
 for(let i=0;i<18;i++){
   const a=seed+i*F,m=w*(.8+.35*rnd()),u=x+sin(a)*m,v=z+cos(a)*m*.84,k=y+(rnd()-.34)*h,j=.07+.17*rnd();
   buds.push([[[u-j,k,v],[u,k+j*1.4,v-j],[u+j,k,v],[u,k-j,v+j]],colors[i%3===0?4:3]])
 }
 copa.push({x,y,z,w,faces,buds});
}
for(let i=0;i<13;i++){
 const a=i*F,b=tronco[2+Math.floor(i/4)],u=sin(a),v=cos(a);
 const D=4.7-i*.21+1.27*rnd(),h=5.92+.31*i+rnd();
 const c=[b[0]+u*D*.42,b[1]+.63,v*D*.42+32],d=[u*D*.78,h-.98,v*D*.78+32],e=[u*D,h,v*D+32];
 rama(b,c,.39,'#563b42');rama(c,d,.235);rama(d,e,.127);
 flor(...e,1.51+.83*rnd(),1.28+.58*rnd(),i);
 const f=[e[0]-1.61*v,e[1]-.52,e[2]+1.61*u];
 rama(c,[f[0],h-1.1,f[2]],.13);rama([f[0],h-1.1,f[2]],f,.079);
 flor(...f,1+rnd()*.68,1.15,i+23);
}
flor(0,10.16,32,2.3,1.52,23);
for(let i=0;i<147;i++){
 const d=sqrt(rnd())*7.4,a=i*F,x=d*sin(a),z=32+d*cos(a);
 folhas.push({x,z,cor:['#ff8f89','#ffc9b5','#cc7084'][i%3],fase:rnd()*7,base:oval(x,z,.043+rnd()*.062,.056,5)})
}
function ipe(r,p){
 if(!r.visivel(0,5.7,32,9.2))return;
 const dist=hypot(r.X,r.Z-32);
 if(dist<53){
   for(const a of copa)r.piso(oval(a.x-3.3,a.z-5.7,1.41*a.w,1.62*a.w,8),'#4f39481e');
   r.piso(oval(0,32,2,2,20),'#1f1d253a');
   for(const [x,z,rad,col] of [[0,32,1.78,'#b17863'],[0,32,1.65,'#51393f'],[0,32,1.59,'#667947']])r.piso(oval(x,z,rad,rad,20),col);
   for(const a of folhas)r.piso(a.base,a.cor)
 }
 for(const [a,b,w,c] of ramos)r.linha([a,b],c,w);
 for(const a of copa){
   if(!r.visivel(a.x,a.y,a.z,1.48*a.w))continue;
   if(dist>54){
     // Copa simplificada, ainda volumétrica, para quem vem de trem.
     for(let i=0;i<20;i+=4){
       const [t,c]=a.faces[i+1],[u,v,top]=t,[bottom]=a.faces[i][0];
       const next=a.faces[(i+3)%20][0][1];
       r.face([u,v,next,top],c);r.face([next,v,u,bottom],a.faces[i][1])
     }
   }else{
     for(const [q,c] of a.faces)r.face(q,c);
     if(dist<(r.eco?15:28))for(const [q,c] of a.buds)r.face(q,c)
   }
 }
 const soltas=p.florir!=null,tempo=p.t;
 if(dist>29||p.reduzido&&!soltas)return;
 const n=soltas?(r.eco?50:110):18;
 for(let i=0;i<n;i++){
   const a=folhas[i],u=((tempo+a.fase)%7)/7;
   const x=a.x*.79+sin(.73*tempo+i)*.54-u*(soltas?13:2.5);
   const z=32+(a.z-32)*.73+(soltas?13:1.63)*u;
   const y=(1-u)*(7.64+.9*cos(i)),w=.045+.073*(1+sin(tempo*3+i));
   r.face([[x-w,y,z],[x,y+.09,z+.05],[x+w,y,z-.02],[x,y-.083,z-.04]],a.cor);
 }
}
// Araucárias: copa em cálice sobre verticilos de galhos quase horizontais.
const arvores=pinheiros.map(([x,z,h],id)=>{
 const d=h*.193,b=oval(x,z,.64,.67),shadow=oval(x-h*.39,z-h*.72,d*1.18,d*1.31);
 const galhos=[],coroas=[];
 for(let j=0;j<3;j++){
   const y=h*(.68+j*.114),w=d*(1.34-.22*j),f=[];
   const a0=[x,y-.93,z],a1=[x,y+.72,z];
   for(let k=0;k<12;k++){
     const a=k*tau/12+id+j*.44,l=w*(.81+rnd()*.36);
     const tip=[x+l*sin(a),y+rnd()*.51,z+l*cos(a)];
     f.push(tip);
     if(j<2&&k%2===0){
       const u=[x+.6*l*sin(a),y-.78,z+.6*l*cos(a)];
       galhos.push([a0,u,tip])
     }
   }
   const faces=[];
   for(let k=0;k<f.length;k++){
     const tilt=cos(k*tau/12+id+j*.44-.38);
     faces.push([[a0,f[k],f[(k+1)%12]],tilt>0?'#28594e':'#203e40']);
     faces.push([[a1,f[k],f[(k+1)%12]],tilt>0?'#60935e':j===2?'#47785b':'#355f50'])
   }
   coroas.push({a0,a1,faces,f})
 }
 return {x,z,h,b,d,shadow,galhos,coroas}
});
function bosque(r){
 for(const t of arvores){
   const {x,z,h,d,b}=t;
   if(!r.visivel(x,.53*h,z,.55*h))continue;
   const dist=hypot(r.X-x,r.Z-z);
   if(dist<43){
     r.piso(b,'#2635215a');r.piso(t.shadow,'#192f4040');
     r.piso([[x-.18,0,z],[x+.17,0,z],[x-h*.38+.14,0,z-h*.72],[x-h*.38-.08,0,z-h*.72]],'#2034435b')
   }
   r.linha([[x,0,z],[x,h*.91,z]],'#553f35',.33);
   if(dist<23){
     r.linha([[x+.074,.09,z-.08],[x+.074,.71*h,z-.07]],'#946852',.086);
     for(const q of t.galhos)r.linha(q,'#453638',.092);
   }
   if(!r.visivel(x,h*.83,z,1.4*d))continue;
   for(const [j,q] of t.coroas.entries()){
     if(dist<(r.eco?14:26)){for(const f of q.faces)r.face(...f);continue}
     if(dist>39&&j===1)continue;
     for(let k=0;k<12;k+=3){
       const a=q.f[k],b=q.f[(k+3)%12];
       r.face([a,q.a0,b,q.a1],q.faces[k*2+1][1])
     }
   }
 }
}
for(const [x,z] of jardineiras){
 const pl=[];
 // Talo, dobra e duas metades com luz diferente. A distância reduz a densidade.
 for(let k=0;k<5;k++)for(let j=0;j<14;j++){
   const a=j*F+z+k,d=.33+rnd()*.45,h=.62+rnd()*.52;
   const xx=x+(k-2)*.68,zz=z+.34*(rnd()-.5),u=cos(a)*d,v=sin(a)*d;
   const b=[xx,.46,zz],m=[xx+u*.55,h+.19,zz+v*.55],t=[xx+u,h,zz+v];
   const l=[m[0]+v*.21,m[1]-.064,m[2]-u*.21],r=[m[0]-v*.21,m[1]-.071,m[2]+u*.21];
   pl.push({b,m,t,l,r,c:j%7===0?'#ff9359':j%3===0?'#8fbc56':'#45875a'});
 }
 grama.push({x,z,pl})
}
function jardins(r){
 for(const {x,z,pl} of grama){
   if(!r.visivel(x,.57,z,2.33))continue;
   const d=hypot(r.X-x,r.Z-z);
   r.tapete(x-2.1,z-1.14,x+1.81,z+.79,'#342c3632');
   r.caixa(x,0,z,3.6,.52,1.5,'#d5b182','#96654f','#a0735b');
   r.caixa(x,.47,z,3.35,.11,1.29,'#374933','#677944');
   if(d<18)r.linha([[x-1.8,.39,z-.765],[x+1.8,.39,z-.765]],'#ffc773',.026);
   for(let j=0;j<pl.length;j+=d>24?6:d>12||r.eco?3:1){
     const q=pl[j];r.face([q.b,q.m,q.t,q.r],q.c);
     if(d<21)r.face([q.b,q.l,q.t,q.m],q.c==='#ff9359'?'#a74240':'#2e6653')
   }
 }
}
export function flora(r,p){
 bosque(r);ipe(r,p);jardins(r)
}
