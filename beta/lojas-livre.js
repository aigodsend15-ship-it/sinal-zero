import {catalogo,saldo,testar,objetoDaLoja} from './vitrine.js?v=e3ff16ff954baa';

const $=x=>document.getElementById(x),estado=$('estado');
function atualizar(){
 const v=saldo(),atual=objetoDaLoja();$('saldo').textContent=v.creditos;
 const vagas=['Sala Harmônica','vista da cobertura'].filter((_,i)=>!v.lugares.includes(i?'vista':'sala'));
 $('visitados').textContent=vagas.length?'Créditos por explorar: '+vagas.join(' e ')+'. Cada visita vale uma vez.':'Você descobriu os dois pontos que dão créditos no Mirante.';
 for(const [id,item] of Object.entries(catalogo)){
   const b=$(id),equipado=atual===id;
   b.disabled=equipado;
   b.textContent=equipado?'Equipado':'Experimentar grátis';
   b.setAttribute('aria-label',b.textContent+': '+item.nome);
 }
 $('recolher').hidden=!atual;
}
function escolha(id){
 const r=testar(id);
 estado.textContent=!r.ok?'Não foi possível atualizar a escolha.':!r.guardado
   ?'A escolha só vale nesta tela. O navegador não salvou a sessão.'
   :id===null?'Efeito guardado para este teste.':catalogo[id].nome+' equipado para este teste.';
 atualizar();
 if(id!==null)$('recolher').focus();
 else $(Object.keys(catalogo)[0]).focus();
}
for(const id of Object.keys(catalogo))$(id).onclick=()=>escolha(id);
$('recolher').onclick=()=>escolha(null);
addEventListener('storage',atualizar);
addEventListener('pageshow',atualizar);
atualizar();
