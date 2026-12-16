// Três marcas narrativas, independentes da conta e de qualquer compra.
// O progresso sobrevive à troca de cena e, se permitido, à próxima visita.
import {semente,tela} from './prisma.js';
import {clamp,suave} from './percurso.js';
const KEY='lumen.noite.v2', {sin,cos,abs,PI,hypot}=Math;
export function diario(p,$){
 let memoria=0,local=true,ativa=true;
 function ler(){
   try{
     const x=localStorage.getItem(KEY);
     if(/^[0-7]$/.test(x))return Number(x);
     // Do diário anterior só a visita à árvore tem o mesmo significado.
     const v1=localStorage.getItem('lumen.noite.v1');
     return /^[0-7]$/.test(v1)?Number(v1)&4:0;
   }catch{local=false;return 0}
 }
 function pintar(){
   const n=(memoria&1)+((memoria>>1)&1)+(memoria>>2);
   $('marcas').textContent=n+'/3';
   $('diario').setAttribute('aria-label','Diário de viagem: '+n+' de 3 descobertas');
   for(let i=0;i<3;i++)$('pista'+i).textContent=memoria&(1<<i)?'✓':'·';
   $('lembranca').textContent=local?'O diário fica neste navegador.':'O diário vale só nesta visita.';
   $('alternar').hidden=n!==3;
   $('alternar').textContent=ativa?'Voltar à chuva':'Acender lanternas';
   $('historia').textContent=n===3?(ativa?'As lanternas seguiram a Linha 07. Volte a Lumen e olhe pela janela.':'A noite de chuva voltou. Você pode reacender as lanternas.'):'Os moradores penduram as lanternas quando a rede e a estufa voltam a funcionar.';
   p.festa=n===3&&ativa;
 }
 function anotar(){
   const novas=(p.estacao===1&&p.modo==='rua'?1:0)|(p.reles===3?2:0)|(p.flor?4:0);
   if((memoria|novas)===memoria)return;
   memoria|=novas|ler();
   try{localStorage.setItem(KEY,String(memoria))}catch{local=false}
   if(memoria===7)p.acesa=p.t;
   pintar()
 }
 function alternar(){if(memoria===7){ativa=!ativa;p.acesa=p.t;pintar()}}
 memoria=ler();p.reles=memoria&2?3:0;p.acesa=-30;pintar();
 return {anotar,alternar}
}
// Texturas rasas e reutilizáveis, com frisos de papel, pavio e franjas.
const cores=['#ff944b','#ff677e','#ffc45f'];
function luminaria(cor){
 const a=tela(84,124),g=a.getContext('2d');
 g.translate(42,47);
 const luz=g.createRadialGradient(-3,6,2,0,-1,44);
 luz.addColorStop(0,'#fff7bc');luz.addColorStop(.38,'#ffe29d');luz.addColorStop(.69,cor);luz.addColorStop(1,'#9a3645');
 g.fillStyle=luz;
 g.beginPath();g.moveTo(-20,-36);g.bezierCurveTo(-39,-32,-37,25,-17,34);g.lineTo(17,34);g.bezierCurveTo(37,25,39,-32,20,-36);
 g.closePath();g.fill();g.strokeStyle='#ffd58a';g.lineWidth=1.5;g.stroke();
 g.strokeStyle='#84384b88';g.lineWidth=1.3;
 for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(k*6,-35);g.quadraticCurveTo(k*14,-8,k*5,33);g.stroke()}
 for(let k=-2;k<=2;k++){
   const y=13*k,d=32-k*k*1.75;
   g.beginPath();g.moveTo(-d,y-2);g.quadraticCurveTo(0,y+6,d,y-2);g.stroke()
 }
 for(const y of [-39,32]){
   g.fillStyle='#623040';g.fillRect(-17,y,34,6);g.fillStyle='#ffbf70';g.fillRect(-17,y,34,2)
 }
 g.fillStyle='#ffb970';g.fillRect(-1,38,2,13);
 g.beginPath();g.arc(0,51,3.5,0,2*PI);g.fill();g.fillStyle=cor;
 g.beginPath();g.moveTo(-2,54);g.lineTo(2,54);g.lineTo(4,70);g.lineTo(-3,70);g.fill();
 return a
}
let sprites,rede;
function preparar(){
 sprites=cores.map(luminaria);rede=[];
 const rnd=semente(6284);
 // Cada lanterna habita uma coordenada do trajeto; não segue o jogador.
 for(let i=0;i<186;i++){
   const perto=i%3===0,h=perto?2.7+rnd()*3.3:5.2+rnd()*10;
   const x=(i%2?-1:1)*(perto?3.7+rnd()*4.5:2.5+rnd()*11);
   const z=22-rnd()*156;
   rede.push([x,h,z,.42+rnd()*.51,rnd()*14,Math.floor(rnd()*3)])
 }
 // Aglomerados acima das portas emolduram a vista no desembarque
 // e na saída da estufa sem esconder a sinalização da rua.
 rede.push(
   [-8.6,4.21,1.55,.83,.9,1],[-9.2,4.85,.8,.57,2.65,2],
   [-8.85,4.45,-1.15,.69,5.35,0],
   [-13.35,8.02,-112.75,1.08,3.45,2],[-13.78,9.85,-114.60,.87,1.3,0],
   [-12.8,7.27,-116.65,1.22,5.6,1]
 )
}
function tom(p){
 return p.reduzido?1:suave(clamp((p.t-p.acesa)*.63,0,1))
}
export function festival(r,p,t){
 if(!p.festa)return;
 if(!sprites)preparar();
 const intensidade=tom(p),c=r.ctx;
 for(let i=0;i<rede.length;i++){
   const [x0,y0,z,w,o,cor]=rede[i];
   if(abs(z-r.Z)>(r.eco?29:38))continue;
   if(r.eco&&i<186&&i%5===1)continue;
   const x=x0+.29*sin(t*.34+o),y=y0+.39*sin(t*.53+o);
   const d=hypot(x-r.X,z-r.Z);
   if(d<1.66)continue;
   const b=r.ponto(x,y,z);if(!b||b[2]>r.F*.64)continue;
   const l=b[2]*w;
   if(b[0]<-l||b[0]>r.W+l||b[1]<-l||b[1]>r.H+l)continue;
   const alfa=intensidade*clamp((d-1.66)*.66,0,1)*clamp((38-d)*.154,0,1);
   r.luz(x,y,z,w*3.16,cores[cor],alfa*.74,1.2);
   r.leque(x,y,z,sprites[cor],w,w*1.48,alfa,.103*sin(t*.81+o));
   if(!p.interior&&x< -2.9&&x> -9.2&&d<15){
     // O reflexo se decompõe em linhas no pavimento molhado.
     const f=r.Y/(y+r.Y),u=r.X+(x-r.X)*f,v=r.Z+(z-r.Z)*f;
     r.luz(u,.09,v,w*2.13,cores[cor],alfa*.43,.25);
     c.save();c.globalAlpha=alfa*.57;c.fillStyle=cores[cor];
     for(let j=-4;j<5;j++){
       const b=r.ponto(u+.035*sin(o*32+j),.07,v+j*.041);
       if(b&&b[2]<r.F*1.4)c.fillRect(b[0]-.05*b[2],b[1],b[2]*(.084+.04*cos(j*3+t)),.8)
     }
     c.restore()
   }
 }
}
export function folia(r,p,t){
 if(!p.festa)return;
 const c=r.ctx,w=tom(p);
 c.save();
 // Cristais que captam o vento acima do cais. Em modo reduzido permanecem fixos.
 const luz=c.createLinearGradient(0,0,0,r.H);
 luz.addColorStop(0,'#9c3b79');luz.addColorStop(.46,'#ff8d3e');luz.addColorStop(1,'#692d62');
 c.globalAlpha=w*.105;c.fillStyle=luz;c.fillRect(0,0,r.W,r.H);
 if(!p.interior){
   for(let j=0;j<(r.eco?30:62);j++){
     const k=j*32.705,b=r.ponto(p.x+sin(k)*5.7,((j*1.748+t*.388)%7.2),p.z+cos(k)*5.7);
     if(!b||b[0]<0||b[0]>r.W||b[1]<0||b[1]>r.H||b[2]>r.F*.45)continue;
     c.fillStyle=j%3?'#ffd083':'#ffecc1';c.globalAlpha=w*(.64+.27*sin(k+t*1.37));
     c.beginPath();c.ellipse(b[0],b[1],Math.max(.8,b[2]*.015),Math.max(.64,b[2]*.029),k+t*.71,0,2*PI);c.fill()
   }
 }
 c.restore()
}
