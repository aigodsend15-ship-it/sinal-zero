// Área do polegar em pixels CSS, independente da resolução e do DPR do jogo.
const {min,max,hypot}=Math;
const px=n=>n+'px';
// The invisible hit area must not change the original stick sensitivity.
export const alcance=diameter=>diameter*.32;
export function deslocamento(dx,dy,raio){
 const d=max(raio,hypot(dx,dy));
 return [dx/d,-dy/d];
}

// A base nasce no ponto de contato. Um segundo toque pode girar a câmera
// no canvas, mas nunca assume o controle deste dedo nem encerra seu gesto.
export function controleFlutuante(zona,polegar,{permitir,normalizar,iniciar}){
 let dono=null,x=0,z=0,ox=0,oy=0,raio=0;
 function zerar(){
   const liberar=dono;
   dono=null;x=z=0;
   zona.removeAttribute('data-ativo');
   polegar.style.transform='';
   // lostpointercapture pode chegar depois de a interação já ter terminado.
   if(liberar!==null&&zona.hasPointerCapture(liberar))zona.releasePointerCapture(liberar);
 }
 zona.onpointerdown=e=>{
   if(dono!==null||e.button!==0||!permitir())return;
   const q=zona.getBoundingClientRect(),u=e.clientX-q.left,v=e.clientY-q.top;
   if(!Number.isFinite(u)||!Number.isFinite(v)||u<0||v<0||u>=q.width||v>=q.height)return;
   // Aceita inclusive um toque não primário, quando o usuário já olha com
   // outro dedo. Pen e mouse também servem se a zona estiver visível.
   raio=alcance(polegar.parentElement.getBoundingClientRect().width);
   if(!(raio>0))return;
   try{zona.setPointerCapture(e.pointerId)}catch{return}
   dono=e.pointerId;ox=e.clientX;oy=e.clientY;
   x=z=0;
   zona.style.setProperty('--base-x',px(u));
   zona.style.setProperty('--base-y',px(v));
   zona.dataset.ativo='';
   e.preventDefault();
   iniciar();
 };
 zona.onpointermove=e=>{
   if(dono!==e.pointerId||!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return;
   [x,z]=normalizar(...deslocamento(e.clientX-ox,e.clientY-oy,raio));
   // Keep the knob fully inside the unchanged ring (42% knob, 29% travel).
   const t=raio*min(1,.29/(.32*hypot(x,z)));
   polegar.style.transform='translate('+px(x*t)+','+px(-z*t)+')';
 };
 const fim=e=>{if(dono===e.pointerId)zerar()};
 zona.onpointerup=zona.onpointercancel=zona.onlostpointercapture=fim;
 return {get active(){return dono!==null},get x(){return x},get z(){return z},clear:zerar};
}
