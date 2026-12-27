/* Computador. Ele joga com as mesmas regras, energia e cartas que você. */
const sim = s => structuredClone({...s, hist:[], fx:null});
function ranked(s,ruido){
  const me = s.turn, out = [];
  for(const m of todasLegais(s)){
    const a = sim(s); move(a,m);
    let v;
    if(a.win !== null) v = a.win === me ? 1e4 : -1e4;
    else if(emXeque(a,a.turn) && !temSaida(a)) v = 1e4;
    else {
      const base = material(a,me); v = base;
      for(const r of todas(a)){
        const t = a.b[r.to];
        if(t && !t.shield) v = Math.min(v, base + (t.side === me ? -1 : 1)*valor(t.type));
      }
      if(emXeque(a,a.turn)) v += .6;
      v += Math.random()*ruido + (s.b[m.from].type === "lobo" ? .15 : 0) + ((m.to/W|0)-(m.from/W|0))*(me ? .05 : -.05);
    }
    out.push({m,v,a});
  }
  return out.sort((x,y) => y.v - x.v);
}
const best = s => ranked(s,.4)[0] || null;
function choose(s,nivel){
  if(nivel === 0) return ranked(s,7)[0] || null;
  const lista = ranked(s,.4);
  if(nivel === 1 || !lista.length || lista[0].v >= 1e4) return lista[0] || null;
  const me = s.turn; let top = null;
  for(const c of lista.slice(0,7)){
    let v = c.v;
    if(c.a.win === null){
      const resposta = best(c.a);
      if(resposta){
        const b = resposta.a;
        if(b.win !== null) v = b.win === me ? 1e4 : -1e4;
        else { const prox = best(b); v = .4*c.v + .6*(prox ? prox.v : material(b,me)); }
      }
    }
    if(!top || v > top.v) top = {m:c.m, v};
  }
  return top;
}
function aiCard(s,nivel){
  const me = s.turn;
  const preso = emXeque(s,me) && !todasLegais(s).length;
  if(!preso && nivel === 0 && Math.random() < .6) return null;
  if(!preso && s.hand[me].includes("roubo") && canPlay(s,"roubo")){
    const o = [...s.hand[1-me]].sort((a,b) => CARTAS[b][1]-CARTAS[a][1])[0];
    cast(s,"roubo",null,o); return "roubo";
  }
  const base = best(s); let pick = null, score = (base ? base.v : -1e3) + 1.5;
  for(const c of new Set(s.hand[me])){
    if(c === "oraculo" || c === "roubo" || !canPlay(s,c)) continue;
    let opts = opcoes(s,c);
    if(c === "meta") opts = opts.filter(([,t]) => ["golem","grifo","unicornio"].includes(t));
    if(preso) opts = opcoes(s,c);
    for(const [i,o] of opts){
      const a = sim(s); cast(a,c,i,o);
      const r = best(a);
      if(!r && emXeque(a,me)) continue;
      let v = r ? r.v : -500;
      if(c === "sombras" && a.b[i].type === "leao") v += .3;
      if(v > score || (preso && !pick)){ score = v; pick = [c,i,o]; }
    }
  }
  if(pick) cast(s,...pick);
  return pick ? pick[0] : null;
}
