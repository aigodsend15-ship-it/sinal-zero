// A transferência entre as duas linhas é sempre a pé. Não há segundo relógio,
// mudança de tela ou trem local simulado a milhares de metros da cidade.
import {transit} from './vagao-sol.js?v=d9331c429563f2';
import {express} from './express-sol.js?v=d9331c429563f2';
export function rede(){
 const urbana=transit(),linha01=express();
 const ativa=()=>linha01.riding?linha01:urbana;
 const maisPerto=p=>linha01.riding||(!urbana.riding&&linha01.label(p))?linha01:urbana;
 return {
   get riding(){return linha01.riding||urbana.riding},
   get vehicle(){return ativa().vehicle},
   get train(){return ativa().train},
   label:p=>maisPerto(p).label(p),
   toggle:(p,id)=>maisPerto(p).toggle(p,id),
   step:(p,dt,keys)=>ativa().step(p,dt,keys),
   boom:p=>ativa().boom(p),
   skip:p=>linha01.skip(p),
   scenery:(r,p,eco)=>linha01.scenery(r,p,eco),
   draw(r,p,eco,first){
     if(p.z<220)urbana.draw(r,p,eco,first);
     linha01.draw(r,p,eco,first)
   }
 };
}
