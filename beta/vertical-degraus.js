// Two stacked 24-riser flights, matched to the continuous walking profile.
export function sincronizarEscada(r,t,h){
 const n=24;
 if(!r.visivel(3.1,4.2,-6,6.2))return;
 for(let j=0;j<2;j++){
   if(t.dentro&&(t.escada!==null?t.escada!==j:j!==t.andar&&j+1!==t.andar))continue;
   const b=j*h;
   for(let i=0;i<n;i++){
     const y=b+h*(i+1)/n,z=-2-8*i/n;
     if(!r.visivel(3.14,y,z,1.28))continue;
     r.solo(1.89,z-8/n,4.46,z,y,'#c6926b');
     r.parede(1.89,z,4.46,z,y-h/n,y,'#704f44');
     if(i%4===0)r.linha([[1.92,y+.01,z],[4.44,y+.01,z]],'#ffe0a6',.032)
   }
   for(const x of [1.89,4.4]){
     r.face([[x,b+.959,-2],[x,b+1.041,-2],[x,b+h+1.041,-10],[x,b+h+.959,-10]],'#c38866');
     r.face([[x-.041,b+1.041,-2],[x+.041,b+1.041,-2],[x+.041,b+h+1.041,-10],[x-.041,b+h+1.041,-10]],'#ffdcad');
     for(let k=0;k<=6;k++){
       const z=-2-8*k/6,y=b+h*k/6;
       r.caixa(x,y,z,.045,1,.045,'#395266')
     }
   }
 }
}
