import {vizinhanca} from './passantes.js';
import {festival,folia} from './lanternas.js';
import {desenharEstufa,portal} from './estufa.js';
import {prisma,semente} from './prisma.js';
import {desenharPoca} from './mare.js';
import {asfalto} from './asfalto.js';
import {vitrines} from './lojas.js';
import {criarAtlas} from './atlas.js';
import {costa,vazante} from './vazante.js';
import {LINHA,clamp,mistura,CAIS,PRACA,FIM} from './percurso.js';
const {sin,cos,atan,hypot,PI,abs,min,max,floor}=Math,TAU=PI*2;
const gelo='#58f6dd',quente='#ff994f',amarelo='#ffd995',rosa='#ff607e';
const grad=(c,a,b,cores)=>{
 const g=c.createLinearGradient(0,a,0,b);for(const [t,k] of cores)g.addColorStop(t,k);return g
};
function curvo(r,a,b,d,c,e=.026,n=12){
 const v=[];
 for(let i=0;i<=n;i++){
   const t=i/n;v.push([mistura(a[0],b[0],t),mistura(a[1],b[1],t)-4*d*t*(1-t),mistura(a[2],b[2],t)])
 }
 r.linha(v,c,e);
}
function faixa(r,x,y,z,x1,y1,z1,a,c){
 r.face([[x,y,z],[x1,y1,z1],[x1,y1+a,z1],[x,y+a,z]],c)
}
function ceu(r,p,a){
 const {ctx:b,W,H,F,hW,horizonte:h}=r,w=a.ceu.width,l=a.ceu.height;
 const u=w*((p.yaw/TAU+.5)%1+1)%w,f=W*.5/F,abr=atan(f)*2/TAU*w;
 const altura=l*F*TAU/w;
 b.fillStyle='#0a1831';b.fillRect(0,0,W,H);
 // Panorama íntegro em 360°, sem salto ao cruzar o meridiano.
 for(const off of [-w,0,w]){
   const x=hW+(off-u)*W/abr;
   if(x>W||x+W*w/abr<0)continue;
   const faixas=a.ceu.faixas,passo=w*W/abr/faixas.length;
   for(let j=0;j<faixas.length;j++){
     const u=x+j*passo;
     if(u<=W&&u+passo>=0)b.drawImage(faixas[j],u,h-altura*.98,passo+.4,altura)
   }
 }
 const y=clamp(h,0,H);
 b.fillStyle=grad(b,y,y+H*.51,[[0,'#20455d'],[.12,'#162e44'],[.4,'#102338'],[1,'#08101c']]);
 b.fillRect(0,y,W,H-y+1);
}
function edificio(r,a,T){
 const {x,z,w,h,k,cor=ciano(k)}=T,frente=x<0?1:-1,xx=x+frente*w*.28;
 const l=z-w*.5,g=z+w*.5;
 const base=T.base??0,topo=base+h;
 const nivel=z< -84?-3.7:base;
 if(abs(r.Z-z)>79||abs(r.X-x)>58)return;
 // Return planes with a darker exposed side. Frame edge and a roof beacon.
 const zL=r.Z<z?l:g;
 r.parede(xx,zL,x-frente*w*.5,zL,nivel,topo,'#101e32');
 if(nivel<base){
   r.parede(xx,l,xx,g,nivel,base,'#112536');
   r.parede(xx,l,xx,g,.11,.42,'#4b766f');
 }
 if(z< -90&&x<0&&r.Z< -122&&r.Z<l){
   r.fachada(x-frente*w*.5,zL,xx,zL,nivel,topo,a.longe[(k+2)%5]);
   r.parede(xx,zL,x-frente*w*.5,zL,.18,.29,'#75cacf');
 }
 r.parede(xx,l,xx,g,base,topo,'#152940');
 if(abs(r.X-xx)>2){
   r.fachada(xx,frente===1?g:l,xx,frente===1?l:g,base,topo,T.perto?a.torres[k%5]:a.longe[k%5]);
 }
 if(h>20){
   r.parede(xx,l,xx,g,topo-.5,topo,'#142537');
   r.parede(xx,l,xx,g,topo-.19,topo-.11,cor);
   r.linha([[x,topo,z],[x,topo+3,z]],'#142033',.135);
   r.luz(x,topo+3,z,2.4,rosa,.85);
 }
 if(T.perto){
   r.parede(xx,g,xx,l,base,base+.14,cor);
   r.linha([[xx,base,l],[xx,topo,l]],'#1d3347',.18);
   r.linha([[xx,base,g],[xx,topo,g]],'#111f36',.25);
 }
}
function ciano(k){return [gelo,quente,'#76b9ff',rosa,'#ba95fe'][k%5]}
function arco(r,x,y,z,R,cor,neon=false){
 const q=[];
 for(let i=0;i<=48;i++)q.push([x,y+R*sin(i/48*TAU),z+R*cos(i/48*TAU)]);
 r.linha(q,cor,neon?.13:.55);
}
function infraestrutura(r,p,t){
 // Elevated suspended walkways. Their lower edges are beacons from the street.
 for(const [z,y,co] of [[-22,7.8,gelo],[-76,8.9,rosa],[-129,8.5,quente],[20,8.2,quente]]){
   if(abs(r.Z-z)>60)continue;
   r.parede(-22,z,22,z,y,y+2.85,'#122736');
   for(let j=-20;j<=20;j+=2.1){
     r.parede(j,z,j+1.85,z,y+.61,y+2.44,'#32516a');
     r.parede(j,z,j+1.85,z,y+2.13,y+2.23,co+'aa');
     r.parede(j+.2,z,j+.26,z,y+.71,y+2,'#142332');
   }
   r.solo(-22,z-1.4,22,z+1.4,y,'#0b1325');
   r.parede(-22,z,22,z,y+.22,y+.34,co);
   for(let k=-7;k<=7;k+=3.5)r.luz(k,y+.2,z,3.8,co,.42,.36);
   curvo(r,[-19,y-1,z],[16,y-1,z-2],1.3,'#06111c',.045);
 }
 // A circular transfer station at midspan, seen from the glass wall.
 if(r.Z< -8&&r.Z>-101){
   const z=-54;
   arco(r,27,11,z,10.4,'#1b2a3c');arco(r,26.9,11,z,10.1,quente,true);arco(r,28.1,11,z,10.8,gelo,true);
   for(let k=0;k<10;k++){
     const o=k*TAU/10,dy=11+10.36*sin(o),dz=z+10.36*cos(o);
     r.luz(27,dy,dz,3.3,quente,.73);
     r.parede(27,dz-.62,27,dz+.62,dy-1.15,dy+.25,'#1d364a');
     r.parede(27,dz-.56,27,dz+.56,dy-.6,dy-.13,amarelo);
   }
   faixa(r,27,1,z-5,27,11,z,.86,'#21435e');
   faixa(r,27,1,z+5,27,11,z,.86,'#21435e');
 }
 const z=-16-(t*4)%60;
 for(const s of [-1,1]){
   const x=s*14;
   const u=s===1?z:-133-z;
   r.parede(x,u,x,u+5,9.8,10.85,'#21344c');
   r.parede(x,u+.15,x,u+4.9,10.34,10.68,'#ffb99c');
   r.luz(x,10.1,u,3,rosa,.94,.36);r.luz(x,10.1,u+5,4,gelo,.8,.3)
 }
}
function canal(r,p,a,t){
 const {parede,luz,linha,leque}=r,centro=p.z< -12&&p.z> -100;
 if(!p.interior&&Math.abs(p.x)>2.2)return;
 // A lower city passes below the elevated tram. Two carriageways move in
 // opposite directions, a near viaduct and overhead cables establish parallax.
 const centroZ=Math.round(p.z/4)*4;
 for(const s of [-1,1]){
   if(s<0&&!centro)continue;
   if(s*Math.sin(p.yaw)<-.65&&Math.abs(p.pitch)<.68)continue;
   const x=s*(centro?13:11),n=s*(centro?7.8:6);
   for(let i=-3;i<=3;i++){
     const z=centroZ+i*8;
     parede(x,z-4,x,z+4,-7.2,centro?.07:3.8,'#163444');
     if(!centro&&Math.abs(p.z-z)<14)r.fachada(x,z-4,x,z+4,0,3.96,a.lojas[0][(i+5)%5]);
     for(let l=0;l<2;l++){
       const y=-1.2-l*2.35;
       const co=(i+l)%3?gelo:quente;
       parede(x,z-4,x,z+4,y-.2,y+1.33,'#0b192d');
       for(let k=0;k<5;k++){
         const z0=z-3.7+k*1.6;
         parede(x,z0,x,z0+1.18,y,y+.7,(i+k)%2?'#487790':'#294559');
         parede(x,z0,x,z0+1.18,y+.66,y+.75,co);
       }
       if(!r.eco)luz(x,y+.65,z,4.4,co,.39,.45)
     }
   }
   for(let l=0;l<2;l++){
     const x0=n+l*2*s,y=-1.47-l*1.55;
     parede(x0,p.z-44,x0,p.z+44,y-.35,y,'#142339');
     parede(x0,p.z-44,x0,p.z+44,y-.18,y-.1,l?gelo:'#f3638a');
     for(let k=0;k<5;k++){
       const z=centroZ-27+11*k+((t*(l?6.3:4.6))%11)*(l?-1:1);
       const co=l?'#b1f6ff':'#ffa28c';
       parede(x0,z,x0,z+3.1,y,y+.48,'#385672');
       parede(x0,z+.57,x0,z+2.7,y+.45,y+.83,'#182f41');
       parede(x0,z+.69,x0,z+2.59,y+.52,y+.73,'#527d8d');
       linha([[x0,y+.25,z],[x0,y+.25,z+3.1]],co,.055);
       luz(x0,y+.22,z,1.65,co,.87,.41)
     }
   }
   for(let k=-3;k<=3;k++){
     const z=Math.floor(p.z/8)*8+k*8;
     const f=s*4.85;
     parede(f,z-.09,f,z+.09,-6.3,1.12,'#0b1a2d');
     parede(f,z-.068,f,z+.068,.35,1.12,quente);
     luz(f,1.1,z,1.2,quente,.68);
   }
   for(let k=0;k<4;k++)parede(s*4.9,p.z-45,s*4.9,p.z+45,-.25+k*.23,-.223+k*.23,'#6490a9');

 }
}
function calcada(r,p,t,piso){
 const {luz,linha,parede}=r;
 const z=p.trem;
 const s=p.z< -56?1:0,b=-s*LINHA,esq=s?-15.1:-10.1;
 // Interromper o trilho antes da praça; no Mercado a plataforma acaba no viaduto.
 let solo=r.solo;
 // Clipped guideways through two stations with a lower-level city in between.
 solo(-2.22,-143,2.22,38,.001,'#121d29');
 for(const q of [-1.13,1.13]){
   solo(q-.19,-143,q+.19,38,.004,'#070e17');
   solo(q-.058,-143,q+.058,38,.006,'#8499a3');
   solo(q-.028,-143,q+.028,38,.011,'#d3e5e0');
 }
 for(let i=-2;i<=2;i++){
   const n=floor((p.z+3)/7)*7+7*i;
   if(n>-143)solo(-1.56,n,1.56,n+.13,.006,'#0c111c');
 }
 if(s&&p.z< -88){
   r.solo(-13.4,PRACA,-3.6,CAIS,.015,'#183344');
   r.solo(-30.4,FIM-.42,-2.6,PRACA,.015,'#182638');
 }
 if(abs(p.z-b)<44){
   if(s)solo=(x,z,u,v,y,c)=>{if(v>CAIS)r.solo(x,max(z,CAIS),u,v,y,c)};
   solo(esq,b-18,-1.84,b+18,.015,s?'#2d242e':'#182939');
   piso(r,p,s);
   for(let f=esq;f< -1.9;f+=1.15)solo(f,b-18,f+.014,b+18,.019,'#050913bd');
   for(let m=-17;m<=16;m++){
     const v=b+1.05*m;
     solo(esq,v,-1.9,v+.02,.018,'#07111ca6');
     solo(esq,v+.02,-1.9,v+.03,.018,'#d9edee22');
     if(m%3===0)solo(-2.83,v,-2.74,v+.66,.021,'#97b0b7a6');
   }
   for(let j=0;j<5;j++)solo(-2.59+j*.046,b-18,-2.57+j*.046,b+18,.02,'#c89556b5');
   solo(-2.27,b-18,-2.19,b+18,.025,s?quente:gelo);
   solo(-2.07,b-18,-1.89,b+18,.025,'#647b83');
   for(let i=-17;i<=17;i++)solo(-2.05,b+i,-1.9,b+i+.46,.028,'#d6edf588');
   for(let i=-14;i<16;i+=3){
     const k=b+i,co=s?quente:gelo;
     solo(-2.84,k,-2.82,k+.85,.035,co);luz(-2.79,.04,k,.74,co,.48,.51);
   }
   for(let i=0;i<4;i++){
     const x=-3.04-i*.29;
     solo(x,b-.81,x+.154,b+.81,.036,'#b4dfdc66')
   }
   for(let j=0;j<6;j++)solo(esq+j*.19,b-16,esq+j*.19+.26,b+16,.017,'#040c152c');
   // Shallow rings, each expanding independently under the falling drops.
   if(!p.reduzido&&!r.eco&&!p.interior){
     for(let i=0;i<26;i++){
       const x=esq+1+(i*3.731)%(abs(esq)-3.4),q=b-12+(i*11.162)%24,w=(t*1.45+i*.317)%1;
       const pt=r.ponto(x,.055,q);
       if(!pt||pt[1]>r.H||pt[0]<0||pt[0]>r.W)continue;
       const rr=min(66,pt[2]*w*.13);
       const c=r.ctx;c.strokeStyle='rgba(168,225,255,'+(.25*(1-w))+')';c.lineWidth=.82;
       c.beginPath();c.ellipse(pt[0],pt[1],rr,rr*.21,0,0,TAU);c.stroke()
     }
   }
 }
 else if(s&&p.z<CAIS)piso(r,p,s);
 for(let j=1;j<=4;j++)r.solo(-1.59-j*.076,z-4.44-j*.1,1.59+j*.076,z+4.44+j*.1,.022,'#01061155');

}
function banca(r,a,s,b,x,t,p,vitrine){
 const co=s?quente:gelo;
 const {parede,linha,luz,fachada:painel}=r;
 for(let j=-2;j<=2;j++){
   const z=b+j*6;
   const sala=!s&&(j===0||j===1);
   if(sala)vitrine(r,p,x,z,j,t);
   else painel(x,z+3,x,z-3,.04,4.28,a.lojas[s][j+2]);
   parede(x+.07,z-3,x+.07,z-2.89,0,5.34,'#0c1928');
   parede(x+.12,z-2.95,x+.12,z-2.92,.5,3.61,'#faebbb');
   const n=x+.97;
   r.face([[x,4.25,z-3],[n,3.66,z-3],[n,3.66,z+3],[x,4.25,z+3]],'#1b2638');
   parede(n,z-3,n,z+3,3.54,3.66,'#071119');
   parede(n,z-3,n,z+3,3.55,3.59,co);
   for(let i=-2;i<=2;i++){
     if(sala&&abs(i)<2)continue;
     const q=z+i*1.18;
     linha([[n,3.53,q],[n,3.18,q]],'#101824',.019);
     parede(n,q-.126,n,q+.126,2.91,3.23,i%2?co:amarelo);
     luz(n,3,q,1.25,i%2?co:amarelo,.56);
   }
 }
 for(const z of [b-14.93,b+14.93]){
   if(s&&z<b)continue;
   const en=z>b,c=en?x:-1.99,d=en?-1.99:x;
   parede(c,z,d,z,0,1,'#0d2132');
   parede(c,z,d,z,.97,1.04,co);parede(c,z,d,z,.3,.35,'#516174');
   for(let k=x+.36;k< -2.2;k+=1.36)parede(k,z,k+.076,z,0,1.12,'#263849');
   if(en){
   const centre=(x-1.99)/2,placaZ=z+(en?3.8:-3.8);
   painel(centre+(en?2.65:-2.65),placaZ,centre+(en?-2.65:2.65),placaZ,1.6,2.7,a.placas[s]);
   for(const side of [-1,1])linha([[centre+side*2.2,0,placaZ],[centre+side*2.2,1.65,placaZ]],'#465e6b',.07);}
 }
}
function toldo(r,a,s,b,x,t){
 const {luz,fachada:painel,linha,parede,solo}=r;
 const co=s?quente:gelo,frente=s?-8.4:-5.3;
 // A hanging blade is readable at eye level looking along the street.
 for(const j of [-1,1]){
   if(s&&j<0)continue;
   const z=b+j*8.6;
   linha([[x,5.72,z],[frente,5.72,z]],'#0a1424',.22);
   for(const k of [0,3.65])linha([[frente-k,5.72,z],[frente-k,4.57,z]],'#233849',.055);
   painel(frente+(r.Z>=z?-4.35:.28),z,frente+(r.Z>=z?.28:-4.35),z,3.73,4.66,a.placas[s]);
   luz(frente-1.8,4.14,z,5.9,co,.39,.58);
 }
 for(let i=-2;i<=2;i++){
   const z=b-1.2+i*6.16;
   curvo(r,[x,6.7,z],[9,6.1,z-5],1.82,'#06111a',.047);
   curvo(r,[x,6.9,z+.32],[9,6.3,z-4.68],1.31,'#091521',.025);
   if(s||i===0)for(let k=1;k<12;k++){
     const v=k/13,u=mistura(x,9,v),q=mistura(z,z-5,v),y=6.7-.6*v-7.28*v*(1-v)-.17;
     const c=s?(k%3?quente:rosa):gelo;
     const pt=r.ponto(u,y,q);
     if(pt){const ctx=r.ctx;ctx.fillStyle=s?'#ffe0a8':'#c4fff0';ctx.beginPath();ctx.ellipse(pt[0],pt[1],.053*pt[2],(s?.117:.066)*pt[2],0,0,TAU);ctx.fill()}
     luz(u,y,q,s?1.8:1.15,c,.83);
   }
 }
}
function chuva(r,p,t){
 if(p.reduzido)return;
 const {W,H,ctx:b,eco}=r;
 const limite=eco?40:126;
 b.save();b.beginPath();
 for(let i=0;i<limite;i++){
   const k=.43+(i*.7213)%1,l=H*.025*k;
   const x=(((i*53.882-t*.033*k-p.yaw*.18)%1)+1)%1*W;
   const y=((i*3.261+t*k*.95)%1)*H;
   b.moveTo(x,y);b.lineTo(x-l*.23,y+l)
 }
 b.strokeStyle=p.interior?'#a8cdff13':'#a8d8ff40';b.lineWidth=max(.68,W/1450);b.stroke();b.restore();
}
function lente(r){
 const {W,H,hW,hH,ctx:b}=r;
 const v=b.createRadialGradient(hW,hH,min(W,H)*.27,hW,hH,hypot(hW,hH)*1.05);
 v.addColorStop(0,'#04102200');v.addColorStop(.58,'#03071c18');v.addColorStop(1,'#010612aa');
 b.fillStyle=v;b.fillRect(0,0,W,H)
}
function torres(){
 const torres=[],r=semente(7052);
 for(const s of [-1,1])for(let k=0;k<18;k++){
   const z=38-k*10.5;
   if(s<0&&z< -123)continue;
   torres.push({x:s*(25+r()*11),z,w:9+r()*5,h:15+r()*34,k:k+1})
 }
 for(const s of [-1,1])for(let k=0;k<13;k++){
   const z=27-k*13;
   if((s<0&&z< -119)||(z< -16&&z>-96)||(s===1&&k%4===2))continue;
   torres.push({x:s*(s<0?(z< -56?19.5:14.6):13.5),z,w:12.9,h:14+r()*20,k,perto:true,base:s<0?3.85:-3.7})
 }
 return torres;
}
export function criarCidade(canvas,bonde){
 const r=prisma(canvas),a=criarAtlas(),L=torres(),piso=asfalto(a),pessoas=vizinhanca(r),vitrine=vitrines();
 function desenhar(p,eco=false){
   r.pessoas.length=0;r.camera(p,eco);const t=p.reduzido?0:p.t;
   ceu(r,p,a);
   if(p.modo==='estufa'){desenharEstufa(r,p,a,t);folia(r,p,t);lente(r);return}
   for(const b of L)b.dist=hypot(p.z-b.z,p.x-b.x);
   L.sort((a,b)=>b.dist-a.dist);
   for(const b of L)if(b.dist<(eco?49:73))edificio(r,a,b);
   infraestrutura(r,p,t);
   canal(r,p,a,t);
   // Descarte por bairro antes do custo de fachadas e ponte. Na direção
   // oposta a praça inteira está atrás da câmera, inclua a margem de FOV.
   const c=cos(p.yaw),u=abs(sin(p.yaw)),v=r.hW/r.F;
   const costas=abs(p.pitch)<.49&&c<-.22&&-c>u*v+.15;
   const proximo=p.z< -91&&(p.z< -114||!costas);
   if(proximo)costa(r,p,a,t);
   calcada(r,p,t,piso);
   if(proximo)vazante(r,p,a,t);
   const s=p.z< -56?1:0,b=-s*LINHA,x=s?-15.1:-10.1;
   const noCais=abs(p.z-b)<38&&(!p.interior||Math.sin(p.yaw)<.78||Math.abs(p.pitch)>.7);
   const naRua=noCais||s&&!p.interior;
   if(naRua)pessoas.refletir(p,s,b,t);
   desenharPoca(r,p,t);
   if(noCais){
     banca(r,a,s,b,x,t,p,vitrine);
     if(s)portal(r,p);
     toldo(r,a,s,b,x,t);
   }
   if(!p.interior)bonde(r,p);
   if(naRua){
     p.desenharAchados?.(r,p,t);
     if(s)p.desenharRele?.(r.ctx,r,t);
     pessoas.desenhar();
   }
   festival(r,p,t);
   if(p.interior)bonde(r,p);
   if(p.festa)folia(r,p,t);else chuva(r,p,t);
   lente(r);
 }
 return {desenhar,r}
}
