import {criarVivencia,repouso,circuito} from './vivencia.js?v=84c519bd758b42';
import {orla,presencaExterna} from './vertical-controle.js?v=84c519bd758b42';
import {camera,limit,tau} from './projecao.js?v=80ea9de2e00274';
import {cidade,destino} from './cidade-orla.js?v=84c519bd758b42';
import {open,canSee,move,boom,route,global,local,offset} from './open-routes.js?v=80ea9de2e00274';
import {pontos} from './ambar-planta.js?v=80ea9de2e00274';
import {bairro,aurora} from './ambar-cena.js?v=80ea9de2e00274';
import {vida,pessoaPerto} from './ambar-vida.js?v=80ea9de2e00274';
import {corrida,partida,portais,perto} from './corrida-ambar.js?v=80ea9de2e00274';
import {veiculo,exposicao} from './veiculos.js?v=80ea9de2e00274';
import {ponte} from './open-city.js?v=80ea9de2e00274';
import {rede} from './rede-sol.js?v=d9331c429563f2';
import {escolherVoo,baseMaisProxima} from './drone-lumen.js?v=80ea9de2e00274';
import {estacao,naSerra,absoluta,origemSerra,trilhas,visita} from './serra-planta.js?v=80ea9de2e00274';
import {preload} from './express-sol.js?v=d9331c429563f2';
import {audioMundo} from './open-sound.js?v=80ea9de2e00274';
import {controles} from './open-controls.js?v=80ea9de2e00274';
import {controleFlutuante} from './toque-flutuante.js?v=84c519bd758b42';
import {loja} from './balcao-livre.js?v=e3ff16ff954baa';
import {sala,som} from './sala.js?v=80ea9de2e00274';
import {createPresence} from './presenca.js?v=80ea9de2e00274';
import {avatar} from './avatar.js?v=80ea9de2e00274';
import {criarResolucao} from './adaptive-resolution.js?v=80ea9de2e00274';
import {objetoDaLoja,marcarPonto,veiculoAtivo,saldo,registrarTempo} from './vitrine.js?v=e3ff16ff954baa';
import {perfilAtual} from './profile.js?v=80ea9de2e00274';
const $=id=>document.getElementById(id),canvas=$('mundo'),stick=$('andar'),map=$('mapa');
const {sin,cos,max,min,hypot,abs,atan2}=Math;
const net=presencaExterna(createPresence),r=camera(canvas),world=cidade(),res=criarResolucao();
const pref=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(any-pointer: fine)');
const p={altura:0,luzes:0,perfil:perfilAtual(),x:net.me?.x??0,z:net.me?.z??-10,yaw:net.me?.yaw??0,pitch:0,skin:'veloz-ciano',t:0,walk:0,reduzido:pref.matches,ligado:false};
const vidaLocal=criarVivencia(p),shift=new Set();
function menosMovimento(){
 try {
   const v=sessionStorage.getItem('sz.pages.rail.reduzir');
   if(v==='1'||v==='0')return v==='1';
 }catch{}
 return pref.matches;
}
p.reduzido=menosMovimento();
if(!open(p.x,p.z)){p.x=0;p.z=-10}
let item=objetoDaLoja(),first=false,eco=navigator.deviceMemory<=3,angle=p.yaw;
let keys=new Set(),path=[],heading=null,drag=null,mouse='',prev=null;
let notice,muting=0,dirty=true,last=0,raf,touched=false;
const visits=new Set(),prova=corrida(),linhas=rede(),ambar=bairro(true);
// Carregamento tardio: a cidade é utilizável sem o download da serra.
// Não se embarca com a paisagem incompleta; uma falha não bloqueia a praça.
let serra,carga,avisado=false;
function prepararSerra(){
 return carga??=Promise.all([import('./serra.js?v=80ea9de2e00274'),preload()]).then(([m])=>{
   serra=m.serra;return true
 },()=>{carga=null;return false})
}
const control=controles({p,canvas,note,stop});
const joy=controleFlutuante(stick,$('polegar'),{
 permitir:()=>!pausado()&&!locked(),
 normalizar:control.stick,
 iniciar:()=>{canvas.focus({preventScroll:true});used();stop()}
});
const lojaAtual=loja({feira:$('feira'),garagem:$('garagem-porta'),pausar,retomar});
const pertoDaLargada=()=>perto(local(p),partida,1.8);
const visitas='sz.pages.rail.ambar.v1';
let montado=null,preferido=veiculoAtivo(),pessoa=null,targetPitch=0;
function lerLuzes(){
 try{
   const v=localStorage.getItem(visitas);
   if(/^[0-7]$/.test(v))p.luzes|=Number(v)
 }catch{}
}
lerLuzes();
const emSerra=()=>p.z>=origemSerra&&!linhas.riding;
const pausado=()=>map.open||lojaAtual.open||$('cardapio').open||document.getElementById('destino-drone')?.open||document.hidden;
function mensagem(id,txt){if($(id).textContent!==txt)$(id).textContent=txt}
function ocultar(id,sim){if($(id).hidden!==sim)$(id).hidden=sim}
function mix(dt=0,paused=pausado()){
 audioMundo({p,vehicle:linhas.vehicle||montado,train:linhas.train,paused,dt})
}
function pausar(){
 vidaLocal.suspender();
 encerrarProva('Corrida interrompida ao abrir o menu.');release();clear();mix(0,true)
}
function retomar(){
 item=objetoDaLoja();preferido=veiculoAtivo();if(preferido!==montado)montado=null;
 p.perfil=perfilAtual();lerLuzes();last=0;mix();
 canvas.focus({preventScroll:true})
}
function note(msg){
 clearTimeout(notice);$('aviso').textContent=msg;
 notice=setTimeout(()=>$('aviso').textContent='',2350)
}
function used(){if(!touched){touched=true;$('dica').hidden=true}}
function stop(){path=[];heading=null;interior.anular()}
// Rotation invalidates the coordinate system for both fingers. Do not
// turn a late pointerup into a tap or a jump in camera direction.
function resetGestures(){
 const id=drag?.id;
 drag=prev=null;joy.clear();
 if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
}
function clear(){
 shift.clear();
 keys.clear();resetGestures();stop()
}
function resize(){
 const [w,h]=res.tamanho(innerWidth,innerHeight,devicePixelRatio||1,eco);
 if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
 dirty=false;
}
function look(dx,dy){
 if(!Number.isFinite(dx)||!Number.isFinite(dy))return;
 const k=1/max(285,innerWidth*.5,min(innerWidth,innerHeight));
 const ganho=k*control.look();
 p.yaw+=2*dx*ganho;p.pitch=limit(p.pitch-1.6*dy*ganho,-.77,.77);heading=null;used();
}
const locked=()=>document.pointerLockElement===canvas;
function state(v){
 mouse=v;prev=null;
 $('mouse').setAttribute('aria-pressed',String(!!v));$('mira').hidden=v!=='livre';
 $('mouse').querySelector('span').textContent=v?'Soltar mouse':'Mouse livre';
 $('mouse').setAttribute('aria-label',v?'Soltar mouse':'Olhar sem arrastar');
}
function release(){
 state('');if(locked())document.exitPointerLock()
}
function fallback(){if(mouse==='pedido'){state('janela');note('Mova o mouse sobre a cena. Esc para sair.')}}
function toggleMouse(){
 if(mouse)return release();
 if(!fine.matches||document.hidden||pausado())return;
 canvas.focus();state('pedido');
 try{
   if(!canvas.requestPointerLock||!document.exitPointerLock)return fallback();
   canvas.requestPointerLock()?.catch(fallback)
 }catch{fallback()}
}
$('mouse').onclick=toggleMouse;
document.addEventListener('pointerlockchange',()=>{
 if(locked()){
   if(!mouse||pausado()||document.hidden)return release();
   state('livre');note('Olhe com o mouse. Esc para liberar.')
 }else if(mouse==='livre')state('')
});
document.addEventListener('pointerlockerror',fallback);
document.addEventListener('mousemove',e=>{if(mouse==='livre'&&locked())look(e.movementX,e.movementY)});
document.addEventListener('pointerdown',e=>{if(mouse&&e.pointerType==='touch')release()},true);
function go(q,yaw=null){
 if(vidaLocal.sentado)vidaLocal.sentar();
 if(linhas.riding||prova.ativa)return;
 path=route(p,q);heading=p.reduzido||!path.length?null:yaw;targetPitch=q.pitch??0;
 if(!path.length){note('Escolha um ponto livre no piso.');return}
 used();
}
function tap(e,center=false){
 if(!r.f||joy.active||keys.size||linhas.riding||prova.ativa)return;
 const rect=canvas.getBoundingClientRect();
 const x=center?r.hx:(e.clientX-rect.left)*r.w/rect.width,y=center?r.hy:(e.clientY-rect.top)*r.h/rect.height;
 if(interior.tocar(distancia(),x,y))return;
 if(p.z>79&&p.z<137)for(const [n,u,v,w,a,b] of [[0,-9.6,3.1,-14.2,5.2,1.1],[1,9.6,3.1,.8,5.2,1.1],[2,0,10.3,31,8.6,8.6]]){
   const pt=r.ponto(u,v,w+offset);
   if(!pt||r.Z>=w+offset||abs(x-pt[0])>pt[2]*a||abs(y-pt[1])>pt[2]*b)continue;
   ir(global(pontos[n]));return
 }
 const q=r.chao(x,y);
 if(q&&emSerra()&&abs(q.x)<=24.5&&q.z>=origemSerra-.5&&q.z<=origemSerra+60.5){
   q.x=limit(q.x,-24,24);q.z=limit(q.z,origemSerra,origemSerra+60);go(q);return
 }
 if(!q||abs(q.x)>22.6||q.z < -15.6||q.z>136.6){note('Toque no chão para andar ou escolha Destinos.');return}
 q.z=limit(q.z,-15,136);go(q)
}
canvas.onpointerdown=e=>{
 prev=null;if(locked()||drag||e.button!==0||pausado())return;
 canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),threshold:e.pointerType==='touch'?7:3,u:0,v:0,did:false}
};
canvas.onpointerleave=()=>prev=null;
function pan(e){
 if(mouse==='janela'&&e.pointerType==='mouse'&&!drag&&!e.buttons){
   if(prev)look(e.clientX-prev.clientX,e.clientY-prev.clientY);
   prev=e;return;
 }
 if(drag?.id!==e.pointerId)return;
 const a=drag,x=e.clientX-a.x,y=e.clientY-a.y,d=hypot(x,y);
 if(!a.did){if(d<=a.threshold)return;a.did=true;stop()}
 const k=d>a.threshold?1-a.threshold/d:0;
 look(x*k-a.u,y*k-a.v);a.u=x*k;a.v=y*k;
}
canvas.onpointermove=pan;
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 pan(e);const a=drag;drag=null;if(!a.did&&performance.now()-a.t<=500)tap(e)
};
canvas.onclick=e=>{if(locked()&&e.button===0)tap(e,true)};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
canvas.oncontextmenu=e=>e.preventDefault();
$('camera').onclick=()=>{
 first=!first;$('camera').setAttribute('aria-pressed',String(first));
 $('camera').setAttribute('aria-label',first?'Visão em terceira pessoa':'Visão em primeira pessoa');
 p.pitch=0;note(first?'Primeira pessoa':'Terceira pessoa');
};
$('eco').checked=eco;$('eco').onchange=e=>{eco=e.target.checked;dirty=true};
$('reduzir').checked=p.reduzido;
$('reduzir').onchange=e=>{
 p.reduzido=e.target.checked;
 try{sessionStorage.setItem('sz.pages.rail.reduzir',p.reduzido?'1':'0')}catch{}
};
pref.addEventListener?.('change',()=>p.reduzido=$('reduzir').checked=menosMovimento());
async function audio(on){
 const n=++muting;
 let ok=false;
 try{ok=await som(on)}catch{}
 if(n!==muting)return;
 p.ligado=!!ok;
 $('som').setAttribute('aria-pressed',String(!!ok));
 $('som').title=ok?'Desativar som':'Ativar som';
 $('som').setAttribute('aria-label',$('som').title);
 if(on)note(ok?'Som espacial ligado. Ouça a cidade em movimento.':'Áudio indisponível neste navegador.')
}
$('som').onclick=()=>audio(!p.ligado);
function painel(){
 ocultar('trilha-viva',interior.dentro||emSerra()||linhas.riding);
 interior.painel(emSerra()||linhas.riding);
 const norte=emSerra(),emViagem=linhas.riding;
 ocultar('serra',!norte);
 for(const id of ['eixo-urbano','curtas','bairros','recorde-ambar','panoramicas'])ocultar(id,norte||emViagem);
 ocultar('bala',emViagem);
 mensagem('orientacao',emViagem?'Desça na estação para escolher outro destino.':
   norte?'Escolha uma trilha ou volte no trem.':'Escolha onde embarcar ou explore a pé.');
 mensagem('destino-bala','Trem-bala · '+(norte?'Âmbar':'Serra Alta'));
 mensagem('linha-bala',norte?'Voltar à cidade · 3 km pelo vale':'Embarque em Âmbar · 3 km pelo vale');
 const recorde=saldo().recorde;
 mensagem('recorde-ambar',(recorde?'Recorde local: '+(recorde.ms/1000).toFixed(3).replace('.',',')+' s · '+recorde.medalha+'. ':'Corrida a pé por três portais. ')+'Abrir o mapa interrompe a prova.');
 mensagem('largada',pertoDaLargada()?'Começar corrida a pé':'Corrida · ir à largada');
 const n=pontos.filter((q,i)=>p.luzes&(1<<i)).length;
 mensagem('conta',n===3?'Roda acesa · 3/3':'Acenda a roda · '+n+'/3');
 pontos.forEach((q,i)=>{
   const ativo=!!(p.luzes&(1<<i));
   $('lampadas').children[i].classList.toggle('acesa',ativo);
   $(q.id).dataset.ativo=String(ativo);
   $(q.id).querySelector('em').textContent=(ativo?'✓ ':'')+Math.round(hypot(q.x-p.x,offset+q.z-p.z))+' m'
 });
 for(const b of map.querySelectorAll('.andar-destino'))b.disabled=linhas.riding;
}
$('rotas').onclick=()=>{pausar();painel();map.showModal();map.scrollTop=0};
$('fim').onclick=()=>map.close();
map.onclose=retomar;
function ir(q){
 if(linhas.riding)return;
 if(map.open)map.close();
 clear();canvas.focus({preventScroll:true});go(q,q.yaw??0)
}
const acaoLivre=()=>!interior.dentro&&!pausado()&&!linhas.riding&&!montado&&!prova.ativa;
function focarVida(){canvas.focus({preventScroll:true});used();hud()}
$('circuito-vivo').onclick=()=>ir(circuito);
$('banco-vivo').onclick=()=>ir(repouso);
$('sentar-vivo').onclick=()=>{
 if(!acaoLivre()||path.length)return;
 const txt=vidaLocal.sentar();if(!txt)return;
 stop();keys.clear();note(txt);focarVida()
};
$('ritmo-vivo').onclick=()=>{
 if(!acaoLivre())return;
 vidaLocal.alternarCorrida();focarVida()
};
$('pulso-vivo').onclick=()=>{
 if(!acaoLivre()||path.length)return;
 const txt=vidaLocal.pulso();
 if(txt){note(txt);focarVida()}
};
$('impulso-vivo').onclick=()=>{
 if(!acaoLivre()||path.length)return;
 const dx=joy.x+has('KeyD')-has('KeyA'),dz=joy.z+has('KeyW')-has('KeyS');
 if(vidaLocal.avancar(dx,dz))focarVida()
};
function terminal(drone){
 if(emSerra())return ir(estacao(true));
 if(drone)return ir({...baseMaisProxima(p),nome:'Drone'});
 const volta=p.z>47.5;
 ir({x:10,z:volta?81.3:13.7,yaw:volta?Math.PI:0,nome:'Trem'})
}
$('lojas').onclick=e=>{e.preventDefault();ir({x:6.2,z:-5.22,yaw:0,nome:'Feira'})};
$('trem').onclick=()=>terminal(false);
$('bala').onclick=()=>{
 prepararSerra();ir(estacao(emSerra()))
};
$('via-rapida').onclick=()=>{
 if(linhas.vehicle==='drone'&&p.transit?.phase==='ride'){
   p.transit.hover=!p.transit.hover;clear();hud();canvas.focus({preventScroll:true});return
 }
 if(!linhas.skip(p))return;
 clear();used();canvas.focus({preventScroll:true});hud();
};
for(const q of trilhas)$(q.id).onclick=()=>ir(absoluta(q));
// O balcão oferece uma escolha visual, sem saldo, tempo-limite ou compra.
$('fechar-menu').onclick=()=>$('cardapio').close();
$('cardapio').onclose=retomar;
for(const id of ['broa','caldo'])$(id).onclick=()=>{
 if(!$('cardapio').open)return;
 p.prato=id;$('cardapio').close();hud();
 note(id==='broa'?'Broa saindo do forno. Está no balcão!':'Seu caldo está no balcão. Cuidado, está quente!')
};
$('mesa').onclick=()=>{
 if(!emSerra())return;
 const qual=visita(p);
 if(qual==='forno'){
   if(!p.prato){pausar();$('cardapio').showModal();return}
   note(p.prato==='broa'?'Casca crocante, mel e erva-doce.':'O gengibre aquece até a ponta do nariz.');
   p.prato=null;
 }else if(qual==='ipe'){
   p.florir=p.florir==null?p.t:null;
   note(p.florir!=null?'O vento leva as flores até o bosque.':'A brisa se acalmou.');
 }else if(qual==='miradouro'||qual==='bosque'){
   p.lente=!p.lente;
   note(p.lente?'Vista aproximada. Ande para voltar.':'Lente guardada.');
 }
 hud()
};
$('drone').onclick=()=>terminal(true);
$('ponte').onclick=()=>ir({x:0,z:47.5,yaw:p.z>47.5?Math.PI:0,nome:'Ponte do Pulso'});
for(const [id,x,z,yaw] of [['vista',0,14,0],['sala',-10,0,-1.57],['jardim',11.6,.5,1.57],['orbita',0,0,0],['estacao',0,86,0],['garagem',0,offset+partida.z,0]]){
 $(id).onclick=()=>ir({id,x,z,yaw,nome:$(id).textContent})
}
for(const q of pontos)$(q.id).onclick=()=>ir(global(q));
$('viagem').onclick=async()=>{
 if(interior.clicar())return;
 if(prova.ativa)return;
 if(!serra&&!linhas.riding&&linhas.label(p).includes('Trem-bala')){
   note('Preparando a viagem…');
   if(!await prepararSerra()){note('Não foi possível abrir a serra. Tente novamente.');return}
   if(pausado()||linhas.riding||path.length||!linhas.label(p).includes('Trem-bala'))return;
   note('Próxima parada: Serra Alta.');
 }
 if(!linhas.label(p)){if(!linhas.riding)terminal(false);return}
 if(!linhas.riding&&linhas.label(p).startsWith('Voar')){
   return escolherVoo({p,pausar,retomar,voar:id=>{
     clear();used();canvas.focus({preventScroll:true});
     if(linhas.toggle(p,id)){montado=null;presenca(0)}
   }})
 }
 clear();used();canvas.focus({preventScroll:true});
 if(linhas.toggle(p)){montado=null;presenca(0)}
};
$('montar').onclick=()=>{
 if(prova.ativa||linhas.riding)return;
 montado=montado?null:preferido;used();
 note(!montado?'Você voltou a pé.':montado==='pulso'?'Pulso · bicicleta elétrica':montado==='volta'?'Volta · moto elétrica':'Nimbus · scooter')
};
$('conversa').onclick=()=>{if(pessoa&&!prova.ativa)note(pessoa.nome+': '+pessoa.texto)};
function encerrarProva(motivo){
 if(prova.cancelar()){$('prova').hidden=true;note(motivo)}
}
$('cancelar-prova').onclick=()=>encerrarProva('Corrida cancelada. Seu recorde não mudou.');
$('largada').onclick=()=>{
 if(linhas.riding)return;
 if(!pertoDaLargada()){$('garagem').click();note('Chegue à largada e abra Destinos para começar.');return}
 map.close();clear();used();montado=null;
 if(prova.iniciar(local(p),performance.now())){
   $('prova').hidden=false;mensagem('prova-situacao','Prova a pé · portal 1/3');
   mensagem('prova-relogio','0 s');note('Siga os três arcos dourados a pé.')
 }
};
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||pausado())return;
 if(e.code==='Escape'||e.code==='Tab'){if(mouse)release();stop();return}
 if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){
   e.preventDefault();stop();keys.add(e.code);used();return
 }
 if(e.code==='ShiftLeft'||e.code==='ShiftRight'){shift.add(e.code);return}
 if(e.repeat)return;
 if(e.code==='KeyF'&&acaoLivre()&&vidaLocal.campo()){e.preventDefault();$('pulso-vivo').click();return}
 if(e.code==='Space'&&acaoLivre()&&vidaLocal.campo()&&e.target===canvas&&!p.reduzido){
   e.preventDefault();$('impulso-vivo').click();return
 }
 if(e.code==='KeyE'&&!prova.ativa){
   for(const id of ['sentar-vivo','mesa','conversa','garagem-porta','feira','viagem','montar']){
     if(!$(id).hidden){$(id).click();break}
   }
   return;
 }
 if(e.code==='KeyM')toggleMouse();
 if(e.code==='KeyV')$('camera').click();
 if(e.code==='KeyT'||e.code==='KeyP')$('rotas').click();
 if(e.code==='KeyR'){
   stop();p.pitch=0;
   p.yaw=typeof p.transit?.heading==='number'?p.transit.heading:p.transit?.direction===-1?Math.PI:0
 }
});
document.addEventListener('keyup',e=>{shift.delete(e.code);keys.delete(e.code)});
const has=k=>Number(keys.has(k));
function presenca(dt){
 if(interior.dentro){net.praca(false);return}
 const ativa=!linhas.riding&&p.z<=15&&abs(p.x)<=18;
 if(ativa)net.update({x:p.x,z:p.z,yaw:angle},dt);
 net.praca(ativa);
}
function simulate(dt){
 const turn=has('ArrowRight')-has('ArrowLeft'),tilt=has('ArrowUp')-has('ArrowDown');
 p.yaw+=turn*dt*1.91;p.pitch=limit(p.pitch+tilt*dt*1.48,-.77,.77);
 const dx=joy.x+has('KeyD')-has('KeyA'),dz=joy.z+has('KeyW')-has('KeyS');
 if(!p.reduzido)p.t+=dt;
 if(interior.dentro){
   interior.step(dt,dx,dz);
   angle=p.faceAngle??p.yaw;presenca(dt);return
 }
 if(linhas.riding){
   linhas.step(p,dt,{dx,dz});
   if(!linhas.riding&&emSerra())note('Serra Alta · Siga o aroma de pão ou abra Destinos.');
   angle=p.faceAngle??p.yaw;presenca(dt);return
 }
 if(path.length||dx||dz)p.lente=false;
 const livre=acaoLivre();
 const antesX=p.x,antesZ=p.z;
 const lancado=vidaLocal.step(dt,!!(dx||dz||path.length),livre);
 if(lancado){
   const d=hypot(p.x-antesX,p.z-antesZ),h=d>.001?atan2(p.x-antesX,p.z-antesZ):angle;
   angle+=atan2(sin(h-angle),cos(h-angle))*min(1,dt*16);
   p.walk+=(.86-p.walk)*min(1,dt*14);
   presenca(dt);return
 }
 const corridaLivre=livre&&!path.length&&!vidaLocal.sentado&&(vidaLocal.correndo||shift.size);
 const velocidade=corridaLivre?6.73:prova.ativa?5.35:montado==='volta'?8.8:montado?7.1:p.z>15?5.35:3.59;
 const step=dt*velocidade*(prova.ativa?1:control.speed()),oldX=p.x,oldZ=p.z;
 if(heading!==null&&!p.reduzido)p.pitch+=((path.length>1?0:targetPitch)-p.pitch)*min(1,2.3*dt);
 if(path.length){
   const q=path[0],vx=q.x-p.x,vz=q.z-p.z,d=hypot(vx,vz),h=atan2(vx,vz);
   if(d<=step){p.x=q.x;p.z=q.z;path.shift()}
   else {p.x+=step*vx/d;p.z+=step*vz/d}
   if(heading!==null&&!p.reduzido){
     const goal=path.length===1&&d<2?heading:h;
     p.yaw+=atan2(sin(goal-p.yaw),cos(goal-p.yaw))*min(1,4.5*dt)
   }
 }else if(heading!==null){
   const dif=atan2(sin(heading-p.yaw),cos(heading-p.yaw));
   if(p.reduzido)heading=null;
   else if(abs(dif)<.01){p.yaw=heading;heading=null}
   else p.yaw+=dif*min(1,4.5*dt);
 }else if(dx||dz){
   const k=step/max(1,hypot(dx,dz));
   move(p,k*(dx*cos(p.yaw)+dz*sin(p.yaw)),k*(dz*cos(p.yaw)-dx*sin(p.yaw)));
 }
 if(!linhas.riding&&!prova.ativa&&p.z< -14.91&&abs(p.x)<=1.03&&interior.entrar()){
   montado=null;path=[];heading=null;return
 }
 const walk=hypot(p.x-oldX,p.z-oldZ)/max(.0001,step);
 p.walk+=(walk-p.walk)*min(1,dt*14);
 const h=walk>.01?atan2(p.x-oldX,p.z-oldZ):p.yaw;
 angle+=atan2(sin(h-angle),cos(h-angle))*min(1,dt*13);
 presenca(dt);
}
function reconhecerBairro(){
 const a=local(p);
 let zona='Estação Âmbar';
 pontos.forEach((q,i)=>{
   const perto=i===2?abs(a.x)<=4.5&&a.z>=16:hypot(a.x-q.x,a.z-q.z)<2.6;
   if(!perto)return;
   zona=q.nome;
   const bit=1<<i;
   if(p.luzes&bit)return;
   lerLuzes();p.luzes|=bit;
   try{localStorage.setItem(visitas,String(p.luzes))}catch{}
   note(p.luzes===7?'A roda se acendeu! Veja o céu sobre o cais.':q.texto)
 });
 if(perto(a,partida,3.4)){
   if(!visits.has('oficina')){
     visits.add('oficina');const bonus=marcarPonto('oficina');
     if(bonus)note('+'+bonus+' créditos · Garagem Âmbar')
   }
   zona='Garagem Âmbar'
 }
 return zona
}
function hud(){
 const livre=acaoLivre(),abi=livre&&!path.length,pertoDoCircuito=abi&&vidaLocal.campo(),seat=vidaLocal.sentado;
 ocultar('sentar-vivo',!abi||!seat&&!vidaLocal.banco());
 ocultar('impulso-vivo',!pertoDoCircuito||p.reduzido||seat);
 ocultar('pulso-vivo',!pertoDoCircuito||seat);
 ocultar('ritmo-vivo',!livre||seat);
 $('ritmo-vivo').setAttribute('aria-pressed',String(vidaLocal.correndo));
 mensagem('ritmo-vivo',vidaLocal.correndo?'Caminhar':'Correr');
 mensagem('sentar-vivo',seat?'Levantar':'Sentar');
 mensagem('pulso-vivo',vidaLocal.ativos===3?'Repetir':vidaLocal.perto?'Pulso · '+vidaLocal.ativos+'/3':'Chegue mais perto');
 if(interior.dentro)return interior.hud();
 const aboard=linhas.riding,emZero=p.z<=15&&!aboard,norte=emSerra(),emAmbar=p.z>=80&&!aboard&&!norte;
 const bala=!!p.transit?.express,ponto=norte?visita(p):'';
 ocultar('ritmo',!bala);ocultar('pessoas',bala);ocultar('online',bala);
 if(bala)mensagem('ritmo',Math.round(3.6*p.transit.speed)+' km/h');
 const voo=linhas.vehicle==='drone'&&p.transit?.phase==='ride'&&(p.transit.hover||p.altura>.6);
 ocultar('via-rapida',!voo&&(!bala||!['boarding','ride'].includes(p.transit.phase)));
 mensagem('via-rapida',voo?(p.transit.hover?'Seguir':'Pairar'):'Pular viagem');
 const hi=emZero&&p.x>=-14&&p.x<=-8&&p.z>=-4&&p.z<=6,view=emZero&&abs(p.x)<=6&&p.z>=12;
 const market=emZero&&hypot(p.x-6.2,p.z+3.5)<4;
 const board=emZero&&abs(p.x-10)<3.1&&p.z>=12.5;
 if(p.z>=60&&!avisado){avisado=true;prepararSerra()}
 const acao=linhas.label(p);
 const zone=bala?'Trem-bala':aboard?(linhas.vehicle==='train'?'Expresso 07':'Drone'):
   acao.startsWith('Voar')?'Base · '+baseMaisProxima(p).nome:
   acao.includes('Trem-bala')?(norte?'Serra Alta':'Linha 01 · Âmbar'):
   norte?trilhas.find(t=>t.id===ponto)?.nome||'Serra Alta':
   emAmbar?reconhecerBairro():!emZero?'Ponte do Pulso':board?'Plataforma 07':hi?'Sala Harmônica':view?'Vista de Lumen':
   market?'Feira':p.x>8&&abs(p.z)<7?'Jardim de vidro':hypot(p.x,p.z)<3.56?'Órbita central':'Mirante Zero';
 mensagem('zona',zone);
 const garagem=emAmbar&&perto(local(p),partida,3.4);
 pessoa=emAmbar?pessoaPerto(local(p)):null;
 const andando=!!path.length,provaAgora=prova.ativa;
 ocultar('mesa',!ponto||andando);
 if(ponto)mensagem('mesa',ponto==='forno'?(p.prato?'Provar '+p.prato:'Ver cardápio'):
   ponto==='ipe'?(p.florir==null?'Soltar flores':'Acalmar o vento'):
   p.lente?'Guardar lente':'Usar luneta');
 ocultar('conversa',!pessoa||provaAgora||andando);
 if(pessoa)mensagem('conversa','Conversar com '+pessoa.nome);
 ocultar('garagem-porta',!garagem||provaAgora||andando);
 ocultar('montar',!preferido||aboard||provaAgora||andando);
 mensagem('montar',montado?'Desmontar':'Montar');
 ocultar('feira',!market||andando);
 ocultar('viagem',provaAgora||andando||!acao&&(aboard||ponto||market||garagem||!!pessoa||!!montado));
 mensagem('viagem',acao||'Ir ao trem');
 if(net.me)mensagem('nick',net.me.nick);
 const pt=hi?'sala':view?'vista':'';
 if(pt&&!visits.has(pt)){
   visits.add(pt);
   const award=marcarPonto(pt);
   if(award)note('+'+award+' créditos · '+zone+(hi&&!p.ligado?' · Ative o som ♫':''));
   else if(hi&&!p.ligado)note('Ative o som ♫ para ouvir a sala.')
 }
 control.update({p,goal:path[path.length-1],riding:linhas.vehicle,prova:provaAgora,zone})
}
function player(q,local){
 const x=q.x,z=q.z;
 if(!r.visivel(x,1,z,1.15)||hypot(r.X-x,r.Z-z)<.56)return;
 const a=[];
 for(let i=0;i<16;i++)a.push([x+.38*cos(i*tau/16),.025,z+.28*sin(i*tau/16)]);
 if(!(local&&montado))r.piso(a,'#02091996');
 if(!q.piloto&&!q.transit&&q.z> -14&&!(q.x< -7&&q.z<6&&q.z> -5)){
   // Sol a leste do eixo da linha. A sombra é curta e suave junto aos pés.
   r.piso([[x-.14,0,z+.1],[x+.15,0,z+.01],[x-.34,0,z-1.27],
     [x-.54,0,z-1.47],[x-.77,0,z-1.34]],'#31293847')
 }
 if(local&&montado)veiculo(r,q,montado,p.t,eco);
 else avatar(r,q,p.t,local,!local&&r.eco&&net.peers.length>4&&hypot(r.X-x,r.Z-z)>4);
 if(!local)return;
 if(item==='lanterna'&&!q.piloto){
   const y=1.39+.09*sin(2*p.t),u=x+.57*cos(angle),v=z-.57*sin(angle);
   r.caixa(u,y,v,.14,.225,.14,'#fff4bf','#ffbd6c','#eb7a4d');
   r.luz(u,y+.11,v,1.4,'#ffb55d',.92);
 }else if(item==='pista'){
   for(const d of [-1,1]){
     const u=x+d*.21*cos(angle),v=z-d*.21*sin(angle),l=.23+p.walk*.8;
     r.linha([[u,.042,v],[u-l*sin(angle),.042,v-l*cos(angle)]],'#adfffc',.048);
     r.luz(u,.074,v,.88,'#5eeed7',.7,.31)
   }
 }
}
function names(){
 const b=r.ctx,d=r.w/innerWidth,size=12*d,others=[];
 b.font='650 '+size+'px system-ui';b.textAlign='center';b.textBaseline='middle';
 for(const q of net.peers){
   const pt=r.ponto(q.x,2.12,q.z);if(!pt||pt[2]<r.f/24||!canSee({x:r.X,z:r.Z},q))continue;
   const x=pt[0],w=min(142*d,b.measureText(q.nick).width+16*d),h=22*d;
   if(x<0||x>r.w)continue;
   const left=limit(x-w/2,3,r.w-w-3);
   let y=pt[1]-h*.5;
   for(let n=0;n<5;n++){
     if(!others.some(([l,t,v])=>left<v&&left+w>l&&abs(y-t)<h+2))break;
     y-=h+2;
   }
   if(y<0||y>r.h-h)continue;
   others.push([left,y,left+w]);
   b.fillStyle='#091329e3';b.beginPath();
   if(b.roundRect)b.roundRect(left,y,w,h,h/2);else b.rect(left,y,w,h);b.fill();
   b.fillStyle='#bfffee';b.fillText(q.nick,left+w/2,y+h/2,w-9*d)
 }
}
function etapa(ms){
 if(!prova.ativa)return;
 mensagem('prova-relogio',prova.segundos(ms)+' s');
 const feito=prova.passo(local(p),ms);if(!feito)return;
 if(feito.portal){mensagem('prova-situacao','Prova a pé · portal '+(feito.portal+1)+'/3');return}
 $('prova').hidden=true;
 if(!feito.fim){note(feito.invalida?'Prova não registrada. Atravesse os três portais.':'Tempo da prova encerrado.');return}
 const novo=registrarTempo(feito.ms,null);
 const premio=novo.ok?marcarPonto('piloto'):0;
 painel();
 const tempo=(feito.ms/1000).toFixed(3).replace('.',',');
 note((novo.medalha??'Chegada')+' · '+tempo+' s'+(novo.melhorou?' · novo recorde local':'')+(premio?' · +'+premio+' créditos':''));
}
function arco(){
 if(!prova.ativa)return;
 const g=portais[prova.indice];if(!g)return;
 const pts=[[g.x-1.42,.03,g.z],[g.x-1.42,2.5,g.z],[g.x-1.05,2.94,g.z],[g.x+1.05,2.94,g.z],[g.x+1.42,2.5,g.z],[g.x+1.42,.03,g.z]];
 r.linha(pts,'#ffb85b',.115);
 r.piso([[g.x-1.35,.05,g.z-.45],[g.x+1.35,.05,g.z-.45],[g.x+1.35,.05,g.z+.45],[g.x-1.35,.05,g.z+.45]],'#ffcc6853');
}
const interior=orla({p,net,r,map,control,note,used,mensagem,ocultar,ir});
function distancia(){return first||p.lente?0:interior.dentro?interior.t.boom(p):linhas.riding?linhas.boom(p):boom(p)}
function frame(ms){
 if(document.hidden)return;
 raf=requestAnimationFrame(frame);
 if(pausado()&&!dirty)return;
 const active=vidaLocal.salto||vidaLocal.efeito||interior.ocupada||linhas.riding||prova.ativa||keys.size||drag||joy.active||path.length||mouse||heading!==null||net.peers.length||p.walk>.01;
 if(!dirty&&last&&ms-last<(active?(eco?25:13):p.reduzido?99:eco?63:39))return;
 const dt=last?limit((ms-last)/1000,0,.1):.016;last=ms;
 if(dirty)resize();
 if(!pausado()){simulate(dt);etapa(ms);hud()}
 const start=performance.now(),d=distancia();
 const vp=vidaLocal.vista();
 r.start(vp,d,eco);
 world.fundo(r,p);
 // Fora do alcance de uma paisagem não se projeta sua geometria.
 linhas.scenery(r,p,eco);
 if(p.z<220){
 if(p.luzes===7&&p.z>45&&p.z<146){
   r.ctx.save();r.ctx.globalAlpha=limit(min((p.z-45)/35,(146-p.z)/42),0,1);aurora(r,p);r.ctx.restore()
 }
 ponte(r,p,eco);
 world.praca(r,p);
 sala(r,p,dt);
 // Uma câmera, uma única fila ordenada por profundidade. O deslocamento reposiciona
 // a origem de Âmbar, não o jogador nem o relógio da simulação.
 const a=local(vp);
 r.start(a,d,eco);
 ambar(r,a,null);
 if(p.z>=52){vida(r,a,eco);exposicao(r,a,eco);arco()}
 }else if(serra&&p.z>origemSerra-160){
   const norte=naSerra(vp);
   r.start(norte,d,eco);
   serra(r,norte,eco);
 }
 r.start(vp,d,eco);
 interior.desenhar(d,eco);
 if(!interior.dentro&&vp!==p)r.start(vp,d,eco);
 mix(dt);
 if(interior.dentro){r.flush();r.start({...p,altura:0},d,eco)}
 if(!interior.dentro&&p.z<25)vidaLocal.cena(r);
 destino(r,p,path[path.length-1]);
 for(const q of net.peers)player(q,false);
 // O piso do vagão deve encobrir as fundações e a praça atrás do vidro.
 if(linhas.vehicle==='train')r.flush();
 if(d&&linhas.vehicle!=='drone')player(vidaLocal.pessoa({...p,yaw:angle,skin:net.me?.skin??p.skin}),true);
 if(interior.dentro)r.start(p,d,eco);
 linhas.draw(r,p,eco,first);
 r.flush();names();
 dirty=res.medir(performance.now()-start,ms,!!active);
}
function rest(){
 cancelAnimationFrame(raf);last=0;pausar();audio(false)
}
function run(){cancelAnimationFrame(raf);last=0;dirty=true;if(!document.hidden)raf=requestAnimationFrame(frame)}
addEventListener('resize',()=>{dirty=true;resetGestures()});
addEventListener('blur',()=>{clear();release()});
document.addEventListener('visibilitychange',()=>document.hidden?rest():run());
addEventListener('pagehide',rest);
addEventListener('pageshow',e=>{
 if(e.persisted)p.reduzido=$('reduzir').checked=menosMovimento();
 retomar();run()
});
run();
