// Sala Harmônica • o salão a oeste da praça. Todas as medidas em metros.
// A soleira e o mesmo corredor de 3,4 m servem ao toque e ao analógico.
export const solidos = [
  [-16,-5,-14.5,7],[-14.5,-5,-7,-4.88],[-14.5,6.88,-7,7],
  [-7.16,-4.88,-7,-1.7],[-7.16,1.7,-7,6.88],
  [-13.9,-4.88,-9,-3.82],[-13.9,5.82,-9,6.88],
  [-13.05,-3.53,-11.95,-2.53],[-10.95,-3.53,-9.85,-2.53],
  [-13.05,4.53,-11.95,5.53],[-10.95,4.53,-9.85,5.53]
];

const {cos,sin,hypot,PI}=Math;
const sombra='#100f1e', aço='#322435',bronze='#70434a',cobre='#c77b55',
      mel='#ffba71',creme='#ffedb8',orquidea='#ec7cb3',uva='#7d455b';
const tau=2*PI;

// Contornos e ondas se formam no espaço. As curvas fixas compartilham vértices.
function disco(x,y,z,R,n=18){
  const pts=[];
  for(let i=0;i<n;i++){
    const a=tau*i/n;
    pts.push([x,y+R*sin(a),z+R*cos(a)]);
  }
  return pts;
}
const lua=disco(-15.55,2.49,1,1.065,40);
const arco=disco(-15.51,2.49,1,1.185,40);
arco.push(arco[0]);
const eclipse=disco(-15.5,2.49,1,.986,40);
const cones=[];
for(const z of [-2.25,4.25])for(const [y,R] of [[1.02,.52],[2.16,.36],[2.96,.2]]){
  cones.push([z,y,disco(-14.77,y,z,R),disco(-14.731,y,z,R*.79),disco(-14.692,y,z,R*.36)]);
}
// A luz dos pendentes se ancora nos materiais em vez de seguir a tela.
function verniz(r,x,z,y0,y1,a,b,c){
  const m=r.ponto(x,y0,z),n=r.ponto(x,y1,z);
  if(!m||!n)return b;
  const g=r.ctx.createLinearGradient(m[0],m[1],n[0],n[1]);
  g.addColorStop(0,a);g.addColorStop(.76,b);g.addColorStop(1,c);
  return g;
}
function instalacao(r,p,perto,detalhe,tempo){
  if(r.X<=-15.98){
    for(let i=0;i<6;i++){
      const z=-5+2*i;
      r.parede(-15.98,z,-15.98,z+2,0,3.99,i%2?aço:'#261f33');
      r.parede(-15.99,z,-15.99,z+2,.36,.405,mel);
      r.parede(-15.99,z,-15.99,z+2,3.7,3.744,cobre);
      r.linha([[-16,.47,z],[-16,3.62,z]],bronze,.052);
    }
    return;
  }
  // O anel de latão e a membrana escura ficam atrás da linha de luz.
  r.grupo(-15.56,2.1,1,()=>{
    const madeira=detalhe?verniz(r,-15.98,1,0,4,'#170f22','#472138','#180e20'):'#241823';
    r.parede(-15.98,-1.18,-15.98,3.18,0,4.04,madeira);
    r.face(arco,null,cobre,1);
    r.face(lua,perto?verniz(r,-15.55,1,1.46,3.52,orquidea,mel,creme):mel);
    r.face(eclipse,'#3b2132');
    const aceso=p.ligado?1:0;
    r.luz(-15.34,2.47,1,5.8,orquidea,.49+.17*aceso,.74);
    // Três cordas luminosas, sem estrobo. Em movimento reduzido a fase é fixa.
    const n=detalhe?32:18;
    for(let j=0;j<(perto?3:1);j++){
      const onda=[];
      for(let i=0;i<=n;i++){
        const k=i/n,v=sin(k*PI),w=tempo*1.2;
        const y=2.37+v*(.49*sin(2*tau*k+j*.6-w)+.27*cos(3*tau*k+w*.63+j*.68));
        onda.push([-15.24+j*.038,y,-1.04+4.08*k]);
      }
      for(let i=n;i>=0;i--){const [x,y,z]=onda[i];onda.push([x,y+.041,z])}
      r.face(onda,[orquidea,mel,creme][j]);
    }
  });
  for(const s of [-1,1]){
    const z=1+s*3.25;
    r.parede(-15.98,1+s*2.18,-15.98,1+s*6,0,4.04,aço);
    for(let i=0;i<=(detalhe?6:3);i++){
      const u=1+s*(4.24+i*(detalhe?.255:.51));
      r.parede(-15.78,u-.072,-15.78,u+.072,.32,3.92,i%2?bronze:cobre);
    }
    r.grupo(-14.78,1.82,z,()=>{
      r.caixa(-15.36,.24,z,1.09,3.26,1.51,aço,sombra,'#211827');
      r.parede(-14.78,z-.75,-14.78,z+.75,.24,3.5,
        detalhe?verniz(r,-14.78,z,.24,3.5,'#0d0d1a','#221a28','#543247'):'#171221');
      r.parede(-14.73,z-.75,-14.73,z+.75,3.33,3.37,mel);
      r.luz(-14.61,3.36,z,1.9,mel,.36,.25);
      if(r.X> -14.8)for(const [u,y,borda,cone,nucleo] of cones){
        if(u!==z)continue;
        r.face(borda,uva);
        r.face(cone,sombra);
        r.face(nucleo,bronze,detalhe?cobre:null,1);
        if(detalhe)r.luz(-14.63,y,z,.66,orquidea,.4);
      }
    });
  }
  // Mesa de mixagem. A régua não é um botão: acompanha a música local.
  for(let i=-2;i<=2;i++){
    const z=1+i*2.4;
    r.caixa(-15.26,0,z,1.52,.25,2.4,aço,sombra,bronze);
    r.parede(-14.48,z-1.19,-14.48,z+1.19,.15,.18,mel);
  }
  r.grupo(-14.7,2.1,1,()=>{
    for(const i of (r.Z<1?[1,-1]:[-1,1])){
      const z=1+i;
      r.caixa(-15.18,.25,z,1.18,.65,2,'#633748',aço,bronze);
      r.face([[-15.65,1.24,z-1],[-15.65,1.24,z+1],[-14.53,.9,z+1],[-14.53,.9,z-1]],'#392936');
      r.parede(-14.526,z-.95,-14.526,z+.95,.85,.9,cobre);
      if(detalhe){
        r.parede(-14.514,z-.92,-14.514,z+.92,.34,.78,'#331c2c');
        for(let j=-3;j<=3;j++){
          const u=z+j*.242;
          r.parede(-14.509,u-.084,-14.509,u+.084,.44,.71,bronze);
        }
      }
      if(perto){
        const n=detalhe?10:6;
        for(let k=0;k<n;k++){
          const u=z-.9+(k+.5)*1.8/n;
          const h=.09+.25*(.5+.5*sin(tempo*PI/(pulso*2)+k+i));
          r.linha([[-14.65,.953,u],[-14.65-h,.953+.303*h,u]],k%3?orquidea:mel,.076);
          if(detalhe)r.linha([[-15.2,1.12,u],[-15.33,1.16,u]],creme,.047);
        }
      }
    }
  });
}

function lanterna(r,x,z,detalhe){
  // A lâmpada tem aro inferior, difusor em gomos de papel e tirante de metal.
  const h=x< -11?2.48:2.25;
  r.linha([[x,3.93,z],[x,h+.4,z]],cobre,.032);
  const aba=[],fundo=[],n=detalhe?10:6;
  for(let i=0;i<n;i++){
    const a=i*tau/n,dx=sin(a),dz=cos(a);
    aba.push([x+dx*.37,h+.026,z+dz*.37]);
    fundo.push([x+dx*.17,h+.45,z+dz*.17]);
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    r.face([fundo[i],fundo[j],aba[j],aba[i]],[cobre,mel,'#ed9257'][i%3]);
  }
  r.face(aba,creme,bronze,1);
  r.luz(x,h,z,2.24,mel,.61,.8);
}

function cabine(r,s,perto,detalhe){
  const z=1+s*5.35;
  // Estofado em módulos: encosto inclinado, assento e caixa com rodapé aceso.
  r.tapete(-14,z-.64,-8.91,z+.64,sombra);
  const couro=perto?verniz(r,-11.5,z,.49,1.24,'#4a1f37','#9e4155','#c66364'):'#82364d';
  for(let j=0;j<4;j++){
    const x=-13.9+j*1.225;
    r.grupo(x+.61,.68,z-s*.32,()=>{
      r.caixa(x+.61,.075,z,1.219,.305,1.05,'#592538','#372132',uva);
      r.caixa(x+.61,.38,z-s*.085,1.198,.13,.84,'#a14c5b','#682a43',uva);
      r.face([[x,.5,z+s*.23],[x+1.2,.5,z+s*.23],
        [x+1.2,1.24,z+s*.45],[x,1.24,z+s*.45]],couro,detalhe?cobre:null,1);
      r.linha([[x,.1,z-s*.54],[x+1.2,.1,z-s*.54]],orquidea,.034);
      if(detalhe){
        r.linha([[x,1.24,z+s*.45],[x+1.2,1.24,z+s*.45]],mel,.031);
        r.linha([[x+.6,.52,z+s*.23],[x+.6,1.22,z+s*.45]],'#a25263',.019);
      }
    });
  }
  for(const x of [-12.5,-10.4]){
    const u=1+s*4.03;
    r.tapete(x-.63,u-.56,x+.63,u+.56,'#110d19');
    r.grupo(x,.65,u,()=>{
      r.caixa(x,.02,u,.51,.055,.47,aço,bronze,sombra);
      r.caixa(x,.075,u,.14,.57,.14,cobre,bronze,aço);
      r.caixa(x,.645,u,1.1,.068,1,'#824a42',cobre,bronze);
      if(perto){
        // Chá, bandeja e dois copos âmbar; nada bloqueia o corredor.
        r.solo(x-.34,u-.21,x+.34,u+.21,.724,'#392131');
        for(const i of (r.X<x?[1,-1]:[-1,1])){
          const a=x+i*.19,b=u+i*.06;
          r.caixa(a,.732,b,.121,.168,.121,creme,mel,cobre);
          if(detalhe)r.solo(a-.043,b-.042,a+.043,b+.042,.907,'#733f38');
        }
      }
      r.luz(x,.775,u,1.58,mel,.31,.23);
      if(detalhe){
        r.luz(x,.17,u,2.05,orquidea,.24,.38);
        for(const k of [-1,1])r.linha([[x-.5,.719,u+.45*k],[x+.5,.719,u+.45*k]],cobre,.025);
      }
    });
    lanterna(r,x,u,detalhe);
  }
}

function vitral(r,p,perto){
  for(const s of [-1,1]){
    // Batentes abertos e vidros laterais. O reflexo não encobre a praça.
    const fim=s>0?7:-5,n=s>0?3:2;
    for(let i=0;i<n;i++){
      const z=1.7*s+(fim-1.7*s)*i/n,v=1.7*s+(fim-1.7*s)*(i+1)/n;
      r.parede(-7.09,z,-7.09,v,.36,3.87,'#9c72ae30');
      r.parede(-7.09,z,-7.09,v,0,.36,aço);
      r.linha([[-7.08,.36,z],[-7.08,.36,v]],cobre,.056);
      r.linha([[-7.08,.1,v],[-7.08,3.94,v]],bronze,.082);
      if(perto)r.face([[-7.057,1.58,z],[-7.057,2.44,v],[-7.057,2.67,v],[-7.057,1.81,z]],'#ffdbd315');
    }
    r.caixa(-7.08,0,1.79*s,.16,4,.18,bronze,bronze,aço);
    r.linha([[-6.987,.02,1.8*s],[-6.987,3.02,1.8*s]],mel,.049);
    r.luz(-6.97,.32,1.8*s,2,mel,.34,.9);
  }
  r.caixa(-7.08,2.94,0,.31,1.09,3.7,bronze,sombra,aço);
  for(const z of [-3.35,4.35]){
    r.linha([[-7.04,3.93,z>0?1.7:-1.7],[-7.04,3.93,z>0?7:-5]],cobre,.089);
    r.luz(-7.01,3.91,z,3.1,orquidea,.42,.21);
  }
  r.linha([[-6.91,2.98,-1.87],[-6.91,2.98,1.87]],orquidea,.055);
  if(r.X> -7.16)r.placa(-6.87,3.49,0,'HARMÔNICA',.37,creme);
  r.tapete(-7.22,-1.7,-6.985,1.7,cobre);
  r.tapete(-7.08,-1.7,-7.045,1.7,creme);
}

const sulcos=[ [1.69,bronze],[1.664,'#291929'],[1.47,'#54343d'],[1.45,'#201621'],[.57,bronze],[.49,'#3c202e'] ].map(([size,col])=>[
 Array.from({length:40},(_,i)=>[-10.97+size*cos(i*tau/40),0,1+size*sin(i*tau/40)]),col
]);
export function sala(r,p,dt){
  const d=hypot(p.x+11.5,p.z-1);
  if(!r.visivel(-11.5,2,1,8))return;
  const perto=d<(r.eco?8.5:13),detalhe=!r.eco&&d<9.8;
  const tempo=p.reduzido?0:p.ligado?globalThis.RailAudio.clock():(p.t||0)*.71;
  const piso=r.ctx.createLinearGradient(0,r.horizon,0,Math.max(1,r.h+1));
  piso.addColorStop(0,'#533049');piso.addColorStop(.26,'#322233');piso.addColorStop(1,'#181625');
  r.tapete(-16,-5,-7,7,piso);
  if(perto){
    // Marchetaria inspirada em um disco; seis anéis presos ao piso, sem giro.
    for(const [q,k] of sulcos)r.piso(q,k);
    if(detalhe)for(let j=0;j<18;j++){
      const x=-14.1+j*.37,z=1+1.59*sin(j*1.39),w=.19+.12*sin(2.3*j);
      r.tapete(x-w,z,x+w,z+.03,j%2?'#ffbfa41d':'#eb8dc428');
    }
    r.tapete(-14.5,-4.912,-14.23,6.912,'#110c1ea8');
  }
  for(const s of [-1,1]){
    const z=1+2.18*s;
    r.tapete(-14.5,z,-7,z+.024,cobre);
    if(perto)r.tapete(-14.5,z+.095*s,-7,z+.095*s+.02,uva);
  }
  for(let j=0;j<4;j++){
    const x=-16+2.25*j;
    r.tapete(x,-4.9,x+.025,6.9,'#151320');
    for(let i=0;i<5;i++){
      const z=-5+i*2.4;
      r.solo(x,z,x+2.26,z+2.41,3.98,i%2?'#251825':'#351e30');
    }
    for(const s of [-1,1]){
      const z=1+5.95*s;
      r.parede(x,z,x+2.25,z,0,.5,aço);
      r.parede(x,z,x+2.25,z,.5,3.98,'#5d4b7c46');
      r.linha([[x,.53,z],[x+2.25,.53,z]],cobre,.071);
      r.linha([[x,.5,z],[x,4,z]],bronze,.118);
      r.linha([[x,3.82,z-s*.08],[x+2.25,3.82,z-s*.08]],orquidea,.04);
    }
  }
  for(const s of [-1,1]){
    if(r.visivel(-11.5,1.72,1+s*4.62,3.73))cabine(r,s,perto,detalhe);
  }
  if(r.visivel(-15.34,1.98,1,6.44))instalacao(r,p,perto,detalhe,tempo);
  if(r.visivel(-7.08,1.98,1,6.42))vitral(r,p,perto);
}

// A Rádio Cora e o salão compartilham a faixa e o relógio Web Audio.
// O controle do Mirante continua cuidando do gesto e do ciclo da página.
import './rail-audio.js?v=80ea9de2e00274';
const pulso=.25;
import {criarSomMundo} from './open-sound.js?v=80ea9de2e00274';
export function som(on){
  return globalThis.RailAudio.enable(on,false,criarSomMundo);
}
