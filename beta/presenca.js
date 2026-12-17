// GitHub Pages: local player only. No network, login or simulated peers.
const nickOK = /^[\p{L}\p{Nd} ._-]{2,20}$/u;
function read(storage,key,win){
  try {
    const raw=win[storage].getItem(key);
    if(!raw||raw.length>512)return null;
    const v=JSON.parse(raw);
    if(typeof v?.nick!=='string'||!nickOK.test(v.nick)||!/[\p{L}\p{Nd}]/u.test(v.nick)||
       typeof v?.skin!=='string'||!/^(veloz|prisma|orbita)-(ciano|brasa|iris|ouro)$/.test(v.skin))return null;
    return {nick:v.nick,skin:v.skin};
  } catch {return null}
}
export function createPresence(win=window){
 const local=read('sessionStorage','sz.pages.beta.me',win)??read('localStorage','sz.pages.beta.prefs',win)??{nick:'Visitante',skin:'veloz-ciano'};
 const me=Object.freeze({...local,id:'solo',x:0,z:-10,yaw:0});
 const hud=win.document?.getElementById('online');
 if(hud){hud.textContent='Modo solo';hud.title='Nesta edição você explora a sós.';hud.setAttribute('aria-label',hud.title)}
 const noop=()=>{};
 return {update:noop,praca:noop,peers:Object.freeze([]),me,destroy:noop};
}
