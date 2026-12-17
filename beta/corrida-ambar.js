// O tempo é medido pelo relógio real. Autopasseio e veículos não entram na prova.
export const partida=Object.freeze({x:0,z:-17.1});
export const portais=Object.freeze([{x:-2.4,z:-5},{x:2.4,z:6},{x:0,z:17.7}].map(Object.freeze));
export const perto=(a,b,r=1.65)=>(a.x-b.x)**2+(a.z-b.z)**2<=r*r;
export function corrida(){
 let inicio=null,indice=0,distancia=0,anterior=null;
 return {
  get ativa(){return inicio!==null},
  get indice(){return indice},
  get total(){return portais.length},
  iniciar(p,agora){
   if(inicio!==null||!perto(p,partida,1.8)||!Number.isFinite(agora))return false;
   inicio=agora;indice=0;distancia=0;anterior={x:p.x,z:p.z};return true;
  },
  cancelar(){if(inicio===null)return false;inicio=null;indice=0;anterior=null;return true},
  passo(p,agora){
   if(inicio===null)return null;
   if(agora-inicio>120000){this.cancelar();return {tempoEsgotado:true}}
   distancia+=Math.hypot(p.x-anterior.x,p.z-anterior.z);anterior={x:p.x,z:p.z};
   if(!perto(p,portais[indice]))return null;
   if(++indice===portais.length){
    const ms=Math.round(agora-inicio);inicio=null;anterior=null;
    return ms>=4700&&distancia>=29?{fim:true,ms}:{invalida:true};
   }
   return {portal:indice}
  },
  segundos(agora){return inicio===null?null:Math.max(0,Math.floor((agora-inicio)/1000))}
 };
}
