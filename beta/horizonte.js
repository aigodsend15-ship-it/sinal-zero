// Céu de Mirante / Serra Alta. Todos os mapas são circulares: uma volta = 4096 unidades.
// As nuvens e as faces das montanhas são amostradas só na abertura, nunca por quadro.
import {layer,random,limit,tau} from './projecao.js?v=80ea9de2e00274';
const {sin,cos,abs,min,max,floor}=Math;
const SOL=.38, VOLTA=4096;
function grad(b,y,h,stops){
 const g=b.createLinearGradient(0,y,0,y+h);
 for(const [t,c] of stops)g.addColorStop(t,c);
 return g
}
function disco(k){
 const w=512*k,a=w*.5,b=layer(w,w);
 const g=b.createRadialGradient(a,a,0,a,a,a);
 for(const [t,c] of [[0,'#fffefa'],[.101,'#fffdec'],[.107,'#fffcd4ea'],[.19,'#ffedb4b8'],[.41,'#ffdb9885'],[.69,'#fff1cf37'],[1,'#ffe7c600']])g.addColorStop(t,c);
 b.fillStyle=g;b.fillRect(0,0,w,w);
 return b.canvas;
}
// Campo de densidade integrado em 2D. Interpolamos linhas inteiras por oitava;
// a mesma seção também dá o gradiente da luz no topo das nuvens.
function cumulos(k){
 const w=3072*k,h=336*k,b=layer(w,h),seed=random(9321);
 const out=b.createImageData?.(w,h);
 if(out?.data?.length!==4*w*h)return b.canvas;
 const field=new Float32Array(w*h);
 const q=t=>t*t*(3-2*t);
 for(let n=12,gain=1;n<=768;n*=2,gain*=.56){
   const step=w/n,mix=Array.from({length:step},(_,i)=>q(i/step));
   const rows=Math.ceil(n*h/w*1.45);
   const grid=new Float32Array((rows+1)*n);
   for(let i=0;i<grid.length;i++)grid[i]=seed()-.5;
   for(let y=0;y<h;y++){
     const v=y*rows/h,iy=floor(v),f=q(v-iy),i0=iy*n;
     for(let j=0;j<n;j++){
       const i=i0+j,m=i0+(j+1)%n;
       const l=(grid[i]+f*(grid[i+n]-grid[i]))*gain;
       const r=(grid[m]+f*(grid[m+n]-grid[m]))*gain;
       for(let u=0,i=y*w+j*step;u<step;u++)field[i+u]+=l+(r-l)*mix[u]
     }
   }
 }
 const ridge=new Float32Array(w),quente=new Float32Array(w);
 const sombra=new Int32Array(w),brilho=new Int32Array(w);
 for(let x=0;x<w;x++){
   const a=(x/w-.5)*tau;
   const dir=sin(SOL-a);
   quente[x]=max(0,cos(SOL-a));
   sombra[x]=(x+Math.round(dir*7*k)+w)%w;
   brilho[x]=(x+Math.round(dir*31*k)+w)%w;
   ridge[x]=.21+.32*cos(a*5+1.28)+.23*sin(9*a-2.5)-.12*cos(a*14+.7);
 }
 const pixels=out.data;
 // Forma compacta no cume, mais aberta e rarefeita junto à base.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const t=1-y/h,i=y*w+x;
   field[i]=field[i]+ridge[x]*.55-max((t-.31)*1.34,(.26-t)*3.3)-.32
 }
 for(let y=0;y<h;y++){
   const t=1-y/h,alpha=min(1,t*8,(1-t)*10);
   for(let x=0;x<w;x++){
     const i=y*w+x,d=field[i];
     if(d<-.14)continue;
     const j=i*4;
     const a=field[max(0,y-6*k)*w+sombra[x]];
     const c=field[max(0,y-26*k)*w+brilho[x]];
     const sun=limit(.65+.92*(d-a)+1.05*(d-c)-max(0,d)*.46,0,1);
     const warm=quente[x];
     pixels[j]=144+118*sun+warm*18;
     pixels[j+1]=180+76*sun;
     pixels[j+2]=209+44*sun-warm*23;
     pixels[j+3]=alpha*233*q(limit((d+.14)*4.6,0,1));
   }
 }
 b.putImageData(out,0,0);
 // Fios de gelo: sementes dispersas, pintadas em faixas com extremidades
 // transparentes. Evita fileiras de traços retos no alto da abóbada.
 b.scale(k,k);
 for(const [x,y,d] of [[150,79,185],[627,107,168],[1285,63,238],[1772,72,195],[2322,91,244],[2663,45,167]]){
   const t=seed()*.12+.055;
   for(let i=0;i<22;i++){
     const l=x+(seed()+seed())*d*.32,v=y+(seed()+seed())*17-(l-x)*t;
     const u=l+seed()*d*.5+12,g=b.createLinearGradient(l,v,u,v);
     g.addColorStop(0,'#f3faff00');g.addColorStop(.39,'#fff5ef1c');g.addColorStop(1,'#edf9ff00');
     b.strokeStyle=g;b.lineWidth=.6+seed()*2.7;
     b.beginPath();b.moveTo(l,v);b.quadraticCurveTo(l+(u-l)*.52,v-(u-l)*t*.3,u,v-(u-l)*t);b.stroke()
   }
 }
 return b.canvas
}
function serras(k,near){
 const w=VOLTA,h=near?122:236,b=layer(w*k,h*k),rnd=random(near?3107:8092);
 b.scale(k,k);
 // Um ruído de ponto médio que fecha a volta. Os picos de referência dão a
 // silhueta reconhecível tanto da plataforma quanto da janela em movimento.
 function dobra(amp){
   const a=new Float32Array(w+1);
   for(let passo=128;passo>=1;passo/=2,amp*=.59)
     for(let i=passo;i<w;i+=passo*2)a[i]=(a[i-passo]+a[i+passo])*.5+(rnd()-.5)*amp;
   return a
 }
 for(let j=0;j<2;j++){
   const perfil=dobra(near?37:72),a=near?41:83;
   for(let i=0;i<=w;i++){
     const t=(i/w-.5)*tau;
     const v=a*(.93+.32*cos(6*t+2+3*j)+.17*sin(11*t-1+j*2)+.17*cos(17*t+2*j));
     const pico=(x,y,r)=>max(0,y-abs(i-2048-x)*r);
     const bico=near?pico(456,90,.29):max(pico(-139,191-j*68,.92),pico(559,163-j*47,.5),pico(-1287,172-j*38,.56));
     perfil[i]=limit(h-max(v,bico)+a*j*.24-perfil[i],4,h-4)
   }
   const sombra=near?['#7593a6','#567995'][j]:['#a2b8cb','#819bb2'][j];
   const nevoa=near?['#b3c8d1','#97b3c0'][j]:['#e6ded4','#d2d8de'][j];
   b.fillStyle=grad(b,0,h,[[0,sombra],[.5,sombra],[1,nevoa]]);
   b.beginPath();b.moveTo(0,h);
   for(let x=0;x<=w;x++)b.lineTo(x,perfil[x]);
   b.lineTo(w,h);b.closePath();b.fill();
   if(near)continue;
   // Os sulcos nascem junto à crista; os trechos voltados para o sol têm
   // neve acesa e os de sotavento ficam azulados. Sem malha no laço principal.
   b.save();b.clip();
   for(let x=0;x<w;){
     const d=3+floor(rnd()*24),u=min(x+d,w),v=perfil[x],z=perfil[u];
     const luz=(z-v)*sin(SOL-(x/w-.5)*tau)>0;
     const niv=limit((h-min(v,z)-84)*.49,0,66);
     const comprimento=niv*(.32+.89*rnd())+d*.51;
     const lado=(z>v?1:-1)*d*(.12+.39*rnd());
     const meio=(x+u)*.5;
     b.beginPath();b.moveTo(x,v-11);b.lineTo(u,z-11);
     b.lineTo(u+lado*.39,z+comprimento*.8);
     b.lineTo(meio+lado*.6,v+comprimento*.44);
     b.lineTo(meio+lado,v+comprimento);
     b.lineTo(x+lado*.28,v+comprimento*.31);b.closePath();
     b.fillStyle=luz?(niv>8?'#fff5df91':'#f7dac73b'):(niv>10?'#d8ebf74d':'#6578a113');b.fill();
     if(niv>4){
       b.strokeStyle=luz?'#ffefd154':'#dbeaff3b';b.lineWidth=.53+rnd();
       b.beginPath();b.moveTo(x,v);b.lineTo(meio+lado*.44,v+comprimento*.63);
       b.lineTo(meio+lado*1.47,z+comprimento*1.68);b.stroke()
     }
     x=u
   }
   b.restore()
 }
 b.fillStyle=grad(b,h-22,22,[[0,'#c2d7dc00'],[1,'#c2d7dc']]);b.fillRect(0,h-22,w,22);
 return b.canvas
}
export function atmosfera(k){
 const sol=disco(k),nuvens=cumulos(k),serra=serras(k,false),morro=serras(k,true);
 const ceu=[[0,'#143965'],[.32,'#215688'],[.58,'#4b86b4'],[.77,'#81b7d0'],[.87,'#afd8df'],[.958,'#f4e6cf'],[.96,'#c2d7dc'],[1,'#b0cbd4']];
 const mar=[[0,'#b0cbd4'],[.27,'#759ead'],[.68,'#456d82'],[1,'#304f69']];
 return function fundo(r,p,longe,perto){
   const {ctx:b,w,h,horizon,f}=r,esc=f/650,width=VOLTA*esc;
   const v=sin(p.yaw),u=cos(p.yaw),right=r.X*u-r.Z*v;
   const base=horizon+f*.055;
   b.fillStyle=grad(b,horizon-f*1.32,f*1.375,ceu);
   b.fillRect(0,0,w,min(h,max(0,base+1)));
   if(base<h){b.fillStyle=grad(b,base,.74*f,mar);b.fillRect(0,base,w,h-base)}
   function roll(im,cy,rad,wind=0){
     const y=horizon-cy*esc+f*(r.Y-1.65)/rad,altura=width*im.height/im.width;
     if(y>=h||y+altura<=0)return;
     const off=Math.atan(right/rad);
     const x=w*.5-width*(.5+(p.yaw+off+wind)/tau);
     const l=((x%width+width)%width)-width;
     for(let a=l;a<w;a+=width)b.drawImage(im,a-.5,y,width+1,altura)
   }
   const ang=Math.atan2(sin(p.yaw-SOL),cos(p.yaw-SOL));
   const x=w*.5-ang*width/tau,d=563*esc;
   if(x+d*.5>0&&x-d*.5<w)b.drawImage(sol,x-d*.5,horizon-177*esc-d*.5,d,d);
   roll(nuvens,449,22100,p.reduzido?0:-(p.t||0)*.00084);
   roll(serra,236,14800);
   roll(morro,122,5470);
   if(r.Z>=218)return;
   // A abertura do corredor norte começa no limite da praça de Âmbar.
   // A vista sul pela janela ainda conserva a cidade ao partir.
   const norte=limit((u+.05)*1.4,0,1);
   const t=limit((218-r.Z-91*norte)/64,0,1),a=b.globalAlpha;
   if(!t)return;
   b.globalAlpha=a*t*t*(3-2*t);
   roll(longe,236,545);roll(perto,236,240);
   b.globalAlpha=a
 }
}
