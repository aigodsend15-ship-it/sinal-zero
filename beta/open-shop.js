// A mesma carteira local das vitrines antigas, sem carregar outra página.
import {saldo,catalogo,veiculos,comprar,comprarVeiculo,equipar,equiparVeiculo} from './economia.js?v=80ea9de2e00274';

export function loja({feira,garagem,pausar,retomar}){
 const box=document.createElement('dialog');
 box.setAttribute('aria-labelledby','nome-loja');
 box.id='balcao';
 box.innerHTML=`<div class="top"><div><small>SINAL ZERO · LOJA LOCAL</small>
   <h1 id="nome-loja"></h1></div><button aria-label="Fechar loja" autofocus>×</button></div>
   <p class="valor"></p><nav></nav><p class="resposta" role="status"></p>
   <p>Sem dinheiro real. Os itens e créditos ficam neste navegador.</p>`;
 const $=selector=>box.querySelector(selector);
 document.body.append(box);
 let motores=false;
 function listar(msg=''){
   const v=saldo(),estante=motores?veiculos:catalogo;
   const atual=motores?v.veiculo:v.equipado,itens=motores?v.veiculos:v.acervo;
   $('h1').textContent=motores?'Garagem Âmbar':'Feira do Mirante';
   $('.valor').textContent=v.creditos+' créditos de teste';
   $('.resposta').textContent=!v.disponivel?'Sem armazenamento: alterações valem só nesta visita.':msg;
   const nav=$('nav');
   nav.replaceChildren();
   function acao(nome,legenda,ativa,fn){
     const btn=document.createElement('button'),em=document.createElement('em');
     btn.textContent=nome;em.textContent=legenda;btn.append(em);btn.disabled=!ativa;
     btn.onclick=()=>{
       const est=fn();
       const msg=!motores?'Visual atualizado.':saldo().veiculo?'Feche a loja e toque em Montar para usar.':'Veículo guardado.';
       listar(est.ok?msg:'Confira seu saldo.');
       $('button').focus({preventScroll:true});
     };
     nav.append(btn);
   }
   for(const [id,it] of Object.entries(estante)){
     const tem=itens.includes(id),equipado=atual===id,falta=it.preco-v.creditos;
     const ac=equipado?'Equipado':tem?'Selecionar':falta>0?'Faltam '+falta:it.preco===0?'Grátis':'Comprar · '+it.preco;
     acao(id==='volta'?'Volta · moto elétrica':it.nome,ac,!equipado&&(tem||falta<=0),()=>(motores?comprarVeiculo:comprar)(id))
   }
   if(atual)acao(motores?'Ir a pé':'Guardar efeito','Guardar',true,()=>(motores?equiparVeiculo:equipar)(null));
 }
 function abrir(e){
   e.preventDefault();motores=e.currentTarget===garagem;pausar();listar();box.showModal();
 }
 feira.onclick=garagem.onclick=abrir;
 $('button').onclick=()=>box.close();
 box.onclose=retomar;
 addEventListener('storage',()=>{if(box.open)listar()});
 return box
}
