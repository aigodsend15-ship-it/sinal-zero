// Escala métrica. A rua, a cabine e os dois cais compartilham o mesmo referencial.
export const LINHA = 112, ORLA = 14.35, EIXO = -1.84;
export const clamp = (x,a,b)=>Math.min(b,Math.max(a,x));
export const mistura = (a,b,t)=>a+(b-a)*t;
export const suave = t=>t*t*(3-2*t);
const h=Math.hypot, pi=Math.PI;
const cabeca = (a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const ang = (p,x,z)=>Math.atan2(x-p.x,p.z-z);
const alt = (p,x,y,z)=>Math.atan2(y-1.64,h(x-p.x,z-p.z));
export const maxX = estacao=>estacao ? -14.45 : -9.45;
export const nomes = ['Lumen','Mercado'];
// O piso une três retângulos. A mesma abertura rege controle analógico,
// caminhos por toque e o embarque assistido. Não há teleporte no viaduto.
export const CAIS=-LINHA-ORLA, PRACA=-146, FIM=-170;
const ESQ=-13, DIR=-4;
const esq=z=>z>=CAIS?-14.45:z<=PRACA?-30:ESQ;
const dir=z=>z>=CAIS?-2.02:z<=PRACA?-3:DIR;
export function pisoLivre(s,x,z){
 return s?z>=FIM&&z<=-LINHA+ORLA&&x>=esq(z)&&x<=dir(z)
         :Math.abs(z)<=ORLA&&x>=maxX(0)&&x<=-2.02;
}
export function travessia(p,q){
 if(!p.estacao||Math.max(p.z,q.z)<=PRACA||Math.min(p.z,q.z)>=CAIS||p.z===q.z)return [q];
 const via=[];
 for(const z of (p.z>q.z?[CAIS,PRACA]:[PRACA,CAIS])){
   if((z-p.z)*(z-q.z)>0)continue;
   // Atravessa a boca pelo ponto mais próximo da reta. A pequena folga
   // mantém ambos os pés dentro da ponte mesmo em quadros de 130 ms.
   const a=via.at(-1)||p;
   const x=mistura(a.x,q.x,(z-a.z)/(q.z-a.z));
   if(x<ESQ+.15||x>DIR-.15)via.push({x:clamp(x,ESQ+.35,DIR-.35),z:z+(z===CAIS?.18:-.18)});
 }
 return [...via,q];
}
const inicio={x:-8,z:-133,y:1.63},meio={x:-8,z:-151,y:1.63},fim={x:-26,z:-162,y:1.63};
export function criarPercurso(som={},reduzido=false){
 const p={flor:0,pulso:-20,estufa:null,x:-5.37,z:6,yaw:.495,pitch:.042,passo:0,vel:0,
   trem:0,porta:1,estacao:0,modo:'rua',interior:false,acao:'',alvo:'',
   viagem:0,marcha:0,reles:0,luz:0,reduzido,t:0,entrada:false,
   olha:false,andou:false,chegou:false};
 let trilha=[],fase=0,ultima=0,linhaOrigem=0,efeito=null,pe=0,enquadrar=null,duracao=0;
 function foco(){
   if(p.modo==='estufa')return {x:0,y:3,z:0};
   if(p.modo==='cabine')return {x:-1.8,z:p.trem,y:1.7};
   if(p.estacao&&p.modo==='rua'&&(p.x< -3.56||Math.abs(p.z-p.trem)>1.1)){
     if(p.z>=CAIS)return inicio;
     if(p.z>PRACA)return p.reles?meio:inicio;
     return p.reles>=2?fim:meio;
   }
   return {x:-1.72,z:p.trem,y:1.75};
 }
 function texto(){
   p.alvo=p.estacao&&p.modo==='rua'&&(p.x< -3.56||Math.abs(p.z-p.trem)>1.1)?'rota':'bonde';
   const dist=h(p.x-EIXO,p.z-p.trem);
   switch(p.modo){
    case 'estufa':p.alvo='arvore';p.acao=p.flor?'Chamar pétalas':'Fazer florescer';break;
    case 'rua':
      p.acao=p.alvo==='rota'?'Rota 07':dist>8?'Voltar ao bonde':'Entrar no bonde';break;
    case 'cabine':
      p.acao=p.chegou?'Descer '+(p.estacao?'no Mercado':'em Lumen'):(p.estacao?'Ir a Lumen':'Ir ao Mercado');break;
    case 'viagem':p.acao='';break;
    default:p.acao='';
   }
   return p.acao;
 }
 function evento(nome,...args){som[nome]?.(...args)}
 function mova(x,z,yaw,pitch=0,dur=0){
   const q=trilha.at(-1)||p,dist=h(x-q.x,z-q.z);
   dur=dur||Math.max(.22,dist/3.7);
   trilha.push({x,z,yaw,pitch,dur,de:{x:q.x,z:q.z}});
   enquadrar.dur+=dur;
 }
 function terminar(){
   if(!trilha.length&&efeito){const cb=efeito;efeito=null;cb();texto()}
 }
 function iniciar(modo,final){
   p.modo=modo;p.vel=0;trilha=[];fase=0;efeito=final;texto();
   enquadrar={yaw:p.yaw,pitch:p.pitch,t:0,dur:0};
 }
 function embarcou(){p.modo='cabine';p.interior=true;p.chegou=false;p.entrada=true;evento('board')}
 function embarcar(){
   iniciar('entrar',embarcou);
   if(p.x< -5.6&&Math.abs(p.z-p.trem)>2.4)mova(-5.3,p.z,ang(p,EIXO,p.trem));
   mova(-2.5,p.trem,pi/2,.016);
   mova(.02,p.trem,pi/2+.06,.145,.88);
 }
 function desembarcar(){
   iniciar('sair',()=>{p.modo='rua';p.chegou=false;p.interior=false;evento('board')});
   if(Math.abs(p.z-p.trem)>.65)mova(-.68,p.trem,-pi/2,.015);
   mova(-2.35,p.trem,-pi/2,.01,.84);
   mova(p.estacao?-6.2:-4.5,p.trem,p.estacao?-.115:-1.6,p.estacao?.048:.12,p.estacao?1.16:.78);
 }
 function chamar(){
   iniciar('encontrar',()=>{p.modo='rua'});
   const q={x:p.estacao?-3.28:-5.2,z:p.estacao?p.trem:p.trem+(p.z>p.trem?3:-3)};
   for(const v of travessia(p,q))mova(v.x,v.z,p.estacao?pi/2:p.z>p.trem?.85:pi-.85,.03);
 }
 function partir(){
   if(Math.abs(p.x+.1)>.85||Math.abs(p.z-p.trem)>1){
     iniciar('sentar',viajar);mova(-.02,p.trem,pi/2+.05,.055);return;
   }
   viajar();
 }
 function viajar(){
   linhaOrigem=p.estacao;p.modo='viagem';p.viagem=0;p.interior=true;
   // A velocidade é definida na partida; mudar conforto em trânsito nunca
   // retrocede o veículo nem reabre os painéis de uma porta já fechada.
   duracao=p.reduzido?3.6:9.8;
   ultima=0;fase=0;evento('door',false);
 }
 function estufa(){
   if(p.modo==='estufa'){
     Object.assign(p,p.estufa,{estufa:null,modo:'rua',vel:0});
     evento('estufa',false);
   }else if(p.modo==='rua'&&p.estacao===1){
     const {x,z,pitch,yaw}=p;
     p.estufa={x,z,yaw,pitch};
     Object.assign(p,{x:0,z:8.75,yaw:0,pitch:.157,vel:0,modo:'estufa'});
     evento('estufa',true);
   }
   texto();
 }
 function agir(secundaria=false){
   if(p.modo==='estufa'){
     if(p.t-p.pulso<.55)return;
     if(!p.flor)p.flor=p.t||.00001;
     p.pulso=p.t;evento('flor');texto();return
   }
   if(p.modo==='rua'){
     const alvo=secundaria?'bonde':p.alvo;
     if(alvo==='rota')recentrar();
     else if(h(p.x-EIXO,p.z-p.trem)>8)chamar();else embarcar();
   }else if(p.modo==='cabine'){
     if(p.chegou!==secundaria)desembarcar();else partir();
   }
   texto();
 }
 function andar(dx,dz){
   let x=p.x+dx,z=p.z+dz;
   if(p.modo==='estufa'){
     // O caminho é um anel sólido entre a água e os canteiros.
     const raio=h(x,z)||1,f=clamp(raio,2.42,9.37)/raio;
     p.x=x*f;p.z=z*f;return
   }
   const encontraVao=p.porta>.97&&p.x> -2.02&&p.x< -1.19;
   if(encontraVao)z=clamp(z,p.trem-.89,p.trem+.89);
   const abertura=p.porta>.97&&(encontraVao||Math.abs(z-p.trem)<.89);
   if(p.interior&&p.modo==='viagem'){
     x=clamp(x,-1.18,1.18);z=clamp(z,p.trem-3.45,p.trem+3.45);
   }else if(p.interior){
     if(!abertura)x=Math.max(x,-1.19);
     else if(x< EIXO){p.interior=false;p.chegou=false;p.modo='rua';evento('board')}
     x=Math.min(x,1.18);z=clamp(z,p.trem-3.45,p.trem+3.45);
   }else{
     if(p.estacao){
       // A componente tangente desliza ao longo do guarda-corpo.
       x=clamp(x,esq(p.z),p.z>=CAIS?1:dir(p.z));
       if(x<ESQ||x>DIR)z=p.z<=PRACA?Math.min(z,PRACA):Math.max(z,CAIS);
       z=clamp(z,FIM,-LINHA+ORLA);
     }else{
       x=Math.max(x,maxX(0));z=clamp(z,-ORLA,ORLA);
     }
     if(!abertura)x=Math.min(x,-2.02);
     else if(x>EIXO)embarcou();
   }
   p.x=x;p.z=z;
 }
 // Movimento de travessia contínuo; as coordenadas de passageiros acompanham o vagão.
 function avancar(dt){
   const t=fase+=dt,dur=duracao;
   const u=clamp((t-.92)/dur,0,1), s=suave(u);
   p.viagem=u;p.marcha=4*u*(1-u);
   p.porta=1-suave(clamp(t/.83,0,1))+suave(clamp((t-dur-1.05)/.9,0,1));
   const antes=p.trem;
   p.trem=-LINHA*(linhaOrigem?1-s:s);p.z+=p.trem-antes;
   // Na chegada o jogador continua olhando para onde escolheu.
   if(u>.88&&ultima===0){evento('arrive');ultima=1}
   if(t>dur+1.05&&ultima===1){evento('door',true);ultima=2}
   if(t>dur+1.95){
     p.estacao=1-linhaOrigem;p.modo='cabine';p.porta=1;p.chegou=true;
     p.marcha=0;p.viagem=1;fase=0;
   }
 }
 function atualizar(dt,frente=0,lado=0,manual=false){
   dt=clamp(dt,0,.13);p.t+=dt;
   if(p.reles>=3)p.luz=Math.min(1,p.luz+dt*.62);
   if(p.modo==='viagem')avancar(dt);
   const antesX=p.x,antesZ=p.z,corte=trilha.length&&p.reduzido;
   if(trilha.length){
     // Um único movimento de câmera por ação, nunca uma virada por trecho.
     // Ao tocar no olhar, o jogador assume o controle até o fim do trajeto.
     if(manual)enquadrar=null;
     const fim=trilha.at(-1);
     if(p.reduzido){
       // Só corta em uma ação explícita, não ao caminhar ou durante a viagem.
       p.x=fim.x;p.z=fim.z;
       if(enquadrar){p.yaw=fim.yaw;p.pitch=fim.pitch}
       trilha.length=0;fase=0;
     }else{
       const a=trilha[0],b=a.de,u=clamp((fase+=dt)/a.dur,0,1),v=suave(u);
       p.x=mistura(b.x,a.x,v);p.z=mistura(b.z,a.z,v);
       if(enquadrar){
         const c=enquadrar,f=suave(Math.min((c.t+=dt)/c.dur,1));
         p.yaw=c.yaw+cabeca(c.yaw,fim.yaw)*f;
         p.pitch=mistura(c.pitch,fim.pitch,f);
       }
       if(u===1){trilha.shift();fase=0}
     }
     p.interior=p.x>EIXO;
     if(!trilha.length){enquadrar=null;terminar()}
   }else{
     const n=h(frente,lado);
     if(n>.065){
       const dist=(p.interior?2.45:3.75)*dt/Math.max(1,n),sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
       const passos=1+Math.floor(dist/.13);
       for(let i=0;i<passos;i++)andar((sin*frente+cos*lado)*dist/passos,(-cos*frente+sin*lado)*dist/passos);
       p.andou=true;
     }
   }
   const d=corte?0:h(p.x-antesX,p.z-antesZ);p.passo+=d*4.25;
   p.vel+=(clamp(d/Math.max(.00001,dt*3.6),0,1)-p.vel)*(1-Math.exp(-10*dt));
   const atual=Math.floor(p.passo/pi);
   if(atual!==pe){pe=atual;evento('step',p.interior?.36:.68,pe%2?.14:-.14)}
   texto();
 }
 function olhar(dx,dy){
   enquadrar=null;
   p.olha=true;p.yaw+=dx;p.pitch=clamp(p.pitch+dy,-1.19,1.23);
 }
 function recentrar(){
   if(trilha.length)return;
   if(p.modo==='viagem'){p.yaw=pi/2+.06;p.pitch=.145;return}
   const alvo=foco();p.yaw=ang(p,alvo.x,alvo.z);p.pitch=alt(p,alvo.x,alvo.y,alvo.z);
 }
 texto();return {p,estufa,atualizar,agir,olhar,recentrar,foco};
}
