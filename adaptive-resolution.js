// A escala muda só no buffer: os controles e a câmera continuam em CSS e metros.
const {min,max,sqrt,floor}=Math;
const limites=[320000,535000,820000,1440000],densidades=[.85,1.2,1.65,2];
export function criarResolucao(){
 let nivel=2,eco=false,ultimo=-1,tempo=0,quadros=0,lentos=0,folga=0;
 function limpar(){ultimo=-1;tempo=quadros=lentos=folga=0}
 function tamanho(w,h,dpr,leve=false){
   limpar();
   if(eco!==leve){eco=leve;nivel=2}
   w=max(1,w||1);h=max(1,h||1);
   const teto=eco?295000:min(limites[nivel],min(w,h)<=540?960000:1440000);
   const k=min(dpr>0?dpr:1,eco?1:densidades[nivel],sqrt(teto/(w*h)),4096/max(w,h));
   return [max(1,floor(w*k)),max(1,floor(h*k))];
 }
 function medir(custo,agora,ativo){
   if(!ativo||eco){limpar();return false}
   const dt=agora-ultimo;
   if(ultimo<0||dt<=0||dt>200){limpar();ultimo=agora;return false}
   ultimo=agora;tempo+=dt;quadros++;
   if(custo>27||dt>52)lentos++;
   // Ignora uma pausa isolada. Sobe devagar e só com sobra para composição.
   if(custo<14&&dt<34)folga++;
   if(tempo<900||quadros<10)return false;
   const antes=nivel;
   if(lentos>quadros*.35)nivel=max(0,nivel-1);
   else if(folga>=quadros*.9&&nivel<3){
     if(tempo<3600)return false;
     nivel++;
   }
   limpar();
   return nivel!==antes;
 }
 return {tamanho,medir};
}
