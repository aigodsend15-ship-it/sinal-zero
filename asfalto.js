// Reflexão planar seletiva. Da câmera virtual sob a rua, o raio da poça
// encontra a vitrine ou o bonde. O pavimento interfere na reflexão no mundo,
// e não em UV da câmera. A malha menor é independente do tamanho do visor.
import {tela,semente,extrair} from './prisma.js';
import {LINHA,CAIS,PRACA,FIM} from './percurso.js';
const {min,max,abs,floor,sin,cos}=Math;
function mapaRuido(){
 const campo=new Float32Array(256*256),R=semente(2203);
 for(let n=0;n<65536;n++)campo[n]=R();
 const q=new Float32Array(65536);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   let s=0,a=.52;
   for(const d of [32,16,8,4,2,1]){
     const i=x&-d,j=y&-d,k=(i+d)&255,l=(j+d)&255;
     let u=(x-i)/d,v=(y-j)/d;u=u*u*(3-2*u);v=v*v*(3-2*v);
     const aa=campo[j*256+i]*(1-u)+campo[j*256+k]*u,bb=campo[l*256+i]*(1-u)+campo[l*256+k]*u;
     s+=a*(aa+(bb-aa)*v);a*=.63;
   }
   q[x+y*256]=s;
 }
 return [campo,q]
}
export function asfalto(atlas){
 const [granulado,nuvens]=mapaRuido();
 const loja=atlas.lojas.map(g=>g.map(extrair));
 if(loja.some(g=>g.includes(null)))return ()=>{};
 const buffer=tela(2,2),b=buffer.getContext('2d');
 let imagem,chave='';
 return (r,p,s)=>{
   if(p.interior&&p.modo==='viagem'&&p.porta<.2)return;
   const xE=s?-15.1:-10.1,zE=-s*LINHA;
   if((!s||p.z>CAIS)&&abs(p.z-zE)>32||r.horizonte>r.H||r.X> -1.2&&sin(p.yaw)>.6)return;
   const y0=max(0,floor(r.horizonte));
   const w=min(r.W,r.eco?250:502),h=min(floor((r.H-y0)*w/r.W)+1,r.eco?204:356);
   if(h<2)return;
   if(buffer.width!==w||buffer.height!==h){
     buffer.width=w;buffer.height=h;imagem=b.createImageData(w,h)
   }
   const hash=[w,h,p.reles,r.W,r.H,p.x,p.z,p.yaw,p.pitch,p.trem,p.porta,p.interior].join('|');
   if(hash===chave){r.ctx.drawImage(buffer,0,y0,r.W,r.H-y0);return}
   chave=hash;
   const pixels=imagem.data;pixels.fill(0);
   const sy=sin(p.yaw),cy=cos(p.yaw),sp=sin(p.pitch),cp=cos(p.pitch);
   const W=r.W/r.F,H=(r.H-y0)/r.F,u0=(y0-r.hH)/r.F,X=r.X,Y=r.Y,Z=r.Z;
   const lados=loja[s],fresnel=s?.38:.46,fator=1+3.35/Y;
   for(let j=0;j<h;j++){
     const v=u0+(j+.5)*H/h,den=v*cp-sp;
     if(den<.018)continue;
     const k=Y/den,frente=(v*sp+cp)*k;
     const dx=k*W/w*cy,dz=k*W/w*sy;
     let x=X+frente*sy+(.5-w*.5)*dx,z=Z-frente*cy+(.5-w*.5)*dz;
     for(let i=0;i<w;i++,x+=dx,z+=dz){
       const zL=z-zE;
       // Na ponte e na praça a cor refletida vem do vidro lateral,
       // das luminárias e das coberturas em vez do casco do bonde.
       if(s&&z<CAIS){
         const ponte=z>PRACA;
         if(ponte?(x< -13.4||x> -3.6):(z<FIM-.42||x< -30.4||x> -2.6))continue;
         const iu=(floor(x*48)&255)+(floor(z*46)&255)*256;
         const n=granulado[iu]-.5,ns=nuvens[(floor(x*38)&255)+(floor(z*34)&255)*256];
         const rug=max(0,.68-ns),glace=(1+n*.63)/(1+86*rug*rug);
         const u=x+(.44*n+.38*(ns-.6)),v=z+.6*n;
         const r=ponte?min(abs(u+13),abs(u+4)):abs(u+30);
         const sol=ponte?0:max(0,v*-1-160)*.11,azul=ponte?1/(1+r*r*.35):1/(1+r*r*.08)+1/(1+.07*(u+12)**2+.06*(v+157)**2);
         const k=(.78+.34*n+.33*ns),luz=glace*(ponte?p.reles>=1?1:.51:p.reles>=2?1:.58);
         // A marquise cobreada da Oficina e os arcos do viaduto têm
         // alturas diferentes. A poça usa a imagem virtual abaixo do piso.
         let quente=0,claro=0;
         if(ponte){
           const a=X+(u-X)*fator,b=Z+(v-Z)*fator;
           if(a> -12.5&&a< -4.5&&b> -146&&b< -126){
             const d=min(abs(b+127),abs(b+136),abs(b+145));
             const luz=glace/(1+7*d*d);
             if(p.reles)claro=luz;else quente=luz
           }
         }else if(x< -20&&x<X-.18){
           const d=(-31.15-x)/(x-X),a=abs(v+(v-Z)*d+153.4),h=Y*d+n*.48;
           if(a<3.74&&h<4.74){
             const borda=h>3.65||h<.96;
             quente=glace*(borda?.63:abs(a-2.5)<.5?.86:.17);
             claro=glace*(a<1.32&&abs(h-2.39)<.59?.9:.1);
             if(p.reles>=3&&borda)claro+=quente*.8
           }
         }
         const o=(j*w+i)*4;
         pixels[o]=21*k+glace*sol*50+azul*23*luz+120*quente+59*claro;
         pixels[o+1]=32*k+glace*sol*27+azul*83*luz+62*quente+109*claro;
         pixels[o+2]=48*k+glace*sol*15+azul*89*luz+23*quente+126*claro;
         pixels[o+3]=248;continue;
       }
       if(x<xE||x> -1.845||abs(zL)>15.4)continue;
       const iu=(floor(x*52)&255)+(floor(z*52)&255)*256;
       const n=granulado[iu]-.5,ns=nuvens[(floor(x*42)&255)+(floor(z*37)&255)*256];
       const po=1/(1+75*(max(0,.72-ns)**2));
       const rug=1.12-po*.88;
       const gx=min(1,abs(x+1.85)*.82),gx2=min(1,(x-xE)*.87);
       const asp=(n*.39+1)*(1.03+(.76-ns)*.46)*(.62+.38*gx*gx2);
       let R=(s?39:19)*asp,G=(s?30:35)*asp,B=(s?39:49)*asp;
       const ux=x-X,uz=z-Z;
       if(abs(ux)>.03){
         const F=(ux>0?-1.62-x:xE-x)/ux;
         const y=Y*F+rug*(n*.82+(ns-.64)*.4)*min(3.1,1+F*.65);
         const l=zL+uz*F+rug*(granulado[(iu+112)&65535]-.5)*.24;
         let fr=50,fg=68,fb=90;
         if(y>=-.36&&y<20){
           if(ux>0&&abs(l)<4.64&&y<3.12){
             const q=abs(l),aberta=q<1.18*p.porta;
             fr=37;fg=67;fb=76;
             if(y<.36||y>2.87){fr=110;fg=148;fb=145}
             if(y>.43&&y<.58||y>2.71&&y<2.82){fr=34;fg=255;fb=214}
             if(y>.9&&y<2.33&&q>1.3){fr=67;fg=96;fb=115}
             if(aberta){fr=73;fg=152;fb=167}
             if(abs(q-1.23)<.105||y>.62&&y<.73||y>2.29&&y<2.48){fr=450;fg=233;fb=98}
             if(q<1.16&&y>2.43&&y<2.56){fr=400;fg=308;fb=180}
           }else if(ux<0&&abs(l)<15&&y>0&&y<4.28){
             const u=(l+15)/6,K=floor(u),c=lados[K];
             const q=(c.w-1-floor((u-K)*c.w)+c.w*floor((1-y/4.28)*(c.h-1)))*4;
             fr=c.d[q];fg=c.d[q+1];fb=c.d[q+2];
           }else{
             fr=s?71:48;fg=s?45:67;fb=s?58:90;
             if(abs(l%3)<.2&&y>3){fr=102;fg=128;fb=144}
           }
         }
         const op=po*(fresnel+min(.4,k*.032))*(1+n*.38);
         R+=op*(fr-R);G+=op*(fg-G);B+=op*(fb-B)
       }
       // Colored bounce from the lower door sill and market awnings.
       const halo=1/(1+abs(x+1.76)**2+zL*zL*.46);
       const rev=(s?1.3:1)*.75/(1+(x-xE)*.45);
       R+=halo*47+rev*(s?54:15);G+=halo*83+rev*23;B+=halo*68+rev*(s?18:31);
       // Grelha na linha de gotejamento do toldo. Ranhuras recuam
       // suavemente antes que o passo do sensor possa causar cintilação.
       const calha=abs(x-xE-1.42);
       if(calha<.165&&k<9){
         const junta=floor((zL+15)*12)&15;
         const a=calha>.144?1.24:calha>.124||junta===15?.13:calha<.027||junta===0?.76:junta&1?.24:.61;
         const op=min(1,(9-k)*.27)*.87,aco=a*(1+n*.37);
         R+=op*(74*aco-R);G+=op*(93*aco-G);B+=op*(104*aco-B)
       }
       const o=(j*w+i)*4;pixels[o]=R;pixels[o+1]=G;pixels[o+2]=B;pixels[o+3]=247
     }
   }
   b.putImageData(imagem,0,0);
   r.ctx.drawImage(buffer,0,y0,r.W,r.H-y0);
 }
}

