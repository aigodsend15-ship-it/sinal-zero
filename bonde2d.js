// BONDE 07 • perfil métrico da cápsula. Só a faixa visível do casco é
// desenhada por último: o resto se vê por dentro, através da vidraça.
import {LINHA} from './percurso.js';
const mel='#ffb34c', creme='#fff4d6', aqua='#76ffef', breu='#0a1823';
const lados=[-1,1], curvas=[], centro=[];
const angulo=Math.PI/6;
function trecho(x,z,u,v,tipo,curva=0){
  curvas.push({x,z,u,v,tipo,curva});
  centro.push([x,z]);
}
for(const lado of [1,-1]){
  const canto=[];
  for(let i=0;i<=3;i++){
    const a=angulo*i;
    canto.push([lado*(-.94-.66*Math.cos(a)),lado*(3.73+.84*Math.sin(a))]);
  }
  trecho(-1.6*lado,1.22*lado,-1.6*lado,3.73*lado,'lado');
  for(let i=0;i<3;i++)trecho(...canto[i],...canto[i+1],'curva',i);
  trecho(-.94*lado,4.57*lado,.94*lado,4.57*lado,'frente');
  for(let i=3;i>0;i--){
    const [x,z]=canto[i], [u,v]=canto[i-1];
    trecho(-x,z,-u,v,'curva',i-1);
  }
  trecho(1.6*lado,3.73*lado,1.6*lado,1.22*lado,'lado');
  if(lado>0)trecho(1.6,1.22,1.6,-1.22,'panorama');
}
// A claraboia é um recorte de verdade no forro. Sem um plano opaco na
// linha de visão do passageiro, as torres continuam acima da janela.
const teto=centro.flatMap(([x,z])=>x>1.59&&Math.abs(z)===1.22
  ?(z>0?[[x,z],[.64,z]]:[[.64,z],[x,z]]):[[x,z]]);
let placas;
function sinalizacao(){
  function novo(w,h,pintar){
    const tela=document.createElement('canvas');
    tela.width=Math.ceil(w/2);tela.height=Math.ceil(h/2);
    const c=tela.getContext('2d');
    c.scale(.5,.5);
    function ret(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function texto(s,x,y,t,cor,max){
      c.textBaseline='middle';c.textAlign='center';c.fillStyle=cor;
      c.font='bold '+t+'px "DejaVu Sans", Arial, sans-serif';
      c.fillText(s,x,y,max);
    }
    function circulo(x,y,r,col){
      c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }
    pintar(c,ret,texto,circulo);return tela;
  }
  const linha=novo(768,106,(c,ret,txt,dot)=>{
    ret(0,0,768,106,'#09131a');
    ret(7,8,112,90,'#ffd779');txt('07',63,57,78,breu,98);
    txt('LUMEN',264,56,71,creme,245);txt('MERCADO',600,56,71,creme,305);
    ret(397,49,39,7,mel);dot(397,52,7,mel);dot(436,52,7,mel);
    for(let y=5;y<106;y+=5)ret(0,y,768,1,'#03050a38');
  });
  const mapa=novo(768,92,(c,ret,txt,dot)=>{
    ret(0,0,768,92,'#102732');ret(0,0,768,3,'#5a908e');
    txt('LUMEN',130,50,53,creme,204);txt('MERCADO',608,50,53,creme,266);
    ret(274,42,164,7,'#6db8af');for(const x of [274,438]){dot(x,46,13,aqua);dot(x,46,8,breu);}
  });
  const marca=novo(394,113,(c,ret,txt)=>{
    ret(0,0,394,113,'#102932');c.beginPath();c.moveTo(7,23);
    for(const [x,y] of [[52,92],[97,23],[74,23],[52,56],[30,23]])c.lineTo(x,y);
    c.closePath();c.fillStyle=aqua;c.fill();
    txt('VÉRTICE',241,62,60,creme,246);
  });
  // Marcas de chuva em uma película compartilhada, sem simular partículas.
  const gotas=novo(480,276,(c,ret,txt,dot)=>{
    let n=57;
    const rnd=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
    for(let i=0;i<272;i++){
      const x=rnd()*480,y=rnd()*276,raio=.29+rnd()**3*1.74;
      if(raio>1.45)ret(x,y-6-rnd()*21,.86,17,'#c5eee920');
      dot(x,y,raio,'#02213255');
      dot(x-.26*raio,y+.32*raio,raio*.64,'#c4feff72');
    }
    const g=c.createLinearGradient(0,0,0,276);
    g.addColorStop(0,'#0517244b');g.addColorStop(.25,'#37657304');
    g.addColorStop(.82,'#3a687d00');g.addColorStop(1,'#caf9ff36');ret(0,0,480,276,g);
  });
  return {linha,mapa,marca,gotas};
}
export function desenharBonde(r,p){
  placas??=sinalizacao();
  const Z=p.trem,X=p.x,P=p.z-Z,fora=X< -1.603;
  const longe=Math.hypot(X,P)>10||r.eco;
  // Descartar o veículo só se o volume inteiro estiver atrás da câmera.
  if(!p.interior&&-X*Math.sin(p.yaw)+P*Math.cos(p.yaw)< -5.1&&Math.abs(p.pitch)<.6)return;
  const f=r.face, l=r.linha, w=r.parede, s=r.solo;
  // Um teste conservador por volume recusa setores inteiros da cabine.
  const sy=Math.sin(p.yaw),cy=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch);
  const kh=r.W/(2*r.F),kv=.512*r.H/r.F;
  function aparece(x,z,raio){
    const dx=x-X,dz=z-P,fr=sy*dx-cy*dz,dy=1.54-r.Y;
    const fim=cp*fr+sp*dy+cp*raio+Math.abs(sp)*1.56;
    return fim>.05 && Math.abs(cy*dx+sy*dz)<fim*kh+raio+.09 &&
      Math.abs(sp*fr-cp*dy)<fim*kv+Math.abs(sp)*raio+cp*1.56+.09;
  }
  // Gradientes alinhados ao plano projetado, sem mapas de luz em memória.
  function faixa(x,z,y0,y1,a,b,meio){
    if(longe)return meio||a;
    const d=r.ponto(x,y0,Z+z),h=r.ponto(x,y1,Z+z);
    if(!d||!h||Math.abs(h[1]-d[1])<2)return meio||a;
    const g=r.ctx.createLinearGradient(d[0],d[1],h[0],h[1]);
    g.addColorStop(0,a);if(meio)g.addColorStop(.5,meio);g.addColorStop(1,b);return g;
  }
  function lateral(x,a,b,y0,y1,c){w(x,Z+a,x,Z+b,y0,y1,c)}
  function solo(a,b,x,z,y,c){s(a,b+Z,x,z+Z,y,c)}
  // Letreiros estreitos: em vez de duas máscaras por triângulo, projetar
  // faixas afins ao longo do eixo. Fallback exato quando cruza o plano próximo.
  function painel(x,a,u,b,y0,y1,im){
    const p0=r.ponto(x,y0,Z+a),p1=r.ponto(x,y1,Z+a);
    const q0=r.ponto(u,y0,Z+b),q1=r.ponto(u,y1,Z+b);
    if(!p0||!p1||!q0||!q1){
      if(p0||p1||q0||q1)r.painel(x,Z+a,u,Z+b,y0,y1,im);
      return;
    }
    const xy=[p0,p1,q0,q1];
    if(xy.every(t=>t[0]<0)||xy.every(t=>t[0]>r.W)||
       xy.every(t=>t[1]<0)||xy.every(t=>t[1]>r.H))return;
    const ctx=r.ctx;
    const erro=Math.abs(p1[2]-q1[2])/Math.min(p1[2],q1[2]);
    const n=Math.min(longe?2:3,1+Math.floor(erro*3));
    let A=p0,B=p1;
    ctx.save();
    for(let j=1;j<=n;j++){
      const t=j/n,X=x+(u-x)*t,D=Z+a+(b-a)*t;
      const C=j===n?q0:r.ponto(X,y0,D),E=j===n?q1:r.ponto(X,y1,D);
      const ax=(A[0]+B[0])*.5,ay=(A[1]+B[1])*.5,
            dx=(C[0]+E[0])*.5-ax,dy=(C[1]+E[1])*.5-ay,
            hx=(A[0]-B[0]+C[0]-E[0])*.5,hy=(A[1]-B[1]+C[1]-E[1])*.5;
      if(Math.abs(dx*hy-dy*hx)>.01){
        const sx=im.width*(j-1)/n,sw=im.width/n;
        ctx.setTransform(dx/sw,dy/sw,hx/im.height,hy/im.height,ax-hx*.5,ay-hy*.5);
        ctx.drawImage(im,sx,0,sw,im.height,0,0,sw+.25,im.height);
      }
      A=C;B=E;
    }
    ctx.restore();
  }
  const frente=[];
  function casco(t,ext){
    const {x,z,u,v,tipo,curva}=t;
    if(tipo==='panorama'){rota();return;}
    const lado=tipo==='lado', nariz=tipo==='frente', arco=tipo==='curva';
    const a=(x+u)*.5,b=(z+v)*.5;
    function banda(y,h,c){w(x,Z+z,u,Z+v,y,h,c)}
    // Uma faixa contínua escura por baixo dos remates impede fendas
    // translúcidas nos encontros das superfícies.
    if(ext){
      banda(.07,.85,'#273b4b');
      banda(.074,.134,'#71d9cc');banda(.134,.32,'#1a2a38');
      banda(.318,.51,'#0a1929');
      banda(.506,.568,arco&&curva===2?'#3f9d9b':aqua);
      banda(.568,.814,arco?['#a9b7ae','#829597','#546e7d'][curva]:
        faixa(a,b,.56,.82,'#768d92','#f9f0d2','#b4c7bf'));
      banda(2.287,2.935,'#263b46');
      banda(2.335,2.39,arco?'#48c4be':aqua);
      banda(2.416,2.759,'#0d1f2e');
      banda(2.765,2.94,arco?['#c4d4c0','#9fafac','#71878e'][curva]:
        faixa(a,b,2.75,2.95,'#d3eedb','#709099','#e3daca'));
      // Leve curvatura superior dos ombros da carroceria.
      f([[x,2.928,Z+z],[u,2.928,Z+v],[u*.93,3.055,Z+v*.96],[x*.93,3.055,Z+z*.96]],'#68848e');
      if(nariz){
        if(Math.abs(P)>5.8)painel(x,z,u,v,2.453,2.716,placas.linha);
        for(const o of lados){
          const cor=z>0?'#ff8057':'#c7ffff';
          w(o*.53,Z+z,o*.94,Z+z,.377,.438,cor);
          if(!longe)r.luz(o*.78,.413,Z+z,.81,cor,.61,.56);
        }
      }
      if(lado){
        const d=Math.sign(v-z);
        const central=b+Math.sign(b)*.534;
        if(!longe)painel(x,central-d*.413,x,central+d*.413,2.465,2.708,placas.marca);
        for(let i=0;i<6;i++)lateral(x,central+d*(i*.074-.215),central+d*(i*.074-.18),.182,.281,'#516369');
      }
      if(arco)banda(.377,.438,z>0?'#ff8353':'#d5ffff');
    }else{
      banda(.105,.85,arco?'#345263':faixa(a,b,.12,.83,'#142333','#96aaa2','#38596a'));
      banda(.78,.849,'#d3d4b6');
      banda(2.276,2.399,'#6c8a89');
      banda(2.286,2.317,'#fef1be');
    }
    // O vidro deixa a paisagem real passar por trás dos reflexos.
    banda(.846,2.293,arco?'#23718936':
      faixa(a,b,.85,2.3,ext?'#14466283':'#10526e51','#0319246b',ext?'#26637735':'#6ddac009'));
    if(!arco){
      banda(2.16,2.29,ext?'#15324051':'#05142031');
      if(!longe){
        const ux=u-x,vz=v-z;
        function reflexo(v0,v1,c){
          f([[x+ux*v0,.854,Z+z+vz*v0],[x+ux*v1,.854,Z+z+vz*v1],
             [x+ux*(v1+.22),2.272,Z+z+vz*(v1+.22)],[x+ux*(v0+.22),2.272,Z+z+vz*(v0+.22)]],c);
        }
        reflexo(.098,.157,ext?'#c7ffff16':'#c7ffff0b');reflexo(.173,.187,'#afffff16');
      }
    }
    if(arco&&curva!==1)return;
    // Os montantes conservam a espessura física de perto.
    const largura=arco?.065:.092;
    l([[x,.806,Z+z],[x,2.317,Z+z]],ext?'#0b1a24':'#192f39',largura);
    if(!longe)l([[x,.86,Z+z],[x,2.286,Z+z]],'#799799',.015);
  }
  function rota(){
    // Parapeito baixo, vidro integral e caminho de luz até a cobertura.
    lateral(1.60,-1.22,1.22,.12,.754,faixa(1.6,0,.12,.76,'#0b1927','#416878','#132939'));
    lateral(1.596,-1.22,1.22,.73,2.82,faixa(1.6,0,.74,2.81,'#2f748761','#22659226','#49cabb06'));
    if(!fora&&!longe&&X<.77&&Math.abs(P)<1.4&&sy>.8)
      painel(1.592,-1.211,1.592,1.211,.71,2.762,placas.gotas);
    lateral(1.6,-1.22,1.22,2.77,2.922,'#183041');
    lateral(1.591,-1.22,1.22,2.772,2.799,'#fff0bf');
    solo(.64,-1.22,1.603,1.22,2.916,'#29536255');
    lateral(.639,-1.223,1.223,2.378,2.924,'#1b3949');
    lateral(.636,-1.223,1.223,2.379,2.417,'#c9eece');
    for(const lado of lados){
      const v=lado*1.215;
      w(.64,Z+v,1.605,Z+v,2.38,2.92,'#1f4255');
      w(.68,Z+v,1.572,Z+v,2.385,2.419,'#45817e');
      lateral(1.589,v-.044,v+.044,.693,2.847,'#0b1d2c');
      lateral(1.587,v-.012,v+.012,.697,2.839,'#8babae');
    }
    lateral(1.575,-1.197,1.197,.671,.717,'#ffe4ac');
    lateral(1.574,-1.196,1.196,.722,.728,'#ffab57');
    lateral(1.571,-1.184,1.184,.405,.674,'#102732');
    if(!fora||Math.abs(P)<1.8)painel(1.57,-.541,1.57,.541,.435,.644,placas.mapa);
    const sinal=-.155+.231*Math.min(1,Math.abs(Z/LINHA));
    if(!fora||Math.abs(P)<1.8)lateral(1.565,sinal-.013,sinal+.013,.52,.554,mel);
    if(!fora&&!longe)r.luz(1.56,.537,Z+sinal,.184,'#ffae56',.84);
    lateral(1.57,-1.176,1.176,.403,.417,'#6be4d6');
  }
  function assento(h,b){
    if(!aparece(h*1.382,b*2.504,1.085))return;
    const y=Z+b*1.495,z=Z+b*3.516,x=h*1.25,u=h*1.525;
    const frente= (X-x)*h<0;
    const pe=frente?x:u;
    w(pe,y,pe,z,.125,.515,'#0e2630');
    w(pe,y,pe,z,.34,.357,'#ffaa4f');
    if(frente){
      w(u,y,u,z,.512,1.032,faixa(u,b*2.51,.5,1.03,'#203941','#72a592','#2f6e72'));
      w(u,y,u,z,.986,1.022,'#90c4ad');
      w(u,y,u,z,.845,.863,'#4f908b');
    }
    s(x,y,u,z,.539,'#539690');
    w(x,y,x,z,.454,.543,'#2b6568');
    w(x,y,x,z,.514,.542,'#81b5a8');
    if(!frente){
      w(u,y,u,z,.411,1.025,'#233d47');
      w(u,y,u,z,.983,1.034,'#63838a');
    }
    if(!longe){
      for(let n=1;n<=2;n++){
        const q=y+(z-y)*n/3;
        l([[x,.46,q],[x,.551,q],[u,.551,q],[u,1.033,q]],'#133a40',.019);
      }
      const bord=Math.abs(P-b*1.495)<Math.abs(P-b*3.516)?y:z;
      w(x,bord,u,bord,.145,.529,'#234750');
      l([[x,.531,bord],[u,.531,bord],[u,1.033,bord]],'#6d9f95',.028);
    }
    const dos=h*1.245;
    const aro=[[dos,.13,y],[dos,2.043,y],[dos,2.139,y+b*.119],[dos,2.139,z-b*.119],[dos,2.043,z],[dos,.13,z]];
    l(aro,'#70411e',.043); l(aro,'#ffcc7b',.027);
    if(!longe){
      for(const q of [y+b*.561,z-b*.561]){
        l([[dos,2.139,q],[dos,2.046,q]],'#112b38',.035);
        l([[dos,2.047,q],[dos,1.924,q-.085],[dos,1.924,q+.085],[dos,2.047,q]],'#f9c17a',.019);
      }
    }
  }
  function entrada(){
    const prop=p.porta, x=-1.675;
    // Quadro e parte fixa vistos de dentro: nada atravessa o vão útil.
    if(fora){
      lateral(-1.7,-1.323,1.323,2.31,2.954,'#20313d');
      lateral(-1.7,-1.323,1.323,2.765,2.863,'#aa8851');
      lateral(-1.7,-1.323,1.323,2.866,2.927,'#ffd57e');
      painel(-1.704,-1.27,-1.704,1.27,2.376,2.734,placas.linha);
    }
    // Embocadura quente sob o vão de acesso.
    for(const d of lados){
      const a=d*1.215,b=d*1.346;
      lateral(-1.613,a,b,.12,2.343,faixa(-1.616,a,.12,2.34,'#8b401e','#ffd882','#fe912f'));
      w(-1.695,Z+a,-1.414,Z+a,.12,2.325,'#e38b35');
      lateral(-1.677,a,b,.145,2.314,'#f8a341');
      lateral(-1.685,a,d*1.251,.185,2.314,'#fff9c6');
      w(-1.606,Z+a,-1.528,Z+a,.16,2.254,'#ffdf8e');
      const z0=d*prop*1.237,z1=z0+d*1.202;
      lateral(x,z0,z1,.14,.716,faixa(x,z1,.142,.716,'#8b491e','#ffc966','#dd7325'));
      lateral(x,z0,z1,2.094,2.301,'#d7772e');
      lateral(x,z0,z1,.708,2.097,'#2054655c');
      lateral(x,z0,z1,.927,.951,'#c2fbf2a3');
      lateral(x,z0,z1,.219,.475,'#102530');
      lateral(x,z0,z1,.484,.524,'#ffd47a');
      lateral(x,z0,z1,.647,.74,'#162a32');
      lateral(x,z0,z1,2.049,2.123,'#192e36');
      for(const v of [z0,z1-d*.088]){
        lateral(x,v,v+d*.088,.15,2.296,'#df762f');
        lateral(x,v+d*.016,v+d*.054,.179,2.289,'#ffe9b4');
      }
      if(!longe&&prop>.4&&Math.abs(X+1.675)>.3){
        r.luz(x,.252,Z+a,.9,'#ff8626',.49,1.28);
        r.luz(x,2.25,Z+a,.96,'#ff8c39',.41,1.1);
      }
    }
    if(fora){
      lateral(-1.71,-1.248,1.248,2.283,2.368,'#ffab38');
      lateral(-1.713,-1.228,1.228,2.298,2.345,'#fff9d9');
      r.luz(-1.754,2.252,Z,3.96,'#ff9637',.39,.33);
      if(!longe)r.luz(-1.902,.09,Z,3.91,'#ff9037',.42,.25);
    }else{
      // O letreiro é interno às guias: é o último a cobrir as folhas móveis.
      lateral(-1.472,-1.223,1.223,2.156,2.405,'#102532');
      lateral(-1.471,-1.194,1.194,2.142,2.163,'#ffbc6d');
      painel(-1.46,.705,-1.46,-.705,2.165,2.39,placas.linha);
    }
  }
  // Piso e forro contínuos: ordenação por setor, sem ordenar polígonos.
  f(centro.map(([x,z])=>[x,.12,Z+z]),'#202e3d');
  f(teto.map(([x,z])=>[x,2.39,Z+z]),'#777b76');
  solo(-.639,-4.54,.639,4.54,2.387,'#233844');
  solo(-.606,-3.783,.606,3.783,.126,'#3e5861');
  for(const h of lados){
    for(const [a,b] of h>0?[[-4.54,-1.22],[1.22,4.54]]:[[-4.54,4.54]]){
      solo(h*.69,a,h*.806,b,2.378,'#ffde9d');
      solo(h*.713,a,h*.775,b,2.375,'#fffadc');
    }
    solo(h*.561,-4.54,h*.603,4.54,2.381,'#80c8b3');
    solo(h*.617,-3.79,h*.656,3.79,.129,'#8ba49e');
    solo(h*.665,-3.79,h*.677,3.79,.13,'#a2ecdc');
  }
  if(!longe)for(let i=-4;i<=4;i++){
    solo(-.606,i*.835,.606,i*.835+.015,.13,'#233642');
    solo(-.64,i*.835,.64,i*.835+.025,2.375,'#476062');
  }
  solo(-1.742,-1.22,-1.457,1.22,.134,'#46566a');
  solo(-1.72,-1.22,-1.619,1.22,.135,'#ffb33f');
  solo(-1.61,-1.22,-1.585,1.22,.136,'#ffefa9');
  if(!longe){
    for(let j=-7;j<=7;j++)solo(-1.72,j*.158,-1.62,j*.158+.056,.138,'#62482e');
    if(p.porta>.45)for(const q of [-.66,0,.66]){
      const a=Z+q,dx=p.interior?-.14:.14;
      l([[-1.298,.138,a-.151],[-1.298+dx,.138,a],[-1.298,.138,a+.151]],creme,.029);
    }
  }
  for(const t of curvas){
    if(t.tipo!=='panorama'&&!aparece((t.x+t.u)*.5,(t.z+t.v)*.5,t.tipo==='curva'?.33:1.31))continue;
    if((t.z-t.v)*(X-t.x)+(t.u-t.x)*(P-t.z)>0)frente.push(t);
    else casco(t,false);
  }
  const portal=aparece(-1.59,0,2.49);
  if(!fora&&portal)entrada();
  for(const h of X>0?[-1,1]:[1,-1])for(const b of P>0?[-1,1]:[1,-1])assento(h,b);
  for(const t of frente)casco(t,true);
  if(fora&&portal)entrada();
}
