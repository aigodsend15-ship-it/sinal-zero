import { paisagem, percurso } from './expresso-vista.js?v=80ea9de2e00274';
import { criarResolucao } from './adaptive-resolution.js?v=80ea9de2e00274';

const $ = id => document.getElementById(id);
const canvas = $('janela');
const volta = new URLSearchParams(location.search).get('volta') === '1';
const origem = volta ? 'Estação Âmbar' : 'Mirante Zero';
const destino = volta ? 'Mirante Zero' : 'Estação Âmbar';
if (volta) {
  $('pular').href = './mirante.html';
  $('sair').href = './bairro.html';
  $('sair').ariaLabel = $('sair').title = 'Sair na Estação Âmbar';
}
$('destino').textContent = destino;
$('trecho').textContent = origem;
const pref = matchMedia('(prefers-reduced-motion: reduce)');
let salvo;
try { salvo = sessionStorage.getItem('sz.pages.rail.reduzir'); } catch {}
const vista = { yaw:0, pitch:0, cabine:false, reduz:salvo!=null ? salvo==='1' : pref.matches, volta };
const ajuste = criarResolucao();
const leve = navigator.deviceMemory <= 3;
const render = paisagem(canvas);
const teclas = new Set();
const duracao = 24;
let arrasto, livre = false, mouse, inicio, ultimo, quadro, tempo=0, parado=false;
let redesenhar=true, redimensionar=true, aviso, ultimaPose=-1, ultimoHUD=-1;

function dica(texto) {
  clearTimeout(aviso);
  $('aviso').textContent = texto;
  aviso = setTimeout(() => { $('aviso').textContent = ''; }, 2200);
}
function reduzir(sim) {
  vista.reduz = sim;
  $('reduzir').setAttribute('aria-pressed',String(sim));
  dica(sim ? 'Menos movimento · vistas fixas' : 'Movimento contínuo');
  redesenhar = true;
}
$('reduzir').setAttribute('aria-pressed',String(vista.reduz));
$('reduzir').onclick=()=>{
  reduzir(!vista.reduz); salvo = vista.reduz ? '1' : '0';
  try { sessionStorage.setItem('sz.pages.rail.reduzir', salvo); } catch {}
};
pref.addEventListener?.('change',e=>{ if (salvo == null) reduzir(e.matches); });

function olhar(dx,dy){
  vista.yaw = Math.atan2(Math.sin(vista.yaw+dx), Math.cos(vista.yaw+dx));
  vista.pitch = Math.max(-.63,Math.min(.63,vista.pitch-dy));
  if(vista.cabine) vista.yaw = Math.max(-1.31,Math.min(1.31,vista.yaw));
  $('voltar').hidden = !vista.yaw && !vista.pitch;
  $('ajuda').hidden = true; redesenhar=true;
}
function centralizar(){vista.yaw=vista.pitch=0;olhar(0,0);}
$('voltar').onclick=centralizar;
$('camera').onclick=()=>{
  vista.cabine=!vista.cabine;
  $('camera').setAttribute('aria-pressed',String(vista.cabine));
  $('camera').setAttribute('aria-label',vista.cabine?'Ver por fora':'Ver pela cabine');
  $('camera').querySelector('span').textContent=vista.cabine?'Exterior':'Cabine';
  centralizar();
};
function estatuto(){
  const fim=tempo>=duracao;
  const texto = fim?'Rever':parado?'Continuar':'Pausar';
  const botao=$('pausa');
  botao.querySelector('span').textContent=texto;
  botao.title=texto+' (P)';
  botao.setAttribute('aria-label',texto);
  botao.querySelector('path').setAttribute('d',fim?'M4 5v6h6M4 11a8 8 0 1 1 2 7':parado?'M6 4l13 8-13 8Z':'M8 5v14m8-14v14');
  $('pular').textContent=fim?'Desembarcar':'Pular viagem';
  $('pular').classList.toggle('chegou',fim);
}
$('pausa').onclick=()=>{
  if(tempo>=duracao) { tempo=0; parado=false; centralizar(); }
  else parado=!parado;
  inicio=undefined; ultimoHUD=-1;
  estatuto(); redesenhar=true;
  if(parado) dica('Viagem pausada'); else dica('');
};
function liberar(){ livre=false; mouse=arrasto=null; teclas.clear(); }
function mover(x,y){
  const k=1.9/Math.max(300,innerWidth*.6,Math.min(innerWidth,innerHeight));
  olhar(x*k,y*k*.8);
}
canvas.onpointerdown=e=>{
  if(e.button!==0||arrasto)return;
  livre=false; mouse=null;
  canvas.focus({preventScroll:true});
  canvas.setPointerCapture(e.pointerId);
  arrasto=e;
};
canvas.onpointermove=e=>{
  if(livre&&e.pointerType==='mouse'){
    if(mouse)mover(e.clientX-mouse.clientX,e.clientY-mouse.clientY);
    mouse=e;
  }
  if(arrasto?.pointerId!==e.pointerId)return;
  mover(e.clientX-arrasto.clientX,e.clientY-arrasto.clientY);
  arrasto=e;
};
canvas.onpointerleave=()=>{mouse=null};
canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{
  if(arrasto?.pointerId===e.pointerId)arrasto=null;
};
canvas.oncontextmenu=e=>e.preventDefault();
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(/^(Arrow(Left|Right|Up|Down)|Key[WASD])$/.test(e.code)){
    e.preventDefault();teclas.add(e.code);return;
  }
  if(e.repeat)return;
  if(e.code==='KeyP'||(e.code==='Space'&&[document.body,canvas].includes(e.target))) {
    e.preventDefault(); $('pausa').click();
  }
  if(e.code==='KeyR')centralizar();
  if(e.code==='KeyV')$('camera').click();
  if(e.code==='KeyM'){livre=!livre;mouse=arrasto=null;dica(livre?'Mouse livre · Esc para soltar':'Mouse solto');}
  if(e.code==='Escape'||e.code==='Tab')liberar();
});
document.addEventListener('keyup',e=>teclas.delete(e.code));
addEventListener('blur',liberar);
const pressionou=(a,b)=>Number(teclas.has(a)||teclas.has(b));

function hud(){
  const {metros,velocidade}=percurso(tempo);
  const z=volta?450-metros:metros;
  const chegada=tempo>=duracao;
  const local=metros<42?origem:metros>408?destino:z<151?'Torres de Lumen':z<286?'Baía de Vértice':'Arcos de Âmbar';
  $('trecho').textContent=parado?'Viagem pausada':chegada?'Chegamos':local;
  $('tempo').textContent=Math.ceil(duracao-tempo)+' s';
  $('velocidade').textContent=Math.round(parado?0:velocidade*3.6)+' km/h';
  $('progresso').value=metros;
  window.RailAudio?.update({scene:'expresso',progress:tempo/duracao,speed:velocidade/22.5,paused:parado||document.hidden,cabine:vista.cabine,volta,metros});
}
function passo(ms) {
  if(document.hidden)return;
  quadro=requestAnimationFrame(passo);
  if(ultimo!=null && ms-ultimo<(leve?30:15)&&!redesenhar&&!redimensionar)return;
  const dt=ultimo==null?0:Math.min(.08,(ms-ultimo)/1000); ultimo=ms;
  if (inicio==null) inicio=ms-tempo*1000;
  if(!parado&&tempo<duracao){
    tempo=Math.min(duracao,(ms-inicio)/1000);
    if(tempo>=duracao){estatuto();dica('Chegamos · '+destino);ultimoHUD=-1;}
  }
  if(tempo>6)$('ajuda').hidden=true;
  if(ultimoHUD<0||Math.abs(tempo-ultimoHUD)>.08){hud();ultimoHUD=tempo;}
  if(teclas.size) olhar(
    (pressionou('ArrowRight','KeyD')-pressionou('ArrowLeft','KeyA'))*dt*1.35,
    (pressionou('ArrowDown','KeyS')-pressionou('ArrowUp','KeyW'))*dt*.85
  );
  const pose=vista.reduz ? Math.floor(tempo/8)*8 : tempo;
  if(pose===ultimaPose&&!redesenhar&&!redimensionar)return;
  ultimaPose=pose; redesenhar=false;
  if(redimensionar){
    [canvas.width,canvas.height]=ajuste.tamanho(innerWidth,innerHeight,devicePixelRatio||1,leve);
    redimensionar=false;
  }
  const t=performance.now();
  render(pose,vista);
  redimensionar=ajuste.medir(performance.now()-t,ms,!vista.reduz&&!parado&&tempo<duracao);
}
function descansar(){
  cancelar(); liberar();
  window.RailAudio?.update({scene:'expresso',progress:tempo/duracao,speed:0,paused:true,cabine:vista.cabine,volta});
}
function cancelar(){ cancelAnimationFrame(quadro); inicio=ultimo=undefined; ultimoHUD=-1; }
function iniciar(){
  cancelar(); redimensionar=true;
  if(!document.hidden)quadro=requestAnimationFrame(passo);
}
document.addEventListener('visibilitychange',()=>document.hidden?descansar():iniciar());
addEventListener('pagehide',descansar);
addEventListener('pageshow',iniciar);
addEventListener('resize',()=>{redimensionar=true; mouse=null;});
iniciar();
