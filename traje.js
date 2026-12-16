const PALETTES={
agua:['#dbffff','#80ffe9','#148ab3','#113c65','#071b32','#ffbd70','#537fd1'],
rosa:['#ffece2','#ff94aa','#b13173','#472247','#180e29','#ffbd68','#b94f7f'],
ambar:['#fffde5','#ffd789','#e3731c','#713121','#201222','#a7ffe7','#d66b38'],
lilas:['#fbf3ff','#deb3ff','#9d74ee','#403978','#15142e','#ffe09a','#7464ca']
};

export function espelho(flor,id,palette,emblem){
  let s=738,rand=()=> (s=s*16807%2147483647)/2147483647;
  const cor=PALETTES[palette];
  const [ice,mid,quartz,edge,black,gold,prism]=cor;
  const paint=n=>'url(#'+id+n+')',grad=(n,v,...colors)=>'<linearGradient id="'+id+n+'" '+(v?'x1="0" x2="0.14" y1="0" y2="1"':'x1="0" x2="1" y1=".35" y2=".6"')+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const p=(d,f='none',c='none',w=1,o=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>';
  const e=(x,y,r,h,f,c='none',w=1,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>';
  const rect=(x,y,w,h,f,o=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" opacity="'+o+'"/>';
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const halo=(x,y,w,h,c)=>e(x,y,w,h,paint(c));
  const shine=(n,c)=>'<radialGradient id="'+id+n+'"><stop stop-color="'+c+'" stop-opacity=".81"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>';
  const ventana=(x,y,w,h,n)=>rect(x,y,w,h,n?'#0b2036':'#08152a')+rep(8,i=>rep(4,j=>rect(x+3+j*(w-4)/4,y+4+i*18,w/5,rand()*6+2,rand()>.6?gold:mid,rand()**3*.61)));
  const v='M123 130Q159 108 216 116Q234 119 236 151L233 177Q210 198 155 184L129 173Q118 148 123 130Z';
  const flower=(x,y,n)=>'<g transform="translate('+x+' '+y+') rotate('+n*14+')">'+rep(5,i=>'<g transform="rotate('+72*i+')">'+p('M0 0C-5-3 -4-8 0-10C4-7 5-3 0 0Z',paint('petal'),ice,.45)+'</g>')+e(0,0,1.7,1.7,gold)+'</g>';
  const stars=(x,y,n)=>rep(n,i=>e(x+rand()*80,y+rand()*25,.31+i%3*.17,.31+i%3*.17,ice,'none',0,rand()*.75+.25));
  const d=grad('sky',true,'#051029','#154265',quartz,'#061427','#05101e')+grad('shell',false,quartz,'#2c3b5c',black,edge,'#0d1b39',prism)+grad('head',true,mid,prism,edge,black)+grad('glass',true,quartz,'#05122b','#10162c',edge,quartz)+grad('coat',false,edge,'#192b45','#0c172b','#050b1c',black,edge)+grad('petal',true,ice,mid,prism,edge)+grad('shard',false,edge,quartz,mid,ice)+shine('aura',mid)+shine('warm',gold)+shine('near',black)+'<clipPath id="'+id+'visor">'+p(v,'white')+'</clipPath>';
  const city=rect(0,0,320,468,paint('sky'))+halo(205,173,172,189,'aura')+ventana(8,31,56,203,0)+ventana(51,83,43,172,1)+ventana(211,107,35,169,1)+ventana(241,47,63,188,0)+ventana(284,20,46,240,1)+p('M14 171L126 128M259 31L308 43V47L261 36','#4fcab9',mid,.8,.42)+p('M7 207L147 169H240L320 192V273H0Z','#0b1e32')+
  p('M12 210L111 187M14 212L101 194M286 193L317 201','none',gold,2,.79)+rep(20,i=>{const x=rand()*320,y=rand()*80+162;return halo(x,y,5+rand()*12,8,i%2?'warm':'aura')+e(x,y,rand()*2+1,rand()+1,i%3?gold:ice)})+
  p('M0 282L324 223V468H0Z','#071828')+rep(100,i=>rect(rand()*316,280+rand()*140,rand()*23,rand()*2,i%2?mid:gold,rand()*.21))+halo(182,191,145,173,'aura');
  const outfit=
  p('M140 163L221 181L213 257L155 286L104 236Z',black)+
  p('M92 248L82 224L138 194L187 239L238 209L242 237L269 259L292 288L313 468H19L22 313L52 269Z',paint('coat'),edge,1.3)+
  p('M228 231L244 229L280 264L302 330L268 299L250 262Z',paint('shell'),mid,.8)+
  p('M245 244L277 272L299 346L273 311L262 273Z',black,quartz,.8)+
  p('M25 450L33 333L83 269L176 274L232 255L260 320L276 464Z',paint('coat'))+
  p('M45 292Q51 238 104 231L184 265L162 300L111 286L77 317L48 329Z',paint('shell'),quartz,.8)+
  p('M15 469L22 348L31 298Q58 265 98 273L121 298L96 367L81 470Z',paint('coat'),quartz,.96)+
  p('M20 351L33 296L73 274L101 281L83 308L59 311L27 362Z',paint('head'),mid,.92)+
  p('M29 337L40 304L74 283L87 285L81 295L58 302Z',black)+
  p('M33 359L36 339L58 315L95 311L83 372L43 387Z',edge,prism,.8)+
  p('M34 363L61 342L90 339L83 369L43 379Z',black,quartz,.7)+
  p('M32 392L89 376L84 408L24 424Z',black,mid,.7)+
  p('M103 305L142 281L165 291L112 434L93 431L90 361Z',paint('shell'),prism,.7)+
  p('M106 313L141 292L149 298L108 398L98 405Z','#050f21')+
  rep(6,i=>p('M'+(106-i)+' '+(331+i*7)+'l'+(25-i*3)+'-14','none',i===1?mid:edge,2.15))+
  p('M113 422L151 304L197 279L245 267L219 313L210 416L181 424L171 380L147 343Z',black,quartz,.8)+
  p('M179 287L200 289L241 267L220 328L208 427L194 426L200 322Z',paint('shell'),prism,.76)+
  p('M253 284L264 337L243 389L238 443L223 440L233 321Z',edge,quartz,.8)+
  p('M233 337L251 290M231 351L226 394M98 283L119 299L143 315','none',mid,1.1)+
  p('M161 331L176 322L197 345L189 381L154 377L149 356Z',edge,quartz,.8)+
  p('M158 353L176 345L186 360L180 369L161 366Z',black,mid,.57)+
  p('M211 297L202 422M180 294L193 305L187 335M252 351L241 393','none',gold,.8)+
  p('M193 291L212 288L209 306L191 306Z',black,mid,.8)+e(205,297,1.9,1.9,gold)+
  p('M63 256L69 205L112 191L142 233L195 249L238 215L250 207L239 252L205 290L164 268L103 260Z',paint('shell'),mid,.96)+
  p('M76 244L82 213L105 202L114 237L170 257L183 275L152 265Z',edge,prism,.7)+
  p('M69 204L111 192L141 232L196 247L237 215L249 207','none',ice,1.8)+
  p('M82 224L93 221L98 226L88 231Z',gold);
  const petal=flor?
     rep(4,i=>'<g transform="translate(129 247) rotate('+(-56+i*18)+')">'+p('M0 0Q-28-41 -7-91Q19-49 0 0Z',paint('petal'),ice,.75)+p('M0 0L-7-82','none',mid,.6)+'</g>')+rep(5,i=>flower(60+i*17,260+5*Math.sin(i),i))+rep(5,i=>flower(116+i*5,348-i*13,i)) + flower(178,358,6):
      p('M118 228L90 189L60 174L52 153L51 168L66 205L73 241Z',paint('coat'),mid,1)+p('M64 183L84 196L96 217L75 205Z',prism)+
      p('M142 330L132 361L145 352L159 328L175 315L177 307L154 312Z',paint('shard'),ice,.75)+p('M116 329L113 306L132 316L146 301L139 318L118 337Z',mid)+
      p('M44 352L61 330L76 330L70 337L59 337L45 357Z',mid);
  const casco=
     p('M85 157L91 113Q98 76 131 66Q166 54 193 69L213 80L226 102L234 125L234 172L224 186L221 211L209 225L178 224L151 214L110 207L90 177Z',paint('head'),ice,1.3)+
     p('M103 122Q111 81 148 74Q190 64 215 94L227 111L200 109Q153 107 125 126Z',paint('shell'),prism,1)+
     p('M117 91Q153 60 192 79L208 92L160 90L138 101Z',black,edge,.65)+
     p('M97 118L115 86L134 72L161 65M135 120L163 107L219 104','none',ice,1.3)+
     p('M94 128L120 100L130 127L137 161L121 194L91 181Z',paint('coat'),quartz,1)+
     p('M123 116L173 102L220 108L237 124L236 179L211 204L156 190L128 173Z','#020d23',black,1)+
     p(v,paint('glass'),mid,1.65)+
     '<g clip-path="url(#'+id+'visor)">'+halo(187,149,64,43,'aura')+e(195,141,22,22,gold)+e(190,137,23,23,black)+stars(142,125,42)+
     rep(19,i=>{let y=153+Math.floor(rand()*24),x=127+i*6;return rect(x,y,6,42,black)+rect(x+2,y+1,1.1,rand()*4,rand()>.3?gold:mid)})+
     p('M118 140L185 120L243 117L244 127L197 124L122 143Z',ice,'none',0,.28)+
     p('M118 160L210 111H230L168 175Z',ice,'none',0,.055)+
     p('M136 162L198 168L237 160M166 171L237 164','none',gold,.89)+
     '</g>'+
     p('M128 176L152 188L210 196L231 181L211 206L182 207L149 194Z',paint('shard'),ice,.6)+
     p('M165 207L203 214L222 198L211 223L186 225Z',paint('coat'),quartz,.8)+
     p('M176 211L206 218M177 215L204 221','none',mid,.85)+
     p('M123 136L115 106L102 110L94 163L98 192L110 200L129 194L137 165Z',paint('coat'),quartz,1.1)+
     e(110,155,23,29,paint('head'),ice,.9)+e(111,155,19,25,black,mid,.96)+e(111,155,15,21,paint('shell'),quartz,.75)+
     (emblem==='flor'?flower(111,155,1):emblem==='lua'?p('M119 163A11 11 0 1 1 108 144A13 13 0 0 0 119 163Z',ice):p('M100 163L104 150Q114 161 121 145L119 157L108 165Z',ice))+
     p('M112 127L118 117L124 118L131 139','none',gold,1.7)+e(107,187,3,2,gold)+halo(120,123,24,10,'aura')+halo(215,164,31,9,'warm');
  const wet=rep(82,i=>{let x=rand()*320,y=rand()*383;return p('M'+x.toFixed(1)+' '+y.toFixed(1)+'l-1 '+(2+rand()*11).toFixed(1),'none',i%5?ice:gold,rand()*.8+.2,.16+rand()*.27)})+
     rep(18,i=>{let x=i%2?12+rand()*66:251+rand()*60,y=23+rand()*310;return e(x,y,1.2,1.7,black,ice,.43,.48)+e(x-.25,y+.6,.5,.58,ice)})+
     p('M8 25L76 20L304 257L305 292L185 203Z',ice,'none',0,.045)+
     p('M13 38L139 31L299 202L301 215Z',ice,'none',0,.032);
  const frame=p('M0 0H320V468H0ZM11 11V457H309V11Z','#06111f')+p('M10 452V27L21 12H116M304 136V28L286 11H210M307 199V432','none',quartz,1.2)+
    p('M16 197V81L21 76M305 312V224','none',mid,1.55)+p('M10 140V214M309 236V316','none',gold,1.15);
  const bg='<linearGradient id="'+id+'shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#06111f" stop-opacity="0"/><stop offset=".73" stop-color="#06111f" stop-opacity=".87"/><stop offset="1" stop-color="#06111f"/></linearGradient>';
  const label=flor?'Flor de vidro':'Maré alta';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="468" viewBox="0 0 320 468" role="img" aria-label="Reflexo: '+label+'"><defs>'+d+bg+'</defs><g stroke-linejoin="round" stroke-linecap="round">'+city+outfit+petal+casco+wet+rect(0,337,320,131,paint('shade'))+frame+'</g><g font-family="sans-serif"><text x="23" y="404" fill="'+mid+'" font-size="10" letter-spacing="2.3" font-weight="700">RUA LUMEN</text><text x="22" y="438" fill="#effbff" font-size="29" font-weight="700">'+label+'</text></g></svg>';
}

