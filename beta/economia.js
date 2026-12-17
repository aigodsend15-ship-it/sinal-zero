// Progresso deste navegador, não de uma conta. Nunca usamos saldo gravado:
// 15 iniciais + descobertas únicas - itens únicos. A chave preserva a Feira v1.
const chave='sz.pages.beta.economia.v1';
export const catalogo=Object.freeze({
 lanterna:Object.freeze({nome:'Lanterna de corredor',preco:20}),
 pista:Object.freeze({nome:'Rastro de sinal',preco:25})
});
export const veiculos=Object.freeze({
 pulso:Object.freeze({nome:'Pulso',preco:20}),
 nimbus:Object.freeze({nome:'Nimbus',preco:30}),
 volta:Object.freeze({nome:'Volta',preco:0})
});
const pontos=Object.freeze({sala:20,vista:25,oficina:20,piloto:15});
export const metas=Object.freeze({ouro:10000,prata:16000});
const inicial=()=>({lugares:[],acervo:[],equipado:null,veiculos:[],veiculo:null,recorde:null});
const tem=(lista,k)=>typeof k==='string'&&Object.hasOwn(lista,k);
const filtro=(a,lista)=>Array.isArray(a)?[...new Set(a.filter(k=>tem(lista,k)))]:[];
const custo=(ids,lista)=>ids.reduce((s,k)=>s+lista[k].preco,0);
const receita=v=>15+v.lugares.reduce((s,k)=>s+pontos[k],0);
const restante=v=>receita(v)-custo(v.acervo,catalogo)-custo(v.veiculos,veiculos);
const tempoValido=ms=>Number.isSafeInteger(ms)&&ms>0;
const medalha=ms=>ms<=metas.ouro?'Ouro':ms<=metas.prata?'Prata':'Bronze';
const resultado=ms=>({ms,veiculo:null,medalha:medalha(ms)});
let estado=inicial(),disponivel=true;
function recuperar(bruto){
 if(!bruto||bruto.length>2048)return inicial();
 const v=JSON.parse(bruto);
 if(!v||typeof v!=='object'||Array.isArray(v))return inicial();
 const s=inicial();
 s.lugares=filtro(v.lugares,pontos);
 s.acervo=filtro(v.acervo,catalogo);
 if(restante(s)<0)return inicial();
 if(s.acervo.includes(v.equipado))s.equipado=v.equipado;
 // Em uma gravação antiga estes campos não existem. Um extra inválido
 // não deve apagar acessórios legítimos nem gerar saldo negativo.
 s.veiculos=filtro(v.veiculos,veiculos);
 if(restante(s)<0)s.veiculos=[];
 if(s.veiculos.includes(v.veiculo))s.veiculo=v.veiculo;
 if(v.recorde?.veiculo===null&&tempoValido(v.recorde.ms))s.recorde=resultado(v.recorde.ms);
 return s;
}
function obter(){
 if(disponivel){
  try{estado=recuperar(localStorage.getItem(chave))}
  catch{disponivel=false}
 }
 return estado;
}
function gravar(v){
 estado=v;
 // Se a leitura falhar, não sobrescreve o progresso inacessível com a prévia.
 if(disponivel){
  try{localStorage.setItem(chave,JSON.stringify(v))}
  catch{disponivel=false}
 }
 return disponivel;
}
export function saldo(){
 const v=obter();
 return {...v,creditos:restante(v),lugares:[...v.lugares],acervo:[...v.acervo],
  veiculos:[...v.veiculos],recorde:v.recorde&&{...v.recorde},disponivel};
}
export function marcarPonto(local){
 if(!tem(pontos,local))return 0;
 const v=obter();
 if(v.lugares.includes(local))return 0;
 gravar({...v,lugares:[...v.lugares,local]});return pontos[local];
}
export function objetoDaLoja(){return obter().equipado}
export function veiculoAtivo(){return obter().veiculo}
function selecionar(item,lista,colecao,ativo,compra){
 if((compra||item!==null)&&!tem(lista,item))return {ok:false,motivo:'item'};
 const v=obter();
 if(item!==null&&!v[colecao].includes(item)){
  if(!compra)return {ok:false,motivo:'item'};
  if(restante(v)<lista[item].preco)return {ok:false,motivo:'saldo'};
  return {ok:true,guardado:gravar({...v,[colecao]:[...v[colecao],item],[ativo]:item})};
 }
 if(v[ativo]===item)return {ok:true,guardado:disponivel};
 return {ok:true,guardado:gravar({...v,[ativo]:item})};
}
export const comprar=id=>selecionar(id,catalogo,'acervo','equipado',true);
export const equipar=id=>selecionar(id,catalogo,'acervo','equipado',false);
export const comprarVeiculo=id=>selecionar(id,veiculos,'veiculos','veiculo',true);
export const equiparVeiculo=id=>selecionar(id,veiculos,'veiculos','veiculo',false);

// Corrida Âmbar é sempre a pé. O jogo marca 'piloto' separadamente, na chegada.
// A medalha desta tentativa pode ser diferente da medalha do recorde pessoal.
export function registrarTempo(ms,veiculo=null){
 if(veiculo!==null)return {ok:false,motivo:'veiculo'};
 if(!Number.isFinite(ms)||!tempoValido(Math.ceil(ms)))return {ok:false,motivo:'tempo'};
 ms=Math.ceil(ms);
 const v=obter(),melhorou=!v.recorde||ms<v.recorde.ms;
 const recorde=melhorou?resultado(ms):v.recorde;
 if(melhorou)gravar({...v,recorde});
 return {ok:true,guardado:disponivel,melhorou,medalha:medalha(ms),recorde:{...recorde}};
}
