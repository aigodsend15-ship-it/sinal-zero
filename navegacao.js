// Caminhar por toque. Só produz os mesmos dois eixos do controle manual:
// a câmera continua livre e o percurso continua dono das colisões e do passo.
import {clamp,pisoLivre,travessia} from './percurso.js';
const {hypot,sin,cos,atan2,acos,abs,min,max}=Math;
const zero=Object.freeze([0,0]);
const piso=p=>p.modo==='estufa'?.01:p.modo==='cabine'?.126:.015;
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);

function permitido(p,x,z){
 // Pisos disjuntos: um toque nunca embarca, desembarca ou atravessa o vidro.
 if(p.modo==='rua')return pisoLivre(p.estacao,x,z);
 if(p.modo==='cabine')return abs(x)<=1.18&&abs(z-p.trem)<=3.45;
 if(p.modo==='estufa'){
   const d=hypot(x,z);
   return d>=2.42&&d<=9.37;
 }
 return false;
}

// Distância mínima ao centro no segmento, opcionalmente a partir de t0.
function raio(p,q,t0=0){
 const x=q.x-p.x,z=q.z-p.z;
 const t=clamp(-(p.x*x+p.z*z)/(x*x+z*z||1),t0,1);
 return hypot(p.x+t*x,p.z+t*z);
}
function oculto(p,q,y){
 // Ao parar no vão da porta, o batente interno pode cobrir o corredor.
 if(p.modo==='cabine'&&p.x< -1.414&&q.x> -1.414){
   const t=(-1.414-p.x)/(q.x-p.x);
   return abs(p.z+t*(q.z-p.z)-p.trem)>1.215;
 }
 if(p.modo!=='estufa')return false;
 // Tronco, raízes e borda da água. A linha de visão pode passar por cima
 // da mureta, mas um toque na própria mureta não deve mover o visitante.
 const altura=y-piso(p);
 return raio(p,q)<.52||raio(p,q,1-.88/altura)<.82||
   raio(p,q,1-.54/altura)<1.16||raio(p,q,1-.34/altura)<1.68||
   raio(p,q,1-.29/altura)<2.17;
}
function pessoa(r,p,dx,dy,dz){
 if(p.modo!=='rua'||!r.pessoas?.length)return null;
 // O chão atrás de um passante pode ficar a muitos metros. Aproxime-se
 // da posição fotografada neste quadro, sem perseguir a pessoa ou atravessá-la.
 let primeira=Infinity,q=null;
 for(const a of r.pessoas){
   const x=a.x-r.X,z=a.z-r.Z,t=(x*dx+z*dz)/(dx*dx+dz*dz||1);
   if(t<=0||t>=primeira||hypot(x-t*dx,z-t*dz)>a.raio)continue;
   const altura=r.Y-t*dy-piso(p);
   if(altura<0||altura>a.altura)continue;
   primeira=t;
   const k=max(0,1-1.23/(hypot(x,z)||1));
   q={x:r.X+k*x,z:r.Z+k*z};
 }
 return q;
}
function alvo(r,p,x,y){
 // Inversa de prisma.ponto no buffer real, incluindo o balanço vertical.
 if(!(r.F>0&&x>=0&&x<r.W&&y>=0&&y<r.H))return null;
 const u=(x-r.hW)/r.F,v=(y-r.hH)/r.F,c=cos(p.pitch),s=sin(p.pitch);
 const den=v*c-s,a=c+v*s,dx=sin(p.yaw)*a+cos(p.yaw)*u,dz=-cos(p.yaw)*a+sin(p.yaw)*u;
 const perto=pessoa(r,p,dx,den,dz);
 if(perto)return permitido(p,perto.x,perto.z)?perto:null;
 if(!(den>0))return null;
 const k=(r.Y-piso(p))/den;
 const q={x:r.X+dx*k,z:r.Z+dz*k};
 return permitido(p,q.x,q.z)&&!oculto(p,q,r.Y)?q:null;
}

function caminho(p,q){
 // O vão do bonde é mais estreito que o corredor. Primeiro terminar o
 // passo para dentro do piso atual, sem disparar a troca de ambiente.
 if(abs(q.z-p.trem)>.89){
   if(p.modo==='rua'&&p.x> -2.02){
     const soleira={x:-2.11,z:p.z,estacao:p.estacao};
     return [soleira,...travessia(soleira,q)];
   }
   if(p.modo==='cabine'&&p.x< -1.19)return [{x:-1.10,z:p.z},q];
 }
 if(p.modo==='rua')return travessia(p,q);
 if(p.modo!=='estufa'||raio(p,q)>=2.47)return [q];
 // Duas tangentes e o arco mais curto em volta da água. Mesmo as cordas
 // entre pontos do arco ficam além da colisão (2,63*cos(0,16) > 2,42).
 const R=2.63,pontos=[];
 const a=atan2(p.z,p.x),b=atan2(q.z,q.x),delta=atan2(sin(b-a),cos(b-a));
 const tangente=v=>acos(min(1,R/hypot(v.x,v.z)));
 const inicio=tangente(p),fim=tangente(q),arco=abs(delta)-inicio-fim;
 const ponto=t=>pontos.push({x:R*cos(t),z:R*sin(t)});
 if(arco>0){
   const n=Math.ceil(arco/.32),lado=Math.sign(delta);
   for(let j=0;j<=n;j++)ponto(a+lado*(inicio+j*arco/n));
 }else{
   if(inicio===0)ponto(a);
   if(fim===0)ponto(b);
 }
 pontos.push(q);
 return pontos;
}

export function criarNavegacao(p){
 let via=null,i=0,modo,estacao,melhor,parado,tempo,limite;
 function cancelar(){via=null}
 function ativa(){
   if(via&&(modo!==p.modo||estacao!==p.estacao))cancelar();
   return !!via;
 }
 function tocar(r,x,y){
   cancelar();
   const q=alvo(r,p,x,y);
   return !!q&&ir(q.x,q.z);
 }
 function ir(x,z){
   cancelar();
   const q={x,z};
   if(!permitido(p,x,z)||dist(p,q)<.15)return false;
   via=caminho(p,q);i=0;modo=p.modo;estacao=p.estacao;
   limite=13+dist(p,q)/3.75;
   melhor=Infinity;parado=tempo=0;
   return true;
 }
 function eixos(dt){
   if(!ativa()||!(dt>0))return zero;
   dt=min(dt,.13);
   // Nunca ultrapassar o alvo, mesmo com baixa taxa de quadros.
   while(dist(p,via[i])<.04){
     if(++i===via.length){cancelar();return zero}
     melhor=Infinity;parado=0;
   }
   const q=via[i],d=dist(p,q);
   if(d<melhor-.002){melhor=d;parado=0}else parado+=dt;
   tempo+=dt;
   if(!Number.isFinite(d)||parado>.55||tempo>limite){cancelar();return zero}
   const passo=(p.interior?2.45:3.75)*dt;
   const freio=i===via.length-1?.15+d*1.26:1;
   const k=min(1,.2+tempo*4.3,freio,d/passo)/d;
   const dx=(q.x-p.x)*k,dz=(q.z-p.z)*k,s=sin(p.yaw),c=cos(p.yaw);
   return [s*dx-c*dz,c*dx+s*dz];
 }
 function desenhar(r){
   if(!ativa())return;
   const q=via[via.length-1],y=piso(p)+.046,c=r.ctx;
   const cor=modo==='estufa'?'#ffbada':estacao?'#ffd498':'#86ffe2';
   c.save();c.fillStyle=cor;
   // Pequenas luzes sobre o piso mostram o desvio sem uma seta na tela.
   let a=p,resto=.64,n=0;
   for(let j=i;j<via.length&&n<9;j++){
     const b=via[j],d=dist(a,b);
     while(resto<d&&n<9){
       const u=resto/d,v={x:a.x+u*(b.x-a.x),z:a.z+u*(b.z-a.z)};
       const pt=r.ponto(v.x,y,v.z);
       if(pt&&pt[1]<r.H&&pt[1]>=0&&pt[0]>=0&&pt[0]<r.W&&!oculto(p,v,r.Y)){
         const w=clamp(pt[2]*.022,1,4);
         c.globalAlpha=.68-n*.045;c.beginPath();c.ellipse(pt[0],pt[1],w,w*.7,0,0,2*Math.PI);c.fill();
       }
       resto+=.64;n++;
     }
     resto-=d;a=b;
   }
   const pt=r.ponto(q.x,y,q.z);
   if(pt&&!oculto(p,q,r.Y)){
     const [x,z,k]=pt,w=clamp(k*.19,6,34),h=w*clamp((r.Y-y)/hypot(dist(p,q),r.Y-y),.31,.9);
     c.globalAlpha=.92;c.beginPath();c.ellipse(x,z,w,h,0,0,2*Math.PI);
     c.strokeStyle='#072437';c.lineWidth=4;c.stroke();
     c.strokeStyle=cor;c.lineWidth=2;c.stroke();
     c.beginPath();c.ellipse(x,z,w*.26,h*.32,0,0,2*Math.PI);c.fill();
   }
   c.restore();
 }
 return {tocar,ir,proximo:()=>ativa()?via[i]:null,eixos,cancelar,ativa,desenhar};
}
