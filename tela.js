/* Interface, progresso e animações. */
const $ = id => document.getElementById(id);
const ler = () => { try { return JSON.parse(localStorage.getItem("reino2")) || {}; } catch(e){ return {}; } };
const salvo = ler();
const P0 = {estrelas:salvo.estrelas || [], exercito:salvo.exercito || ["golem","unicornio","serpente","agua"], deck:salvo.deck || {asas:2,gelo:2,renascer:2,sombras:2,portal:2}, visto:salvo.visto, nivel:salvo.nivel ?? 1};
const grava = () => { try { localStorage.setItem("reino2", JSON.stringify(P0)); } catch(e){} };
let S, sel = null, card = null, step = null, ocupado = false, fase = null, nivel = P0.nivel, tudo = false, antes = null, sugestao = null, ficha = null, timers = [], rivalLivre = null;

const img = t => '<img alt="" src="' + IMAGENS[t] + '">';
function el(pai, html, fn, cls){ const b = document.createElement("button"); b.innerHTML = html; if(cls) b.className = cls; b.onclick = fn; pai.append(b); return b; }
function liberado(tipo){
  const set = new Set(INICIAIS[tipo]);
  FASES.forEach((f,i) => { if(P0.estrelas[i]) f.premio.forEach(x => { if(tipo === "cartas" ? CARTAS[x] : CRIATURAS[x]) set.add(x); }); });
  if(tudo) (tipo === "cartas" ? Object.keys(CARTAS) : ESCOLHIVEIS).forEach(x => set.add(x));
  return set;
}
const cartaHTML = (k,custo) => '<span class="nm"><b>' + CARTAS[k][0] + '</b><span class="orbe">' + (custo ?? CARTAS[k][1]) + '</span></span><span class="arte">' + cardArt(k) + '</span><span class="tx">' + CARTAS[k][2] + '</span>';
function mini(t){
  const c = CRIATURAS[t], set = new Set();
  if(t === "lobo") ["0,-1","0,-2","1,-1","-1,-1"].forEach(x => set.add(x));
  else {
    (c.pulos || []).concat(c.bote || []).forEach(([a,b]) => set.add(a+","+b));
    (c.dirs || []).forEach(([a,b]) => { for(let k=1;k<=c.alcance;k++) set.add(a*k+","+b*k); });
  }
  let h = "";
  for(let y=-3;y<=3;y++) for(let x=-3;x<=3;x++) h += '<i class="' + (!x && !y ? "c" : set.has(x+","+y) ? "m" : "") + '"></i>';
  return '<span class="mini">' + h + '</span>';
}
const fichaHTML = t => img(t) + "<b>" + CRIATURAS[t].nome + (CRIATURAS[t].fixo ? "" : " · " + valor(t) + " pts") + "</b>" + mini(t) + "<span>" + CRIATURAS[t].move + "</span><span class='mut'>" + CRIATURAS[t].dom + "</span>";

function parar(){ timers.forEach(clearTimeout); timers = []; $("fx").hidden = true; ocupado = false; }
const depois = (fn,ms) => timers.push(setTimeout(fn,ms));
function tela(id){
  parar();
  for(const t of ["inicio","trilha","preparo","album","jogo"]) $(t).hidden = t !== id;
  window.scrollTo?.(0,0);
}

/* ---------- trilha e preparação ---------- */
function mapa(){
  tela("trilha");
  const m = $("mapa"); m.textContent = "";
  let regiao = -1;
  FASES.forEach((f,i) => {
    if(f.r !== regiao){ regiao = f.r; const h = document.createElement("h2"); h.className = "regiao"; h.textContent = REGIOES[regiao]; m.append(h); }
    const e = P0.estrelas[i] || 0, aberta = i === 0 || P0.estrelas[i-1];
    el(m, "<b>" + (aberta ? i+1 + ". " : "🔒 ") + f.nome + "</b><span class='est'>" + "★".repeat(e) + "☆".repeat(3-e) + "</span>", () => preparar(i), "fase").disabled = !aberta;
  });
}
function exercitoAleatorio(){
  for(;;){
    const a = [0,1,2,3].map(() => ESCOLHIVEIS[Math.random()*ESCOLHIVEIS.length|0]), c = a.reduce((x,t) => x+valor(t), 0);
    if(c <= ORCAMENTO && c >= ORCAMENTO-2 && a.every(t => a.filter(u => u === t).length <= IGUAIS)) return a;
  }
}
function preparar(i){
  fase = i;
  if(i === null) rivalLivre = {e:exercitoAleatorio(), k:Object.keys(DECKS)[Math.random()*4|0]};
  else { tudo = false; $("tudo").checked = false; }
  tela("preparo"); montaPreparo();
}
function montaPreparo(){
  const f = fase === null ? null : FASES[fase], tc = liberado("criaturas"), tk = liberado("cartas");
  const ex = P0.exercito = P0.exercito.map(t => tc.has(t) ? t : null).concat([null,null,null,null]).slice(0,4);
  const custo = ex.reduce((a,t) => a + (t ? valor(t) : 0), 0), rival = f ? f.rival : rivalLivre.e;
  $("faseNome").textContent = f ? f.nome : "Batalha livre";
  $("faseInfo").textContent = f ? NIVEIS[f.nivel] + ". " + (f.licao || "Vença para ganhar: " + f.premio.map(x => (CRIATURAS[x]?.nome || CARTAS[x][0])).join(" e ") + ".") : "Rival com o deck " + DECKS[rivalLivre.k][0] + ".";
  $("livreOp").hidden = !!f;
  const nv = $("niveis"); nv.textContent = "";
  NIVEIS.forEach((n,k) => el(nv, "<span>" + ["初","中","上"][k] + "</span><b>" + n + "</b><small>" + ["Rival distraído, com dica e desfazer","Rival atento","Rival que planeja à frente"][k] + "</small>", () => { nivel = k; P0.nivel = k; grava(); montaPreparo(); }, k === nivel ? "on" : ""));
  const linha = (e,div,clique) => {
    div.textContent = "";
    [e[0],e[1],"dragao","leao",e[2],e[3]].forEach((t,x) => {
      const k = VAGAS.indexOf(x);
      el(div, t ? img(t) + CRIATURAS[t].nome.split(",")[0] : "<br>+<br>vaga", () => clique && k >= 0 && clique(k), t && CRIATURAS[t].fixo ? "on" : "");
    });
  };
  linha(rival, $("rivalFila"));
  linha(ex, $("meuFila"), k => { P0.exercito[k] = null; montaPreparo(); });
  $("pontos").textContent = "Seu time: " + custo + " de " + ORCAMENTO + " pontos";
  const g = $("criaturas"); g.textContent = "";
  ESCOLHIVEIS.forEach(t => {
    const tem = tc.has(t), vaga = ex.indexOf(null);
    const b = el(g, tem ? fichaHTML(t) : img(t) + "<b>" + CRIATURAS[t].nome + "</b><span class='mut'>Ganhe na trilha</span>", () => { P0.exercito[vaga] = t; grava(); montaPreparo(); }, "bicho" + (tem ? "" : " trancado"));
    b.disabled = !tem || vaga < 0 || custo + valor(t) > ORCAMENTO || ex.filter(u => u === t).length >= IGUAIS;
  });
  for(const k in P0.deck) if(!tk.has(k)) delete P0.deck[k];
  const total = Object.values(P0.deck).reduce((a,n) => a+n, 0);
  $("cartasOp").hidden = !!(f && f.suas);
  const ds = $("decks"); ds.textContent = "";
  for(const k in DECKS) el(ds, DECKS[k][0] + " <small>" + DECKS[k][1] + "</small>", () => { P0.deck = montaDeck(k,tk); grava(); montaPreparo(); });
  $("qtd").textContent = "Ajustar cartas: " + total + " de " + MAX_CARTAS;
  const d = $("baralho"); d.textContent = "";
  for(const k of tk){
    const n = P0.deck[k] || 0, muda = v => { if(v) P0.deck[k] = v; else delete P0.deck[k]; grava(); montaPreparo(); };
    const info = document.createElement("div"); info.className = "th";
    info.innerHTML = cardArt(k) + "<span><b>" + CARTAS[k][0] + "</b> · energia " + CARTAS[k][1] + "<br><small>" + CARTAS[k][2] + "</small></span>"; d.append(info);
    el(d,"−",() => muda(n-1)).disabled = !n;
    const q = document.createElement("b"); q.textContent = n; d.append(q);
    el(d,"+",() => muda(n+1)).disabled = n >= IGUAIS || total >= MAX_CARTAS;
  }
  $("lutar").disabled = ex.includes(null);
  $("lutar").textContent = ex.includes(null) ? "Complete as 4 vagas" : "Começar a batalha";
}
/* monta um deck com as cartas preferidas do estilo que você já tem */
function montaDeck(k,tk){
  const d = {}; let n = 0;
  const ordem = DECKS[k][2].filter(c => tk.has(c)).concat([...tk].filter(c => !DECKS[k][2].includes(c)));
  for(let volta=0; volta<IGUAIS; volta++) for(const c of ordem) if(n < MAX_CARTAS){ d[c] = (d[c]||0)+1; n++; }
  return d;
}
const lista = d => Object.entries(d).flatMap(([k,n]) => Array(n).fill(k));

/* ---------- partida ---------- */
const nivelAtual = () => fase === null ? nivel : FASES[fase].nivel;
const ajuda = () => nivelAtual() === 0;
function comecar(){
  grava();
  const f = fase === null ? null : FASES[fase], tk = liberado("cartas");
  const rival = f ? f.rival : rivalLivre.e;
  const meu = f && f.suas ? f.suas : lista(P0.deck), dele = f ? f.cartas : lista(montaDeck(rivalLivre.k, new Set(DECKS[rivalLivre.k][2].filter(c => tk.has(c)).concat([...tk]))));
  sel = card = step = ficha = antes = sugestao = null;
  S = novaPartida(P0.exercito, rival, meu, dele);
  if(f?.suas) S.log = "Passo 1: toque na carta Asas Encantadas, logo abaixo.";
  tela("jogo"); $("resumo").hidden = true; desenha();
  banner("<h2>A batalha começou!</h2><p>Derrube o Leão rival.</p>" + (f?.licao ? "<p>" + f.licao + "</p>" : ""), f?.licao ? 3200 : 1500);
}
function banner(html,ms,fim){
  const f = $("fx"); f.innerHTML = html; f.hidden = false; ocupado = true;
  const sai = () => { if(f.hidden) return; f.hidden = true; ocupado = false; fim ? fim() : desenha(); };
  f.onclick = sai; depois(sai,ms);
}
function efeitos(fim){
  const f = S.fx; S.fx = null;
  if(!f) return fim();
  const brilha = () => {
    ocupado = true;
    if(f.c === "inverter") $("tabuleiro").className = "gira";
    f.sq.forEach(i => { const c = $("tabuleiro").children?.[i]; if(c) c.className += " brilho"; });
    depois(() => { $("tabuleiro").className = ""; ocupado = false; fim(); }, 900);
  };
  if(!f.big) return brilha();
  banner('<span class="carta ' + LOOK[f.c][0] + '">' + cartaHTML(f.c) + "</span><p>" + (f.side ? "O rival ativou a magia" : "Você ativou a magia") + "</p>", 1700, () => { desenha(); brilha(); });
}
function seguir(){
  sel = card = step = sugestao = null; desenha();
  efeitos(() => {
    if(S.win !== null){ desenha(); return acabou(); }
    if(S.turn === 1) return avisaXeque(vezRival);
    avisaXeque(desenha);
  });
}
/* mostra o xeque ou o xeque-mate antes de continuar */
function avisaXeque(fim){
  if(!confereXeque(S)) return fim();
  desenha();
  if(S.win !== null) return banner("<div class='selo'>詰み</div><h2>Xeque-mate!</h2>", 1800, () => { desenha(); acabou(); });
  banner("<div class='selo'>王手</div><h2>Xeque!</h2><p>" + (S.turn ? "O Rei rival está sob ataque." : "Proteja seu Rei.") + "</p>", 1200, () => { desenha(); fim(); });
}
function vezRival(){
  ocupado = true; desenha();
  depois(() => {
    const usada = aiCard(S,nivelAtual());
    desenha();
    efeitos(() => { ocupado = true; depois(() => {
      const r = choose(S,nivelAtual()); if(r) move(S,r.m); else endTurn(S);
      if(usada) S.log = "Rival usou " + CARTAS[usada][0] + ". " + S.log;
      ocupado = false; desenha();
      efeitos(() => { if(S.win !== null){ desenha(); return acabou(); } avisaXeque(desenha); });
    }, 350); });
  }, 450);
}
const licaoDeCarta = () => fase !== null && !!FASES[fase].suas;
function lanca(c,i,o){
  if(!magiaValida(S,c,i,o)){ card = step = sel = null; S.log = "Essa magia não tira seu Rei do xeque."; return desenha(); }
  cast(S,c,i,o); card = step = null;
  /* na primeira fase, já deixa a peça encantada escolhida */
  if(licaoDeCarta()){ sel = i; ficha = S.b[i].type; S.log = "Passo 3: agora mova a peça. Os cristais mostram os novos saltos."; }
  desenha(); efeitos(() => { desenha(); if(S.win !== null) acabou(); });
}
function toca(i){
  if(ocupado || S.win !== null || S.turn !== 0) return;
  const p = S.b[i];
  if(card){
    if(!targets(S,card,step).includes(i)){ card = step = null; return desenha(); }
    if(card === "renascer") return lanca(card,i,step.type);
    if(card === "portal"){ if(!step){ step = {from:i}; return desenha(); } return lanca(card,step.from,i); }
    if(card === "meta"){ step = {at:i}; return desenha(); }
    return lanca(card,i);
  }
  if(sel !== null){
    const m = legais(S,sel).find(m => m.to === i);
    if(!m && moves(S,sel).some(m => m.to === i)){ S.log = "Esse lance deixaria seu Rei em xeque."; return desenha(); }
    if(m){ antes = ajuda() ? (antes && S.used ? antes : sim0(S)) : null; move(S,m); return seguir(); }
  }
  sel = p && p.side === controla(S) ? i : null;
  ficha = p ? p.type : null; sugestao = null;
  desenha();
}
const sim0 = s => structuredClone({...s, fx:null, anim:null});
function usar(c){
  if(ocupado || S.win !== null) return;
  if(card === c){ card = step = null; return desenha(); }
  S.log = CARTAS[c][0] + ": " + CARTAS[c][2];
  if(!canPlay(S,c)){ S.log += S.used ? " (já usou uma carta neste turno)" : " (não dá para usar agora)"; return desenha(); }
  if(ajuda() && !S.used) antes = sim0(S);
  sel = step = null; card = c;
  if(licaoDeCarta()) S.log = "Passo 2: toque num Lobo para dar asas a ele.";
  desenha();
}
function desenha(){
  const minha = S.turn === 0 && !ocupado;
  const ir = card ? (card === "renascer" && !step ? [] : targets(S,card,step)) : sel !== null ? legais(S,sel).map(m => m.to) : [];
  const xeque = [0,1].filter(s => emXeque(S,s)).map(s => S.b.findIndex(p => p && p.type === "leao" && p.side === s));
  const ver = S.see && S.turn === 0 ? threats(S) : [];
  const perigo = ajuda() && minha && !S.flip ? threats(S) : [];
  const tb = $("tabuleiro"); tb.textContent = "";
  S.b.forEach((p,i) => {
    const c = document.createElement("div"); c.setAttribute("role","button"); c.tabIndex = 0;
    c.className = "casa" + (((i%W)+(i/W|0))%2 ? " e" : "") + (i === sel ? " sel" : "") + (xeque.includes(i) ? " xeque" : "") + (ir.includes(i) ? " ir" + (p ? " cheia" : "") : "") + (ver.includes(i) ? " ver" : "") + (S.burn.some(q => q.at === i) ? " queima" : "") + (sugestao && (sugestao.from === i || sugestao.to === i) ? " sug" : "");
    c.setAttribute("aria-label", p ? CRIATURAS[p.type].nome + (p.side ? " rival" : " seu") : "casa vazia " + (i+1));
    if(p){
      const marca = (p.shield ? "🛡️" : "") + (p.frozen ? "❄️" : "") + (p.asas ? "🪶" : "") + (p.sopro ? "🔥" : "") + (p.side === 0 && perigo.includes(i) ? "⚠️" : "");
      c.innerHTML = '<span class="peca s' + p.side + (p.type === "leao" ? " nobre rei" : p.type === "dragao" ? " nobre rainha" : "") + (p.frozen ? " gelada" : "") + '">' + img(p.type) + "</span>" + (marca ? '<span class="marca">' + marca + "</span>" : "");
    }
    c.onclick = () => toca(i);
    c.onkeydown = e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); toca(i); } };
    tb.append(c);
  });
  const placar = s => (s ? NIVEIS[nivelAtual()] : "Você") + " · energia " + S.energy[s] + " · mão " + S.hand[s].length + " · baralho " + S.deck[s].length + " · caídos " + S.grave[s].length;
  $("placarRival").textContent = placar(1); $("placarMeu").textContent = placar(0);
  $("maoRival").innerHTML = S.hand[1].map(() => '<span class="verso"></span>').join("");
  $("aviso").textContent = (S.win !== null ? (S.win ? "Derrota. " : "Vitória! ") : S.flip ? "Mundo invertido: mova as peças do " + (controla(S) ? "rival. " : "seu time. ") : ocupado && S.turn ? "O rival está pensando. " : "") + S.log;
  const m = $("mao"); m.textContent = "";
  S.hand[0].forEach(c => el(m, cartaHTML(c, custoCarta(S,c,0)), () => usar(c), "carta " + LOOK[c][0] + (card === c ? " on" : "") + (minha && canPlay(S,c) ? "" : " nao")));
  const es = $("escolhas"); es.textContent = "";
  if(minha && card){
    if(card === "inverter" || card === "oraculo") el(es,"Usar agora",() => lanca(card));
    if(card === "roubo") [...new Set(S.hand[1])].forEach(c => el(es,"Roubar " + CARTAS[c][0],() => lanca("roubo",null,c)));
    if(card === "renascer" && !step) [...new Set(S.grave[0].filter(e => e.type !== "leao").map(e => e.type))].forEach(t => el(es,CRIATURAS[t].nome,() => { step = {type:t}; desenha(); }));
    if(card === "meta" && step) METAS.filter(t => t !== S.b[step.at].type).forEach(t => el(es,CRIATURAS[t].nome,() => lanca(card,step.at,t)));
  }
  $("ficha").innerHTML = ficha ? img(ficha).replace("<img","<img width='64'") + mini(ficha) + "<span><b>" + CRIATURAS[ficha].nome + "</b><br>" + CRIATURAS[ficha].move + "<br><span class='mut'>" + CRIATURAS[ficha].dom + "</span></span>" : "";
  $("dica").hidden = $("desfazer").hidden = !ajuda();
  $("dica").disabled = !minha || S.win !== null;
  $("desfazer").disabled = !minha || !antes || S.win !== null;
  $("passar").disabled = !minha || S.win !== null || emXeque(S,0);
  anima();
}
function anima(){
  const a = S.anim; S.anim = null;
  const c = $("tabuleiro").children;
  if(!a || !c?.length) return;
  if(a.dead){
    const alvo = c[a.dead.at];
    for(let k=0;k<10;k++){
      const q = document.createElement("i"), ang = k*.63;
      q.className = "caco";
      q.style.cssText = "background:" + ["#b3261e","#f6efdc","#1f3a68","#d9a62e"][k%4] + ";clip-path:polygon(50% 0,100% 80%,20% 100%);--x:" + Math.cos(ang)*140 + "%;--y:" + Math.sin(ang)*140 + "%;--r:" + k*70 + "deg";
      alvo.append(q); depois(() => q.remove?.(), 800);
    }
  }
  if(a.to === null || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const peca = c[a.to].firstChild, lado = c[0].offsetWidth + 3;
  const dx = (a.from%W - a.to%W)*lado, dy = ((a.from/W|0) - (a.to/W|0))*lado;
  peca?.animate?.([{transform:"translate("+dx+"px,"+dy+"px)"},{transform:"translate("+dx/2+"px,"+(dy/2-18)+"px) scale(1.2)",offset:.5},{transform:"none"}], {duration:420, easing:"ease-in-out"});
}

/* ---------- fim de jogo ---------- */
function acabou(){
  const venceu = S.win === 0, rodadas = (S.n/2|0)+1, perdas = S.grave[0].length;
  const estrelas = venceu ? 1 + (perdas <= 5) + (rodadas <= 20) : 0;
  let premio = [];
  if(fase !== null && venceu){
    if(!P0.estrelas[fase]) premio = FASES[fase].premio;
    P0.estrelas[fase] = Math.max(P0.estrelas[fase] || 0, estrelas); grava();
  }
  let confete = "";
  if(venceu) for(let k=0;k<30;k++) confete += '<i class="confete" style="left:' + (k*37%100) + '%;background:' + ["#f4a7b9","#fbd0d9","#fff1f3"][k%3] + ';animation-delay:' + (k%9)/4 + 's"></i>';
  const f = $("fx"); f.onclick = null; f.hidden = false;
  f.innerHTML = confete + "<h2>Fim de jogo</h2><h2>" + (venceu ? "Vitória!" : "Derrota") + "</h2>" + (venceu && fase !== null ? "<h2>" + "★".repeat(estrelas) + "☆".repeat(3-estrelas) + "</h2>" : "") + "<p>" + (S.hist.some(e => e.k === "mate") ? "Xeque-mate no " : "Caiu o ") + (venceu ? "Rei rival" : "seu Rei") + " na rodada " + rodadas + ".</p>";
  premio.forEach(x => {
    const d = document.createElement("div");
    d.innerHTML = "<p>Você ganhou: <b>" + (CRIATURAS[x]?.nome || CARTAS[x][0]) + "</b></p>" + (CRIATURAS[x] ? img(x).replace("<img","<img style='width:130px'") : '<span class="carta ' + LOOK[x][0] + '">' + cartaHTML(x) + "</span>");
    f.append(d);
  });
  el(f,"Ver estratégias",() => { f.hidden = true; $("resumo").scrollIntoView?.({behavior:"smooth"}); });
  if(fase !== null) el(f, venceu ? "Voltar à trilha" : "Tentar de novo", () => venceu ? mapa() : preparar(fase), "principal");
  else el(f,"Jogar de novo",() => preparar(null),"principal");
  resumo(); desenha();
}
function resumo(){
  const w = S.win, cartas = s => S.hist.filter(e => e.k === "carta" && e.side === s), mortes = d => S.hist.filter(e => e.k === "morte" && e.dono === d);
  const fim = S.hist.find(e => e.k === "mate" || (e.k === "morte" && e.alvo === "leao")), t = [];
  const pts = s => mortes(1-s).reduce((a,e) => a + (e.alvo === "leao" ? 0 : valor(e.alvo)), 0);
  if(fim && CRIATURAS[fim.by]) t.push((fim.k === "mate" ? "Xeque-mate dado por " : "Golpe final: ") + CRIATURAS[fim.by].nome + ".");
  t.push("Pontos capturados pelo vencedor: " + pts(w) + " contra " + pts(1-w) + ".");
  const cont = {}; S.hist.forEach(e => { if(e.k === "morte" && e.dono !== w && CRIATURAS[e.by]) cont[e.by] = (cont[e.by]||0)+1; });
  const top = Object.entries(cont).sort((a,b) => b[1]-a[1])[0];
  if(top && top[1] > 1) t.push("Peça decisiva: " + CRIATURAS[top[0]].nome + ", com " + top[1] + " capturas.");
  const melhor = cartas(w).filter(e => e.saldo > 0).sort((a,b) => b.saldo-a.saldo)[0];
  if(melhor) t.push("Carta de maior impacto: " + CARTAS[melhor.c][0] + " na rodada " + melhor.r + ".");
  if(!cartas(w).length) t.push("Vitória sem usar cartas.");
  const li = c => c.length ? "<ul>" + c.map(e => "<li>Rodada " + e.r + ": " + CARTAS[e.c][0] + "</li>").join("") + "</ul>" : "<p>Nenhuma.</p>";
  $("resumo").innerHTML = "<h3>Como a partida foi vencida</h3><ul>" + t.map(x => "<li>" + x + "</li>").join("") + "</ul><h3>Cartas do vencedor</h3>" + li(cartas(w)) + "<h3>Cartas do derrotado</h3>" + li(cartas(1-w));
  $("resumo").hidden = false;
}

/* ---------- álbum e tutorial ---------- */
function album(){
  tudo = false; tela("album");
  const g = $("colecao"); g.textContent = "";
  const tc = liberado("criaturas"), tk = liberado("cartas");
  Object.keys(CRIATURAS).forEach(t => {
    const tem = CRIATURAS[t].fixo || tc.has(t);
    const d = document.createElement("div"); d.className = "bicho" + (tem ? "" : " trancado");
    d.innerHTML = tem ? fichaHTML(t) + "<i>“" + CRIATURAS[t].frase + "”</i>" : img(t) + "<b>" + CRIATURAS[t].nome + "</b><span class='mut'>Ganhe na trilha</span>";
    g.append(d);
  });
  Object.keys(CARTAS).forEach(k => {
    const d = document.createElement("div"); d.className = "carta " + LOOK[k][0] + (tk.has(k) ? "" : " nao"); d.innerHTML = cartaHTML(k); g.append(d);
  });
}
const TUT = [
  ["O objetivo","Dê xeque-mate no Leão rival. Xeque é quando o Rei está sob ataque: você precisa sair dele mexendo o Rei, bloqueando, capturando o atacante ou usando uma carta.",["leao"]],
  ["Seu turno","Use no máximo uma carta, depois toque numa peça e numa casa marcada com o cristal dourado.",["lobo"]],
  ["Seu time","Leão e Dragão são fixos. Você escolhe mais 4 criaturas com até 18 pontos.",["dragao","leao"]],
  ["Dons","Cada criatura anda de um jeito e tem um dom. Toque numa peça para ler, inclusive as do rival.",["golem","serpente"]],
  ["Cartas","Você ganha 1 de energia e compra 1 carta por turno. O número no círculo é o custo.",["coruja"]],
  ["A trilha","Vença fases para liberar criaturas e cartas. No Bosque há dica, desfazer e aviso de peça ameaçada.",["fenix"]]
];
function tutorial(n){
  const t = $("tut");
  if(n < 0 || n >= TUT.length){ t.hidden = true; P0.visto = 1; grava(); return; }
  t.hidden = false;
  t.innerHTML = "<div class='quadro'><small>Passo " + (n+1) + " de " + TUT.length + "</small><h2>" + TUT[n][0] + "</h2><div>" + TUT[n][2].map(img).join("") + "</div><p>" + TUT[n][1] + "</p><div class='linha' id='tnav' style='justify-content:space-between'></div></div>";
  el($("tnav"), n ? "Voltar" : "Pular", () => tutorial(n ? n-1 : -1));
  el($("tnav"), n === TUT.length-1 ? "Entendi" : "Próximo", () => tutorial(n+1), "principal");
}

/* ---------- botões ---------- */
$("herois").innerHTML = img("dragao") + img("leao");
$("irTrilha").onclick = mapa;
$("irLivre").onclick = () => preparar(null);
$("irAlbum").onclick = album;
$("ajuda").onclick = () => tutorial(0);
$("lutar").onclick = comecar;
$("tudo").onchange = e => { tudo = e.target.checked; montaPreparo(); };
document.querySelectorAll?.(".voltar").forEach(b => b.onclick = () => { if(!$("preparo").hidden && fase !== null) return mapa(); tudo = false; $("tudo").checked = false; tela("inicio"); });
$("sair").onclick = () => fase === null ? tela("inicio") : mapa();
$("passar").onclick = () => { if(!ocupado && S.win === null && !emXeque(S,0)){ S.log = "Vez passada."; endTurn(S); seguir(); } };
$("dica").onclick = () => {
  const r = best(S); if(!r){ S.log = "Só uma carta salva o Rei agora."; return desenha(); }
  sugestao = r.m; card = step = sel = null; ficha = S.b[r.m.from].type;
  S.log = "Dica: mova " + CRIATURAS[ficha].nome + " para a casa que está piscando."; desenha();
};
$("desfazer").onclick = () => { if(antes && !ocupado){ S = antes; antes = null; sel = card = step = sugestao = null; S.log = "Jogada desfeita."; desenha(); } };
let convite;
window.addEventListener?.("beforeinstallprompt", e => { e.preventDefault(); convite = e; $("instalar").hidden = false; });
$("instalar").onclick = () => { convite?.prompt(); $("instalar").hidden = true; };
/* o botão do APK só aparece quando o arquivo existe no site */
if(location.protocol?.startsWith("http")) fetch("reino-arcano.apk",{method:"HEAD"}).then(r => { $("apk").hidden = !r.ok; }).catch(() => {});
tela("inicio");
if(!P0.visto) tutorial(0);
