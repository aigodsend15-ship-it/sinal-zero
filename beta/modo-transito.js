// Sons originais de transporte. O contexto, a autorização do ouvinte e o
// limitador pertencem ao RailAudio. Não há relógio, conexão ou gesto paralelo.
const {PI,sin,cos,exp,min,max,abs,floor}=Math,tau=2*PI;
const unit=x=>Number.isFinite(x)?min(1,max(0,x)):0;
const rampa=(x,a,b)=>unit((x-a)/(b-a));

// Ruído a 22,05 kHz; mecânica mono curta a 16 kHz. Gerados uma vez após a ativação;
// o mesmo buffer serve a várias posições, alturas e velocidades.
function timbres(c){
 let seed=82771;
 const ruido=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1;
 function amostra(segundos,fn,hz=16000){
  const n=Math.round(hz*segundos),b=c.createBuffer(1,n,hz),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=fn(i/hz)*min(1,i/(.002*hz),(n-i-1)/96);
  return b;
 }
 // Massa do carro, vibração do metal e estalo de contato decaem em ritmos distintos.
 function batida(t,k=1){
  if(t<0||t>.28)return 0;
  const f=t*tau*k;
  return min(1,900*t)*(.52*sin(f*112)*exp(-22*t)+.26*sin(f*367)*exp(-47*t)
    +.18*sin(f*1127)*exp(-68*t)+.33*ruido()*exp(-115*t));
 }
 let ar=0;
 return {
  vento:amostra(2.67,ruido,22050),
  motor:amostra(1,t=>{
   const p=tau*t,onda=120*p+.075*sin(p*3);
   return .48*sin(onda)+.22*sin(2*onda)+.12*sin(3*onda+sin(4*p))
    +.08*sin(6*onda+.38*sin(61*p))+.07*sin(7*onda+.54*sin(9*p));
  }),
  atrito:amostra(1,t=>{
   const f=tau*t,oscilacao=.83+.13*sin(f*9)+.04*sin(f*27);
   return oscilacao*(.38*sin(724*f+sin(7*f))+.21*sin(1497*f+1.2*sin(14*f))+.26*ruido());
  }),
  junta:amostra(.41,t=>batida(t)+.18*batida(t-.048,.9)+.75*batida(t-.125,1.06)),
  roldana:amostra(.74,t=>{
   let tremor=0;
   for(let i=0;i<6;i++)tremor+=batida(t-.081*i,.68+i*.034)*(1-abs(i-2.5)*.22);
   return tremor*.67;
  }),
  // Destravar, soltar pressão, correr na guia e tocar o batente.
  porta:amostra(1.08,t=>{
   const r=ruido();ar+=.37*(r-ar);
   const correr=rampa(t,.08,.21)*rampa(t,.83,.65);
   const fase=tau*(192*t+14*sin(4.1*t));
   return .51*batida(t,1.42)+.6*(r-ar)*exp(-6.1*t)
    +correr*(.46*ar+.075*sin(fase)+.064*sin(2.02*fase))
    +.88*batida(t-.81,.81)+.46*batida(t-.866,1.3);
  })
 };
}

// O percurso do Expresso acelera por 4 s, percorre 360 m em cruzeiro e
// desacelera por outros 4 s. A junta segue os metros, não o FPS nem a música.
function distancia(p){
 const t=24*p;
 return t<4?2.8125*t*t:t>20?450-2.8125*(24-t)**2:22.5*(t-2);
}

export function criarAmbienteTransito(ctx,output){
 let kit=null,bus=null,anterior=-1,ultimo=-1,tipo='',encerrado=false;
 const alvos=new WeakMap();
 function mirar(param,valor,t,s=.065){
  if(alvos.get(param)===valor)return;
  alvos.set(param,valor);param.setTargetAtTime(valor,t,s);
 }
 function grafo(cabo,t){
  const ativos=new Set(),ins=[],c=ctx;
  function ligar(no,destino){no.connect(destino);ins.push(no);return no}
  const saida=ligar(c.createGain(),output);saida.gain.value=0;
  saida.gain.setValueAtTime(0,t);saida.gain.linearRampToValueAtTime(.74,t+.075);
  const vidro=ligar(c.createBiquadFilter(),saida);
  vidro.type='lowpass';vidro.frequency.value=5300;vidro.Q.value=.55;
  function lado(x){
   if(!c.createStereoPanner)return vidro;
   const pan=ligar(c.createStereoPanner(),vidro);pan.pan.value=x;return pan;
  }
  const esq=lado(-.62),dir=lado(.62);
  function fonte(buffer,destino,loop,volume,vel,tempo,offset=0){
   const src=c.createBufferSource(),g=c.createGain();
   src.buffer=buffer;src.loop=loop;src.playbackRate.value=vel;
   g.gain.value=volume;src.connect(g);g.connect(destino);ativos.add(src);
   src.onended=()=>{
    src.disconnect();g.disconnect();ativos.delete(src);
    if(!ativos.size)for(const no of ins)no.disconnect();
   };
   src.start(tempo,offset);
   return {gain:g.gain,rate:src.playbackRate};
  }
  function faixa(out,speed,offset,q=.72){
   const f=ligar(c.createBiquadFilter(),out);
   f.type='bandpass';f.frequency.value=420;f.Q.value=q;
   return {...fonte(kit.vento,f,true,0,speed,t,offset),hz:f.frequency};
  }
  const baixo=faixa(vidro,1.08,.56,1.08);
  const oeste=faixa(esq,.92,.117),leste=faixa(dir,1.12,1.247);
  const motor=fonte(kit.motor,vidro,true,0,.56,t);
  const detalhe=cabo?faixa(dir,.84,2.03,.55):fonte(kit.atrito,esq,true,0,1,t);
  return {
   mover(now,v,p,agua,cabine,volta){
    const rajada=.75+.15*sin(57*p)+.10*cos(91*p);
    const aberto=cabine?.63:1;
    mirar(vidro.frequency,cabine?2050:6900,now,.105);
    mirar(motor.rate,cabo?.71+.22*v:.48+.78*v,now,.091);
    mirar(motor.gain,cabo?.025+.044*(1-v):.028+.047*v,now);
    mirar(baixo.hz,cabo?147+61*v:100+145*v,now);
    mirar(baixo.gain,cabo?.076+.172*v+.20*agua:.082+.41*v,now);
    mirar(oeste.hz,235+377*v*rajada,now,.126);
    mirar(leste.hz,719+396*v*rajada,now,.12);
    mirar(oeste.gain,aberto*(.054+.211*v*rajada),now);
    mirar(leste.gain,aberto*(.027+.095*v+.051*agua),now);
    if(cabo){
     // A câmera se aproxima da cascata: massa grave central e espuma ao lado.
     mirar(detalhe.hz,980+778*agua,now,.15);
     mirar(detalhe.gain,aberto*agua*(.213+.037*cos(73*p)),now,.103);
     if(dir.pan){
      const rumo=volta?-1:1;
      mirar(dir.pan,rumo*(.56-.41*agua),now,.14);
      mirar(esq.pan,-rumo*.62,now,.14);
     }
    }else{
     const freio=rampa(p,.839,.925)*rampa(p,1,.977);
     mirar(detalhe.rate,.87+.39*v,now,.138);
     mirar(detalhe.gain,.059*freio*(.91+.09*sin(p*510)),now,.042);
    }
   },
   tocar(nome,nivel,vel,direita,now){
    fonte(kit[nome],direita?dir:esq,false,nivel,vel,now+.005);
   },
   parar(now){
    const g=saida.gain;
    g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);
    g.linearRampToValueAtTime(0,now+.021);
    for(const src of ativos)src.stop(now+.025);
   }
  };
 }
 function parar(){
  if(bus)bus.parar(ctx.currentTime);
  bus=null;ultimo=-1;
 }
 function update(v={}){
  if(encerrado||ctx.state==='closed')return;
  const cabo=v?.modo==='teleferico'||v?.scene==='teleferico';
  const cena=cabo?'teleferico':v?.scene;
  if(cena!==tipo){parar();tipo=cena;anterior=-1}
  if(!v||v.paused||(!cabo&&cena!=='expresso')||!Number.isFinite(v.progress)){
   if(v?.paused&&Number.isFinite(v.progress))anterior=unit(v.progress);
   parar();return;
  }
  if(!kit)kit=timbres(ctx);
  const t=ctx.currentTime,p=unit(v.progress),volta=!!v.volta;
  const reinicio=anterior>=0&&p<anterior-.035;
  if(reinicio){parar();anterior=-1}
  if(bus&&t-ultimo<.028&&p!==1)return;
  ultimo=t;
  if(!bus)bus=grafo(cabo,t);
  const vel=unit(v.speed??min(p,1-p)*6);
  const agua=cabo?unit(v.agua??(1-abs(2*p-1))**4):0;
  bus.mover(t,vel,p,agua,!!v.cabine,volta);
  if(anterior<0&&p<.012)bus.tocar('porta',.22,1.27,!volta,t);
  if(anterior>=0&&p>anterior&&p-anterior<.09){
   if(cabo){
    for(const apoio of [.25,.75]){
     if(anterior<apoio&&p>=apoio)bus.tocar('roldana',.257,apoio===.25?.98:1.05,volta,t);
    }
   }else if(vel>.11){
    const eixo=floor(distancia(p)/16.5);
    if(eixo>floor(distancia(anterior)/16.5)){
     bus.tocar('junta',(.119+.087*vel)*(1-.06*(eixo%3)),.61+.40*vel,!!(eixo%2)!==volta,t);
    }
   }
   if(anterior<.998&&p>=.998)bus.tocar('porta',.31,.93,!volta,t);
  }
  anterior=p;
 }
 function dispose(){
  if(encerrado)return;
  encerrado=true;parar();kit=null;
 }
 return {update,dispose};
}
