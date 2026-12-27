/* Criaturas, cartas e fases. Mude os números aqui para equilibrar o jogo. */
const W = 6, H = 8, ORCAMENTO = 18, VAGAS = [0, 1, 4, 5], MAX_CARTAS = 10, IGUAIS = 2;
const RETAS = [[1,0],[-1,0],[0,1],[0,-1]], DIAG = [[1,1],[1,-1],[-1,1],[-1,-1]], TODAS = RETAS.concat(DIAG);
const oito = (a,b) => [[a,b],[b,a],[-a,b],[-b,a],[a,-b],[b,-a],[-a,-b],[-b,-a]];
const EM_L = oito(1,2);

/* pulos = casas onde salta; dirs + alcance = desliza; passa: 'aliados' ou 'todos' */
const CRIATURAS = {
  golem:     {nome:"Golem", custo:5, dirs:RETAS, alcance:3, move:"Reto até 3.", dom:"Couraça: Lobos não o capturam.", frase:"A torre não cai. Ela apenas espera."},
  arvore:    {nome:"Árvore Andante", custo:5, pulos:DIAG, dirs:RETAS, alcance:2, move:"Reto até 2, ou 1 na diagonal.", dom:"Raízes: rivais colados nela não conseguem saltar.", frase:"Onde ele pisa, a floresta lembra."},
  rocha:     {nome:"Rocha Falante", custo:3, dirs:RETAS, alcance:2, move:"Reto até 2.", dom:"Runas: imune a Gelo e Fúria do Vulcão.", frase:"Ela não grita. Ela sentencia."},
  agua:      {nome:"Espírito d'Água", custo:4, dirs:RETAS, alcance:3, passa:"aliados", move:"Reto até 3.", dom:"Correnteza: atravessa aliados.", frase:"O rio não esquece quem nele bebeu."},
  fogo:      {nome:"Espírito de Fogo", custo:4, dirs:RETAS, alcance:2, move:"Reto até 2.", dom:"Rastro: a casa que deixa queima, e o rival não entra nela no turno seguinte.", frase:"A torre arde antes de o inimigo ver a luz."},
  unicornio: {nome:"Unicórnio", custo:5, pulos:EM_L, move:"Salta em L.", dom:"Bênção: protege aliados colados de Gelo e Vulcão.", frase:"Sua galopada é uma promessa de primavera."},
  tigre:     {nome:"Tigre", custo:4, pulos:oito(1,3), bote:TODAS, move:"Salta 3 e 1 para o lado.", dom:"Bote: também captura 1 casa em qualquer direção.", frase:"O mato se cala quando ele passa."},
  fenix:     {nome:"Fênix", custo:6, pulos:TODAS.map(([a,b]) => [2*a,2*b]), move:"Salta exatamente 2, reto ou diagonal.", dom:"Cinzas: na primeira queda, renasce na sua retaguarda.", frase:"Morrer é só uma forma de recomeçar o voo."},
  grifo:     {nome:"Grifo", custo:6, dirs:DIAG, alcance:3, passa:"todos", move:"Diagonal até 3.", dom:"Voo: passa por cima de qualquer peça.", frase:"Ele guarda o altar com olhos de predador."},
  serpente:  {nome:"Serpente", custo:3, pulos:RETAS, dirs:DIAG, alcance:2, move:"Diagonal até 2, ou 1 reto.", dom:"Veneno: quem a captura fica parado um turno.", frase:"Há sussurros que só fazem sentido quando vêm de baixo."},
  coruja:    {nome:"Coruja Sábia", custo:5, dirs:DIAG, alcance:2, passa:"aliados", move:"Diagonal até 2, atravessando aliados.", dom:"Arquivo: suas cartas custam 1 a menos.", frase:"A resposta estava escrita antes da pergunta."},
  urso:      {nome:"Urso", custo:6, pulos:TODAS, dirs:RETAS, alcance:2, move:"1 em qualquer direção, ou reto até 2.", dom:"Bramido: ao capturar, os rivais colados param um turno.", frase:"A montanha já o reconhece."},
  leao:      {nome:"Leão, o Rei", fixo:true, custo:100, pulos:TODAS, move:"1 em qualquer direção.", dom:"Se ele cair, a partida acaba.", frase:"Um rei não ruge para ser ouvido."},
  dragao:    {nome:"Dragão, a Rainha", fixo:true, custo:8, dirs:TODAS, alcance:3, move:"Até 3 em qualquer direção.", dom:"A peça de maior alcance.", frase:"O céu é seu trono."},
  lobo:      {nome:"Lobo", fixo:true, custo:1, move:"Avança 1 (2 no início) e captura na diagonal.", dom:"Na última linha, vira Rainha.", frase:"Todo exército começa com um passo."}
};
const ESCOLHIVEIS = Object.keys(CRIATURAS).filter(t => !CRIATURAS[t].fixo);

const CARTAS = {
  asas:["Asas Encantadas",2,"Neste turno, a peça também pode saltar em L."],
  gelo:["Prisão de Gelo",2,"Uma peça rival (menos o Rei) fica parada no próximo turno."],
  renascer:["Renascer",4,"Uma criatura sua que caiu volta às suas duas primeiras linhas."],
  sombras:["Troca de Sombras",3,"Escudo visível: se a peça for atacada, um Lobo seu cai no lugar."],
  portal:["Portal",2,"Leve uma peça sua (menos o Rei) a uma casa vazia na sua metade."],
  meta:["Metamorfose",3,"Transforme uma peça sua em outra criatura de até 5 pontos."],
  sopro:["Sopro Arcano",3,"Neste turno, a peça captura a até 2 casas sem sair do lugar."],
  oraculo:["Olho do Oráculo",1,"Mostra em vermelho onde o rival pode mover."],
  vulcao:["Fúria do Vulcão",5,"Escolha uma peça sua: as que estão a 1 casa dela caem, suas e rivais. Reis resistem."],
  ressurgir:["Ciclo da Vida",4,"Escolha uma casa: voltam as criaturas que caíram nela ou ao redor, suas e rivais."],
  roubo:["Mão Furtiva",3,"Escolha uma carta da mão do rival e fique com ela."],
  inverter:["Mundo Invertido",5,"O tabuleiro vira e, por uma rodada, você move as peças rivais."]
};
const DECKS = {
  investida:["Investida","Ofensivo",["asas","sopro","vulcao","roubo","renascer","meta","gelo"]],
  fortaleza:["Fortaleza","Defensivo",["sombras","gelo","renascer","portal","oraculo","ressurgir"]],
  caos:["Caos","Imprevisível",["inverter","vulcao","ressurgir","meta","roubo","portal"]],
  astucia:["Astúcia","Controle",["oraculo","roubo","portal","gelo","sombras","asas"]]
};
const NIVEIS = ["Aprendiz","Mago","Arquimago"];
const INICIAIS = {criaturas:["golem","unicornio","serpente","agua","grifo"], cartas:["asas","gelo","renascer","sombras","portal"]};
const REGIOES = ["Bosque das Lições","Montanha das Relíquias","Abismo dos Mestres"];
/* rival = 4 criaturas; cartas = baralho do rival; premio = o que libera */
const FASES = [
  {nome:"Primeiros passos", r:0, nivel:0, rival:["rocha","serpente","rocha","serpente"], cartas:[], suas:["asas","asas","asas"], premio:["arvore"], licao:"Experimente sua primeira magia: toque na carta Asas Encantadas, depois num Lobo, e salte em L."},
  {nome:"A primeira magia", r:0, nivel:0, rival:["rocha","agua","serpente","rocha"], cartas:["asas","gelo"], premio:["meta"], licao:"Toque numa carta para ler o efeito. Use no máximo uma por turno, antes de mover."},
  {nome:"Guarde o Rei", r:0, nivel:0, rival:["golem","serpente","agua","rocha"], cartas:["asas","gelo","sombras"], premio:["rocha"], licao:"Xeque: o Rei sob ataque brilha em vermelho. Saia mexendo o Rei, bloqueando, capturando o atacante ou com uma carta."},
  {nome:"Dons das criaturas", r:0, nivel:0, rival:["golem","unicornio","serpente","agua"], cartas:["asas","gelo","sombras","portal"], premio:["sopro","fogo"], licao:"Cada criatura tem um dom. Toque numa peça rival para ler antes de atacar."},
  {nome:"Trilha de pedra", r:1, nivel:1, rival:["golem","arvore","golem","rocha"], cartas:["sombras","gelo","portal","renascer"], premio:["tigre"], licao:"O Golem ignora Lobos. Ataque-o com criaturas."},
  {nome:"Ninho das águias", r:1, nivel:1, rival:["grifo","unicornio","grifo","serpente"], cartas:["asas","portal","gelo","renascer"], premio:["oraculo"]},
  {nome:"Forja em brasa", r:1, nivel:1, rival:["fogo","golem","fogo","agua"], cartas:["sopro","asas","gelo","sombras"], premio:["coruja","vulcao"]},
  {nome:"O guardião", r:1, nivel:1, rival:["urso","rocha","arvore","serpente"], cartas:["sombras","sombras","renascer","gelo"], premio:["fenix"]},
  {nome:"Biblioteca perdida", r:2, nivel:1, rival:["coruja","grifo","unicornio","serpente"], cartas:["oraculo","roubo","gelo","portal","meta"], premio:["roubo"]},
  {nome:"Caçada noturna", r:2, nivel:2, rival:["tigre","tigre","unicornio","serpente"], cartas:["asas","asas","sopro","gelo"], premio:["ressurgir"]},
  {nome:"Cinzas eternas", r:2, nivel:2, rival:["fenix","fogo","agua","serpente"], cartas:["renascer","ressurgir","sopro","sombras"], premio:["urso"]},
  {nome:"O Arquimago", r:2, nivel:2, rival:["urso","coruja","grifo","rocha"], cartas:["inverter","vulcao","roubo","sombras","gelo","sopro"], premio:["inverter"]}
];
