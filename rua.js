import {criarNavegacao} from './navegacao.js';
import {diario} from './lanternas.js';
import {criarResolucao} from './adaptive-resolution.js';
import {tocarEstufa} from './estufa.js';
import {criarPercurso,clamp,nomes} from './percurso.js';
import {criarDesafio} from './desafio.js';
import {criarColecao} from './colecao.js';
import {criarOficios} from './oficios.js';
import {criarCidade} from './cidade.js';
import {desenharBonde} from './bonde2d.js';
const $=id=>document.getElementById(id),elm=$('mundo'),area=$('andar');
const som=window.RuaSound??{},reduzir=matchMedia('(prefers-reduced-motion: reduce)');
// Preferências opcionais do dispositivo; jogar não depende de armazenamento.
const chave='lumen.camera.v1';
let pref={};
try{
 const v=JSON.parse(localStorage.getItem(chave));
 if(v&&typeof v==='object'&&!Array.isArray(v))pref=v;
}catch{}
const escolha=(k,padrao=false)=>typeof pref[k]==='boolean'?pref[k]:padrao;
function guardar(k,v){
 pref[k]=v;
 try{localStorage.setItem(chave,JSON.stringify(pref))}catch{}
}
const rota=criarPercurso(som,escolha('movimento',reduzir.matches)),{p}=rota;
const nav=criarNavegacao(p);
const jogo=criarCidade(elm,desenharBonde);
const livro=diario(p,$);
const desafio=criarDesafio(p,$,nav,som,avisar);
const colecao=criarColecao(p,$,nav,desafio,suspender,avisar);
const oficios=criarOficios(p,nav,desafio,som,avisar);
const baixo=!!(navigator.deviceMemory&&navigator.deviceMemory<=3);
const resolucao=criarResolucao();
let parado=false,leve=escolha('leve',baixo),recalcular=true,dprAnterior=0,ligado=false,sons=0,quadro=0,ant=0,
 proximoSom=0,olhando=null,dedo=null,sx=0,sz=0,
 precisa=true,cache='',aviso=0;
let sens=Number.isFinite(pref.sensibilidade)?clamp(pref.sensibilidade,50,150):100;
function avisar(msg){
 clearTimeout(aviso);$('aviso').textContent=msg;
 if(msg)aviso=setTimeout(()=>$('aviso').textContent='',2200);
}
const teclas=new Set();
function tamanho(){
 dprAnterior=devicePixelRatio||1;
 const [w,h]=resolucao.tamanho(innerWidth,innerHeight,dprAnterior,leve);
 if(elm.width!==w)elm.width=w;
 if(elm.height!==h)elm.height=h;
 recalcular=false;precisa=true;
}
function limpar(){
 nav.cancelar();precisa=true;teclas.clear();olhando=null;dedo=null;sx=0;sz=0;$('polegar').style.transform='none';
}
function suspender(valor,ler=false){
 if(valor===parado)return;
 if(valor)soltarMouse();
 parado=valor;som.pause?.(parado||document.hidden);limpar();
 const mapa=ler==='rota',acervo=ler==='achados';
 $('acervo').hidden=!valor||!acervo;
 desafio.pausar(parado||document.hidden);
 $('roteiro').hidden=!valor||!mapa;
 if(valor&&mapa)desafio.painel();
 $('caderno').hidden=!valor||ler!==true;$('suspenso').hidden=!valor||!!ler;$('interface').inert=valor;elm.inert=valor;
 if(valor){cancelAnimationFrame(quadro);$(acervo?'guardar':mapa?'retomar':ler?'fechar':'continuar').focus({preventScroll:true})}
 else{elm.focus({preventScroll:true});controles();acordar()}
}
function controles(){
 livro.anotar();desafio.painelRua();colecao.rua();
 const principal=$('principal'),sec=$('secundaria'),titulo=$('lugar');
 const tr=p.modo==='viagem';
 const rede=desafio.naRota();
 const a=rede?desafio.comando():p.acao;
 const b=rede?desafio.voltar():p.modo==='cabine'?(p.chegou?(p.estacao?'Ir a Lumen':'Ir ao Mercado'):'Descer'):oficios.comando();
 const canto=p.modo==='estufa'?'Sair da estufa':desafio.estufa()?'Entrar na estufa':p.modo==='rua'&&!p.estacao?'Mapa da linha':'';
 const local=p.modo==='estufa'?'Estufa Celeste':desafio.emRua()?desafio.lugar():tr?(p.estacao?'Para Lumen':'Para o Mercado'):p.modo==='cabine'&&!p.chegou?'Linha 07':p.estacao?nomes[1]:'Rua Lumen';
 const id=[a,b,local,canto].join('/');
 if(id!==cache){
    $('chamado').hidden=!canto;$('canto').textContent=canto;
    cache=id;$('comando').textContent=a;principal.hidden=!a;
    sec.textContent=b;sec.title=b?b+' (Q)':'';sec.hidden=!b;titulo.textContent=local;
    document.documentElement.style.setProperty('--guia',p.modo==='estufa'?'#ffb9d0':p.estacao?'#ffce83':'#96ffe5');
 }
 $('dica').style.opacity=(p.estacao||p.olha||p.andou||nav.ativa()||p.entrada||p.modo!=='rua')?'0':'1';
}
function canto(){
 if(parado||$('chamado').hidden)return;
 nav.cancelar();
 if(p.modo==='estufa'||desafio.estufa()){
   rota.estufa();limpar();controles();precisa=true;return;
 }
 if(p.modo==='rua'&&!p.estacao)abrirRota();
}
function abrirRota(){suspender(true,'rota')}
function acao(b=false){
 if(parado)return;
 if(b&&oficios.agir()){controles();precisa=true;return}
 if(desafio.naRota())desafio.agir(b,abrirRota);
 else{nav.cancelar();rota.agir(b)}
 controles();precisa=true;
}
function eixo(e){
 if(e.pointerId!==dedo)return;
 const rect=area.getBoundingClientRect();
 const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
 const a=rect.width*.32,q=Math.max(a,Math.hypot(x,y));
 sx=x/q;sz=-y/q;
 $('polegar').style.transform='translate('+(a*sx)+'px,'+(-a*sz)+'px)';
}
area.onpointerdown=e=>{
 if(parado||dedo!==null||e.button!==0||capturado())return;
 nav.cancelar();precisa=true;e.preventDefault();dedo=e.pointerId;area.setPointerCapture(dedo);eixo(e);
};
area.onpointermove=eixo;
area.onpointercancel=area.onpointerup=area.onlostpointercapture=e=>{
 if(e.pointerId!==dedo)return;dedo=null;sx=sz=0;$('polegar').style.transform='none';
};
// Câmera relativa só por ação explícita. Não guardamos a captura entre visitas.
// pointerlockchange confirma a captura também em navegadores sem Promise.
const mouse=$('mouse'),fino=matchMedia('(any-pointer: fine)');
let modoMouse='',pedido=0,anterior=null,virou=false;
const capturado=()=>document.pointerLockElement===elm;
const ajudaLivre='Mova o mouse para olhar. Clique para interagir. Esc para sair.';
const ajudaJanela='Mova o mouse sobre a cena para olhar. Esc para sair.';
function indicarMouse(modo){
 modoMouse=modo;anterior=null;
 const ativo=modo==='livre'||modo==='janela';
 mouse.setAttribute('aria-pressed',String(ativo));
 $('mira').hidden=modo!=='livre';
 elm.style.cursor=modo==='janela'?'crosshair':'';
 if(!ativo&&[ajudaLivre,ajudaJanela].includes($('aviso').textContent))avisar('');
 $('modoMouse').textContent=ativo?'Soltar mouse':modo?'Ativando…':'Mouse livre';
 $('teclaMouse').textContent=modo?'Esc':'M';
 mouse.title=ativo?'Soltar o mouse (Esc)':'Olhar sem arrastar (M). Esc libera o cursor.';
}
function soltarMouse(){
 if(modoMouse){indicarMouse('');pedido++}
 if(capturado())document.exitPointerLock();
}
function semCaptura(id){
 if(modoMouse!=='pedido'||id!==pedido)return;
 indicarMouse('janela');
 avisar(ajudaJanela);
}
function alternarMouse(){
 if(modoMouse){soltarMouse();return}
 if(parado||document.hidden||!fino.matches||olhando||dedo!==null)return;
 elm.focus({preventScroll:true});
 const id=++pedido;
 indicarMouse('pedido');
 if(!elm.requestPointerLock||!document.exitPointerLock)return semCaptura(id);
 try{elm.requestPointerLock()?.catch(()=>semCaptura(id))}
 catch{semCaptura(id)}
}
mouse.onclick=alternarMouse;
fino.addEventListener?.('change',e=>{if(!e.matches)soltarMouse()});
document.addEventListener('pointerdown',e=>{
 if(modoMouse&&e.pointerType==='touch'&&!mouse.contains(e.target))soltarMouse();
},true);
document.addEventListener('pointerlockerror',()=>semCaptura(pedido));
document.addEventListener('pointerlockchange',()=>{
 if(capturado()){
   if(parado||document.hidden||!modoMouse)return soltarMouse();
   indicarMouse('livre');
   avisar(ajudaLivre);
 }else if(modoMouse==='livre')indicarMouse('');
});
function olhar(dx,dy){
 if((!dx&&!dy)||!Number.isFinite(dx)||!Number.isFinite(dy))return;
 // Pixels de entrada, não pixels do buffer adaptativo. Direita = +yaw; cima = +pitch.
 const k=sens*.01/Math.max(280,innerWidth*.5,Math.min(innerWidth,innerHeight));
 rota.olhar(dx*k*($('inverterX').checked?-2:2),dy*k*($('inverterY').checked?1.6:-1.6));
 virou=true;
}
document.addEventListener('mousemove',e=>{
 if(modoMouse==='livre'&&capturado())olhar(e.movementX,e.movementY);
});
elm.onpointerleave=()=>{anterior=null};
elm.onpointerdown=e=>{
 anterior=null;
 if(capturado())return;
 if(olhando||e.button!==0||parado)return;
 elm.focus({preventScroll:true});elm.setPointerCapture(e.pointerId);
 olhando={id:e.pointerId,x:e.clientX,y:e.clientY,tempo:performance.now(),
   margem:e.pointerType==='touch'?7:3,arrasto:false,u:0,v:0};
};
function arrastar(e){
 const o=olhando;
 if(!o||o.id!==e.pointerId)return;
 const x=e.clientX-o.x,y=e.clientY-o.y,d=Math.hypot(x,y);
 if(!o.arrasto){
   if(d<=o.margem)return;
   o.arrasto=true;nav.cancelar();
 }
 // Deslocamento a partir da origem, já sem a margem de toque. Aplicar só
 // a diferença evita tanto o salto inicial como o desvio ao fechar um círculo.
 const f=d>o.margem?1-o.margem/d:0;
 const u=x*f,v=y*f,dx=u-o.u,dy=v-o.v;
 if(!dx&&!dy)return;
 olhar(dx,dy);
 o.u=u;o.v=v;precisa=true;
}
elm.onpointermove=e=>{
 if(modoMouse==='janela'&&e.pointerType==='mouse'&&!olhando&&!e.buttons){
   if(anterior)olhar(e.clientX-anterior.clientX,e.clientY-anterior.clientY);
   anterior=e;return;
 }
 arrastar(e);
};
// Coordenadas absolutas congelam durante a captura: mirar no centro, não no
// último local do cursor. O clique solto continua apontando diretamente o piso.
elm.onclick=e=>{
 if(modoMouse==='livre'&&capturado()&&e.button===0)selecionar(e,true);
};
elm.onpointerup=e=>{
 if(olhando?.id!==e.pointerId)return;
 arrastar(e);
 const o=olhando;olhando=null;
 if(!o.arrasto&&performance.now()-o.tempo<=460)selecionar(e);
};
function selecionar(e,centro=false){
 if(parado||!jogo.r.F)return;
 const rect=elm.getBoundingClientRect(),kx=elm.width/rect.width,ky=elm.height/rect.height;
 const x=centro?jogo.r.hW:(e.clientX-rect.left)*kx,y=centro?jogo.r.hH:(e.clientY-rect.top)*ky;
 if(!(x>=0&&x<elm.width&&y>=0&&y<elm.height))return;
 // Interações do cenário têm prioridade sobre a rota para o piso.
 const alvo=tocarEstufa(jogo.r,p,x,y);
 if(alvo==='porta'&&(desafio.estufa()||p.modo==='estufa')){canto();return}
 if(alvo==='arvore'){acao();return}
 if(desafio.tocar(jogo.r,x,y,kx,ky)){acao();return}
 if(p.modo==='rua'&&!desafio.naRota()){
   const a=rota.foco(),b=jogo.r.ponto(a.x,a.y,a.z);
   if(b&&Math.abs(b[0]-x)<Math.max(24*kx,b[2]*1.38)&&
         Math.abs(b[1]-y)<Math.max(24*ky,b[2]*1.57)){acao();return}
 }
 if(dedo!==null||teclas.size||!['rua','estufa','cabine'].includes(p.modo))return;
 if(colecao.tocar(jogo.r,x,y,kx,ky)||oficios.tocar(jogo.r,x,y)){precisa=true;return}
 desafio.soltar();
 const andando=nav.ativa();
 if(nav.tocar(jogo.r,x,y)||andando)avisar('');
 else avisar(centro?'Aponte o ponto central para o chão.':e.pointerType==='mouse'?'Clique no chão para andar.':'Toque no chão para andar.');
 precisa=true;
}
elm.onpointercancel=elm.onlostpointercapture=e=>{if(olhando?.id===e.pointerId)olhando=null};
elm.oncontextmenu=e=>e.preventDefault();
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if((e.code==='Escape'||e.code==='Tab')&&modoMouse){if(!e.repeat)soltarMouse();return}
 if(e.code==='KeyM'&&!parado){if(!e.repeat)alternarMouse();return}
 if(e.code==='KeyP'&&(!parado||!$('suspenso').hidden)){if(!e.repeat)suspender(!parado);return}
 if(e.code==='KeyC'&&!e.repeat){
   if(!parado)colecao.abrir();else if(!$('acervo').hidden)suspender(false);
   return
 }
 if(e.code==='KeyT'&&((!parado&&p.modo==='rua')||!$('roteiro').hidden)){if(!e.repeat)suspender(!parado,'rota');return}
 if(e.code==='KeyJ'&&(!parado||!$('caderno').hidden)){if(!e.repeat)suspender(!parado,true);return}
 if(e.code==='Escape'){if(!e.repeat)suspender(!parado);return}
 if(parado)return;
 if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
   nav.cancelar();teclas.add(e.code);precisa=true;e.preventDefault();return;
 }
 if(e.repeat)return;
 if(e.code==='KeyE'||(e.code==='Space'&&e.target.tagName!=='BUTTON')){e.preventDefault();acao()}
 if(e.code==='KeyQ'&&(!$('secundaria').hidden||p.modo==='rua'&&!p.estacao)){e.preventDefault();acao(true)}
 if(e.code==='KeyF'){e.preventDefault();canto()}
 if(e.code==='KeyR')mirar()
});
document.addEventListener('keyup',e=>teclas.delete(e.code));
$('chamado').onclick=canto;
$('principal').onclick=()=>acao();
$('secundaria').onclick=()=>acao(true);
function mirar(){nav.cancelar();if(!desafio.apontar())rota.recentrar();precisa=true}
$('rota07').onclick=abrirRota;
$('retomar').onclick=()=>suspender(false);
$('iniciar').onclick=()=>{desafio.preparar(true);suspender(false)};
$('refazer').onclick=()=>{desafio.preparar(false);suspender(false)};
$('encerrar').onclick=()=>{desafio.cancelar();suspender(false)};
$('partilhar').onclick=desafio.partilhar;
$('mirar').onclick=mirar;
$('pausa').onclick=()=>suspender(true);
$('diario').onclick=()=>suspender(true,true);
$('fechar').onclick=()=>suspender(false);
$('alternar').onclick=()=>{livro.alternar();suspender(false)};
$('continuar').onclick=()=>suspender(false);
for(const id of ['inverterX','inverterY']){
 $(id).checked=escolha(id);
 $(id).onchange=e=>guardar(id,e.target.checked);
}
$('sensibilidade').value=String(sens);
$('valor').textContent=sens+'%';
$('sensibilidade').oninput=e=>{
 sens=clamp(Number(e.target.value),50,150);
 $('valor').textContent=sens+'%';
};
$('sensibilidade').onchange=()=>guardar('sensibilidade',sens);
$('movimento').checked=p.reduzido;
$('movimento').onchange=e=>{p.reduzido=e.target.checked;guardar('movimento',p.reduzido);precisa=true};
reduzir.addEventListener?.('change',e=>{
 if(typeof pref.movimento==='boolean')return;
 p.reduzido=$('movimento').checked=e.matches;precisa=true;
});
$('leve').checked=leve;
$('leve').onchange=e=>{leve=e.target.checked;guardar('leve',leve);tamanho();if(parado)jogo.desenhar(p,leve)};
$('som').onclick=async()=>{
 const n=++sons;
 if(ligado){som.mute?.();ligado=false}
 else{
   let ok=false;try{ok=await som.enable?.()}catch{}
   if(n!==sons)return;
   ligado=!!ok;
   if(!ligado)avisar('Som indisponível neste navegador');
 }
 $('som').setAttribute('aria-pressed',String(ligado));$('som').title=ligado?'Desligar som':'Ativar som';
 $('som').setAttribute('aria-label',$('som').title);
};
function audio(){
 const a=Math.atan2(-p.x,p.z-p.trem);
 som.update?.({x:p.x,z:p.z,yaw:p.yaw,oficio:p.oficio,inside:p.interior?1:0,door:p.porta,motion:p.marcha,rain:1,speed:p.vel,sourcePan:p.interior?0:Math.sin(a-p.yaw)})
}
const k=code=>Number(teclas.has(code));
function frame(tempo){
 if(parado||document.hidden)return;
 quadro=requestAnimationFrame(frame);
 const mudando=virou||nav.ativa()||p.modo==='estufa'&&p.t-p.pulso<4.8&&!p.reduzido||dedo!==null||olhando||teclas.size||!p.acao||p.vel>.1||p.luz>0&&p.luz<1;
 const wait=mudando?(leve?25:13):(p.reduzido?124:leve?62:40);
 if(!precisa&&tempo-ant<wait)return;
 const dt=ant?clamp((tempo-ant)*.001,0,.13):.016;ant=tempo;
 const dx=k('ArrowRight')-k('ArrowLeft'),dy=k('ArrowUp')-k('ArrowDown');
 if(dx||dy)rota.olhar(dx*dt*1.95,dy*dt*1.33);
 const modo=p.modo;
 let frente=sz+k('KeyW')-k('KeyS'),lado=sx+k('KeyD')-k('KeyA');
 if(nav.ativa())[frente,lado]=nav.eixos(dt);
 rota.atualizar(dt,frente,lado,!!olhando?.arrasto);
 if(modo!==p.modo)nav.cancelar();
 controles();
 if(ligado&&tempo>proximoSom){audio();proximoSom=tempo+83}
 if(recalcular||dprAnterior!==(devicePixelRatio||1))tamanho();
 if(!precisa&&!mudando&&p.reduzido)return;
 const t=performance.now();
 jogo.desenhar(p,leve);nav.desenhar(jogo.r);precisa=virou=false;
 const custo=performance.now()-t;
 recalcular=resolucao.medir(custo,tempo,!!mudando&&!p.reduzido);
}
function acordar(){
 cancelAnimationFrame(quadro);ant=0;precisa=true;
 if(!parado&&!document.hidden)quadro=requestAnimationFrame(frame)
}
addEventListener('blur',()=>{soltarMouse();limpar()});
addEventListener('resize',()=>{anterior=null;limpar();recalcular=true});
document.addEventListener('visibilitychange',()=>{
 soltarMouse();limpar();som.pause?.(document.hidden||parado);desafio.pausar(document.hidden||parado);
 if(document.hidden)cancelAnimationFrame(quadro);else acordar();
});
addEventListener('pageshow',acordar);
tamanho();controles();acordar();
