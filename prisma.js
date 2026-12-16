// PRISMA • projeção em 3D de escala métrica, sem exigir contexto WebGL.
// Desenho em ordem de visibilidade por zonas. Recorte antes da divisão por W.
import {clamp,mistura} from './percurso.js';
const {cos,sin,min,max,abs,hypot}=Math;
const plano=.065;
export function tela(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h;return a
}
export function semente(n){
 return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}
const fontes=new WeakMap();
export function extrair(im){
 if(!fontes.has(im)){
   try{
     const d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;
     fontes.set(im,{d,w:im.width,h:im.height,paleta:new Uint32Array(d.buffer)})
   }catch{fontes.set(im,null)}
 }
 return fontes.get(im)
}
export function prisma(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),halos=new Map();
 const lotes=new Map();
 function bloco(w,h){
   const n=w<=96&&h<=96?96:w<=256&&h<=256?256:512;
   if(!lotes.has(n)){
     const lona=tela(n,n),b=lona.getContext('2d'),img=b.createImageData(n,n);
     lotes.set(n,{lona,b,img,dados:new Uint32Array(img.data.buffer)})
   }
   return lotes.get(n)
 }
 let W,H,F,hW,hH,cy,sy,cp,sp,X,Y,Z,DY,CL,CR,CT,CB,eco=false;
 function camera(p,economico=false){
   eco=economico;W=canvas.width;H=canvas.height;
   F=min(H*.82,W*.966);hW=W/2;hH=H*.505;
   cy=cos(p.yaw);sy=sin(p.yaw);cp=cos(p.pitch);sp=sin(p.pitch);
   X=p.x;Z=p.z;Y=1.636+(p.interior?.102:0);
   if(!p.reduzido){Y+=.019*p.vel*sin(2*p.passo)+.004*sin(1.1*p.t)+.011*p.marcha*sin(12*p.t)}
   CL=-hW/F;CR=-CL;CT=-hH/F;CB=(H-hH)/F;
   DY=sp*F/cp;
   Object.assign(r,{W,H,F,hW,hH,eco,horizonte:hH+DY,X,Y,Z});
 }
 function proj(x,y,z,u=0,v=0){
   x-=X;z-=Z;y-=Y;
   const frente=sy*x-cy*z;
   return [cy*x+sy*z,sp*frente-cp*y,cp*frente+sp*y,u,v];
 }
 function ponto(x,y,z){
   const a=proj(x,y,z);if(a[2]<plano)return null;
   const k=F/a[2];return [hW+k*a[0],hH+k*a[1],k];
 }
 function entre(a,b,t){
   return [mistura(a[0],b[0],t),mistura(a[1],b[1],t),mistura(a[2],b[2],t),mistura(a[3],b[3],t),mistura(a[4],b[4],t)]
 }
 function corte(q,fn){
   const l=q.length;if(!l)return q;
   let ant=q[l-1],da=fn(ant),saida=[];
   for(const a of q){
     const d=fn(a);
     if((d<0)!==(da<0))saida.push(entre(ant,a,da/(da-d)));
     if(d>=0)saida.push(a);
     ant=a;da=d;
   }
   return saida;
 }
 function visivel(q){
   let mask=31;
   for(const [x,y,z] of q)mask&=(z<plano?1:0)|(x<CL*z?2:0)|(x>CR*z?4:0)|(y<CT*z?8:0)|(y>CB*z?16:0);
   return !mask;
 }
 function path(q){
   ctx.beginPath();
   for(let i=0;i<q.length;i++){
     const a=q[i],k=F/a[2],x=hW+a[0]*k,y=hH+a[1]*k;
     if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)
   }
 }
 function face(v,cor,borda=null,l=1){
   let q=v.map(a=>proj(a[0],a[1],a[2]));
   if(!visivel(q))return;
   if(q.some(a=>a[2]<plano))q=corte(q,a=>a[2]-plano);
   if(q.length<3)return;
   path(q);ctx.closePath();if(cor){ctx.fillStyle=cor;ctx.fill()}
   if(borda){ctx.strokeStyle=borda;ctx.lineWidth=l;ctx.stroke()}
 }
 function linha(v,cor,largura=.025,lMin=.6){
   const q=v.map(a=>proj(a[0],a[1],a[2]));if(!visivel(q))return;
   ctx.strokeStyle=cor;
   for(let i=1;i<q.length;i++){
     let a=q[i-1],b=q[i];if(a[2]<plano&&b[2]<plano)continue;
     if(a[2]<plano)a=entre(a,b,(plano-a[2])/(b[2]-a[2]));
     else if(b[2]<plano)b=entre(a,b,(plano-a[2])/(b[2]-a[2]));
     const k=F/a[2],j=F/b[2];ctx.lineWidth=clamp(largura*F*2/(a[2]+b[2]),lMin,140);
     ctx.beginPath();ctx.moveTo(hW+k*a[0],hH+k*a[1]);ctx.lineTo(hW+j*b[0],hH+j*b[1]);ctx.stroke();
   }
 }
 function luz(x,y,z,d,c,alpha=1,escala=1){
   const a=ponto(x,y,z);if(!a||alpha<=0)return;
   const k=min(2.5*W,d*a[2]),w=k*.5,h=w*escala;
   if(a[0]<-w||a[0]>W+w||a[1]<-h||a[1]>H+h)return;
   let m=halos.get(c);if(!m){
     m=tela(128,128);const b=m.getContext('2d'),f=b.createRadialGradient(64,64,0,64,64,64);
     f.addColorStop(0,c+'f0');f.addColorStop(.06,c+'b3');f.addColorStop(.17,c+'61');f.addColorStop(.44,c+'21');f.addColorStop(1,c+'00');
     b.fillStyle=f;b.fillRect(0,0,128,128);halos.set(c,m);
   }
   ctx.save();ctx.globalAlpha=clamp(alpha,0,1);ctx.globalCompositeOperation='lighter';
   ctx.drawImage(m,a[0]-w,a[1]-h,k,k*escala);ctx.restore();
 }
 // Subdivide along the surface axis with the largest depth spread. Adjacent
 // triangles share the same projected corners; a half-pixel lap avoids seams.
 function triangulo(im,A,B,C){
   const x=A[0],y=A[1],u=A[2],v=A[3],
   x1=B[0]-x,x2=C[0]-x,y1=B[1]-y,y2=C[1]-y,
   u1=B[2]-u,u2=C[2]-u,v1=B[3]-v,v2=C[3]-v,det=u1*v2-u2*v1;
   if(abs(det)<1e-6||abs(x1*y2-x2*y1)<.02)return;
   const a=(x1*v2-x2*v1)/det,b=(y1*v2-y2*v1)/det,
   c=(x2*u1-x1*u2)/det,d=(y2*u1-y1*u2)/det;
   const mx=x+(x1+x2)/3,my=y+(y1+y2)/3;
   ctx.save();ctx.beginPath();
   const margem=(p,i)=>{
     const tx=p[0]-mx,ty=p[1]-my,k=.83/(hypot(tx,ty)+.1);
     if(i)ctx.lineTo(p[0]+tx*k,p[1]+ty*k);else ctx.moveTo(p[0]+tx*k,p[1]+ty*k);
   };
   margem(A,0);margem(B,1);margem(C,1);ctx.closePath();ctx.clip();
   ctx.setTransform(a,b,c,d,x-a*u-c*v,y-b*u-d*v);ctx.drawImage(im,0,0);ctx.restore();
 }
 function malha(im,a,b,c,d,n=0){
   let q=[a,b,c,d];
   if(!visivel(q))return;
   const dw=abs(a[2]-b[2]),dh=abs(a[2]-d[2]),z=max(.18,min(a[2],b[2],c[2],d[2]));
   const erro=max(dw,dh)/z;
   if(n<(eco?4:6)&&erro>(eco?.5:.29)){
     if(dw>dh){
       const m=entre(a,b,.5),k=entre(d,c,.5);
       malha(im,a,m,k,d,n+1);malha(im,m,b,c,k,n+1)
     }else{
       const m=entre(a,d,.5),k=entre(b,c,.5);
       malha(im,a,b,k,m,n+1);malha(im,m,k,c,d,n+1)
     }
     return;
   }
   if(q.some(v=>v[2]<plano))q=corte(q,v=>v[2]-plano);
   if(q.length<3)return;
   const s=q.map(v=>[hW+F*v[0]/v[2],hH+F*v[1]/v[2],v[3],v[4]]);
   for(let i=2;i<s.length;i++)triangulo(im,s[0],s[i-1],s[i]);
 }
 // Inversão da homografia na tela. Mantém retas as molduras das vitrines
 // e janelas mesmo bem de perto. O atlas é lido no máximo uma vez.
 function fachada(x1,z1,x2,z2,y0,y1,im,alpha=1){
   const q=[proj(x1,y0,z1),proj(x1,y1,z1),proj(x2,y1,z2),proj(x2,y0,z2)];
   if(!visivel(q))return;
   let pol=corte(q,q=>q[2]-plano);
   if(pol.length<3)return;
   pol=corte(pol,q=>q[0]-CL*q[2]);pol=corte(pol,q=>CR*q[2]-q[0]);
   pol=corte(pol,q=>q[1]-CT*q[2]);pol=corte(pol,q=>CB*q[2]-q[1]);
   if(pol.length<3)return;
   let left=W,right=0,top=H,bottom=0;
   for(const a of pol){
     const x=hW+F*a[0]/a[2],y=hH+F*a[1]/a[2];
     left=min(left,Math.floor(x));right=max(right,Math.ceil(x));
     top=min(top,Math.floor(y));bottom=max(bottom,Math.ceil(y))
   }
   const wd=right-left,ht=bottom-top;
   if(wd<1||ht<1)return;
   const limite=eco?300:510,esc=min(1,limite/max(wd,ht));
   const w=max(1,Math.ceil(wd*esc)),h=max(1,Math.ceil(ht*esc));
   const {lona,b,img,dados}=bloco(w,h),atlas=extrair(im)?.paleta;
   if(!atlas)return painel(x1,z1,x2,z2,y0,y1,im,alpha);
   const Ax=(x1-X)*cy+(z1-Z)*sy,Az=(x1-X)*sy-(z1-Z)*cy;
   const Bx=(x2-x1)*cy+(z2-z1)*sy,Bz=(x2-x1)*sy-(z2-z1)*cy;
   const n=Ax*Bz-Az*Bx,du=wd/(w*F),u=(left-hW)/F+.5*du,stride=lona.width;
   const dv=ht/(F*h),v0=(top-hH)/F+.5*dv;
   const yu=y1-Y,yh=1/(y1-y0),iw=im.width,ih=im.height;
   if(abs(n)<.00001)return;
   for(let j=0;j<h;j++){
     const v=v0+j*dv,f=cp+sp*v,dy=sp-cp*v;
     let den=u*Bz-f*Bx,uc=f*Ax-u*Az,o=j*stride;
     for(let i=0;i<w;i++,den+=du*Bz,uc-=du*Az,o++){
       const t=1/den,d=n*t,l=uc*t,k=(yu-d*dy)*yh;
       dados[o]=(d>=plano&&l>=0&&l<1&&k>=0&&k<1)?atlas[(l*iw|0)+(k*ih|0)*iw]:0;
     }
   }
   b.putImageData(img,0,0,0,0,w,h);
   ctx.globalAlpha=alpha;
   ctx.drawImage(lona,0,0,w,h,left,top,wd,ht);
   ctx.globalAlpha=1;
 }
 function painel(x1,z1,x2,z2,y0,y1,im,alpha=1){
   if(!im||alpha<=0)return;
   const w=im.width,h=im.height;
   ctx.globalAlpha=clamp(alpha,0,1);
   malha(im,proj(x1,y1,z1,0,0),proj(x2,y1,z2,w,0),proj(x2,y0,z2,w,h),proj(x1,y0,z1,0,h));
   ctx.globalAlpha=1;
 }
 function leque(x,y,z,im,w,h,alpha=1,rot=0){
   const a=ponto(x,y,z);if(!a||alpha<=0)return;
   const l=a[2]*w,d=a[2]*h;
   if(a[0]<-l||a[0]>W+l||a[1]<-d||a[1]>H+d)return;
   ctx.save();ctx.translate(a[0],a[1]);if(rot)ctx.rotate(rot);
   ctx.globalAlpha=clamp(alpha,0,1);ctx.drawImage(im,-l/2,-d/2,l,d);ctx.restore();
 }
 function solo(x0,z0,x1,z1,y,cor){
   face([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],cor)
 }
 function parede(x1,z1,x2,z2,y0,y1,c){
   face([[x1,y0,z1],[x2,y0,z2],[x2,y1,z2],[x1,y1,z1]],c)
 }
 const r={ctx,camera,ponto,face,linha,luz,painel,fachada,leque,solo,parede};
 return r;
}
