// World-space architecture in metres. Call inside r.start(t.local(p), d, eco).
import {alturaPiso as H,moveis} from './vertical.js?v=84c519bd758b42';
import {sincronizarEscada} from './vertical-degraus.js?v=84c519bd758b42';
const {sin,cos,abs,min,max,hypot}=Math;
const prata='#a3afb9',ocre='#cd925c',mel='#ffe9bd',ceu='#a1ded3',aco='#30485e',tinta='#142633';
const cores=['#ffc892','#91e4c4','#ffdcb6'];
const ladrilho=['#85695d','#4d666c','#805748'];
function estrutura(r,n,ativa){
 const y=n*H,h=y+H,cor=cores[n],s=ativa?1:.5;
 // Two bands of open glazing across the view, with a seating-height kick plate.
 for(const x of [-4.4,-1.36,1.36,4.4]){
   r.caixa(x,y,-.12,.125,H,.17,prata,aco,tinta);
   r.parede(x-.012,-.214,x+.012,-.214,y+.24,h-.22,'#d5c2a2')
 }
 for(const [l,u] of [[-4.4,-1.36],[-1.36,1.36],[1.36,4.4]]){
   const porta=!n&&l===-1.36;
   const b=porta?y+3.15:y;
   if(!porta){
     r.parede(l,-.07,u,-.07,b,b+.28,'#233542');
     r.parede(l,-.11,u,-.11,b+.287,b+.333,prata);
     r.linha([[l,b+1.04,-.14],[u,b+1.04,-.14]],'#eae8da99',.031);
   }
   r.parede(l,-.08,u,-.08,b,h,'#9cc5dc13');
   r.parede(l,-.09,u,-.09,h-.42,h,'#294350');
   r.linha([[l,h-.47,-.1],[u,h-.47,-.1]],cor,.032);
 }
 for(const x of [-4.44,4.44]){
  for(let i=0;i<4;i++){
   const z=-3*i;
   r.caixa(x,y,z-2.9,.14,H,.16,prata,aco,tinta);
   r.parede(x,z,x,z-3,y,y+.57,aco);
   r.parede(x,z,x,z-3,y+.57,h-.65,'#638da043');
   r.parede(x,z,x,z-3,h-.65,h,tinta);
   if(ativa)r.parede(x,z,x,z-3,y+1.014,y+1.086,prata)
  }
 }
 for(let i=0;i<6;i++){
   const x=-4.5+i*1.5;
   r.parede(x,-11.94,x+1.5,-11.94,y,h,n===1?'#204447':'#403d47');
   if(ativa)r.parede(x-.014,-11.91,x+.014,-11.91,y,h,'#a38877')
 }
 for(const [x,z] of [[-4.45,-4.9],[1.82,-8.2]]){
   r.linha([[x,h-.23,z],[x,h-.23,z+1.9]],cor,.041);
   if(ativa&&!r.eco)r.luz(x,h-.27,z+.9,2.5,cor,.4,.68)
 }
 // Moving glass cabin: there is no slab between the shaft jambs, even while moving.
 const faceColor=ladrilho[n];
 function faixa(l,u,s,b,c){
   const alto=n===2&&l>0?4.43:u;
   r.solo(l,s,u,b,y,c);
   r.solo(l,s,alto,b,h-.13,n===1?'#1e343c':'#362e30')
 }
 for(let i=0;i<12;i++){
   const z=-i,u=i<2||i>=10?4.43:1.935;
   const c=i%2?faceColor:['#83665b','#496367','#80554a'][n];
   if(i<4){
     faixa(-1.18,u,z-1.002,z,c);
     faixa(-4.45,-4.09,z-1.002,z,c);
     if(!i)faixa(-4.09,-1.18,-.56,0,c);
     if(i===3)faixa(-4.09,-1.18,-4,-3.45,c)
   }else faixa(-4.45,u,z-1.002,z,c);
   if(ativa&&!r.eco&&i>=4)r.solo(-4.45,z-.014,u,z,y+.003,'#2719102d');
   if(i>=2&&i<10&&n===2)r.solo(1.91,z-1.003,4.43,z,h-.13,'#312f32');
 }
 if(ativa){
   // A narrow mezzanine guard on both sides. Avoid near-plane line-width explosion.
   r.parede(1.915,-2,1.915,-10,y+.08,y+1.06,'#83acb639');
   r.parede(1.916,-2,1.916,-10,y+.985,y+1.068,'#c68956');
   r.parede(1.916,-2,1.916,-10,y+.05,y+.13,aco);
   for(let i=0;i<=4;i++)r.caixa(1.915,y,-2-2*i,.058,1.07,.065,prata,aco,tinta);
   if(n===2){
     r.parede(1.92,-2,4.43,-2,y+.08,y+1.05,'#81b9c539');
     r.parede(1.92,-2,4.43,-2,y+.98,y+1.06,'#c68956')
   }
   if(n<2)r.placa(3.12,y+2.36,-2.31,'↑ 0'+(n+1),.2,mel);
   if(n>0)r.placa(3.12,y+1.8,-9.7,'↓ 0'+(n-1),.2,ceu);
   // Sunlight falls through the north glazing onto the oak floor.
   for(let i=0;i<10;i++){
     const z=-i;
     for(let j=0;j<3;j++){
       const l=-1.12+j*.86+i*.04;
       r.face([[l,y+.014,z-.95],[l+.81,y+.014,z-.95],[l+.77,y+.014,z],[l-.04,y+.014,z]],'#ffd998'+(34-i*3).toString(16).padStart(2,'0'))
     }
   }
   for(let x=-4.2;x<=1.41;x+=.42)r.solo(x,x<-1.2?-11.82:-11.84,x+.014,x<-1.2?-3.47:-.27,y+.005,'#271b1e48');
   // A built-in partition and framed map of the night coast.
   for(let i=0;i<10;i++){
     const x=-.72+i*.38;
     r.caixa(x,y,-11.81,.075,H-.19,.14,ocre,'#8b6651','#503c3b')
   }
   r.caixa(.59,y+1.06,-11.66,2.62,1.88,.13,ocre,'#dcc8a2','#8f6542');
   r.parede(-.62,-11.57,1.8,-11.57,y+1.16,y+2.83,'#184057');
   for(let i=0;i<12;i++){
     const x=-.59+i*.195;
     r.parede(x,-11.52,x+.2,-11.52,y+1.17,y+1.83+.32*sin(i*.71),'#5c9890')
   }
   r.luz(.71,y+2.4,-11.47,1.05,'#ffc180',.79)
 }
 r.caixa(0,h-.25,-.055,9,.28,.26,prata,aco,tinta);
 if(ativa||r.Z>0){
   for(const x of [-2.72,2.72])r.luz(x,h-.42,-.11,1.45,cor,.34*s,.4)
 }
}
function elevador(r,t,p){
 const a=t.elevador,base=p.altura,aberto=a?.aberto??1;
 const y=a?base:t.andar*H;
 if(!r.visivel(-2.64,y+1.8,-2.02,2.76))return;
 const dentro=p.x<-1.28&&p.z>-3.42&&p.z<-.6;
 const cor=cores[t.andar];
 r.caixa(-2.64,y-.03,-2.02,2.91,.042,2.84,'#303a43',aco,tinta);
 r.caixa(-2.64,y+3.18,-2.02,2.94,.21,2.84,'#637983',aco,tinta);
 for(const x of [-4.06,-1.22]){
   for(const z of [-.59,-3.43])r.caixa(x,y,z,.085,3.2,.09,prata,aco,tinta);
   r.parede(x,-3.4,x,-.6,y,y+3.2,'#81bdcc24');
   r.parede(x,-3.39,x,-.66,y+.992,y+1.048,'#d8b287');
   r.parede(x,-3.39,x,-.66,y+2.972,y+3.028,mel);
 }
 const indicador=a?('0'+a.dest+(a.dest>a.partida?'  ↑':'  ↓')):'0'+t.andar;
 r.parede(-4.02,-.62,-1.25,-.62,y,y+3.2,'#84dbd621');
 for(const j of [1,-1]){
   const x=-2.64+j*(.56+aberto*1.06);
   r.parede(x-.56,-3.42,x+.56,-3.42,y,y+2.77,'#2d55606e');
   r.parede(x-.54*j-.027,-3.43,x-.54*j+.027,-3.43,y,y+2.73,prata)
 }
 r.caixa(-2.64,y+2.72,-3.42,2.94,.55,.13,prata,tinta,aco);
 r.placa(-2.64,y+2.98,-3.49,indicador+'  ·  ORLA',.2,cor);
 r.solo(-4.07,-3.46,-1.18,-3.42,y+.018,cor);
 if(dentro){
   r.caixa(-2.64,y+2.19,-.68,1.2,.45,.08,prata,tinta,aco);
   r.placa(-2.64,y+2.39,-.73,indicador,.21,mel);
 }
}
function luminaria(r,x,y,z,cor){
 r.linha([[x,y+4.12,z],[x,y+2.49,z]],tinta,.016);
 r.caixa(x,y+2.35,z,.76,.18,.76,ocre,'#a57455','#70422b');
 r.caixa(x,y+2.31,z,.69,.05,.69,mel,mel,mel);
 r.luz(x,y+2.25,z,2.15,cor,.63,.68)
}
function vaso(r,x,y,z,n=0){
 r.caixa(x,y,z,.6,.51,.6,'#382e31','#d79667','#91533e');
 const h=y+.5;
 for(let i=0;i<(r.eco?5:9);i++){
   const a=i*2.4+.51*n,u=cos(a),v=sin(a),len=.48+.21*sin(a*1.38);
   const base=[x,h,z],ponta=[x+len*u,h+.9+.61*cos(i*1.42),z+len*v];
   const m=[x+.48*len*u,h+.83+.31*cos(i*1.42),z+.48*len*v];
   r.face([base,[m[0]-.13*v,m[1],m[2]+.13*u],ponta,m],i%2?'#3c846f':'#21645b');
   r.face([base,[m[0]+.13*v,m[1],m[2]-.13*u],ponta,m],i%2?'#7baf71':'#4e9483')
 }
}
function xicara(r,x,y,z,p){
 r.caixa(x,y,z,.39,.035,.32,mel,prata,aco);
 r.caixa(x,y+.035,z,.24,.26,.22,'#6f4027','#66beb9','#366564');
 r.linha([[x-.11,y+.24,z],[x-.21,y+.21,z],[x-.21,y+.11,z],[x-.11,y+.09,z]],ceu,.034);
 for(let i=0;i<2;i++){
   const u=(p.reduzido?.5:((p.t*.57+i*.53)%1));
   const pontos=[];
   for(let k=0;k<=6;k++)pontos.push([x+sin(k*.7+i+p.t*2)*.048,y+.29+u*.35+k*.066,z]);
   r.linha(pontos,'#fff8e2a6',.012)
 }
 r.luz(x,y+.34,z,.73,'#ffce8e',.34)
}
function flor(r,x,y,z,p,i){
 const tempo=p.reduzido?1:min(1,(p.t-(p.floresEm??-2))*1.25);
 const k=p.flores?tempo:1-tempo;
 r.linha([[x-.29,y-.87,z],[x,y,z]],'#8fc16c',.042);
 for(let j=0;j<8;j++){
   const a=j*Math.PI/4+i,s=sin(a),c=cos(a),g=.07+.27*k;
   const m=[x+.08,y+(.16-.19*k)+s*g*.65,z+c*g*.65],fim=[x,y+.37*(1-k)+s*g,z+c*g];
   r.face([[x,y,z],[m[0],m[1]-.091*c,m[2]+.091*s],fim,[m[0],m[1]+.09*c,m[2]-.09*s]],j%2?'#ffc2a8':'#db8d9a');
 }
 r.luz(x+.11,y,z,.55+k*.66,'#ffe4ab',.4+.55*k)
}
function detalhes(r,p,n){
 const y=H*n;
 for(const [k,[l,b,u,h]] of moveis[n].entries()){
   const x=(l+u)*.5,z=(b+h)*.5,w=u-l,d=h-b;
   if(!r.visivel(x,y+1,z,max(w,d)+1))continue;
   if(!n){
     const g=k?.82:1.02;
     r.caixa(x,y,z,w-.18,g-.06,d-.12,aco,'#694744','#503735');
     r.caixa(x,y+g-.06,z,w,.09,d,ocre,'#d18962','#8c5939');
     if(!k){
       r.caixa(x,y+1.89,-11.54,2.82,.68,.13,ocre,'#173039','#243235');
       r.placa(x,y+2.19,-11.36,'C A F É   O R L A',.245,mel);
       r.caixa(x+.65,y+g+.04,z,.72,.78,.5,prata,'#66828d',aco);
       r.caixa(x+.65,y+g+.146,z+.22,.58,.44,.11,prata,'#202e39',aco);
       for(let i=0;i<3;i++)r.caixa(x+.43+i*.17,y+g+.665,z+.253,.065,.065,.02,mel,i===0?ceu:prata,aco);
       r.caixa(x+.65,y+g+.45,z+.32,.12,.13,.13,prata,prata,aco);
       for(let j=0;j<9;j++)r.parede(x-1.32+j*.31,z+.51,x-1.29+j*.31,z+.51,y+.03,y+.86,'#c08e65');
       if(p.xicara)xicara(r,x-.03,y+g+.04,z+.4,p);
       for(let i=-1;i<=1;i++){
         r.caixa(x-.78+i*.26,y+g+.03,z+.31,.16,.19,.16,'#372421',mel,prata);
         r.linha([[x-.65+i*.26,y+g+.14,z+.31],[x-.65+i*.26,y+g+.09,z+.31]],mel,.05)
       }
       luminaria(r,x,y,z,mel)
     }else{
       vaso(r,x,y+g+.03,z,k)
     }
   }else if(n===1){
     r.caixa(x,y,z,w,.51,d,'#2d3836','#356268','#23444c');
     for(let i=0;i<(k===1?3:2);i++)vaso(r,k===1?x:x-.48+i*.87,y+.51,k===1?z-.9+i*.9:z,i+k);
     if(k===1){
       r.placa(x+.12,y+2.7,z,'Flor da noite',.19,mel);
       for(let i=0;i<3;i++)flor(r,x+.57,y+1.73+.12*sin(i),z-.84+i*.83,p,i)
     }
   }else if(k===0){
     r.caixa(x,y+.16,z,w,.33,d,ocre,'#47383e',tinta);
     r.caixa(x,y+.5,z,w-.02,.28,d-.08,'#eddbc7','#bda79d','#827889');
     r.caixa(x,y+.79,z+.3,w,.13,d-.64,'#8fb2b5','#557b87','#486574');
     for(const j of [-1,1])r.caixa(x+j*.67,y+.78,z-.55,1.12,.21,.55,'#f5f0dc','#dcc4b7','#889ab0');
     r.placa(x,y+2.25,-11.84,'M I R A N T E',.22,mel)
   }else if(k===1){
     r.caixa(x,y+.1,z,w,.48,d,'#924b3c','#a44d37','#743735');
     r.caixa(l+.12,y+.58,z,.24,.58,d,'#e78358','#ac5537','#8c4937');
     r.caixa(x,y+.57,z,w,.15,d-.21,'#ef9562','#c96041','#b34a31');
     for(const j of [-1,1])r.caixa(x,y+.72,z+j*.7,.44,.34,.36,'#ffdeb0','#e6a978','#b9765d')
   }else{
     r.caixa(x,y+.04,z,.34,.41,.34,prata,tinta,aco);
     r.caixa(x,y+.46,z,w,.08,d,ocre,'#b97a51','#714328');
     r.caixa(x-.23,y+.55,z+.1,.32,.06,.45,mel,'#a2decd',aco);
     vaso(r,x+.27,y+.54,z-.12);luminaria(r,x,y,z,mel)
   }
 }
}
export function desenharTorre(r,t,p){
 const q=t.local(p);
 if(!r.visivel(0,6,-6,11))return;
 const distante=hypot(r.X,r.Z+6)>(r.eco?28:46);
 if(distante){
   r.caixa(0,0,-6,9,3*H,12,'#657980','#29424f',tinta);
   for(let i=1;i<=3;i++)r.linha([[-4.45,i*H,-.02],[4.45,i*H,-.02]],cores[i-1],.12);
   return
 }
 const aposento=t.dentro&&!t.elevador&&t.escada===null;
 for(let i=0;i<=2;i++){
    if(aposento&&i!==t.andar)continue;
    if(t.escada!==null&&i!==t.escada&&i!==t.escada+1)continue;
    estrutura(r,i,i===t.andar||i===t.escada||t.escada!==null&&i===t.escada+1);
    if(aposento||(!distante&&!t.elevador&&!r.eco))detalhes(r,q,i)
 }
 if(!t.dentro){
   r.placa(0,3.53,.04,'T O R R E   O R L A',.31,mel);
   r.luz(0,3.6,.1,3.27,mel,.34,.47)
 }
 if(!t.elevador)sincronizarEscada(r,t,H);
 elevador(r,t,q)
}
