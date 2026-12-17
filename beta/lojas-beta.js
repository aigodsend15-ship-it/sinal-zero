import {catalogo,saldo,comprar,equipar} from './economia.js?v=80ea9de2e00274';
const $=x=>document.getElementById(x), estado=$('estado');
function atualizar(){
 const v=saldo();$('saldo').textContent=v.creditos;
 const vagas=['Sala Harmônica','vista da cobertura'].filter((nome,i)=>!v.lugares.includes(i?'vista':'sala'));
 $('visitados').textContent=vagas.length?'Créditos por explorar: '+vagas.join(' e ')+'. Cada visita vale uma vez.':'Você descobriu os dois pontos que dão créditos no Mirante.';
 for(const [k,i] of Object.entries(catalogo)){
  const b=$(k),tem=v.acervo.includes(k);
  b.disabled=v.equipado===k;
  b.textContent=v.equipado===k?'Equipado':tem?'Equipar':`Comprar e equipar · ${i.preco} créditos`;
  b.setAttribute('aria-label',`${b.textContent}: ${i.nome}`);
 }
 $('recolher').hidden=!v.equipado;
}
for(const k of Object.keys(catalogo))$(k).onclick=()=>{
 const ret=comprar(k);
 estado.textContent=ret.ok?(ret.guardado?'Item equipado neste navegador.':'Armazenamento indisponível: visual válido somente nesta tela.'):'Você ainda não tem créditos suficientes. Explore o Mirante.';
 atualizar();
};
$('recolher').onclick=()=>{equipar(null);estado.textContent='Efeito guardado.';atualizar()};
addEventListener('storage',atualizar);
atualizar();
