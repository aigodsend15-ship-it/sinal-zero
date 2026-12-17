import {pessoasDaEstacao} from './passageiros-lumen.js?v=80ea9de2e00274';
// Trajeto convencional em metros; as câmeras seguem o mesmo trem e a mesma via.
// A velocidade integra a dois segmentos de 45 m e um de 360 m.
const {sin,cos,atan,atan2,tan,abs,max,min,PI,hypot}=Math;
const tau=2*PI, menta='#96fbea', ouro='#ffb66e', lua='#ffead0';
function semente(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function tela(w,h){
  const el=document.createElement('canvas');
  el.width=w; el.height=h;
  return el.getContext('2d');
}
export function percurso(t){
  const d=min(4,t,24-t);
  return {metros:t<4?2.8125*t*t:t>20?450-2.8125*d*d:22.5*(t-2), velocidade:5.625*d};
}
function faixa(ctx,y,altura,cores){
  const g=ctx.createLinearGradient(0,y,0,y+altura);
  for(const [k,cor] of cores)g.addColorStop(k,cor);
  return g;
}
function aura(c,x,y,r,cor){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  for(const [k,a] of [[0,'ff'],[.15,'7d'],[.34,'38'],[.69,'10'],[1,'00']])g.addColorStop(k,cor+a);
  c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
}
// Faixa cilíndrica da baía. Iluminação de milhares de janelas calculada uma vez.
function horizonte(leve){
  const w=4096,h=1152,k=leve?.5:1,c=tela(w*k,h*k),r=semente(114729);
  c.scale(k,k);
  c.fillStyle=faixa(c,0,h,[
    [0,'#091331'],[.19,'#162559'],[.34,'#6f518b'],[.423,'#e87c89'],
    [.49,'#ffc37d'],[.53,'#8f597f'],[.58,'#483869'],[.66,'#172450'],[1,'#061526']
  ]);
  c.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){
    c.fillStyle='rgba(245,235,255,'+(.08+r()*.75)+')';
    c.fillRect(r()*w,r()*503,1+r(),1+r());
  }
  for(let j=-1;j<2;j++){
    const x=2024+j*2048,y=429,radius=64,m=semente(561);
    aura(c,x,y,280,'#ff9959');
    c.save(); c.beginPath(); c.arc(x,y,radius,0,tau); c.clip();
    c.fillStyle=faixa(c,y-radius,radius*2,[[0,'#fffae1'],[.41,'#ffedc8'],[.82,'#ffa289'],[1,'#bc607d']]);
    c.fillRect(x-radius,y-radius,radius*2,radius*2);
    for(let i=0;i<240;i++){
      c.fillStyle=i%2?'#fee9ba15':'#c5716317'; c.beginPath();
      c.arc(x-65+m()*130,y-65+m()*130,m()*10,0,tau); c.fill();
    }
    c.restore();
    c.strokeStyle='#ffe6b1bc'; c.lineWidth=1.1;
    c.beginPath(); c.ellipse(x,y,136,18,-.26,-.16,PI); c.stroke();
    c.strokeStyle='#fff1de73'; c.lineWidth=.7;
    c.beginPath(); c.ellipse(x,y,149,22,-.26,-.65,PI+.66); c.stroke();
    c.fillStyle='#fff2c4'; c.beginPath(); c.arc(x+110,y-17,3,0,tau); c.fill();
  }
  for(let i=0;i<250;i++){
    const x=r()*w,y=325+r()*205,l=40+r()*274,col=y>463?'#ffcf8a':'#f79ab8';
    const g=c.createLinearGradient(x,y,x+l,y);
    g.addColorStop(0,col+'00');g.addColorStop(.56,col+'5a');g.addColorStop(1,col+'00');
    const a=1+r()*3;c.fillStyle=g;c.fillRect(x,y,l,a);
    if(x+l>w){c.save();c.translate(-w,0);c.fillRect(x,y,l,a);c.restore()}
  }
  const pal=[menta,'#78ccff','#dbbdff','#ffc58c','#ff98a8'];
  for(let j=0;j<3;j++){
    for(let x=-2;x<w;){
      const l=5+r()*(18+j*7),y=555+j*14-r()*(72+j*3)*(1+.35*sin(x/65)),cor=pal[~~(r()*5)];
      c.fillStyle=faixa(c,y,620-y,[[0,['#bc6982','#724e7c','#36345d'][j]],[1,'#171d47']]);
      c.fillRect(x,y,l,620-y);
      if(r()<.4){c.fillRect(x+2,y-11,l*.51,12);c.fillRect(x+3,y-18,1,18); c.fillStyle=ouro;c.fillRect(x+3,y-19,1.6,1.6);}
      c.fillStyle='#11143155';c.fillRect(x,y,l*.28,620-y);
      c.fillStyle=cor;
      c.globalAlpha=.3+j*.21;
      for(let v=y+3;v<619;v+=3.4)for(let u=x+2;u<x+l-2;u+=3.3)if(r()<.28)c.fillRect(u,v,1.9,1.2);
      if(r()<.4)c.fillRect(x,y,l,1.4);
      c.globalAlpha=1;x+=l+r()*4;
    }
  }
  c.fillStyle='#1c2250';c.fillRect(0,618,w,11);
  for(let i=0;i<2200;i++){
    const x=r()*w,y=625+r()*160,m=1+(y-625)/60;
    c.fillStyle=pal[~~(r()*5)]+'5d';
    c.fillRect(x,y,r()*m*4,.6);
  }
  for(let i=0;i<150;i++){
    const x=r()*w,col=pal[~~(r()*5)];
    aura(c,x,621,14,col);
    for(let j=0;j<30;j++){
      const m=j*.26;
      c.fillStyle=col+'5c';
      c.fillRect(x-m*r()*2,626+j*(1+r()*1.7),2+r()*m*2,.3+r());
    }
  }
  // Reflexo da lua e fachadas distantes são imóveis na textura cilíndrica.
  for(const x of [-24,2024,4072]){
    const ondas=semente(731);
    aura(c,x,637,96,'#ff9473');
    for(let i=0;i<790*k;i++){
      const d=ondas(),u=x+(ondas()+ondas()+ondas()-1.5)*(16+98*d);
      c.fillStyle=d<.42?'#ffdf8cb2':d<.77?'#f197837f':'#fab19541';
      c.fillRect(u,627+108*d*d,2+ondas()*d*10,1+ondas())
    }
  }
  for(const x of [248,894,1616,2340,2968,3678]){
    const y=481+27*cos(x*.23);
    aura(c,x,y,81,'#ffa586');
    c.fillStyle=faixa(c,y,622-y,[[0,'#b86881'],[1,'#1c2243']]);
    c.fillRect(x-19,y,38,621-y);
    c.fillStyle='#221b45ad';c.fillRect(x-18,y,10,621-y);
    c.fillStyle='#ffd7ac';c.fillRect(x-18,y,37,2);
    for(let i=1;i<16;i++){
      c.fillStyle=i%4?'#96ecde80':'#ffce927a';
      c.fillRect(x-7,y+i*6,23,1.4)
    }
    c.fillStyle='#412241';c.fillRect(x-2,y-39,2,39);aura(c,x,y-39,13,'#fe808c');
    for(let i of [0,1]){
      c.beginPath();c.ellipse(x,y-10+i*8,31-i*8,5,0,0,tau);c.fillStyle='#49345b';c.fill();
      c.strokeStyle=i?ouro:menta;c.lineWidth=1.4;c.stroke()
    }
  }
  return c.canvas;
}
function predios(){
  const r=semente(991),lista=[],pal=[menta,'#82c3ff','#ff9691','#ffb96d','#d8a5ff'];
  for(const s of [-1,1])for(let j=0;j<3;j++)for(let z=-160;z<651;z+=j===2?28:22){
    const zz=z+r()*5;
    if(zz>148&&zz<300 && (j<2||r()>.32))continue;
    const x=trilho(zz)-2.7+s*([23,48,78][j]+r()*8);
    const y=[-7,-2,2][j]+(r()-.6)*[14,29,39][j],w=10+r()*(7+j*3),l=12+r()*6;
    const cor=pal[~~(r()*5)];
    const janelas=[];
    for(let row=0;row<16;row++){
      let mask=0;
      for(let i=0;i<9;i++)if(r()>.59)mask|=1<<i;
      janelas.push(mask);
    }
    lista.push({x,y,z:zz,w,l,cor,janelas,j,tipo:~~(r()*4)});
  }
  return lista;
}
function trilho(z){return 11*sin(.020*z+.3)+6*cos(.027*z+.9);}
function angulo(z){return atan((trilho(z+4)-trilho(z-4))/8);}
export function paisagem(canvas){
  const b=canvas.getContext('2d',{alpha:false});
  const leve=Math.min(innerWidth,innerHeight)<610||navigator.deviceMemory<=4;
  const fundo=horizonte(leve),torres=predios(),bolhas=new Map();
  let X,Y,Z,co,si,f,cx,cy,w,h,yaw,dir,via,cauda,t;
  const near=.44;
  function brilho(x,y,r,cor,op=1,altura=1){
    if(x+r<0||x-r>w||y+r*altura<0||y-r*altura>h||r<1)return;
    let img=bolhas.get(cor);
    if(!img){const c=tela(96,96);aura(c,48,48,48,cor);img=c.canvas;bolhas.set(cor,img);}
    const a=b.globalAlpha;b.globalAlpha=a*op;
    b.drawImage(img,x-r,y-r*altura,r*2,r*altura*2);b.globalAlpha=a;
  }
  function proj(x,y,z){
    const u=(x-X)*co-(z-Z)*si,d=(x-X)*si+(z-Z)*co;
    return [u,y-Y,d];
  }
  function ponto(x,y,z){
    const [u,v,d]=proj(x,y,z);
    return d<near?null:[cx+u*f/d,cy-v*f/d,f/d];
  }
  function visivel(x,z,r){
    const u=(x-X)*co-(z-Z)*si,d=(x-X)*si+(z-Z)*co;
    return d+r>near&&abs(u)<cx/f*(d+r)+r;
  }
  function luz(q,r,cor,op=1,altura=1){
    const pt=ponto(...q);
    if(pt)brilho(pt[0],pt[1],min(w,pt[2]*r),cor,op,altura);
  }
  function desenho(pts,cor){
    // Recorte no plano próximo antes da projeção: linhas não atravessam a tela ao passar pela câmera.
    let p=pts[pts.length-1],a=proj(...p),primeiro=true,mask=15,conta=0;
    function vert(u,v,d){
      const x=cx+f*u/d,y=cy-f*v/d;
      mask&=(x<0?1:0)|(x>w?2:0)|(y<0?4:0)|(y>h?8:0);
      if(primeiro){b.beginPath();b.moveTo(x,y);primeiro=false;}else b.lineTo(x,y);
      conta++;
    }
    for(const q of pts){
      const c=proj(...q);
      if((a[2]<near)!==(c[2]<near)){
        const m=(near-a[2])/(c[2]-a[2]);
        vert(a[0]+(c[0]-a[0])*m,a[1]+(c[1]-a[1])*m,near);
      }
      if(c[2]>=near)vert(...c);
      a=c;
    }
    if(mask||conta<2)return;
    b.fillStyle=cor;b.closePath();b.fill();
  }
  function linha(a,q,cor,e=.05){
    let [x,y,u]=proj(...a),[r,s,v]=proj(...q);
    if(u<near&&v<near)return;
    const d=(u+v)*.5;
    if(u<near||v<near){
      const k=(near-u)/(v-u),i=x+(r-x)*k,j=y+(s-y)*k;
      if(u<near){x=i;y=j;u=near}else{r=i;s=j;v=near}
    }
    x=cx+x*f/u;y=cy-y*f/u;r=cx+r*f/v;s=cy-s*f/v;
    if(max(x,r)<0||min(x,r)>w||max(y,s)<0||min(y,s)>h)return;
    b.beginPath();b.moveTo(x,y);b.lineTo(r,s);
    b.strokeStyle=cor;b.lineWidth=max(.7,min(32,f*e/max(near,d)));b.stroke();
  }
  function texto(p,nome,tam,cor){
    const pt=ponto(...p);
    if(!pt||pt[2]*tam<5||pt[2]*tam>h*.28)return;
    b.font='800 '+pt[2]*tam+'px system-ui';b.textAlign='center';b.textBaseline='middle';
    b.fillStyle=cor;b.fillText(nome,pt[0],pt[1]);
  }
  function caixa(x,y,z,l,a,p,cima,frente,lado){
    const x0=x-l/2,x1=x+l/2,z0=z-p/2,z1=z+p/2;
    const u=X<x?x0:x1,v=Z<z?z0:z1;
    if(X<x0||X>x1)desenho([[u,y,z0],[u,y+a,z0],[u,y+a,z1],[u,y,z1]],lado);
    if(Z<z0||Z>z1)desenho([[x0,y,v],[x0,y+a,v],[x1,y+a,v],[x1,y,v]],frente);
    if(Y>y+a)desenho([[x0,y+a,z0],[x1,y+a,z0],[x1,y+a,z1],[x0,y+a,z1]],cima);
  }
  function ceu(){
    const k=f/652;
    const largura=4096*k,altura=1152*k;
    const base=cy-584*k;
    const lon=(X*co-(Z-225)*si)/3200;
    const u=cx-largura*(.5+(yaw+lon)/tau);
    b.fillStyle='#091331';b.fillRect(0,0,w,h);
    if(base+altura<h){b.fillStyle='#061526';b.fillRect(0,base+altura-1,w,h);}
    for(let x=(u%largura+largura)%largura-largura;x<w;x+=largura) b.drawImage(fundo,x,base,largura+.8,altura);
  }
  function cidade(){
    const lista=[];
    for(const p of torres){
      if(!visivel(p.x,p.z,17))continue;
      p.d=hypot(p.x-X,p.z-Z);
      if(p.d<174)lista.push(p);
    }
    lista.sort((a,b)=>b.d-a.d);
    for(const {x,y,z,w:l,l:a,j,d,cor,janelas,tipo} of lista){
      const lado=x<X?1:-1,frente=z<Z?1:-1;
      const u=x+lado*l*.5,v=z+frente*a*.5;
      const e=y-53;
      b.globalAlpha=min(1,(174-d)/28);
      const top=['#3e465f','#424367','#624a76'][j];
      caixa(x,e,z,l,53,a,top,['#152440','#262c50','#493c65'][j],['#09172c','#181f43','#343156'][j]);
      function fachada(x0,z0,dx,dz){
        linha([x0,y-.35,z0],[x0+dx,y-.35,z0+dz],cor,.12);
        if(d>112)return;
        for(let n=0;n<3;n++){
          const k=.09+n*.39;
          linha([x0+dx*k,y-.44,z0+dz*k],[x0+dx*k,e,z0+dz*k],'#0409245c',.22);
        }
        if(d>66){
          // Fachadas distantes: agrupar vãos na mesma cor em um único traço.
          for(let k=0;k<2;k++){
            b.beginPath();let n=0,soma=0;
            for(let row=0;row<(leve?8:12);row++){
              if((row%4?1:0)!==k||(k&&!(janelas[row]&1)))continue;
              const yy=y-1.6-row*2.4;
              const a=ponto(x0+dx*.07,yy,z0+dz*.07),e=ponto(x0+dx*.93,yy,z0+dz*.93);
              if(!a||!e||max(a[0],e[0])<0||min(a[0],e[0])>w||min(a[1],e[1])>h)continue;
              b.moveTo(a[0],a[1]);b.lineTo(e[0],e[1]);soma+=a[2]+e[2];n++
            }
            if(n){b.lineWidth=max(.7,.11*soma/n);b.strokeStyle=k?cor+'aa':'#ffe3ba';b.stroke()}
          }
          return
        }
        const span=2;
        for(let row=0;row<(leve?8:12);row++){
          const m=janelas[row],yy=y-1.6-row*2.4;
          const col=row%4?cor+'aa':'#ffe3ba';
          if(row%3===1&&tipo===1){
            if(m%2||row%4===0)linha([x0+dx*.07,yy,z0+dz*.07],[x0+dx*.93,yy,z0+dz*.93],col,.22);
          }else{
            for(let i=0;i<8;i+=span){
              if(!(m&(1<<i))&&row%5)continue;
              const s=(i+.4)/8,t=(i+span*.61)/8;
              linha([x0+dx*s,yy,z0+dz*s],[x0+dx*t,yy,z0+dz*t],col,.45);
            }
          }
        }
      }
      if(abs(z-Z)>a*.5)fachada(x-l/2,v,l,0);
      if(abs(x-X)>l*.5)fachada(u,z-a*.5,0,a);
      if(tipo===2)linha([u,y-.4,v],[u,y-18,v],cor,.28);
      if(d>98)continue;
      if(Y>y){
        linha([x-l*.48,y,z-a*.48],[x+l*.48,y,z-a*.48],cor,.07);
        linha([x-l*.48,y,z-a*.48],[x-l*.48,y,z+a*.48],cor,.07);
        luz([u,y,v],4,cor,.55);
        desenho([[x-4,y+.01,z-2],[x+6,y+.01,z-2],[x+6,y+.01,z+5],[x-4,y+.01,z+4]],'#02091d8a');
        for(let k=-1;k<=1;k++){
          const xx=x+k*2.75;
          caixa(xx,y,z+2,2.4,1.2,3,'#5e627a','#101932','#202745');
          linha([xx-.8,y+1.22,z+2],[xx+.8,y+1.22,z+2],cor,.065);
        }
      }
      if(tipo===0||tipo===2){
        const altura=tipo?5:8;
        lineaAntena([x,y,z-2.5],[x,y+altura,z-2.5],cor);
      }
      if(tipo===3&&j>0){
        linha([u,y-4,v],[u,y-17,v],cor,1.7);
        luz([u,y-9,v],6,cor,.45,2.1);
      }
    }
    b.globalAlpha=1;
  }
  function lineaAntena(a,p,cor){
    linha(a,p,'#141735',.15);
    linha([p[0]-1,p[1]-1.1,p[2]],[p[0]+1,p[1]-1.1,p[2]],'#4e527e',.12);
    luz(p,1.8,cor,.95);
  }
  function trilhos(){
    const lotes=[];
    const base=Math.floor(Z/6)*6;
    for(let z=base-150;z<base+150;z+=6){
      const x=trilho(z)-2.7;
      if(visivel(x,z,11))lotes.push({z,x,d:hypot(x-X,z-Z)});
    }
    lotes.sort((a,b)=>b.d-a.d);
    for(const {z,x,d} of lotes){
      const u=trilho(z),v=trilho(z+6);
      const p=(dx,y)=>[u+dx,y,z],q=(dx,y)=>[v+dx,y,z+6];
      const faixa=(a,e,Y,c)=>desenho([p(a,Y),q(a,Y),q(e,Y),p(e,Y)],c);
      if(z%24===0){
        caixa(x,-48,z,2.2,46.6,2.6,'#373e60','#222345','#142041');
        desenho([p(-7,-1.6),p(-4,-5),p(-1.4,-5),p(1.6,-1.6)],'#242543');
        linha(p(-1.65,-6),p(-1.65,-17),ouro,.11);
      }
      for(const s of [-7.57,2.17]){
        desenho([p(s,-1.6),q(s,-1.6),q(s,-.5),p(s,-.5)],'#101a39');
        linha(p(s,-.85),q(s,-.85),menta,.09);
      }
      faixa(-7.57,2.17,-.5,'#263251');
      for(const k of [0,-5.4]){
        faixa(k-1.92,k+1.92,-.46,'#0a142b');
        if(d<70){
          for(let i=0;i<3;i++){
            const z0=z+i*2,z1=z0+.23,u=trilho(z0)+k,v=trilho(z1)+k;
            desenho([[u-1.4,-.4,z0],[v-1.4,-.4,z1],[v+1.4,-.4,z1],[u+1.4,-.4,z0]],'#364369');
          }
        }
        for(const s of [-1,1]){
          if(d<(leve?13:27)){
            faixa(k+s*.79,k+s*1.13,-.29,'#040e28');
            linha(p(k+s*1.14,-.29),q(k+s*1.14,-.29),'#b976797e',.048)
          }
          faixa(k+s*.87,k+s*1.05,-.24,'#8995ba');
          if(d<(leve?15:29))faixa(k+s*.91,k+s*.985,-.23,z%12?'#f8e0d4':'#dedce8');
          faixa(k+s*1.7,k+s*1.78,-.36,k?ouro:menta);
          if(z%12===0&&d<95){
            luz(p(k+s*1.74,-.36),1.6,k?ouro:menta,.42);
          }
        }
      }
    }
  }
  function trem(z,sign,linhaX,principal){
    const fita=principal?menta:ouro;
    const carros=[];
    for(let i=0;i<3;i++){
      const meio=z+sign*(5+i*10.45),x=trilho(meio)+linhaX;
      if(visivel(x,meio,6.4))carros.push({x,meio,i,d:hypot(x-X,meio-Z)});
    }
    carros.sort((a,b)=>b.d-a.d);
    for(const {x,meio,i,d} of carros){
      const a=angulo(meio),c=cos(a)*sign,s=sin(a)*sign;
      const p=(u,y,v)=>[x+u*c+v*s,y,meio+v*c-u*s];
      const lateral=(X-x)*c-(Z-meio)*s>0?1:-1;
      const lado=(X-x)*s+(Z-meio)*c>0?1:-1;
      const cabine=i===0&&lado<0||i===2&&lado>0;
      const teto=principal?'#dbd2da':'#f4bd88';
      const casco=principal?'#b4c0d2':'#dd9463';
      const sombra=principal?'#687596':'#96515c';
      function secao(A,B,C,D,cor){
        desenho([p(...A),p(...B),p(...C),p(...D)],cor);
      }
      function faixa(u,y,v,dx,dy,dz,cor){
        secao([u,y,v],[u+dx,y+dy,v],[u+dx,y+dy,v+dz],[u,y,v+dz],cor);
      }
      // Sombra de contato e faixa de levitação.
      faixa(-1.76,-.16,-5.2,3.52,0,10.55,'#020918ef');
      linha(p(lateral*1.31,.04,-4.8),p(lateral*1.31,.04,4.8),fita,.16);
      faixa(lateral*1.1,.04,-4.91,lateral*.53,.52,9.82,'#111830');
      faixa(lateral*1.63,.48,-4.91,0,1.94,9.82,casco);
      faixa(lateral*1.63,.58,-4.91,0,.22,9.82,'#303a5a');
      faixa(lateral*1.63,.66,-4.91,0,.085,9.82,fita);
      faixa(lateral*1.63,1.06,-4.91,0,1.16,9.82,'#14243e');
      faixa(lateral*1.63,2.37,-4.91,-lateral*.28,.39,9.82,sombra);
      if(d<93){
        for(let r=0;r<6;r++){
          const v=-4.58+r*1.57;
          const borda=lateral*1.64;
          faixa(borda,1.24,v,0,.81,1.34,r%3?'#c97c64':'#8b6374');
          faixa(borda,1.64,v,0,.36,1.34,r%3?'#ffda95':'#efad78');
          if(r!==3){
            const u=v+(r%2?.39:.73);
            const y=1.61+.073*cos(i+r*3.8);
            desenho([[u,1.24],[u,1.42],[u+.128,1.51],[u+.09,y],[u+.15,y+.09],[u+.245,y+.09],[u+.31,y],[u+.278,1.51],[u+.4,1.41],[u+.4,1.24]].map(([z,h])=>p(borda,h,z)),'#46334d');
          }
          if(d<53){
            // Reflexo oblíquo da faixa dourada: varia com a posição na curva.
            const u=v+.55+.34*sin(meio*.18+r*.69);
            secao([borda,1.24,u-.11],[borda,2.04,u+.27],[borda,2.04,u+.48],[borda,1.24,u+.06],'#f6edf038');
            linha(p(borda,1.91,v+.05),p(borda,1.91,v+1.27),lua,.03);
            if(!leve||i===0)linha(p(borda,.99,v),p(borda,.99,v+.48),'#637184',.056);
          }
          if(r!==1&&r!==4)continue;
          for(const k of [-.1,.66,1.43])linha(p(borda,.33,v+k),p(borda,2.31,v+k),'#1f2947',.033);
        }
      }
      faixa(-1.37,2.75,-4.91,2.74,0,9.82,teto);
      faixa(-1.29,2.77,-4.82,.19,0,9.64,'#fff1d7');
      faixa(1.09,2.77,-4.82,.16,0,9.64,'#7f88a3');
      if(d<90){
        for(let n=0;n<2;n++){
          const v=n*4.2-3.73;
          faixa(-.9,2.77,v,1.85,0,3.18,sombra);
          faixa(-.8,2.79,v+.09,1.62,0,2.95,'#364463');
          faixa(-.72,2.8,v+.2,.94,0,2.21,'#6c809b');
          for(let j=0;j<5;j++)faixa(-.68,2.8,v+2.41+j*.116,1.35,0,.048,'#8496ab');
          faixa(.44,2.82,v+.22,.1,0,2.06,fita);
        }
      }
      if(d<(leve?22:45)&&Y>2.7){
        // Ventiladores, trilhos laterais e vidro fumê no teto.
        for(let j of [-1,1]){
          faixa(j*1.23,2.79,-4.56,.055,0,8.79,casco);
          for(let k=0;k<3;k++)faixa(j*1.25-.07,2.8,-3.41+k*3.21,.2,0,.57,sombra)
        }
        for(let k=0;k<2;k++){
          const v=-3.5+k*4.2;
          for(let j=1;j<7;j++)faixa(-.7,2.82,v+j*.32,.91,0,.033,'#303454');
          for(let j=0;j<3;j++)faixa(.3+j*.18,2.82,v,.073,0,2.19,'#647493');
          faixa(-.7,2.83,v,.9,0,.061,menta)
        }
      }
      function face(lista,cor){
        desenho(lista.map(([u,y])=>p(u,y,lado*4.925)),cor);
      }
      face([[-1.63,.52],[-1.18,.11],[1.18,.11],[1.63,.52],[1.63,2.37],[1.35,2.75],[-1.35,2.75],[-1.63,2.37]],cabine?casco:'#1a253f');
      if(!cabine)continue;
      face([[-1.59,.9],[1.59,.9],[1.59,2.2],[1.22,2.57],[-1.22,2.57],[-1.59,2.2]],'#0a142a');
      face([[-1.37,1.29],[1.37,1.29],[1.37,2.16],[1.11,2.4],[-1.11,2.4],[-1.37,2.16]],'#234466');
      face([[-1.37,1.29],[-.7,1.29],[.63,2.4],[-1.11,2.4],[-1.37,2.16]],'#627896');
      face([[-.53,1.29],[-.36,1.29],[.96,2.4],[.83,2.4]],'#506387');
      const perto=d<57;
      // Reflexos da cidade deslizam atrás do letreiro, sem cobrir a via.
      if(perto){
        const g=sin(meio*.037);
        face([[-1.37,1.33],[1.37,1.33],[1.37,2.11],[1.11,2.4],[-1.11,2.4],[-1.37,2.12]],'#ffc89e31');
        face([[-1.37,1.29],[-.84,1.29],[.14+g*.47,2.4],[-.29+g*.47,2.4]],'#ffebdca1');
        for(let k=-4;k<=4;k++){
          const a=k*.293,y=1.66+.16*sin(k*4.52+g);
          face([[a-.14,1.29],[a+.14,1.29],[a+.14,y],[a-.14,y]],'#162242bf');
          if(abs(k)>1)face([[a-.09,y-.07],[a+.06,y-.07],[a+.06,y-.035],[a-.09,y-.035]],'#ffddbd94');
        }
        face([[-1.32,1.17],[1.32,1.17],[1.02,1.06],[-1.02,1.06]],'#304061');
        face([[-.64,1.42],[.64,1.42],[.64,2.32],[-.64,2.32]],'#57637b');
      }
      face([[-.53,1.49],[.53,1.49],[.53,2.3],[-.53,2.3]],'#091932');
      texto(p(0,1.91,lado*4.94),'07',.58,fita);
      face([[-1.37,.38],[1.37,.38],[1.05,.13],[-1.05,.13]],'#0b1630');
      if(perto){
        // Juntas, friso e lentes traseiras encaixadas na carenagem.
        const fio=(x,y,u,v,col,d)=>linha(p(x,y,lado*4.96),p(u,v,lado*4.96),col,d);
        for(const j of [-1,1]){
          face([[j*1.63,.53],[j*1.37,.74],[j*.75,.55],[j*.46,.35],[j*1.39,.37]],sombra);
          face([[j*1.6,2.22],[j*1.31,2.52],[j*1.1,2.62],[j*1.22,2.43]],'#fcddbc');
          fio(j*1.52,.91,j*.62,.69,'#361e44',.264);
          fio(j*1.48,.66,j*1.23,.47,'#303354',.11);
          fio(j*1.36,.44,j*.49,.44,'#f1eeed',.045);
          fio(j*1.47,1.13,j*1.47,2.05,'#71839e',.025);
          for(let k=0;k<3;k++)fio(j*(.25+k*.1),.34,j*(.25+k*.1),.18,'#5c6f87',.049)
        }
        fio(-1.07,2.64,1.07,2.64,fita,.034);
        fio(-.36,.32,.36,.32,'#192541',.15);
      }
      for(const j of [-1,1]){
        const cor=lado===1?'#c9fbff':'#ff5269';
        linha(p(j*1.37,.88,lado*4.93),p(j*.65,.7,lado*4.93),cor,.15);
        luz(p(j*.99,.78,lado*4.93),1.29,cor,.96,.76);
        if(perto)luz(p(j*.92,-.16,lado*5.8),.65,cor,.48,.37);
      }
      linha(p(-.32,.64,lado*4.93),p(.32,.64,lado*4.93),'#fefddf',.066);
    }
  }
  // Somente o bairro de origem ou de chegada fica dentro da distância de desenho.
  const pessoas={
    ctx:b,eco:leve,ponto,visivel:(x,y,z,r)=>visivel(x,z,r),
    face:(q,c)=>desenho(q,c),
    luz:(x,y,z,t,c,o,a)=>luz([x,y,z],t/2,c,o,a),
    linha(q,c,e){for(let i=1;i<q.length;i++)linha(q[i-1],q[i],c,e)}
  };
  function estacao(amb,reduzido){
    const z0=amb?450:0;
    const lado=via?1:-1;
    const borda=lado<0?-7.97:2.56;
    const pal=amb?ouro:menta;
    if(!visivel(trilho(z0+15),z0+15,36))return;
    // Módulos de seis metros, na ordem de trás para a frente em cada sentido.
    for(let i=0;i<6;i++){
      const z=z0-4+6*(dir<0?i:5-i);
      const a=(dx,y,v=0)=>[trilho(z+v)+borda+lado*dx,y,z+v],q=(dx,y)=>a(dx,y,6);
      const perto=abs(z-Z)<64,topo=Y>4.98;
      const tira=(u,y,d,h,c)=>desenho([a(u,y),q(u,y),q(d,h),a(d,h)],c);
      const fio=(u,y,c,e)=>linha(a(u,y),q(u,y),c,e);
      tira(0,.14,0,-1.5,'#171f38');
      tira(0,.14,8,.14,'#4a4861');
      fio(.31,.15,pal,.15);
      tira(.6,.16,1.02,.16,'#162035');
      if(perto){
        for(let j=0;j<6;j++)linha(a(.79,.17,j),a(.79,.17,j+.75),'#ffcb8f',.22);
        for(const k of [1.37,3,4.5,6])fio(k,.16,'#242944',.036);
        fio(0,-.63,'#526683',.06);
        luz(a(.39,.15,2),2.42,pal,.38,.42)
      }
      // Vidro de fundo com persiana e fita de luz indireta.
      tira(7.87,.15,7.87,4.71,'#222845');
      tira(7.82,1.21,7.82,3.76,amb?'#915163':'#336483');
      fio(7.73,3.71,lua,.12);
      if(perto){
        desenho([a(7.75,1.25),a(7.75,1.25,1.5),a(7.75,3.68,3),a(7.75,3.68,1.5)],'#fff6de32');
        for(const v of [.05,3])linha(a(7.73,1.2,v),a(7.73,3.8,v),'#121e37',.13);
        for(const u of [3.8,6.6])linha(a(u,.17),a(u,4.73),'#11182b',.4);
        linha(a(3.8,.17),a(3.8,4.69),pal,.086);
        linha(a(3.8,3.62),a(1.6,4.67),'#1f2237',.2);
        // Bancos de madeira sobre sapatas e sombra projetada.
        for(const [y,c,e] of [[.33,'#131932',.74],[.64,'#d19665',.46],[.93,'#ac5757',.41]])
          linha(a(y>.8?5.98:5.69,y,1.13),a(y>.8?5.98:5.69,y,4.84),c,e)
      }
      tira(7.99,4.69,1.36,4.98,topo?'#60627a':'#222846');
      tira(1.36,4.68,1.36,5.08,'#111932');
      fio(1.35,4.9,pal,.1);luz(a(1.35,4.9),3,pal,.63,.7);
      if(perto){
        if(topo){
          tira(3.17,4.91,6.62,4.77,'#243253');fio(5.18,4.85,'#6a89a5',.17)
        }else fio(3.18,4.61,lua,.126);
        lineaAntena(a(7.75,4.76),a(7.75,5.46),pal)
      }
    }
    if(abs(Z-z0-15)<91){
      pessoasDaEstacao(Object.assign(pessoas,{X,Y,Z}),{
        t,amb,dir,lado,z0,reduzido,origem:amb===(dir<0),
        base(u,v){return {x:trilho(z0+v)+borda+lado*u,z:z0+v}}
      })
    }
    const delta=w<h?19:8,z=z0+(via?30-delta:delta);
    const x=trilho(z)+borda+lado*2.62;
    const pt=ponto(x,3.46,z);
    if(pt&&pt[2]>4&&pt[2]<h*.21){
      const [u,v,k]=pt;
      const banda=(a,d,l,h,c)=>{b.fillStyle=c;b.fillRect(u+a*k,v+d*k,l*k,h*k)};
      banda(-1.78,-1.32,.085,.65,'#141b31');banda(1.7,-1.32,.085,.65,'#141b31');
      banda(-2.81,-.71,5.62,1.53,'#08132b');banda(-2.81,-.71,5.62,.098,pal);
      banda(-2.72,-.51,1.12,1.21,pal);
      b.textAlign='center';b.textBaseline='middle';b.fillStyle='#111c35';
      b.font='800 '+.58*k+'px system-ui';b.fillText('07',u-2.16*k,v+.08*k,.96*k);
      b.fillStyle=lua;b.font='800 '+.68*k+'px system-ui';
      b.fillText(amb?'ÂMBAR':'MIRANTE',u+.53*k,v+.08*k,3.93*k);
    }
  }
  // Pórtico sobre as duas vias. Na cabine continua visível ao parar.
  function portico(amb){
    const z=amb?494:-14,x=trilho(z)-2.7;
    if(!visivel(x,z,12)||abs(z-Z)>139)return;
    const rot=angulo(z),c=cos(rot),s=sin(rot),cor=amb?ouro:menta;
    const q=(a,y,v=0)=>[x+a*c+v*s,y,z+v*c-a*s];
    function painel(a,y,w,h,c){
      desenho([q(a,y),q(a+w,y),q(a+w,y+h),q(a,y+h)],c)
    }
    for(const j of [-1,1]){
      const u=j*5.1;
      const [a,y,v]=q(u,-.43);
      caixa(a,y,v,.68,8.03,1.12,'#364367','#172642','#293657');
      caixa(a,-.58,v,1.45,.42,1.56,'#6a7395','#22314c','#18223f');
      linha(q(u,y),q(u,7.6),cor,.086);
      linha(q(u,3.1),q(j*3.1,6.32),'#1f2a41',.34);
      linha(q(u,3.67),q(j*3.1,6.94),cor,.073);
      luz(q(u,6.16),2.4,cor,.8)
    }
    painel(-6.71,6.08,13.42,1.61,'#101a33');
    painel(-6.71,6.08,13.42,.069,cor);
    painel(-6.71,7.51,13.42,.16,'#b7b6c1');
    for(const j of [-1,1]){
      painel(j*5.43-.32,6.58,.64,.59,cor);
      painel(j*4.42-.24,6.58,.48,.59,cor+'6e')
    }
    if(abs(z-Z)<61){
      const o=ponto(...q(0,6.81)),d=ponto(...q(1,6.81));
      if(o&&d&&abs(d[0]-o[0])>3){
        b.save();b.translate(o[0],o[1]);b.rotate(atan((d[1]-o[1])/(d[0]-o[0])));
        b.font='800 '+o[2]*.83+'px system-ui';b.fillStyle=lua;b.textAlign='center';b.textBaseline='middle';
        b.fillText(amb?'07  ÂMBAR':'07  MIRANTE',0,0,7*abs(d[0]-o[0]));b.restore()
      }
    }
  }
  function ponte(){
    // Nervuras do viaduto em meia-lua, fora do envelope dos carros.
    for(const z of [387,362,337,312]){
      const x=trilho(z)-2.7;
      if(!visivel(x,z,22))continue;
      // A viga transversal recebe o peso do arco; os tirantes vão até o tabuleiro.
      caixa(x,-5.53,z,33,1.58,1.68,'#59445a','#1a2642','#172341');
      for(const s of [-1,1]){
        caixa(x+s*14.67,-45,z,1.59,41,1.82,'#243253','#1c223f','#32395a');
        for(let j=0;j<3;j++){
          const u=8.42+2.36*j;
          linha([x+u*s,-4,z],[x+u*s,19*Math.sqrt(1-(u/15.5)**2)-4,z],'#343754',.116)
        }
      }
      let ant,ant2;
      for(let i=0;i<=24;i++){
        const a=i*PI/24,y=sin(a)*19-4;
        const p=[x+cos(a)*15.5,y,z],q=[x+cos(a)*16.2,y+.94,z+1.1];
        if(ant){
          desenho([p,ant,ant2,q],'#272544');
          linha(p,ant,ouro,.18);
          linha(q,ant2,'#db8191',.08);
        }
        if(i%4===0)luz(p,3.3,ouro,.62);
        ant=p;ant2=q;
      }
    }
  }
  function lanternas(){
    const r=semente(343);
    for(let i=0;i<72;i++){
      const z=145+r()*150,x=trilho(z)-2.7+(i%2?1:-1)*(10+r()*68),y=-25+r()*41+sin(t*.6+i)*.75;
      const pt=ponto(x,y,z);
      if(!pt||pt[0]<-120||pt[0]>w+120||pt[2]>f/6)continue;
      const [u,v,k]=pt,s=k*.48;
      if(s<.8)continue;
      b.fillStyle='#ff9462'; b.fillRect(u-s,v-s*1.55,s*2,s*3);
      b.fillStyle='#ffe5a6'; b.fillRect(u-s*.62,v-s*1.3,s*1.24,s*2.4);
      b.fillStyle='#833b58'; b.fillRect(u-s,v+s*1.24,s*2,s*.3);
      brilho(u,v,s*7,'#ff9538',.81);
      const reflexo=ponto(x,-39,z);
      if(reflexo){
        const vv=reflexo[1];
        brilho(u,vv,s*4,'#ff933d',.38,2.2);
        b.fillStyle='#ffc68570';
        for(let n=0;n<7;n++) b.fillRect(u-s*(.85+.38*sin(i+n)),vv+(n-3)*s*.72,s*1.45,.82);
      }
    }
  }
  // A moldura e a luz refletida do console têm o mesmo perfil nos dois
  // lados. Uma só textura pequena, gerada apenas ao abrir a cabine.
  let coluna;
  function janela(){
    const c=tela(210,576),rnd=semente(81);
    function placa(cor,...q){
      c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);
      c.fillStyle=cor;c.fill()
    }
    placa('#a8ccee15',46,0,157,0,20,523,0,481);
    placa('#e3fff212',163,0,177,0,39,523,24,523);
    placa('#0c1930',0,0,104,0,62,119,23,421,46,460,0,461);
    placa('#445577',0,0,86,0,58,100,8,451,0,467);
    placa('#152342',0,0,71,0,45,97,7,379);
    placa('#e0baa8',93,0,98,0,58,117,20,404,53,116);
    placa('#7692ad',0,79,61,79,48,121,0,121);
    placa('#071630',0,84,59,84,51,102,0,102);
    c.fillStyle=menta;c.fillRect(3,89,41,5);
    for(let i=0;i<8;i++){
      c.fillStyle=i===3?ouro:'#b2b4bf';c.fillRect(3,143+i*13,22-i*2,4)
    }
    aura(c,45,94,50,menta);
    for(let i=0;i<80;i++){
      c.fillStyle=i%3?'#a7eeff0e':'#d2eff51c';
      c.fillRect(15+135*rnd(),54+rnd()*383,1,1+rnd()*3)
    }
    placa('#0b1731',0,406,169,493,210,494,210,576,0,576);
    placa('#4b6179',0,413,168,493,210,494,210,506,162,504,0,436);
    placa(menta,0,419,163,497,0,425);
    placa('#303c57',0,454,111,507,68,543,0,532);
    for(let i=0;i<6;i++){
      c.fillStyle=i%2?ouro:menta;c.fillRect(12+12*i,474+6*i,8,4)
    }
    return c.canvas
  }
  function cabine(){
    const y=h*.86,a=dir>0?menta:ouro;
    if(!coluna)coluna=janela();
    b.fillStyle=faixa(b,y,h-y,[[0,'#8599ae'],[.05,'#36476b'],[.2,'#101c37'],[1,'#050c21']]);
    b.fillRect(0,y,w,h-y);
    // Barras do console no vidro. Ângulo e brilho respondem ao trecho, não ao relógio da página.
    const v=sin(cauda*.028),j=min(w*.38,h*.68);
    for(const i of [0,1]){
      b.save();if(i){b.translate(w,0);b.scale(-1,1)}
      b.drawImage(coluna,0,0,j,h);
      brilho(j*.33,h*(.43+.24*v),j*.59,a,.25,1.7);
      for(let k=0;k<5;k++){
        b.fillStyle=k===3?ouro:'#cfe2f9';
        b.fillRect(w*.5-(k+1)*j*.055,y+h*.026,j*.035,2);
        b.fillStyle='#c9faff20';b.fillRect(w*.5-(k+1)*j*.055+j*.04*v,y-h*.052,j*.04,h*.008)
      }
      b.restore();
    }
  }
  return (tempo,vista)=>{
    t=tempo;h=canvas.height;w=canvas.width;
    dir=vista.volta?-1:1;via=vista.volta?-5.4:0;
    cauda=(vista.volta?480:0)+dir*percurso(tempo).metros;
    const z=cauda+(vista.cabine?29:0)*dir,a=angulo(z);
    const off=vista.cabine?0:min(5.8,max(3.8,4.5*w/h)),dist=vista.cabine?0:11.6;
    X=trilho(z)+via+dir*(off*cos(a)-dist*sin(a));
    Z=z-dir*(dist*cos(a)+off*sin(a));
    Y=vista.cabine?2.15:6.1;
    yaw=a+(dir<0?PI:0)+vista.yaw-(vista.cabine?0:off*.021);
    si=sin(yaw);co=cos(yaw);f=min(w*.91,h*.85);cx=w*.5;
    cy=h*.49+f*tan(vista.pitch-(vista.cabine?.07:.175));
    ceu();cidade();lanternas();ponte();trilhos();
    portico(false);portico(true);
    estacao(false,vista.reduz);estacao(true,vista.reduz);
    trem((vista.volta?0:480)-dir*22.5*t,-dir,-5.4-via,false);
    if(!vista.cabine)trem(cauda,dir,via,true);else cabine();
  };
}
