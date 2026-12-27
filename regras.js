/* Regras puras: não mexem na tela. */
const dentro = (x,y) => x >= 0 && x < W && y >= 0 && y < H;
const dist = (i,j) => Math.max(Math.abs(i%W - j%W), Math.abs((i/W|0) - (j/W|0)));
const controla = s => s.flip ? 1 - s.turn : s.turn;
const mk = (type, side) => ({type, side});
const valor = t => CRIATURAS[t].custo;
const colados = (s,i) => s.b.flatMap((p,j) => p && j !== i && dist(i,j) === 1 ? [j] : []);
const imune = (s,i) => s.b[i].type === "rocha" || colados(s,i).some(j => s.b[j].type === "unicornio" && s.b[j].side === s.b[i].side);
const custoCarta = (s,c,side=s.turn) => Math.max(1, CARTAS[c][1] - (s.b.some(p => p && p.side === side && p.type === "coruja") ? 1 : 0));

function moves(s,i){
  const p = s.b[i];
  if(!p || p.frozen || (s.flip && p.type === "leao")) return [];
  const c = CRIATURAS[p.type], x = i%W, y = i/W|0, out = [], alvo = s.flip ? p.side : 1 - p.side;
  const inimigo = t => t && t !== p && t.side === alvo && !(s.flip && t.type === "leao") && !(p.type === "lobo" && t.type === "golem");
  const queima = j => s.burn.some(q => q.at === j && q.side !== p.side);
  const add = (nx,ny,cap,livre,ranged) => {
    if(!dentro(nx,ny)) return;
    const j = ny*W+nx, t = s.b[j];
    if(t ? cap && inimigo(t) : livre && !queima(j)) out.push(ranged ? {from:i,to:j,ranged} : {from:i,to:j});
  };
  const preso = colados(s,i).some(j => s.b[j].type === "arvore" && s.b[j].side !== p.side);
  const salta = lista => lista.forEach(([a,b]) => { if(!preso || Math.max(Math.abs(a),Math.abs(b)) < 2) add(x+a,y+b,true,true); });
  if(p.type === "lobo"){
    const f = p.side ? 1 : -1, um = (y+f)*W+x;
    add(x,y+f,false,true);
    if(dentro(x,y+f) && !s.b[um] && y === (p.side ? 1 : 6)) add(x,y+2*f,false,true);
    add(x-1,y+f,true,false); add(x+1,y+f,true,false);
  } else {
    salta(c.pulos || []);
    (c.bote || []).forEach(([a,b]) => add(x+a,y+b,true,false));
    (c.dirs || []).forEach(([a,b]) => {
      for(let k=1; k<=c.alcance; k++){
        const nx = x+a*k, ny = y+b*k;
        if(!dentro(nx,ny)) break;
        const t = s.b[ny*W+nx];
        add(nx,ny,true,true);
        if(t && !(c.passa === "todos" || (c.passa === "aliados" && t.side === p.side))) break;
      }
    });
  }
  if(p.asas) salta(EM_L);
  if(p.sopro) s.b.forEach((t,j) => {
    if(inimigo(t) && dist(i,j) <= 2){
      const k = out.findIndex(m => m.to === j); if(k >= 0) out.splice(k,1);
      out.push({from:i,to:j,ranged:true});
    }
  });
  return out.filter((m,k) => out.findIndex(n => n.to === m.to) === k);
}

const note = (s,e) => s.hist.push({r:(s.n/2|0)+1, side:s.turn, ...e});
function kill(s,j,by){
  const t = s.b[j]; s.b[j] = null;
  if(t.type === "fenix" && !t.voltou){
    const casas = [...Array(2*W).keys()].map(k => t.side ? k : W*H-1-k);
    const at = casas.find(k => !s.b[k] && k !== j);
    if(at !== undefined){ s.b[at] = {type:"fenix", side:t.side, voltou:true}; note(s,{k:"fenix", dono:t.side}); return; }
  }
  note(s,{k:"morte", alvo:t.type, dono:t.side, by});
  s.grave[t.side].push({type:t.type, at:j});
  if(t.type === "leao") s.win = 1 - t.side;
}

function move(s,m){ aplica(s,m); endTurn(s); }
function aplica(s,m){
  const p = s.b[m.from], t = s.b[m.to], nome = CRIATURAS[p.type].nome;
  s.fx = null; s.anim = null;
  if(t && t.shield){
    delete t.shield;
    note(s,{k:"armadilha", alvo:t.type});
    s.fx = {c:"sombras", sq:[m.to]};
    const l = s.b.findIndex((q,j) => q && q.side === t.side && q.type === "lobo" && j !== m.to && j !== m.from);
    if(l >= 0) kill(s,l,"sombras");
    s.log = "Troca de Sombras! O golpe contra " + CRIATURAS[t.type].nome + " foi desviado.";
  } else {
    if(t){ s.log = nome + " capturou " + CRIATURAS[t.type].nome + "."; kill(s,m.to,p.type); }
    else s.log = nome + " avançou.";
    s.anim = {from:m.from, to:m.ranged ? null : m.to, dead:t ? {type:t.type, side:t.side, at:m.to} : null};
    let onde = m.from;
    if(!m.ranged && !s.b[m.to]){
      s.b[m.to] = p; s.b[m.from] = null; onde = m.to;
      if(p.type === "fogo") s.burn.push({at:m.from, side:p.side});
      if(p.type === "lobo" && !s.flip && (m.to/W|0) === (p.side ? 7 : 0)){
        p.type = "dragao"; s.log = "Um Lobo foi coroado Rainha!"; note(s,{k:"promo"});
      }
    }
    if(t){
      if(t.type === "serpente"){ p.frozen = 2; s.log += " O veneno paralisou o atacante."; }
      if(p.type === "urso") colados(s,onde).forEach(j => { if(s.b[j].side !== p.side && s.b[j].type !== "leao") s.b[j].frozen = 1; });
    }
  }
}

const flipAt = i => (H-1-(i/W|0))*W + i%W;
function mirror(s){
  s.anim = null;
  const n = Array(W*H).fill(null);
  s.b.forEach((p,i) => n[flipAt(i)] = p);
  s.b = n;
  s.grave.forEach(g => g.forEach(e => e.at = flipAt(e.at)));
  s.burn.forEach(q => q.at = flipAt(q.at));
}
function endTurn(s){
  s.b.forEach(p => {
    if(!p) return;
    delete p.asas; delete p.sopro;
    if(p.side === s.turn && p.frozen && --p.frozen <= 0) delete p.frozen;
  });
  s.burn = s.burn.filter(q => q.side === s.turn);
  s.see = false;
  if(s.flip && --s.flip === 0){ mirror(s); s.log += " O tabuleiro voltou ao normal."; }
  if(s.win !== null) return;
  s.n++; s.turn = 1 - s.turn; s.used = false;
  const t = s.turn;
  s.energy[t] = Math.min(8, s.energy[t]+1);
  if(s.hand[t].length < 5 && s.deck[t].length) s.hand[t].push(s.deck[t].shift());
}

/* quem volta com o Ciclo da Vida, e onde */
function returning(s,i){
  const usadas = new Set(), out = [];
  s.grave.forEach((g,side) => g.forEach(e => {
    if(e.type === "leao" || dist(i,e.at) > 1) return;
    const livre = j => !s.b[j] && !usadas.has(j);
    const at = livre(e.at) ? e.at : s.b.findIndex((q,j) => dist(i,j) <= 1 && livre(j));
    if(at >= 0){ usadas.add(at); out.push({e,side,at}); }
  }));
  return out;
}
const blast = (s,i) => colados(s,i).filter(j => s.b[j].type !== "leao" && !(s.b[j].side !== s.turn && imune(s,j)));

function targets(s,c,st){
  const me = s.turn, r = [];
  s.b.forEach((p,i) => {
    const y = i/W|0, minha = p && p.side === me;
    if(st && st.type){ if(!p && (me ? y < 2 : y > 5)) r.push(i); return; }
    if(st && st.from !== undefined){ if(!p && (me ? y < 4 : y > 3)) r.push(i); return; }
    if(c === "sombras" && minha && !p.shield) r.push(i);
    if((c === "asas" && minha && p.type !== "unicornio") || (c === "sopro" && minha)) r.push(i);
    if(c === "meta" && minha && p.type !== "leao" && p.type !== "dragao") r.push(i);
    if(c === "portal" && minha && p.type !== "leao") r.push(i);
    if(c === "gelo" && p && !minha && p.type !== "leao" && !p.frozen && !imune(s,i)) r.push(i);
    if(c === "vulcao" && minha && blast(s,i).length) r.push(i);
    if(c === "ressurgir" && returning(s,i).length) r.push(i);
  });
  return r;
}
const METAS = ESCOLHIVEIS.filter(t => valor(t) <= 5);
const SEM_ALVO = ["inverter","renascer","oraculo","roubo"];
const material = (s,me) => s.b.reduce((a,p) => p ? a + (p.side === me ? 1 : -1)*valor(p.type) : a, 0);

function cast(s,c,i,opt){
  const me = s.turn, p = s.b[i], antes = s.b.map(q => JSON.stringify(q)), saldo = material(s,me), entry = {k:"carta", c};
  note(s,entry);
  s.energy[me] -= custoCarta(s,c);
  s.hand[me].splice(s.hand[me].indexOf(c),1);
  s.used = true; s.log = "Carta usada: " + CARTAS[c][0] + ".";
  if(c === "renascer"){ const e = s.grave[me].splice(s.grave[me].findIndex(e => e.type === opt),1)[0]; s.b[i] = mk(e.type,me); }
  if(c === "ressurgir") for(const r of returning(s,i)){ s.b[r.at] = mk(r.e.type,r.side); s.grave[r.side].splice(s.grave[r.side].indexOf(r.e),1); }
  if(c === "vulcao") blast(s,i).forEach(j => { if(s.b[j]) kill(s,j,"vulcao"); });
  if(c === "sombras") p.shield = true;
  if(c === "meta") p.type = opt;
  if(c === "asas") p.asas = true;
  if(c === "sopro") p.sopro = true;
  if(c === "gelo") p.frozen = 1;
  if(c === "portal"){ s.b[opt] = p; s.b[i] = null; }
  if(c === "inverter"){ mirror(s); s.flip = 2; }
  if(c === "oraculo") s.see = true;
  if(c === "roubo"){ const h = s.hand[1-me]; h.splice(h.indexOf(opt),1); s.hand[me].push(opt); entry.roubada = opt; }
  s.anim = null;
  entry.saldo = material(s,me) - saldo;
  s.fx = {c, side:me, big:true, sq:s.b.flatMap((q,j) => JSON.stringify(q) !== antes[j] ? [j] : [])};
}
function canPlay(s,c){
  const me = s.turn;
  if(s.used || s.energy[me] < custoCarta(s,c) || (c === "inverter" && s.flip)) return false;
  if(c === "renascer") return s.grave[me].some(e => e.type !== "leao") && s.b.some((p,i) => !p && (me ? i < 2*W : i >= 6*W));
  if(c === "roubo") return s.hand[1-me].length > 0;
  return SEM_ALVO.includes(c) || targets(s,c).length > 0;
}

/* casas que o rival poderá alcançar */
function threats(s){
  const a = structuredClone({...s, hist:[], fx:null}), virado = a.flip === 1;
  if(virado) mirror(a);
  a.flip = a.flip === 2 ? 1 : 0; a.turn = 1 - a.turn;
  const t = todas(a).map(m => m.to);
  return virado ? t.map(flipAt) : t;
}
const todas = s => { const side = controla(s); return s.b.flatMap((p,i) => p && p.side === side ? moves(s,i) : []); };

function embaralha(lista){
  const d = [...lista];
  for(let i=d.length-1; i>0; i--){ const j = Math.random()*(i+1)|0; [d[i],d[j]] = [d[j],d[i]]; }
  return d;
}
/* exercito = 4 criaturas; Rei e Rainha entram nas colunas 3 e 2 */
function novaPartida(meu, rival, baralhoMeu, baralhoRival){
  const b = Array(W*H).fill(null);
  const linha = e => [e[0], e[1], "dragao", "leao", e[2], e[3]];
  linha(rival).forEach((t,x) => { b[x] = mk(t,1); b[W+x] = mk("lobo",1); });
  linha(meu).forEach((t,x) => { b[W*7+x] = mk(t,0); b[W*6+x] = mk("lobo",0); });
  const deck = [embaralha(baralhoMeu), embaralha(baralhoRival)], hand = deck.map(d => d.splice(0,3));
  return {b, turn:0, energy:[3,2], deck, hand, grave:[[],[]], burn:[], flip:0, used:false, see:false, win:null, n:0, hist:[], fx:null, anim:null, log:"Sua vez. Toque numa peça ou numa carta."};
}

/* ---------- xeque ---------- */
const copia = s => structuredClone({...s, hist:[], fx:null, anim:null});
/* o Rei de "side" está sob ataque? O escudo protege, e não há xeque no Mundo Invertido. */
function emXeque(s,side){
  if(s.flip) return false;
  const k = s.b.findIndex(p => p && p.type === "leao" && p.side === side);
  if(k < 0 || s.b[k].shield) return false;
  return s.b.some((p,i) => p && p.side !== side && moves(s,i).some(m => m.to === k));
}
/* lances que não deixam o próprio Rei em xeque */
function legais(s,i){
  const lista = moves(s,i);
  if(s.flip) return lista;
  return lista.filter(m => { const a = copia(s); aplica(a,m); return !emXeque(a,s.turn); });
}
const todasLegais = s => { const side = controla(s); return s.b.flatMap((p,i) => p && p.side === side ? legais(s,i) : []); };
/* todas as formas de usar uma carta */
function opcoes(s,c){
  const out = [];
  if(c === "inverter") out.push([null]);
  else if(c === "renascer"){
    for(const t of new Set(s.grave[s.turn].filter(e => e.type !== "leao").map(e => e.type)))
      for(const i of targets(s,c,{type:t})) out.push([i,t]);
  } else if(c !== "roubo" && c !== "oraculo") for(const i of targets(s,c)){
    if(c === "meta") METAS.forEach(t => { if(t !== s.b[i].type) out.push([i,t]); });
    else if(c === "portal") for(const j of targets(s,c,{from:i})) out.push([i,j]);
    else out.push([i]);
  }
  return out;
}
/* depois desta magia ainda dá para terminar o turno sem o Rei em xeque? */
function magiaValida(s,c,i,o){
  const a = copia(s); cast(a,c,i,o);
  return !emXeque(a,s.turn) || todasLegais(a).length > 0;
}
/* quem está na vez consegue sair do xeque? (lance ou magia) */
function temSaida(s){
  if(s.flip || todasLegais(s).length) return true;
  if(!s.used) for(const c of new Set(s.hand[s.turn]))
    if(canPlay(s,c) && opcoes(s,c).some(([i,o]) => magiaValida(s,c,i,o))) return true;
  return !emXeque(s,s.turn);
}
/* chamado no começo de cada turno */
function confereXeque(s){
  if(s.win !== null || !emXeque(s,s.turn)) return false;
  if(temSaida(s)){ s.log += " Xeque!"; return true; }
  const k = s.b.findIndex(p => p && p.type === "leao" && p.side === s.turn);
  const quem = s.b.find((p,i) => p && p.side !== s.turn && moves(s,i).some(m => m.to === k));
  s.win = 1 - s.turn; s.log = "Xeque-mate!"; s.hist.push({r:(s.n/2|0)+1, side:s.win, k:"mate", by:quem?.type});
  return true;
}
