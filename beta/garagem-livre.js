import {saldo,veiculos,testarVeiculo,veiculoAtivo,metas} from './vitrine.js?v=e3ff16ff954baa';

const $=id=>document.getElementById(id);
const objetivos=['oficina','piloto','sala','vista'];
const segundos=ms=>(ms/1000).toFixed(3).replace('.',',')+' s';
$('metas').textContent='Ouro até '+metas.ouro/1000+' s · Prata até '+metas.prata/1000+' s · Bronze ao concluir';

function atualizar(mensagem='',guardado){
 const v=saldo(),atual=veiculoAtivo();
 $('saldo').textContent=v.creditos;
 if(guardado!==undefined)$('alerta').hidden=guardado;
 $('guardar').hidden=!atual;
 for(const [id,item] of Object.entries(veiculos)){
  const botao=$(id),ativo=atual===id;
  $('box-'+id).classList.toggle('ativo',ativo);
  botao.disabled=ativo;
  botao.textContent=ativo?'Equipado':'Experimentar grátis';
  botao.setAttribute('aria-label',botao.textContent+': '+item.nome);
 }
 const transporte=atual?veiculos[atual].nome:null;
 $('estado').textContent=mensagem||(transporte?transporte+' equipado para este teste.':'Você está a pé.');
 $('sair').firstChild.textContent=(transporte&&$('alerta').hidden?'Voltar a Âmbar':'Explorar Âmbar')+' ';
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

function escolha(id){
 const r=testarVeiculo(id);
 if(!r.ok)return atualizar('Não foi possível atualizar a escolha.');
 atualizar(r.guardado?(id===null?'Você está a pé.':veiculos[id].nome+' equipado. Em Âmbar, toque em Montar.'):'Seleção temporária, só nesta tela.',r.guardado);
 if(id!==null)$('sair').focus();
 else $(Object.keys(veiculos)[0]).focus();
}
for(const id of Object.keys(veiculos))$(id).onclick=()=>escolha(id);
$('guardar').onclick=()=>escolha(null);
addEventListener('storage',()=>atualizar());
addEventListener('pageshow',()=>atualizar());
atualizar();
