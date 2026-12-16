// Rota 07. O relógio só existe após uma escolha explícita e começa
// na Passarela, nunca durante a viagem nem na aproximação à largada.
import {CAIS,PRACA,LINHA,clamp} from './percurso.js';
const CHAVE='lumen.rota07.ms.v1';
const pontos=[
 {x:-8,z:-133,nome:'Passarela',ir:'Ir à passarela',ligar:'Ligar placas',feito:'Placas ligadas. Siga para a praça.'},
 {x:-8,z:-151,nome:'Praça da Vazante',ir:'Ir à praça',ligar:'Acender a praça',feito:'A praça acendeu. Falta o mirante.'},
 {x:-26,z:-162,nome:'Mirante do Canal',ir:'Ir ao mirante',ligar:'Enviar sinal',feito:'Sinal enviado! Rede da Vazante ligada.'}
];
const {atan2,hypot,cos,sin,max,min,round,PI}=Math;
const dist=(p,a)=>hypot(a.x-p.x,a.z-p.z);
const ang=(p,a)=>atan2(a.x-p.x,p.z-a.z);
const perto=(p,a)=>dist(p,a)<=2.55;
// Mesma visibilidade na pintura e no toque, inclusive perto da curva.
function visivel(p,i){
 const d=dist(p,pontos[i]);
 return d>=.7&&d<=39&&!(i===2&&p.z>PRACA+1.5)&&!(i===0&&p.x< -15&&p.z<PRACA)
}
const texto=(el,v)=>{if(el.textContent!==v)el.textContent=v};
const dois=n=>String(n).padStart(2,'0');
function marca(ms,precisa=false){
 const cs=Math.floor(ms/10);
 return dois(Math.floor(cs/6000))+':'+dois(Math.floor(cs/100)%60)+','+
   (precisa?dois(cs%100):Math.floor(cs/10)%10)
}

// Projetor de rua: aro de indução no piso e lâmina de luz, sem colisão
// física ou textura externa. O círculo é projetado no chão, não na HUD.
const aro=pontos.map(({x,z})=>Array.from({length:17},(_,j)=>{
 const a=PI*j/8;return [x+.57*cos(a),.036,z+.57*sin(a)]
}));
function baliza(c,r,t,p,i,proxima){
 const a=pontos[i],d=dist(p,a);
 if(!visivel(p,i))return;
 const q=r.ponto(a.x,1.63,a.z);
 if(!q||q[0]<-q[2]||q[0]>r.W+q[2]||q[1]<-q[2]||q[1]>r.H+q[2]||q[2]>r.F*1.5)return;
 const ativa=i===proxima,ligada=i<proxima;
 const cor=ativa?'#ffd18b':ligada?'#7cfff1':'#9cbcd2';
 const pulso=ativa&&!p.reduzido?.5+.5*sin(t*3.8):.6;
 const [u,v,k]=q;
 c.save();
 c.globalAlpha=clamp((d-.7)*1.7,0,1);
 if(d<14){
   r.linha(aro[i],cor+'ad',.023,.8);
   r.luz(a.x,.04,a.z,2.2,cor,.51,.32);
 }
 r.linha([[a.x,.045,a.z],[a.x,1.52,a.z]],cor+'c7',.018,1);
 if(ativa||ligada)r.luz(a.x,1.63,a.z,2.36,cor,.52+.24*pulso,.94);
 c.translate(u,v);
 const escala=clamp(k*.0082,ativa?.32:.15,2.3);
 c.scale(escala,escala);
 c.beginPath();c.moveTo(-42,-25);c.lineTo(-31,-36);c.lineTo(42,-36);
 c.lineTo(42,25);c.lineTo(31,36);c.lineTo(-42,36);c.closePath();
 c.fillStyle='#051422ee';c.fill();c.strokeStyle=cor;c.lineWidth=2.8;c.stroke();
 c.fillStyle=cor;c.font='bold 41px monospace';c.textAlign='center';c.textBaseline='middle';
 c.fillText(ligada?'OK':'0'+(i+1),0,0);
 for(let j=0;j<3;j++){
   c.fillStyle=j<=i?cor:'#415164';c.fillRect(-27+19*j,23,16,3)
 }
 if(ativa){
   c.translate(0,48+4*pulso);c.beginPath();c.moveTo(-12,0);c.lineTo(0,8);c.lineTo(12,0);
   c.lineWidth=4;c.stroke();
 }
 c.restore();
}
export function criarDesafio(p,$,nav,som,avisar){
 let livre=p.reles,tentativa=-1,inicio=0,pausa=null,ultimo=0,melhor=0,recorde=false,local=true;
 let guia=null,diferenca='';
 const botao=$('rota07'),seta=$('orientacao'),relogio=$('cronometro');
 const agora=()=>performance.now();
 function ler(){
   try{
     const v=Number(localStorage.getItem(CHAVE));
     return Number.isSafeInteger(v)&&v>0?v:0
   }catch{local=false;return 0}
 }
 melhor=ler();
 const emRua=()=>p.modo==='rua'&&p.estacao===1;
 const ativo=()=>tentativa>=0;
 const indice=()=>ativo()?tentativa:livre;
 const tempo=()=>tentativa>0?max(0,(pausa??agora())-inicio):0;
 const naRota=()=>emRua()&&(p.alvo==='rota'||ativo());
 const estufa=()=>emRua()&&p.z>=CAIS&&!ativo();
 const lugar=()=>p.z>=CAIS?'Mercado':p.z>PRACA?'Passarela':p.x< -18?'Mirante':'Vazante';
 p.desenharRele=(c,r,t)=>{
   if(!emRua())return;
   for(let i=pontos.length-1;i>=0;i--)baliza(c,r,t,p,i,indice());
 };
 function pausar(sim){
   if(tentativa<=0)return;
   if(sim&&pausa===null)pausa=agora();
   if(!sim&&pausa!==null){inicio+=agora()-pausa;pausa=null}
 }
 function cancelar(){
   tentativa=-1;pausa=null;guia=null;
   avisar('Desafio encerrado. Passeio livre.')
 }
 function preparar(comTempo){
   if(!emRua())return;
   if(comTempo)tentativa=0;
   else{tentativa=-1;livre=0}
   pausa=null;guia=null;
   avisar(comTempo?'O tempo começa ao ligar o primeiro relé.':'Passeio livre. Siga até a passarela.')
 }
 function concluir(){
   ultimo=max(10,round(tempo()/10)*10);
   tentativa=-1;pausa=null;
   const salvo=ler();
   if(salvo&&(!melhor||salvo<melhor))melhor=salvo;
   recorde=!melhor||ultimo<melhor;
   const delta=(Math.abs(ultimo-melhor)/1000).toFixed(2).replace('.',',')+' s';
   diferenca=!melhor?'':recorde?'Você melhorou '+delta+'. ':ultimo===melhor?'Empate com seu recorde. ':'Faltaram '+delta+' para empatar. ';
   if(recorde){
     melhor=ultimo;
     try{localStorage.setItem(CHAVE,String(melhor))}catch{local=false}
   }
   avisar((recorde?'Recorde pessoal! ':'Rede ligada! ')+marca(ultimo,true));
 }
 function painel(){
   const n=indice(),previa=!emRua();
   $('mapa').toggleAttribute('hidden',!previa);
   $('roteiro').firstElementChild.scrollTop=0;
   $('rede').textContent=previa?'Mapa da linha 07':ativo()?'Desafio de tempo':ultimo?'Seu tempo':'Luzes do canal';
   $('briefing').textContent=previa?'Pegue o bonde até o Mercado. De lá, atravesse a passarela para religar a rede da Vazante.':ativo()?
    (tentativa?'Tempo pausado. Siga a seta e ative os relés em ordem.':'Ligue as placas na passarela para iniciar o relógio.'):
    'A chuva derrubou a rede. Vá até cada relé e toque para ligá-lo. No desafio opcional, o tempo vai do primeiro ao último sinal.';
   for(let i=0;i<3;i++)$('elo'+i).textContent=i<n?'✓':'0'+(i+1);
   $('resultado').hidden=previa||(!melhor&&tentativa<=0);
   $('resultado').textContent=(tentativa>0?'Agora: '+marca(tempo(),true)+' · ':ultimo&&!ativo()?'Último: '+marca(ultimo,true)+' · ':'')+
     (melhor?'Recorde pessoal: '+marca(melhor,true)+'. ':'')+(!ativo()?diferenca:'')+(local?'Só neste navegador.':'Só nesta visita.');
   $('retomar').textContent=ativo()?'Continuar desafio':'Voltar ao passeio';
   $('iniciar').hidden=previa||ativo();$('encerrar').hidden=!ativo();
   $('refazer').hidden=previa||ativo()||n!==3;
   $('partilhar').hidden=previa||ativo()||!melhor;
   $('copia').hidden=true;
 }
 async function partilhar(){
   if(!melhor)return;
   const msg='Rota 07 · Sinal Zero. Liguei a rede da Vazante em '+marca(melhor,true)+'. Qual é o seu tempo?';
   // Edição pública: use o endereço fixo, nunca a origem da aba ou dados da conta.
   const url='https://aigodsend15-ship-it.github.io/sinal-zero/';
   const convite=msg+'\n'+url;
   let saida=convite;
   if(typeof navigator.share==='function'){
     try{await navigator.share({text:msg,url});return}
     catch(e){if(e?.name==='AbortError')return}
   }
   if(typeof navigator.clipboard?.writeText==='function'){
     try{await navigator.clipboard.writeText(convite);saida='Recorde copiado. '+convite}
     catch{}
   }
   $('copia').textContent=saida;$('copia').hidden=false;
   $('copia').scrollIntoView({block:'nearest'})
 }
 function painelRua(){
   if(ativo()&&!emRua())cancelar();
   const mostrar=emRua();
   if(botao.hidden===mostrar)botao.hidden=!mostrar;
   if(!mostrar)return;
   if(!nav.ativa())guia=null;
   const n=indice(),a=pontos[n];
   const apontar=guia==='bonde'?nav.proximo():a;
   if(seta.style.display!==(apontar?'':'none'))seta.style.display=apontar?'':'none';
   if(apontar){
     const direcao=round((ang(p,apontar)-p.yaw)*180/PI);
     const v='rotate('+direcao+'deg)';if(seta.style.transform!==v)seta.style.transform=v;
   }
   texto($('etapa'),'ROTA 07  ·  '+n+'/3');
   texto($('destino'),guia==='bonde'?'Até o bonde':a?a.nome+' · '+round(dist(p,a))+' m':'Rede ligada');
   texto(relogio,ativo()?tentativa?marca(tempo()):'Largada':ultimo&&n===3?marca(ultimo,true):'Desafio ›')
 }
 function comando(){
   const a=pontos[indice()];
   if(!a)return ultimo?'Ver resultado':'Desafio de tempo';
   if(perto(p,a))return tentativa===0?'Iniciar tempo':a.ligar;
   return guia==='rele'&&nav.ativa()?'Parar caminhada':a.ir
 }
 function voltar(){
   return ativo()?'Encerrar desafio':guia==='bonde'&&nav.ativa()?'Parar caminhada':'Voltar ao bonde'
 }
 function apontar(a=pontos[indice()]){
   if(!a||!naRota())return false;
   if(dist(p,a)>.1){p.yaw=ang(p,a);p.pitch=0}
   return true
 }
 function ir(x,z,tipo){
   if(!nav.ir(x,z)){avisar('Aproxime-se pelo piso da passarela.');return}
   guia=tipo;
   // Apenas um enquadramento, solicitado pelo botão. O olhar volta
   // imediatamente ao jogador, inclusive no meio de uma caminhada.
   apontar(nav.proximo())
 }
 function agir(secundaria,abrir){
   const andando=nav.ativa()?guia:null;
   nav.cancelar();guia=null;
   if(secundaria){
     if(ativo())cancelar();
     else if(andando!=='bonde')ir(-3.3,-LINHA,'bonde');
     return;
   }
   const i=indice(),a=pontos[i];
   if(!a){abrir();return}
   if(!perto(p,a)){
     if(andando==='rele')return;
     // Pare antes da lâmina para ler a placa à altura dos olhos.
     const d=dist(p,a);
     ir(a.x+(p.x-a.x)*2/d,a.z+(p.z-a.z)*2/d,'rele');
     return
   }
   som.sinal?.();
   if(tentativa===0)inicio=agora();
   livre=max(livre,i+1);p.reles=max(p.reles,livre);
   if(ativo())tentativa++;
   if(tentativa===3){concluir();return}
   avisar(a.feito)
 }
 function tocar(r,x,y,kx,ky){
   const a=pontos[indice()];
   if(!naRota()||!a||!visivel(p,indice()))return false;
   const q=r.ponto(a.x,1.63,a.z);
   return q&&q[2]<=r.F*1.5&&Math.abs(q[0]-x)<max(21*kx,min(q[2]*.36,98))&&
      Math.abs(q[1]-y)<max(21*ky,min(q[2]*.35,91))
 }
 return {ativo,emRua,naRota,estufa,lugar,pausar,cancelar,preparar,painel,partilhar,painelRua,comando,voltar,apontar,agir,tocar,
   soltar:()=>{guia=null}}
}
