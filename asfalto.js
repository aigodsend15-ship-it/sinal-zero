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
 const [granulado,nuvens]=mapaRuido(),passos=agua();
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
   if(hash===chave){r.ctx.drawImage(buffer,0,y0,r.W,r.H-y0);passos(r,p,s);return}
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
       // A luz vaza pelos vãos da oficina e da cozinha, não pelo rodapé.
       // As juntas e o dreno continuam por cima deste rebote difuso.
       if(!s&&x< -6.1&&z> -3&&z<9){
         const bici=z>3,u=x-xE,v=abs(z-(bici?6:0));
         const f=min(1,(4-u)*.8,u*2,(3-v)*1.45)*(1+n*.29+po*.21);
         const ganho=f/(1+.57*(u-1.01)**2+.11*v*v);
         if(bici){R+=ganho*30;G+=ganho*21;B+=ganho*52}
         else{R+=ganho*65;G+=ganho*29;B+=ganho*11}
       }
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
   passos(r,p,s);
 }
}


// O vidro vê o bonde do outro lado da calçada. Projeta-se a imagem virtual
// na lâmina: ela desliza em relação à moldura e desaparece onde há balcão.
export function vidro(r,x,z,t){
 const d=r.X-x;
 if(d<=0||d>9.3||abs(z-r.Z)>10)return;
 const ciclo=z>3,left=ciclo?z-2.76:z+.26,right=z+2.76;
 const pane=(a,b,i,j,c)=>{
   a=max(left,a);b=min(right,b);i=max(.2,i);j=min(2.6,j);
   if(a<b&&i<j)r.parede(x,a,x,b,i,j,c)
 };
 // Aproximação de Fresnel. A visão frontal deixa a loja quase transparente.
 const dz=r.Z-(left+right)*.5,glance=1-d/Math.sqrt(d*d+dz*dz);
 const b=r.ctx,old=b.globalAlpha;
 b.globalAlpha=old*min(1,9.3-d,10-abs(z-r.Z))*(.42+.54*glance*glance);
 pane(left,right,.2,2.6,'#92d7ff20');
 pane(left,right,2.50,2.6,'#10283d52');
 const f=d/(d+8.48),o=r.Z*(1-f),y=r.Y*(1-f);
 const ref=(a,b,i,j,c)=>pane(o+f*a,o+f*b,y+f*i,y+f*j,c);
 if(o+4.6*f>left&&o-4.6*f<right){
   ref(-4.6,4.6,.31,2.91,'#13334b49');
   for(const s of [-1,1]){
     ref(s*2.69-1.34,s*2.69+1.34,.89,2.2,'#6699c141');
     ref(s*1.2-.056,s*1.2+.056,.42,2.6,'#ffb56186');
   }
   ref(-4.6,4.6,2.65,2.79,'#8bffdf7e');
   ref(-4.6,4.6,.46,.54,'#8bffdf5d');
 }
 const rail=d/(d+7.87);
 pane(left,right,r.Y*(1-rail),r.Y*(1-rail)+rail*.023,'#93ffea6e');
 // Condensação no lado de fora. As gotas têm coordenadas métricas, não são
 // presas à câmera; a animação é suspensa pelo mesmo relógio da cidade.
 if(d<4.1&&abs(dz)<5.4){
   b.globalAlpha=min(old,b.globalAlpha*min(1,4.1-d,5.4-abs(dz))*1.8);
   b.beginPath();
   const n=r.eco?19:49;
   for(let i=0;i<n;i++){
     const u=(.13+i*.618034)%1;
     const v=i%5?(.37+i*.37286)%1:(.47+i*.28153+t*(.033+.011*(i%3)))%1;
     const a=r.ponto(x,2.54-v*2.28,left+.045+u*(right-left-.09));
     if(!a||a[0]<0||a[0]>r.W||a[1]<0||a[1]>r.H)continue;
     const h=min(16,max(1,a[2]*(i%5?.005:.031)));
     b.moveTo(a[0],a[1]);b.lineTo(a[0],a[1]-h);
   }
   b.strokeStyle='#cbf4ff78';b.lineWidth=max(.72,r.W*.0011);b.stroke();
 }
 b.globalAlpha=old;
 pingos(r,x,z,t);
}
// Ondas curtas no plano da rua. Projetar o anel no mundo em vez de deformar
// uma elipse na tela mantém o ponto de impacto fixo quando o olhar gira.
function onda(r,x,z,u,raio,cor){
 if(u<0||u>=1)return;
 const a=r.ponto(x,.039,z);
 if(!a||a[0]<-60||a[0]>r.W+60||a[1]>r.H+60||a[1]<-60)return;
 const c=r.ctx,d=raio*(.1+u*.9),alpha=c.globalAlpha;
 c.beginPath();
 for(let i=0;i<=12;i++){
   const q=i*Math.PI/6,b=r.ponto(x+d*cos(q),.039,z+d*sin(q));
   if(!b)return;
   if(i)c.lineTo(b[0],b[1]);else c.moveTo(b[0],b[1])
 }
 c.globalAlpha=alpha*(1-u);c.strokeStyle=cor;
 c.lineWidth=min(1.8,max(.7,a[2]*.004));c.stroke();c.globalAlpha=alpha;
}
function agua(){
 // Quatro posições de pisada, nunca uma partícula por quadro. Sincroniza
 // com o mesmo contador de passos que gera o som; sem arrasto no teleporte.
 const pes=[];
 let ultimo=-1;
 return (r,p,s)=>{
   const n=floor(p.passo/Math.PI);
   if(s||p.reduzido||p.modo!=='rua'||p.x< -8.97){
     ultimo=n;pes.length=0;return
   }
   if(n===ultimo+1&&n&&p.vel>.1){
     const lado=n%2?.108:-.108;
     pes.unshift({x:p.x+lado*cos(p.yaw),z:p.z+lado*sin(p.yaw),t:p.t});
     if(pes.length>4)pes.pop()
   }
   ultimo=n;
   if(p.pitch>.05||!pes.length)return;
   for(const a of pes){
     const age=(p.t-a.t)*.89;
     if(age>1||age<0)break;
     onda(r,a.x,a.z,age,.26,'#b6f2ff66');
     if(!r.eco)onda(r,a.x,a.z,age-.14,.18,'#b6f2ff46')
   }
 }
}
function pingos(r,x,z,t){
 if(!t||r.X<x+1.37)return;
 for(let i=0;i<3;i++){
   const q=z+(i===0?-2.51:i===1?.53:2.28);
   const a=(t+.49*i+z*.13)%(1.44+i*.17),u=min(1,a/.844),f=x+.99+.205*u;
   if(a<.844){
     const y=3.54-3.5*u*u;
     r.linha([[f-.003,y+.079*u,q],[f,y,q]],'#ccedff88',.005);
   }else onda(r,f,q,(a-.844)*1.76,.142,z?'#b5e2ffa6':'#ffd491a6')
 }
}
