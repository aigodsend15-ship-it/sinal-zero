// Linha 01. Uma semente por quilometragem; ida e volta veem os mesmos recifes,
// galhos e turbinas. O desenho só visita uma faixa limitada perto da câmera.
import {limit,random,tau} from './projecao.js?v=80ea9de2e00274';
const {abs,sin,cos,hypot,floor,round,min,max}=Math;
const X=10,Y=-12,O=140.3,span=42,edges=[-1,1],night='#273c52',sun='#ffb05f';
const cream='#fff0c7',shell='#d5e3e6',lead='#486178',fog=[199,211,205];
const mix=(a,b,t)=>a+(b-a)*t;
const curve=t=>(t=limit(t,0,1),t*t*(3-2*t));
function tint(rgb,d){
 const t=curve((d-35)/556)*.94;
 return 'rgb('+round(mix(rgb[0],fog[0],t))+','+round(mix(rgb[1],fog[1],t))+','+round(mix(rgb[2],fog[2],t))+')'
}
function channel(r,x,z,t){
 if(!r.visivel(x,Y+2,z,5))return;
 const d=hypot(x-r.X,z-r.Z),base=Y+.12*sin(t*.61+z);
 if(d>230)return;
 const band=tint([190,80,51],d);
 r.caixa(x,base,z,3.2,1.21,3.2,cream,band,night);
 r.caixa(x,base+1.21,z,.49,3,.49,shell,cream);
 r.caixa(x,base+4.19,z,1.16,.52,1.16,cream,band);
 if(!r.eco&&d<108)r.luz(x,base+4.79,z,3.5,sun,.43)
}
// Cada extremo do segmento é função de uma mesma amostra global. A malha
// portanto não muda de altura, nem precisa de costura, ao trocar de bloco.
function terrain(i,s){
 const t=i*span,z=O+t,rand=random(4761+81913*i+s*2569);
 const mountain=curve((t-1030+s*186)/575),bluff=curve((t-1590)/220)*curve((2560-t)/280);
 const island=(.48+.52*sin(.012*t+s*4.8))*(.86+.14*cos(t*.017));
 const bay=curve((t-210)/340)*curve((1140-t)/350);
 const distance=mix(153-90*island,75+22*sin(t*.021+s*3),mountain)-bluff*30;
 const valley=curve((t-2230)/203)*curve((3150-t)/312);
 const coast=max(24,distance+rand()*16-8)+valley*(62+48*island);
 const rise=mountain*(12+19*island+bluff*(31+12*s)+rand()*11)+bay*island*10;
 const top=Y+2+rise*(1-valley*.53);
 const u=X+s*coast;
 const land=[u,Y+.12,z],toe=[u+s*2,Y+.6,z];
 const peak=[u+s*(9+rand()*3),top,z],ridge=[u+s*(37+rand()*20),top+6+rand()*25,z];
 return {land,toe,peak,ridge,forest:mountain>.31,vegetal:rand(),s,z};
}
function makeBlock(i){
 const z=O+i*span;
 const rnd=random(9311+i*81281);
 const water=[],sides=[];
 for(const s of edges){
   const a=terrain(i,s),b=terrain(i+1,s);
   const trees=[];
   for(let j=0;j<8;j++){
     const q=rnd(),height=rnd()*4.3+3.2;
     const x=mix(a.peak[0],b.peak[0],q)+s*rnd()*4,y=mix(a.peak[1],b.peak[1],q);
     trees.push([x,y,z+q*span,height,height*(.12+.05*rnd())])
   }
   sides.push({a,b,trees});
   for(let j=0;j<7;j++){
     const x=X+s*(4+abs(X-a.land[0])*.85*rnd());
     water.push([x,Y+.14,z+rnd()*span,1.2+5.6*rnd()])
   }
 }
 return {z,sides,water}
}
const cache=new Map();
function block(i){
 if(!cache.has(i)){
   if(cache.size>=35)cache.delete(cache.keys().next().value);
   cache.set(i,makeBlock(i))
 }
 return cache.get(i)
}
export function storedChunks(){return cache.size}
function hillside(r,{a,b,trees},eco){
 const {s}=a,cx=(a.peak[0]+b.peak[0])*.5,cz=(a.z+b.z)*.5;
 const m=max(a.ridge[1],b.ridge[1],10);
 if(!r.visivel(cx,m*.36,cz,max(47,m*.67)))return;
 const h=hypot(cx-r.X,cz-r.Z);
 const moss=a.forest,drawVegetation=moss&&h<(eco?162:278);
 const light=a.vegetal>.4;
 const ridge=tint(moss?(s<0?[79,143,120]:[93,151,145]):[121,162,157],h);
 const front=tint(moss?(light?[89,127,122]:[114,147,140]):[113,148,156],h);
 const side=tint(moss?(light?[65,99,108]:[77,115,121]):[83,118,131],h);
 r.face([a.ridge,b.ridge,b.peak,a.peak],ridge);
 r.face([a.toe,b.toe,a.peak],front);
 r.face([a.peak,b.toe,b.peak],side);
 if(h<315){
   // Confinada ao plano da água: uma sombra costeira rasa dá base ao rochedo.
   if(!eco){
     const shore=({land:[x,y,z],peak})=>[x-s*min(18,(peak[1]-Y+8)*.5),y,z];
     r.piso([a.land,b.land,shore(b),shore(a)],'#26697039');
   }
   r.face([a.land,b.land,b.toe,a.toe],'#c7dfd9');
   const roof=tint(light?[139,176,107]:[122,161,104],h);
   const f=t=>t.peak.map((v,j)=>mix(v,t.toe[j],.127));
   r.face([a.peak,b.peak,f(b),f(a)],roof);
 }
 if(!drawVegetation)return;
 const tree=tint(s>0?[41,98,91]:[47,105,85],h);
 const lightTree=tint(s>0?[94,153,121]:[113,161,102],h);
 for(let j=0;j<trees.length;j+=(eco||h>164?2:1)){
   const [x,y,z,m,w]=trees[j];
   if(!r.visivel(x,y+m*.5,z,m))continue;
   const crown=[x,y+m,z],foot=[x-s*.14,y-.72,z];
   r.face([[x,y-.2,z-w*1.53],crown,foot],tree);
   r.face([foot,crown,[x,y-.2,z+w*1.44]],lightTree);
   if(!eco&&h<112)r.face([[x,y+m*.4,z-w*1.12],crown,[x,y+m*.4,z+w*1.14]],tree)
 }
}
function turbine(r,x,z,h,t){
 if(!r.visivel(x,Y+h*.54,z,h))return;
 const d=hypot(x-r.X,z-r.Z);
 if(d>535)return;
 const hue=tint([245,242,215],d),shadow=tint([121,154,161],d);
 r.caixa(x,Y,z,3.6,1.32,3.6,shadow);
 r.face([[x-1.05,Y,z],[x-.41,Y+h,z],[x+.41,Y+h,z],[x+1.05,Y,z]],hue);
 r.face([[x+.41,Y+h,z],[x+.41,Y+h,z-.45],[x+1.05,Y,z-.91],[x+1.05,Y,z]],shadow);
 const len=h*.405;
 for(let j=0;j<3;j++){
   const a=t*.69+z*.06+j*tau/3;
   const xy=(q,w)=>[x+.86*(cos(a)*q+sin(a)*w),Y+h+sin(a)*q-cos(a)*w,z-.49*(cos(a)*q+sin(a)*w)-.73];
   r.face([xy(0,.21),xy(len*.23,.84),xy(len,.016),xy(len*.22,-.42),xy(0,-.22)],hue,shadow,.46);
   if(!r.eco&&d<160)r.linha([xy(len*.86,-.05),xy(len,0)],'#e7915e',.21)
 }
 if(d<172){
   r.caixa(x,Y+h-.63,z,1.35,1.26,1.97,hue,shadow,shadow);
   if(!r.eco)r.linha([[x-1.01,Y,z],[x-.4,Y+h,z]],shadow,.167)
 }
}
function sail(r,x,z,side){
 if(!r.visivel(x,Y+3,z,9))return;
 const q=(i,y,k)=>[x+i*side,Y+y,z+k*side];
 r.face([q(-1,.32,-3.6),q(-1,.92,3.8),q(.5,.48,2),q(.9,.29,-3.2)],'#f8e3c3');
 r.linha([q(0,.82,-4),q(0,1,3.7)],'#584b59',.31);
 r.linha([q(0,.72,0),q(0,8.6,0)],night,.074);
 r.face([q(.1,1.2,.18),q(.1,8.6,.18),q(1.3,2.1,3.4)],'#fff3db');
 r.face([q(0,1.35,-.14),q(0,6.34,-.14),q(-1,1.55,-2.94)],'#f59268');
 for(const j of edges)r.linha([q(j*.42,.03,-3),q(j*1.47,.03,-8),q(j*2.25,.03,-13)],'#d4eeee90',.22)
}
function lighthouse(r,x,z){
 if(!r.visivel(x,Y+10,z,21))return;
 const d=hypot(x-r.X,z-r.Z);
 if(d>460)return;
 const white=tint([243,232,191],d),red=tint([191,92,73],d),blue=tint([57,79,90],d);
 for(let i=0;i<7;i++){
   const t=tau*i/7,rr=4+(i*13%5);
   r.caixa(x+cos(t)*rr*.67,Y-.8,z+sin(t)*rr*.67,5.51,2.47+(i%3)*.52,6.1,blue,'#789490')
 }
 for(let j=0;j<5;j++){
   const w=5.7-j*.6;
   r.caixa(x,Y+2+j*3.41,z,w,3.54,w,white,j%2?red:white)
 }
 r.caixa(x,Y+19,z,5.12,.64,5.12,blue);
 r.caixa(x,Y+19.64,z,2.82,2.74,2.82,white,'#fff8c9');
 r.caixa(x,Y+22.31,z,4.27,.88,4.27,red);
 if(d<165)r.luz(x,Y+20.9,z-1.46,9,'#ffe2a2',.52)
}
// Fitas espaciais para cabos longos. O produto vetorial da direção do
// cabo com a linha de visão determina a largura em metros. Assim, quando
// uma extremidade fica atrás da lente, não se cria um traço enorme na tela.
function ribbon(r,a,b,tint,w){
 const x=a[0]-r.X,y=a[1]-r.Y,z=a[2]-r.Z;
 const u=b[0]-a[0],v=b[1]-a[1],l=b[2]-a[2];
 const m=y*l-z*v,n=z*u-x*l,h=x*v-y*u;
 const norm=hypot(m,n,h);
 if(norm<1e-7)return;
 const k=w*.5/norm;
 const side=(p,t)=>[p[0]+m*t,p[1]+n*t,p[2]+h*t];
 r.face([side(a,k),side(b,k),side(b,-k),side(a,-k)],tint)
}
function suspension(r,z,eco){
 // Dois vãos únicos de cabos em leque. Nada de postes próximos piscando em sequência.
 if(!r.visivel(X,16,z,86))return;
 const d=abs(r.Z-z),stone=tint([221,209,183],d),shade=tint([110,133,141],d);
 for(const s of edges){
   const x=X+s*6.8,arm=X+s*2.28;
   r.caixa(x,Y,z,1.83,13,1.83,stone,stone,shade);
   ribbon(r,[x,.8,z],[arm,34,z],shade,1.83);
   ribbon(r,[x-.33,.8,z-.62],[arm-.33,34,z-.62],stone,.92);
   ribbon(r,[x,3,z],[arm,34,z],'#e7b16b',.128);
   r.caixa(x,Y,z,4.3,2.3,5,shade);
   for(const k of edges)for(let j=0;j<8;j+=eco||d>244?2:1){
     ribbon(r,[X+s*(2.39+j*.288),33-j*2.11,z+k*.25],[X+2.25*s,-.3,z+k*(78-j*8.8)],shade,max(.095,d*.0011))
   }
 }
 r.caixa(X,33.13,z,5.4,1.79,1.7,stone,stone,shade);
 r.caixa(X,-2.36,z,13.8,1.96,2.1,shade)
}
function falls(r,x,z,t,eco){
 const h=47;
 if(!r.visivel(x,h*.29,z,h))return;
 const d=hypot(x-r.X,z-r.Z);
 if(d>360)return;
 const stone=tint([75,105,116],d),pine=tint([50,108,93],d);
 const light=tint([222,245,232],d),dark=tint([130,190,196],d);
 const bank=(dx,dz,y)=>[x+dx,Y+y,z+dz];
 const tip=[x-5,Y+h+7,z+12];
 r.face([bank(-20,-31,0),bank(-20,-27,h),tip,bank(-21,31,0)],stone);
 for(const j of edges)r.face([bank(0,14*j,0),bank(-19,42*j,0),bank(-12,19*j,h+2),bank(-4,9*j,h)],stone);
 for(let i=0;i<6;i++){
   const v=(i-2.5)*2.43,off=sin(i*54)*.73;
   r.face([bank(-2.9,v,h),bank(-2.9,v+2.73,h),bank(off+.5,v+3.51,0),bank(off+.5,v-.49,0)],i%2?light:dark);
   if(!eco&&d<118){
     const k=(t*.6+i*.41)%1;
     r.linha([bank(mix(-2.9,off+.5,k),v+1,h*(1-k)),bank(mix(-2.9,off+.5,k+.13),v+1,h*max(0,.87-k))],light,.23)
   }
 }
 for(let j=0;j<4;j++)r.linha([bank(1+j*.98,-9+j*1.5,.17),bank(2+j*1.7,0,.17),bank(1+j*.83,8,.17)],light,.46);
 for(const j of edges){
   r.linha([bank(-2,9*j,0),bank(-6,12*j,h),bank(-15,19*j,h+1)],pine,2.31);
   r.luz(...bank(1,3*j,2.4),23,'#d3fff3',.34)
 }
}
function track(r,i,A,B,eco){
 const z0=max(A-4.38,O+i*span),z1=min(B+4.38,O+(i+1)*span);
 if(z0>=z1||!r.visivel(X,-1,(z0+z1)*.5,24))return;
 r.piso([[X-2.31,-.49,z0],[X+2.31,-.49,z0],[X+2.31,-.49,z1],[X-2.31,-.49,z1]],'#566a7e');
 for(const s of edges){
   const x=X+s*2.21;
   r.piso([[x-.06,-.46,z0],[x+.06,-.46,z0],[x+.06,-.46,z1],[x-.06,-.46,z1]],cream);
   const u=X+s*.89;
   r.piso([[u-.17,-.43,z0],[u+.17,-.43,z0],[u+.17,-.43,z1],[u-.17,-.43,z1]],'#a9c8d8');
   if((r.X-X)*s>2.31)r.parede(x,z0,x,z1,-1.53,-.49,lead);
 }
 if(abs(r.Z-z0)>(eco?110:190))return;
 if(i%2===0&&r.Z>A-5&&r.Z<B+5)r.caixa(X,Y,z0,1.4,10.53,1.4,lead);
}
// Um único abrigo na travessia: paredes frias que se estreitam e depois
// descortinam as duas esculturas de cobre. Os veios seguem o sentido da via,
// evitando o efeito de estrobo que colunas transversais dariam a 80 m/s.
const cut=[
 // z       boca  teto   alto
 [2178,48,33,42],[2222,31,26,47],[2270,17,18,44],[2317,11,12,52],
 [2361,9,11,49],[2406,12,15,51],[2440,16,18,46],[2475,27,21,37],[2515,48,24,31]
];
function ledge([z,w,h,y],s){
 const bank=(dx,v)=>[X+s*dx,v,z];
 return [
   bank(w+8,Y-.17),bank(w+1,-6),bank(w,4),bank(w*.7,h*.72),
   bank(w*.42,h),bank(w+8,y*.89),bank(w+38,y)
 ]
}
const ravine=cut.map(q=>edges.map(s=>ledge(q,s)));
function passage(r,eco){
 const z=r.Z;
 if(z<1680||z>3015)return;
 for(let i=0;i<ravine.length-1;i++){
   const a=ravine[i],b=ravine[i+1],d=abs(z-(cut[i][0]+cut[i+1][0])*.5);
   if(d>534||!r.visivel(X,11,cut[i][0],89))continue;
   const inside=i>=2&&i<6;
   const deep=tint(inside?[31,56,76]:[49,83,98],d),shadow=tint(inside?[47,73,87]:[72,107,120],d);
   const stone=tint(inside?[61,93,102]:[88,131,132],d),moss=tint([103,146,121],d);
   const low=tint([135,164,142],d);
   for(let j=0;j<2;j++){
     const u=a[j],v=b[j];
     r.face([u[0],u[1],v[1],v[0]],shadow);
     r.face([u[1],u[2],v[2],v[1]],j?shadow:stone);
     r.face([u[2],u[3],v[3],v[2]],j?deep:shadow);
     r.face([u[3],u[4],v[4],v[3]],inside?deep:stone);
     r.face([u[4],u[5],v[5],v[4]],j?stone:low);
     r.face([u[5],u[6],v[6],v[5]],moss);
     if(!eco&&d<204){
       const q=(k,t,w)=>k[t].map((n,i)=>mix(n,k[t+1][i],w));
       r.face([q(u,1,.29),q(u,1,.58),q(v,1,.91)],j?deep:shadow);
       r.face([q(u,2,.51),q(v,2,.13),q(v,2,.45)],shadow);
       r.face([q(u,3,.8),q(u,3,.91),q(v,3,.84)],stone);
     }
   }
   if(inside){
     r.face([a[0][4],b[0][4],b[1][4],a[1][4]],deep);
     for(const s of edges){
       const x=X+s*3.6;
       r.parede(x,cut[i][0],x,cut[i+1][0],-.81,-.27,deep);
       r.parede(x,cut[i][0],x,cut[i+1][0],-.27,-.18,cream);
     }
   }
   if(i===2||i===5){
     const rim=i===2?a:b,apex=[X,59,i===2?2264:2439];
     r.face([rim[0][4],rim[1][4],apex],stone);
     for(let j=0;j<2;j++)r.face([rim[j][4],rim[j][5],apex],j?shadow:moss)
   }
 }
}
// Helia: o mesmo par de arcos assinala a estação vista de centenas de
// metros e enquadra o vale quando se olha de volta a partir do passeio.
function shellArch(s,n,t,m){
 const ang=t*1.91-.40;
 const a=36.2+n*6.5;
 const x=a*cos(ang),y=Y+(a*1.54)*(sin(ang)+.385);
 const w=(1-t**3)*(2.42-n*.58)+.037;
 const z=3153+n*7-8*t;
 return [s*(x+m*w*cos(ang)),y+m*w*sin(ang),z]
}
const helia=edges.flatMap(s=>[0,1].map(n=>({s,n,
 rows:Array.from({length:25},(_,i)=>[-1,-.22,.06,.34,1].map(m=>shellArch(s,n,i/24,m)))
})));
function heliaporta(r,eco){
 const d=abs(r.Z-3153);
 if(d>801||!r.visivel(0,31,3153,79))return;
 const reach=d*.53,gold=tint([221,167,119],reach),pearl=tint([255,228,185],reach),
   copper=tint([154,95,77],reach),dark=tint([96,76,76],reach),water=tint([85,119,129],reach);
 const stride=d>315?3:eco||d>123?2:1;
 for(const {s,n,rows} of helia){
   if(!r.visivel(s*19,31,3154,43))continue;
   const p=rows[0][2];
   if(d<308){
     r.caixa(p[0],Y,p[2],8.44,4.05,9.73,water,dark);
     if(!eco)for(let i=0;i<4;i++){
       const x=p[0],z=p[2]-5.13-i*2.7,w=3.46-i*.53;
       r.piso([[x-w,Y,z],[x+w,Y,z],[x+w-.64,Y,z-2],[x-w-.37,Y,z-1.57]],i<2?'#83543d45':'#89513f32')
     }
     r.caixa(p[0],Y+4,p[2],6.12,.57,6.23,pearl,copper)
   }
   for(let i=0;i<24;i+=stride){
     const a=rows[i],b=rows[i+stride];
     if(!r.visivel(...a[2],6+stride*4))continue;
     const band=(j,k,c)=>r.face([a[j],a[k],b[k],b[j]],c);
     if(d>272){band(0,4,n?gold:copper);continue}
     const back=(row,idx,k)=>[row[idx][0],row[idx][1],row[idx][2]+(1-(k/24)**3)*1.9];
     // Project thickness in profile: these are two tapering solids, not sprites.
     const key=abs(r.X)<abs(a[2][0])?0:4;
     r.face([a[key],b[key],back(b,key,i+stride),back(a,key,i)],s>0?dark:copper);
     band(0,1,s<0?copper:dark);band(1,3,pearl);band(3,4,n?copper:gold);
     if(!eco&&d<141){
       r.linha([a[2],b[2]],'#fff8d6',.13);
       if(i%3===0)r.linha([a[0],a[4]],dark,.043);
     }
   }
 }
}

// Uma silhueta simples mantém a estação no horizonte antes de substituir
// estes volumes pela praça acessível. Não tenta reproduzir as lojas ao longe.
function approach(r,p){
 if(p.z<=2450||p.z>2973||!r.visivel(0,4,3160,65))return;
 const d=3133-r.Z-112,stone=tint([99,139,151],d),tree=tint([48,111,108],d);
 r.parede(-24.4,3132.6,24.4,3132.6,-1.46,0,stone);
 r.caixa(12,0,3152.5,8.2,4,6.6,tint([181,105,71],d));
 r.caixa(12,4,3152.5,9.4,1.61,7.6,tree);
 r.caixa(0,.1,3165,.93,8,1,night);
 r.face([[-6,7,3165],[-4,10,3165],[2,11,3165],[7,9,3165],[3,5,3165]],tint([217,126,158],d));
 for(const x of [-20,-14,-9,18,21]){
   const z=3150+9*cos(x),h=10+2.32*sin(x);
   r.parede(x-.27,z,x+.27,z,0,h*.81,stone);
   r.face([[x-2,h-1,z],[x+.5,h-4,z],[x+2.7,h,z]],tree)
 }
 for(const x of [-66,53]){
   const z=x>0?3169:3143,w=x>0?21:32,h=x>0?2:8;
   r.face([[x-w,Y,z],[x-w*.7,h,z],[x+w*.66,h,z],[x+w,Y,z]],stone);
   for(const j of [-1,0,1])r.caixa(x+j*w*.31,h-.55,z,4.8,3.8,5,tint([197,164,128],d))
 }
}
// No máximo 35 blocos de 42 m, independentemente do comprimento da linha.
export function travessia(r,p,eco,A,B){
 const i=floor((r.Z-O)/span),lo=max(-1,i-15),hi=min(72,i+15);
 const t=p.reduzido?0:p.t;
 for(let n=lo;n<=hi;n++){
   const z=O+(n+.5)*span,d=abs(z-r.Z);
   if(!r.visivel(X,10,z,122))continue;
   const b=block(n);
   for(const side of b.sides)hillside(r,side,eco);
   if(d<(eco?77:134)){
     for(let j=0;j<b.water.length;j+=eco?2:1){
       const [x,y,z,w]=b.water[j];
       if(!r.visivel(x,y,z,w))continue;
       r.linha([[x,y,z],[x+w*.75,y,z+.34]],'#e7fcf6a9',.17+.052*sin(t+x));
     }
   }
   if(d<275)track(r,n,A,B,eco);
 }
 if(r.Z<1530){
   lighthouse(r,-32,487);
   if(r.Z<570){
     sail(r,38,305,1);sail(r,-21,353,-1);
     for(const n of [0,1,2])channel(r,39+8*n,221+25*n,t)
   }
   if(r.Z>258)for(let j=0;j<11;j++){
     const z=614+j*56,s=j%2===0?1:-1,x=10+s*(35+14*(j%4));
     if(abs(z-r.Z)<525)turbine(r,x,z,37+6*(j%3),t)
   }
 }
 for(const z of [1324,1534])if(abs(r.Z-z)<582)suspension(r,z,eco);
 if(abs(r.Z-2114)<380)falls(r,-12.5,2114,t,eco);
 passage(r,eco);approach(r,p);heliaporta(r,eco);
}
export function terminal(r,z,s,hide){
 const m=X,edge=z+s*1.54;
 if(!r.visivel(m,1.8,edge,6))return;
 const c=s>0?'#ffe8af':'#a5f2e8';
 // Tactile platform edge and flush gangway.
 const bands=(x,w,d,h,col)=>r.tapete(m+x-w,z+s*d,m+x+w,z+s*(d+h),col);
 bands(0,2.42,.04,1.69,night);
 bands(0,2.31,.19,.088,c);
 bands(0,2.31,1.34,.08,sun);
 for(let i=-11;i<=11;i++)bands(i*.185,.052,.67,.39,c);
 if(hide)return;
 for(const v of edges){
   const x=m+v*2.34,away=edge-s*.21;
   r.caixa(x,-.12,edge,.29,3.92,.42,lead,night);
   r.linha([[x,.12,away],[x,3.2,away]],c,.067);
   r.linha([[x-v*.08,3.76,away],[x-v*.8,4.2,away]],cream,.12);
   r.caixa(x,.81,edge,.39,.93,.37,shell,lead,night);
   if(abs(z-r.Z)<26)r.linha([[x-.07,1.38,away],[x+.07,1.38,away]],cream,.052)
 }
 r.caixa(m,3.12,edge,5.12,.69,.49,shell,night);
 r.linha([[m-2.6,3.14,edge-s*.26],[m+2.6,3.14,edge-s*.26]],sun,.083);
 if((edge-r.Z)*s>1.48)r.placa(m,3.487,edge-s*.31,s>0?'01   /   SERRA ALTA':'01   /   ÂMBAR',.342,c)
}
// Trem de observação: nariz previsto abaixo da linha dos olhos e teto leve.
export function capsula(r,a,on){
 const z=a.z,s=a.direction;
 if(!r.visivel(X,1.65,z,8))return;
 const section=(x,y,d)=>[X+x,y,z+s*d];
 const side=(sign,y1,y2,d1,d2,w1,w2)=>[
   section(sign*w1,y1,d1),section(sign*w2,y2,d2),section(0,y2+.11,d2),section(0,y1+.11,d1)
 ];
 for(const k of edges){
   // Thin lengthwise rails are real surfaces clipped at the camera plane.
   // A stroked line here would widen to screen size midway through the cabin.
   const x=X+k*1.55;
   if(!on||(r.X-x)*k>0)r.parede(x,z-4.12,x,z+4.12,.19,.24,sun)
 }
 if(!on||a.phase==='boarding'||a.phase==='ride'){
   const amount=on?curve((abs(a.dest-a.z)-2.75)/4):1;
   if(amount>0)for(const k of edges){
     const nose=4.15+2.9*amount;
     r.face(side(k,.66,.05,4.15,nose,1.53,.47),shell);
     if(!on||(r.X-X)*k>1.53)r.face([section(k*1.53,.66,4.15),section(k*.47,.05,nose),section(k*.41,-.28,nose),section(k*1.49,-.28,4.15)],lead);
     r.linha([section(k*1.53,.64,4.15),section(k*.47,.04,nose)],sun,.051)
   }
 }
}
