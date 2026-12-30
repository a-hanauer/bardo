/* A parte musical da mesa: o tema de cada jogador, a corda que arrebenta, a lira na espera e a canção em vídeo */

// A frase de cada lugar: a que a pessoa compôs no perfil, ou a do assento
const manaOf = i => [...new Set(seatCards(i).flatMap(t => [...(Cartas.read(t).c || '')]))].join('');
const withBeat = p => p.beat ? Object.assign([...p.tune], { score: p.beat }) : p.tune;
const themeOf = i => { const p = Grupos.all[matchSpace()].find(rawName(i)); return p && p.tune ? withBeat(p) : PHRASES[i]; };
// Alguém por um fio: a música da mesa escurece
const gloomy = () => totals().some(p => !p.out && danger(p).level > 0);
const champion = () => state.result && state.result.at === state.events.length ? state.result.winner : alive().length === 1 ? alive()[0] : -1;
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// O que a trilha precisa saber da mesa: a voz de cada um sai das cores do comandante, e os temas, do perfil
const seats = () => panels.map((_, i) => i);
Som.table = () => ({ who: Trilha.cast(seats().map(manaOf), Som.seed), tunes: seats().map(themeOf) });
Som.seat = i => side(i);
// A partida como história: cada jogada da Pauta com a vida de todos depois dela
function storyline() {
  const keep = viewAt, list = cordEvents().filter(k => !state.events[k].undone).map(k => {
    const e = state.events[k], n = e.type === 'life' ? e.n : -(e.n || 0); viewAt = k; const dark = gloomy(), all = totals(), left = alive().length; viewAt = keep;
    return { k, p: e.p, from: e.type === 'cmd' ? e.from : undefined, n, at: e.t, dark, alive: left, poison: Math.max(0, ...all.map(p => p.poison || 0)), lives: all.map(p => p.out ? null : p.life), kind: isOut(e) ? 'out' : e.type === 'group' && e.n >= 3 ? 'all' : Math.abs(n) >= (e.type === 'cmd' ? 5 : 7) ? 'key' : 'small' };
  });
  viewAt = keep; return list;
}
Som.tale = p => { const t = state.live || state.result ? Trilha.read(storyline(), p, Som.seed, state.start, seats().map(manaOf)) : {}; return { style: t.style, end: t.end, voice: Som.table().who[p].voice }; };
// A partida como música: as jogadas da Pauta viram compassos (trilha.js; sem as gravações, musica.js)
function songOf(limit) {
  const make = Som.set().rec && Som.wake() && Som.rec() && Gravado.ready() ? Trilha : Musica;
  return make.write({ moves: storyline(), colors: seats().map(manaOf), tunes: seats().map(themeOf), sides: seats().map(side), winner: champion(), scale: Som.scale, seed: Math.floor(began() / 1000), limit, start: state.start });
}
// A música acompanha a mesa a cada mudança (trilha.js)
// Quanto a mesa já sofreu, de 0 a 1: o dano somado, e quem está mais perto do fim
function pressure(now, left) {
  const S = state.start, lost = now.players.reduce((a, p) => a + (p.out ? S : Math.max(0, S - p.life)), 0) / (S * Math.max(1, state.count - 1)), low = 1 - Math.min(...left.map(i => now.players[i].life), S) / S;
  return Math.max(0, Math.min(1, .7 * lost + .5 * low));
}
// Quem está na frente, sem empate
const ahead = (now, left) => { const top = Math.max(...left.map(i => now.players[i].life)), who = left.filter(i => now.players[i].life === top); return who.length === 1 ? who[0] : -1; };
Som.ready = () => { if (state.live && !opening) mood(situation()); };
function mood(now) {
  if (!Som.set() || !Som.set().rec) return Trilha.stop(2);
  const risk = now.players.map(p => danger(p)), level = Math.max(0, ...risk.map((d, i) => now.players[i].out ? 0 : d.level)), left = alive(), T = Som.table(), done = state.events.filter(e => !e.undone);
  let weak = -1; left.forEach(i => { if (risk[i].level === level && level && (weak < 0 || now.players[i].life < now.players[weak].life)) weak = i; });
  Trilha.tense({ on: !!(state.live && !opening && !visiting && viewAt === null && cfg.sound > 0 && Som.rec() && Gravado.ready() && left.length > 1 && !(state.waiting && !state.events.length) && !(state.result && state.result.at === state.events.length)), level, duel: state.count > 2 && left.length === 2, rise: pressure(now, left), lead: ahead(now, left), hurt: now.players.some(p => p.life < state.start), weak, pair: left, out: state.count - left.length,
    key: now.players.map(p => p.life + '/' + p.poison + '/' + p.cmd.flat().join()).join('|'), count: done.length, seed: Som.seed, style: () => Trilha.read(storyline(), -1, Som.seed, state.start, seats().map(manaOf)).style, who: T.who, tunes: T.tunes, sides: seats().map(side) });
}

/* ---------- A corda que arrebenta ---------- */
const snapping = new Set(); // cordas que ainda vão arrebentar, junto com a segunda batida do acorde
const curl = (len, amp) => Array.from({ length: 13 }, (_, k) => { const t = k / 12; return [len * t, amp * Math.sin(t * 9) * Math.sqrt(t)]; }); // a ponta solta, enrolada
function snapCord(i) {
  if (!cfg.cord || still()) return;
  snapping.add(i);
  setTimeout(() => {
    snapping.delete(i); if (!path || !totals()[i].out) return drawCord();
    drawCord();
    const end = path.ends && path.ends[i]; if (end === undefined) return;
    const y = path.axis === 'y', u = unit, far = (path.back ? path.from + 10 * u : path.to - 10 * u) - path.from, a = end - path.from, lane = laneAt(i), t0 = performance.now(), time = 780;
    cord.insertAdjacentHTML('beforeend', `<svg class="whip"><path stroke="${color(i)}" stroke-width="${2 * u}"/></svg>`);
    const line = $('.whip path', cord), svg = line.parentNode;
    const frame = now => {
      const t = Math.min(1, (now - t0) / time); if (!svg.isConnected) return; if (t === 1) return svg.remove();
      const free = a + (far - a) * (1 - Math.pow(1 - t, 2.2)), pts = [];
      for (let k = 0; k <= 26; k++) { const s = k / 26, d = free + (far - free) * s, w = 11 * u * (1 - s) * (1 - t * .6) * Math.sin(s * 11 - t * 26); pts.push(y ? `${(lane + w).toFixed(1)} ${d.toFixed(1)}` : `${d.toFixed(1)} ${(lane + w).toFixed(1)}`); }
      line.setAttribute('d', 'M' + pts.join('L')); svg.style.opacity = 1 - t * t * .8; requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }, SNAP * 1000);
}

/* ---------- Enquanto ninguém joga, a Pauta é um instrumento: cada corda toca o tema do seu dono ---------- */
let strum = null;
function strumAt(e) {
  const y = path.axis === 'y', u = unit, across = ((y ? e.clientX : e.clientY) - path.cross) / u + (path.order.length - 1) * laneGap() / 2, d = (y ? e.clientY : e.clientX) - path.from;
  const n = Math.max(0, Math.min(path.order.length - 1, Math.round(across / laneGap()))), p = path.order[n], k = Math.max(0, Math.min(4, Math.floor(5 * (path.back ? path.to - path.from - d : d) / (path.to - path.from))));
  if (strum.p === p && strum.k === k) return;
  // Um gesto rápido pula cordas: soam todas as do caminho
  const from = strum.n === undefined ? n : strum.n, way = Math.sign(n - from), run = []; for (let m = from + way; way && m !== n; m += way) run.push(m); run.push(n);
  run.forEach((m, j) => { const q = path.order[m]; Som.pluck(themeOf(q)[k], j * .03, .6, side(q)); const s = cord.querySelectorAll('u')[m]; s.classList.remove('hum'); void s.offsetWidth; s.classList.add('hum'); });
  Object.assign(strum, { p, k, n });
}
const canStrum = () => path && !cordEvents().length;
function bindSong() { // chamada pelo app quando a mesa já existe
  Som.phrase = themeOf;
  cord.addEventListener('pointerdown', e => { if (!canStrum() || strum) return; Som.wake(); strum = { id: e.pointerId }; try { cord.setPointerCapture(e.pointerId); } catch (err) { /* ponteiro já solto */ } strumAt(e); });
  cord.addEventListener('pointermove', e => { if (strum && strum.id === e.pointerId && canStrum()) strumAt(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => cord.addEventListener(t, e => { if (strum && strum.id === e.pointerId) strum = null; }));
}

/* ---------- Compor o próprio tema: uma pauta de quatro batidas, com contratempo e até duas notas juntas ---------- */
const miniTune = (p, c) => `<svg class="miniTune" viewBox="0 0 52 24" aria-hidden="true">${Trilha.score(withBeat(p)).map(([at, d]) => `<circle cx="${4 + at * 6.2}" cy="${21 - d * 1.500}" r="2.700" fill="${c}"/>`).join('')}</svg>`;
const SINGER = { violino: tr`o violino`, trompas: tr`a trompa`, cellos: tr`o violoncelo`, oboe: tr`o oboé`, flauta: tr`a flauta`, alaude: tr`o alaúde`, clarineta: tr`a clarineta`, trompete: tr`o trompete` };
function themePage(id, back) {
  const p = Grupo.real(id), me = (Grupo.me() || {}).id === p.id, W = 340, H = 304, X = c => 40 + c * 37, Y = d => H - 36 - d * 19, NOTES = ['1', 'e', '2', 'e', '3', 'e', '4', 'e'];
  const hold = to => me ? Grupos.setSelf(to) : Grupo.edit(p.id, to); // o tema de quem usa o aparelho é parte do perfil
  const deck = Decks.of(p.id).filter(d => d.c && d.c.some(t => Cartas.read(t).c)).sort((a, b) => b.games - a.games)[0], voice = Trilha.cast([deck ? deck.c.map(t => Cartas.read(t).c || '').join('') : ''], 1)[0].voice;
  let notes = p.tune ? Trilha.score(withBeat(p)).map(x => [x[0], x[1]]) : [], timers = [], cursor = null;
  const el = screen({ title: me ? tr`Meu tema` : tr`Tema de ${esc(p.name)}`, tint: p.color, upright: true, back: () => { timers.forEach(clearTimeout); back(); }, body: `<p>${tr`Toque na pauta para pôr uma nota, arraste para mudar e toque nela para tirar. Cabem duas ao mesmo tempo.`}</p>
    <svg class="loom" viewBox="0 0 ${W} ${H}" role="application" tabindex="0" aria-label="${tr`Pauta do tema. Setas movem, Enter põe ou tira a nota`}">
      ${NOTES.map((n, c) => `${c % 2 ? '' : `<rect class="beat" x="${X(c) - 18}" y="22" width="37" height="${H - 44}" rx="8"/>`}<text class="count${c % 2 ? ' off' : ''}" x="${X(c)}" y="16">${n}</text>`).join('')}<rect class="head" x="0" y="22" width="37" height="${H - 44}" rx="8"/>
      ${[2, 4, 6, 8, 10].map(d => `<path class="staff" d="M14 ${Y(d)}H${W - 10}"/>`).join('')}<g class="notes"></g></svg>
    ${cfg.sound ? '' : `<p role="status">${tr`A trilha sonora está desligada. Ligue em Ajustes para ouvir.`}</p>`}
    <div class="pairBtns trio"><button class="sweep" data-act="play">${icon('play')}${tr`Ouvir`}</button><button class="sweep" data-act="win">${icon('flag')}${tr`Vitória`}</button><button class="sweep" data-act="dice">${icon('dice')}${tr`Sortear`}</button></div>
    <p>${tr`Na orquestra, o tema marca ${me ? tr`a sua vida, abre a sua vez e se despede se você cai` : tr`a vida, abre a vez e se despede de quem cai`}. Na vitória, todos os instrumentos o tocam.${deck ? tr` Com ${esc(Cartas.named(deck.c))}, quem costuma cantar é ${SINGER[voice]}.` : tr` As cores do comandante escolhem quem canta.`}`}</p>`,
    foot: `<button class="wide" data-act="done">${tr`Pronto`}</button><div class="minor"><button data-act="none" data-sure="${tr`Apagar o tema?`}" data-why="${tr`Volta a valer a frase sorteada pelo Bardo.`}" data-yes="${tr`Apagar`}">${tr`Apagar o tema`}</button></div>` }, b => {
    const act = b.dataset.act;
    if (act === 'dice') { if (!Som.wake()) { /* sem som, só escreve */ } chance(); keepIt(); draw(); return listen(); }
    if (act === 'play') return notes.length ? listen() : undefined;
    if (act === 'win') { if (!notes.length) return; const keep = Som.phrase, tale = Som.tale, mine = now(); still2(); Som.phrase = () => mine; Som.tale = () => ({ voice }); Som.hymn(0); Som.phrase = keep; Som.tale = tale; return; }
    if (act === 'none') { hold({ tune: undefined, beat: undefined }); return themePage(id, back); }
    timers.forEach(clearTimeout); back();
  });
  const loom = $('.loom', el), box = $('.notes', loom), head = $('.head', loom), now = () => Object.assign(Trilha.five(notes), { score: notes.map(n => [...n]) });
  const still2 = () => { timers.forEach(clearTimeout); timers = []; head.classList.remove('on'); };
  const listen = () => {
    still2(); Som.dark = false; if (Som.show) Som.show.stop(); const real = Som.wake() && Som.rec(), gap = (real ? Cena.PACE : .24) * 1000, row = Trilha.score(now()); if (real) Cena.theme(now(), voice); else row.forEach(([c, d, l]) => Som.pluck(d, c * gap / 1000, .75, 0, l * gap / 1000 + .3));
    for (let c = 0; c < 8; c++) timers.push(setTimeout(() => { head.setAttribute('x', X(c) - 18); head.classList.add('on'); box.querySelectorAll(`[data-c="${c}"]`).forEach(q => { q.classList.remove('live'); void q.getBoundingClientRect(); q.classList.add('live'); }); }, c * gap)); timers.push(setTimeout(() => head.classList.remove('on'), 8 * gap));
  };
  // Um começo ao acaso, mas cantável: passos curtos, tempo forte no início, e às vezes uma segunda voz no fim
  const chance = () => { const pick = l => l[random(l.length)], cols = pick([[0, 2, 3, 4, 6], [0, 1, 2, 4], [0, 3, 4, 6, 7], [0, 2, 4, 5, 6], [0, 3, 6], [0, 1, 3, 4, 6], [0, 2, 3, 5, 6]]); let d = pick([2, 3, 4, 6, 7]); notes = cols.map((c, i) => { if (i) d = Math.max(0, Math.min(12, d + pick([-3, -2, -1, 1, 2, 3, 4]))); return [c, d]; }); if (random(2)) { const [c, x] = notes[notes.length - 1]; notes.push([c, x >= 4 ? x - 4 : x + 4]); } };
  // Cada nota com a figura que o ritmo pede: cheia, vazada, com ponto ou com bandeirola; as duas de um tempo dividem a haste
  const draw = () => {
    const S = notes.length ? Trilha.score({ score: notes }) : []; let out = '';
    for (let c = 0; c < 8; c++) {
      const col = S.filter(x => x[0] === c); if (!col.length) continue; const l = col[0][2], ds = col.map(x => x[1]), hi = Math.max(...ds), lo = Math.min(...ds), up = (hi + lo) / 2 < 6, x = X(c), sx = x + (up ? 9.6 : -9.6), end = up ? Y(hi) - 46 : Y(lo) + 46, close = hi - lo === 1;
      out += `<g data-c="${c}">${[0, 12].filter(d => ds.includes(d)).map(d => `<path class="staff" d="M${x - 17} ${Y(d)}H${x + 17}"/>`).join('')}${l < 8 ? `<path class="stem" d="M${sx} ${up ? Y(lo) : Y(hi)}V${end}"/>` : ''}${l === 1 ? `<path class="stem" d="M${sx} ${end}c1 ${up ? 9 : -9} 12 ${up ? 11 : -11} 9 ${up ? 23 : -23}"/>` : ''}${ds.map(d => { const nx = x + (close && d === (up ? hi : lo) ? (up ? 19 : -19) : 0); return `<ellipse class="note${l >= 4 ? ' open' : ''}" cx="${nx}" cy="${Y(d)}" rx="${l >= 4 ? 9.4 : 10.6}" ry="${l >= 4 ? 6.8 : 8}" transform="rotate(-20 ${nx} ${Y(d)})"/>${[3, 6, 7].includes(l) ? `<circle class="dotted" cx="${nx + 16}" cy="${Y(d) - (d % 2 ? 0 : 6)}" r="2.600"/>` : ''}`; }).join('')}</g>`;
    }
    if (cursor) out += `<ellipse class="cursor" cx="${X(cursor[0])}" cy="${Y(cursor[1])}" rx="14" ry="11"/>`;
    if (!notes.length) out += `<text class="hint" x="${W / 2 + 4}" y="${Y(6) + 6}">${tr`Toque para começar`}</text>`;
    box.innerHTML = out; $('.minor', el).hidden = !notes.length;
  };
  const sound = c => { Som.dark = false; notes.filter(n => n[0] === c).forEach(n => Som.pluck(n[1], 0, .7)); };
  const keepIt = () => { const beat = notes.map(n => [...n]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (JSON.stringify(beat) === JSON.stringify(p.beat || [])) return; const to = beat.length ? { tune: Trilha.five(beat), beat } : { tune: undefined, beat: undefined }; hold(to); Object.assign(p, to); };
  const at = (c, d) => notes.findIndex(n => n[0] === c && n[1] === d), full = (c, but) => notes.filter((n, i) => n[0] === c && i !== but).length > 1;
  // Põe a nota; se o tempo já tem duas, a mais próxima vai para lá
  const put = (c, d) => { if (full(c)) { const k = notes.map((n, i) => [i, n]).filter(([, n]) => n[0] === c).sort((a, b) => Math.abs(a[1][1] - d) - Math.abs(b[1][1] - d))[0][0]; notes[k] = [c, d]; return k; } notes.push([c, d]); return notes.length - 1; };
  let held = null, grab = -1, fresh = false, moved = false;
  const spot = e => { const r = loom.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; return [Math.max(0, Math.min(7, Math.round((x - 40) / 37))), Math.max(0, Math.min(12, Math.round((H - 36 - y) / 19)))]; };
  loom.addEventListener('pointerdown', e => {
    if (held !== null) return; held = e.pointerId; still2(); Som.wake(); cursor = null; try { loom.setPointerCapture(held); } catch (err) { /* ponteiro já solto */ }
    const [c, d] = spot(e), near = notes.map((n, i) => [i, n]).filter(([, n]) => n[0] === c && Math.abs(n[1] - d) < 2).sort((a, b) => Math.abs(a[1][1] - d) - Math.abs(b[1][1] - d))[0]; moved = false; fresh = !near;
    grab = near ? near[0] : put(c, d); sound(c); draw();
  });
  loom.addEventListener('pointermove', e => { if (e.pointerId !== held || grab < 0) return; const [c, d] = spot(e), n = notes[grab]; if (n[0] === c && n[1] === d || at(c, d) >= 0 || full(c, grab)) return; if (!fresh && !moved && n[0] === c && Math.abs(n[1] - d) < 2 && !drifted(e)) return; moved = true; notes[grab] = [c, d]; sound(c); draw(); });
  let from = null; loom.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; }, true); const drifted = e => from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 9; // um toque trêmulo não arrasta
  ['pointerup', 'pointercancel'].forEach(t => loom.addEventListener(t, e => { if (e.pointerId !== held) return; held = null; if (t === 'pointerup' && !fresh && !moved && grab >= 0) notes.splice(grab, 1); grab = -1; keepIt(); draw(); }));
  loom.addEventListener('keydown', e => {
    const go = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!go && !['Enter', ' '].includes(e.key)) return; e.preventDefault(); Som.wake(); cursor = cursor || [0, 6];
    if (go) cursor = [Math.max(0, Math.min(7, cursor[0] + go[0])), Math.max(0, Math.min(12, cursor[1] + go[1]))]; else { const k = at(...cursor); if (k >= 0) notes.splice(k, 1); else { put(...cursor); sound(cursor[0]); } keepIt(); } draw();
  });
  loom.addEventListener('blur', () => { if (cursor) { cursor = null; draw(); } });
  draw();
}

/* ---------- A canção em vídeo: a partitura corre, o som é gravado junto, tudo no próprio aparelho ---------- */
const canFilm = () => !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && (window.AudioContext || window.webkitAudioContext));
// Texto com nomes coloridos no canvas; quebra a linha se não couber. Devolve a altura usada
function versesOn(g, stanzas, x, y, width, size, lead, gapY) {
  const y0 = y; g.textAlign = 'left';
  stanzas.forEach(s => {
    s.forEach(line => {
      const bits = line.map(z => typeof z === 'string' ? [z, '#EDEFD6'] : [rawName(z.i), color(z.i)]);
      let f = size; do { g.font = `600 ${f}px Bricolage,sans-serif`; f--; } while (f > 14 && bits.reduce((n, b) => n + g.measureText(b[0]).width, 0) > width);
      let at = x; bits.forEach(([t, c]) => { g.fillStyle = c; g.fillText(t, at, y); at += g.measureText(t).width; }); y += lead;
    });
    y += gapY;
  });
  return y - y0;
}
function filmPage(back) {
  const W = 720, H = 1280, n = state.count, list = cordEvents().filter(k => !state.events[k].undone), w = champion(), order = path ? path.order : panels.map((_, i) => i);
  let job = null;
  const quit = () => { if (job) job.stop(true); update(); back(); };
  const el = screen({ title: tr`Canção`, mark: 'sound', upright: true, back: quit, exit: quit, body: `<canvas class="film" width="${W}" height="${H}"></canvas>`, foot: `<button class="wide" data-act="send" disabled>${tr`Gravando`}</button>` }, () => { if (job && job.file) deliver(job.file); });
  const cv = $('.film', el), g = cv.getContext('2d'), btn = $('[data-act=send]', el);
  // Linha do tempo: cada jogada tem a sua hora e o seu lugar na partitura
  const LEAD = 1.1, song = songOf(24);
  let x = 0; const notes = list.map((k, j) => { const e = state.events[k], big = effects(e).some(z => keyIcon(e, z[1])), o = { k, e, big, t: LEAD + song.cue.get(k), x: x += big ? 34 : 24, j }; x += big ? 34 : 24; return o; });
  const finale = LEAD + song.finale, total = LEAD + song.total + .3, keep = viewAt; const lives = notes.map(o => { viewAt = o.k; return situation().players.map(p => ({ life: p.life, out: p.out })); }); viewAt = keep;
  const died = {}; notes.forEach(o => { if (isOut(o.e)) died[o.e.p] = o; else if (o.e.type === 'out') delete died[o.e.p]; });
  const tale = Balada.read(state.result && state.result.song || Balada.write()), lyre = [...$('svg', menuBtn).querySelectorAll('path')].map(q => new Path2D(q.getAttribute('d')));
  const lane = n > 4 ? 68 : n > 2 ? 88 : 120, top = 400 + (500 - (n - 1) * lane) / 2, y = p => top + order.indexOf(p) * lane, head = 250, cols = n > 4 ? 3 : n, bw = (W - 96 - 14 * (cols - 1)) / cols;
  const xAt = s => { if (!notes.length || s <= notes[0].t) return (notes[0] ? notes[0].x : 0) - (notes[0] ? (notes[0].t - s) * 90 : 0); for (let j = notes.length - 1; j >= 0; j--) if (s >= notes[j].t) { const a = notes[j], b = notes[j + 1]; return b ? a.x + (b.x - a.x) * (s - a.t) / (b.t - a.t) : a.x + (s - a.t) * 60; } };
  const say = (text, px, py, font, fill, align = 'left') => { g.font = font; g.fillStyle = fill; g.textAlign = align; g.fillText(text, px, py); };
  const fitText = (text, width, size, face) => { let f = size; do { g.font = `${face.split(' ')[0]} ${f}px ${face.split(' ')[1]}`; f -= 2; } while (g.measureText(text).width > width && f > 18); return g.font; };
  const paint = s => {
    const cam = xAt(Math.min(s, finale)), last = notes.filter(o => o.t <= s).pop(), end = Math.max(0, Math.min(1, (s - finale) / .6));
    g.globalAlpha = 1; g.fillStyle = '#17141F'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(48, 72); g.scale(.72, .72); g.fillStyle = '#FEC93C'; lyre.forEach(q => g.fill(q)); g.restore();
    say(APP, 134, 128, '900 56px Titulo,serif', '#EDEFD6');
    say(new Date(began()).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }), 48, 200, '600 28px Bricolage,sans-serif', '#B4AFC2');
    // Partitura
    if (end < 1) {
      g.globalAlpha = 1 - end; g.fillStyle = '#221D2E'; g.beginPath(); g.roundRect(48, 360, W - 96, 580, 44); g.fill();
      g.save(); g.beginPath(); g.roundRect(48, 360, W - 96, 580, 44); g.clip(); g.lineCap = 'round';
      order.forEach(p => {
        const cut = died[p] && died[p].t <= s ? head + died[p].x - cam : W, hot = last && s - last.t < .5 && effects(last.e).some(z => z[0] === p) ? (1 - (s - last.t) / .5) : 0;
        g.strokeStyle = color(p); g.globalAlpha = (1 - end) * (.5 + .5 * hot); g.lineWidth = 4; g.beginPath(); g.moveTo(24, y(p));
        for (let q = 24; q <= Math.min(cut, W); q += 12) g.lineTo(q, y(p) + hot * 6 * Math.sin(q * .06) * Math.sin(s * 70)); g.stroke();
        if (cut < W) { const since = Math.max(0, s - LEAD - song.snaps.get(died[p].k)), wild = 1 + 3 * Math.exp(-since * 4) * Math.cos(since * 28); g.beginPath(); curl(70, 11 * wild).forEach(([a, b], j) => g[j ? 'lineTo' : 'moveTo'](cut + 26 + a, y(p) + b)); g.stroke(); }
      });
      notes.forEach(o => {
        const nx = head + o.x - cam; if (nx < -40 || nx > W + 40 || o.e.type === 'out' && !o.e.v) return;
        const played = o.t <= s, pop = played ? 1 + .7 * Math.max(0, 1 - (s - o.t) / .3) : 1; g.globalAlpha = (1 - end) * (played ? 1 : .4);
        const seal = (cy, fill, ic, r = 25) => { g.fillStyle = fill; g.beginPath(); g.arc(nx, cy, r * pop, 0, 7); g.fill(); g.save(); g.translate(nx - 16.8 * pop, cy - 16.8 * pop); g.scale(1.4 * pop, 1.4 * pop); g.fillStyle = '#14121A'; g.fill(new Path2D(GLYPHS[ic]), 'evenodd'); g.restore(); };
        if (o.e.type === 'group') { const ys = o.e.targets.map(y), a = Math.min(...ys), b = Math.max(...ys), r = (o.e.n >= 7 ? 22 : 9) * pop; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(nx - r, a - r, 2 * r, b - a + 2 * r, r); g.fill(); return; }
        const [p, v] = effects(o.e)[0], ic = keyIcon(o.e, v); if (ic) return seal(y(p), ic === 'skull' ? '#fff' : color(p), ic);
        const heavy = Math.abs(v) >= 4;
        if (v > 0) { g.save(); g.translate(nx, y(p)); g.scale(pop, pop); [[4, '#221D2E'], [0, color(p)]].forEach(([edge, c]) => { g.fillStyle = c; g.fill(new Path2D(plus((heavy ? 20 : 16) + edge, (heavy ? 11 : 9) + 2 * edge))); }); return g.restore(); }
        g.fillStyle = color(p); g.beginPath(); g.arc(nx, y(p), (heavy ? 14 : 10) * pop, 0, 7); g.fill();
      });
      g.restore();
      // A jogada da vez
      g.globalAlpha = 1 - end;
      if (last) { const d = Object.assign(document.createElement('i'), { innerHTML: describe(last.e).title }).textContent; say(d, 48, 310, fitText(d, W - 96, 52, '900 Titulo,serif'), isOut(last.e) ? '#fff' : hue(last.e)); }
    }
    // Fim: quem venceu e as duas últimas quadras
    if (end > 0) {
      g.globalAlpha = end; const title = w >= 0 ? tr`${rawName(w)} venceu` : state.result ? tr`Empate` : tr`A partida continua`;
      say(title, 48, 330, fitText(title, W - 96, 96, '900 Titulo,serif'), w >= 0 ? color(w) : '#EDEFD6');
      if (state.result || w >= 0) versesOn(g, tale.slice(-2), 48, 430, W - 96, 40, 56, 32);
    }
    // Vidas
    const now = last ? lives[last.j] : panels.map(() => ({ life: state.start, out: false })), rows = Math.ceil(n / cols), bh = rows > 1 ? 150 : 210, y0 = H - 80 - rows * bh - (rows - 1) * 14;
    order.slice().sort((a, b) => a - b).forEach((p, j) => {
      const bx = 48 + (j % cols) * (bw + 14), by = y0 + Math.floor(j / cols) * (bh + 14), o = now[p];
      g.globalAlpha = 1; g.fillStyle = o.out ? '#221D2E' : color(p); g.beginPath(); g.roundRect(bx, by, bw, bh, 34); g.fill(); const ink = o.out ? color(p) : '#14121A';
      say(rawName(p), bx + bw / 2, by + 48, fitText(rawName(p), bw - 24, 28, '600 Bricolage,sans-serif'), ink, 'center');
      if (o.out) { g.save(); g.translate(bx + bw / 2 - 30, by + bh / 2 - 8); g.scale(2.5, 2.5); g.fillStyle = ink; g.fill(new Path2D(GLYPHS.skull), 'evenodd'); g.restore(); }
      else say(String(o.life).replace('-', '−'), bx + bw / 2, by + bh - 40, `900 ${rows > 1 ? 76 : 92}px Numeros,serif`, '#14121A', 'center');
    });
    g.globalAlpha = 1;
  };
  const deliver = async file => {
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const fail = text => { btn.disabled = true; btn.textContent = text; };
  // O áudio só abre dentro do toque: vem antes de esperar as fontes
  const level = Som.level; if (!level) Som.level = 2;
  Som.wake(); const c = Som.ctx, tap = c.createMediaStreamDestination(), full = Som.out.gain.value; Som.out.gain.value = .8; Som.limit.connect(tap); if (!level) Som.limit.disconnect(c.destination);
  const tidy = () => { if (show) show.stop(); try { Som.limit.disconnect(tap); } catch (e) { /* já solto */ } if (!level) Som.limit.connect(c.destination); Som.level = level; Som.out.gain.value = full; Som.dark = false; };
  job = { stop: () => tidy() }; let show = null;
  Promise.all(['900 90px Titulo', '900 60px Numeros', '600 34px Bricolage'].map(f => document.fonts.load(f))).catch(() => {}).then(() => {
    if (!cv.isConnected) return;
    paint(0);
    let rec; const kind = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)), parts = [];
    try { const film = cv.captureStream(30); tap.stream.getAudioTracks().forEach(a => film.addTrack(a)); rec = new MediaRecorder(film, { ...(kind ? { mimeType: kind } : {}), videoBitsPerSecond: 5e6, audioBitsPerSecond: 160000 }); } catch (e) { tidy(); return fail(tr`Este aparelho não grava vídeo`); }
    let over = false, raf = 0;
    const stop = gone => { if (over) return; over = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', away); job.dead = !!gone; if (rec.state !== 'inactive') rec.stop(); tidy(); };
    const away = () => { if (document.visibilityState === 'hidden') { stop(true); fail(tr`Gravação interrompida`); } };
    document.addEventListener('visibilitychange', away);
    rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
    rec.onstop = () => { if (job.dead) return; const type = (rec.mimeType || kind || 'video/mp4').split(';')[0]; job.file = new File([new Blob(parts, { type })], 'bardo-cancao.' + (type.includes('webm') ? 'webm' : 'mp4'), { type }); btn.disabled = false; btn.textContent = navigator.canShare && navigator.canShare({ files: [job.file] }) ? tr`Enviar` : tr`Baixar`; };
    job.stop = stop; rec.start(1000); show = Som.perform(song, 0, LEAD); const t0 = performance.now();
    const loop = now => {
      if (over) return; if (!cv.isConnected) return stop(true);
      const s = (now - t0) / 1000;
      paint(s); btn.textContent = tr`Gravando, faltam ${Math.max(1, Math.ceil(total - s))} s`;
      if (s >= total) return stop();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  });
}
