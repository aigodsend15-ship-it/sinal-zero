'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const lookKey='lumen.atelie.visual.1',nightKey='lumen.noite.v2';
 const options={style:['mare','flor'],palette:['agua','rosa','ambar','lilas'],emblem:['onda','flor','lua']};
 const labels={mare:'Maré alta',flor:'Flor de vidro',agua:'Água',rosa:'Rosa',ambar:'Âmbar',lilas:'Lilás',onda:'Onda',lua:'Lua'};
 function read(key){try{return localStorage.getItem(key)}catch{return null}}
 function costume(){
  try{
   const raw=read(lookKey);if(!raw||raw.length>512)return;
   const a=JSON.parse(raw);if(!a||a.format!=='lumen.visual'||a.version!==1||Object.keys(a).length!==6)return;
   if(!Object.entries(options).every(([k,v])=>v.includes(a[k])))return;
   if(typeof a.name!=='string'||a.name.length>16||!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9 -]*$/.test(a.name))return;
   return a;
  }catch{return null}
 }
 let ver=0;
 async function showLook(){
  const a=costume(),v=++ver;
  $('retrato').replaceChildren();
  $('peca').textContent=a?a.name||labels[a.style]:'Seu primeiro visual';
  $('detalhe').textContent=a?[labels[a.style],labels[a.palette],a.emblem==='flor'?'Flor':labels[a.emblem]].join(' · '):'Combine roupa, cor e emblema. Use “Guardar aqui” no ateliê para ver sua peça neste navegador.';
  if(!a||!$('acervo').open)return;
  try{
   const {espelho}=await import('./traje.js');
   if(v!==ver)return;
   const svg=new DOMParser().parseFromString(espelho(a.style==='flor','p',a.palette,a.emblem),'image/svg+xml').documentElement;
   svg.querySelectorAll('text')[1].textContent='';$('retrato').replaceChildren(document.importNode(svg,true));
  }catch{} // Text and editor link work even if artwork couldn't be loaded.
 }
 function render(){
  const raw=read(nightKey),old=read('lumen.noite.v1'),night=/^[0-7]$/.test(raw)?Number(raw):(/^[0-7]$/.test(old)?Number(old)&4:0);
  const marks=[...$('memorias').children];
  const names=['Mercado · chegada','Vazante · rede de sinais','Estufa · flor'];
  marks.forEach((el,i)=>{const yes=!!(night&(1<<i));el.classList.toggle('visto',yes);el.textContent=names[i]+(yes?(i===1?' · encontrado':' · encontrada'):'')});
  const n=marks.filter((_,i)=>night&(1<<i)).length;
  $('progresso').textContent=n?'Encontros · '+n+' de 3':'Lumen · Linha 07';
  $('pista').textContent=!(night&1)?'Pegue a Linha 07. Do Mercado, siga a passarela até a Praça da Vazante e o Mirante do Canal.':!(night&2)?'Siga pela passarela do Mercado e procure os três relés da rede.':!(night&4)?'A rede da Vazante está ligada. Se quiser, faça a árvore da Estufa florescer.':'A rede está ligada. Você pode voltar à Vazante ou testar seu tempo na Rota 07.';
  showLook();
 }
 function open(id){
  const d=$(id);if(d.open)return;
  d.showModal();render();
 }
 $('eventos').onclick=()=>open('agenda');
 $('perfil').onclick=()=>open('acervo');
 for(const d of document.querySelectorAll('dialog')){
  d.querySelector('.sair').onclick=()=>d.close();
  d.onclick=e=>{
   if(e.target!==d)return;
   const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  };
  d.onclose=()=>{if(location.hash==='#'+d.id||location.search.includes('conta=1'))history.replaceState(null,'',location.pathname)};
 }
 document.addEventListener('lumen:visual',render);
 addEventListener('storage',render);addEventListener('pageshow',render);
 const go=()=>{if(location.hash==='#acervo'||new URLSearchParams(location.search).get('conta')==='1')open('acervo');else if(location.hash==='#agenda')open('agenda')};
 addEventListener('hashchange',go);render();go();
})();
