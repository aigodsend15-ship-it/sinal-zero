// Orientação usa a mesma posição do avatar e não move a câmera por conta própria.
const $ = id => document.getElementById(id);
const guardar = 'sz.pages.lumen.controles.v1';
const texto = (el, v) => { if (el.textContent !== v) el.textContent = v };
const esconder = (el, v) => { if (el.hidden !== v) el.hidden = v };
const limitar = n => Math.max(0, Math.min(1, n));

// Entrada normalizada. A curva original é mantida até a pessoa optar pela zona neutra.
export function eixo(x, z, neutro = false) {
  if (!neutro) return [x, z];
  const d = Math.hypot(x, z);
  if (d <= .13) return [0, 0];
  const k = limitar((d - .13) / .87) / d;
  return [x * k, z * k];
}

export function controles({p, canvas, stop}) {
  const sens = $('sensibilidade'), neutro = $('precisao'), mapa = $('mapa');
  const guia = $('guia'), seta = $('rumo'), parar = $('parar'), aviso = $('instrucoes');
  const pc = aviso.querySelector('.pc'), cel = aviso.querySelector('.cel');
  const hud = $('hud'), alvo = $('alvo'), metros = $('metros');
  const linha = mapa.querySelector('.linhas-link'), expresso = $('expresso');
  let ganho = 1, ultimaViagem = null, saida = 0, fimAviso = 0, origem = null;
  try {
    const v = JSON.parse(sessionStorage.getItem(guardar));
    if (Number.isInteger(v?.sens) && v.sens >= 50 && v.sens <= 150 && v.sens % 5 === 0) ganho = v.sens / 100;
    neutro.checked = v?.neutro === true;
  } catch {}
  function ajustar(valor) {
    const n = Math.round(valor);
    ganho = n / 100;
    sens.value = String(n);
    texto($('ganho'), n + '%');
  }
  ajustar(100 * ganho);
  function gravar() {
    try { sessionStorage.setItem(guardar, JSON.stringify({sens: Math.round(100 * ganho), neutro: neutro.checked})) } catch {}
  }
  sens.oninput = () => ajustar(Number(sens.value));
  sens.onchange = () => { ajustar(Number(sens.value)); gravar() };
  neutro.onchange = gravar;
  parar.onclick = () => { stop(); guia.hidden = true; canvas.focus({preventScroll:true}) };
  // Depois de fechar controles/lojas, reabrir o mapa nos destinos, não no rodapé.
  mapa.addEventListener('close', () => { mapa.scrollTop = 0 });

  function ajuda(tipo) {
    ultimaViagem = tipo;
    if (!tipo) { aviso.hidden = true; return }
    saida = p.z < 47.5 ? 1 : -1;
    const trem = tipo === 'train';
    texto(pc, trem ? 'Ande pelo vagão com WASD · V muda a câmera' : 'A/D para os lados · W acelera · S reduz · V muda a câmera');
    texto(cel, trem ? 'Ande pelo vagão com o controle. Arraste para olhar.' : 'Controle: lados para manobrar, frente para acelerar e trás para reduzir.');
    fimAviso = performance.now() + 6100;
    aviso.hidden = false;
  }
  function update({goal, riding, prova, zone}) {
    const z = p.z, ambar = z > 47.5;
    const lado = z >= 80 ? 'ambar' : z > 15 ? 'ponte' : 'mirante';
    if (hud.dataset.area !== lado) hud.dataset.area = lado;
    if (origem !== ambar) {
      origem = ambar;
      linha.href = './transportes.html#' + (ambar ? 'ambar' : 'mirante');
      expresso.href = './expresso.html' + (ambar ? '?volta=1' : '');
      texto(expresso.querySelector('span'), ambar ? 'Voltar ao Mirante' : 'Viajar a Âmbar');
    }
    texto($('aqui'), zone || $('zona').textContent);
    const marca = Math.round(100 * limitar((z - 15) / 65)) + '%';
    if ($('posicao').style.left !== marca) $('posicao').style.left = marca;
    if (riding !== ultimaViagem) {
      ajuda(riding);
      texto($('orientacao'), riding ? 'Desça na estação para escolher outro destino.' : 'Escolha onde embarcar ou explore a pé.');
    }
    if (!aviso.hidden && performance.now() >= fimAviso) aviso.hidden = true;
    const auto = !riding && goal && Number.isFinite(goal.x) && Number.isFinite(goal.z);
    const mostrar = !prova && !!(riding || auto);
    esconder(guia, !mostrar);
    if (!mostrar) return;
    esconder(parar, !!riding);
    const trem = riding === 'train';
    const ida = riding ? (p.transit?.direction ?? saida) > 0 : goal.z > z;
    const fim = ida ? (trem ? 81.3 : 82.5) : (trem ? 13.7 : 13.6);
    const trip = p.transit;
    const alto = trip?.lift && trip.target;
    const d = alto ? (1-trip.progress)*trip.dist : riding ? Math.abs((p.transit?.dest ?? fim) - (p.transit?.z ?? z)) : Math.hypot(goal.x - p.x, goal.z - z);
    const nome = trip?.express ? (ida ? 'Serra Alta' : 'Âmbar') : trip?.target?.nome ?? (riding ? (ida ? 'Âmbar' : 'Mirante') :
      goal.z >= 80 && z < 80 ? 'Âmbar' : goal.z <= 15 && z > 15 ? 'Mirante' :
      goal.z > 15 && goal.z < 80 ? 'Ponte' : goal.nome || 'A pé');
    texto(alvo, nome);
    const fase = p.transit?.phase;
    const subida = alto && fase==='ride' && trip.offset<trip.lift;
    const descida = alto && fase==='ride' && trip.offset>=trip.lift+trip.cruise;
    texto(metros, fase === 'stopped' || fase === 'exit' ? 'Chegou' :
      fase === 'arrival' ? 'Chegando' : trip?.hover ? 'Pairando' : subida ? 'Subindo' : descida ? 'Pousando' : Math.max(1, Math.round(d)) + ' m');
    // A seta é relativa ao olhar, inclusive em primeira pessoa; não dê giros no fim.
    const ang = riding ? (typeof trip?.heading==='number' ? trip.heading : ida ? 0 : Math.PI) : Math.atan2(goal.x - p.x, goal.z - z);
    const dir = Math.round((ang - p.yaw) * 180 / Math.PI);
    const rot = 'rotate(' + dir + 'deg)';
    if (seta.style.transform !== rot) seta.style.transform = rot;
  }
  return {update, speed: () => 1, look: () => ganho, stick: (x, z) => eixo(x, z, neutro.checked)};
}
