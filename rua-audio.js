/* Rua Vértice / original procedural sound. Opt-in Web Audio; no media downloads. */
(() => {
  'use strict';
  const fit = (v, lo=0, hi=1, fallback=0) =>
    Number.isFinite(v) ? Math.max(lo, Math.min(hi,v)) : fallback;
  const floor = .0001, amp = .86, done = () => {};
  let graph, scene={}, wanted=false, unlocked=false, paused=false, cached=false;
  let dead=false, turn=0, nap=0, vidro=false;
  const visible = () => !dead && !cached && !document.hidden;
  const permit = g => !!g && g===graph && wanted && visible();
  const active = () => permit(graph) && !paused && graph.live && graph.c.state==='running';

  function gain(c, v, mono=false) {
    const n=c.createGain();
    n.gain.value=v;
    if (mono) { n.channelCount=1; n.channelCountMode='explicit'; }
    return n;
  }
  function filter(c,type,f,q=.63) {
    const n=c.createBiquadFilter();
    n.type=type; n.frequency.value=f; n.Q.value=q;
    return n;
  }
  function place(c,n,out,pan=0) {
    if (typeof c.createStereoPanner!=='function') { n.connect(out); return null; }
    const p=c.createStereoPanner();
    p.pan.value=pan; n.connect(p); p.connect(out);
    return p;
  }
  function ease(p,v,t,k) {
    p.cancelScheduledValues(t);
    p.setTargetAtTime(v,t,k);
  }

  // Dense stereo fizzy rain plus sparse grains from drops breaking against concrete.
  function rainBuffer(c) {
    const hz=22050, n=hz*4, seam=704, b=c.createBuffer(2,n,hz);
    let state=0xe4b92f31;
    for (let k=0;k<2;k++) {
      const row=b.getChannelData(k);
      let mid=0, low=0, rain=0;
      for (let i=0;i<n;i++) {
        state^=state<<13; state^=state>>>17; state^=state<<5;
        const w=(state>>>0)/2147483648-1, before=rain;
        mid=.86*mid+.28*w;
        low=.974*low+.108*w;
        rain=.79*rain+(Math.abs(w)>.9966 ? w*.54 : 0);
        row[i]=.18*w+.30*mid+.19*low+.25*(rain-before*.40);
      }
      for (let i=0;i<seam;i++) row[n-seam+i]+=(row[i]-row[n-seam+i])*i/(seam-1);
    }
    return {b, offset:seam/hz};
  }
  function make() {
    const AC=window.AudioContext||window.webkitAudioContext;
    if (!AC) return null;
    let c;
    try {
      c=new AC({latencyHint:'interactive'});
      const out=gain(c,0), dc=filter(c,'highpass',43,.64), guard=c.createWaveShaper();
      const curve=new Float32Array(257);
      for (let i=0;i<curve.length;i++) curve[i]=.75*Math.tanh(1.38*(i/128-1));
      guard.curve=curve; dc.connect(guard); guard.connect(out); out.connect(c.destination);
      const {b,offset}=rainBuffer(c), rain=c.createBufferSource();
      rain.buffer=b; rain.loop=true; rain.loopStart=offset; rain.loopEnd=b.duration;
      const road=filter(c,'bandpass',2080,.50), roof=filter(c,'lowpass',560,.55);
      const wide=gain(c,0), close=gain(c,0,true);
      rain.connect(road); road.connect(wide); wide.connect(dc);
      rain.connect(roof); roof.connect(close); close.connect(dc);
      const steel=filter(c,'bandpass',130,.85), floorV=gain(c,0,true);
      rain.connect(steel); steel.connect(floorV);
      const motor=c.createOscillator(), motorV=gain(c,0);
      motor.type='triangle'; motor.frequency.value=76; motor.connect(motorV);
      const carriage=gain(c,1);
      floorV.connect(carriage); motorV.connect(carriage);
      const pan=place(c,carriage,dc);
      const lfo=c.createOscillator(), sweep=gain(c,0), texture=gain(c,.024);
      lfo.frequency.value=.19; lfo.connect(sweep); sweep.connect(wide.gain);
      lfo.start(); rain.start(0,offset); motor.start();
      // The vibration speeds up under travel; the bed is essentially quiet at rest.
      const jitter=c.createOscillator();
      jitter.frequency.value=4.9; jitter.connect(texture); texture.connect(carriage.gain); jitter.start();
      return {c,out,dc,b,road,roof,wide,close,steel,floorV,motor,motorV,pan,jitter,sweep,
        live:false,shop:'',shopAt:0,destaque:0,next:0,stepAt:0,doorAt:0,chimeAt:0,mareAt:0,florAt:0,gotaAt:0,seq:0,voices:new Set(),targets:new Map()};
    } catch (err) { if (c) c.close().catch(done); return null; }
  }
  function mix(g,t,force=false) {
    if (!force && t<g.next) return;
    g.next=t+.10;
    const inside=scene.inside===true ? 1 : fit(scene.inside);
    const gap=fit(scene.door), shelter=inside*(1-gap);
    const rain=fit(scene.rain,0,1,1), speed=fit(scene.speed), ride=fit(scene.motion);
    const nearMotor=.38+inside*.62, open=vidro?.41:1-shelter;
    const glide=(p,v,k,d) => {
      const prev=g.targets.get(p);
      if (force || prev===undefined || Math.abs(prev-v)>=d) {
        g.targets.set(p,v);
        ease(p,v,t,k);
      }
    };
    lojas(g,t,inside);
    // Dê espaço ao som da máquina depois do toque de confirmação. A
    // envoltória entra e sai pelo mixer atual, sem adicionar temporizadores.
    const foco=fit((g.destaque-t)*1.75);
    // O toldo sobre a calçada amortece a chuva; preserva a dinâmica dos sons.
    const coberto=!inside && !vidro && scene.z>=-3 && scene.z<=9 ? fit((-scene.x-7.3)*.46) : 0;
    glide(g.wide.gain,rain*(.004+(.249+.047*speed)*open**1.75)*(1-.42*coberto)*(1-.49*foco),foco?.1:.23,.003);
    glide(g.sweep.gain,rain*.032*open*(1-.49*foco),.21,.004);
    glide(g.road.frequency,vidro?1280:2030+570*speed-540*shelter-620*coberto,.24,30);
    glide(g.close.gain,rain*(vidro?.112:inside*(.074+.042*gap)),.18,.003);
    glide(g.roof.frequency,vidro?755:440+950*gap,.23,21);
    // A pair of tiny, displaced impacts on glass. No timers or extra loop.
    if (vidro && rain>.1 && t>=g.gotaAt) {
      const n=Math.sin(1.73*t+.9);
      g.gotaAt=t+2.84+n*.94;
      strike(g,t+.01,.36,.013*rain,.64*n,{hz:1370+178*n,to:1015,a:.007});
      strike(g,t+.127,.24,.007*rain,-.51*n,{hz:885,to:778,a:.013});
    }
    glide(g.steel.frequency,102+63*ride,.27,2.5);
    glide(g.floorV.gain,ride*.245*nearMotor,.24,.004);
    glide(g.motorV.gain,ride*(.041+.020*ride)*nearMotor,.27,.0018);
    glide(g.motor.frequency,70+52*ride,.24,2.2);
    glide(g.jitter.frequency,4.3+6.7*ride,.48,.21);
    if (g.pan) glide(g.pan.pan,fit(scene.sourcePan,-.84,.84)*(1-inside*.89),.21,.028);
  }
  // Duas fontes fixas na rua, a cada atualização do mixer (não do render).
  // O som não segue o olhar; ao virar de costas, os canais se invertem.
  function lojas(g,t,inside) {
    const {x,z,yaw,oficio}=scene;
    if (inside || vidro || !Number.isFinite(x+z+yaw) || x> -5.55 || z< -5 || z>10) {
      g.shop=''; g.destaque=0; return;
    }
    const bike=z>2.525, id=bike?'ciclo':'bento';
    const dx=-10.8-x,dz=(bike?6:-.95)-z;
    const dist=Math.hypot(dx,dz), use=oficio===id;
    if (dist>(use?5.65:4.5) || dist<.1) { g.shop=''; g.destaque=0; return; }
    const key=use?id+'!':id, start=g.shop!==key;
    if (!start && t<g.shopAt) return;
    if (start) {
      g.shop=key;
      if (!use) { g.shopAt=t+.42; return; }
    }
    // Um toque de cerâmica no balcão e a roda livre no cavalete.
    // Ao ativar a loja, a chaleira ou o motor entram no primeiro plano.
    const pan=.85*(dx*Math.cos(yaw)+dz*Math.sin(yaw))/dist;
    // O guia a pé para a 3,75 m da máquina: a janela de ação inclui essa
    // posição; os ruídos de fundo continuam restritos à soleira da loja.
    const v=use?fit((5.65-dist)*.52)/(1+.04*(dist-1.5)**2)
               :fit((4.5-dist)*.57)/(1+.15*(dist-1)**2);
    const a=t+(use&&start?.256:.016);
    if (use&&start) g.destaque=t+1.62;
    g.shopAt=t+6.3+1.6*Math.sin(.87*t);
    if (v<.035) return;
    if (bike) {
      if (use) strike(g,a,1.29,.089*v,pan,{hz:112,to:295,a:.18,type:'triangle'});
      for (let i=0;i<4;i++) {
        strike(g,a+i*(.055+i*.013),.08,.225*v,pan,{noise:true,hz:1870-i*92,to:837,q:1.4,a:.003});
      }
    } else {
      strike(g,a,.41,.055*v,pan,{hz:1150,to:1035,a:.004});
      strike(g,a+.099,.31,.031*v,pan,{hz:1580,to:1458,a:.004});
      if (use) strike(g,a+.12,1.84,.75*v,pan,{noise:true,hz:3290,to:1050,q:.71,a:.24});
    }
  }
  function update(state) {
    if (state && typeof state==='object') scene=state;
    if (active()) mix(graph,graph.c.currentTime);
  }
  function estufa(on) {
    if (vidro===!!on) return;
    vidro=!!on;
    // Retain the acoustic space even if sound is enabled only after entry.
    if (active()) {
      const t=graph.c.currentTime;
      graph.gotaAt=t+.64;
      mix(graph,t,true);
    }
  }
  function flor() {
    if (!vidro || !active()) return;
    const g=graph,t=g.c.currentTime+.015;
    if (t<g.florAt) return;
    g.florAt=t+1.45;g.gotaAt=t+2.36;
    // A low unfurling leaf; glass partials answer from the opposite wall.
    strike(g,t,.83,.14,-.15,{noise:true,hz:673,to:1850,q:.94,a:.18});
    strike(g,t+.025,2.48,.082,-.12,{hz:270,to:293.66,a:.19});
    strike(g,t+.143,1.91,.056,.28,{hz:442,to:440,a:.105});
    strike(g,t+.302,1.71,.041,-.37,{hz:659.25,to:657,a:.076});
    strike(g,t+.531,1.45,.024,.4,{hz:1175,to:1169,a:.07});
    strike(g,t+.828,1.23,.013,-.48,{hz:880,to:878,a:.072});
  }

  function cleanup(g,e) {
    if (!g.voices.delete(e)) return;
    e.s.onended=null;
    for (const n of [e.s,e.filter,e.volume,e.pan]) if (n) n.disconnect();
  }
  function strike(g,t,dur,v,pan,spec) {
    if (g.voices.size>=18) return;
    const c=g.c, volume=gain(c,floor,!!spec.noise);
    const p=place(c,volume,g.dc,fit(pan,-.9,.9));
    let s, f;
    const hz=spec.hz, tail=spec.to||hz;
    if (spec.noise) {
      s=c.createBufferSource(); s.buffer=g.b;
      f=filter(c,'bandpass',hz,spec.q||1);
      s.connect(f); f.connect(volume);
      f.frequency.setValueAtTime(hz,t);
      f.frequency.exponentialRampToValueAtTime(tail,t+dur*.83);
    } else {
      s=c.createOscillator(); s.type=spec.type||'sine';
      s.connect(volume);
      s.frequency.setValueAtTime(hz,t);
      s.frequency.exponentialRampToValueAtTime(tail,t+dur*.83);
    }
    const attack=spec.a||.023;
    volume.gain.setValueAtTime(floor,t);
    volume.gain.exponentialRampToValueAtTime(v,t+attack);
    volume.gain.exponentialRampToValueAtTime(floor,t+dur);
    const event={s,filter:f,volume,pan:p,t};
    g.voices.add(event);
    s.onended=()=>cleanup(g,event);
    if (spec.noise) s.start(t,.075+(g.seq++%13)*.163);
    else s.start(t);
    s.stop(t+dur+.024);
  }
  function board(pan=0) {
    if (!active()) return;
    const g=graph,t=g.c.currentTime+.014;
    strike(g,t,.33,.19,pan,{noise:true,hz:275,to:139,q:.91,a:.014});
  }
  function door(open=true,pan=0) {
    if (!active()) return;
    const g=graph,t=g.c.currentTime+.017;
    if (t<g.doorAt) return;
    g.doorAt=t+.21;
    // Air seals break before the motor slides into the channel.
    strike(g,t,.80,.34,pan,{noise:true,hz:open?1380:940,to:open?660:318,q:.77,a:.093});
    strike(g,t+.087,.56,.081,pan,{type:'triangle',hz:open?156:228,to:open?191:107,a:.124});
    strike(g,t+.51,.22,.31,pan,{noise:true,hz:open?330:455,to:137,q:.88,a:.012});
  }
  function arrive(pan=0) {
    if (!active()) return;
    const g=graph,t=g.c.currentTime+.02;
    if (t<g.chimeAt) return;
    g.chimeAt=t+1;
    strike(g,t,.55,.089,pan,{hz:622.25,to:620,a:.03});
    strike(g,t+.186,.69,.073,pan,{hz:466.16,to:464,a:.032});
    strike(g,t+.193,.27,.018,pan,{hz:988,to:980,a:.016});
  }
  function sinal(pan=0) {
    if (!active()) return;
    const g=graph,t=g.c.currentTime+.019;
    strike(g,t,.28,.25,pan,{noise:true,hz:1860,to:1035,q:1.25,a:.017});
    strike(g,t+.066,.56,.071,pan,{hz:784,to:590,a:.066});
    strike(g,t+.177,.77,.054,pan,{hz:1174,to:933,a:.071});
  }
  // A submerged chord that bends upward and is answered above the street.
  function mare(encontro=false) {
    if (!active()) return;
    const g=graph,t=g.c.currentTime+.018;
    if (t<g.mareAt) return;
    g.mareAt=t+1.3;
    strike(g,t,.84,.18,-.21,{noise:true,hz:460,to:1490,q:.92,a:.17});
    strike(g,t+.08,2.92,.092,-.22,{hz:94,to:146.83,a:.8});
    strike(g,t+.16,3.18,.047,-.19,{hz:191,to:293.66,a:.92});
    strike(g,t+.94,3.04,.064,.19,{hz:230,to:137.5,a:.68});
    strike(g,t+1.05,2.76,.027,.24,{hz:461,to:274,a:.68});
    if(encontro)strike(g,t+1.64,1.75,.04,.26,{hz:1174.66,to:880,a:.12});
  }
  function step(force=.7,pan=0) {
    if (!active()) return;
    const g=graph,t=g.c.currentTime+.009;
    if (t<g.stepAt) return;
    g.stepAt=t+.16;
    const v=fit(force,.28,1,.7), inside=scene.inside===true||fit(scene.inside)>.5;
    strike(g,t,.21,v*.25,pan,{noise:true,hz:inside?390:680,to:inside?150:225,q:.90,a:.014});
    strike(g,t,.14,v*.044,pan,{hz:119,to:66,a:.009});
  }

  function stopVoices(g,fade=0) {
    const t=g.c.currentTime;
    for(const e of g.voices) {
      if(fade && t>e.t) {
        const p=e.volume.gain;
        if (typeof p.cancelAndHoldAtTime==='function') p.cancelAndHoldAtTime(t);
        else p.cancelScheduledValues(t);
        p.setTargetAtTime(floor,t,.008);
        e.s.stop(t+fade);
      } else { e.s.stop(); cleanup(g,e); }
    }
  }
  const suspend = g => {
    if (g.c.state==='running') g.c.suspend().catch(done);
  };
  function quiet(g,instant=false) {
    clearTimeout(nap); nap=0;
    if (!g) return;
    g.live=false;
    const t=g.c.currentTime,p=g.out.gain;
    p.cancelScheduledValues(t);
    if (instant) p.setValueAtTime(0,t);
    else p.setTargetAtTime(0,t,.013);
    stopVoices(g,instant?0:.055);
    if (instant) suspend(g);
    else if (g.c.state==='running') nap=setTimeout(()=>{
      if (!permit(g)||paused) suspend(g);
    },77);
  }
  async function power(user=false) {
    const g=graph,id=++turn;
    clearTimeout(nap); nap=0;
    if (!permit(g) || (!user && (paused || !unlocked))) return false;
    let timeout, ok=g.c.state==='running';
    if (!ok) {
      try {
        const p=g.c.resume().then(()=>{
          if (!permit(g) || (paused && !user)) suspend(g);
          return g.c.state==='running';
        },()=>false);
        ok=await Promise.race([p,new Promise(resolve=>{timeout=setTimeout(()=>resolve(false),1250);})]);
      } catch (_) { ok=false; }
      finally { clearTimeout(timeout); }
    }
    if (id!==turn || !permit(g)) { if (!permit(g) || paused) suspend(g); return false; }
    if (!ok || g.c.state!=='running') {
      if (user) wanted=false;
      quiet(g,true);
      return false;
    }
    if (user) unlocked=true;
    if (paused) { quiet(g,true); return true; }
    g.live=true;
    const t=g.c.currentTime;
    mix(g,t,true);
    ease(g.out.gain,amp,t,.095);
    return true;
  }
  async function enable() {
    if (!visible()) return false;
    if (!graph || graph.c.state==='closed') graph=make();
    if (!graph) return false;
    wanted=true;
    return power(true);
  }
  function mute() { wanted=false; turn++; quiet(graph); }
  function pause(on=true) {
    paused=!!on;
    if (paused) { turn++; quiet(graph); return false; }
    return power();
  }
  function reset() {
    scene={};vidro=false;
    if (!graph) return;
    stopVoices(graph);
    graph.stepAt=graph.doorAt=graph.chimeAt=graph.mareAt=graph.florAt=graph.gotaAt=0;
    if(active()) mix(graph,graph.c.currentTime,true);
  }
  function sync() {
    if (permit(graph)&&!paused&&unlocked) power();
    else { turn++; quiet(graph,true); }
  }
  function hide(e) {
    if (e.persisted) { cached=true; sync(); } else dispose();
  }
  function show() { cached=false; sync(); }
  function dispose() {
    if (dead) return;
    dead=true; wanted=false; turn++;
    quiet(graph,true);
    if (graph) graph.c.close().catch(done);
    graph=null;
    document.removeEventListener('visibilitychange',sync);
    window.removeEventListener('pagehide',hide);
    window.removeEventListener('pageshow',show);
  }

  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',hide);
  window.addEventListener('pageshow',show);
  window.RuaSound=Object.freeze({enable,mute,pause,update,door,board,arrive,sinal,mare,estufa,flor,step,reset,dispose});
})();
