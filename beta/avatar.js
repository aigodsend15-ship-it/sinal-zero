// Mirante • alfaiataria em metros. O mesmo esqueleto veste os 12 conjuntos.
// As seções de oito pontas têm linha dos ombros, cintura, barra e punhos
// independentes. Só as faces voltadas à câmera entram na fila de projeção.
const cores={ciano:'#58ebee',brasa:'#ff8154',iris:'#b29aff',ouro:'#f9d66b'};
const trajes={
 ciano:['#528395','#285e70','#153346','#8ac7cc'],
 brasa:['#ab564a','#773834','#432539','#ed967c'],
 iris:['#7361a4','#433967','#2f2b51','#beafe6'],
 ouro:['#aa7242','#76523b','#423341','#e7b777']
};
// Tecidos sob a luz quente do horizonte e contraluz fria da praça.
const jeans=['#292c46','#20233c','#16192c','#414059'],
      grafite=['#1e2238','#16182e','#0d1024','#383951'],
      nylon=['#444767','#2d324d','#1b1e35','#646486'],
      couro=['#242743','#181e36','#101327','#404761'],
      pele=['#be7857','#a15943','#713747','#e59465'],
      cabelo=['#172439','#12203a','#0b1227','#2b4565'];
const {sin,cos,abs,max,min,hypot}=Math;
const perfil=[[-.62,-1],[.62,-1],[1,-.52],[1,.52],[.62,1],[-.62,1],[-1,.52],[-1,-.52]];
const normal=[[-1,-1],[1,-1],[1,1],[-1,1]];
const facet=[0,1,1,2,1,1,0,0];

// Os moldes mudam a anatomia e o caimento da roupa, não a colisão do jogo.
const moldes={
 feminino:{ombro:.205,gola:.132,cintura:.147,quadril:.238,barra:.314,braco:.234,manga:.83,passo:.118,coxa:.113,joelho:.073,queixo:.054},
 masculino:{ombro:.301,gola:.181,cintura:.218,quadril:.212,barra:.278,braco:.304,manga:1.13,passo:.129,coxa:.113,joelho:.089,queixo:.087},
 neutro:{ombro:.252,gola:.157,cintura:.194,quadril:.217,barra:.292,braco:.265,manga:1,passo:.112,coxa:.102,joelho:.08,queixo:.073}
};
const aco=['#7488aa','#454d6d','#252b48','#bfdbed'];
const carbono=['#1b2741','#121931','#080c1b','#364c6f'];
const claro='#eafaff';
const penteados=['classico','crista','tranca','undercut'];
const alturas=['baixo','medio','alto'];
const rosto=['#d58c66','#bb7554','#8d4e47','#e79774'];
export function avatar(r,p,time,local=false,simplificar=false) {
 const x=p.x,z=p.z;
 const bike=p.piloto;
 const look=p.perfil;
 const corpo=look?.corpo,valido=corpo==='feminino'||corpo==='neutro'||corpo==='masculino';
 const custom=!!bike||!!look&&(valido||penteados.includes(look.cabelo)||alturas.includes(look.altura));
 const roupa=valido?moldes[corpo]:moldes.neutro;
 const altura=look?.altura==='baixo'?.9:look?.altura==='alto'?1.09:1;
 const estilo=penteados.includes(look?.cabelo)?look.cabelo:'classico';
 if(!r.visivel(x,custom?1:.95,z,custom?1.34:1.16))return;
 const [tipo,cor]=(p.skin||'veloz-ciano').split('-');
 const neon=cores[cor]||cores.ciano,jaqueta=trajes[cor]||trajes.ciano;
 const longo=tipo==='prisma',capacete=tipo==='orbita';
 const s=sin(p.yaw),c=cos(p.yaw),vx=(r.X-x)*c-(r.Z-z)*s,vz=(r.X-x)*s+(r.Z-z)*c;
 const dist=hypot(vx,vz),det=local||(!simplificar&&dist<(r.eco?5.5:9)),perto=local||dist<(r.eco?3:5);
 const andando=bike?0:min(1,max(0,p.walk||0)),fase=time*9.5+(local?0:x*.11);
 const t=sin(fase)*andando,balanco=.014*andando*sin(fase),h=.011*(1-cos(2*fase))*andando;
 const sopro=.006*sin(time*2.3+x*.34+z*.15)*(1-andando),u=h+sopro;
 // Para veículos, inclina só o tronco. Preserva a altura do assento e os
 // pontos de contato das mãos e botas independentemente da estatura.
 const banco=bike?bike.quadril[1]-.93*altura:0;
 const camAltura=(r.Y-banco)/altura;
 function avanco(y){
   return bike?bike.quadril[2]+(bike.ombro[2]-bike.quadril[2])*(max(.93,min(y,1.46))-.93)/.47:0
 }
 function pt(a,b,d){
   if(bike)d+=avanco(b);
   return [x+a*c+d*s,b*altura+banco,z-a*s+d*c]
 }
 function fio(a,b,col,largura=.013){r.linha([pt(...a),pt(...b)],col,largura,.55)}
 function placa(pts,col){r.face(pts.map(v=>pt(...v)),col,col,.38)}
 // Seção = [altura, largura/2, profundidade/2, centroX, centroZ].
 function faixa(A,B,m,tampa=false){
   const [ay,aw,ad,ax=0,az=0]=A,[by,bw,bd,bx=0,bz=0]=B;
   const q=[],v=[];
   const camX=vx-(ax+bx)*.5, camZ=vz-(az+bz)*.5-avanco((ay+by)*.5),camY=camAltura-(ay+by)*.5;
   const area=det&&!(custom&&leve&&aw<.105)?perfil:normal;
   for(const [j,k] of area){
     q.push(pt(ax+aw*j,ay,az+ad*k)); v.push(pt(bx+bw*j,by,bz+bd*k));
   }
   for(let i=0;i<area.length;i++){
     const j=(i+1)%area.length;
     const [xi,zi]=area[i],[xj,zj]=area[j];
     const nx=(zj-zi)*(ad+bd),nz=(xi-xj)*(aw+bw);
     const xm=(xi+xj)*.5,zm=(zi+zj)*.5;
     const ny=-(nx*(bx-ax+xm*(bw-aw))+nz*(bz-az+(bike?avanco(by)-avanco(ay):0)+zm*(bd-ad)))/(by-ay);
     if(nx*(camX-xm*(aw+bw)*.5)+nz*(camZ-zm*(ad+bd)*.5)+ny*camY<-.00005)continue;
     const tecido=m===pele&&ay>1.60+u&&zm<-.4?cabelo:m;
     const col=tecido[area===perfil?facet[i]:i===3?0:Math.min(i,2)];
     r.face([q[i],q[j],v[j],v[i]],col,col,.46);
   }
   if(tampa&&camAltura>by)r.face(v,m[3],m[3],.42);
 }
 if(dist<.39&&!local)return;
 const leve=r.eco||simplificar,proximo=det&&perto&&!leve;
 const tinta=[jaqueta[0],jaqueta[3],jaqueta[1],neon];
 // Segmentos orientados pelo eixo: as seções de pernas, trança e braços
 // continuam volumétricas até quando ficam na horizontal.
 function tubo(A,B,r0,r1,material){
   const dy=B[1]-A[1],dz=B[2]-A[2],d=hypot(dy,dz);
   if(!d)return;
   const ny=dy/d,nz=dz/d;
   const area=det&&!leve?perfil:normal;
   const ponto=(p,r,j,k)=>pt(p[0]+r*j,p[1]-r*k*nz,p[2]+r*k*ny);
   const q=[],v=[];
   for(const [j,k] of area){
     q.push(ponto(A,r0,j,k));v.push(ponto(B,r1,j,k))
   }
   for(let i=0;i<area.length;i++){
     const j=(i+1)%area.length;
     const dx=area[i][0]+area[j][0],du=area[i][1]+area[j][1];
     const y0=(A[1]+B[1])*.5;
     if(dx*(vx-(A[0]+B[0])*.5)+du*((vz-avanco(y0)-(A[2]+B[2])*.5)*ny-(camAltura-y0)*nz)<-.1)continue;
     const col=material[area===perfil?facet[i]:min(i,2)];
     r.face([q[i],q[j],v[j],v[i]],col,col,.46)
   }
   r.face(v,material[3],material[3],.42)
 }
 const meio=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
 // Dos passantes remotos mais distantes vemos a silhueta, não as costuras.
 if(!det&&!bike&&(simplificar||dist>(r.eco?8:14))){
   const ombro=custom?roupa.braco*.93:.246,mao=custom?roupa.braco*1.11:.295;
   for(const l of [-1,1]){
     const k=l*t;
     fio([l*.095,.935+h,0],[l*.11,.094,k*.252],jeans[1],.166);
     fio([l*.11,.073,k*.252-.068],[l*.11,.073,k*.252+.155],couro[0],.146);
     fio([l*ombro,1.38+u,0],[l*mao,.885+h,-k*.23],nylon[1],.147);
     fio([l*ombro,1.41+u,0],[l*(custom?roupa.braco*1.03:.272),1.28+u,-k*.061],jaqueta[0],.156);
   }
   faixa([longo?.586:.87,custom?roupa.quadril:.235,.16,0,-.022],[1.384+u,custom?roupa.ombro:.222,.14],longo?jaqueta:grafite,true);
   faixa([1.386+u,.185,.135],[1.503+u,.121,.127],jaqueta,true);
   faixa([1.501+u,.109,.114],[1.72+u,.123,.126],capacete?jaqueta:vz<0?cabelo:pele);
   faixa([1.721+u,.127,.131],[1.823+u,.083,.081],capacete?nylon:cabelo,true);
   fio([-.076,1.339+u,vz<0?-.165:.161],[.076,1.339+u,vz<0?-.165:.161],neon,.025);
   if(estilo==="crista")fio([0,1.804+u,.09],[0,1.91+u,-.09],neon,.06);
   if(estilo==="tranca")fio([.1,1.74+u,.02],[.171,1.389+u,.143],cabelo[3],.078);
   if(estilo==="undercut")fio([-.112,1.826+u,.05],[.051,1.83+u,.02],jaqueta[3],.069);
   return;
 }
 // A pose é fornecida em metros pelo modelo de cada veículo.
 if(bike)for(const l of [-1,1]){
   function ancora([a,b,d]){
     const y=(b-banco)/altura;
     return [a*l,y,d-avanco(y)]
   }
   const q=ancora(bike.quadril),j=ancora(bike.joelho),pe=ancora(bike.pe);
   const torno=[pe[0],pe[1]+.11,pe[2]-.016];
   tubo(q,j,roupa.coxa,.087,jeans);
   tubo(torno,j,.074,.09,couro);
   tubo(meio(torno,j,.78),j,.092,.096,nylon);
   faixa([pe[1],.091,.156,pe[0],pe[2]],[pe[1]+.132,.078,.116,pe[0],pe[2]-.019],grafite,true);
   faixa([pe[1],.093,.157,pe[0],pe[2]],[pe[1]+.027,.093,.159,pe[0],pe[2]],nylon);
   const a=[l*roupa.braco,1.38+u,0],b=ancora(bike.cotovelo),c=ancora(bike.mao);
   tubo(a,b,.092*roupa.manga,.078,nylon);
   const e=meio(a,b,.37);
   tubo(a,e,.099*roupa.manga,.095*roupa.manga,jaqueta);
   faixa([1.36+u,.096*roupa.manga,.103,a[0]],[1.463+u,.066*roupa.manga,.081,a[0]*.89],jaqueta,true);
   tubo(b,c,.078,.05,couro);
   tubo(meio(b,c,.63),meio(b,c,.76),.069,.065,aco);
   faixa([c[1]-.047,.051,.048,c[0],c[2]],[c[1]+.058,.053,.056,c[0],c[2]],carbono,true);
   if(det){
     fio([pe[0]+l*.091,pe[1]+.034,pe[2]-.064],[pe[0]+l*.091,pe[1]+.034,pe[2]+.087],neon,.014);
     fio([a[0]+l*.083,a[1]+.027,a[2]-.046],[e[0]+l*.088,e[1]+.025,e[2]-.02],neon,.021);
     fio([c[0]-.033,c[1]+.063,c[2]],[c[0]+.033,c[1]+.063,c[2]],neon,.01)
   }
 }
 if(!bike)for(const lado of [-1,1]){
   const perna=lado*t,joelho=perna*.125+.051;
   const levantar=max(0,-cos(fase)*lado)*.135*andando;
   const pe=perna*.265-.02-levantar*.32,eixo=lado*roupa.passo;
   const tornozelo=[.115+levantar,.073,.086,eixo,pe];
   const coxa=[.93+h,roupa.coxa,.107,eixo*.79+balanco,0];
   const dobra=[.49+h+levantar*.44,roupa.joelho,.088,eixo,joelho];
   faixa(tornozelo,dobra,couro,true);faixa(dobra,coxa,jeans);
   faixa([.02+levantar,.084,.148,eixo,pe+.048],[.151+levantar,.078,.121,eixo,pe+.028],grafite,true);
   if(det){
     faixa([.019+levantar,.087,.149,eixo,pe+.048],[.047+levantar,.088,.15,eixo,pe+.048],nylon);
     fio([eixo-.046,.061+levantar,pe-.108],[eixo+.046,.061+levantar,pe-.108],neon,.014);
     fio([eixo-.05,.059+levantar,pe+.197],[eixo+.05,.059+levantar,pe+.197],jaqueta[3],.013);
     const ladoX=eixo+lado*.083;
     if(custom&&!leve){
       const k=lado,cor=k===1?jaqueta[0]:nylon[3];
       const frente=vz>=0?1:-1, y=.49+h+levantar*.44;
       const b=meio([eixo,y,joelho],[coxa[3],coxa[0],0],.45);
       // Viés, recorte dos joelhos e presilha lateral acompanham a passada.
       faixa([b[1]-.027,.099,.105,b[0],b[2]+joelho*.06],[b[1]+.017,.1,.106,b[0],b[2]-joelho*.04],couro,true);
       const xx=b[0]+k*.086;
       if(k*vx>-.7){
         placa([[xx,b[1]+.127,b[2]-.051],[xx+k*.026,b[1]+.133,b[2]+.047],[xx+k*.026,b[1]-.055,b[2]+.043],[xx,b[1]-.039,b[2]-.052]],nylon[1]);
         fio([xx+.024*k,b[1]+.084,b[2]-.043],[xx+.024*k,b[1]+.084,b[2]+.037],cor,.017)
       }
       const zz=joelho+frente*.101;
       placa([[eixo-.063,y-.014,zz],[eixo+.063,y-.014,zz],[eixo+.049,y-.068,zz-.009],[eixo-.041,y-.055,zz-.009]],frente>0?aco[1]:nylon[2]);
       fio([eixo-k*.038,y-.031,zz+.002],[eixo+k*.032,y-.031,zz+.002],cor,.012);
       const ys=.141+levantar;
       faixa([ys,.083,.1,eixo,pe],[ys+.035,.081,.099,eixo,pe+.006],nylon,true);
       fio([eixo-.042,ys+.017,pe+frente*.104],[eixo+.042,ys+.017,pe+frente*.104],cor,.013);
       if(proximo){
         fio([eixo-k*.059,.357+levantar*.5,joelho-.029+frente*.072],[eixo-k*.045,.213+levantar,pe+.016+frente*.073],aco[1],.012);
         for(let i=0;i<2;i++)fio([eixo-.031,.118+levantar+i*.013,pe+.164-.012*i],[eixo+.031,.124+levantar+i*.013,pe+.164-.012*i],aco[0],.007)
       }
     }
     fio([ladoX,.22+levantar,pe+.007],[ladoX,.393+levantar*.5,joelho-.022],jaqueta[3],.015);
     faixa([.418+levantar*.5,.085,.095,eixo,joelho-.011],[.49+h+levantar*.44,.088,.096,eixo,joelho],nylon,true);
   }
 }
 const barra=bike?.765:longo?.575:.895;
 if(longo&&custom){
   // Abas abertas na frente: a coxa avança entre elas ao caminhar e
   // continua livre ao sentar. Cada aba acompanha a respectiva perna.
   const w=roupa.barra,qt=roupa.quadril,zz=-.267-.065*andando;
   const ponta=(l,x,y,z)=>[balanco+l*x,y+h,z];
   for(const l of [-1,1]){
     const passo=max(0,l*t),frente=bike?-.014:.112+passo*.083;
     const base=ponta(l,.023,.942,-.176),borda=ponta(l,.065,barra,zz);
     const ombro=ponta(l,qt*.62,.941,-.173),costas=ponta(l,w*.62,barra,zz);
     const lateral=ponta(l,qt,.936,-.107),baixo=ponta(l,w,barra,-.18-.041*andando);
     const dobra=ponta(l,qt,.936,.053),pontaFrente=ponta(l,w*.91,barra,frente-.058);
     const lapela=ponta(l,.087,.939,.137),franja=ponta(l,w*.49,barra+.038,frente);
     placa([base,borda,costas,ombro],jaqueta[0]);
     placa([ombro,costas,baixo,lateral],jaqueta[1]);
     placa([lateral,baixo,pontaFrente,dobra],jaqueta[1]);
     placa([dobra,pontaFrente,franja,lapela],jaqueta[l<0?1:0]);
     if(det){
       fio(base,borda,carbono[1],.016);
       fio(lapela,franja,jaqueta[3],.016);
       fio(franja,pontaFrente,neon,.014)
     }
   }
 }else if(longo){
   faixa([barra+h,roupa.barra,.179,balanco,-.083-.065*andando],[.954+h,custom?roupa.quadril:.224,.141,balanco,-.023],jaqueta);
   if(det){
     const zz=-.267-.065*andando;
     for(const l of [-1,1]){
       fio([balanco+l*.02,.937+h,-.178],[balanco+l*.069,barra+h,zz],grafite[2],.017);
       fio([balanco+l*.068,barra+h+.033,zz],[balanco+l*.17,barra+h+.033,zz],neon,.012);
     }
   }
 }else faixa([.819+h,custom?roupa.quadril*.91:.191,.119,balanco,0],[.969+h,custom?roupa.quadril*.95:.197,.132,balanco,0],grafite);
 const base=[.918+h,roupa.quadril,.146,balanco,-.018],cintura=[1.084+h,roupa.cintura,.126,balanco,-.008];
 const ombros=[1.402+u,roupa.ombro,.154,balanco,0],trapezio=[1.491+u,roupa.gola,.116,balanco,.006];
 faixa(base,cintura,longo?jaqueta:nylon);
 faixa(cintura,ombros,grafite);
 faixa(ombros,trapezio,jaqueta,true);
 if(det){
   faixa([.916+h,custom?roupa.quadril+.006:.223,.15,balanco,-.018],[.963+h,custom?roupa.quadril+.003:.22,.146,balanco,-.016],couro,true);
   faixa([1.439+u,.167,.136,balanco,-.012],[1.551+u,.15,.126,balanco,-.024],nylon,true);
   if(vz<0){
     // Bordado das costas em forma de prisma aberto.
     const a=[balanco,1.391+u,-.171],b=[balanco+.084,1.299+u,-.167];
     const e=[balanco,1.193+u,-.161],d=[balanco-.084,1.299+u,-.167];
     for(const [i,j] of [[a,b],[b,e],[a,d],[d,e]])fio(i,j,neon,.014);
     fio([balanco,1.339+u,-.177],[balanco,1.282+u,-.176],'#fcf6e8',.017);
     r.luz(...pt(balanco,1.31+u,-.178),.45,neon,.16);
     for(const l of [-1,1]){
       fio([balanco+l*.08,1.11+u,-.15],[balanco+l*.136,1.242+u,-.156],nylon[3],.012);
       fio([balanco+l*.083,1.432+u,-.17],[balanco+l*.164,1.406+u,-.166],neon,.017);
       fio([balanco+l*.096,1.119+u,-.15],[balanco+l*.149,1.242+u,-.157],jaqueta[0],.007);
     }
     fio([balanco-.053,.941+h,-.173],[balanco+.053,.941+h,-.173],neon,.011);
   }else{
     for(const l of [-1,1]){
       placa([[balanco+l*.034,1.329+u,.172],[balanco+l*.114,1.433+u,.146],[balanco+l*.156,1.391+u,.155],[balanco+l*.059,1.202+u,.15]],jaqueta[0]);
       fio([balanco+l*.075,1.301+u,.177],[balanco+l*.13,1.367+u,.173],neon,.014);
     }
     fio([balanco,.965+h,.15],[balanco,1.355+u,.175],nylon[3]);
   }
 }
 
 if(custom&&det&&!leve){
   const k=vz<0?-1:1,torso=k*.164,wm=roupa.cintura*.64;
   // Dois planos de abas e fecho metálico, com recortes assimétricos.
   for(const l of [-1,1]){
     const cx=balanco+l*wm;
     placa([[cx,1.024+h,torso*.81],[balanco+l*.071,1.032+h,torso*.81],[balanco+l*.042,.984+h,torso*.84],[cx,.981+h,torso*.84]],grafite[1]);
     fio([cx,1.018+h,torso*.84],[balanco+l*.069,.989+h,torso*.89],jaqueta[3],.011);
     const yy=1.435+u;
     fio([balanco+l*.141,yy,torso*.91],[balanco+l*.105,yy+.067,torso*.81],aco[0],.009);
     if(k<0){
       placa([[balanco+l*.094,1.394+u,-.166],[balanco+l*roupa.ombro*.79,1.36+u,-.134],[balanco+l*.116,1.27+u,-.155]],jaqueta[1]);
       fio([balanco+l*.022,1.428+u,-.159],[balanco+l*.072,1.411+u,-.169],aco[0],.012)
     }
     if(longo&&k<0){
       const z1=k*.163-.043,z2=k*.186-.091-.065*andando;
       const w=roupa.barra;
       // Pesponto e forro mais escuro nas abas do sobretudo.
       placa([[balanco+l*.126,.9+h,z1],[balanco+l*.04,.91+h,z1],[balanco+l*.085,barra+h,z2],[balanco+l*w*.62,barra+h,z2]],jaqueta[1]);
       fio([balanco+l*.079,.854+h,z1],[balanco+l*w*.43,barra+h+.052,z2],jaqueta[3],.012);
       fio([balanco+l*.08,barra+h+.021,z2],[balanco+l*w*.6,barra+h+.021,z2],neon,.011)
     }
   }
   const zz=k*.154-.016,xx=balanco+roupa.quadril*.57;
   placa([[xx-.047,.973+h,zz],[xx+.036,.973+h,zz],[xx+.041,.85+h,zz],[xx-.036,.849+h,zz]],carbono[1]);
   fio([xx-.032,.937+h,zz],[xx+.031,.937+h,zz],aco[1],.022);
   fio([xx-.019,.925+h,zz],[xx+.004,.925+h,zz],neon,.009);
   if(k>0){
     fio([balanco-.039,.94+h,.141],[balanco+.039,.94+h,.141],aco[0],.038);
     fio([balanco-.017,.94+h,.148],[balanco+.017,.94+h,.148],neon,.011);
     for(let j=0;j<3;j++)
       fio([balanco-.049,1.087+j*.04+u,.144],[balanco-.033,1.087+j*.04+u,.144],j===0?neon:jaqueta[3],.009);
     placa([[balanco,1.409+u,.169],[balanco-.048,1.462+u,.154],[balanco+.048,1.462+u,.154]],carbono[2]);
     fio([balanco-.025,1.437+u,.165],[balanco+.023,1.437+u,.165],neon,.009)
   }
 }
 if(!bike)for(const l of [-1,1]){
   const braco=-l*t, e=balanco+l*roupa.braco;
   const zCotovelo=braco*.111-.022,mao=braco*.255+.059;
   const a=[1.334+u,.088*roupa.manga,.12,e,.001],b=[1.453+u,.069*roupa.manga,.084,e*.935,.006];
   const cotovelo=[1.115+h,.074*roupa.manga,.079,e*1.17,zCotovelo],punho=[.901+h+.073*abs(braco),.059*roupa.manga,.061,e*1.18,mao];
   faixa(cotovelo,a,nylon);faixa(a,b,jaqueta,true);
   faixa(punho,cotovelo,couro,true);
   faixa([punho[0]-.124,.047,.058,e*1.164,mao+.029],punho,capacete?grafite:pele,true);
   if(det){
     faixa([1.292+u,.091*roupa.manga,.12,e,.001],[1.332+u,.093*roupa.manga,.121,e,.001],jaqueta,true);
     const zx=(vz<0?-.119:.119);
     fio([e+l*.038,1.31+u,zx],[e-l*.044,1.31+u,zx],neon,.018);
     const mx=punho[3];
     if(custom&&!leve){
       const k=vz<0?-1:1,mm=punho[0],er=mx+l*.069;
       const v=.075*roupa.manga;
       // Manopla com nervuras, ombreira e distintivo do distrito.
       faixa([mm-.093,.054,.066,e*1.167,mao+.027],[mm-.002,.061,.065,mx,mao+.009],couro,true);
       fio([mx-l*.033,mm-.062,mao+.017+k*.067],[mx+l*.023,mm-.066,mao+.017+k*.067],jaqueta[0],.013);
       fio([e+l*v,1.382+u,k*.078],[e-l*v*.38,1.436+u,k*.101],jaqueta[3],.014);
       if(proximo){
         for(let i=0;i<3;i++)
           fio([mx-.03+i*.022,mm-.11,mao+.026+k*.051],[mx-.028+i*.022,mm-.074,mao+.026+k*.065],carbono[2],.006);
         fio([er,mm+.046,mao],[cotovelo[3]+l*.075,1.07+h,zCotovelo],jaqueta[0],.023)
       }
     }
     faixa([punho[0]-.021,.063,.065,mx,mao],[punho[0]+.032,.064,.067,mx,mao],nylon,true);
     fio([mx-.044,punho[0]+.016,mao-.07],[mx+.044,punho[0]+.016,mao-.07],neon,.012);
   }
 }
 const m=balanco+.005*sin(time*1.45),f=.019+.014*andando;
 const cr=(y,w,d,k=0)=>[y+u,w,d,m,k+f];
  if(custom){
   // Referencial da cabeça, em metros a partir da nuca. Uma mesma crista
   // vira barbatana no capacete; as tranças viram cabos revestidos.
   const H=(x,y,z)=>[m+x,1.5+y+u,f+z];
   const aresta=(a,b,cor,w)=>fio(H(...a),H(...b),cor,w);
   const plano=(v,cor)=>placa(v.map(a=>H(...a)),cor);
   const frente=vz>0,visor=capacete;
   const crista=estilo==='crista',tranca=estilo==='tranca',corte=estilo==='undercut';
   if(visor){
     faixa(cr(1.5,.097,.108),cr(1.57,.139,.143,.013),carbono);
     faixa(cr(1.57,.139,.143,.013),cr(1.655,.164,.161),jaqueta);
     faixa(cr(1.655,.164,.161),cr(1.731,.162,.163),carbono);
     faixa(cr(1.731,.162,.163),cr(1.797,.133,.134,-.011),jaqueta);
     faixa(cr(1.797,.133,.134,-.011),cr(1.831,.083,.094,-.017),nylon,true);
     if(det){
       if(frente){
         plano([[-.099,.127,.164],[-.103,.226,.168],[.103,.226,.168],[.099,.127,.164],[0,.106,.186]],carbono[2]);
         plano([[-.098,.154,.179],[-.098,.216,.18],[.098,.216,.18],[.087,.162,.179],[0,.139,.189]],jaqueta[1]);
         plano([[-.093,.193,.181],[-.092,.214,.181],[.101,.214,.181],[.068,.195,.181],[-.03,.164,.187]],jaqueta[3]);
         aresta([-.096,.171,.185],[.094,.173,.185],neon,.021);
         aresta([-.085,.207,.188],[-.026,.207,.188],claro,.009);
         aresta([-.031,.058,.163],[.031,.058,.163],neon,.009)
       }else{
         for(const l of [-1,1]){
           plano([[l*.093,.247,-.168],[l*.046,.283,-.16],[l*.039,.294,-.16],[l*.066,.246,-.168]],aco[1]);
           aresta([l*.098,.171,-.172],[l*.028,.171,-.172],neon,.021)
         }
         aresta([0,.164,-.174],[0,.2,-.174],claro,.016)
       }
       for(const l of [-1,1]){
         if(frente||abs(vx)>.8*abs(vz))aresta([l*.098,.173,.176],[l*.162,.173,.079],neon,.016);
         if(!frente||abs(vx)>.8*abs(vz))aresta([l*.164,.173,-.079],[l*.098,.173,-.17],neon,.016);
         if(vx*l<-.1)continue;
         aresta([l*.166,.173,-.079],[l*.166,.173,.079],neon,.014);
         plano([[l*.168,.105,.014],[l*.169,.135,.052],[l*.17,.206,.041],[l*.168,.233,-.055],[l*.17,.161,-.078],[l*.17,.105,-.043]],aco[1]);
         aresta([l*.175,.156,-.023],[l*.175,.177,-.003],carbono[1],.06);
         aresta([l*.181,.16,-.022],[l*.181,.174,-.007],neon,.025)
       }
     }
   }else{
     // Mandíbula, nariz, maçãs e sobrancelhas permanecem 3D no giro.
     const queixo=roupa.queixo,curva=roupa===moldes.feminino;
     faixa(cr(1.48,.071,.083),cr(1.61,.079,.082),rosto);
     faixa(cr(1.554,queixo*.67,.074,.047),cr(1.586,queixo,.096,.037),rosto);
     faixa(cr(1.586,queixo,.096,.037),cr(1.641,curva?.101:.108,.117,.016),rosto);
     faixa(cr(1.641,curva?.101:.108,.117,.016),cr(1.731,.113,.121),rosto);

     if(det){
       if(frente){
         plano([[0,.147,.133],[.018,.112,.138],[.003,.114,.155]],rosto[2]);
         plano([[0,.147,.133],[-.012,.115,.137],[.003,.114,.155]],rosto[3]);
         plano([[-.029,.096,.14],[0,.096,.142],[.026,.098,.14],[.008,.086,.14],[-.014,.087,.14]],curva?'#a53c4d':'#803e3d');
         aresta([-.022,.095,.144],[.022,.095,.144],'#5c3042',.004);
         aresta([-.009,.085,.141],[.012,.085,.141],pele[3],.005)
       }
       for(const l of [-1,1]){
         if(frente&&l*vx>-.95*abs(vz)){
           plano([[l*.024,.161,.136],[l*.035,.172,.137],[l*.069,.171,.133],[l*.059,.157,.137],[l*.042,.156,.138]],'#fae3d5');
           aresta([l*.047,.157,.142],[l*.047,.17,.142],carbono[2],.015);
           aresta([l*.026,.17,.144],[l*.072,.173,.141],carbono[2],.006);
           plano([[l*.021,curva?.19:.187,.137],[l*.026,curva?.198:.197,.137],[l*.059,.2,.135],[l*.077,.193,.122],[l*.053,.191,.137]],cabelo[2]);
           if(proximo)aresta([l*.047,.166,.144],[l*.052,.167,.144],claro,.004);
           if(l===1){
             aresta([.083,.14,.118],[.046,.126,.14],jaqueta[1],.012);
             aresta([.082,.144,.121],[.061,.135,.138],neon,.006)
           }
         }
         if(l*vx<-.15)continue;
         aresta([l*.114,.124,.007],[l*.114,.156,.015],pele[3],.028);
         plano([[l*.121,.112,.029],[l*.123,.131,.034],[l*.124,.152,.011],[l*.123,.14,-.02],[l*.12,.107,-.008]],carbono[1]);
         aresta([l*.125,.122,.021],[l*.125,.14,.009],neon,.009);
         if(proximo)aresta([l*.121,.107,.014],[l*.121,.075,.014],jaqueta[3],.009)
       }
     }
     const alto=crista||corte;
     // Nuca, patilhas e volume de base. Acentos quentes no lado recortado.
     faixa(cr(alto?1.714:1.709,.12,.133,-.007),cr(1.778,.124,.137,-.011),cabelo);
     faixa(cr(1.778,.124,.137,-.011),cr(alto?1.812:1.839,.074,.085,-.026),cabelo,true);
     if(det){
       plano([[-.083,.222,-.152],[-.074,.104,-.112],[.071,.104,-.112],[.086,.217,-.152]],cabelo[1]);
       for(const l of [-1,1]){
         plano([[l*.126,.263,.054],[l*.12,.191,.037],[l*.114,.122,-.067],[l*.071,.103,-.114],[l*.096,.244,-.131]],alto?cabelo[3]:cabelo[0]);
         if(!alto)plano([[l*.124,.254,.066],[l*.12,.157,.072],[l*.107,.134,.047],[l*.118,.209,.025]],cabelo[0]);
         if(alto&&l*vx>0){
           aresta([l*.122,.178,-.012],[l*.112,.149,-.079],neon,.008);
           aresta([l*.125,.201,.001],[l*.112,.171,-.076],cabelo[2],.013)
         }
       }
       if(!crista&&!corte){
         for(let j=-2;j<=2;j++){
           const xx=j*.043,q=.228-.012*abs(j);
           plano([[xx-.037,.301,.119],[xx+.031,.27,.128],[xx+.024,q,.143],[xx-.023,q+.023,.134]],j===1?cabelo[3]:cabelo[0]);
           if(!frente)plano([[xx-.018,.271,-.153],[xx+.039,.246,-.15],[xx+.015,.149+.014*(j%2),-.146]],j%2?cabelo[0]:cabelo[3])
         }
         aresta([.039,.29,.119],[.061,.248,.136],jaqueta[3],.012)
       }
     }
   }
   if(crista){
     const h=visor?.315:.293,d=visor?.149:.128;
     faixa(cr(1.5+h,.046,d,-.009),cr(1.901,.022,.088,-.023),tinta,true);
     const n=det&&!leve?5:2;
     for(let j=0;j<n;j++){
       const a=j/(n-1),z=d-.02-2*d*a,y=.447-.074*a*a;
       const top=H(0,y,z-.061);
       for(const l of [-1,1]){
         const A=H(l*.051,h-.019,z+.018),B=H(l*.048,h-.019,z-.059);
         placa([A,B,top],j%2?jaqueta[3]:jaqueta[0]);
         placa([A,H(0,h-.025,z+.058),top],j%2?neon:jaqueta[3])
       }
       if(det)fio(H(.008,h+.032,z+.031),top,neon,.01)
     }
   }else if(tranca){
     // Mechas cruzadas sobre o ombro, com peso e balanço da marcha.
     const oscilacao=t*.028,largura=visor?.059:.052;
     const tramos=[
       [[.085,.252,-.085],[.158,.16,-.097],[.185,.057,-.043],[.184,-.024,.096],[.155,-.096,.161],[.129+oscilacao,-.201,.173]],
       [[-.086,.261,-.106],[-.141,.186,-.144],[-.136,.073,-.158],[-.15,-.044,-.196],[-.139,-.141,-.214],[-.127+oscilacao,-.235,-.203]]
     ];
     for(const tramo of tramos){
       const q=tramo.map(a=>H(...a));
       if(!det||leve){
         for(let i=0;i<5;i++)fio(q[i],q[i+1],i===3?neon:cabelo[3],.081-i*.007);
         continue
       }
       for(let i=0;i<5;i++){
         const a=q[i],b=q[i+1],k=i%2?-1:1,w=largura-.004*i;
         tubo(a,b,w,w-.006,i===3?jaqueta:i%2?cabelo:carbono);
         const dir=tramo===tramos[0]?1:-1;
         fio([a[0]+k*w*.57,a[1],a[2]+dir*w],[b[0]-k*w*.57,b[1],b[2]+dir*w],i===3?neon:jaqueta[3],.01);
         if(i===2||i===4)fio([b[0]-w*.6,b[1],b[2]+dir*w],[b[0]+w*.6,b[1],b[2]+dir*w],neon,.014)
       }
     }
   }else if(corte){
     // Topete inclinado para uma têmpora; sob a aba, duas linhas raspadas.
     const h=visor?.312:.283,z=visor?.145:.125;
     faixa([1.5+h+u,.132,z,m-.014,f-.009],[1.879+u,.105,.103,m-.055,f-.004],cabelo,true);
     for(let j=0;j<(det?4:1);j++){
       const a=.095-j*.042,yp=(visor?.29:.236)-.031*j;
       plano([[a+.029,.316,z-.011],[a-.029,.359,z-.014],[a-.108,yp,z+.022],[a-.056,yp+.039,z+.022]],j===1?jaqueta[0]:cabelo[j%2?3:1]);
       plano([[a+.014,.328,-z],[a-.046,.358,-z],[a-.096,.198,-z-.019]],j===1?jaqueta[3]:cabelo[j%2?3:1]);
       if(j===1)aresta([a-.018,.322,z],[a-.079,yp+.023,z+.027],neon,.011)
     }
     aresta([-.135,.347,z*.64],[-.141,.332,-z*.51],neon,.014)
   }
   return
 }
 if(capacete){
   faixa(cr(1.512,.104,.106),cr(1.601,.158,.157),couro);
   faixa(cr(1.601,.158,.157),cr(1.741,.161,.162),jaqueta);
   faixa(cr(1.741,.161,.162),cr(1.823,.11,.112),nylon,true);
   if(det) {
     for(const l of [-1,1]){
       fio([m+l*.16,1.697+u,f-.083],[m+l*.165,1.697+u,f+.091],neon,.021);
       fio([m+l*.164,1.697+u,f-.083],[m+l*.079,1.697+u,f-.168],neon,.021);
     }
     fio([m-.091,1.697+u,f-.17],[m+.091,1.697+u,f-.17],neon,.022);
     placa([[m-.09,1.63+u,f+.171],[m-.099,1.727+u,f+.174],[m+.099,1.727+u,f+.174],[m+.09,1.63+u,f+.171]],neon);
     fio([m-.067,1.71+u,f+.185],[m+.019,1.712+u,f+.185],'#fcf9ef',.009);
   }
 }else{
   faixa(cr(1.493,.074,.078),cr(1.618,.089,.089),pele);
   faixa(cr(1.545,.076,.095,.032),cr(1.651,.115,.122,.012),pele);
   faixa(cr(1.651,.115,.122,.012),cr(1.763,.112,.125),pele);
   faixa(cr(1.712,.13,.145),cr(1.793,.132,.134,-.018),cabelo);
   faixa(cr(1.793,.132,.134,-.018),cr(1.839,.069,.085,-.049),cabelo,true);
   if(det){
     placa([[m-.112,1.726+u,f-.128],[m-.076,1.583+u,f-.122],[m+.077,1.586+u,f-.122],[m+.111,1.73+u,f-.128]],cabelo[1]);
     for(const l of [-1,1]){
       placa([[m+l*.127,1.744+u,f+.073],[m+l*.119,1.621+u,f-.047],[m+l*.087,1.586+u,f-.124],[m+l*.11,1.751+u,f-.131]],cabelo[0]);
       fio([m+l*.12,1.617+u,f+.029],[m+l*.122,1.659+u,f+.025],pele[3],.029);
       fio([m+l*.126,1.609+u,f+.033],[m+l*.127,1.624+u,f+.034],neon,.012);
       if(vz>0&&perto){
         fio([m+l*.027,1.665+u,f+.144],[m+l*.068,1.667+u,f+.144],cabelo[2],.01);
         fio([m+l*.029,1.686+u,f+.14],[m+l*.072,1.693+u,f+.14],cabelo[0],.009);
       }
     }
     if(vz>0&&perto)fio([m-.019,1.594+u,f+.136],[m+.018,1.595+u,f+.136],pele[2],.007);
     for(let j=-2;j<3;j++){
       const xx=m+j*.047,base=1.732+u-.009*abs(j);
       placa([[xx-.032,base,f+.105],[xx+.032,base+.02,f+.11],[xx-.032,base-.043+.009*sin(j*3),f+.16]],cabelo[j===-1?3:1]);
       placa([[xx-.037,base+.037,f-.176],[xx+.034,base+.061,f-.171],[xx+.024,base+.129-.018*abs(j),f-.181]],j%2?cabelo[0]:cabelo[3]);
     }
   }
 }
}

