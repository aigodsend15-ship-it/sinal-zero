import {avatar} from './avatar.js?v=80ea9de2e00274';
import {tau,random} from './projecao.js?v=80ea9de2e00274';
const {sin,cos,hypot,abs,PI}=Math;
const mar='#11162b',mel='#ffb36b',sol='#ffefc5',neve='#bdfbea';
function predio(r,l){
 const {x,z,cor:c,n,aberta,nome,sub,placa}=l;
 const s=x>0?-1:1,k=x+s*5.6,f=z-4;
 // Seções curtas de fachada mantêm a profundidade a pé.
 const perto=hypot(x-r.X,z-r.Z)<23&&!r.eco,and=1+(n+1)%3;
 const rnd=random(741+n);
 for(let j=0;j<and;j++){
   const y=4+j*3;
   for(let i=-3;i<=3;i++){
     const a=x+i*1.6;
     if(!r.visivel(a,y+1.5,z,5.8))continue;
     r.caixa(a,y,z,1.62,3.02,8,'#825969','#413954','#1b2439');
     const u=r.Z<z?z-4.02:z+4.02;
     const acesa=rnd()>.35,cor=acesa?(i%2?mel:c):'#486286';
     if(abs(r.Z-z)>4){
       const v=u+(r.Z<z?-.045:.045);
       r.grupo(a,y+1.4,v,()=>{
         r.parede(a-.68,u,a+.68,u,y+.39,y+2.64,mar);
         r.parede(a-.59,v,a+.59,v,y+.57,y+2.56,cor);
         r.linha([[a,y+.52,v],[a,y+2.58,v]],mar,.06);
         r.linha([[a-.63,y+2.08,v],[a+.63,y+2.08,v]],mar,.057);
         if(perto){
           r.parede(a-.59,v,a+.59,v,y+.55,y+1.26,'#17172ab0');
           r.parede(a+.14,v,a+.6,v,y+.63,y+2.52,'#4a2a4d77');
           for(let j=0;j<3;j++)r.linha([[a-.6,y+1.8-j*.11,v],[a+.56,y+1.8-j*.11,v]],'#39153170',.027);
         }
       })
     }
   }
   for(const t of [-1,1]){
     const u=x+t*5.62;
     if((r.X-u)*t<0)continue;
     for(let i=-2;i<=2;i++){
       const a=z+i*1.6;
       r.grupo(u+t*.09,y+1.62,a,()=>{
         r.parede(u,a-.81,u,a+.81,y,y+3.04,'#292b46');
         r.parede(u,a-.7,u,a+.7,y+.51,y+2.66,mar);
         r.parede(u,a-.57,u,a+.57,y+.67,y+2.45,(i+j)%3?'#435176':c);
         r.linha([[u,y+1.55,a-.58],[u,y+1.55,a+.58]],mar,.11)
       })
     }
   }
 }
 const teto=and*3+4;
 for(let i=-2;i<=2;i++){
   const a=x+i*2.24;
   r.caixa(a,teto,z,2.25,.39,8.36,'#656081',mar,'#24334e');
   r.linha([[a-1.12,teto+.04,f-.21],[a+1.12,teto+.04,f-.21]],c,.068)
 }
 for(let j=0;j<3;j++){
   const a=x+1.5*(j-1);
   r.caixa(a,teto+.4,z,1.4,.8,2,'#baaab2','#556075',mar)
 }
 r.linha([[x,teto,z],[x,teto+3.54,z]],mar,.066);r.luz(x,teto+3.52,z,.91,'#ff7465',.84);
 // Marquise em módulos, faixa com letras e uma placa de duas faces na esquina.
 for(let j=-3;j<=3;j++){
   const a=x+j*1.6;
   r.caixa(a,3.62,z,1.61,.49,8.04,'#6a4a5d','#151934',mar);
   r.caixa(a,2.74,f-.35,1.61,1.15,.82,'#6a4953','#242035','#332436');
   r.linha([[a-.8,2.75,f-.8],[a+.8,2.75,f-.8]],c,.073);
   r.linha([[a-.8,3.88,f-.8],[a+.8,3.88,f-.8]],c,.046);
   if(!aberta||abs(j)===3){
     r.caixa(a,0,z,1.61,3.67,8,'#684450',mar,'#263048');
   }else r.caixa(a,0,z+3.25,1.62,3.7,1.55,mar,'#352839');
 }
 if(r.Z<f-.79){
   r.grupo(x,3.31,f-.94,()=>{
     r.placa(x,3.46,f-.89,nome,.61,sol);
     r.placa(x,2.98,f-.89,sub,.197,c);
     r.luz(x,3.28,f-1,7.2,c,.43,.44)
   })
 }
 for(const a of [-1,1]){
   const u=x+a*5.6,t=a===s;
   if(a*(r.X-u)<0)continue;
   for(let j=-2;j<=2;j++){
     const v=z+j*1.6;
     r.grupo(u+a*.12,1.7,v,()=>{
       r.parede(u,v-.81,u,v+.81,0,4,'#20233c');
       r.parede(u,v-.7,u,v+.7,.53,2.86,j%2?'#252e4d':'#3d435c');
       r.parede(u,v-.59,u,v+.59,.71,2.81,j===0?c+'91':'#181c31');
       r.linha([[u,.3,v-.81],[u,.3,v+.81]],c,.056);
       r.linha([[u,3.52,v-.81],[u,3.52,v+.81]],c,.065)
     })
   }
 }
 if(r.Z<f+.51||r.Z>f+1.4){
   const xx=k+s*.59,u=f+1;
   r.grupo(xx,4.47,u+(r.Z<u?-.3:.3),()=>{
     r.caixa(xx,2.97,u,1.19,2.92,.31,c,'#171427',mar);
     const v=u+(r.Z<u?-.17:.17);
     const q=[[xx-.51,3.04,v],[xx+.51,3.04,v],[xx+.51,5.8,v],[xx-.51,5.8,v],[xx-.51,3.04,v]];
     r.linha(q,c,.044);
     for(let i=0;i<placa.length;i++)r.placa(xx,5.44-i*2.04/(placa.length-1),v,placa[i],.49,c);
     r.luz(xx,4.35,v,2.85,c,.43,1.6)
   })
 }
 if(!aberta&&r.Z<z-4){
   for(let j=-2;j<=2;j++){
     const a=x+j*1.84,u=f-.055;
     r.grupo(a,1.4,u,()=>{
       r.parede(a-.86,u,a+.86,u,.3,2.7,'#3c324c');
       r.parede(a-.73,u,a+.73,u,.41,2.58,c+'57');
       r.parede(a-.31,u,a+.31,u,.43,1.4,'#141c34');
       r.linha([[a-.77,2.45,u],[a+.77,2.45,u]],sol,.05);
       if(n===1){
         r.face([[a-.52,1.8,u],[a-.16,2,u],[a+.16,2,u],[a+.52,1.8,u],[a+.34,1.57,u],[a+.25,1.64,u],[a+.25,.9,u],[a-.25,.9,u],[a-.25,1.64,u],[a-.34,1.57,u]],j%2?c:'#a5bbea');
         r.linha([[a-.17,1.92,u],[a,1.73,u],[a+.17,1.92,u]],mar,.05)
       }else for(let i=0;i<7;i++){
         const h=1.7+.5*sin(i*3+j);
         r.face([[a,1.14,u],[a+cos(i*3)*.59,h,u],[a-.19,1.3,u]],i%2?'#266761':'#72b791')
       }
       r.luz(a,2.4,u,2.2,c,.32)
     })
   }
 }
}
function interior(r,p,l){
 const {x,z,cor:c,n}=l,y=1.07,b=z+1.36,u=z+2.39;
 if(!r.visivel(x,1.6,z,6.2)||r.Z>u+.5||abs(r.X-x)>5.7&&r.Z>z-3.85)return;
 const radio=n===3;
 for(let j=-2;j<=2;j++){
   const a=x+j*1.72;
   r.caixa(a,.01,b,1.74,y,1.13,'#c88767','#703747',mar);
   r.caixa(a,y,b,1.75,.08,1.27,'#ffc285','#b36760','#7c4b61');
   r.linha([[a-.87,.89,b-.58],[a+.87,.89,b-.58]],c,.046);
   if(Math.abs(j)>0){
     r.linha([[a,3.64,z-.11],[a,2.72,z-.11]],mar,.024);
     r.caixa(a,2.59,z-.11,.34,.16,.34,c,sol,c);r.luz(a,2.66,z-.11,2.4,c,.65)
   }
 }
 for(let a of [-1,1]){
   r.caixa(x+a*3.83,.04,z-2.35,1.15,.56,1.3,'#a95455','#613252',mar);
   r.caixa(x+a*4.29,.5,z-2.35,.21,1.04,1.3,'#a95455','#613252',mar)
 }
 r.grupo(x,2.1,u-.25,()=>{
   r.parede(x-1.69,u,x+1.69,u,1.82,3.34,mar);
   r.placa(x,2.77,u,radio?'CORA   97.3':'GARAPA',.38,c);
   r.placa(x,2.31,u,radio?'NO AR':'CAFÉ DO CAIS',.19,sol);
   r.luz(x,2.72,u,4.3,c,.43,.58)
 });
 avatar(r,{x:x-1.12,z:z+2.04,skin:radio?'orbita-iris':'prisma-ouro',yaw:PI-.23,walk:0},p.t,false,false);
 if(radio){
   for(let j=0;j<24;j++){
     const a=x-1.4+j*.121,h=.18+.45*(1+sin(p.t*4+4*j));
     r.linha([[a,.24,b-.593],[a,.24+.54*h,b-.593]],j%4?c:mel,.068)
   }
   for(let j of [-1,1]){
     const a=x+j*2.95;
     r.caixa(a,1.16,b,.89,1.48,.7,mar);
     for(let h of [1.54,2.22]){
       const q=[];
       for(let i=0;i<=16;i++)q.push([a+.25*cos(i*tau/16),h+.25*sin(i*tau/16),b-.365]);
       r.linha(q,c,.032);r.luz(a,h,b-.42,.97,c,.47)
     }
   }
   r.caixa(x,1.15,b,2.03,.12,.73,mar);
   for(let j=0;j<12;j++)r.caixa(x-.89+j*.163,1.27,b,.082,.063,.13,j%2?c:mel);
   r.linha([[x+.76,1.2,b],[x+.76,1.73,b],[x+.39,1.89,b]],mar,.047);
   r.caixa(x+.31,1.83,b,.21,.13,.15,'#59677e',mar)
 }else{
   for(let j of [-1,1])for(let i=0;i<3;i++){
     const a=x+j*2.86,h=1.5+i*.52;
     r.caixa(a,h,u-.18,2.08,.055,.33,mel);
     for(let k=0;k<7;k++)r.caixa(a-.88+.29*k,h+.05,u-.16,.19,.23+.057*sin(k),.21,k%2?mel:sol,k%2?'#a46355':'#c09466');
   }
   r.caixa(x+1.48,1.15,b,.95,.63,.76,'#936458','#a1544f',mar);
   r.caixa(x+1.48,1.29,b-.4,.78,.31,.06,mar);
   r.linha([[x+1.23,1.54,b-.45],[x+1.73,1.54,b-.45]],sol,.041);
   for(let j=0;j<5;j++){
     const a=x-.66+j*.28;
     r.caixa(a,1.15,b-.29,.16,.17,.16,'#4d2f38',sol,'#df967d');
     const t=(p.t*.47+j*.41)%1;
     r.luz(a+.04*sin(t*6+j),1.36+t*.54,b-.29,.25,sol,.29*(1-t),1.85)
   }
 }
}
export function mercado(r,p,lojas){
 for(const l of lojas){
   if(!r.visivel(l.x,5,l.z,10.51))continue;
   predio(r,l);
   if(l.aberta)interior(r,p,l)
 }
}
