// Visual estendido deste dispositivo.
const chave='sz.pages.beta.perfil.visual.v1';
const padrao=Object.freeze({corpo:'neutro',cabelo:'classico',altura:'medio'});
const opcoes={corpo:['neutro','feminino','masculino'],cabelo:['classico','crista','tranca','undercut'],altura:['baixo','medio','alto']};
let memoria;
export function normalizarPerfil(p){
 return Object.fromEntries(Object.entries(opcoes).map(([k,v])=>[k,v.includes(p?.[k])?p[k]:padrao[k]]));
}
function ler(nome){
 try{const s=globalThis[nome].getItem(chave);return s&&s.length<=160?normalizarPerfil(JSON.parse(s)):null}catch{return null}
}
export function perfilAtual(){
 return normalizarPerfil(memoria??ler('sessionStorage')??ler('localStorage')??padrao);
}
export function salvarPerfil(p,lembrar=false){
 const v=normalizarPerfil(p);
 let sessao=false,lembrado=false;
 try{sessionStorage.setItem(chave,JSON.stringify(v));sessao=true}catch{}
 try{
  if(lembrar){localStorage.setItem(chave,JSON.stringify(v));lembrado=true}
  else localStorage.removeItem(chave)
 }catch{}
 memoria=sessao?null:v;
 return {sessao,lembrado}
}
export function limparPerfil(){
 memoria=null;
 let apagou=true;
 try{sessionStorage.removeItem(chave)}catch{apagou=false}
 try{localStorage.removeItem(chave)}catch{apagou=false}
 return apagou;
}
