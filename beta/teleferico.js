// Linha violeta • vista lateral da travessia. Um eixo único serve a ida e a volta.
import {criarResolucao} from './adaptive-resolution.js?v=80ea9de2e00274';
import {random,layer,limit} from './projecao.js?v=80ea9de2e00274';
const $=id=>document.getElementById(id),tela=$('janela');
const {sin,cos,PI,abs,min,max}=Math,tau=2*PI;
const volta=new URLSearchParams(location.search).get('volta')==='1';
const origem=volta?'Estação Âmbar':'Mirante Zero',destino=volta?'Mirante Zero':'Estação Âmbar';
const duracao=34,leve=navigator.deviceMemory<=3,res=criarResolucao();
const violeta='#bda0ff',menta='#79ffea',mel='#ffc487',ceu='#10172e',sombra='#191637',claro='#fff8de';
const sinal=volta?-1:1;
function trajeto(t){
  const d=min(t,4,duracao-t);
  const p=t<4?d*d/240:t>30?1-d*d/240:(t-2)/30;
  return {p:volta?1-p:p,vel:d/4}
}
function paisagem(){
 let c=tela.getContext('2d',{alpha:false});
 const caixa=(x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(x,y,w,h)};
 const grad=(y,z,...cores)=>{
   const g=c.createLinearGradient(0,y,0,z);
   cores.forEach((a,i)=>g.addColorStop(i/(cores.length-1),a));return g
 };
 function caminho(q,cor,w){
   c.beginPath();c.moveTo(q[0],q[1]);
   for(let j=2;j<q.length;j+=2)c.lineTo(q[j],q[j+1]);
   if(w){c.lineWidth=w;c.strokeStyle=cor;c.stroke()}
   else{c.closePath();c.fillStyle=cor;c.fill()}
 }
 function disco(x,y,r,cor,k=1){
   c.beginPath();c.ellipse(x,y,r,r*k,0,0,tau);c.fillStyle=cor;c.fill()
 }
 function aura(x,y,r,cor){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,cor+'b0');g.addColorStop(.25,cor+'51');g.addColorStop(1,cor+'00');
   caixa(x-r,y-r,2*r,2*r,g)
 }
 function placa(x,y,h,txt,cor){
   c.fillStyle=cor;c.font='800 '+h+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y)
 }
 function local(x,y,k=1,a=0){c.save();c.translate(x,y);c.scale(k,k);if(a)c.rotate(a)}
 // Janelas, montanhas e reflexos compartilhados por todos os quadros.
 function baia(){
   const telaReal=c,k=leve?.46:.8,r=random(9831);
   c=layer(3000*k,1120*k);c.scale(k,k);c.translate(1500,200);
   caixa(-1500,-200,3000,1120,grad(-140,520,'#080d26','#142553','#604499','#df6b9b','#ffc694'));
   for(let j=0;j<1360;j++)disco(3000*r()-1500,r()*465-200,.15+r()*1.12,claro+(j%4?'79':'b9'));
   for(let j=0;j<180;j++){
     const x=3000*r()-1500,y=155+r()*241,w=12+r()*226;
     nuvem(x,y,w,j%3?'#f992ae24':'#ffdda632')
   }
   aura(45,282,300,'#ffb26d');disco(45,282,82,grad(200,365,'#fffeda','#ffe2af','#ff9c78'));
   for(let i=0;i<7;i++){const w=80-i*3;caixa(45-w,304+i*9,w*2,.8+i*.64,'#ef8099c0')}
   function nuvem(x,y,w,col){caminho([x,y,x+w*.58,y-5-r()*5,x+w,y,x+w*.33,y+2],col)}
   for(let k=0;k<3;k++){
     for(let x=-1580;x<1550;){
       const w=93+r()*330,y=203+r()*163+k*57;
       caminho([x-w*.38,514,x+w*.15,y+85,x+w*.42,y+34,x+w*.46,y+38,x+w*.58,y,x+w*.98,y+101,x+w*1.42,514],['#9f558c','#75417f','#3d3765'][k]);
       caminho([x+w*.58,y,x+w*.72,y+138,x+w*.51,y+62],['#d7839a','#ab6490','#53447b'][k]);x+=w*.73
     }
   }
   caixa(-1500,471,3000,500,grad(471,847,'#695484','#29325c','#0c183a','#09142a'));
   for(let k=0;k<2;k++){
     const solo=475+k*28;
     for(let x=-1500;x<1500;){
       const w=9+40*r(),h=17+r()**2*119+(abs(x)>180?r()*66:0),y=solo-h;
       const cor=[mel,menta,violeta,'#f38bb8'][Math.floor(r()*4)];
       caixa(x,y,w,h,grad(y,solo,k?'#40365c':'#624578',k?'#121f41':'#443860'));
       caixa(x,y,w*.22,h,'#15143366');
       if(r()>.62){caixa(x+w*.28,y-12,w*.55,12,'#342950');caixa(x+w*.42,y-36,1.7,25,ceu);disco(x+w*.42,y-36,1.8,cor)}
       if(r()>.4)caixa(x,y,w,1.7,cor);
       for(let j=4;j<w-2;j+=6)for(let b=7;b<h-2;b+=9)if(r()>.52)caixa(x+j,y+b,2.4,3,cor+(r()>.6?'d2':'5c'));
       for(let j=0;j<23;j++)caixa(x+(r()-.23)*w,solo+r()*r()*150,1+r()*w*.59,1+r()*2,cor+'60');
       x+=w+1+r()*8
     }
   }
   for(let j=0;j<1360;j++){
     const y=r()*319,x=45+Math.pow(r(),2)*(j%2?-1:1)*(63+y*.89);
     caixa(x,504+y,2+r()*22,.7+r()*2.6,j%2?'#ffa67859':'#ffa2b73e')
   }
   const fondo=c.canvas;c=telaReal;return fondo
 }
 const fondo=baia(),r=random(331),luces=Array.from({length:leve?52:108},()=>[r(),r(),r()]);
 function cascata(t){
   for(const l of [-1,1]){
     local(123*l,0);c.scale(l,1);
     caminho([-64,210,33,230,45,372,87,415,104,483,200,524,205,557,-37,551,-72,458],grad(210,560,'#4a386c','#1f2648','#10213c'));
     caminho([-35,264,16,254,19,352,42,426,31,491,-15,462],'#2a3461');
     for(let j=0;j<7;j++)caminho([30+j*11,422+j*12,70+j*11,443+j*12,64+j*11,548],j%2?'#1f3650':'#142846');
     for(let j=0;j<3;j++){
       const h=196-j*32,x=14-17*j;
       caixa(x-4,h,8,255-h,ceu);caixa(x-18,h,36,5,mel);caixa(x-24,h+5,48,8,ceu);
       caixa(x-11,h-29,22,29,grad(h-30,h,'#67d4dd','#22466b'));
       caixa(x-14,h-32,28,5,menta);caminho([x-17,h-32,x,h-54,x+17,h-32],sombra)
     }
     c.restore()
   }
   disco(0,543,211,'#20779b',.102);
   caminho([-155,239,-132,218,132,218,155,239,146,267,-146,267],ceu);
   caixa(-147,235,294,6,menta);caixa(-133,247,266,6,'#5f5796');
   for(let i=-2;i<=2;i++){
     const x=i*40,l=i===0?36:15,y=i===0?225:248;
     caminho([x-l,y,x+l,y,x+l*1.29,416,x+l*1.61,538,x-l*1.75,538,x-l*1.28,404],grad(y,544,'#a7fff6','#27c6e9','#716bde','#a3e6fb'));
     caixa(x-l*.87,y,l*.21,247,'#b5fcff63')
   }
   for(const [a,b,d] of luces){
     const x=(a-.5)*197,h=(b*281+t*(100+d*107))%281;
     caixa(x*(1+h*.0011),252+h,.7+2*d,min(14+39*d,281-h),'#edffff92');
     const y=(b+t*.49)%1;
     disco(x*1.6,540-y*(13+d*53),3+d*18,'#d4ffff34',.74)
   }
   for(let i=0;i<16;i++)disco(148*sin(i*4),526+7*sin(i+t),24+9*cos(i+t),'#b9fbff33',.45);
   aura(0,519,179,'#74eaff');aura(0,241,146,menta);
   for(let i=0;i<22;i++)caixa(124*sin(i*5.88+t*.32)-32,550+5*i,43+21*sin(i+t),1.5,'#77ffe890')
 }
 function farol(t){
   caminho([-182,593,-152,408,-77,398,85,395,166,516,177,591],ceu);
   caminho([-179,593,-151,408,-105,402,-122,456,-82,516,-139,577],'#25294a');
   caminho([158,590,118,531,86,539,64,489,85,396,165,516],'#2f3158');
   caminho([-143,428,-91,414,82,414,129,457],violeta,4);
   for(let j=0;j<7;j++){
     const x=-79+24*j,y=450+j%2*24;
     caixa(x,y,16,13,'#513a5c');caixa(x+2,y+2,12,8,mel)
   }
   for(let i=0;i<16;i++)caixa(120*sin(i*2.27+t*.19)-32,594+3*i,43+21*sin(i+t),1.5,'#a9ecff80');
   for(let j=0;j<4;j++){
     const y=231+j*44,w=29+j*7;
     caminho([-w,y,w,y,w+5,y+45,-w-5,y+45],'#293457');
     caixa(-w-5,y+2,w*2+10,4,menta);caixa(-w+8,y+3,w*.5,39,'#56799d')
   }
   caixa(-30,176,60,56,ceu);caixa(-25,188,50,36,mel);
   caminho([-45,176,0,148,45,176],ceu);caixa(-1,113,2,43,ceu);
   const f=sin(t*.58+.4);
   caminho([0,195,f*451,139,f*459,235,0,212],'#fff2ad3b');aura(0,203,121,mel)
 }
 function roda(t){
   caminho([-224,591,-128,482,79,499,246,590],ceu);
   caminho([-220,590,-128,482,-138,557,-48,519,-80,590],'#272843');
   caminho([-187,554,48,554,178,565],mel,3);
   for(let i=0;i<13;i++)caixa(-137+i*20,566,12,5,i%3?menta:mel);
   for(const l of [-1,1])caminho([l*82,565,0,324],ceu,23);
   local(0,324);
   for(const raio of [143,153]){
     c.beginPath();c.arc(0,0,raio,0,tau);c.lineWidth=6;c.strokeStyle=ceu;c.stroke();
     c.lineWidth=2;c.strokeStyle=raio===143?mel:menta;c.stroke()
   }
   for(let i=0;i<20;i++){
     const a=i*PI/10+t*.067,x=151*cos(a),y=151*sin(a);
     caminho([0,0,x,y],ceu,2);caixa(x-10,y,20,16,ceu);caixa(x-8,y+3,16,9,i%2?menta:mel)
   }
   disco(0,0,32,ceu);placa(0,0,28,'07',mel);c.restore()
 }
 function gondola(x,y,k,rot,cor,principal){
   local(x,y,k,rot);
   caminho([-46,3,4,37,4,78],sombra,11);
   caminho([-45,2,5,35,5,74],'#8393a9',3);
   caixa(-63,-7,101,14,ceu);
   for(let i=-2;i<=1;i++){disco(i*24,0,9,sombra);disco(i*24,0,4,cor)}
   caminho([-103,82,72,82,108,105,119,193,97,227,70,241,-84,238,-112,208,-118,130],ceu);
   caminho([-99,83,-77,69,65,69,103,92,114,116,-114,110],grad(68,113,claro,cor,'#7957a2'));
   caminho([-82,82,69,82,81,94,-94,94],sombra);
   for(let j=-3;j<=3;j++)caixa(j*16-6,85,11,4,'#715d95');
   // Painéis de vidro e divisórias da cabine.
   caminho([-102,112,61,112,69,192,-105,192,-109,146],grad(112,193,'#273665','#537595','#eeab9a'));
   caminho([70,113,101,120,110,188,78,192],grad(112,190,'#2a2754','#5e5a87'));
   caixa(-104,178,170,15,sombra);caixa(-90,167,33,11,ceu);
   for(let j=-3;j<2;j++){
     const a=j*28;
     caixa(a,112,2,12,ceu);caminho([a,122,a-5,131,a+6,131,a,122],mel,1.75)
   }
   if(principal){
     disco(-44,143,10,sombra);disco(-36,144,7,'#ce8564');disco(-44,139,9,sombra);
     caminho([-49,151,-36,152,-31,164,-21,166,-23,179,-56,179],ceu);
     caminho([-50,155,-36,156,-45,168,-50,155],menta,2);
     caminho([-33,160,-23,159,-19,150],sombra,4)
   }
   for(const a of [-74,-19,42,84])caminho([a,112,a+14,112,a-8,190,a-19,190],'#ffe4ff32');
   for(const a of [-68,13,62])caixa(a,111,6,83,ceu);
   caminho([-109,197,71,197,113,188,97,223,70,235,-81,232,-103,217],grad(191,239,cor,'#6754ac','#312762'));
   caminho([-93,216,68,218,104,206],cor,3);caixa(-89,198,139,11,'#2e2055');
   for(const l of [-1,1]){caixa(l<0?-89:28,201,22,4,claro);if(principal)aura(l<0?-78:39,203,20,mel)}
   if(principal){placa(-20,204,8,'L U M E N',claro);placa(91,202,11,'12',ceu)}
   c.restore()
 }
 const metro=5380;
 const fio=p=>-112*p+51*sin(p*PI)+22*(1-cos(p*PI*8));
 function torre(x,y,estacao,tamanho){
   local(x,y,estacao?tamanho:1);
   if(estacao){
     caixa(-209,248,418,57,ceu);caixa(-212,248,424,6,mel);
     caixa(-196,296,392,9,'#77528e');
     for(let l of [-1,1]){caixa(l*169-17,-42,34,886,sombra);caixa(l*169-11,-41,6,310,violeta)}
     caminho([-245,-15,-197,-53,197,-53,245,-15,223,27,-223,27],ceu);
     caixa(-219,15,438,5,violeta);placa(0,-29,23,estacao,claro)
   }else{
     caminho([-23,32,23,32,54,803,-54,803],ceu);
     for(let j=0;j<8;j++){
       const h=52+j*82;caixa(-24,h,48,2,violeta);
       caminho([-19,h+3,21,h+40,-18,h+79],'#655989',5)
     }
     caixa(-6,-53,12,93,ceu);disco(0,-54,5,mel);caixa(-76,-11,152,31,ceu);
     caixa(-57,13,114,5,menta);
     for(let i=-3;i<=3;i++){disco(i*19,0,9,sombra);disco(i*19,0,4,mel)}
   }
   c.restore()
 }
 function cabo(x,y,atual,w,k,cor,d){
   const q=[];
   for(let j=-w;j<w*1.1;j+=46)q.push(x+j,y+d+k*(fio(atual+j/(metro*k))-fio(atual)));
   caminho(q,cor,k*4)
 }
 return (t,v)=>{
   const {p,vel}=trajeto(t),k=min(tela.height/720,tela.width/406),w=tela.width/k,h=tela.height/k;
   const a=min(1.16,w/780),g=max(.66,a),interior=v.cabine;
   const cx=w*.5-sinal*min(265,w*.22),olhar=v.x*min(w*.41,390);
   const altura=fio(p),y=360-125*g-v.y*120;
   const balanço=v.reduz?0:sin(t*1.41)*.018*vel;
   c.setTransform(k,0,0,k,tela.width/2,tela.height*.5);
   caixa(-w/2,-h/2,w,h,ceu);
   c.save();c.translate(-w*.5,min(0,(h-720)*.5)-360);
   local(w*.5-olhar*.53,24-altura*.45-v.y*114);
   c.drawImage(fondo,-1500+(p-.5)*-470,-200,3000,1120);
   for(let i=0;i<19;i++){
     const x=(i*489+t*(i%2?15:-22)+1800)%2240-1120,b=518+i%5*23;
     caminho([x-23,b,x+29,b,x+15,b+8,x-15,b+8],ceu);
     caixa(x-9,b-6,19,6,'#5c516e');caixa(x-7,b-4,11,3,mel);
     caixa(x-10,b+15,22,2,mel+'85')
   }
   const lado=sinal*min(w*.16,150);
   for(const [u,fn] of [[0,farol],[.5,cascata],[1,roda]]){
     const x=(u-p)*3160+lado;
     if(abs(x)>w*.5+455)continue;
     const escala=min(1.06,max(.76,w/805));
     local(x,553*(1-escala),escala);fn(t);c.restore()
   }
   c.restore();
   const px=(interior?w*.5:cx)-olhar;
   // Circuito de retorno em plano mais distante.
   cabo(px,y,p,w+400,.59,'#32274e',20);
   for(let j=-1;j<=6;j++){
     const u=j*.4+.12-p,x=px+(u-p)*metro*.59;
     if(x< -100||x>w+100)continue;
     gondola(x,y+20+.59*(fio(u)-altura),.49,-balanço,j%2?mel:menta,false)
   }
   if(!interior){cabo(px,y,p,w+430,1,ceu,0);cabo(px,y,p,w+430,1,ceu,-13)}
   for(const [u,nome] of [[0,'MIRANTE ZERO'],[trajeto(8.5).p,null],[trajeto(25.5).p,null],[1,'ESTAÇÃO ÂMBAR']]){
     const x=px+(u-p)*metro;
     if(x< -270||x>w+270)continue;
     torre(x,y+fio(u)-altura,nome,g)
   }
   if(!interior){
     gondola(px,y,g,balanço,violeta,true)
   }
   c.restore();
   if(interior){
     c.rotate(balanço*.36);
     const b=min(w*.08,50);
     for(const l of [-1,1]){
       caixa(l*w*.48-b*.5,-h*.52,b,h*1.04,sombra);
       caixa(l*(w*.48-b*.55),-h*.52,4,h*1.04,violeta);
       caminho([l*w*.23,-h*.38,l*w*.33,-h*.38,l*w*.03,h*.33,l*w*.01,h*.33],'#efdcff0e');
       const x=l*w*.29,m=-h*.36;
       caminho([x,m-22,x,m+41,x-17,m+69,x+17,m+69,x,m+41],ceu,6);
       caminho([x-14,m+69,x+14,m+69],mel,6)
     }
     for(const l of [-1,1]){
       caixa(-w*.56,l<0?-h*.56:h*.36,w*1.12,h*.2,grad(l*h*.35,l*h*.52,'#29203f','#090c1c'));
       caixa(-w*.52,l*h*.36,w*1.04,4,l<0?violeta:menta)
     }
   }
 }
}

if(volta){
 $('sair').href='./bairro.html';
 $('sair').title='Sair na Estação Âmbar';$('sair').setAttribute('aria-label',$('sair').title);
 $('pular').href='./mirante.html'
}
$('destino').textContent=destino;$('trecho').textContent=origem;
const pref=matchMedia('(prefers-reduced-motion: reduce)'),chave='sz.pages.rail.reduzir';
let salvo=null;
try{salvo=sessionStorage.getItem(chave)}catch{}
const vista={x:0,y:0,cabine:false,reduz:salvo===null?pref.matches:salvo==='1'};
const desenhar=paisagem(),teclas=new Set(),postal=$('postal');
let tempo=0,pausa=false,redesenhar=true,ajustar=true,ultimo,quadro,ultimaVista=-1,atualizado=-1;
let arrasto=null,mouse=null,livre=false,alerta;
function dizer(txt){
 clearTimeout(alerta);$('aviso').textContent=txt;
 alerta=setTimeout(()=>$('aviso').textContent='',2200)
}
function painel(){
 const fim=tempo>=duracao,parado=pausa||postal.open||document.hidden||fim;
 const {p,vel}=trajeto(tempo);
 const trecho=p<.08?'Mirante Zero':p<.34?'Farol da Baía':p<.66?'Cascata de Néon':p<.92?'Arcos da Roda':'Estação Âmbar';
 $('trecho').textContent=pausa?'Viagem pausada':trecho;
 $('tempo').textContent=Math.ceil(duracao-tempo)+' s';
 $('progresso').value=tempo;
 window.RailAudio?.update({scene:'expresso',modo:'teleferico',progress:tempo/duracao,speed:parado?0:vel,
   paused:parado,volta,cabine:vista.cabine,agua:max(0,1-abs(.5-p)/.167)});
 atualizado=tempo
}
function botoes(){
 const fim=tempo>=duracao,btn=$('pausa'),txt=fim?'Rever':pausa?'Continuar':'Pausar';
 btn.setAttribute('aria-label',txt);btn.title=txt+' (P)';btn.querySelector('span').textContent=txt;
 btn.querySelector('path').setAttribute('d',fim?'M4 5v6h6M4 11a8 8 0 1 1 2 7':pausa?'M6 4l13 8-13 8Z':'M8 5v14m8-14v14');
 $('pular').textContent=fim?'Desembarcar':'Pular viagem';
 $('pular').classList.toggle('chegou',fim);
 $('reduzir').setAttribute('aria-pressed',String(vista.reduz));
 $('camera').setAttribute('aria-pressed',String(vista.cabine));
 $('camera').setAttribute('aria-label',vista.cabine?'Ver por fora':'Ver pela cabine');
 $('camera').querySelector('span').textContent=vista.cabine?'Exterior':'Cabine';
 painel();redesenhar=true
}
function centro(){vista.x=vista.y=0;redesenhar=true}
$('pausa').onclick=()=>{
 if(tempo>=duracao){tempo=0;pausa=false;centro()}
 else pausa=!pausa;
 ultimo=undefined;botoes()
};
$('camera').onclick=()=>{vista.cabine=!vista.cabine;centro();botoes()};
function reduzir(valor){
 vista.reduz=valor;botoes();
 dizer(valor?'Menos movimento · vistas fixas':'Vista contínua')
}
$('reduzir').onclick=()=>{
 reduzir(!vista.reduz);salvo=vista.reduz?'1':'0';
 try{sessionStorage.setItem(chave,salvo)}catch{}
};
pref.addEventListener?.('change',e=>{if(salvo===null)reduzir(e.matches)});
function olhar(dx,dy){
 // Setas e mouse seguem o olhar: à direita, a paisagem desloca-se à esquerda.
 vista.x=limit(vista.x+dx,-1,1);vista.y=limit(vista.y+dy,-1,1);
 $('ajuda').hidden=true;redesenhar=true
}
function mover(a,b){olhar((a.clientX-b.clientX)*2/innerWidth,(a.clientY-b.clientY)*2/innerHeight)}
function liberar(){teclas.clear();livre=false;mouse=arrasto=null}
tela.onpointerdown=e=>{
 if(arrasto||e.button!==0)return;
 liberar();tela.focus({preventScroll:true});tela.setPointerCapture(e.pointerId);arrasto=e
};
tela.onpointermove=e=>{
 if(livre&&e.pointerType==='mouse'){if(mouse)mover(e,mouse);mouse=e}
 if(e.pointerId===arrasto?.pointerId){mover(e,arrasto);arrasto=e}
};
tela.onpointercancel=tela.onpointerup=tela.onlostpointercapture=e=>{if(e.pointerId===arrasto?.pointerId)arrasto=null};
tela.onpointerleave=()=>{mouse=null};tela.oncontextmenu=e=>e.preventDefault();
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||postal.open)return;
 if(/^(Arrow(Left|Right|Down|Up)|Key[WASD])$/.test(e.code)){
   e.preventDefault();teclas.add(e.code);return
 }
 if(e.repeat)return;
 if(e.code==='KeyP'||e.code==='Space'&&[document.body,tela].includes(e.target)){e.preventDefault();$('pausa').click()}
 if(e.code==='KeyV')$('camera').click();
 if(e.code==='KeyR')centro();
 if(e.code==='KeyM'){livre=!livre;mouse=arrasto=null;dizer(livre?'Mouse livre · Esc solta':'Mouse solto')}
 if(e.code==='Escape'||e.code==='Tab')liberar()
});
document.addEventListener('keyup',e=>teclas.delete(e.code));
addEventListener('blur',liberar);
$('foto').onclick=()=>{
 if(postal.open||!tela.width||ultimaVista<0)return;
 liberar();
 // A captura usa só os pixels do jogo. O arquivo só sai na ação de salvar.
 const a=layer(tela.width,tela.height),f=max(10,min(a.canvas.width/26,a.canvas.height/22));
 a.drawImage(tela,0,0);
 a.fillStyle='#080e27cd';a.fillRect(0,a.canvas.height-f*2.3,a.canvas.width,f*2.3);
 a.font='bold '+f+'px system-ui';a.fillStyle='#ecdfff';
 a.fillText('LUMEN   /   '+(volta?'Mirante Zero':'Estação Âmbar'),f*.85,a.canvas.height-f*.85);
 $('baixar').href=$('previa').src=a.canvas.toDataURL('image/png');
 postal.showModal();painel()
};
$('fechar').onclick=()=>postal.close();
postal.onclose=()=>{ultimo=undefined;$('baixar').removeAttribute('href');$('previa').removeAttribute('src');painel()};
const segure=(a,b)=>Number(teclas.has(a)||teclas.has(b));
function frame(ms){
 if(document.hidden)return;
 quadro=requestAnimationFrame(frame);
 if(postal.open)return;
 if(ultimo!==undefined&&ms-ultimo<(leve?32:16)&&!redesenhar&&!ajustar)return;
 const dt=ultimo===undefined?0:max(0,(ms-ultimo)/1000);
 ultimo=ms;
 if(!pausa&&tempo<duracao){
   tempo=min(duracao,tempo+dt);
   if(tempo>=duracao){botoes();dizer('Chegamos · '+destino)}
 }
 if(tempo>6)$('ajuda').hidden=true;
 if(teclas.size)olhar(
   (segure('ArrowRight','KeyD')-segure('ArrowLeft','KeyA'))*min(dt,.08),
   (segure('ArrowDown','KeyS')-segure('ArrowUp','KeyW'))*min(dt,.08)
 );
 if(abs(tempo-atualizado)>.08)painel();
 const pose=vista.reduz?min(duracao,Math.floor(tempo/8.5)*8.5):tempo;
 if(!ajustar&&!redesenhar&&ultimaVista===pose)return;
 if(ajustar)[tela.width,tela.height]=res.tamanho(innerWidth,innerHeight,devicePixelRatio||1,leve);
 redesenhar=false;ultimaVista=pose;
 const antes=performance.now();desenhar(pose,vista);
 ajustar=res.medir(performance.now()-antes,ms,!vista.reduz&&!pausa&&tempo<duracao)
}
function descansar(){
 cancelAnimationFrame(quadro);liberar();ultimo=undefined;
 window.RailAudio?.update({scene:'expresso',modo:'teleferico',progress:tempo/duracao,speed:0,paused:true,cabine:vista.cabine,volta,agua:0})
}
function iniciar(){
 cancelAnimationFrame(quadro);ultimo=undefined;ajustar=true;
 if(!document.hidden){botoes();quadro=requestAnimationFrame(frame)}
}
addEventListener('resize',()=>{ajustar=true;mouse=null});
document.addEventListener('visibilitychange',()=>document.hidden?descansar():iniciar());
addEventListener('pagehide',descansar);addEventListener('pageshow',iniciar);
iniciar();
