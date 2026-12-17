import {camera,limit,tau} from './projecao.js?v=80ea9de2e00274';
import {pontos,move,boom,route,canSee} from './ambar-planta.js?v=80ea9de2e00274';
import {bairro} from './ambar-cena.js?v=80ea9de2e00274';
import {avatar} from './avatar.js?v=80ea9de2e00274';
import {criarResolucao} from './adaptive-resolution.js?v=80ea9de2e00274';
import {objetoDaLoja,veiculoAtivo,marcarPonto,registrarTempo,saldo} from './economia.js?v=80ea9de2e00274';
import {perfilAtual} from './profile.js?v=80ea9de2e00274';
import {veiculo,exposicao,catalogoVeiculos} from './veiculos.js?v=80ea9de2e00274';
import {vida,pessoaPerto} from './ambar-vida.js?v=80ea9de2e00274';
import {corrida,partida,portais,perto} from './corrida-ambar.js?v=80ea9de2e00274';
const $=id=>document.getElementById(id),canvas=$('mundo'),stick=$('andar'),map=$('mapa');
const {sin,cos,max,min,hypot,abs,atan2}=Math;
const r=camera(canvas),world=bairro(),res=criarResolucao();
const pref=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(any-pointer: fine)');
const prova=corrida();
const voltouGaragem=new URLSearchParams(globalThis.location?.search??'').get('garagem')==='1';
const p={perfil:perfilAtual(),x:0,z:voltouGaragem?-18.5:-22,yaw:0,pitch:.038,skin:'veloz-ciano',t:0,walk:0,reduzido:pref.matches,luzes:0};
const save='sz.pages.rail.ambar.v1',motion='sz.pages.rail.reduzir';
$('nick').textContent='Visitante';
try{
 const perfil=JSON.parse(sessionStorage.getItem('sz.pages.beta.me'));
 if(/^(veloz|prisma|orbita)-(ciano|brasa|iris|ouro)$/.test(perfil?.skin)){
   p.skin=perfil.skin;
   if(typeof perfil.nick==='string')$('nick').textContent=perfil.nick.slice(0,40)
 }
 if(sessionStorage.getItem(motion)!==null)p.reduzido=sessionStorage.getItem(motion)==='1';
}catch{}
function ler(){
 try{
   const v=localStorage.getItem(save);
   if(/^[0-7]$/.test(v))p.luzes|=Number(v)
 }catch{$('guardar').textContent='As luzes só ficam acesas nesta visita.'}
}
ler();
let targetPitch=0;
let item=objetoDaLoja(),preferido=veiculoAtivo(),montado=null,visitouGaragem=false,pessoa=null,first=false,eco=navigator.deviceMemory<=3,angle=p.yaw;
let keys=new Set(),path=[],heading=null,drag=null,joy=null,sx=0,sz=0,mouse='',prev=null;
let notice,dirty=true,last=0,raf,touched=false;
function note(msg){
 clearTimeout(notice);$('aviso').textContent=msg;
 notice=setTimeout(()=>$('aviso').textContent='',3600)
}
function used(){if(!touched){touched=true;$('dica').hidden=true}}
function stop(){path=[];heading=null}
function mensagem(id,valor){const el=$(id);if(el.textContent!==valor)el.textContent=valor}
function ocultar(id,sim){const el=$(id);if(el.hidden!==sim)el.hidden=sim}
function encerrarProva(motivo){
 if(prova.cancelar()){ $('prova').hidden=true; note(motivo) }
}
function toggleMontaria(){
 if(prova.ativa)return;
 if(montado){montado=null;mensagem('montar','Montar');note('Você voltou a pé.');return}
 if(!preferido||!perto(p,partida,3.4))return;
 montado=preferido;mensagem('montar','Desmontar');
 note((catalogoVeiculos.find(v=>v.id===preferido)?.nome??'Veículo')+' equipado para circular no bairro.')
}
$('montar').onclick=toggleMontaria;
$('conversa').onclick=()=>{if(pessoa&&!prova.ativa)note(pessoa.nome+': '+pessoa.texto)};
$('cancelar-prova').onclick=()=>encerrarProva('Corrida cancelada. Seu recorde não mudou.');
function iniciarProva(){
 if(!perto(p,partida,1.8)){ir({...partida,yaw:0});note('Chegue à largada e abra o mapa para começar.');return}
 map.close();canvas.focus({preventScroll:true});
 stop();used();montado=null;
 if(prova.iniciar(p,performance.now())){ $('prova').hidden=false;mensagem('prova-situacao','Prova a pé · portal 1/3');mensagem('prova-relogio','0 s');note('Atravesse os três portais. Siga o arco dourado.') }
}
function clear(){
 keys.clear();drag=null;joy=null;sx=sz=0;prev=null;$('polegar').style.transform='none';stop()
}
function resize(){
 const [w,h]=res.tamanho(innerWidth,innerHeight,devicePixelRatio||1,eco);
 if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
 dirty=false;
}
function look(dx,dy){
 if(!Number.isFinite(dx)||!Number.isFinite(dy))return;
 const k=1/max(285,innerWidth*.5,min(innerWidth,innerHeight));
 p.yaw+=2*dx*k;p.pitch=limit(p.pitch-1.6*dy*k,-.77,.77);heading=null;used();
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
 if(!fine.matches||document.hidden||map.open)return;
 canvas.focus();state('pedido');
 try{
   if(!canvas.requestPointerLock||!document.exitPointerLock)return fallback();
   canvas.requestPointerLock()?.catch(fallback)
 }catch{fallback()}
}
$('mouse').onclick=toggleMouse;
document.addEventListener('pointerlockchange',()=>{
 if(locked()){
   if(!mouse||map.open||document.hidden)return release();
   state('livre');note('Olhe com o mouse. Esc para liberar.')
 }else if(mouse==='livre')state('')
});
document.addEventListener('pointerlockerror',fallback);
document.addEventListener('mousemove',e=>{if(mouse==='livre'&&locked())look(e.movementX,e.movementY)});
document.addEventListener('pointerdown',e=>{if(mouse&&e.pointerType==='touch')release()},true);
function go(q,yaw=null){
 path=route(p,q);heading=yaw;
 if(!path.length){note('Escolha um ponto livre no piso.');return}
 used();
}
const destinos=[...pontos,{id:'estacao',x:0,z:-22,yaw:Math.PI}];
function ir(q){
 map.close();canvas.focus({preventScroll:true});targetPitch=q.pitch||0;
 go(q,p.reduzido?null:q.yaw);
}
function tap(e,center=false){
 if(!r.f||joy!==null||keys.size)return;
 const rect=canvas.getBoundingClientRect();
 const x=center?r.hx:(e.clientX-rect.left)*r.w/rect.width,y=center?r.hy:(e.clientY-rect.top)*r.h/rect.height;
 // Os dois letreiros e a roda também são alvos; o chão mantém o toque livre.
 if(!prova.ativa)for(const [n,u,v,w,a,b] of [[0,-9.6,3.1,-14.2,5.2,1.1],[1,9.6,3.1,.8,5.2,1.1],[2,0,10.3,31,8.6,8.6]]){
   const pt=r.ponto(u,v,w);
   if(!pt||r.Z>=w||abs(x-pt[0])>pt[2]*a||abs(y-pt[1])>pt[2]*b)continue;
   if(n===2&&!canSee({x:r.X,z:r.Z},{x:u,z:w}))continue;
   ir(pontos[n]);return
 }
 const q=r.chao(x,y);
 if(!q||abs(q.x)>22.6||abs(q.z)>28.6){note('Toque no chão ou escolha um destino no Mapa.');return}
 q.x=limit(q.x,-22,22);q.z=limit(q.z,-28,28);go(q)
}
canvas.onpointerdown=e=>{
 prev=null;if(locked()||drag||e.button!==0||map.open)return;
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
function axis(e){
 if(joy!==e.pointerId)return;
 const box=stick.getBoundingClientRect(),rad=box.width*.32;
 const x=e.clientX-box.left-box.width*.5,y=e.clientY-box.top-box.height*.5;
 const d=max(rad,hypot(x,y));sx=x/d;sz=-y/d;
 $('polegar').style.transform='translate('+(sx*rad)+'px,'+(-sz*rad)+'px)';
}
stick.onpointerdown=e=>{
 if(joy!==null||e.button!==0)return;
 e.preventDefault();used();stop();joy=e.pointerId;stick.setPointerCapture(joy);axis(e)
};
stick.onpointermove=axis;
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
 if(joy===e.pointerId){sx=sz=0;joy=null;$('polegar').style.transform='none'}
};
$('camera').onclick=()=>{
 first=!first;$('camera').setAttribute('aria-pressed',String(first));
 $('camera').setAttribute('aria-label',first?'Visão em terceira pessoa':'Visão em primeira pessoa');
 p.pitch=0;note(first?'Primeira pessoa':'Terceira pessoa');
};
$('eco').checked=eco;$('eco').onchange=e=>{eco=e.target.checked;dirty=true};
$('reduzir').checked=p.reduzido;$('reduzir').onchange=e=>{p.reduzido=e.target.checked;try{sessionStorage.setItem(motion,p.reduzido?'1':'0')}catch{}};
function mix(paused=false){
 const radioX=9.6-p.x,radioZ=6.2-p.z,cafeX=-9.6-p.x,cafeZ=-8.5-p.z;
 const distancia=(x,z)=>limit(1.23-hypot(x,z)/11,0,1);
 const left=(x,z)=>limit((x*cos(p.yaw)-z*sin(p.yaw))/max(2,hypot(x,z)),-1,1);
 window.RailAudio?.update({scene:'bairro',walking:p.walk>.12&&!montado,paused:paused||map.open||document.hidden,
   club:distancia(radioX,radioZ),pan:left(radioX,radioZ),cafe:distancia(cafeX,cafeZ),
   cafePan:left(cafeX,cafeZ),trem:distancia(0,-30-p.z),tremPan:sin(p.yaw)})
}
function painel(){
 const recorde=saldo().recorde;
 mensagem('titulo-local',recorde?'ÂMBAR · '+recorde.medalha.toUpperCase():'EXPLORANDO');
 mensagem('recorde-ambar', (recorde?'Melhor marca local: '+(recorde.ms/1000).toFixed(3).replace('.',',')+' s · '+recorde.medalha+'. ':'Corrida a pé, três portais. ')+'Abrir o mapa interrompe uma prova em andamento.');
 mensagem('largada',perto(p,partida,1.8)?'Começar corrida a pé':'Corrida Âmbar · ir à largada');
 const n=pontos.filter((q,i)=>p.luzes&(1<<i)).length;
 $('conta').textContent=n===3?'Roda acesa · 3/3':'Acenda a roda · '+n+'/3';
 if(n===3)$('missao').textContent='A roda está acesa! Vá ao cais para ver o reflexo das luzes no céu.';
 pontos.forEach((q,i)=>{
   const ativo=!!(p.luzes&(1<<i));
   $('lampadas').children[i].classList.toggle('acesa',ativo);
   $(q.id).dataset.ativo=String(ativo);
   $(q.id).querySelector('em').textContent=(ativo?'✓ ':'')+Math.round(hypot(q.x-p.x,q.z-p.z))+' m'
 })
}
painel();
$('luzes').onclick=$('rotas').onclick=()=>{encerrarProva('Corrida interrompida ao abrir o mapa.');release();clear();painel();map.showModal();mix(true)};
$('garagem').onclick=()=>ir({...partida,yaw:0});
$('largada').onclick=iniciarProva;
$('fim').onclick=()=>map.close();
map.onclose=()=>{mix();canvas.focus({preventScroll:true});last=0};
for(const q of destinos)$(q.id).onclick=()=>ir(q);
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||map.open)return;
 if(e.code==='Escape'||e.code==='Tab'){if(mouse)release();stop();return}
 if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){
   e.preventDefault();stop();keys.add(e.code);used();return
 }
 if(e.repeat)return;
 if(e.code==='KeyM')toggleMouse();
 if(e.code==='KeyV')$('camera').click();
 if(e.code==='KeyT'||e.code==='KeyP')$('rotas').click();
 if(e.code==='KeyR'){stop();p.pitch=p.yaw=0}
 if(e.code==='KeyE'&&!prova.ativa){if(pessoa)$('conversa').click();else toggleMontaria()}
});
document.addEventListener('keyup',e=>keys.delete(e.code));
const has=k=>Number(keys.has(k));
function simulate(dt){
 const turn=has('ArrowRight')-has('ArrowLeft'),tilt=has('ArrowUp')-has('ArrowDown');
 p.yaw+=turn*dt*1.91;p.pitch=limit(p.pitch+tilt*dt*1.48,-.77,.77);
 const dx=sx+has('KeyD')-has('KeyA'),dz=sz+has('KeyW')-has('KeyS');
 const step=dt*(montado&&!prova.ativa?(montado==='volta'?8.8:7.1):5.35),oldX=p.x,oldZ=p.z;
 if(heading!==null&&!p.reduzido)p.pitch+=((path.length>1?0:targetPitch)-p.pitch)*(p.reduzido?1:min(1,2.3*dt));
 if(path.length){
   const q=path[0],vx=q.x-p.x,vz=q.z-p.z,d=hypot(vx,vz),h=atan2(vx,vz);
   if(d<=step){p.x=q.x;p.z=q.z;path.shift()}
   else {p.x+=step*vx/d;p.z+=step*vz/d}
   if(heading!==null&&!p.reduzido){
     const goal=path.length===1&&d<2?heading:h;
     p.yaw+=atan2(sin(goal-p.yaw),cos(goal-p.yaw))*min(1,3.2*dt)
   }
 }else if(heading!==null){
   const dif=atan2(sin(heading-p.yaw),cos(heading-p.yaw));
   if(p.reduzido){heading=null}
   else if(abs(dif)<.01){p.yaw=heading;heading=null}
   else p.yaw+=dif*min(1,3.2*dt);
 }else if(dx||dz){
   const k=step/max(1,hypot(dx,dz));
   move(p,k*(dx*cos(p.yaw)+dz*sin(p.yaw)),k*(dz*cos(p.yaw)-dx*sin(p.yaw)));
 }
 const walk=hypot(p.x-oldX,p.z-oldZ)/max(.0001,step);
 p.walk+=(walk-p.walk)*min(1,dt*14);
 const h=walk>.01?atan2(p.x-oldX,p.z-oldZ):p.yaw;
 angle+=atan2(sin(h-angle),cos(h-angle))*min(1,dt*13);
 if(!p.reduzido)p.t+=dt;
}
function hud(){
 let zona='Estação Âmbar';
 pontos.forEach((q,i)=>{
   const perto=i===2?abs(p.x)<=4.5&&p.z>=16:hypot(p.x-q.x,p.z-q.z)<2.6;
   if(!perto)return;
   zona=q.nome;
   const bit=1<<i;
   if(p.luzes&bit)return;
   ler();p.luzes|=bit;
   try{localStorage.setItem(save,String(p.luzes))}catch{$('guardar').textContent='As luzes só ficam acesas nesta visita.'}
   painel();note(p.luzes===7?'A roda se acendeu! Veja o céu sobre o cais.':q.texto)
 });
 const garagem=perto(p,partida,3.4);
 if(garagem&&!visitouGaragem){
  visitouGaragem=true;const bonus=marcarPonto('oficina');if(bonus)note('+'+bonus+' créditos · você achou a Garagem Âmbar.');
 }
 if(garagem&&zona==='Estação Âmbar')zona='Garagem Âmbar';
 pessoa=pessoaPerto(p);
 ocultar('conversa',!pessoa||prova.ativa);
 if(pessoa)mensagem('conversa','Conversar com '+pessoa.nome);
 ocultar('garagem-porta',!garagem||prova.ativa);
 ocultar('montar',!(montado||garagem&&preferido)||prova.ativa);
 mensagem('montar',montado?'Desmontar':'Montar');
 if($('zona').textContent!==zona)$('zona').textContent=zona
}
function player(q,local){
 const x=q.x,z=q.z;
 if(!r.visivel(x,1,z,1.15)||hypot(r.X-x,r.Z-z)<.56)return;
 const a=[];
 for(let i=0;i<16;i++)a.push([x+.38*cos(i*tau/16),.025,z+.28*sin(i*tau/16)]);
 if(!montado)r.piso(a,'#02091996');
 if(montado)veiculo(r,q,montado,p.t,eco);else avatar(r,q,p.t,true,eco);
 if(item==='lanterna'){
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
function etapa(ms){
 if(!prova.ativa)return;
 mensagem('prova-relogio',prova.segundos(ms)+' s');
 const feito=prova.passo(p,ms);if(!feito)return;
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
function frame(ms){
 if(document.hidden)return;
 raf=requestAnimationFrame(frame);
 if(map.open&&!dirty)return;
 const active=keys.size||drag||joy!==null||path.length||mouse||heading!==null||p.walk>.01||prova.ativa;
 if(!dirty&&last&&ms-last<(active?(eco?25:13):p.reduzido?99:eco?63:39))return;
 const dt=last?limit((ms-last)/1000,0,.1):.016;last=ms;
 if(dirty)resize();
 if(!map.open){simulate(dt);etapa(ms);hud();mix()}
 const start=performance.now(),d=first?0:boom(p);
 r.start(p,d,eco);
 world(r,p,path[path.length-1]);
 vida(r,p,eco);exposicao(r,p,eco);arco();
 if(d)player({...p,yaw:angle},true);
 r.flush();
 dirty=res.medir(performance.now()-start,ms,!!active)
}
function rest(){
 encerrarProva('Corrida interrompida ao sair da cena.');
 cancelAnimationFrame(raf);last=0;release();clear();mix(true)
}
function run(){cancelAnimationFrame(raf);last=0;dirty=true;if(!document.hidden)raf=requestAnimationFrame(frame)}
addEventListener('resize',()=>{dirty=true;prev=null});
addEventListener('blur',()=>{clear();release();mix(true)});
document.addEventListener('visibilitychange',()=>document.hidden?rest():run());
addEventListener('pagehide',rest);
addEventListener('pageshow',()=>{try{if(sessionStorage.getItem(motion)!==null)p.reduzido=$('reduzir').checked=sessionStorage.getItem(motion)==='1'}catch{}item=objetoDaLoja();preferido=veiculoAtivo();if(montado!==preferido)montado=null;p.perfil=perfilAtual();ler();painel();run()});
run();
