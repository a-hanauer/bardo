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
  // paint recebe a lista a cada resposta: primeiro o que já se conhece, depois o português, depois o inglês
  async function search(text, paint) {
    const mine = ++turn, list = words(text), found = {}; near(text).forEach(c => { found[c.n] = c; });
    const start = c => flat(c.p || '').startsWith(list[0]) || flat(c.n).startsWith(list[0]), show = state => paint(Object.values(found).sort((a, b) => start(b) - start(a)).slice(0, 8), state);
    if (list.join('').length < 3) return show('short'); show('busy');
    await new Promise(ok => setTimeout(ok, 350)); if (mine !== turn) return;
    let fail = false;
    for (const q of [`is:commander lang:pt ${list.map(w => `name:/${loose(w)}/`).join(' ')}`, `is:commander lang:en ${list.map(w => `"${w}"`).join(' ')}`]) {
      try { const got = await ask(q); if (mine !== turn) return; got.forEach(c => { const old = found[c.n]; found[c.n] = { ...c, p: c.p || (old || {}).p || (known[c.n] || {}).p }; }); } catch (e) { fail = true; }
      if (mine !== turn) return; if (Object.keys(found).length) show('busy');
    }
    show(fail && !Object.keys(found).length ? 'offline' : 'done');
  }
  const pack = c => c.p ? c.n + '|' + c.p : c.n, read = t => { const [n, p] = String(t).split('|'); return { n, p: p || (known[n] || {}).p, c: (known[n] || {}).c }; };
  // Na tela vai sempre o nome inteiro, em inglês: há várias versões do mesmo personagem. O português só ajuda a achar a carta
  const typed = t => { const n = t.trim().replace(/\|/g, ' '), hit = Object.keys(known).find(k => flat(k) === flat(n) || flat(known[k].p || '') === flat(n)); return hit ? card(hit) : { n }; };
  return { search, keep, pack, read, typed, stop: () => { turn++; }, named: list => (list || []).map(t => read(t).n).join(' + ') };
})();
