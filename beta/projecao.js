// Mirante · projeção em metros, sem contexto gráfico dedicado ou dependências.
// +Z para a frente, +X à direita, +Y para cima. Recorte antes da perspectiva.
export const limit=(n,a,b)=>Math.max(a,Math.min(b,n));
export const tau=Math.PI*2;
export function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function layer(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
}
export function camera(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),near=.08,bloom=new Map(),draws=[];
 let s,c,b,a,hx,hy,f,X,Y,Z,w,h,lx,ly,ux,uy;
 function start(p,d,eco){
   s=Math.sin(p.yaw); c=Math.cos(p.yaw);
   X=p.x-d*s;Z=p.z-d*c;Y=(d?1.62+d*.213:1.624)+(p.altura||0);
   const pitch=p.pitch-(d?.146:0);
   a=Math.cos(pitch);b=Math.sin(pitch);
   w=canvas.width;h=canvas.height;hx=w*.5;hy=h*.47;
   f=Math.min(w*.94,h*.88)*(p.lente?1.85:1);
   lx=-hx/f;ux=-lx;ly=-hy/f;uy=(h-hy)/f;
   Object.assign(r,{X,Y,Z,w,h,f,hx,hy,eco,pitch,horizon:hy+f*b/a});
 }
 function ponto(x,y,z){
   x-=X;y-=Y;z-=Z;
   const k=x*s+z*c,d=k*a+y*b;
   if(d<near)return null;
   return [hx+f*(x*c-z*s)/d,hy+f*(k*b-y*a)/d,f/d];
 }
 function chao(x,y){
   const k=(y-hy)/f,j=(x-hx)/f,e=k*a-b;
   if(e<=0)return null;
   const d=Y/e,m=a+k*b;
   return {x:X+d*(m*s+j*c),z:Z+d*(m*c-j*s)};
 }
 function visivel(x,y,z,t){
   x-=X;y-=Y;z-=Z;
   const k=x*s+z*c,d=k*a+y*b,u=x*c-z*s,v=k*b-y*a;
   return d+t>=near&&u>=lx*d-t*1.9&&u<=ux*d+t*1.9&&v>=ly*d-t*2&&v<=uy*d+t*2;
 }
 function crossing(u,v){
   const m=(near-u[2])/(v[2]-u[2]);
   return [u[0]+(v[0]-u[0])*m,u[1]+(v[1]-u[1])*m,near]
 }
 function add(q,fill,stroke,width,grow,direct=false){
   let mask=31,clip=false,d0=0;
   const out=[];
   for(const pt of q){
     const x=pt[0]-X,y=pt[1]-Y,z=pt[2]-Z;
     const k=x*s+z*c,d=k*a+y*b,u=x*c-z*s,v=k*b-y*a;
     mask&=(d<near?1:0)|(u<lx*d?2:0)|(u>ux*d?4:0)|(v<ly*d?8:0)|(v>uy*d?16:0);
     if(d<near)clip=true;
     out.push([u,v,d]);d0+=d;
   }
   if(mask)return;
   let poly=out;
   if(clip){
     poly=[];
     let prev=out[out.length-1];
     for(const cur of out){
       if((cur[2]<near)!==(prev[2]<near))poly.push(crossing(prev,cur));
       if(cur[2]>=near)poly.push(cur);
       prev=cur;
     }
     if(poly.length<2)return;
   }
   d0=Math.max(near,d0/q.length);
   for(const v of poly){
     const k=f/v[2];v[0]=hx+v[0]*k;v[1]=hy+v[1]*k;
   }
   const item={d:d0-(grow?.024:0),poly,fill,stroke,width:grow?limit(f*grow/d0,width,120):width};
   if(direct)draw(item);else draws.push(item)
 }
 function face(q,color,border,l=.65){add(q,color,border,l)}
 function linha(q,color,width=.022,min=.6){
   // Split long outlines to avoid long visibility jumps at floor level.
   if(q.length===2)add(q,null,color,min,width);
   else for(let i=1;i<q.length;i++)add([q[i-1],q[i]],null,color,min,width)
 }
 function solo(x0,z0,x1,z1,y,color){face([[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],color)}
 function tapete(x0,z0,x1,z1,color){add([[x0,0,z0],[x0,0,z1],[x1,0,z1],[x1,0,z0]],color,null,0,0,true)}
 function piso(q,color){add(q,color,null,0,0,true)}
 function parede(x0,z0,x1,z1,y0,y1,color){face([[x0,y0,z0],[x0,y1,z0],[x1,y1,z1],[x1,y0,z1]],color)}
 function caixa(x,y,z,w,h,d,top,front=top,side=front){
   if(!visivel(x,y+h*.5,z,(w+h+d)*.5))return;
   const x0=x-w*.5,x1=x+w*.5,z0=z-d*.5,z1=z+d*.5;
   if(Y>y+h)solo(x0,z0,x1,z1,y+h,top);
   if(Y<y)solo(x0,z0,x1,z1,y,side);
   if(X<x0||X>x1)parede(X<x0?x0:x1,z0,X<x0?x0:x1,z1,y,y+h,side);
   if(Z<z0||Z>z1)parede(x0,Z<z0?z0:z1,x1,Z<z0?z0:z1,y,y+h,front);
 }
 function luz(x,y,z,size,col,alpha=1,v=1){
   if(alpha<=0||!visivel(x,y,z,size*Math.max(v,1)*.5))return;
   const pt=ponto(x,y,z);if(!pt)return;
   const u=Math.min(w*2,pt[2]*size);
   if(u<1)return;
   let m=bloom.get(col);
   if(!m){
     const o=layer(96,96),f=o.createRadialGradient(48,48,0,48,48,48);
     for(const [t,al] of [[0,'ec'],[.07,'91'],[.22,'49'],[.58,'14'],[1,'00']])f.addColorStop(t,col+al);
     o.fillStyle=f;o.fillRect(0,0,96,96);m=o.canvas;bloom.set(col,m)
   }
   draws.push({d:f/pt[2]-.12,pt,m,u,v,alpha:limit(alpha,0,1)});
 }
 function placa(x,y,z,str,height,color){
   const pt=ponto(x,y,z);if(!pt)return;
   const font=height*pt[2];
   if(font<5||font>h*.43)return;
   draws.push({d:f/pt[2]-.18,pt,str,font,color})
 }
 function draw(n){
   if(n.poly){
     const q=n.poly;ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);
     for(let i=1;i<q.length;i++)ctx.lineTo(q[i][0],q[i][1]);
     if(n.fill){ctx.closePath();ctx.fillStyle=n.fill;ctx.fill()}
     if(n.stroke){ctx.strokeStyle=n.stroke;ctx.lineWidth=n.width;ctx.stroke()}
   }else if(n.m){
     ctx.globalAlpha=n.alpha;ctx.globalCompositeOperation='lighter';
     ctx.drawImage(n.m,n.pt[0]-n.u/2,n.pt[1]-n.u*n.v/2,n.u,n.u*n.v);
     ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
   }else{
     ctx.font='bold '+n.font+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillStyle=n.color;ctx.fillText(n.str,n.pt[0],n.pt[1]);
   }
 }
 function grupo(x,y,z,fn){
   const start=draws.length;
   fn();
   const d=((x-X)*s+(z-Z)*c)*a+(y-Y)*b;
   for(let i=start;i<draws.length;i++)draws[i].d=d;
 }
 function flush(){
   draws.sort((u,v)=>v.d-u.d);
   for(const n of draws)draw(n);
   draws.length=0;
 }
 const r={ctx,start,ponto,chao,visivel,face,linha,solo,tapete,piso,parede,caixa,luz,placa,grupo,flush};
 return r;
}
