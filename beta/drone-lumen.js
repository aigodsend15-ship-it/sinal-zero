// The five urban stops share world coordinates with the mesh and the HUD.
// The long-distance Serra line is deliberately rail-only.
export const bases = Object.freeze([
  ['mirante','Mirante','Praça do Mirante',0,13.6,'ambar'],
  ['ambar','Âmbar','Estação Âmbar',0,82.5,'mirante'],
  ['ponte','Ponte','Ponte do Pulso',0,47.5,'ambar'],
  ['garapa','Garapa','Café Garapa',-9.6,89.9,'cais'],
  ['cais','Cais','Cais da Roda',-5.9,125.8,'garapa']
].map(([id,nome,titulo,x,z,par])=>Object.freeze({id,nome,titulo,x,z,par,vehicle:'drone',direction:z>47.5?-1:1,yaw:par==='mirante'||par==='garapa'?Math.PI:0})));

const distancia=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function baseMaisProxima(p) {
  return bases.reduce((a,b)=>distancia(p,a)<=distancia(p,b)?a:b);
}

// Choose the destination while the simulation is paused. Closing by Escape,
// browser back or the X must never activate a trip.
export function escolherVoo({p,pausar,retomar,voar}) {
  if (document.getElementById('destino-drone')) return;
  const origem=baseMaisProxima(p);
  if (distancia(origem,p)>=1.86) return;
  const box=document.createElement('dialog');
  box.id='destino-drone';
  box.setAttribute('aria-labelledby','titulo-voo');
  box.innerHTML='<header><div><small></small><h1 id="titulo-voo">Para onde?</h1></div><button aria-label="Fechar destinos" autofocus>×</button></header><nav aria-label="Destinos do drone"></nav><p>Voo grátis com pouso automático. Desvie com o controle ou toque em Pairar para curtir a vista.</p>';
  box.querySelector('small').textContent='DRONE  /  '+origem.titulo.toLocaleUpperCase('pt-BR');
  box.querySelector('button').onclick=()=>box.close();
  let escolha;
  const rotas=bases.filter(a=>a!==origem).sort((a,b)=>
    (b.id===origem.par)-(a.id===origem.par)||distancia(a,origem)-distancia(b,origem));
  for(const alvo of rotas){
    const btn=document.createElement('button'), metros=document.createElement('span');
    btn.dataset.destino=alvo.id;
    btn.textContent=alvo.titulo;
    metros.textContent=Math.round(distancia(origem,alvo))+' m ↗';
    btn.append(metros);
    btn.onclick=()=>{escolha=alvo.id;box.close()};
    box.querySelector('nav').append(btn);
  }
  box.onclose=()=>{
    box.remove();
    retomar();
    if(escolha)voar(escolha);
  };
  document.body.append(box);
  pausar();
  box.showModal();
}
