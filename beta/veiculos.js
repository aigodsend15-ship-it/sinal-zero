// Âmbar • garagem local. +Z é a frente; cada unidade mede um metro.
import {avatar} from './avatar.js?v=80ea9de2e00274';

export const catalogoVeiculos=[
 {id:'pulso',nome:'Pulso',tipo:'Bicicleta elétrica',preco:20,cor:'#68ffe2',x:-3.85,z:-17.6},
 {id:'nimbus',nome:'Nimbus',tipo:'Scooter',preco:30,cor:'#ff9656',x:3.85,z:-17.6},
 {id:'volta',nome:'Volta',tipo:'Moto elétrica',preco:0,cor:'#c8acf9',virtual:true}
];
const poses={
 volta:{quadril:[.095,.863,-.188],joelho:[.209,.642,.148],ombro:[.25,1.293,.063],
        mao:[.305,1.004,.405],cotovelo:[.36,1.123,.139],pe:[.206,.308,-.102]},
 pulso:{quadril:[.09,1.01,-.18],joelho:[.16,.75,.17],ombro:[.255,1.45,-.015],
        mao:[.28,1.08,.38],cotovelo:[.335,1.24,.122],pe:[.16,.284,-.025]},
 nimbus:{quadril:[.09,.88,-.18],joelho:[.19,.70,.19],ombro:[.255,1.34,-.14],
         mao:[.30,1.055,.318],cotovelo:[.33,1.125,.061],pe:[.175,.214,.09]}
};
const {sin,cos,PI,hypot,abs}=Math;
const lados=[-1,1],negro='#0a1021',pneu='#141725',aro='#627491',aco='#a5b7cf',branco='#fff5ce',
      petroleo='#156773',turquesa='#2bc9c1',creme='#ffe2ad',laranja='#f57349',coral='#c7413c',
      couro='#572e3a',freio='#ff4960';
const cantos=[[-.66,-1],[.66,-1],[1,-.66],[1,.64],[.66,1],[-.66,1],[-1,.64],[-1,-.66]];
const quadrado=[[-1,-1],[1,-1],[1,1],[-1,1]];
// Os arcos são tabelados; os pneus têm volume mesmo vistos de trás.
function arco(n){
 return Array.from({length:n},(_,j)=>[cos(j*2*PI/n),sin(j*2*PI/n)]);
}
const arcos=[arco(8),arco(12),arco(20)],elipse=arco(16);
function modelo(r,p,v,tempo,leve,show){
 const {x,z,yaw}=p,dx=r.X-x,dz=r.Z-z,dist=hypot(dx,dz);
 const s=sin(yaw),c=cos(yaw),vx=dx*c-dz*s,vz=dx*s+dz*c;
 const nivel=show&&dist>(leve?12:15)?0:leve||dist>10?1:2;
 const det=nivel===2,bike=v.id==='pulso',moto=v.id==='volta',cor=v.cor;
 const V=(a,b,d)=>[x+a*c+d*s,b,z-a*s+d*c];
 const fio=(a,b,col,w)=>r.linha([V(...a),V(...b)],col,w,.5);
 const luz=(a,b,d,k,col,t,f=1)=>r.luz(...V(a,b,d),k,col,t,f);
 const face=(q,col)=>r.face(q,col,col,.4);
 const lado=vx<0?-1:1;
 // Seções horizontais de carenagem com recorte das faces ocultas.
 function bloco(baixo,alto,tinta,sombra,topo){
   const [y,w,d,u=0]=baixo,[h,a,b,t=0]=alto;
   const forma=det||nivel&&w>.18?cantos:quadrado;
   const A=forma.map(([i,j])=>V(w*i,y,u+d*j));
   const B=forma.map(([i,j])=>V(a*i,h,t+b*j));
   for(let i=0;i<A.length;i++){
     const j=(i+1)%A.length,[ix,iz]=forma[i],[jx,jz]=forma[j];
     const nx=(jz-iz)*(d+b),nz=(ix-jx)*(a+w),mx=(ix+jx)*.5,mz=(iz+jz)*.5;
     const ny=-((a-w)*mx*nx+(t-u+(b-d)*mz)*nz)/(h-y);
     if(nx*(vx-w*mx)+nz*(vz-u-d*mz)+ny*(r.Y-y)<0)continue;
     face([A[i],A[j],B[j],B[i]],nz<0&&nx===0||nx>0&&nz===0?sombra:tinta);
   }
   if(topo)face(B,topo)
 }
 const sombra=(w,d,m,col)=>r.piso(elipse.map(([a,b])=>V(w*a,.018,m+d*b)),col);
 sombra(.35,1.05,-.015,'#040a20a0');
 sombra(.19,.91,0,'#06081dbf');
 function roda(z0,R,w){
   const pts=arcos[nivel],aroX=lado*w;
   const pt=(l,k,i)=>V(l,R+k*pts[i][0],z0+k*pts[i][1]);
   const circulo=(k,l=aroX)=>pts.map((_,i)=>pt(l,k,i));
   const frente=abs(vx)>w;
   // A banda e a lateral compartilham as arestas do mesmo polígono.
   if(!det){
     // Modo leve: a meia-lua dos pneus vira um único polígono por roda.
     const meio=Math.round(Math.atan2(vz-z0,r.Y-R)*pts.length/(2*PI));
     const borda=[],outra=[];
     for(let j=-pts.length/4;j<=pts.length/4;j++){
       const i=(meio+j+pts.length)%pts.length;
       borda.push(pt(-w,R,i));outra.push(pt(w,R,i))
     }
     face(borda.concat(outra.reverse()),'#242b40')
   }else for(let i=0;i<pts.length;i++){
     const j=(i+1)%pts.length,a=pts[i][0]+pts[j][0],b=pts[i][1]+pts[j][1];
     if((r.Y-R)*a+(vz-z0)*b<1.94*R)continue;
     const col=a>1.43?'#31374b':a>.45?'#20263a':pneu;
     face([pt(-w,R,i),pt(w,R,i),pt(w,R,j),pt(-w,R,j)],col);
     if(!show&&abs(vx)<dist*.48){
       const m=pt(-w*.65,R,i),n=pt(-w*.65,R,j);
       r.linha([m,n],a>.6?aro:'#404358',.009)
     }
   }
   if(!frente)return;
   const k=R-(bike?.047:.061);
   // Um único caminho recortado por anel evita desenhar 20 placas por aro.
   function anel(raio,interno,col){
     const fora=circulo(raio),dentro=circulo(interno);
     r.face([...fora,fora[0],dentro[0],...dentro.reverse()],col)
   }
   if(!nivel){
     face(circulo(R),pneu);face(circulo(k),bike?petroleo:aro);return
   }
   anel(R,k,negro);
   anel(k,k-(bike?.019:.028),bike||moto?cor:creme);
   if(!bike)face(circulo(k-.028),aro);
   if(abs(vx)<dist*.095)return;
   const t=p.reduzido||p.walk<.04?0:tempo*(bike?8:11);
   for(let i=0;i<(det?6:3);i++){
     const a=i*PI/(det?6:3)+t,dy=cos(a)*(k-.018),dz=sin(a)*(k-.018);
     const u=bike?0:aroX;
     fio([u,R+dy,z0+dz],[u,R-dy,z0-dz],bike?aro:negro,bike?.012:.037)
   }
   face(circulo(bike?.059:.081,aroX*1.06),bike?turquesa:moto?cor:laranja);
   if(det)face(circulo(.034,aroX*1.16),aco)
 }
 if(bike){
   for(const l of lados)roda(l*.55,.347,.048);
   // Triângulo traseiro, canote e garfo com duas hastes telescópicas.
   for(const l of lados){
     const a=l*.068;
     fio([a,.347,-.55],[0,.782,-.164],petroleo,.042);
     fio([a,.347,-.55],[a,.336,-.025],turquesa,.045);
     fio([a,.347,.55],[a,.754,.429],turquesa,.055);
     if(det)fio([a,.36,.546],[a,.54,.49],aco,.042);
     fio([0,.275,-.025],[l*.218,.275,-.025],negro,.04);
     if(nivel)fio([l*.16,.266,-.102],[l*.16,.266,.045],aro,.045)
   }
   fio([0,.321,-.03],[0,.904,-.189],petroleo,.078);
   fio([0,.266,-.025],[0,.367,-.025],negro,.135);
   fio([0,.782,-.163],[0,.838,.407],turquesa,.06);
   fio([0,.732,.434],[0,1.077,.371],petroleo,.077);
   // Pack diagonal de bateria e raio recortado em seu painel.
   fio([0,.316,-.032],[0,.763,.432],petroleo,.145);
   const a=lado*.074;
   face([[.297,.015],[.611,.342],[.702,.26],[.38,-.067]].map(([h,d])=>V(a,h,d)),turquesa);
   if(nivel){
     fio([a,.38,-.032],[a,.66,.258],cor,.027);
     face([[.438,.146],[.533,.094],[.522,.151],[.592,.162],[.493,.21],[.506,.157]]
       .map(([h,d])=>V(a*1.05,h,d)),branco)
   }
   bloco([.862,.089,.094,-.168],[.928,.119,.155,-.169],pneu,negro,'#403651');
   fio([-.069,.896,-.31],[.069,.896,-.31],cor,.024);
   // Porta-bagagem com seta luminosa na extremidade do para-lama.
   bloco([.707,.085,.202,-.538],[.754,.115,.227,-.538],petroleo,negro,'#254354');
   for(const l of lados){
     fio([l*.059,.347,-.55],[l*.095,.716,-.709],petroleo,.038);
     fio([l*.094,.748,-.77],[0,.698,-.773],freio,.039);
     if(nivel){
       fio([l*.097,.746,-.742],[l*.107,.747,-.38],cor,.024);
       // Duas bolsas laterais com cantos chanfrados e refletores.
       const a=l*.099,b=l*.177;
       face([V(a,.524,-.66),V(a,.713,-.731),V(b,.716,-.732),V(b,.527,-.665)],petroleo);
       face([V(a,.713,-.731),V(a,.743,-.415),V(b,.743,-.415),V(b,.716,-.732)],'#44828a');
       if(l===lado){
         face([V(b,.527,-.665),V(b,.716,-.732),V(b,.743,-.415),V(b,.553,-.428)],'#163d50');
         fio([b,.673,-.698],[b,.697,-.419],turquesa,.026)
       }
       fio([a,.667,-.72],[b,.668,-.723],cor,.025);
     }
   }
   luz(0,.724,-.79,.66,freio,.69);
   fio([-.077,.984,.447],[.077,.984,.447],branco,.067)
 }else if(moto){
   // Volta: motor no cubo, carenagem curta, duas bengalas e rabeta suspensa.
   const indigo='#453a74',violeta='#8662d6',lua='#ede4ff';
   roda(-.686,.322,.114);roda(.71,.318,.092);
   bloco([.188,.132,.25,0],[.37,.182,.323,.023],indigo,pneu);
   bloco([.37,.182,.323,.023],[.661,.19,.302,.09],negro,pneu,indigo);
   bloco([.624,.166,.235,.147],[.808,.223,.281,.189],violeta,indigo);
   bloco([.808,.223,.281,.189],[.915,.151,.169,.22],cor,violeta,lua);
   bloco([.579,.124,.205,-.225],[.755,.163,.385,-.387],indigo,negro,violeta);
   bloco([.755,.163,.385,-.387],[.791,.116,.346,-.389],pneu,negro,'#3a354d');
   bloco([.757,.15,.177,-.642],[.858,.122,.148,-.697],violeta,indigo,cor);
   bloco([.636,.102,.212,.728],[.676,.108,.143,.712],violeta,indigo,cor);
   bloco([.769,.134,.094,.444],[.954,.179,.11,.461],indigo,pneu,cor);
   fio([0,.929,.433],[0,1.004,.407],aco,.062);
   for(const l of lados){
     fio([l*.13,.322,-.686],[l*.142,.434,-.173],indigo,.096);
     fio([l*.12,.318,.71],[l*.12,.934,.421],aro,.065);
     fio([l*.115,.32,.71],[l*.115,.589,.58],aco,.043);
     fio([l*.138,.302,-.098],[l*.278,.302,-.098],negro,.045);
     fio([l*.121,.822,-.845],[l*.045,.795,-.84],freio,.053);
     fio([l*.152,.916,.551],[l*.04,.872,.562],lua,.05);
     if(nivel){
       fio([l*.139,.316,-.677],[l*.156,.421,-.23],cor,.018);
       fio([l*.161,.439,-.25],[l*.161,.712,-.526],aco,.036);
       fio([l*.16,.772,-.462],[l*.135,.848,-.762],lua,.021);
       fio([l*.18,.352,-.131],[l*.184,.36,.202],cor,.02);
     }
   }
   if(det){
     const a=lado*.194;
     for(let i=0;i<4;i++)fio([a,.432,.04+i*.052],[a,.59,.094+i*.052],i===3?cor:aro,.026);
     face([V(-.144,.947,.54),V(.144,.947,.54),V(.114,1.127,.489),V(-.114,1.127,.489)],'#789ad4bb');
     fio([-.116,1.125,.49],[.116,1.125,.49],lua,.015);
   }
   luz(0,.81,-.85,.72,freio,.77);
 }else{
   for(const l of lados)roda(l*.59,.239,.081);
   // Chassi baixo, carenagem abaulada e banco café.
   bloco([.126,.209,.355,.019],[.214,.239,.363,.019],coral,coral,'#3c3b4d');
   bloco([.209,.137,.162,-.23],[.445,.24,.386,-.40],coral,couro);
   bloco([.444,.24,.386,-.40],[.596,.272,.427,-.407],laranja,coral);
   bloco([.595,.272,.427,-.407],[.713,.199,.323,-.37],cor,laranja,creme);
   bloco([.712,.189,.32,-.36],[.807,.205,.34,-.36],couro,'#3c2032','#814453');
   if(nivel){
     for(const l of lados){
       fio([l*.236,.19,-.219],[l*.236,.19,.32],creme,.026);
       fio([l*.263,.568,-.645],[l*.263,.568,-.175],creme,.036);
       fio([l*.109,.24,-.59],[l*.103,.354,-.231],negro,.088);
     }
     fio([-.156,.579,-.839],[.156,.579,-.839],creme,.095);
     if(det){
       for(let j=0;j<3;j++){
         const z=-.608+j*.057;
         fio([lado*.261,.487,z],[lado*.271,.532,z+.021],couro,.018)
       }
       fio([-.122,.781,-.775],[.122,.781,-.775],aco,.031);
       for(const l of lados)fio([l*.119,.781,-.774],[l*.179,.709,-.537],aco,.027)
     }
   }
   fio([-.117,.581,-.85],[.117,.581,-.85],freio,.072);
   if(nivel&&vz<0){
     for(const l of lados){
       fio([l*.177,.565,-.836],[l*.245,.565,-.736],branco,.049);
       fio([l*.135,.761,-.666],[l*.177,.755,-.568],creme,.013)
     }
     face([V(-.106,.463,-.807),V(.106,.463,-.807),V(.092,.345,-.824),V(-.092,.345,-.824)],negro);
     fio([-.067,.419,-.821],[.067,.419,-.821],creme,.022)
   }
   luz(0,.581,-.85,.78,freio,.84);
   // Túnel dianteiro e bico em duas tonalidades.
   for(const l of lados)fio([l*.103,.24,.59],[l*.103,.683,.457],aco,.055);
   bloco([.201,.215,.061,.33],[.619,.245,.108,.478],laranja,coral);
   bloco([.619,.245,.108,.478],[.941,.165,.072,.416],cor,laranja,creme);
   bloco([.45,.126,.218,.601],[.561,.115,.149,.59],cor,coral,laranja);
   fio([0,.928,.413],[0,1.059,.406],aco,.088);
   bloco([.955,.135,.087,.429],[1.149,.12,.081,.413],laranja,coral,cor);
   if(nivel){
     fio([0,.642,.59],[0,.919,.504],creme,.036);
     const lente=(raio,d,col)=>face(arcos[1].map(([u,v])=>V(raio*u,1.057+raio*v,d)),col);
     lente(.104,.524,aco);lente(.081,.539,branco);
     for(const l of lados){
       fio([l*.292,1.066,.316],[l*.443,1.271,.335],aco,.023);
       fio([l*.391,1.273,.335],[l*.506,1.273,.335],negro,.095);
       if(vz<0)fio([l*.399,1.274,.313],[l*.493,1.274,.313],'#a5e6f2',.064)
     }
   }
 }
 for(const l of lados){
   const [a,h,d]=poses[v.id].mao;
   fio([0,h,.407],[l*(a+.102),h,d],bike?aco:negro,.045);
   fio([l*(a-.055),h,d],[l*(a+.102),h,d],negro,.063);
   if(nivel)fio([l*(a+.083),h,d],[l*(a+.118),h,d],cor,.059)
 }
 if(nivel){
   luz(0,bike?.982:moto?.89:1.057,bike?.449:.55,1.04,branco,vz>0?.79:.18);
   luz(0,.052,0,1.95,cor,.49,.26);
   if(!show)luz(0,.033,-.689,1.54,freio,.49,.39)
 }
}
export function veiculo(r,p,id,tempo=0,leve=r.eco){
 const v=catalogoVeiculos.find(q=>id===q.id);
 if(!v||!r.visivel(p.x,1,p.z,1.45))return;
 if(p.reduzido)tempo=0;
 modelo(r,p,v,tempo,leve,false);
 avatar(r,{...p,piloto:poses[id]},tempo,true,leve)
}
export function exposicao(r,p,leve=r.eco){
 for(const v of catalogoVeiculos){
   if(v.virtual)continue; // Volta sai da garagem sob demanda, sem bloquear a pista.
   const {x,z,cor,nome}=v,dist=hypot(r.X-x,r.Z-z);
   if(dist>24||!r.visivel(x,.77,z,1.3))continue;
   // Faixas embutidas no piso: nenhuma base atravessa os pneus.
   r.tapete(x-1.05,z-.56,x+1.05,z+.56,'#0e1729');
   for(const l of lados){
     const n=z+l*.519;
     r.tapete(x-1.03,n-.022,x+1.03,n+.022,cor);
     r.tapete(x+l*.978,z-.5,x+l*1.033,z+.5,cor+'8b')
   }
   if(dist<.68)continue;
   modelo(r,{x,z,yaw:(x<0?1:-1)*1.78,walk:0},v,0,leve,true);
   if(dist>1.8&&dist<14){
     r.placa(x,1.576,z,nome.toUpperCase(),.198,negro);
     r.placa(x,1.6,z,nome.toUpperCase(),.198,cor)
   }
 }
}
