import {torre} from './vertical.js?v=84c519bd758b42';
import {desenharTorre} from './vertical-vista.js?v=84c519bd758b42';
const {abs,atan2,sin,cos,hypot,min,max}=Math;
const nomes=['Servir café','Abrir a flor','Olhar a cidade'];
const descr=['Grãos da serra · sem custo','Estufa de flores noturnas','Janela panorâmica'];
const $=id=>document.getElementById(id);
// Wait for the first outdoor frame before creating a D1-backed guest presence.
// No indoor position, even the entrance X/Z, is sent to that service.
export function presencaExterna(criar){
 let real=null,cache={nick:'Visitante',skin:'veloz-ciano'};
 for(const [storage,key] of [['sessionStorage','sz.pages.beta.me'],['localStorage','sz.pages.beta.prefs']]){
   try{
     const raw=window[storage].getItem(key);
     if(!raw||raw.length>512)continue;
     const saved=JSON.parse(raw);
     if(typeof saved?.nick!=='string'||!/^[\p{L}\p{Nd} ._-]{2,20}$/u.test(saved.nick)||!/[\p{L}\p{Nd}]/u.test(saved.nick)||
       typeof saved?.skin!=='string'||!/^(veloz|prisma|orbita)-(ciano|iris|brasa|ouro)$/.test(saved.skin))continue;
     cache={nick:saved.nick,skin:saved.skin};break
   }catch{}
 }
 const vazio=Object.freeze([]);
 return {
   get peers(){return real?.peers??vazio},get me(){return real?.me??cache},
   praca(ativa){if(ativa&&!real)real=criar();real?.praca(ativa)},
   update(...args){real?.update(...args)},destroy(){real?.destroy()}
 }
}
export function orla({p,net,r,map,control,note,used,mensagem,ocultar,ir}){
 const t=torre();t.start(p);
 let caminho=[],acao=null,rumo=null;
 const anular=()=>{caminho=[];acao=null;rumo=null};
 function andar(q,chegou=null){
   anular();p.lente=false;
   caminho=t.route(p,q);
   if(!caminho.length){note('Escolha um ponto livre no seu andar.');return false}
   acao=chegou;used();return true
 }
 function atividade(){
   if(t.andar===0){
     p.xicara=!p.xicara;note(p.xicara?'Seu café chegou. Leva canela e casca de laranja.':'A xícara voltou ao balcão.')
   }else if(t.andar===1){
     p.flores=!p.flores;p.floresEm=p.t;note(p.flores?'As flores da noite se abriram.':'As flores voltaram a descansar.')
   }else{
     p.lente=!p.lente;note(p.lente?'Olhe em volta. Ande para guardar a lente.':'Lente guardada.')
   }
 }
 function andarAte(dest){
   if(t.aqui(p))return t.toggle(p,dest);
   andar({...t.cabine,nome:'Elevador'},()=>t.toggle(p,dest))
 }
 function andarEscada(dir){
   const a=dir===1?t.subir:t.descer,b=dir===1?-10.9:-1.09;
   if(!a)return;
   andar({...a,nome:'Escadaria'},()=>{
     caminho=[t.global({x:3.15,z:b,nome:'Escadaria'})];
     acao=()=>note(t.andarNome)
   })
 }
 function executar(id,fn){
   $(id).onclick=()=>{map.close();used();fn()}
 }
 for(let i=0;i<3;i++)executar('piso-'+i,()=>andarAte(i));
 executar('orla-subir',()=>andarEscada(1));
 executar('orla-descer',()=>andarEscada(-1));
 executar('orla-visita',()=>andar(t.alvo,()=>{
   if(!p.reduzido){rumo=[Math.PI,-Math.PI*.5,0][t.andar]}
   atividade()
 }));
 executar('orla-sair',()=>andar(t.saida));
 $('volta-orla').onclick=()=>ir({...t.frente,yaw:Math.PI});
 const andando=()=>caminho.length>0||rumo!==null;
 const acaoAtual=()=>t.andar===0?(p.xicara?'Devolver xícara':nomes[0]):t.andar===1?(p.flores?'Fechar a flor':nomes[1]):p.lente?'Guardar lente':nomes[2];
 function painel(inativa){
   const local=t.dentro;
   map.dataset.orla=local?'sim':'nao';
   ocultar('ir-orla',local||inativa);
   ocultar('orla-painel',!local);
   if(!local)return;
   mensagem('orla-nome',t.andarNome);
   mensagem('orla-info',t.bloqueado?'Elevador em movimento. Feche para seguir.':t.escada!==null?'Use o controle para subir ou descer.':'Escolha um andar. Seu personagem vai a pé até o elevador.');
   const parado=!t.bloqueado&&t.escada===null;
   for(const id of ['orla-andar','orla-lugares','orla-degraus'])ocultar(id,!parado);
   for(let i=0;i<3;i++){
     const btn=$('piso-'+i);btn.disabled=i===t.andar;
     btn.setAttribute('aria-current',btn.disabled?'location':'false');
   }
   ocultar('orla-subir',!t.subir);
   ocultar('orla-descer',!t.descer);
   ocultar('orla-sair',t.andar!==0);
   mensagem('orla-detalhe',descr[t.andar]);mensagem('orla-ato',acaoAtual())
 }
 function clicar(){
   if(!t.dentro)return false;
   if(t.label(p)===t.alvo.nome){atividade();return true}
   $('rotas').click();return true
 }
 function hud(){
   for(const id of ['pessoas','online','mesa','conversa','feira','via-rapida','montar','garagem-porta'])ocultar(id,true);
   ocultar('ritmo',false);
   mensagem('ritmo',p.altura.toFixed(1).replace('.',',')+' m');
   mensagem('zona',t.andarNome);mensagem('nick',net.me?.nick??'Visitante');
   ocultar('viagem',t.bloqueado||t.escada!==null||andando());
   mensagem('viagem',t.label(p)===t.alvo.nome?acaoAtual():t.aqui(p)?'Escolher andar':'Explorar torre');
   control.update({goal:caminho.at(-1),riding:null,prova:false,zone:t.andarNome})
 }
 function step(dt,dx,dz){
   if(dx||dz){anular();p.lente=false}
   if(t.elevador){
     t.step(p,dt);
     if(!t.bloqueado){
       note(t.andarNome);
       andar({...t.entrada,nome:'Saguão'})
     }
     return
   }
   if(!caminho.length){
     if(rumo!==null){
       const a=atan2(sin(rumo-p.yaw),cos(rumo-p.yaw));
       p.yaw+=a*min(1,dt*4);p.faceAngle=p.yaw;p.pitch+=(-.1-p.pitch)*min(1,dt*3.5);
       if(abs(a)<.02)rumo=null
     }
     t.step(p,dt,{dx,dz});return
   }
   const q=caminho[0],u=q.x-p.x,v=q.z-p.z,d=hypot(u,v);
   const k=min(1,dt*2.94*control.speed()/max(.00001,d));
   t.move(p,u*k,v*k);
   if(!t.dentro){anular();note('Mirante Zero · Você chegou à praça.');return}
   if(d>.001){
     p.faceAngle=atan2(u,v);p.walk+=min(1,dt*12)*(1-p.walk)
   }
   const atual=hypot(q.x-p.x,q.z-p.z);
   if(atual<.001){
     caminho.shift();
     if(!caminho.length){const fn=acao;acao=null;fn?.()}
   }else if(atual>=d-.000001&&dt>0){
     anular();note('Caminho bloqueado. Escolha outro ponto.')
   }
 }
 function tocar(d,x,y){
   if(!t.dentro)return false;
   if(!t.bloqueado&&t.escada===null){
     const q=t.chao(r,p,d,x,y);
     if(q)andar(q);
     else note('Toque no chão ou abra Destinos.')
   }
   return true
 }
 function entrar(){
   if(t.dentro||!t.start(p,false))return false;
   p.lente=false;anular();net.praca(false);note('Café Orla · Abra Destinos para subir.');
   return true
 }
 function desenhar(d,eco){
   if(p.z>42)return;
   if(t.dentro)r.flush();
   r.start(t.local(p),d,eco);desenharTorre(r,t,p);
   r.start(p,d,eco)
 }
 return {t,anular,hud,painel,clicar,step,tocar,entrar,desenhar,
   get ocupada(){return t.bloqueado||andando()},
   get dentro(){return t.dentro}}
}
