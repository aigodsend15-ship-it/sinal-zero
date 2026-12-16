// Peças da Linha 07. Extrusão ortográfica em escala 100, vista a 14°.
// Só as paredes voltadas à câmera são emitidas. O verso tem outra gravação.
const {sin,cos,min,max,PI,abs}=Math,volta=2*PI;
const grafite='#102136',ouro='#ffcc81',gelo='#8ffff1',neve='#ecfff9';
const tintas=[gelo,ouro,'#ff9878'];
const caixa=(w,h,k=3,y=0)=>[[-w+k,y-h],[w-k,y-h],[w,y-h+k],[w,y+h-k],[w-k,y+h],[-w+k,y+h],[-w,y+h-k],[-w,y-h+k]];
const disco=n=>Array.from({length:24},(_,i)=>[n*cos(i*PI/12),n*sin(i*PI/12)]);
const cubo=disco(19),formas=[caixa(43,27,4),caixa(23,31,4,10),disco(38)];

export function desenhaPeca(c,id,x,y,tamanho,angulo=-.38){
 const C=abs(cos(angulo)),frente=cos(angulo)>=0,f=frente?1:-1,S=sin(angulo)*f;
 const alvo=tamanho>=46,cor=tintas[id];
 c.save();c.translate(x,y);c.scale(tamanho/100,tamanho/100);c.rotate([-.17,.11,-.09][id]);
 const bloco=(x,y,l,h,t)=>{c.fillStyle=t;c.fillRect(x,y,l,h)};
 function tinta(...cores){
   const g=c.createLinearGradient(-27,-31,25,34);
   cores.forEach((t,i)=>g.addColorStop(i/(cores.length-1),t));return g
 }
 function linha(v,t,k=1){
   c.beginPath();for(const a of v)c.lineTo(a[0],a[1]);
   c.strokeStyle=t;c.lineWidth=k;c.stroke()
 }
 function roda(x,y,r,t){
   c.beginPath();c.arc(x,y,r,0,volta);c.fillStyle=t;c.fill()
 }
 function texto(s,x,y,h,t){
   c.fillStyle=t;c.font='bold '+h+'px monospace';c.textAlign='left';c.textBaseline='middle';c.fillText(s,x,y)
 }
 // A face frontal e os reforços partilham a mesma projeção.
 function corpo(v,d,t,pintar,z=0){
   const u=S*d,b=C*d*.25;
   for(let i=0;i<v.length;i++){
     const [x,y]=v[i],[w,h]=v[(i+1)%v.length],l=.25*(w-x)-.968*S*(h-y);
     if(l<=0)continue;
     const X=C*x+z*S,Y=.968*y+.25*(z*C-S*x),W=C*w+z*S,H=.968*h+.25*(z*C-S*w);
     c.beginPath();c.moveTo(X-u,Y-b);c.lineTo(W-u,H-b);c.lineTo(W+u,H+b);c.lineTo(X+u,Y+b);c.closePath();
     c.strokeStyle=c.fillStyle=(id===2?['#783f36','#bd7050','#713a35']:['#567082','#364155','#223044'])[i%3];
     c.lineWidth=.5;c.stroke();c.fill();
     if(alvo&&l>.8&&v===formas[id]){
       // Eixo X tangente ao contorno, Y atravessa a profundidade.
       c.save();c.transform((W-X)/100,(H-Y)/100,u/50,b/50,X-u,Y-b);
       if(id===2){
         bloco(0,11,101,78,'#2f2831');bloco(8,17,84,66,'#9b5b44');
         for(let k=19;k<83;k+=12)bloco(8,k,84,4,ouro)
       }else if(id===1&&(i===2||i===6)){
         bloco(0,10,100,76,'#243546');
         bloco(11,31,26,38,grafite);bloco(13,37,21,29,'#e48345');
         for(let k=58;k<90;k+=7)bloco(k,32,3,36,'#071623')
       }else bloco(0,42,100,15,ouro);
       c.restore()
     }
   }
   if(C<.001)return;
   c.save();c.transform(C,-.25*S,0,.968,S*(d+z),.25*C*(d+z));
   c.beginPath();for(const [x,y] of v)c.lineTo(x,y);c.closePath();
   c.fillStyle=t;c.fill();c.lineWidth=1;c.strokeStyle=neve;c.stroke();
   if(C>.045)pintar?.();c.restore()
 }
 if(id===0){
   corpo(formas[0],2,tinta(neve,'#8adde3','#c0e6ea','#538b9f'),()=>{
     if(!frente){
       bloco(-43,-19,86,10,grafite);
       for(let j=0;j<21;j++)bloco(j*2-36,5,j%3?.8:1.6,10,grafite);
       if(alvo){texto('LUMEN',11,10,7,grafite);texto('NINA',-36,-1,8,grafite)}
       return
     }
     bloco(-43,-16,86,3,'#167482');bloco(-26,-22,6,15,grafite);
     bloco(-37,-4,21,15,'#995533');
     for(let i=0;i<6;i++)bloco(-36+(i%3)*6.5,-3+(i%2)*7,5.9,6,ouro);
     if(!alvo)return;
     texto('07',-5,1,29,grafite);texto('CICLO',-36,18,6,grafite);
     const rachadura=[[9,27],[15,20],[16,14],[28,7],[25,-5],[35,-12],[31,-27]];
     linha(rachadura,'#6b5943',2);linha(rachadura,ouro);linha([[28,7],[32,16],[43,18]],ouro);
     roda(-23,-14,2,gelo);roda(37,0,2,grafite)
   })
 }else if(id===1){
   const a=-15*f;
   c.save();c.translate(C*a,-.25*S*a);
   corpo(caixa(1.8,12,1,-32),1.8,grafite);
   corpo(caixa(3,3,1,-43),3,ouro);
   corpo(caixa(4,5,1,-23),4,'#62717b');c.restore();
   c.save();c.translate(-C*a,.25*S*a);corpo(caixa(5,4,1,-24),5,grafite);c.restore();
   corpo(formas[1],10,tinta('#fff1ad','#ffb54d','#ca4b31'),()=>{
     bloco(-19,-16,38,52,grafite);
     if(!frente){
       bloco(-8,-19,16,34,'#aab7ab');bloco(-6,-16,12,26,'#586475');
       if(alvo)texto('RX • 07',-14,26,6,ouro);
       return
     }
     bloco(-16,-13,32,14,gelo);
     bloco(-17,6,34,26,'#304554');
     for(let i=0;i<5;i++)bloco(-14,9+i*4,19,2,'#08131d');
     roda(12,17,7,grafite);roda(12,17,5,ouro);roda(12,28,2,gelo);
     if(alvo){
       texto('107.7',-14,-5,9,grafite);linha([[12,17],[15,14]],grafite,1.4);
       for(let i=0;i<4;i++)bloco(-14+8*i,3,6,1,i?neve:'#ff6761')
     }
   })
 }else{
   corpo(formas[2],15,tinta('#fffaca','#ad5232','#ffe6ab','#864636'),()=>{
     roda(0,0,33,grafite);
     for(let j=0;j<12;j++){
       c.rotate(PI/6);
       bloco(-5,-31,10,12,'#f0804b');
       if(alvo){
         bloco(-4,-31,2,12,ouro);
         bloco(1,-31,1,11,'#893931');roda(0,-35.4,1.3,grafite)
       }
     }
     roda(0,0,21,ouro);roda(0,0,18,grafite);
   });
   if(alvo)corpo(cubo,2,grafite,()=>{
     if(frente){
       for(let j=0;j<6;j++){c.rotate(PI/3);linha([[0,-15],[6,-10],[6,-3]],gelo,3)}
       roda(0,0,5,neve)
     }else for(let j=-2;j<=2;j++)bloco(-11,j*5-1,22,2,cor)
   },17);
   else corpo(cubo,2,gelo,null,17)
 }
 c.restore()
}

export function projetarAchado(r,a){
 const q=r.ponto(a.x,1.25,a.z);if(!q||q[2]>r.F*1.6)return null;
 const d=min(.42*min(r.W,r.H),q[2]*.63),[x,y]=q;
 return x< -d/2||x>r.W+d/2||y< -d/2||y>r.H+d/2?null:[x,y,d]
}

// Um único bairro de cada vez. Reuso de até 13 poses próximas e 3
// silhuetas distantes (487 KiB RGBA); inspeção continua em vetor livre.
const longe=[],poses=[];
let atual=-1;
function modelo(c,id,u,v,d,fase){
 const pequeno=d<42,n=pequeno?40:96;
 if(d>138||typeof document==='undefined')return desenhaPeca(c,id,u,v,d,-.38+.31*fase);
 if(!pequeno&&atual!==id){poses.length=0;atual=id}
 const i=pequeno?id:Math.round(6+6*fase),cache=pequeno?longe:poses;
 if(!cache[i]){
   const m=document.createElement('canvas');m.width=m.height=n;
   desenhaPeca(m.getContext('2d'),id,n/2,n/2,n,pequeno?-.38:-.38+.31*(i-6)/6);
   cache[i]=m
 }
 c.drawImage(cache[i],u-d/2,v-d/2,d,d)
}

export function desenhaAchados(r,p,items,t=p.t){
 for(const a of items){
   const q=projetarAchado(r,a);if(!q)continue;
   const [u,v,d]=q,{x,z,id}=a,c=r.ctx,cor=tintas[id];
   const fase=p.reduzido?0:sin(t*1.3);
   c.save();
   r.luz(x,.04,z,1.7,cor,.64,.25);
   r.linha([[x,.03,z],[x,.93,z]],cor+'ad',.009,.85);
   r.luz(x,1.25,z,1.54,cor,.59+.08*fase);
   const b=max(8,d*.5);
   c.strokeStyle=cor;c.lineWidth=max(1.3,b*.027);
   c.beginPath();c.arc(u,v,b,3.22,4.18);c.stroke();
   c.beginPath();c.arc(u,v,b,.08,1.04);c.stroke();
   modelo(c,id,u,v,max(13,d),fase);
   if(p.acervo&(1<<id)){
     c.translate(u+b*.76,v-b*.76);
     const n=max(4,b*.19);
     c.fillStyle=gelo;c.beginPath();c.arc(0,0,n,0,volta);c.fill();
     c.strokeStyle=grafite;c.lineWidth=n*.24;c.beginPath();
     c.moveTo(-n*.56,-n*.03);c.lineTo(-n*.14,n*.37);c.lineTo(n*.55,-n*.38);c.stroke()
   }
   c.restore()
 }
}
