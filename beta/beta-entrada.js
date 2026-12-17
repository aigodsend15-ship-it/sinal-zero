import {perfilAtual, normalizarPerfil, salvarPerfil, limparPerfil} from './profile.js?v=80ea9de2e00274';
// Sinal Zero, Rota 07 · adaptação do panorama procedural original de Lumen.
const {sin,cos,PI,max,min}=Math,TAU=2*PI;
function pintar(canvas,W,H,alto){
 const c=canvas.getContext('2d'),u=H/800;
 let s=1414;
 const r=()=> (s=s*16807%2147483647)/2147483647;
 const zona=alto?.655:.535,meio=W*zona,h=alto?.744:.751;
 const chao=h*H;
 function rect(x,y,w,l,f){c.fillStyle=f;c.fillRect(x,y,w,l)}
 function grad(y,y2,...a){
   const f=c.createLinearGradient(0,y,0,y2);
   a.forEach((s,i)=>f.addColorStop(i/(a.length-1),s));return f;
 }
 function ponto(x,y,w,l,f){
   c.beginPath();c.ellipse(x,y,w,l,0,0,TAU);c.fillStyle=f;c.fill();
 }
 function halo(x,y,w,l,cor,a=1){
  c.save();c.translate(x,y);c.scale(w,l);c.globalAlpha*=a;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,cor);g.addColorStop(.22,cor+'85');g.addColorStop(1,cor+'00');rect(-1,-1,2,2,g);c.restore()
 }
 function pol(f,...v){
  c.beginPath();c.moveTo(...v[0]);for(let i=1;i<v.length;i++)c.lineTo(...v[i]);
  c.closePath();c.fillStyle=f;c.fill()
 }
 function lin(f,w,...v){
  c.beginPath();c.moveTo(...v[0]);for(let i=1;i<v.length;i++)c.lineTo(...v[i]);
  c.strokeStyle=f;c.lineWidth=w;c.stroke()
 }
 function arc(x,y,w,l,f,d,a=0,b=TAU,o=0){
  c.beginPath();c.ellipse(x,y,w,l,o,a,b);c.strokeStyle=f;c.lineWidth=d;c.stroke()
 }
 rect(0,0,W,H,grad(0,chao,'#060f2d','#122e60','#2e5894','#7693bc','#f4b397'));
 halo(meio,H*.395,H*.63,H*.55,'#a2e7f9',.63);
 halo(W*.95,H*.34,H*.45,H*.5,'#5441a5',.52);
 for(let i=0;i<370;i++){
  let x=W*r(),y=H*r()*.53;
  ponto(x,y,u*(.4+r()),u*(.4+r()),i%5?'#f2ffff99':'#a6fdffc5')
 }
 const mx=meio+H*(alto?.145:.09),my=H*(alto?.307:.286),mr=H*(alto?.132:.159);
 halo(mx,my,mr*2.22,mr*2.25,'#ffe8c1',.62);
 ponto(mx,my,mr,mr,grad(my-mr,my+mr,'#ffeed7','#ffdec1','#f6a98b'));
 ponto(mx-.113*mr,my-.034*mr,mr*.966,mr*.966,grad(my-mr,my+mr,'#102956','#325884','#6579a3'));
 arc(mx,my,mr*1.58,mr*.296,'#ffcba12b',.56*u,0,TAU,-.36);
 arc(mx,my,mr*1.37,mr*.267,'#fbe8d683',1.12*u,.32,2.88,-.36);
 arc(mx,my,mr*1.38,mr*.249,'#defaff7a',.7*u,0,TAU,-.36);
 halo(mx+mr*.76,my-mr*.66,mr*.41,mr*.44,'#ffddaa',.76);
 for(let i=0;i<68;i++){
  const y=H*(.12+r()*.57),x=W*r(),w=u*(15+r()*180);
  halo(x,y,w,1+u*r()*3,'#a6d7ee',.10)
 }
 // Variação de escala e bruma separam a cidade do primeiro plano.
 function torre(x,y,w,base,ind){
  const capa=['#617da2','#344e7b','#142c52','#081733'][ind];
  const lateral=['#496a8e','#273963','#0e2444','#050d22'][ind];
  const teto=['#8eafcf','#649bc9','#3077a2','#32709b'][ind];
  const lume=r()>.64?'#ffb695':'#76ecff';
  const t=u*(.7+ind*.18);
  rect(x,y,w,base-y,capa);rect(x+w*.69,y,w*.31,base-y,lateral);
  rect(x,y,w,max(.45,t),teto);rect(x+w*.68,y,t,base-y,'#a5effc25');
  if(r()>.36)rect(x+w*.13,y-w*.1,w*.62,w*.1,lateral);
  if(r()>.4){let h=w*(.12+r()*.74);
   rect(x+w*.46,y-h,1.3*t,h,capa);ponto(x+w*.46,y-h,1.35*t,1.35*t,'#ffb393')
  }
  if(ind<1)return;
  const paso=ind===3?12*t:8*t,iw=ind===3?7*t:3.8*t;
  const luces=['#b5fafd','#ffe5ba','#83b9ee','#e1a4f9'];
  let i=r()*4|0;
  for(let y1=y+4*t;y1<base;y1+=paso){
   if(ind===3)rect(x+1,y1,w-2,paso*.62,'#133358a8');
   for(let X=x+2*t;X+iw<x+w;X+=iw+1.7*t){
    if(r()<.48)continue;
    c.globalAlpha=(.22+r()*.68)*ind/3;
    rect(X,y1+2*t,iw,r()>.75?1.3*t:paso*.34,luces[r()>.68?(i+1)%4:i]);
   }
   c.globalAlpha=1;
  }
  if(ind>1&&r()>.45){
   const x1=x+w-.11*w,y1=y+w*.1,h1=(base-y)*(.15+r()*.64);
   rect(x1,y1,t*1.6,h1,lume);halo(x1,y1+h1*.5,11*t,h1*.86,lume,.45)
  }
 }
 for(let i=0;i<3;i++){
  let x=-45*u;
  while(x<W){
   const w=u*(11+r()*35)*(1+i*.47);
   const n=Math.min(.54,Math.abs(x-meio)/H),y=chao-H*(.052+i*.041+r()*(.14+.67*n));
   torre(x,max(y,H*(.56-i*.019-.52*n)),w,chao,i);x+=w*(.89+r()*.23)
  }
  halo(meio,chao-H*.04,W*.66,H*(.18-i*.028),'#ffb895',.60-.16*i)
 }
 // Cada torre em primeiro plano recebe um lado escuro, antenas e luzes no teto.
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const w=(36+r()*57)*u,x=side<0?w*(i*.69-.5):W-w*(i*.60+.5);
  let y=H*(.035+r()*.30+i*.072);
  if(Math.abs(x-meio)<w*1.8)y=max(y,H*.55);
  torre(x,y,w,chao,3);
 }
 // Cobertura da Estufa Celeste.
 const ex=meio+H*(alto?.097:.149),ey=chao-u*36,er=H*(alto?.105:.124);
 function estufa(){
  halo(ex,ey-er*.48,er*1.66,er*1.54,'#f489c7',.74);
  c.save();c.translate(ex,ey);c.scale(er,er);
  c.beginPath();c.ellipse(0,0,1,.92,0,PI,TAU);c.clip();
  rect(-1,-1,2,1,grad(-1,0,'#b5e3ffa8','#1d657090','#142248'));
  for(let i=0;i<12;i++)rect(r()*2-1,-.92,r()*.1,1,'#98caff1c');
  pol('#531938',[-.09,0],[.05,-.48],[.06,-.31],[.08,0]);
  lin('#ffbf928c',.021,[-.05,.02],[.064,-.37],[.31,-.56]);
  lin('#ffc6aa',.022,[0,0],[-.04,-.37],[-.25,-.50]);
  for(let j=0;j<12;j++){
   const x=.43*cos(j*.572),y=-.455-.21*sin(j*.574)-Math.pow(1-Math.abs(x),4)*.13;
   halo(x,y,.38,.18,'#ff73bc',.74);
   for(let i=0;i<60;i++){
    const b=r()*.033+.008;ponto(x+(r()-.5)*.45,y+(r()-.5)*.184,b,b*.8,['#fe88a8','#ef6a98','#ffb0bc','#fee3de'][i%4])
   }
  }
  c.restore();
  for(let i=-4;i<5;i++){
   const rx=er*max(.012,Math.abs(sin(i*PI/8)));
   arc(ex,ey,rx,er*.92,'#0c254e',2.6*u,PI,TAU);
   arc(ex,ey,rx,er*.92,'#a0eff5',.67*u,PI,TAU)
  }
  for(let i=1;i<=3;i++){
   const x=sin(i*PI/8)*er,y=ey-cos(i*PI/8)*er*.92;
   arc(ex,y,x,x*.09,'#9defff8f',1.12*u,0,PI)
  }
  rect(ex-er,ey,er*2,chao-ey,'#06152a');rect(ex-er,ey,er*2,2*u,'#a1f8f5');
  for(let i=0;i<20;i++){
   const x=ex-er+2*u+i*.1*er;
   rect(x,ey+5*u,.07*er,11*u,i%3?'#a09fc9':'#f3beaa')
  }
 }
 estufa();
 // Métro suspendu, caténaires et vitrines.
 const py=chao-15*u,step=85*u;
 for(let i=0;i<W/step+1;i++){
  const x=i*step;
  lin('#0c2342',.94*u,[x,py-62*u],[x+step*.43,py-56*u],[x+step,py-62*u]);
  rect(x,py-62*u,1.6*u,74*u,'#0e2445');ponto(x,py-62*u,1.7*u,1.8*u,'#ffd6a6');
 }
 rect(0,py,W,18*u,'#07172c');rect(0,py-1*u,W,2.1*u,'#ffbc82');
 rect(0,py+3*u,W,1.35*u,'#5085aa');
 for(let i=0;i<W/(29*u);i++){
  const x=i*29*u;rect(x,py+5*u,23*u,3*u,i%4?'#258ea5':'#ffb77b')
 }
 function trem(x){
  const y=py-8*u;
  c.save();c.translate(x,y);c.scale(u,u);
  pol('#f79757',[0,-37],[199,-37],[213,-29],[217,-3],[208,2],[0,2]);
  pol('#0b2441',[0,-34],[200,-34],[209,-28],[213,-5],[0,-5]);
  rect(0,-8,213,2,'#ffb972');
  for(let i=0;i<14;i++){
   const x=i*14.15;
   rect(x+3,-29,11,16,i%3?'#fcc487':'#99cfe1');rect(x+3,-29,11,2,'#fff0bc');
   if(i%5===2)rect(x+4,-29,9,27,'#c57943');
   rect(x+2,-22,13,.7,'#1f3358aa');
   if(r()>.2){ponto(x+7,-18,2.2,2.4,'#673f4f');rect(x+5,-16,5,4,'#58354c')}
  }
  pol('#578399',[201,-28],[207,-25],[210,-13],[200,-13]);
  rect(0,-40,185,2,'#8db2ca');rect(0,2,215,5,'#07152a');
  lin('#082344',1.5,[90,-37],[81,-46],[106,-52],[116,-52]);
  rect(210,-6,7,2.5,'#ffedc4');halo(217,-5,37,14,'#ffbb74',.90);
  c.restore()
 }
 trem(meio-213*u);
 const len=H-chao;
 // Feathered reflection made once from the nearest city tiles, no per-frame reads.
 const reflet=document.createElement('canvas');reflet.width=W;reflet.height=Math.ceil(len);
 const rc=reflet.getContext('2d');rc.translate(0,len);rc.scale(1,-1);rc.drawImage(canvas,0,chao-len,W,len,0,0,W,len);
 rect(0,chao,W,len,'#0b2442');
 for(let i=0;i<len;i+=max(1,Math.floor(2*u))){
  const d=max(1,Math.floor(2*u));c.globalAlpha=.57-.38*i/len;
  c.drawImage(reflet,0,i,W,d,r()*u*(10+48*i/len)-6*u,chao+i,W,d)
 }
 c.globalAlpha=1;
 for(let i=0;i<1850;i++){
  const x=r()*W,y=r()*len;
  c.globalAlpha=r()*.31*(1-y/len*.44);rect(x,chao+y,u*(1+r()*25),u*(r()*1.3+.6),i%4?'#45a4cc':'#ecc9d6')
 }
 c.globalAlpha=1;halo(ex,chao+len*.4,er,er*.85,'#fa7fa1',.44);
 for(let i=0;i<18;i++){
  const x=W*r(),f=i%2?'#ffa452':'#49cbe8';
  halo(x,chao,7*u,70*u,f,.46);
  for(let j=0;j<16;j++){const v=r()*len*.78;rect(x+(r()-.5)*u*14,chao+v,r()*12*u,.72*u,f+'5a')}
 }
 // Wires and a dark waterfront railing on the near edge.
 const st=H*.92;
 for(let i=0;i<7;i++)rect(i*W/6-4*u,st,u*6,H-st,'#050f21');
 rect(0,st,W,5*u,'#040e1e');rect(0,st,W,1*u,'#4698b7');
 const pole=W-24*u;
 rect(pole,H*.094,3.1*u,chao-H*.094,'#050d22');
 lin('#0b162d',2*u,[pole,H*.14],[W-80*u,H*.14],[W-94*u,H*.16]);
 halo(W-94*u,H*.16,30*u,23*u,'#ff966e',.7);
 ponto(W-94*u,H*.16,6*u,1.75*u,'#ffe5bb');
 for(let i=0;i<165;i++){
  const x=r()*W,y=r()*H;lin('#9feafe2b',u*.7,[x,y],[x-2*u,y+11*u])
 }
 return {meio,chao,ex,ey,alto};
}

(() => {
  const $ = s => document.querySelector(s);
  const temp = 'sz.pages.beta.me', prefs = 'sz.pages.beta.prefs', look = 'sz.pages.beta.look';

  // Local profile, never a network login. No shared lobby in this edition.
  const forget = $('#esquecer');
  if (forget) {
    forget.disabled = false;
    forget.onclick = async () => {
      forget.disabled = true;
      const msg = $('#resultado');
      msg.textContent = 'Apagando visitante…';
      let localOK = true;
      try { if (limparPerfil() === false) localOK = false; } catch { localOK = false; }
      try { localStorage.removeItem(prefs); } catch { localOK = false; }
      try {
        sessionStorage.removeItem(temp);
        sessionStorage.removeItem(look);
      } catch { localOK = false; }
      msg.textContent = localOK ?
        'Nick e visual apagados neste navegador.' :
        'A limpeza não foi concluída. Confira as permissões de armazenamento do navegador.';
      if(!localOK)forget.disabled=false;
    };
    return;
  }
  const form = $('#entrada'), nick = $('#nick'), join = $('#entrar'), remember = $('#lembrar');
  const error = $('#erro'), title = $('#entrar span');
  const shapes = {veloz:'Veloz', prisma:'Prisma', orbita:'Órbita'};
  const fields = ['corpo','cabelo','altura'];
  const appearance = () => normalizarPerfil(Object.fromEntries(fields.map(k => [k, form.elements[k].value])));
  let preview;
  function update() {
    const shape = form.elements.forma.value;
    const color = form.elements.cor.value;
    const colorName = form.querySelector('[name=cor]:checked').getAttribute('aria-label');
    const perfil = appearance();
    Object.assign($('.portal').dataset, {forma:shape, cor:color}, perfil);
    $('#tom').textContent = colorName;
    const [corpo, cabelo, altura] = fields.map(k => form.elements[k].selectedOptions[0].text);
    $('.scene').setAttribute('aria-label',
      'Prévia em Lumen. Corpo: ' + corpo + '. Cabelo: ' + cabelo + '. Altura: ' + altura +
      '. Traje ' + shapes[shape] + ' em ' + colorName + '.');
    preview?.(shape + '-' + color, perfil);
  }
  function choose(value) {
    if (typeof value !== 'string' || !/^(veloz|prisma|orbita)-(ciano|iris|brasa|ouro)$/.test(value)) return;
    const [shape, color] = value.split('-');
    form.elements.forma.value = shape;
    form.elements.cor.value = color;
  }
  try {
    const saved = JSON.parse(localStorage.getItem(prefs));
    if (saved && typeof saved.nick === 'string') {
      nick.value = saved.nick;
      choose(saved.skin);
      remember.checked = true;
    }
  } catch {}
  function refresh() {
    try {
      const active = JSON.parse(sessionStorage.getItem(temp));
      if (active && typeof active.nick === 'string') {
        nick.value = active.nick;
        choose(active.skin);
      }
      choose(sessionStorage.getItem(look));
    } catch {}
    try {
      const perfil = perfilAtual();
      for (const k of fields) form.elements[k].value = perfil[k];
    } catch {}
    update();
    busy(false);
  }
  function busy(on) {
    for (const el of form.elements) el.disabled = on;
    form.setAttribute('aria-busy', String(on));
    title.textContent = on ? 'Entrando…' : 'Entrar no Mirante';
  }
  refresh();
  window.addEventListener('pageshow', e => {
    if (!e.persisted) return;
    try {
      if (!sessionStorage.getItem(temp) && !localStorage.getItem(prefs)) form.reset();
    } catch {}
    refresh();
  });
  form.onchange = update;
  // A entrada funciona mesmo antes de carregar a prévia jogável.
  import('./atelier-perfil.js?v=80ea9de2e00274').then(({montarProvador}) => {
    preview = montarProvador($('#modelo'), $('#girar'));
    update();
  }).catch(() => {});
  nick.oninput = () => {
    error.textContent = '';
    nick.removeAttribute('aria-invalid');
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (join.disabled) return;
    const name = nick.value.normalize('NFC').trim().replace(/ +/g, ' ') || 'Visitante';
    if (!/^[\p{L}\p{Nd} ._-]{2,20}$/u.test(name) || !/[\p{L}\p{Nd}]/u.test(name)) {
      error.textContent = 'Use de 2 a 20 caracteres, com pelo menos uma letra ou número. Também valem espaço, ponto, hífen e sublinhado.';
      nick.setAttribute('aria-invalid', 'true');
      nick.focus();
      return;
    }
    nick.value = name;
    const skin = form.elements.forma.value + '-' + form.elements.cor.value;
    const perfil = appearance();
    error.textContent = '';
    busy(true);
    const me={id:'solo',nick:name,skin,x:0,z:-10,yaw:0};
    try {
      sessionStorage.setItem(temp, JSON.stringify(me));
      sessionStorage.removeItem(look);
    } catch {}
    try {
      if (remember.checked) localStorage.setItem(prefs, JSON.stringify({nick:name,skin}));
      else localStorage.removeItem(prefs);
    } catch {}
    try { salvarPerfil(perfil, remember.checked); } catch {}
    location.assign('./mirante.html');
  };
  // Paint the city's skyline once on resize. No render loop or external assets.
  const canvas = $('#panorama');
  if (!canvas.getContext('2d')) return;
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(1.6, devicePixelRatio || 1, Math.sqrt(1220000/(w*h)));
    const width = Math.round(w*dpr), height = Math.round(h*dpr);
    if (canvas.width === width && canvas.height === height && canvas.dataset.ready) return;
    canvas.width = width;
    canvas.height = height;
    pintar(canvas, width, height, matchMedia('(max-width:760px)').matches);
    canvas.dataset.ready = '1';
  };
  fit();
  if (window.ResizeObserver) new ResizeObserver(fit).observe(canvas);
  else window.addEventListener('resize', fit);
})();

