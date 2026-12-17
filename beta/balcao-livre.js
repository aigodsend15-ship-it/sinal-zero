// Vitrines abertas durante a beta. Escolhas locais não alteram a carteira.
import {saldo,catalogo,veiculos,testar,testarVeiculo,objetoDaLoja,veiculoAtivo} from './vitrine.js?v=e3ff16ff954baa';

export function loja({feira,garagem,pausar,retomar}){
 const box=document.createElement('dialog');
 box.setAttribute('aria-labelledby','nome-loja');
 box.id='balcao';
 box.innerHTML=`<div class="top"><div><small>SINAL ZERO · BETA GRÁTIS</small>
   <h1 id="nome-loja"></h1></div><button type="button" aria-label="Fechar vitrine" autofocus>×</button></div>
   <p>Experimente sem gastar créditos. A escolha vale nesta aba durante o teste.</p>
   <p class="valor"></p><nav aria-label="Itens em teste"></nav><p class="resposta" role="status"></p>`;
 const $=selector=>box.querySelector(selector);
 document.body.append(box);
 let motores=false;
 function listar(msg=''){
   const v=saldo(),estante=motores?veiculos:catalogo;
   const atual=motores?veiculoAtivo():objetoDaLoja();
   $('h1').textContent=motores?'Garagem Âmbar':'Feira do Mirante';
   $('.valor').textContent=v.creditos+' créditos de teste';
   $('.resposta').textContent=msg;
   const nav=$('nav'),testarItem=motores?testarVeiculo:testar;
   nav.replaceChildren();
   function acao(nome,legenda,equipado,id){
     const btn=document.createElement('button'),em=document.createElement('em');
     btn.type='button';btn.textContent=nome;em.textContent=legenda;btn.append(em);
     btn.disabled=equipado;
     btn.onclick=()=>{
       const est=testarItem(id);
       const mensagem=id===null
         ?motores?'Você está a pé.':'Efeito guardado para este teste.'
         :motores?'Feche a vitrine e toque em Montar.':'Visual equipado para este teste.';
       listar(est.ok?mensagem+(!est.guardado?' A escolha não passa para outra página.':''):'Não foi possível atualizar a escolha.');
       $('button').focus({preventScroll:true});
     };
     nav.append(btn);
   }
   for(const [id,it] of Object.entries(estante)){
     const equipado=atual===id;
     acao(id==='volta'?'Volta · moto elétrica':it.nome,equipado?'Equipado':'Experimentar grátis',equipado,id);
   }
   if(atual)acao(motores?'Ir a pé':'Guardar efeito','Agora',false,null);
 }
 function abrir(e){
   e.preventDefault();motores=e.currentTarget===garagem;pausar();listar();box.showModal();
 }
 feira.onclick=garagem.onclick=abrir;
 $('button').onclick=()=>box.close();
 box.onclose=retomar;
 addEventListener('storage',()=>{if(box.open)listar()});
 return box;
}
