// Sinal Zero • Fio de Âmbar. Partitura de 120 BPM com três arranjos.
// Só o gesto no botão abre um contexto. Sem mídia, rede ou relógio em segundo plano.
(() => {
  'use strict';
  const {sin,exp,PI,min,max,abs}=Math, tau=2*PI, step=.125;
  const clip=(x,lo=0)=>max(lo,min(1,Number.isFinite(x)?x:0));
  const ratio=(note,base)=>2**((note-base)/12);
  const doc=globalThis.document, button=doc?.getElementById?.('rail-sound');
  let live=null,frame=null,serial=0;

  // Uma amostra monofônica por timbre, gerada só na ativação e reutilizada
  // em todas as alturas. Envelopes de borda evitam cliques ao tocar notas curtas.
  function instruments(c,scene){
    const rate=22050;
    let seed=9361;
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
    function make(seconds,f,attack=.001){
      const n=Math.floor(seconds*rate),buf=c.createBuffer(1,n,rate),data=buf.getChannelData(0);
      for(let i=0;i<n;i++){
        const t=i/rate;
        data[i]=f(t)*min(1,t/attack,(n-i-1)/240);
      }
      return buf;
    }
    function hiss(){
      let prev=0;
      return ()=>{const s=random(),h=s-prev;prev=s;return h*.58}
    }
    const snare=hiss(),metal=hiss(),shoe=hiss();
    const bank={
      // Tônico, oitava e 3ª harmônica mantêm a linha de baixo nos alto-falantes pequenos.
      bass:make(.56,t=>{
        const p=tau*65.406*t;
        return (.625*sin(p+.18*sin(2*p))+.245*sin(2*p)+.128*sin(3*p)+.071*sin(4*p))*exp(-6.8*t);
      },.009),
      keys:make(1.26,t=>{
        const p=tau*261.626*t;
        return (.68*sin(p+1.35*exp(-11*t)*sin(2.005*p))+.2*sin(2.003*p)+.11*sin(3*p))*exp(-3.81*t);
      },.008),
      glass:make(2.32,t=>{
        const p=tau*523.251*t;
        return .66*sin(p+.45*exp(-7*t)*sin(3.01*p))*exp(-2.82*t)
          +.17*sin(p*2.007)*exp(-5*t)+.095*sin(p*4.13)*exp(-12*t);
      },.012),
      kick:make(.35,t=>(.9*sin(tau*(48*t+2.06*(1-exp(-55*t))))+.14*random()*exp(-290*t))*exp(-10*t)),
      hat:make(.177,t=>metal()*exp(-32*t)),
      clap:make(.235,t=>snare()*(.4+.56*max(0,sin(430*t)))*exp(-17*t)+.16*sin(tau*177*t)*exp(-23*t))
    };
    // Contracanto do metal curto na segunda passagem do salão.
    if(scene!=='expresso')bank.bell=make(.29,t=>{
      const p=tau*733*t;
      return (.64*sin(p)+.19*sin(1.495*p)+.1*sin(2.32*p))*exp(-17*t);
    },.002);
    if(scene!=='sala'){
      bank.noise=make(1.85,random);
      // O pad longo é exclusivo da viagem panorâmica.
      if(scene!=='mundo')bank.pad=make(2.85,t=>{
        const p=tau*220*t;
        return (.44*sin(p+.15*sin(2*p))+.29*sin(.9957*p)+.15*sin(2.002*p)+.08*sin(3.009*p))*exp(-.77*t);
      },.29);
    }
    if(scene==='bairro'||scene==='mundo'){
      let soft=0;
      bank.foot=make(.17,t=>{
        soft+=.18*(random()-soft);
        return (.72*soft+.11*shoe()+.21*sin(tau*(121*t+.74*(1-exp(-60*t)))))*exp(-19*t);
      },.003);
    }
    return bank;
  }

  function engine(c,scene,adaptar){
    const kit=instruments(c,scene);
    function gain(out,value){
      const g=c.createGain();g.gain.value=value;g.connect(out);return g;
    }
    function filter(out,type,hz,q=.64){
      const node=c.createBiquadFilter();
      node.type=type;node.frequency.value=hz;node.Q.value=q;node.connect(out);
      return node;
    }
    function pan(out,pos=0){
      if(!c.createStereoPanner)return gain(out,1);
      const p=c.createStereoPanner();p.pan.value=pos;p.connect(out);return p;
    }
    const previous=new WeakMap();
    function aim(parameter,value,t,smoothing=.058){
      if(!parameter||previous.get(parameter)===value)return;
      previous.set(parameter,value);
      parameter.setTargetAtTime(value,t,smoothing);
    }
    const output=gain(c.destination,0);
    const safety=c.createWaveShaper();
    safety.curve=Float32Array.from({length:1025},(_,i)=>.78*Math.tanh(1.42*(i/512-1)));
    safety.connect(output);
    const main=filter(safety,'highpass',32,.68);
    // Carregado só quando o visitante explicitamente liga o áudio no transporte.
    let transito=null;
    if(scene==='expresso'&&adaptar){try{transito=adaptar(c,main)}catch{}}

    // A rádio e o palco têm o mesmo repertório. Fora de eixo ou atrás
    // do vidro chegam menos agudos; os efeitos de sala percorrem o mesmo caminho.
    function emitter(){
      const position=pan(main),vol=gain(position,0),input=filter(vol,'lowpass',660);
      return {input,move(t,level,side,cut){
        aim(position.pan,clip(side,-1)*.77,t,.07);
        aim(vol.gain,level,t,.09);aim(input.frequency,cut,t,.12);
      }};
    }
    const radio=scene==='expresso'?null:emitter(),band=radio?.input||main;
    // Reflexos sem realimentação, na colcheia pontuada e na próxima resposta.
    const verb=gain(band,1);
    for(const [at,p,v] of [[.375,-.62,.27],[.625,.67,.145]]){
      const d=c.createDelay(1);d.delayTime.value=at;
      verb.connect(d);d.connect(filter(gain(pan(band,p),v),'lowpass',3100));
    }
    const L=pan(verb,-.53),R=pan(verb,.53);
    const roomL=pan(main,-.7),roomR=pan(main,.7);
    function play(out,name,t,level,rate=1){
      const src=c.createBufferSource(),g=gain(out,level);
      src.buffer=kit[name];src.playbackRate.value=rate;src.connect(g);
      src.onended=()=>{src.disconnect();g.disconnect()};
      src.start(t);
    }
    const base={keys:60,bass:36,glass:72,pad:57};
    const note=(out,name,t,n,level)=>play(out,name,t,level,ratio(n,base[name]));
    function breeze(out,hz,volume,speed){
      const g=gain(out,volume),f=filter(g,'bandpass',hz,.72),src=c.createBufferSource();
      src.buffer=kit.noise;src.loop=true;src.playbackRate.value=speed;
      src.connect(f);src.start();
      return {v:g.gain,f:f.frequency};
    }
    // Carro vizinho ou coluna da via: deslocamento estéreo e queda de altura.
    function pass(t,side){
      const pos=pan(main,side),g=gain(pos,0),f=filter(g,'bandpass',330,1.4);
      pos.pan?.setValueAtTime(side,t);pos.pan?.linearRampToValueAtTime(-side,t+1.2);
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(.47,t+.49);
      g.gain.exponentialRampToValueAtTime(.0001,t+1.3);
      f.frequency.setValueAtTime(560,t);f.frequency.linearRampToValueAtTime(240,t+1.26);
      const src=c.createBufferSource();src.buffer=kit.noise;src.connect(f);
      src.onended=()=>{src.disconnect();f.disconnect();g.disconnect();pos.disconnect()};
      src.start(t);src.stop(t+1.4);
    }
    // Fundamental do baixo, vozes internas e extensões. Os 8 compassos
    // reaparecem com outra condução na segunda metade da faixa da sala.
    const chords=[
      [30,54,57,61,64,68],[26,54,57,61,64,69],[33,52,56,61,64,71],[28,52,56,59,61,66],
      [35,54,57,61,62,69],[37,52,56,59,63,68],[26,54,57,61,64,69],[28,52,57,59,61,66]
    ];
    const motif=[
      [0,73,3,69,7,68,10,64],[2,66,8,73,13,76],[3,73,6,71,11,68],[2,66,6,64,12,61],
      [0,69,3,73,7,74,10,78],[5,76,8,75,12,68],[3,69,6,73,10,76],[0,71,6,69,11,68,14,64]
    ];
    function phrase(bar,s,t,v){
      const row=motif[bar%8];
      for(let i=0;i<row.length;i+=2)if(s===row[i]){
        note(i%4?R:L,'glass',t,row[i+1],v);
      }
    }
    function dance(k,t){
      const bar=(k>>4)%16,s=k%16,ch=chords[bar%8],drop=bar===7||bar===15;
      const swung=t+(s%2?.014:0);
      if(s%4===0&&(!drop||s<8))play(band,'kick',t,.56);
      if(s===4||s===12&&!drop){
        play(band,'clap',t+.006,.268);
        play(R,'clap',t+.024,.113,.87);
      }
      if(s%4===2)play(s%8<4?L:R,'hat',t,.164,s===14?.83:1.18);
      else if(s===3||s===9||bar%2&&s===15)play(R,'hat',swung,.066,1.37);
      if(s===2||s===6||s===10||s===13||s===15&&bar%2&&!drop){
        const shift=s===13?7:s===15||s===10&&bar%2?12:0;
        note(band,'bass',swung,ch[0]+shift,s===13?.271:.375);
      }
      if(bar>=8&&!drop&&(s===3||s===6||s===10||s===15&&bar%2))
        play(s===3?L:R,'bell',swung,.103,ratio(ch[s===3||s===10?3:4]+12,78));
      if(s===0||s===7||s===11&&!drop){
        for(let j=1;j<=4;j++)note(j%2?L:R,'keys',swung+.009*j,ch[j],s===0?.138:.085);
      }
      if(bar<8||bar%2)phrase(bar,s,swung,.17);
      else if(s%4===1)note(s%8===1?L:R,'keys',swung,ch[[3,5,4,2][s>>2]]+12,.106);
    }
    function ride(k,t,aereo){
      const b=k>>4,s=k%16,ch=chords[b%8];
      if(b>=12){
        if(aereo&&b<17){
          if(!s)for(let j=1;j<=4;j++)note(j%2?L:R,'pad',t+.02*j,ch[j],.075);
          if(s===6||s===12)note(verb,'glass',t,ch[s===6?4:2]+12,.087);
        }
        return;
      }
      if(!s){
        for(let j=1;j<=4;j++)note(j%2?L:R,'pad',t+.013*j,ch[j],.148);
        note(main,'bass',t,ch[0],.34);
      }
      if(b<10){
        if(b>0&&s%4===2)note(main,'bass',t,ch[0]+(s===14?12:0),.185);
        if(b>1&&s%4===0)play(main,'kick',t,.255);
        if(b>1&&s%4===2)play(s%8===2?L:R,'hat',t,.094);
        if(b>0&&s%4===3)note(s%8===3?L:R,'keys',t,ch[[1,3,5,4][s>>2]],.111);
        phrase(b,s,t,.164);
      }
      if(!aereo&&(k===36||k===88||k===136))pass(t,k===88?-.94:.94);
      if(!aereo&&b>1&&b<10&&(s===0||s===2))play(s?roomL:roomR,'clap',t,.046,.38);
      if(k===164||k===169||k===176||k===178){
        note(verb,'glass',t,({164:76,169:73,176:69,178:66})[k],.205);
      }
      if(!aereo&&k===184)play(roomL,'clap',t,.115,.54);
    }

    const cabin=scene==='expresso',outside=scene==='bairro';
    const station=outside&&emitter(),cafe=outside&&emitter();
    let wind,rolling,drive,hiss,steam,hum;
    if(cabin||outside){
      breeze(roomL,440,.086,.67);breeze(roomR,1190,.052,.76);
      const bus=cabin?main:station.input;
      wind=breeze(bus,710,0,.92);rolling=breeze(bus,102,0,1.25);
      drive=c.createOscillator();drive.type='triangle';drive.frequency.value=73;
      hum=gain(bus,0);drive.connect(hum);drive.start();
      if(cabin)hiss=breeze(roomR,2030,0,1.02);
      if(outside)steam=breeze(cafe.input,3410,0,.81);
    }

    // Mundo contínuo: um único contexto, kit e limitador para os dois bairros.
    const mundo=scene==='mundo'&&adaptar({c,main,kit,gain,breeze,emitter,aim,play,note,roomL,roomR});
    let tick=0,next=-1,prev=-1,foot=0,right=false,service=0,paused=null,last=-1;
    function render(v){
      const now=c.currentTime,stop=!!v.paused;
      if(transito)transito.update({...v,scene:v.modo==='teleferico'?'teleferico':'expresso'});
      if(paused!==stop){
        paused=stop;
        if(stop&&mundo)mundo.pause();
        output.gain.cancelScheduledValues(now);
        output.gain.setValueAtTime(output.gain.value,now);
        output.gain.linearRampToValueAtTime(stop?0:.86,now+(stop?.027:.125));
        last=-1;next=-1;
      }
      if(stop||now-last<.03)return;
      last=now;
      const p=clip(v.progress),limit=clip(min(p,1-p)*6);
      const speed=outside?.74:cabin?clip(v.speed??limit):0,aereo=v.modo==='teleferico';
      if(cabin||outside){
        aim(wind.v,(transito ? .48 : 1)*(.018+.128*speed),now);aim(wind.f,265+651*speed,now,.13);
        aim(rolling.v,(aereo?.08:transito?.38:1)*(.034+.46*speed),now);aim(rolling.f,78+42*speed,now);
        aim(hum.gain,aereo?0:.02+.042*speed,now);aim(drive.frequency,55+83.59*speed,now,.13);
      }
      if(cabin){
        const sec=p*(v.modo==='teleferico'?34:24);
        aim(hiss.v,(aereo ? 0 : transito ? .36 : 1)*.195*max(0,1-abs(sec-23.18)/.83),now,.085);
        // O cursor segue a viagem, inclusive depois de pausar e reiniciar.
        if(prev<0||p<prev-.025||sec-tick*step>.42)tick=Math.floor(sec/step);
        prev=p;
        if(p>0&&p<1){
          while(tick<(v.modo==='teleferico'?272:192)&&tick*step<sec+.255){
            ride(tick,now+max(.009,tick*step-sec),aereo);tick++;
          }
        }
        return;
      }
      if(mundo)v=mundo.mix(v,now);
      const level=clip(v.club),distance=level*level;
      radio.move(now,(outside?.71:1)*distance,v.pan,450+10500*distance);
      if(level>.01){
        if(next<now)next=now+.018;
        while(next<now+.26){dance(tick++,next);next+=step}
      }
      if(!outside)return;
      const a=clip(v.cafe),b=clip(v.trem);
      station.move(now,.82*b,v.tremPan,520+4700*b);
      cafe.move(now,a,v.cafePan,1250+7400*a);
      aim(steam.v,.024+.166*max(0,1-abs(now%6.9-2.5)/1.44),now,.072);
      if(a>.09&&now>=service){
        note(cafe.input,'glass',now+.02,93,.067);
        note(cafe.input,'glass',now+.13,90,.038);
        service=now+6.9;
      }
      if(v.walking&&now>=foot){
        right=!right;const side=right?roomR:roomL;
        play(side,'foot',now+.009,.358,right?1.02:.91);
        play(side,'foot',now+.071,.184,1.44);foot=now+.326;
      }
    }
    function close(immediate){
      transito?.dispose();
      const t=c.currentTime;
      output.gain.cancelScheduledValues(t);
      output.gain.setValueAtTime(output.gain.value,t);
      output.gain.linearRampToValueAtTime(0,t+.022);
      const end=()=>{output.disconnect();if(c.state!=='closed')c.close().catch(()=>{})};
      if(immediate||globalThis.document?.hidden||c.state!=='running')end();else setTimeout(end,45);
    }
    return {render,close};
  }

  function label(on,failed=false){
    if(!button)return;
    const text=failed?'Som indisponível':on?'Som: ligado':'Som: desligado';
    button.setAttribute('aria-pressed',String(on));
    button.setAttribute('aria-label',text);
    button.title=failed?text:on?'Desativar som':'Ativar som';
    (button.querySelector('[data-audio-label]')||button).textContent=text;
  }
  function update(data){
    frame=data;
    // Uma pausa durante uma interrupção do sistema vale também ao voltar.
    if(live?.mix&&(live.c.state==='running'||data.paused&&live.c.state!=='closed'))live.mix.render(data);
  }
  async function enable(on,immediate=false,criarMundo=null){
    const ticket=++serial,old=live;
    live=null;
    if(old?.mix)old.mix.close(immediate);
    else if(old?.c&&old.c.state!=='closed')old.c.close().catch(()=>{});
    label(false);
    if(!on||globalThis.document?.hidden)return false;
    let c,timer;
    try{
      const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
      c=new Context();live={c};
      await Promise.race([c.resume(),new Promise(done=>{timer=setTimeout(done,1500)})]);
      if(ticket!==serial)return false;
      if(c.state==='running'&&!globalThis.document?.hidden){
        const cena=criarMundo?'mundo':frame?.scene||(button?doc.getElementById('janela')?'expresso':'bairro':'sala');
        let adaptar=criarMundo;
        if(cena==='expresso'){
          try{({criarAmbienteTransito:adaptar}=await import('./modo-transito.js?v=80ea9de2e00274'))}catch{}
        }
        if(ticket!==serial||globalThis.document?.hidden)return false;
        live.mix=engine(c,cena,adaptar);
        if(frame&&!criarMundo)live.mix.render(frame);
        label(true);return true;
      }
    }catch{}finally{clearTimeout(timer)}
    if(ticket===serial){
      if(c&&c.state!=='closed')c.close().catch(()=>{});
      live=null;label(false,true);
    }
    return false;
  }
  globalThis.RailAudio=Object.freeze({update,enable,clock:()=>live?.c.currentTime||0});
  if(button){
    button.addEventListener('click',()=>enable(!live));
    doc.addEventListener('visibilitychange',()=>{if(doc.hidden)enable(false)});
    globalThis.addEventListener('pagehide',()=>enable(false,true));
  }
})();
