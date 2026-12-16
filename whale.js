// Maré de Cima • jubarte. A pele e os asterismos nascem do mesmo esqueleto.
// O reflexo é uma segunda leitura da mesma pose, sem reler pixels da cidade.
const {sin,cos,PI}=Math, TAU=2*PI;
function pintar(c,t,luz,estrelas,leve){
 const onda=t*1.55, cauda=-75+25*sin(onda), ponta=cauda-76+7*cos(onda);
 const asa=153+16*sin(onda-.92), peito=18+3*sin(onda-.24);
 const a=-410,b=cauda,h=ponta;
 function caminho(fill,stroke,width,...cartas){
   c.beginPath();c.moveTo(...cartas[0]);
   for(let i=1;i<cartas.length;i++){
     const q=cartas[i];
     if(q.length===6)c.bezierCurveTo(...q);
     else if(q.length===4)c.quadraticCurveTo(...q);
     else c.lineTo(...q);
   }
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function tinta(y0,y1,...paleta){
   const g=c.createLinearGradient(0,y0,0,y1);
   paleta.forEach((cor,i)=>g.addColorStop(i/(paleta.length-1),cor));return g
 }
 function halo(x,y,w,k,cor){
   c.save();c.translate(x,y);c.scale(w,k);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,cor+'b0');g.addColorStop(.44,cor+'51');g.addColorStop(1,cor+'00');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function gota(x,y,r,cor){
   c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=cor;c.fill()
 }
 c.lineCap='round';c.lineJoin='round';
 c.globalAlpha=.68*luz;
 halo(93,-8,448,191,'#0eafdb');
 if(!leve)halo(-375,b-24,159,107,'#277bd9');
 c.globalAlpha=1;
 // Nadadeira distante e cauda. A charneira da cauda move também o pedúnculo.
 caminho(tinta(53,146,'#082044','#286290','#54cacf'),'#65d4ed',1.3,
   [223,51],[182,72,162,115,58,142],[94,113,85,51,131,42]);
 caminho(tinta(h,b,'#88f4ef','#2d839f','#142c57','#0c2548'),'#95f9f7',2.4,
   [a-13,b+9],[-425,b-19,-481,b-20,-498,h+6],
   [-479,h+18,-421,h+5,-397,b-38],[-383,h+5,-306,h+30,-266,h+3],
   [-301,b-4,-374,b-39,a+14,b+12]);
   caminho('#7fffe591',null,0,[-494,h+11],[-461,h+22,-440,b-36,-419,b-11],[-454,b-28,-472,b-23,-494,h+11]);
   caminho('#5deaff9d',null,0,[-277,h+13],[-323,b-25,-359,b-49,-390,b-20],[-340,b-42,-314,b-16,-277,h+13]);
 const dorso=[[a+12,b+7],[-355,b+57,-263,-23,-196,-40],[-182,-45,-177,-55,-172,-63],
   [-152,-62,-148,-52,-132,-47],[-9,-69,118,-123,265,-78],
   [317,-69,360,-68,412,-55],[439,-51,485,-54,496,-34]];
 const ventre=[[502,-8,434,36,397,45],[316,83,214,91,135,83],
   [49,77,-38,59,-172,11],[-271,-18,-367,b+125,a-13,b+7]];
 caminho(tinta(-91,90,'#90fcf3','#226e93','#183064','#101d48','#084968','#6bf8ee'),'#8efbf6',2.3,...dorso,...ventre);
 caminho(null,'#d1ffff',3.1,[-132,-47],...dorso.slice(4));
 // Prega maior da boca e pregas ventrais, estreitas na mandíbula.
 const boca=[[496,-34],[481,-9,439,-23,405,-21],[313,-16,308,24,237,24],[173,47,61,48,-47,46]];
 caminho(tinta(-26,88,'#156494','#194573','#2f90ab','#70e3db','#d0ffff'),null,0,
   ...boca,[98,103,291,94,397,45],[434,36,502,-8,496,-34]);
 const n=leve?5:10;
 for(let j=0;j<n;j++){
   const f=j/n;
   caminho(null,'#0b3957cc',2.6,[490-f*66,-23+f*47],[409-f*46,-9+f*61,357-f*23,19+f*49,280-f*31,32+f*47],[221,46+f*45,125,55+f*17,51,52+f*13]);
 }
 caminho(null,'#061738',5.4,...boca.slice(0,3));
 caminho(null,'#86f7fc',1.6,[490,-35],[476,-14,437,-27,404,-25],[334,-21,305,17,250,19]);
 if(!leve){
   // Manchas e filamentos luminosos: determinísticos, sem ruído temporal.
   caminho('#3488c057',null,0,[-163,-20],[12,-32,113,-137,338,-57],[219,-60,138,-3,39,-18],[-23,-24,-116,-22,-163,-20]);
   for(let i=0;i<116;i++){
     const f=(i*.618034)%1,x=579*f-183,y=-7-44*sin(f*2.68)+sin(i*8.1)*16+13*sin(i*17.2);
     gota(x,y,Math.max(.6,1.4+sin(i*32)),i%8?'#9be8fd82':'#fff7bc')
   }
   for(let j=0;j<4;j++){
     const v=sin(t*1.15-j*.83)*11;
     caminho(null,['#98faec67','#b0e2ff5e','#5cd5fc50','#ffcf9354'][j],1.6,
       [-334+j*16,-18+j*3],[-121,3+v,-59,-69+j*17+v,86,-46+j*11],[151,-36+j*11,153,-64+v,277+j*27,-58+j*8])
   }
 }
 // Nadadeira peitoral longa, de bordo recortado.
 const nadadeira=[[138,peito],[47,peito-15,-23,asa-61,-79,asa-48],[-106,asa-34,-126,asa-13,-178,asa-3],
   [-162,asa+13,-127,asa+2,-102,asa-5],[-62,asa-8,-61,asa-21],[-33,asa-19,-17,asa-38],
   [6,asa-37,31,asa-62],[54,asa-64,65,asa-81],[101,68,123,55,138,peito]];
 caminho(tinta(peito,asa,'#192e5e','#195988','#4fbccd','#d2ffec'),'#7febe8',1.9,...nadadeira);
 caminho(null,'#d9fff6',3.2,[-165,asa-4],[-71,asa-21,-9,peito-4,121,peito]);
 caminho(null,'#79e9fa',1.5,[-121,asa-10],[-13,asa-39,37,peito+18,111,peito+17]);
   halo(249,7,39,23,'#ffac59');
   gota(249,7,8.4,'#071d37');gota(249,7,5.2,'#ffce84');gota(251,5,2.6,'#fffce7');
   caminho(null,'#a3f6f4',1.8,[229,4],[244,-9,263,0])
 // O mapa não é estampado: seus vértices acompanham as articulações.
 const mapa=[[-491,h+13],[-400,b-24],[-277,h+12],[-397,b+5],[-268,-14],[-175,-45],[-108,-46],
   [132,-88],[272,-67],[393,-48],[482,-30],[372,41],[199,77],[102,58],[-35,asa-37],[-168,asa-1],[18,asa-84],[99,peito],[-38,36],[-166,2],[-268,-14],[-397,b+5],[-491,h+13]];
 if(estrelas>0){
   c.globalCompositeOperation='destination-in';
   c.fillStyle='rgba(255,255,255,'+(1-.84*estrelas)+')';c.fillRect(-560,-224,1120,448);
   c.globalCompositeOperation='source-over';
   c.globalAlpha=estrelas;
   caminho(null,'#98fff6',2.4,...mapa);
   caminho(null,'#ffcf88',2,[132,-88],[249,7],[393,-48]);
   c.globalAlpha=1;
 }
 for(let i=0;i<mapa.length-3;i++){
   const [x,y]=mapa[i],r=2.3+2.2*estrelas+.55*sin(t*1.3+i*2.33);
   if(i%3===1||estrelas>.3)halo(x,y,4*r,4*r,i%3?'#88ecff':'#ffb969');
   gota(x,y,r,i%3?'#eeffff':'#ffdb8a')
 }
}
// Uma pose compartilhada. Dois buffers com dimensões limitadas e sem alocações
// de tamanho proporcional à tela; resolução menor no celular ou no modo leve.
let pele,agua,ultimo='',reflexo='';
function lona(w,h){
 const b=document.createElement('canvas');b.width=w;b.height=h;return b
}
function figura(t,o,espelho,grande){
 const leve=!!o.low,fps=leve?12:24;
 t=o.reduced?0:Math.round(t*fps)/fps;
 const luz=Math.min(1.45,Math.max(0,o.glow??1)),s=Math.min(1,Math.max(0,o.constellation||0));
 const chave=[leve,grande,t,luz,s].join('|');
 if(chave!==ultimo){
   const k=leve?.3125:grande?.75:.5;
   if(!pele||pele.width!==1120*k)pele=lona(1120*k,448*k);
   const c=pele.getContext('2d');
   c.clearRect(0,0,pele.width,pele.height);c.save();
   c.setTransform(k,0,0,k,560*k,224*k);
   pintar(c,t,luz,s,leve);c.restore();ultimo=chave
 }
 if(!espelho)return pele;
 if(reflexo!==chave){
   const w=leve?280:420,h=w*.4,passo=leve?7:6,u=pele.width/w;
   if(!agua||agua.width!==w)agua=lona(w,h);
   const c=agua.getContext('2d');
   c.clearRect(0,0,w,h);
   for(let j=0;j<h;j+=passo){
     const f=j/h;
     const dx=w*(.005*sin(f*55+t*3)+.003*sin(f*129-t*1.7));
     c.drawImage(pele,0,j*u,pele.width,passo*u,dx,j,w,passo)
   }
   reflexo=chave
 }
 return agua
}
function colocar(c,x,y,l,t,o,espelho){
 if(!(l>1)||c.globalAlpha<=0)return;
 const im=figura(t,o,espelho,!o.low&&c.canvas?.width>760);
 c.save();c.translate(x,y);if(espelho)c.scale(1,-1);if(o.angle)c.rotate(o.angle);
 if(o.direction<0)c.scale(-1,1);
 c.drawImage(im,-l*.56,-l*.224,l*1.12,l*.448);c.restore()
}
export function drawWhale(ctx,x,y,length,phase,opts={}){colocar(ctx,x,y,length,phase,opts,false)}
export function drawWhaleReflection(ctx,x,y,length,phase,opts={}){colocar(ctx,x,y,length,phase,opts,true)}

