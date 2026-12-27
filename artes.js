/* desenhos das cartas mágicas */
const P=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>';
const F=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+(w||4)+'" stroke-linecap="round" stroke-linejoin="round"/>',
O=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
/* categoria, tipo, desenho */
LOOK={
renascer:["vida","Feitiço · Vida",P("M80 90C50 70 62 50 74 46 50 46 36 30 34 14 52 30 66 26 76 36 66 22 72 10 80 4 88 10 94 22 84 36 94 26 108 30 126 14 124 30 110 46 86 46 98 50 110 70 80 90Z","#ffd23f")+O(80,40,8,"#fff")],
ressurgir:["vida","Feitiço · Vida",F("M46 50A34 34 0 0 1 108 28M114 50A34 34 0 0 1 52 72","#b7f7c4",7)+P("M108 14L112 34 92 32ZM52 86L48 66 68 68Z","#b7f7c4")+P("M80 34C98 44 96 62 80 68 64 62 62 44 80 34Z","#4ade80")],
vulcao:["fogo","Feitiço · Destruição",P("M20 94L62 40 74 48 86 40 100 46 142 94Z","#3b2420")+P("M62 40L74 48 86 40 82 62 76 56 72 76 66 52Z","#ff7a18")+O(74,24,10,"#ffd23f")+O(58,14,6,"#ff7a18")+O(96,18,8,"#ff7a18")+O(110,34,4,"#ffd23f")],
sombras:["magia","Armadilha",P("M80 8L116 22C114 58 102 80 80 92 58 80 46 58 44 22Z","#231942")+F("M80 8L116 22C114 58 102 80 80 92 58 80 46 58 44 22Z","#c4a7ff")+P("M60 46L68 30 76 42H84L92 30 100 46 80 68Z","#c4a7ff")],
meta:["magia","Feitiço · Transformação",F("M80 50a8 8 0 0 1 8 8 16 16 0 0 1-30-4 24 24 0 0 1 44-14 32 32 0 0 1-14 46","#f0abfc",6)+O(40,24,5,"#fff")+O(122,70,7,"#fff")+O(118,20,3,"#fff")],
asas:["magia","Encantamento",P("M76 70C46 72 22 50 16 16 34 32 46 30 56 34 48 34 40 30 34 30 46 50 60 50 72 52ZM84 70C114 72 138 50 144 16 126 32 114 30 104 34 112 34 120 30 126 30 114 50 100 50 88 52Z","#fff3c4")+O(80,62,8,"#ffd23f")],
sopro:["fogo","Encantamento",P("M14 50C50 40 70 8 146 20 112 30 128 40 146 50 112 54 130 68 146 80 70 92 50 62 14 50Z","#ff7a18")+P("M14 50C54 46 80 34 118 40 96 48 108 54 122 60 76 68 52 56 14 50Z","#ffe27a")],
gelo:["mente","Feitiço · Controle",F("M80 10V90M45 30L115 70M45 70L115 30M70 16L80 26 90 16M70 84L80 74 90 84","#dff7ff",5)+P("M80 36L94 50 80 64 66 50Z","#7dd3fc")],
portal:["magia","Feitiço · Movimento",'<ellipse cx="80" cy="50" rx="30" ry="42" fill="#12051f"/>'+F("M80 8C40 8 40 92 80 92 120 92 120 8 80 8","#f0abfc",6)+F("M80 26C62 30 60 70 80 72 96 68 96 40 82 40","#7dd3fc",5)],
inverter:["mente","Feitiço · Caos",F("M50 66V26L34 42M50 26L66 42M110 34V74L94 58M110 74L126 58","#fff",8)+O(80,50,7,"#ffd23f")],
oraculo:["mente","Feitiço · Visão",P("M16 50C46 8 114 8 144 50 114 92 46 92 16 50Z","#eaf6ff")+O(80,50,24,"#2563eb")+O(80,50,11,"#08122b")+O(88,42,5,"#fff")],
roubo:["mente","Feitiço · Astúcia",'<rect x="84" y="16" width="44" height="62" rx="6" fill="#f3e9cf" transform="rotate(14 106 47)"/>'+P("M20 84L40 56 62 40 70 46 58 58 92 36 100 42 76 62 102 52 104 60 74 76 52 84 36 96Z","#1b1030")+O(108,46,8,"#d9508a")]};
