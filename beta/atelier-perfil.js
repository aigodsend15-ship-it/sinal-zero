// Prévia do mesmo personagem usado no Mirante. Desenha só ao girar,
// mudar uma opção ou redimensionar. O cenário permanece em outra camada.
import {avatar} from './avatar.js?v=80ea9de2e00274';
import {camera} from './projecao.js?v=80ea9de2e00274';

export function montarProvador(canvas, girar) {
  const palco = canvas.parentElement;
  const ctx = canvas.getContext('2d', {alpha: true});
  if (!ctx) return () => {};

  let pose, lente, yaw = Math.PI + .34, toque, quadro;
  function pintar() {
    quadro = 0;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !pose) return;
    try {
      const dpr = Math.min(2.5, window.devicePixelRatio || 1, 1450 / h);
      const W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (!lente || canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
        // Lente longa com janela virtual: enquadra 2,34 m em todas as
        // alturas e evita distorção no rosto. Não aloca um canvas maior.
        const distancia = 8, focal = H * distancia / 2.34;
        lente = camera({getContext: () => ctx, width: focal / .94, height: focal / .88});
        lente.start({x: 0, z: -distancia, yaw: 0, pitch: 0}, 0, false);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const centro = W * .5, base = H * .94;
      const cor = getComputedStyle(canvas).color;
      ctx.fillStyle = '#02091ad9';
      ctx.beginPath();
      ctx.ellipse(centro, base, W * .40, H * .029, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.strokeStyle = cor;
      ctx.lineWidth = Math.max(1, H * .002);
      ctx.beginPath();
      ctx.ellipse(centro, base, W * .435, H * .036, 0, 0, 2 * Math.PI);
      ctx.stroke();
      const [x, y] = lente.ponto(0, 0, 0);
      ctx.translate(centro - x, base - y);
      avatar(lente, {x: 0, z: 0, yaw, walk: 0, ...pose}, .25, true);
      lente.flush();
      palco.classList.add('vivo');
      girar.hidden = false;
    } catch {
      // Se o desenho falhar, o SVG e os controles de entrada continuam vivos.
      lente = null;
      palco.classList.remove('vivo');
      girar.hidden = true;
    }
  }
  function mostrar() {
    if (!quadro) quadro = requestAnimationFrame(pintar);
  }
  girar.onclick = () => {
    yaw = (yaw + Math.PI / 4) % (2 * Math.PI);
    mostrar();
  };
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    toque = {id: e.pointerId, inicio: e.clientX, yaw};
  };
  canvas.onpointermove = e => {
    if (e.pointerId !== toque?.id) return;
    yaw = toque.yaw - Math.PI * (e.clientX - toque.inicio) / Math.max(70, canvas.clientWidth);
    mostrar();
  };
  canvas.onlostpointercapture = canvas.onpointercancel = canvas.onpointerup = () => { toque = null; };
  if (window.ResizeObserver) new ResizeObserver(mostrar).observe(canvas);
  else window.addEventListener('resize', mostrar);
  return (skin, perfil) => { pose = {skin, perfil}; mostrar(); };
}
