import {saldo,veiculos,comprarVeiculo,equiparVeiculo,metas} from './economia.js?v=80ea9de2e00274';

const $=id=>document.getElementById(id);
const objetivos=['oficina','piloto','sala','vista'];
const segundos=ms=>(ms/1000).toFixed(3).replace('.',',')+' s';
$('metas').textContent='Ouro até '+metas.ouro/1000+' s · Prata até '+metas.prata/1000+' s · Bronze ao concluir';

function atualizar(mensagem=''){
 const v=saldo();
 $('saldo').textContent=v.creditos;
 $('alerta').hidden=v.disponivel;
 $('guardar').hidden=!v.veiculo;
 for(const [id,item] of Object.entries(veiculos)){
  const botao=$(id),ativo=v.veiculo===id,tem=v.veiculos.includes(id),faltam=item.preco-v.creditos;
  $('box-'+id).classList.toggle('ativo',ativo);
  $('preco-'+id).textContent=tem?'Na garagem':item.preco===0?'Grátis':item.preco+' créditos';
  botao.disabled=ativo||(!tem&&faltam>0);
  botao.textContent=ativo?'Selecionado':tem?'Selecionar':faltam>0?'Faltam '+faltam+' créditos':item.preco===0?'Selecionar':'Comprar';
  botao.setAttribute('aria-label',botao.textContent+': '+item.nome+(tem?'':' · '+item.preco+' créditos'));
 }
 const transporte=v.veiculo?veiculos[v.veiculo].nome:null;
 $('estado').textContent=mensagem||(transporte?transporte+' selecionado.':'Você está a pé.');
 $('sair').firstChild.textContent=(transporte&&v.disponivel?'Voltar a Âmbar':'Explorar Âmbar')+' ';
 $('tempo').textContent=v.recorde?segundos(v.recorde.ms):'Sem marca';
 $('medalha').hidden=!v.recorde;
 $('medalha').className=$('medalha').textContent=v.recorde?.medalha||'';
 for(const id of objetivos){
  const feito=v.lugares.includes(id),indicador=$(id);
  indicador.dataset.valor??=indicador.textContent;
  indicador.textContent=feito?'✓ Recebido':indicador.dataset.valor;
  indicador.classList.toggle('feito',feito);
 }
}

for(const [id,item] of Object.entries(veiculos)){
 $(id).onclick=()=>{
  const ret=comprarVeiculo(id);
  if(!ret.ok)return atualizar('Saldo insuficiente. Confira os objetivos abaixo.');
  atualizar(ret.guardado?item.nome+' selecionado. Ao voltar, toque em Montar.':'Prévia de '+item.nome+' só nesta tela.');
 };
}
$('guardar').onclick=()=>{
 const ret=equiparVeiculo(null);
 atualizar(ret.guardado?'Veículo guardado. Você está a pé.':'Seleção temporária: a pé.');
};
addEventListener('storage',()=>atualizar());
addEventListener('pageshow',()=>atualizar());
atualizar();
