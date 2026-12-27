/* Cartas em estilo ukiyo-e, yamato-e e mangá: fundo desenhado + criatura + selo. */
const LOOK = {
  asas:["magia","grifo","翼","nuvens"], gelo:["mente","agua","氷","neve"], renascer:["vida","fenix","蘇","sol"],
  sombras:["magia","lobo","影","lua"], portal:["magia","unicornio","門","ondas"], meta:["magia","arvore","変","nuvens"],
  sopro:["fogo","dragao","息","manga"], oraculo:["mente","coruja","眼","lua"], vulcao:["fogo","fogo","炎","monte"],
  ressurgir:["vida","arvore","命","sol"], roubo:["mente","tigre","盗","chuva"], inverter:["mente","serpente","逆","ondas"]
};
const faixa = (n,f) => [...Array(n).keys()].map(f).join("");
const FUNDOS = {
  sol: () => '<rect width="160" height="100" fill="#f1e3c0"/>' + faixa(14,k => { const a = Math.PI + k*Math.PI/13; return '<path d="M80 72L'+(80+170*Math.cos(a-.06))+' '+(72+170*Math.sin(a-.06))+'L'+(80+170*Math.cos(a+.06))+' '+(72+170*Math.sin(a+.06))+'Z" fill="#c8402f" opacity=".75"/>'; }) + '<circle cx="80" cy="66" r="34" fill="#c8402f"/>',
  ondas: () => '<rect width="160" height="100" fill="#e8dcbc"/><circle cx="124" cy="24" r="14" fill="#c8402f"/>' + faixa(5,l => faixa(8,k => { const x = k*26 - (l%2)*13, y = 56 + l*12; return [16,11,6].map((r,i) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(i%2 ? "#eef0e4" : "#1f4a7a")+'"/>').join(""); })),
  nuvens: () => '<rect width="160" height="100" fill="#2d6b62"/>' + [[-10,14,90],[70,34,100],[-20,70,80],[90,82,90]].map(([x,y,w]) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="13" rx="6.5" fill="#d9ab45"/><rect x="'+(x+22)+'" y="'+(y-7)+'" width="'+w*.55+'" height="13" rx="6.5" fill="#d9ab45"/>').join(""),
  monte: () => '<rect width="160" height="100" fill="#e9b48a"/><circle cx="34" cy="28" r="16" fill="#c8402f"/><path d="M6 100L66 30q14-8 28 0L154 100Z" fill="#2b3a67"/><path d="M50 49L66 30q14-8 28 0L110 49l-10-5-8 9-12-8-11 9-9-8Z" fill="#f6efdc"/>',
  neve: () => '<rect width="160" height="100" fill="#24365f"/><path d="M0 78q40-22 80-4t80-6v32H0Z" fill="#dfe7ee"/>' + faixa(70,k => '<circle cx="'+(k*47%160)+'" cy="'+(k*29%96)+'" r="'+(1+k%3*.6)+'" fill="#fff" opacity=".85"/>'),
  lua: () => '<rect width="160" height="100" fill="#1b2347"/><circle cx="96" cy="42" r="32" fill="#f1e3b0"/><path d="M0 74h70M54 66h90M20 86h120" stroke="#53608f" stroke-width="6" stroke-linecap="round"/>',
  chuva: () => '<rect width="160" height="100" fill="#8fa3a8"/><path d="M0 82L160 66v34H0Z" fill="#3b4a55"/>' + faixa(34,k => '<path d="M'+(k*7-30)+' 0l34 100" stroke="#1d2b3a" stroke-width=".6" opacity=".65"/>'),
  manga: () => '<rect width="160" height="100" fill="#f6efdc"/>' + faixa(60,k => { const a = k*Math.PI/30, b = a + .025 + (k%3)*.012; return '<path d="M'+(80+(38+k%4*7)*Math.cos(a))+' '+(50+(28+k%4*5)*Math.sin(a))+'L'+(80+130*Math.cos(a-.02))+' '+(50+130*Math.sin(a-.02))+'L'+(80+130*Math.cos(b))+' '+(50+130*Math.sin(b))+'Z" fill="#15110f"/>'; })
};
const cardArt = k => { const [,bicho,kanji,fundo] = LOOK[k];
  return '<svg viewBox="0 0 160 100" aria-hidden="true">' + FUNDOS[fundo]() + '<image href="' + IMAGENS[bicho] + '" x="30" y="2" width="100" height="100"/><rect x="134" y="6" width="20" height="22" rx="2" fill="#b3261e" stroke="#f6efdc"/><text x="144" y="23" text-anchor="middle" font-size="15" font-weight="700" fill="#f6efdc">' + kanji + '</text></svg>'; };
