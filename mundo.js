'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const lookKey='lumen.atelie.visual.1',nightKey='lumen.noite.v1';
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
  const raw=read(nightKey),night=/^[0-7]$/.test(raw)?Number(raw):0;
  const marks=[...$('memorias').children];
  const names=['Lumen · baleia','Mercado · cardume','Estufa · flor'];
  marks.forEach((el,i)=>{const yes=!!(night&(1<<i));el.classList.toggle('visto',yes);el.textContent=names[i]+(yes?(i===1?' · encontrado':' · encontrada'):'')});
  const n=marks.filter((_,i)=>night&(1<<i)).length;
  $('progresso').textContent=n?'Encontros · '+n+' de 3':'Lumen · Linha 07';
  $('pista').textContent=!n?'Na Rua Lumen, toque na poça azul. Três encontros acendem a cidade.':!(night&1)?'Ainda falta um encontro na chuva. Toque na poça azul de Lumen.':!(night&2)?'Pegue a linha 07. No Mercado, solte o cardume de luz.':!(night&4)?'No Mercado, entre na Estufa Celeste. Toque na copa da árvore.':'As lanternas estão acesas. Volte à Rua Lumen e olhe para o céu.';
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
