// Cozinha de balcão aberto. Os pratos usam anéis ocos e faces voltadas para a
// câmera; nenhuma textura externa, sprite ou personagem fora do campo de visão.
import {avatar} from './avatar.js?v=80ea9de2e00274';
import {tau} from './projecao.js?v=80ea9de2e00274';
const {sin,cos,max,min,hypot,abs}=Math;
const sombra='#382936',rocha='#9d7769',cedro='#764431',bordo='#ac5436',
      ouro='#eeb363',madeira='#ac7452',aco='#24474b',jade='#478079',luz='#fff0ad';
function vapor(r,p,x,y,z){
 if(p.reduzido)return;
 for(let j=0;j<4;j++){
   const f=(p.t*.53+j/4)%1,a=j*1.58+1.4*p.t;
   r.luz(x+.081*sin(a)*f,y+f*.57,z+.06*cos(a+f),.18+.35*f,'#ffe9d3',.55*(1-f),1.5)
 }
}
function louca(r,x,y,z,profile){
 let prev;
 for(const [h,w,c] of profile){
   const q=Array.from({length:12},(_,i)=>[x+cos(i*tau/12)*w,y+h,z+sin(i*tau/12)*w]);
   if(prev)for(let i=0;i<12;i++){
     const j=(i+1)%12;
     r.face([prev[i],prev[j],q[j],q[i]],Array.isArray(c)?c[i%3]:c)
   }
   prev=q;
 }
 return prev;
}
function prato(r,p){
 const x=11.31,z=16.52,y=1.096;
 r.grupo(x,y,z,()=>{
   r.caixa(x,y-.05,z,.73,.035,.62,'#793a30','#44262b');
   if(p.prato==='broa'){
     const a=louca(r,x,y,z,[[0,.16],[.052,.278,'#4c655f'],[.056,.258,'#ecbf72']]);
     r.face(a,'#e3ede1');
     const b=louca(r,x,y+.055,z,[[0,.13],[.069,.174,'#ae5736'],[.137,.124,['#d08542','#e7a74b','#f2ba6a']],[.155,.067,'#ffc777']]);
     r.face(b,'#f1b86c');
     for(let i=-1;i<=1;i++)r.linha([[x-.083+.042*i,y+.189,z-.055*i],[x+.067+.042*i,y+.22,z-.076*i+.03]],'#ffe399',.019);
   }else{
     const a=louca(r,x,y,z,[[0,.123],[.155,.216,'#aabdb3'],[.166,.224,'#375555'],[.175,.213,'#ffefc8'],[.159,.19,'#e9eccd']]);
     r.face(a,'#fd982c');
     for(let i=0;i<5;i++)r.linha([[x+.098*cos(i),y+.163,z+.114*sin(i)],[x+.118*cos(i),y+.163,z+.114*sin(i)+.021]],'#72844b',.021);
     r.linha([[x+.08,y+.164,z],[x+.28,y+.27,z+.06]],'#f9e7bf',.022)
   }
 });
 vapor(r,p,x,y+.23,z)
}
function fachada(r,p,dist){
 // Vidraça de fundos, bancada, niquelado fino, forno em tijolo e abóbada.
 r.parede(7.8,22.8,16.2,22.8,0,4.15,sombra);
 for(let i=-3;i<=3;i++){
   const x=12+1.11*i;
   r.parede(x-.49,22.5,x+.49,22.5,1.1,3.39,i===1?'#cb6b3b':'#a65235');
   r.parede(x-.49,22.43,x+.49,22.43,2.47,3.39,'#fbad55');
 }
 for(const s of [-1,1]){
   const x=12+s*4.1;
   for(const z of [16.33,19.48,22.62])r.caixa(x,0,z,.27,4.04,.27,bordo,cedro,sombra);
   r.parede(x,16.48,x,22.8,0,1.12,cedro);
   r.parede(x,19.51,x,22.8,1.12,3.98,rocha);
   r.parede(x,16.43,x,19.48,1.12,3.97,'#f4d5a633');
 }
 r.caixa(12,0,21.92,7.95,1.05,.84,'#f0b776',cedro);
 r.caixa(12,1.04,21.21,2.61,1.74,1.05,rocha,bordo,sombra);
 r.caixa(12,2.77,21.21,2.85,.2,1.2,ouro,cedro);
 const boca=[[11.14,1.08,20.62],[12.86,1.08,20.62]];
 for(let k=0;k<=12;k++)boca.push([12+.86*cos(k*tau/24),1.64+.76*sin(k*tau/24),20.62]);
 r.face(boca,sombra,'#da8050');
 const lume=sin(p.t*4.76);
 for(let k=0;k<9;k++){
   const x=11.32+k*.17;
   r.face([[x-.13,1.12,20.51],[x+.16,1.12,20.51],[x+.036*sin(3*p.t+k),1.41+.225*sin(p.t*5.3+k),20.51]],k%2===0?'#ff9a29':'#ffe07f')
 }
 r.luz(12,1.36,20.43,4.1,'#ff8e43',.77+.05*lume,.84);
 r.caixa(12,0,16.67,8.21,.98,.79,'#c79261',cedro,sombra);
 r.caixa(12,.965,16.56,8.46,.085,1.02,'#dba574','#fccb84',madeira);
 r.parede(8,16.201,16,16.201,.1,.79,aco);
 for(let i=0;i<24;i++){
   const x=8.04+i*.34;
   r.parede(x-.024,16.14,x+.024,16.14,.12,.78,jade)
 }
 r.parede(7.91,16.16,16.09,16.16,.79,.826,ouro);
 if(dist<24){
   for(const j of [-1,1]){
     const x=12+j*2.72;
     for(let k=0;k<2;k++){
       r.caixa(x,1.06+k*.74,21.58,2.11,.11,.73,ouro,cedro);
       for(let i=-2;i<=2;i++)r.caixa(x+.38*i,1.17+k*.74,21.61,.263,.21+.174*cos(i),.28,ouro,k?'#ace1cf':'#802b26')
     }
     r.caixa(x,1.05,16.6,.74,.046,.67,'#41242b');
     for(let i=0;i<3;i++){
       const a=x+.196*(i-1);
       r.caixa(a,1.1,16.55,.163,.21,.15,luz,i%2?'#4b8683':'#df9d55');
       r.caixa(a,1.31,16.55,.088,.063,.083,cedro)
     }
   }
   avatar(r,{x:12.67+.18*sin(.62*p.t),z:17.68,skin:'prisma-brasa',perfil:{corpo:'feminino',altura:'medio',cabelo:'tranca'},yaw:Math.PI+.16*sin(.64*p.t),walk:0},p.t,false,dist>17);
   if(p.prato)prato(r,p);
   for(const k of [-1,1]){
     const dx=12+k*2.91;
     r.linha([[dx,3.52,16.03],[dx,2.48,16.03]],sombra,.032);
     r.caixa(dx,2.14,16.03,.46,.62,.46,cedro,'#ffb04e','#f17339');
     for(let j=0;j<=4;j++)r.linha([[dx-.232,2.14+.153*j,15.79],[dx+.232,2.14+.153*j,15.79]],j%4?ouro:cedro,.032);
     r.luz(dx,2.43,15.77,2.96,'#ff9b3c',.66,1.36);
   }
 }
}
export function forno(r,p){
 const dist=hypot(r.X-12,r.Z-19.5);
 if(!r.visivel(12,2.55,19.5,6.99))return;
 r.piso([[7.7,0,22.9],[4.95,0,15.1],[5.44,0,10.6],[15.88,0,10.6],[16.3,0,16],[16.3,0,22.9]],'#45334546');
 r.tapete(7.74,15.95,16.22,22.83,'#3826348a');
 if(dist>33)r.caixa(12,0,19.5,8.4,3.8,6.6,'#886243','#c9854a','#845446');
 else fachada(r,p,dist);
 // Telhado de cobre patinado com cumeeira, terças e nervuras salientes.
 for(const s of [-1,1]){
   const a=19.5+s*4.46;
   for(let j=0;j<5;j++){
     const x0=6.92+j*2.035,x1=x0+2.039;
     r.face([[x0,3.68,a],[x1,3.68,a],[x1,5.67,19.5],[x0,5.67,19.5]],s<0?aco:jade)
   }
   r.linha([[6.92,3.66,a],[17.1,3.66,a]],'#80492e',.324);
   r.linha([[6.92,3.76,a],[17.1,3.76,a]],'#f3bb76',.077);
   if(dist<25)for(let i=0;i<=24;i++){
     const x=6.92+i*.424;
     r.linha([[x,3.7,a],[x,5.71,19.5]],'#699f8f',.047);
   }
   const x=12+s*4.15;
   r.face([[x,3.54,15.29],[x,5.69,19.5],[x,3.54,23.71]],madeira);
 }
 r.caixa(12,5.56,19.5,10.51,.24,.35,'#efb774',cedro);
 r.caixa(14.91,4.4,21.14,.7,2.37,.68,cedro,bordo,cedro);
 r.caixa(14.91,6.66,21.14,.94,.19,.87,'#cfb188',sombra);
 if(!p.reduzido&&dist<34)for(let i=0;i<5;i++){
   const a=(p.t*.31+i/5)%1;
   r.luz(14.9-a*1.66,6.82+a*2.6,21.14,1.1+a*1.4,'#ffedce',.37*(1-a))
 }
 if(r.Z<15.15){
   r.grupo(12,3.2,15.21,()=>{
     r.parede(8.83,15.21,15.17,15.21,2.78,3.63,sombra);
     r.parede(8.84,15.21,15.16,15.21,2.8,2.85,ouro);
     r.placa(12,3.223,15.21,'FORNO  DA  SERRA',.443,'#ffdd95')
   })
 }
}
