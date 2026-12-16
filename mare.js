// A maré de cima. A poça, a nascente e o cardume vivem no mesmo referencial
// métrico da rua. Não há reprodução de vídeo nem câmera presa à animação.
import {clamp,suave,mistura} from './percurso.js';
import {drawWhale,drawWhaleReflection} from './whale.js';
const {sin,cos,atan2,abs,hypot,min,max,PI}=Math,T=2*PI;
const X=-4.02,Y=.042,Z=1.19,R=1.18,DUR=9.8;
const fase=(t,a,b)=>suave(clamp((t-a)/(b-a),0,1));
const borda=Array.from({length:57},(_,i)=>{
 const a=i*T/56,r=R*(1+sin(5*a+.6)*.033+sin(11*a+1)*.044+cos(17*a)*.023);
 return [X+r*cos(a),Y,Z+r*sin(a)]
});
export const disponivel=p=>p.modo==='rua'&&!p.estacao;
export const emCurso=p=>!!p.mare&&disponivel(p)&&p.t-p.mare.inicio<DUR;
export function tocaPoca(r,p,x,y){
 if(!disponivel(p)||!r.F)return false;
 // Inverse ray: the hit area turns and foreshortens exactly like the water.
 const u=(x-r.hW)/r.F,v=(y-r.hH)/r.F,den=v*cos(p.pitch)-sin(p.pitch);
 if(den<=0)return false;
 const k=(r.Y-Y)/den,a=k*(cos(p.pitch)+v*sin(p.pitch));
 return hypot(p.x-X+sin(p.yaw)*a+cos(p.yaw)*u*k,p.z-Z-cos(p.yaw)*a+sin(p.yaw)*u*k)<R+.14;
}
function pos(m,t){
 const up=fase(t,.55,3.6),glide=fase(t,2.9,8.5),end=fase(t,6,10);
 const d=m.dist*(1+.53*end),side=m.dist*(-.114+.189*glide),k=m.yaw;
 const x=m.x+sin(k)*d+cos(k)*side,z=m.z-cos(k)*d+sin(k)*side;
 const y=1.64+m.dist*(m.alt+.032*sin(1.34*t)+.44*end);
 return {x:mistura(X,x,up),z:mistura(Z,z,up),y:mistura(.05,y,up),
         w:mistura(2,m.dist*.786,up)*(1-.45*end),up,end}
}
export function chamarMare(p,som,r){
 if(!disponivel(p))return;
 if(emCurso(p)){
   const q=pos(p.mare,p.reduzido?4.9:p.t-p.mare.inicio);
   p.yaw=atan2(q.x-p.x,p.z-q.z);
   p.pitch=p.t-p.mare.inicio<2.5&&!p.reduzido?.045:clamp(atan2(q.y-1.64,hypot(q.x-p.x,q.z-p.z)),-1.19,1.23);
   return;
 }
 const d=hypot(X-p.x,Z-p.z),a=atan2(X-p.x,p.z-Z);
 // Only reframe on an explicit request when the scene is out of view.
 if(d>1.25&&cos(a-p.yaw)<.932)p.yaw=a;
 if(abs(p.pitch-.04)>.125)p.pitch=.04;
 // Choose a flight height once. A portrait screen leaves extra space
 // above the viaduct; turning the phone does not teleport the animal.
 const alt=r?.F?clamp(.276*r.H/r.F,.36,.51):.36;
 p.mare={x:p.x,z:p.z,yaw:p.yaw,alt,dist:max(10.8,d+4.4),inicio:p.t,cardume:p.revelado};
 som?.mare?.(p.revelado);
}
function poca(r,p,t,onda){
 const c=r.ctx,q=r.ponto(X,Y,Z);
 if(!q||q[2]>1.7*r.F){r.face(borda,'#14587277');return}
 const [x,y,k]=q;
 if(x<-2*k||x>r.W+2*k||y<-2*k||y>r.H+2*k)return;
 const pts=borda.map(v=>r.ponto(...v));
 if(pts.includes(null)){r.face(borda,'#14587277');return}
 const el=clamp((r.Y-Y)/hypot(X-p.x,Z-p.z,r.Y-Y),.12,1);
 const tinta=p.revelado?'#ffcf7b':'#5afde9',f=el*k*R;
 c.save();
 const agua=c.createLinearGradient(x,y-f,x,y+f);
 agua.addColorStop(0,'#33789c87');agua.addColorStop(.39,'#02163bf0');agua.addColorStop(.72,'#064471cb');agua.addColorStop(1,'#4daec566');
 c.beginPath();for(const a of pts)c.lineTo(a[0],a[1]);c.closePath();
 c.fillStyle=agua;c.fill();c.strokeStyle=tinta+'ad';c.lineWidth=clamp(k*.013,.7,2.4);c.stroke();c.clip();
 const reflexo=1-fase(onda,0,1.6)+fase(onda,7,9.8);
 if(reflexo>0&&k>10){
   c.save();c.globalAlpha=reflexo;c.translate(x,y);
   c.scale(1,min(1,el*2.82));
   drawWhaleReflection(c,0,0,k*1.95,Math.round(t*8)/8,{angle:-.08,low:r.eco,reduced:p.reduzido,constellation:p.revelado?.24:0});
   c.restore();
 }
 for(let i=0;i<(r.eco?4:11);i++){
   const u=(i*.617+t*.44)%1;
   c.strokeStyle=tinta+'4d';c.lineWidth=clamp(.014*k,.55,1.8);
   c.beginPath();c.ellipse(x+sin(7*i+1)*.92*k,y+cos(i*14.2)*f*.85,(.02+u*.18)*k,(.02+u*.18)*k*el,0,0,T);c.stroke()
 }
 c.restore();
 if(k>9)r.luz(X,.17,Z,3,tinta,.15+.34*min(1,onda),.32);
 if(p.reduzido||!onda||onda>3.8)return;
 for(let i=0;i<3;i++){
   const u=(onda-i*.38)/2.9;if(u<0||u>=1)continue;
   const k=.13+3.2*u*(2-u),v=[];
   for(let j=0;j<=42;j++){
     const a=T*j/42;
     // Ripples die at the tactile edge of the platform.
     v.push([min(-2.49,X+k*cos(a)),Y+.01,Z+k*sin(a)]);
   }
   r.linha(v,'rgba(145,255,239,'+(.78*(1-u))+')',.024,.7);
 }
}
function gota(r,q,t,brilho){
 const {ctx:c,eco}=r;
 c.save();c.globalAlpha=brilho;c.lineCap='round';
 for(let i=0;i<(eco?16:45);i++){
   const f=(t*.63+.2155*i)%1,l=(i%5+2)*.004,b=q.w*(.05+.16*f);
   const a=r.ponto(q.x+b*sin(3.4*i),q.y-q.w*(.17+f*.28),q.z+b*cos(3.4*i));
   if(!a||a[2]>r.F)continue;
   c.strokeStyle=i%5?'#9ffff6a0':'#ffe1a8cc';c.lineWidth=clamp(a[2]*l,.8,2.5)*(1-f*.7);
   c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(a[0]-.001*q.w*a[2],a[1]+q.w*a[2]*l*(1-f));c.stroke();
 }
 c.restore()
}
export function desenharPoca(r,p,t){
 if(!disponivel(p))return;
 const ativa=emCurso(p),u=ativa?p.t-p.mare.inicio:0;
 poca(r,p,t,ativa?(p.reduzido?4.9:u):0);
 if(!ativa)return;
 // Streaks of bounced light on wet tiles, warmer after the return trip.
 const pulso=fase(u,.04,1.58)*(1-fase(u,6.87,DUR));
 const m=p.mare,cor=m.cardume?'#ffd683':'#32ebff';
 const onda=p.reduzido?0:u;
 r.luz(X,.11,Z,5.6,cor,pulso*.46,.29);
 for(let i=0;i<(r.eco?6:13);i++){
   const x=X+.32*sin(i*12.24+onda*.36),z=Z+i*.23-.05;
   r.luz(x,.05,z,.56+.87*(.5+.5*cos(i*5+onda*2)),cor,pulso*.44,.08);
 }
}
export function desenharMare(r,p,a,t){
 if(!disponivel(p))return;
 const ativa=emCurso(p),m=p.mare,passou=ativa?p.t-m.inicio:0;
 const tempo=p.reduzido?4.9:passou;
 if(!ativa)return;
 const q=pos(m,tempo),k=r.ponto(q.x,q.y,q.z);
 const br=fase(passou,.16,p.reduzido?.94:1.16)*(1-fase(passou,7.89,DUR));
 if(!k||!br||k[2]>r.F*1.16)return;
 const [x,y,esc]=k,L=q.w*esc,c=r.ctx;
 if(x<-.8*L||x>r.W+.8*L||y<-.52*L||y>r.H+.52*L)return;
 const cor=m.cardume?'#ffb568':'#3cb5ff';
 c.save();
 const vi=clamp(min(x/L+.72,(r.W-x)/L+.72,y/L+.42,(r.H-y)/L+.42)*2.3,0,1);
 c.fillStyle='rgba(1,6,34,'+(.33*br*vi)+')';c.fillRect(0,0,r.W,r.H);
 r.luz(q.x,q.y,q.z,q.w*1.92,cor,br*.73,.74);
 r.luz(q.x,q.y-.11*q.w,q.z,q.w*1.28,'#27ffe7',br*.5,.5);
 // A second, warm school appears only once the player has freed the fish.
 if(m.cardume){
   for(let i=0;i<(r.eco?6:13);i++){
     const u=i*7.325+t*.74,ox=q.x+q.w*.47*cos(u),oz=q.z+q.w*.36*sin(u);
     const oy=q.y+q.w*(.215*sin(u*1.3)+.094),l=q.w*(.063+.051*(i%3)*.5);
     r.leque(ox,oy,oz,a.peixe[(i%2)+1],l,l*.47,br*.97,sin(u)*.37);
   }
 }
 if(!p.reduzido)gota(r,q,tempo,br*q.up);
 c.globalAlpha=br;
 drawWhale(c,x,y,L,tempo,{angle:-.245*(1-q.up)-.095-.066*sin(tempo)-.16*q.end,
    low:r.eco,glow:1,reduced:p.reduzido,constellation:(m.cardume?.24:0)+.73*fase(tempo,6.4,8.68)});
 c.restore()
}
