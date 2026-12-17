// Oficina do Jardim de vidro. Cada semente chega a um canteiro já sólido:
// nenhuma barreira no passeio, custo nulo de projeção fora da praça.
const pontos=[[13,5.06],[8.08,5.06],[13,-5.06],[8.08,-5.06]];
const tons=[
 ['#ffd485','#ff885b','#b13b45','âmbar'],
 ['#a3fff6','#36cccd','#22709f','turquesa'],
 ['#ffd5fb','#dd94ff','#7f52b0','orquídea']
];
const {sin,cos,hypot,min,max}=Math;
// Só se alcança o vaso pelo lado do corredor, sem interagir por trás da jardineira.
const perto=p=>!p.transit&&p.z<=5.06&&hypot(p.x-13,p.z-5.06)<=3.45;
const suave=n=>{n=min(1,max(0,n));return n*n*(3-2*n)};
const raios=Array.from({length:8},(_,i)=>[cos(i*Math.PI/4),sin(i*Math.PI/4)]);

function flor(r,x,z,cor,altura,abertura,escala,t){
 const [luz,face,sombra]=cor;
 const y=.73+escala*altura;
 const miolo=[x,y,z];
 const dist=hypot(x-r.X,z-r.Z);
 if(dist<.36||!r.visivel(x,y,z,1.25))return;
 const longe=dist>(r.eco?10:16);
 const k=escala*(.13+.36*abertura);
 const h=escala*(.44-.25*abertura);
 const grad=escala*(.015+.16*abertura);
 const detalhe=!longe&&!r.eco&&dist<9;
 r.linha([[x,.72,z],miolo],'#325a4f',.048);
 if(!longe&&altura>.28){
   for(const s of [-1,1]){
     const u=y-.23*escala;
     const a=[x,u,z],b=[x+s*escala*.28,u+.16*escala,z+.08];
     const c=[x+s*.39*escala,u+.11*escala,z+.14];
     r.face([a,b,c,[x+s*.21*escala,u+.05*escala,z+.09]],s<0?'#318575':'#5da67a');
     if(detalhe)r.linha([a,b,c],'#a4e5bc',.009);
   }
 }
 for(let j=0;j<8;j+=longe?2:1){
   const [a,b]=raios[j];
   const u=x+k*a*.61,v=z+k*b*.61,w=y+h*.64+.025*(j%2);
   const ponta=[x+k*a,y+h+.024*sin(1.5*t+j)*abertura,z+k*b];
   const lado=[u+b*grad,w,v-a*grad],outro=[u-b*grad,w,v+a*grad];
   if(detalhe||(!longe&&escala===1)){
     const vinco=[u,w-.072,v];
     r.face([miolo,lado,ponta,vinco],face);
     r.face([miolo,vinco,ponta,outro],sombra);
     r.linha([lado,ponta],luz,.013)
   }else r.face([miolo,lado,ponta,outro],j%4===0?face:sombra)
 }
 const m=y+h*.63;
 r.caixa(x,m,z,.13*escala,.12*escala,.13*escala,'#fffadc',luz,face);
 r.luz(x,m+.08,z,escala*(abertura+.72),luz,.48+.12*abertura);
}

// A pequena horta existe só neste passeio. Nada é enviado ou gravado.
export function jardimVivo(){
 let fase=0,cor=0,acesos=0,inicio=-Infinity;
 function acao(p){
   if(!perto(p))return '';
   if(!fase)return 'Plantar flor-lanterna';
   if(fase===3&&acesos===7)return 'Reiniciar o jardim';
   return fase===1?'Regar a muda':fase===2?'Soltar sementes':'Plantar em '+tons[cor+1][3]
 }
 function tocar(p){
   if(!perto(p))return '';
   if(fase===3&&acesos===7){fase=cor=acesos=0;return 'Jardim reiniciado. A primeira semente está no vaso.'}
   if(fase===3){fase=0;cor=(cor+1)%3}
   fase++;
   if(fase===3)acesos|=1<<cor;
   inicio=p.reduzido?-Infinity:p.t;
   if(fase===1)return 'A muda brotou. Regue para abrir as pétalas.';
   if(fase===2)return 'Flor-lanterna em tom de '+tons[cor][3]+'. Solte as sementes ao vento.';
   if(acesos===7)return 'Quatro canteiros em flor! As cores ficam até você sair deste passeio.';
   return cor===0?'Uma nova flor acendeu no canteiro ao lado.':'As sementes alcançaram o outro lado do jardim.'
 }
 function desenhar(r,p){
   if(r.Z < -24||r.Z > 24||r.X < -12||r.X > 34)return;
   if(p.reduzido)inicio=-Infinity;
   const t=p.reduzido?0:p.t,dt=t-inicio;
   const [x,z]=pontos[0],paleta=tons[cor];
   if(r.visivel(x,1.24,z,1.5)){
     if(!fase){
       r.caixa(x,.71,z,.44,.14,.3,'#bc9f72','#6e544a','#513c4e');
       r.caixa(x,.85,z,.38,.025,.25,'#232d39');
       const y=1.36+.045*sin(2*t);
       for(let i=0;i<8;i+=2){
         const [a,b]=raios[i],[c,d]=raios[(i+2)%8];
         r.face([[x,y+.21,z],[x+.14*a,y,z+.14*b],[x,y-.19,z],[x+.14*c,y,z+.14*d]],i%4?paleta[0]:paleta[1])
       }
       r.luz(x,y,z,1.2,paleta[0],.63);
     }else{
       const haste=fase===1?.19+.44*suave(dt*1.8):.63+.43*suave(fase===2?dt*1.6:1);
       const abertura=fase===1?0:fase===2?suave((dt-.15)*1.5):1;
       flor(r,x,z,paleta,haste,abertura,1,t);
       if(fase===2&&dt<.8){
         for(let i=0;i<6;i++){
           const u=dt*1.5-i*.055;if(u<0||u>1)continue;
           const v=2.24-1.44*u*u,b=x+.22*sin(i*2.4);
           r.linha([[b,v,z-.08],[b,v-.13,z-.08]],'#c3f4ff',.032)
         }
       }
     }
   }
   if(!acesos)return;
   for(let i=0;i<3;i++){
     if(!(acesos&(1<<i)))continue;
     const [u,v]=pontos[i+1];
     const viagem=fase===3&&cor===i;
     const f=viagem?suave(dt*.93):1;
     if(viagem&&dt<1.4)for(let j=0;j<(r.eco?3:6);j++){
       const a=suave((dt-.045*j)*.93);
       const y=1.91-.54*a+sin(a*Math.PI)*(1.34+j*.15);
       r.luz(x+(u-x)*a,y,z+(v-z)*a+.28*sin(a*6+j),.54,paleta[0],.91)
     }
     if(f>.55)flor(r,u,v,tons[i],.94,suave((f-.55)/.45),.75,t)
   }
 }
 return {acao,tocar,desenhar};
}
