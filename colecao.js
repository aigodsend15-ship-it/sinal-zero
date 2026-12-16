// Achados da Linha 07. O acervo é um registro de visita, não um inventário
// comercial. Cada peça permanece na rua; em casa é possível rever seu verso.
import {desenhaAchados,desenhaPeca,projetarAchado} from './reliquias.js';
import {PRACA} from './percurso.js';

const CHAVE='lumen.achados.v1';
export const ACHADOS=[
 {id:0,x:-8.65,z:6,estacao:0,cor:'#86ffe6',local:'Lumen · CICLO',
  nome:'Cartão de cerâmica',verso:'NINA · LUMEN',dica:'Na vitrine da bicicletaria, uma luz azul pulsa sobre o último passe da manhã.',
  descricao:'Ouro preenche uma trinca na porcelana. Alguém consertou o passe em vez de trocá-lo. Vire o cartão para ler o nome.'},
 {id:1,x:-11,z:-118,estacao:1,cor:'#ffce83',local:'Mercado · PAPEL',
  nome:'Rádio de bolso',verso:'RX · 07',dica:'Na calçada da papelaria, procure o brilho âmbar entre a banca e os trilhos.',
  descricao:'A grade de latão vibra. Em 107,7 FM, uma voz pede: “Nina, a ponte apagou. Você ainda tem aquele rotor?”'},
 {id:2,x:-28.55,z:-153.4,estacao:1,cor:'#ffa489',local:'Mirante · Oficina das Nuvens',
  nome:'Núcleo de maré',verso:'cinco ranhuras de ventilação',dica:'Atravesse a passarela. Vire à esquerda na praça e procure o clarão de cobre junto à oficina.',
  descricao:'Doze bobinas de cobre, uma lente azul. A corrente do canal gira o rotor que mantém os sinais acesos.'}
];
const distancia=(p,a)=>Math.hypot(a.x-p.x,a.z-p.z);
const perto=(p,a)=>p.estacao===a.estacao&&distancia(p,a)<=2.4;
function visivel(p,a){
 if(a.estacao!==p.estacao||a.id===2&&p.z>PRACA)return false;
 const d=distancia(p,a);
 return d>=.7&&d<=22;
}

export function criarColecao(p,$,nav,desafio,suspender,avisar){
 const abrir=$('achados'),painel=$('acervo'),obter=$('obter'),girar=$('girar'),arte=$('peca');
 let local=true,ficha=null,giro=0,dedo=null,arrastou=false,efeito,estado='';
 function ler(){
   try{
     const v=localStorage.getItem(CHAVE);
     return /^[0-7]$/.test(v)?Number(v):0;
   }catch{local=false;return 0}
 }
 p.acervo=ler();
 const tem=a=>!!(p.acervo&(1<<a.id));
 const total=()=>Number(tem(ACHADOS[0]))+Number(tem(ACHADOS[1]))+Number(tem(ACHADOS[2]));
 const livre=()=>p.modo==='rua'&&!desafio.ativo?.();
 const alvo=()=>ACHADOS.find(a=>!tem(a)&&perto(p,a));
 const emCena=[];
 p.desenharAchados=(r,_,t)=>{
   if(!livre())return;
   emCena.length=0;
   for(const a of ACHADOS)if(visivel(p,a))emCena.push(a);
   if(emCena.length)desenhaAchados(r,p,emCena,t)
 };
 function rua(){
   const ativa=livre(),proxima=ativa&&alvo();
   const id=ativa?p.estacao+':'+p.acervo+':'+(proxima?.id??'-'):'';
   if(estado===id)return;
   estado=id;abrir.hidden=!ativa;
   if(!ativa)return;
   const n=total();
   abrir.classList.toggle('compacto',!!p.estacao);
   abrir.classList.toggle('descoberta',!!proxima);
   $('abrirNome').textContent=proxima?'Examinar':'Achados';
   $('contagem').textContent=n+'/3';
   abrir.title=proxima?'Examinar peça em '+proxima.local+' (C)':'Achados da Linha 07 · '+n+' de 3 (C)';
   abrir.setAttribute('aria-label',abrir.title);
 }
 function pintar(){
   const c=arte.getContext('2d');
   if(!c)return;
   c.clearRect(0,0,384,384);
   desenhaPeca(c,ficha.id,192,192,368,giro);
   const lado=Math.cos(giro)<0?'Verso: '+ficha.verso:'Frente: '+ficha.nome;
   if($('face').textContent!==lado)$('face').textContent=lado
 }
 function mostrar(a,nova=false){
   ficha=a;dedo=null;arrastou=false;efeito?.cancel();
   const vista=tem(a),mesma=a.estacao===p.estacao;
   painel.style.setProperty('--tinta',a.cor);
   for(const b of ACHADOS){
     const botao=$('item'+b.id);
     botao.setAttribute('aria-pressed',String(a===b));
     $('marca'+b.id).textContent=tem(b)?'✓':'0'+(b.id+1)
   }
   $('saldo').textContent=total()+'/3 · '+(local?'Neste navegador':'Só nesta visita');
   $('origem').textContent=(nova?'Nova peça · ':'')+a.local;
   $('objeto').textContent=vista?a.nome:'Sinal 0'+(a.id+1);
   $('memoria').textContent=vista?a.descricao:(mesma?'':'Pegue o bonde até '+(a.estacao?'o Mercado. ':'Lumen. '))+a.dica;
   $('sintonia').hidden=p.acervo!==7;
   $('lacre').toggleAttribute('hidden',vista);girar.hidden=!vista;
   obter.hidden=vista||!mesma;
   obter.textContent=perto(p,a)?'Examinar':a.id===2?'Ir até a oficina':'Ir até a vitrine';
   if(vista){
     if(arte.width!==384)arte.width=arte.height=384;
     giro=-.38;pintar();
     girar.setAttribute('aria-label',a.nome+'. Toque para virar ou use as setas para girar.');
     if(nova&&!p.reduzido)efeito=arte.animate?.(
       [{opacity:0,transform:'scale(.68) translateY(10px)'},{opacity:1,transform:'none'}],
       {duration:490,easing:'cubic-bezier(.15,.84,.26,1)'})
   }
 }
 function encontrar(a){
   const nova=!tem(a)&&perto(p,a);
   if(nova){
     p.acervo|=ler()|(1<<a.id);
     try{localStorage.setItem(CHAVE,String(p.acervo))}catch{local=false}
   }
   mostrar(a,nova);
   if(painel.hidden)suspender(true,'achados');
   else $('guardar').focus({preventScroll:true});
   painel.firstElementChild.scrollTop=0
 }
 function abrirPainel(){
   if(!livre())return;
   p.acervo|=ler();
   const aqui=a=>a.estacao===p.estacao;
   const candidatas=ACHADOS.filter(aqui).sort((a,b)=>distancia(p,a)-distancia(p,b));
   encontrar(candidatas.find(a=>!tem(a))||candidatas[0])
 }
 function ir(a){
   // Ajusta a câmera uma vez. O percurso usa os eixos, bordas, cancelamentos
   // e desvios do passeio normal; parar antes do painel evita atravessá-lo.
   if(!livre()||a.estacao!==p.estacao)return;
   if(perto(p,a)){encontrar(a);return}
   if(!painel.hidden)suspender(false);
   desafio.soltar();
   const k=1.75/distancia(p,a);
   if(!nav.ir(a.x+(p.x-a.x)*k,a.z+(p.z-a.z)*k)){avisar('Aproxime-se pela calçada.');return}
   p.yaw=Math.atan2(a.x-p.x,p.z-a.z);p.pitch=-.12
 }
 function tocar(r,x,y,kx,ky){
   if(!livre())return false;
   for(const a of ACHADOS){
     if(!visivel(p,a))continue;
     const q=projetarAchado(r,a);if(!q)continue;
     const u=(x-q[0])/Math.max(22*kx,q[2]*.53),v=(y-q[1])/Math.max(22*ky,q[2]*.53);
     if(u*u+v*v<=1){ir(a);return true}
   }
   return false
 }
 abrir.onclick=abrirPainel;
 $('guardar').onclick=()=>suspender(false);
 obter.onclick=()=>ir(ficha);
 for(const a of ACHADOS)$('item'+a.id).onclick=()=>mostrar(a);
 // Nenhum relógio no visor: um toque vira a peça. Só há desenho ao girar.
 girar.onpointerdown=e=>{
   if(dedo||e.button!==0)return;
   arrastou=false;dedo={id:e.pointerId,x:e.clientX,inicio:giro};
   girar.setPointerCapture(e.pointerId)
 };
 girar.onpointermove=e=>{
   if(dedo?.id!==e.pointerId)return;
   const dx=e.clientX-dedo.x;
   if(!arrastou&&Math.abs(dx)<4)return;
   arrastou=true;giro=dedo.inicio+dx*.022;pintar()
 };
 girar.onpointercancel=girar.onlostpointercapture=girar.onpointerup=e=>{
   if(dedo?.id===e.pointerId)dedo=null
 };
 girar.onclick=e=>{if(!arrastou||!e.detail){giro+=Math.PI;pintar()}arrastou=false};
 girar.onkeydown=e=>{
   if(e.code!=='ArrowRight'&&e.code!=='ArrowLeft')return;
   e.preventDefault();giro+=e.code==='ArrowRight'?.26:-.26;pintar()
 };
 return {rua,tocar,abrir:abrirPainel}
}
