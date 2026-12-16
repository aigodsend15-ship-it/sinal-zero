// Guia de embarque embutida no pavimento de Lumen. A luz percorre a rua
// em direção à porta do bonde; quem prefere movimento reduzido vê faixas fixas.
const tiras=Array.from({length:5},(_,i)=>{
 const z=4.9-i*.93,x=-4.84+i*.52;
 const q=(u,v)=>[x+u*.87-v*.49,.051,z+u*.49+v*.87];
 return {x,z,p:[q(-.41,.12),q(0,-.15),q(.41,.12),q(.41,.22),q(0,-.04),q(-.41,.22)]}
});
export function desenharPoca(r,p,t){
 if(p.modo!=='rua'||p.estacao)return;
 for(let i=0;i<tiras.length;i++){
   const {x,z,p:placa}=tiras[i];
   const f=p.reduzido?.64:.5+.5*Math.cos(t*2.6-i*1.25);
   r.luz(x,.05,z,1.56,'#51e8cc',.13+.25*f,.25);
   r.face(placa,f>.75?'#9ffff5ca':'#58f1da68')
 }
}
