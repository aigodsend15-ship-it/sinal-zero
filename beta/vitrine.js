// A Feira e a Garagem oferecem testes locais. Nenhum teste registra compra:
// a carteira e o inventário antigos permanecem sob o controle de economia.js.
import {catalogo,veiculos,objetoDaLoja as equipadoAntes,veiculoAtivo as veiculoAntes} from './economia.js?v=80ea9de2e00274';
export {catalogo,veiculos,saldo,metas,marcarPonto,registrarTempo} from './economia.js?v=80ea9de2e00274';

const chave='sz.pages.beta.itens-em-teste.v1';
const conhecido=(v,lista)=>v===null||typeof v==='string'&&Object.hasOwn(lista,v);
let atual={},volatil=false;
function ler(){
 if(volatil)return atual;
 let bruto;
 try{bruto=globalThis.sessionStorage.getItem(chave)}
 catch{volatil=true;return atual}
 if(!bruto||bruto.length>200)return atual={};
 let data;
 try{data=JSON.parse(bruto)}catch{return atual={}}
 if(!data||typeof data!=='object'||Array.isArray(data))return atual={};
 const lembrado={};
 if(conhecido(data.efeito,catalogo))lembrado.efeito=data.efeito;
 if(conhecido(data.veiculo,veiculos))lembrado.veiculo=data.veiculo;
 return atual=lembrado
}
function testarItem(campo,lista,id){
 if(!conhecido(id,lista))return {ok:false,guardado:false};
 atual={...ler(),[campo]:id};
 if(!volatil){
   try{globalThis.sessionStorage.setItem(chave,JSON.stringify(atual))}
   catch{volatil=true}
 }
 return {ok:true,guardado:!volatil}
}
export const testar=id=>testarItem('efeito',catalogo,id);
export const testarVeiculo=id=>testarItem('veiculo',veiculos,id);
export const objetoDaLoja=()=>{
 const {efeito}=ler();
 return efeito===undefined?equipadoAntes():efeito
};
export const veiculoAtivo=()=>{
 const {veiculo}=ler();
 return veiculo===undefined?veiculoAntes():veiculo
};
