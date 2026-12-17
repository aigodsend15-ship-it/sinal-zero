import {perfilAtual, normalizarPerfil, salvarPerfil, limparPerfil} from './profile.js?v=80ea9de2e00274';
// Mirante Zero · o postal é renderizado uma vez por tamanho de tela.
// Mesma praça em camadas: serra, torres, estufa, trem e reflexo da enseada.
const {sin,cos,PI,max,min}=Math,TAU=2*PI;
function pintar(canvas,W,H,alto){
 const c=canvas.getContext('2d'),u=H/800;
 let s=1414;
 const r=()=> (s=s*16807%2147483647)/2147483647;
 const meio=W*(alto?.69:.49),chao=H*.752;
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
 // Amanhecer: atmosfera, planeta, anéis de poeira e nuvens na contraluz.
 const mx=W*(alto?.60:.695),my=H*(alto?.34:.259),mr=min(H*.14,W*.16);
 rect(0,0,W,H,grad(0,chao,'#0a203f','#3566a4','#66abd2','#ffcfac','#ef907a','#6e668d'));
 halo(mx,my+H*.16,W*.58,H*.54,'#ffdda9',.97);
 halo(W*.22,H*.43,W*.47,H*.35,'#fa9eab',.63);
 for(let i=0;i<98;i++){
  const x=W*r(),y=H*r()*.29;
  ponto(x,y,u*(.46+r()),u*(.46+r()),i%5?'#f2ffff99':'#c4ffffbd')
 }
 const anel=(start,end)=>{
  for(const [a,w,t] of [[1.80,1.1,'#fcf4de'],[1.73,5,'#ffd8b9af'],[1.57,2,'#ffe6cf99'],[2.1,.8,'#ffdda686']])
    arc(mx,my,a*mr,mr*.18*a,t,u*w,start,end,-.33);
 };
 anel(PI,TAU);
 halo(mx,my,mr*1.75,mr*1.74,'#fff5b8',.67);
 ponto(mx,my,mr,mr,grad(my-mr,my+mr,'#efffff','#fff6d4','#fbb58d'));
 c.save();c.beginPath();c.arc(mx,my,mr,0,TAU);c.clip();
 for(let i=0;i<74;i++){
  const y=my+(r()-.5)*2*mr;
  lin(i%4?'#ffa06918':'#fffdea4d',u*(1+r()*6),[mx-mr,y+u*19],[mx+mr,y-u*19]);
 }
 c.restore();anel(0,PI);
 halo(mx-.5*mr,my+mr*.94,mr*1.33,mr*.54,'#fffac6',.9);
 for(let i=0;i<29;i++){
  const x=W*r(),y=H*(.19+r()*.28),w=u*(26+r()*101);
  halo(x,y,w*1.8,4*u,'#fff8df',.4);
  for(let j=0;j<12;j++){
   const a=r(),h=sin(PI*a)*u*(2+r()*9);
   ponto(x+w*(a-.5)*1.45,y-h*.8,w*.25,h,i%3?'#fff5ed20':'#fff2db36');
  }
 }
 // Silhuetas no vale, com a escala reduzida na direção da serra.
 for(let i=0;i<5;i++){
  const x=W*(alto?.514:.314)+sin(i*3.7)*u*54,y=H*.239+cos(i*2.23)*u*32,t=u*(4+i*1.65);
  lin('#142d4fad',u*1.42,[x-t,y-t*.24],[x-t*.34,y-t*.2],[x,y+t*.08],[x+t*.38,y-t*.17],[x+t,y-t*.21]);
 }
 // Cristas com faces iluminadas e sobreposição atmosférica.
 for(let j=0;j<3;j++){
  const base=H*(.485+j*.056),d=u*(74+j*19);
  for(let x=-d;x<W+d;x+=d*(.45+r()*.35)){
   const h=(36+66*r()+24*cos(x/d))*u,w=d*(.8+r()*.52);
   const y=base-h,x2=x+w,esq=x<mx?-1:1;
   const cor=['#a68fa3','#697e9a','#405a7b'][j];
   pol(cor,[x-w,base],[x-w*.46,y+h*.52],[x-w*.31,y+h*.48],[x,y],[x+w*.15,y+h*.22],[x+w*.24,y+h*.23],[x2,base],[x2,chao],[x-w,chao]);
   pol(j?'#ffd2b343':'#fff1df97',[x,y],[x+esq*w*.046,y+h*.26],[x-esq*w*.09,y+h*.23],[x-esq*w*.29,base],[x-esq*w*.195,y+h*.39],[x-esq*w*.43,y+h*.58]);
  }
  rect(0,base-H*.073,W,H*.08,grad(base-H*.073,base,'#fee2c100','#ffdfb852'));
 }
 // Variação de escala e bruma separam a cidade do primeiro plano.
 function torre(x,y,w,base,ind){
  const capa=['#85839e','#535b7c','#223855','#0f2039'][ind];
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
   const n=Math.min(.32,Math.abs(x-meio)/H),y=chao-H*(.022+i*.033+r()*(.18+.24*n));
   torre(x,max(y,H*(.58-i*.014-.36*n)),w,chao,i);x+=w*(.89+r()*.23)
  }
  halo(meio,chao-H*.04,W*.66,H*(.18-i*.028),'#ffb895',.60-.16*i)
 }
 // Cada torre em primeiro plano recebe um lado escuro, antenas e luzes no teto.
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const w=(36+r()*57)*u,x=side<0?w*(i*.69-.5):W-w*(i*.60+.5);
  let y=H*(.28+r()*.12+i*.038);
  if(Math.abs(x-meio)<w*1.8)y=max(y,H*.55);
  torre(x,y,w,chao,3);
 }
 // Torre Órbita: as elipses cruzadas do Mirante.
 {
  const x=W*(alto?.39:.202),y=.282*H,w=.054*H;
  lin('#24465e',1.8*u,[x,y-.113*H],[x,y]);
  for(let i=0;i<4;i++)rect(x-w*(i+1)*.25,y+(i-1)*.39*w,w*.5*(i+1),chao-y-(i-1)*.39*w,i%2?'#1b2a47':'#2c4463');
  rect(x,y-.4*w,w*.13,chao-y,'#febc86');
  for(let i=0;i<20;i++){
   const y1=y+w*(.91+i*.32);
   rect(x-w,y1,w*1.98,1.4*u,i%2?'#5475a6':'#69859b');
   rect(x+w*.91,y1,w*.09,5*u,'#ffa586');
  }
  for(const rot of [-.38,.38]){
   arc(x,y+1.3*w,w*2.45,w*.60,'#253d62',4*u,0,TAU,rot);
   arc(x,y+1.3*w,w*2.45,w*.60,rot>0?'#ffac83':'#80fff5',2.2*u,0,TAU,rot);
  }
  halo(x,y-.113*H,13*u,13*u,'#ff803d');
  ponto(x,y-.113*H,1.7*u,1.7*u,'#fff0c7');
 }

 // Cobertura da Estufa Celeste.
 const ex=W*(alto?.866:.725),ey=chao-u*36,er=min(W*.121,H*.112);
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
   for(let i=0;i<28;i++){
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
 // Viaduto em perspectiva. A altura dos painéis, dos pilares e do trem
 // depende da mesma profundidade, sem redesenhar no loop do jogo.
 const nivel=x=>H*(.669+.069*x/W);
 const escala=x=>H*((alto?.145:.12)-.093*x/W);
 const pt=(x,h)=>[x,nivel(x)-h*escala(x)];
 const faixa=(x,x2,a,b,f)=>pol(f,pt(x,a),pt(x2,a),pt(x2,b),pt(x,b));
 for(let i=0;i<9;i++){
  const x=(1-(1-i/10)**2)*W,dx=.15*escala(x);
  pol('#0b182c',pt(x,-.09),pt(x+dx,-.09),[x+dx,chao],[x,chao]);
  faixa(x,x+dx*.18,-.06,-.46,'#557186');
 }
 faixa(0,W,-.33,0,'#091429');faixa(0,W,-.15,-.02,'#496682');
 faixa(0,W,-.056,-.01,'#ffc58b');faixa(0,W,-.2,-.18,'#62e2e9');
 const frente=W*(alto?.594:.323);
 const nx=dim=>frente+dim*min(escala(frente),frente*.31);
 const ne=(dx,h)=>pt(nx(dx),h);
 pol(grad(nivel(0)-escala(0),nivel(0),'#fffff8','#b5cada','#52647a'),pt(0,.87),ne(-1.30,.87),ne(-1,.81),ne(-.17,.41),ne(0,.19),ne(-.04,.06),pt(0,.06));
 pol('#52647a',pt(0,.46),ne(-.58,.46),ne(-.028,.17),ne(-.04,.06),pt(0,.06));
 pol('#13243b',pt(0,.76),ne(-1.02,.76),ne(-.264,.43),ne(-.25,.36),pt(0,.36));
 faixa(0,nx(-1.35),.06,.135,'#ff834c');
 faixa(0,nx(-1.24),.77,.80,'#ffc27d');
 for(let x=nx(-1.86),i=0;x>0&&i<24;i++){
  const d=.3*escala(x);
  const [a,b]=pt(x,.68);
  faixa(x-d,x,.405,.68,grad(b,b+d,i%3?'#fff9d8':'#c3efff',i%3?'#ff9b6b':'#6daec6'));
  if(i%3!==2){
    ponto(a-d*.42,b+d*.52,d*.133,d*.139,'#744e54');
    faixa(x-d*.62,x-d*.23,.405,.477,'#5b3f4e');
  }
  faixa(x-d,x,.655,.692,'#ffedcd');
  faixa(x-d,x-d*.88,.412,.65,'#a1737ebd');
  if(i%4===2){
   faixa(x-d*1.22,x-d*1.88,.12,.78,'#293756');
   faixa(x-d*1.27,x-d*1.8,.42,.66,'#9ec5cf');
   x-=d*.79;
  }
  x-=d*1.29;
 }
 lin('#fff5da',2*u,ne(-1.2,.865),ne(-.98,.81),ne(-.25,.464));
 pol('#90bdd2',ne(-1.11,.72),ne(-.99,.72),ne(-.39,.456),ne(-.65,.456));
 faixa(0,nx(-.19),.28,.30,'#7bffff');
 lin('#ff955a',2.3*u,ne(-1.35,.10),ne(-.14,.20));
 const [hx,hy]=ne(-.16,.24);
 halo(hx,hy,u*45,u*23,'#ffcf75');
 ponto(hx,hy,6*u,1.8*u,'#ffffed');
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
 for(let i=0;i<680;i++){
  const x=r()*W,y=r()*len;
  c.globalAlpha=r()*.31*(1-y/len*.44);rect(x,chao+y,u*(1+r()*25),u*(r()*1.3+.6),i%4?'#45a4cc':'#ecc9d6')
 }
 c.globalAlpha=1;halo(ex,chao+len*.4,er,er*.85,'#fa7fa1',.44);
 for(let i=0;i<18;i++){
  const x=W*r(),f=i%2?'#ffa452':'#49cbe8';
  halo(x,chao,7*u,70*u,f,.46);
  for(let j=0;j<16;j++){const v=r()*len*.78;rect(x+(r()-.5)*u*14,chao+v,r()*12*u,.72*u,f+'5a')}
 }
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
  // Sorteio local de aparência; não escreve no perfil antes de entrar.
  const combinar = $('#combinar');
  if (combinar) combinar.onclick = () => {
    const sortear = itens => itens[Math.floor(Math.random() * itens.length)];
    const visual = form.elements;
    for (const field of fields) {
      const el = visual[field];
      el.value = sortear(Array.from(el.options)).value;
    }
    visual.forma.value = sortear(Object.keys(shapes));
    visual.cor.value = sortear(['ciano', 'brasa', 'iris', 'ouro'].filter(v => v !== visual.cor.value));
    update();
    $('#resultado-visual').textContent = $('.scene').getAttribute('aria-label');
  };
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
    pintar(canvas, width, height, matchMedia('(max-width:760px) and (min-height:471px), (max-width:539px)').matches);
    canvas.dataset.ready = '1';
  };
  fit();
  if (window.ResizeObserver) new ResizeObserver(fit).observe(canvas);
  else window.addEventListener('resize', fit);
})();

