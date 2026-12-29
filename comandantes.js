/* Comandantes: busca em português e em inglês, com ou sem acento, no Scryfall. O que já apareceu fica guardado no aparelho e funciona sem internet.
   Uma carta é { n: nome em inglês, p: nome em português (se houver), c: identidade de cor }. Nas partidas ela vai como texto, 'inglês' ou 'inglês|português'. */
const Cartas = (() => {
  const API = 'https://api.scryfall.com/cards/search?unique=cards&q=', KEY = 'bardo.cards', MAX = 400;
  const known = readKey(KEY) || {}, asked = {}; let turn = 0, last = 0;
  const flat = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), words = t => flat(t).replace(/[^a-z0-9 '-]/g, ' ').split(/[\s-]+/).filter(Boolean).slice(0, 6);
  const keep = list => {
    list.forEach(c => { const old = known[c.n] || {}; delete known[c.n]; known[c.n] = { p: c.p || old.p, c: c.c || old.c }; }); // o mais recente vai para o fim
    Object.keys(known).slice(0, -MAX).forEach(k => delete known[k]);
    try { localStorage.setItem(KEY, JSON.stringify(known)); } catch (e) { /* segue em memória */ }
  };
  const card = n => ({ n, ...known[n] });
  const fits = (c, list) => { const all = flat(c.n + ' ' + (c.p || '')); return list.every(w => all.includes(w)); };
  const near = text => { const list = words(text); return list.length ? Object.keys(known).map(card).filter(c => fits(c, list)).reverse() : []; };
  // Quem digita "barao" espera achar "Barão"
  const loose = w => w.replace(/[aeiouc]/g, x => ({ a: '[aáàâã]', e: '[eéê]', i: '[ií]', o: '[oóôõ]', u: '[uúü]', c: '[cç]' })[x]);
  async function ask(q) {
    if (asked[q]) return asked[q];
    const wait = last + 550 - Date.now(); if (wait > 0) await new Promise(ok => setTimeout(ok, wait)); // o Scryfall pede no máximo duas buscas por segundo
    last = Date.now();
    const r = await fetch(API + encodeURIComponent(q)); if (r.status === 404) return (asked[q] = []); if (!r.ok) throw new Error('http ' + r.status);
    const front = t => String(t || '').split(' // ')[0].slice(0, 60);
    return (asked[q] = ((await r.json()).data || []).slice(0, 40).map(x => ({ n: front(x.name), p: x.lang === 'pt' ? front(x.printed_name || ((x.card_faces || [])[0] || {}).printed_name) || undefined : undefined, c: (x.color_identity || []).join('') })));
  }
  // Em inglês vai name:palavra, sem aspas: entre aspas o Scryfall exige o acento, e quem digita "dain" não acharia "Dáin"
  // paint recebe a lista a cada resposta: primeiro o que já se conhece, depois o português, depois o inglês
  async function search(text, paint) {
    const mine = ++turn, list = words(text), found = {}; near(text).forEach(c => { found[c.n] = c; });
    const start = c => flat(c.p || '').startsWith(list[0]) || flat(c.n).startsWith(list[0]), show = state => paint(Object.values(found).sort((a, b) => start(b) - start(a)).slice(0, 20), state);
    if (list.join('').length < 3) return show('short'); show('busy');
    await new Promise(ok => setTimeout(ok, 350)); if (mine !== turn) return;
    let fail = false;
    for (const q of [`is:commander lang:pt ${list.map(w => `name:/${loose(w)}/`).join(' ')}`, `is:commander lang:en ${list.map(w => `name:${w}`).join(' ')}`].slice(LANG === 'en' ? 1 : 0)) {
      try { const got = await ask(q); if (mine !== turn) return; got.forEach(c => { const old = found[c.n]; found[c.n] = { ...c, p: c.p || (old || {}).p || (known[c.n] || {}).p }; }); } catch (e) { fail = true; }
      if (mine !== turn) return; if (Object.keys(found).length) show('busy');
    }
    show(fail && !Object.keys(found).length ? 'offline' : 'done');
  }
  const pack = c => c.p ? c.n + '|' + c.p : c.n, read = t => { const [n, p] = String(t).split('|'); return { n, p: p || (known[n] || {}).p, c: (known[n] || {}).c }; };
  // Na tela vai sempre o nome inteiro, em inglês: há várias versões do mesmo personagem. O português só ajuda a achar a carta
  const typed = t => { const n = t.trim().replace(/\|/g, ' '), hit = Object.keys(known).find(k => flat(k) === flat(n) || flat(known[k].p || '') === flat(n)); return hit ? card(hit) : { n }; };
  // Cor das cartas que este aparelho ainda não viu, como as escolhidas em outro celular. Avisa quando chegar
  const sought = new Set();
  async function learn(texts, done) {
    const miss = [...new Set(texts.map(t => read(t).n))].filter(n => (known[n] || {}).c === undefined && !sought.has(n)).slice(0, 75); if (!miss.length) return;
    miss.forEach(n => sought.add(n));
    try {
      const r = await fetch('https://api.scryfall.com/cards/collection', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifiers: miss.map(name => ({ name })) }) }); if (!r.ok) throw new Error('http ' + r.status);
      const got = ((await r.json()).data || []).map(x => ({ n: String(x.name).split(' // ')[0].slice(0, 60), c: (x.color_identity || []).join('') })); if (got.length) { keep(got); done(); }
    } catch (e) { miss.forEach(n => sought.delete(n)); } // sem internet: tenta na próxima vez
  }
  return { search, learn, keep, pack, read, typed, stop: () => { turn++; }, named: list => (list || []).map(t => read(t).n).join(' + ') };
})();

/* Os decks de cada jogador. A lista nasce das partidas; a ficha guarda só o que foi dito à mão: { c: um ou dois comandantes, t: quando, off: removido }.
   Deck removido sai da hora de escolher e continua nas estatísticas. Se voltar a jogar depois disso, volta sozinho. Os de quem usa o aparelho somam todos os grupos. */
const Decks = {
  key: list => list.map(t => t.split('|')[0]).sort().join('+'),
  clean: x => (Array.isArray(x) ? x : []).filter(d => d && Array.isArray(d.c)).slice(0, 60).map(d => ({ c: d.c.slice(0, 2).map(c => String(c).slice(0, 125)).filter(Boolean), t: Number.isFinite(d.t) ? d.t : 0, ...(d.off ? { off: 1 } : {}) })).filter(d => d.c.length),
  // Duas fichas da mesma pessoa: de cada deck fica o que foi dito por último
  mix(...lists) { const box = {}; lists.flatMap(l => l || []).forEach(d => { const k = this.key(d.c); if (!box[k] || d.t > box[k].t) box[k] = d; }); return Object.values(box); },
  mine: p => !!Grupos.self && (Grupo.me() || {}).id === p.id,
  said(p) { return (this.mine(p) ? Grupos.self.decks : p.decks) || []; },
  of(id) {
    const p = id && Grupo.real(id), box = {}; if (!p) return [];
    (this.mine(p) ? Object.values(Grupos.all) : [Grupo]).forEach(g => {
      const who = g === Grupo ? p : g.me(); if (!who) return;
      g.list().forEach(m => { const i = m.ids.findIndex(x => x && (g.real(x) || {}).id === who.id), c = (m.cmds || [])[i] || []; if (i < 0 || !c.length) return;
        const k = this.key(c), d = box[k] = box[k] || { games: 0, wins: 0, t: 0 }; d.games++; if (m.winner === i) d.wins++; if (m.t >= d.t) { d.t = m.t; d.c = c; } });
    });
    this.said(p).forEach(s => { const k = this.key(s.c), d = box[k]; if (!d) box[k] = { games: 0, wins: 0, ...s }; else if (s.t > d.t) { d.t = s.t; if (s.off) d.off = 1; } });
    return Object.values(box).sort((a, b) => b.t - a.t);
  },
  // Todos os decks de uma lista de partidas, de quem quer que seja
  rank(list) {
    const box = {}; list.forEach(g => g.ids.forEach((raw, i) => { const p = raw && Grupo.real(raw), c = (g.cmds || [])[i] || []; if (!p || p.gone || !c.length) return; const k = p.id + this.key(c), d = box[k] = box[k] || { p, c, games: 0, wins: 0 }; d.games++; if (g.winner === i) d.wins++; }));
    return Object.values(box).sort((a, b) => b.wins - a.wins || a.games - b.games || Cartas.named(a.c).localeCompare(Cartas.named(b.c)));
  },
  // A ficha de um deck: resultados, contra quem perde e como cai. O de quem usa o aparelho soma todos os grupos
  file(id, c) {
    const p = Grupo.real(id), key = this.key(c), out = { games: 0, wins: 0, ms: 0, sum: 0, placed: 0, best: 0, foes: {}, falls: { c: 0, p: 0, v: 0 }, list: [] }; let streak = 0;
    (this.mine(p) ? Object.values(Grupos.all) : [Grupo]).forEach(g => { const who = g === Grupo ? p : g.me(); if (who) g.list().forEach(m => { const i = m.ids.findIndex(x => x && (g.real(x) || {}).id === who.id), mine = (m.cmds || [])[i] || []; if (i >= 0 && this.key(mine) === key) out.list.push([m, i, g]); }); });
    out.list.sort((a, b) => a[0].t - b[0].t).forEach(([m, i, g]) => {
      const at = g.places(m), won = m.winner === i, fall = (m.outs || []).find(o => o[0] === i); out.games++; out.ms += m.ms; if (won) { out.wins++; out.best = Math.max(out.best, ++streak); } else streak = 0; if (at) { out.sum += at[i]; out.placed++; } if (fall && !won) out.falls[fall[1]]++;
      m.names.forEach((n, j) => {
        if (j === i) return; const cmd = (m.cmds || [])[j] || [], q = m.ids[j] && g.real(m.ids[j]), who = q ? q.name : n, k = this.key(cmd) + '/' + who, f = out.foes[k] = out.foes[k] || { c: cmd, who, color: m.colors[j], ahead: 0, behind: 0 };
        const a = at ? at[i] : won ? 1 : 2, b = at ? at[j] : m.winner === j ? 1 : 2; f.color = m.colors[j]; if (a < b) f.ahead++; else if (a > b) f.behind++;
      });
    });
    return out;
  },
  ready(id) { return this.sort(this.of(id).filter(d => !d.off)).map(d => d.c); },
  /* ---- a ordem das listas ---- */
  ORDERS: { t: tr`Recentes`, n: tr`Nome`, c: tr`Cor`, w: tr`Vitórias` },
  order() { return this.ORDERS[cfg.deckSort] ? cfg.deckSort : 't'; },
  turn() { const all = Object.keys(this.ORDERS); cfg.deckSort = all[(all.indexOf(this.order()) + 1) % all.length]; saveCfg(); },
  // Cor: primeiro as de uma cor, na ordem do Magic, depois as de duas, e assim por diante; incolores e desconhecidas no fim
  hue(c) { const id = c.map(t => Cartas.read(t).c || '').join(''), has = [...'WUBRG'].map((k, i) => id.includes(k) ? i : '').join(''); return has ? has.length + has : '9'; },
  sort(list) {
    const by = this.order(), name = d => Cartas.named(d.c), abc = (a, b) => name(a).localeCompare(name(b));
    return [...list].sort({ t: (a, b) => b.t - a.t, n: abc, c: (a, b) => this.hue(a.c).localeCompare(this.hue(b.c)) || abc(a, b), w: (a, b) => b.wins - a.wins || b.games - a.games || abc(a, b) }[by]);
  },
  // off: true remove, false põe de volta, null esquece o que foi dito
  say(id, c, off) {
    const p = Grupo.real(id), k = this.key(c), rest = this.said(p).filter(s => this.key(s.c) !== k), decks = (off === null ? rest : [...rest, { c, t: Date.now(), ...(off ? { off: 1 } : {}) }]).slice(-60);
    if (this.mine(p)) Grupos.setSelf({ decks }); else Grupo.edit(p.id, { decks });
  }
};
