// Bateria comunitária · a CICLO empresta uma carga. Ela pode alimentar
// um aparelho de cada vez, sem consumir Achados nem mexer na Rota 07.
const CHAVE='lumen.oficio.v1';
const ciclo={id:'ciclo',z:6.12,parada:6.75,nome:'CICLO',ligar:'Ligar aro',ir:'Ir à CICLO',levar:'Levar à CICLO'};
const bento={id:'bento',z:-.21,parada:-1.12,nome:'BENTO',ligar:'Ligar chaleira',ir:'Ir ao BENTO',levar:'Levar ao BENTO'};
const X=-6.8,VIDRO=-10.1;
const {abs,atan2,cos,hypot,sin}=Math;
const ang=(p,a)=>atan2(VIDRO-p.x,p.z-a.z);
const giro=d=>atan2(sin(d),cos(d));
const perto=(p,a)=>p.x<=-6.1&&abs(p.z-a.z)<=1.95;

export function criarOficios(p,nav,desafio,som,avisar){
 let estado='',local=true,guia=null;
 try{
   const v=localStorage.getItem(CHAVE);
   if(v==='ciclo'||v==='bento'||v==='carga')estado=v
 }catch{local=false}
 p.oficio=estado==='carga'?'':estado;
 const livre=()=>p.modo==='rua'&&!p.estacao&&!desafio.ativo();
 function salvar(valor,texto){
   estado=valor;p.oficio=valor==='carga'?'':valor;
   try{localStorage.setItem(CHAVE,valor)}catch{local=false}
   som.sinal?.();
   avisar(texto+(local?'':' · Só nesta visita'))
 }
 function destino(){
   if(!estado||estado==='bento')return ciclo;
   if(estado==='ciclo')return bento;
   // De posse da carga, escolha pela direção do olhar ou pelo balcão
   // mais próximo. O botão sempre nomeia a ação antes da confirmação.
   if(abs(giro(ang(p,bento)-p.yaw))<.46)return bento;
   if(abs(giro(ang(p,ciclo)-p.yaw))<.46)return ciclo;
   return p.z<(ciclo.z+bento.z)/2?bento:ciclo
 }
 function aproximar(a){
   // Recuo oblíquo: preserva o letreiro e deixa o cartão ao lado da roda.
   const d=hypot(X-p.x,a.parada-p.z);
   if(!nav.ir(X,a.parada))return;
   guia={a,passo:nav.proximo(),yaw:p.yaw,pitch:p.pitch,de:p.yaw,para:p.yaw,altura:p.pitch,t:p.t,d};
   if(!estado)avisar(a===ciclo?'CICLO · Retire a bateria comunitária.':'BENTO · A bateria fica na CICLO.');
   else if(p.oficio&&p.oficio!==a.id)avisar('A troca desliga '+(a===ciclo?'a chaleira.':'o aro.'));
   else avisar(a.nome+' · '+(a===ciclo?'Aro da bicicleta':'Chaleira'))
 }
 function acompanhar(){
   const g=guia;
   if(!g)return false;
   // Um toque no chão, desvio manual ou mudança de ambiente interrompe
   // a ajuda. Nunca instalar ou transferir a carga por aproximação.
   if(!nav.ativa()||g.passo!==nav.proximo()){guia=null;return false}
   if(p.yaw!==g.yaw||p.pitch!==g.pitch)g.livre=true;
   if(!g.livre){
     const u=p.reduzido?1:Math.min(1,(p.t-g.t)/Math.min(.85,g.d/3.75));
     const f=u*u*(3-2*u);
     g.para+=giro(ang(p,g.a)-g.para);
     p.yaw=g.yaw=g.de+(g.para-g.de)*f;
     p.pitch=g.pitch=g.altura+(-.09-g.altura)*f
   }
   return true
 }
 function comando(){
   if(!livre()){guia=null;return ''}
   if(acompanhar())return 'Parar caminhada';
   if(!p.andou&&!p.olha&&!p.entrada)return '';
   const a=destino();
   if(!estado)return perto(p,ciclo)?'Pegar bateria':'Buscar bateria';
   if(perto(p,a))return a.ligar+' · '+a.nome;
   return p.oficio?a.levar:a.ir
 }
 function agir(){
   if(!livre())return false;
   if(guia&&guia.passo===nav.proximo()){
     nav.cancelar();guia=null;avisar('');return true
   }
   nav.cancelar();guia=null;
   const a=destino();
   if(!perto(p,a))aproximar(a);
   else if(!estado)salvar('carga','Uma bateria: aro na CICLO ou chaleira no BENTO.');
   else salvar(a.id,a===ciclo?'CICLO · Aro ligado. Chaleira desligada.':'BENTO · Chaleira ligada. Aro desligado.');
   return true
 }
 function tocar(r,x,y){
   if(!livre()||!(r.F>0))return false;
   // Interseção do raio de tela com o plano das duas vitrines. Não
   // capturar o chão, o alto das torres ou um pedestre à frente.
   const u=(x-r.hW)/r.F,v=(y-r.hH)/r.F,c=cos(p.pitch),s=sin(p.pitch);
   const dy=s-c*v,f=c+v*s,dx=sin(p.yaw)*f+cos(p.yaw)*u,dz=-cos(p.yaw)*f+sin(p.yaw)*u;
   if(dx>=0)return false;
   const k=(VIDRO-r.X)/dx,h=r.Y+k*dy,z=r.Z+k*dz;
   if(h<.24||h>3.68||k<.065||k>17)return false;
   const a=abs(z-6)<2.75?ciclo:abs(z)<2.75?bento:null;
   if(!a)return false;
   for(const b of r.pessoas||[]){
     const ex=b.x-r.X,ez=b.z-r.Z,t=(ex*dx+ez*dz)/(dx*dx+dz*dz);
     if(t>0&&t<k&&hypot(ex-t*dx,ez-t*dz)<=b.raio&&r.Y+t*dy<=b.altura)return false
   }
   // A vitrine só indica o destino; o botão confirma qualquer mudança.
   nav.cancelar();guia=null;
   if(!perto(p,a))aproximar(a);
   else if(!estado)avisar(a===ciclo?'CICLO · Pegue a bateria.':'BENTO · Busque a bateria na CICLO.');
   else if(p.oficio===a.id)avisar(a.nome+' · A bateria está conectada.');
   else avisar(a.nome+' · '+a.ligar+' com a bateria comum.');
   return true
 }
 return {comando,agir,tocar}
}
