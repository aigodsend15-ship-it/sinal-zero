// Mirante → ponte → Âmbar: a escuta fica no corpo, mesmo trocando a câmera.
// A simulação fornece movimento e portas; não há relógio paralelo nem áudio automático.
const {sin,cos,hypot,max,min,abs,PI,floor}=Math;
const unit=x=>Number.isFinite(x)?max(0,min(1,x)):0;
export function audioMundo({p,vehicle,train,paused}){
  if(p.ligado)globalThis.RailAudio.update({p,vehicle,train,paused:paused||document.hidden});
}

// Só entra pelo gesto no controle de som. Tudo passa pelo limitador do RailAudio.
export function criarSomMundo({c,main,kit,gain,breeze,emitter,aim,play,note,roomL,roomR}){
  const motor=emitter(),cafe=emitter(),vapor=breeze(cafe.input,3300,0,.87);
  const brisaL=breeze(roomL,460,0,.69),brisaR=breeze(roomR,930,0,.88);
  const pista=breeze(motor.input,170,0,1.19);
  // Uma volta exata por segundo evita emenda. Os harmônicos continuam no telefone.
  const hz=16000,buf=c.createBuffer(1,hz,hz),data=buf.getChannelData(0);
  for(let i=0;i<hz;i++){
    const a=i*2*PI/hz,u=112*a+.047*sin(2*a);
    data[i]=(.52*sin(u)+.22*sin(2*u)+.12*sin(3*u+.31*sin(6*a))+.048*sin(7*u))*(.88+.09*cos(19*a));
  }
  const drive=c.createBufferSource(),rotor=gain(motor.input,0);
  drive.buffer=buf;drive.loop=true;drive.connect(rotor);drive.start();
  // Ar comprimido da porta e guias, em duas bandas; o passo seco vem do mesmo kit.
  const fole=breeze(motor.input,1860,0,1.07);
  let ultPorta=null,ultTrilho=null,proxPasso=0,esquerda=false,servico=0,ate=0;
  function pause(){
    ultPorta=ultTrilho=null;ate=0;
  }
  function mix({p,vehicle,train},now){
    const x=p.x,z=p.z,s=sin(p.yaw),u=cos(p.yaw);
    const lado=(dx,dz)=>(dx*u-dz*s)/max(2,hypot(dx,dz));
    const dentro=vehicle==='train',aereo=vehicle==='drone',bike=vehicle==='pulso',moto=vehicle==='nimbus'||vehicle==='volta';
    const emPonte=z>15&&z<80;
    const v=p.transit||train;
    const portas=dentro?unit(v?.doors):1;
    const velocidade=dentro||aereo?unit(v?.speed/(aereo?12:v?.express?80:5.2)):unit(p.walk);
    // Reflexão suave na passagem entre as paredes de basalto.
    const rocha=v?.express?unit(min(z-2270,2440-z)/34)*velocidade:0;
    const vidro=dentro?.34+.66*portas:1;
    const aberto=z>=3133?.55:unit(min(z-11,84-z)/16);
    const vento=(.043+.079*aberto+(aereo?.091*velocidade:.012*velocidade))*vidro;
    aim(brisaL.v,vento*(.96+.12*sin(.91*now)),now,.16);
    aim(brisaR.v,vento*(.73+.12*sin(.634*now)),now,.16);
    aim(brisaR.f,vidro*(750+890*aberto),now,.14);

    // Fora do vagão a tração vem da plataforma próxima. No corredor, das rodas:
    // o bogie que se escuta muda de lado conforme andamos e viramos a cabeça.
    const tz=v?.z??(z<47.5?19.5:75.5);
    const dx=10-x,dz=tz-z;
    const terminal=unit(1-hypot(dx,dz)/19);
    const emRoda=bike||moto;
    const nivel=dentro?.66:aereo?.84:emRoda?.82:terminal*.64;
    const eixo=dentro?lado(dx,dz)*.53:aereo||emRoda?0:lado(dx,dz);
    motor.move(now,nivel,eixo,dentro?1490+3650*portas:950+5500*nivel);
    const acelera=emRoda||aereo||dentro?velocidade:0;
    const forca=aereo?.19:bike?.055:moto?.125:.117;
    const base=aereo?1.2:bike?.93:moto?.74:.66;
    aim(drive.playbackRate,base+acelera*(aereo?.41:.86),now,.126);
    aim(rotor.gain,forca*(emRoda?acelera:.46+.54*acelera),now);
    aim(pista.v,emRoda?.142*acelera:.074+.352*acelera+.106*rocha,now);
    aim(pista.f,emRoda?460+466*acelera:128+109*acelera-42*rocha,now);

    // A junta acompanha os metros, não o FPS. O ferrolho só soa na mudança real.
    if(dentro){
      const faixa=floor(tz/(v?.express?57:4.85));
      if(ultTrilho!==null&&faixa!==ultTrilho&&velocidade>.09){
        play(motor.input,'foot',now+.007,v?.express?.19:.397,.87);
        play(motor.input,'foot',now+.109,v?.express?.14:.287,1.13);
      }
      ultTrilho=faixa;
      const aberta=portas>.48;
      if(ultPorta!==null&&aberta!==ultPorta){
        ate=now+.31;
        play(motor.input,'foot',now+.25,.525,.73);
        note(motor.input,'glass',now+.008,aberta?78:74,.12);
        note(motor.input,'glass',now+.157,aberta?81:71,.094);
      }
      ultPorta=aberta;
    }else pause();
    aim(fole.v,now<ate?.24:0,now,.074);
    if(!emRoda&&!aereo&&p.walk>.15&&now>=proxPasso){
      const bus=(esquerda=!esquerda)?roomL:roomR;
      const passo=dentro?1.26:emPonte?1.09:.93;
      play(bus,'foot',now+.006,.326,passo*(esquerda?1.04:.98));
      if(dentro||emPonte)play(bus,'foot',now+.057,.145,1.57);
      proxPasso=now+.318/max(.52,unit(p.walk));
    }

    // A estação da rádio e o palco usam a mesma música; não há reinício ao cruzar a ponte.
    const sul=z<53;
    const cx=(z>=3133?12:-9.6)-x,cz=(z>=3133?3150:99.5)-z,torra=unit(1.23-hypot(cx,cz)/11)*vidro;
    cafe.move(now,torra,lado(cx,cz),1350+7090*torra);
    aim(vapor.v,.029+.135*unit(1-abs(now%6.9-2.5)/1.44),now,.089);
    if(torra>.13&&now>=servico){
      note(cafe.input,'glass',now+.016,93,.067);note(cafe.input,'glass',now+.132,90,.038);
      servico=now+6.9;
    }
    const rx=(sul?-14.7:9.6)-x,rz=(sul?1:114.2)-z;
    const club=sul?unit((24-hypot(x+11.5,z-1))/18):unit(1.23-hypot(rx,rz)/11);
    return {club:club*vidro,pan:.84*lado(rx,rz)};
  }
  return {mix,pause};
}
