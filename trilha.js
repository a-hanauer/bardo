/* A partida como trilha de cinema, com os instrumentos de gravados.js. Nada vem pronto: tom, andamento, modo, harmonia, desenho dos arcos
   e quem canta a melodia saem desta partida. As jogadas marcam a música, a tensão da mesa enche a orquestra, cada eliminação para tudo,
   e o fim é o tema de quem venceu. A mesma partida dá sempre a mesma trilha. */
const Trilha = (() => {
  const STEPS = { eolio: [0, 2, 3, 5, 7, 8, 10], dorico: [0, 2, 3, 5, 7, 9, 10], frigio: [0, 1, 3, 5, 7, 8, 10] };
  // Acordes por compasso, em graus: a frase aberta, a resposta e a ponte
  const HARMONY = [
    { a: [0, 5, 2, 6], b: [0, 5, 3, 6], c: [5, 6, 0, 0] }, { a: [0, 0, 5, 6], b: [0, 2, 5, 6], c: [3, 0, 5, 6] }, { a: [0, 2, 6, 3], b: [5, 2, 6, 0], c: [5, 6, 3, 0] },
    { a: [0, 6, 5, 6], b: [0, 6, 3, 5], c: [2, 6, 0, 5] }, { a: [0, 3, 5, 6], b: [0, 3, 2, 6], c: [5, 5, 6, 6] }, { a: [5, 6, 0, 2], b: [5, 6, 3, 0], c: [0, 0, 5, 6] }
  ];
  // Os arcos que correm por baixo: índices das notas do acorde, em colcheias
  const RUNS = [[0, 1, 2, 1, 3, 1, 2, 1], [0, 2, 1, 2, 0, 2, 3, 2], [0, 0, 2, 0, 1, 0, 2, 3], [0, 1, 2, 3, 2, 1, 2, 1], [2, 0, 1, 0, 3, 0, 1, 0], [0, 2, 3, 2, 1, 2, 3, 1]];
  const BEATS = [[0, 5], [0, 3, 6], [0, 6, 7], [0, 3, 4, 6], [0, 2, 5, 6]]; // tambores, em colcheias
  const CELLS = [[0, 3, 4, 6], [0, 4, 6], [0, 2, 4, 6], [0, 3, 6], [0, 4, 5, 6]];
  // As cores do comandante de quem venceu escolhem quem canta
  const VOICE = { W: ['violinos', 'violas'], U: ['flauta', 'vidro'], B: ['cellos', 'trombones'], R: ['trompas', 'violinos'], G: ['trompas', 'flauta'] };
  const mod = (a, n) => ((a % n) + n) % n;
  function rng(seed) { let s = (Math.floor(seed) ^ 0x9e3779b9) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shift = seed => Math.floor(rng(seed)() * 7) - 3; // o tom desta partida, a até três semitons do ré

  function setup(seed, colors = '') {
    const r = rng(seed); r(); const pick = l => l[Math.floor(r() * l.length)], own = [...colors].flatMap(k => VOICE[k] || []);
    const o = { r, pick, tonic: 50 + shift(seed), mode: r() < .5 ? 'eolio' : 'dorico', beat: 60 / (70 + Math.floor(r() * 19)), harmony: pick(HARMONY), run: pick(RUNS), run2: pick(RUNS), drums: pick(BEATS), cell: pick(CELLS), cell2: pick(CELLS), keys: pick(['piano', 'harpa']), solo: pick(own.length ? own : ['violinos', 'cellos', 'flauta', 'trompas']) };
    o.bar = o.beat * 4; o.e = o.beat / 2; return o;
  }
  function desk(o, notes) {
    const hum = (t, v, loose = .009) => [Math.max(0, t + (o.r() - .5) * 2 * loose), Math.max(.04, Math.min(1, v * (.93 + o.r() * .14)))];
    const put = (inst, m, t, v, len, x = {}) => { const [at, f] = hum(t, v, x.tight ? .003 : .009); notes.push({ t: at, inst, m, v: f, len, ...x }); };
    const semi = (mode, d) => STEPS[mode][mod(d, 7)] + 12 * Math.floor(d / 7);
    const hit = (name, t, v, x = {}) => put('percussao', name, t, v, undefined, { tight: 1, tune: o.tonic, ...x });
    // As quatro vozes caminham o mínimo de um acorde ao outro, como num coral
    let last = [o.tonic + 7, o.tonic + 12, o.tonic + 15, o.tonic + 19];
    const chordOf = (mode, c, major) => [0, 2, 4].map((x, i) => mod(o.tonic + semi(mode, c + x) + (major && i === 1 && STEPS[mode][2] === 3 ? 1 : 0), 12));
    const voices = tones => { const used = []; last = last.map((m, i) => { const base = [57, 62, 67, 72][i] + (o.tonic - 50); let best = m, low = 99; for (let k = base - 7; k <= base + 7; k++) if (tones.includes(mod(k, 12)) && !used.includes(k)) { const cost = Math.abs(k - m) + Math.abs(k - base) * .25 + (used.some(u => mod(u, 12) === mod(k, 12)) ? 2 : 0); if (cost < low) { low = cost; best = k; } } used.push(best); return best; }).sort((a, b) => a - b); return last; };
    const near = (pc, floor) => floor + mod(pc - floor, 12);
    const pad = (tones, t, v, len, { dark = false, swell = .5, full = true } = {}) => {
      const [a, b, c, d] = voices(tones), root = tones[0], x = { att: .45, swell, rel: 1.1 };
      put('baixo', near(root, 33), t, v * .9, len, { ...x, swell: 0 }); put(dark ? 'tremulo' : 'cellos', near(root, 43), t, v, len, x); put('cellos', a, t, v * .8, len, x); put('violas', b, t, v * .85, len, x); put('violas', c, t, v * .75, len, { ...x, pan: .2 });
      if (full) { put('violinos', d, t, v * .8, len, x); if (v > .5) put('violinos', d + (tones.includes(mod(d + 5, 12)) ? 5 : tones.includes(mod(d + 4, 12)) ? 4 : 3), t, v * .55, len, { ...x, pan: -.2 }); }
      return [a, b, c, d];
    };
    const run = (tones, pattern, t, v, double) => {
      const low = near(tones[0], 45), notes4 = [low, near(tones[2], low), low + 12, near(tones[1], low + 12)], n = double ? 16 : 8;
      for (let i = 0; i < n; i++) { const m = notes4[pattern[(double ? i : i) % 8]], acc = i % (n / 2) === 0 ? 1 : i % (n / 4) === 0 ? .78 : i % 2 ? .5 : .62; put('arcos', m, t + i * o.bar / n, v * acc, .3, { tight: 1, pan: i % 2 ? .25 : -.05 }); if (v > .55 && i % (n / 4) === 0) put('arcos', m + 12, t + i * o.bar / n, v * acc * .7, .3, { tight: 1, pan: -.4 }); }
    };
    const sing = (inst, row, t, v, x = {}) => row.forEach(([at, m, len], i) => { const range = { violinos: [62, 88], violas: [52, 76], cellos: [43, 69], flauta: [67, 88], trompas: [45, 72], trombones: [41, 62], vidro: [64, 86], piano: [48, 88], harpa: [50, 88] }[inst]; let k = m; while (k < range[0]) k += 12; while (k > range[1]) k -= 12; put(inst, k, t + at, v * (i === 0 ? 1 : .9), len + (inst === 'piano' || inst === 'harpa' ? 1.4 : .16), { att: ['piano', 'harpa'].includes(inst) ? 0 : i ? .07 : .12, ...x }); });
    return { put, semi, hit, chordOf, voices, near, pad, run, sing };
  }
  // A melodia: o tema da pessoa, conduzido pelas notas do acorde (musica.js)
  const tuneOver = (o, D, mode, tune, cell, c, prev, home = null) => { const row = Musica.line(tune, cell, c, prev, [0, 4], home); return [row[row.length - 1], row.map((d, j) => [cell[j] * o.e, o.tonic + D.semi(mode, d), ((cell[j + 1] === undefined ? 8 : cell[j + 1]) - cell[j]) * o.e])]; };

  function write({ moves, tunes, sides, winner, seed, limit = 48, colors = '' }) {
    const o = setup(seed, colors), notes = [], D = desk(o, notes), cue = new Map(), snaps = new Map(), room = Math.max(6, Math.floor(limit / o.bar)), lead = winner >= 0 ? winner : moves[0] ? moves[0].p : 0;
    const outs = moves.filter(m => m.kind === 'out').length, rest = moves.length - outs;
    // Reparte as jogadas pelos compassos. A eliminação tem um só para ela
    let bars, per = Math.max(1.5, rest / Math.max(1, Math.min(room, Math.max(8, Math.ceil(rest / 3) + outs)) - outs));
    for (;; per *= 1.15) {
      bars = []; let now = null, left = 0; moves.forEach(m => { if (m.kind === 'out') { bars.push({ out: m, moves: [m] }); now = null; left = 0; return; } if (left < .999 / per || !now) { bars.push(now = { moves: [] }); left = 1; } now.moves.push(m); left -= 1 / per; });
      if (bars.length <= room || per > 400) break;
    }
    while (bars.length < Math.min(room, 8) || bars.length % 2) bars.push({ moves: [] });
    const others = tunes.map((_, i) => i).filter(i => i !== lead && moves.some(m => m.p === i)), B = bars.length; let prev = null, after = 0, dark = false, alive = tunes.length;
    const fall = bars.findIndex(b => b.out);

    bars.forEach((b, i) => {
      const t0 = i * o.bar, at = i % 4, phrase = Math.floor(i / 4), last = i === B - 1;
      if (b.moves[0]) { dark = b.moves[0].dark; alive = b.moves[0].alive; }
      const mode = dark && !b.out ? 'frigio' : o.mode, part = phrase % 3 === 2 ? 'c' : phrase % 2 ? 'b' : 'a', c = o.harmony[part][at], tones = D.chordOf(mode, c);
      // Quanto a orquestra enche: cresce com a partida e a cada queda, e respira depois do golpe
      const big = b.moves.some(m => m.kind !== 'small'), grow = Math.pow(i / Math.max(1, B - 1), 1.15), E = Math.max(.1, Math.min(1, .12 + .74 * grow + .16 * (1 - alive / tunes.length) + (big ? .1 : 0))) * (after === 2 ? .38 : after ? .7 : 1);
      if (b.out) { // tudo para: o golpe, a cauda na sala, e um fio de som segurando
        const m = b.out, s = sides[m.p]; cue.set(m.k, t0); snaps.set(m.k, t0 + o.beat); D.hit('bumbo', t0, .95); D.hit('tambor', t0 + .012, .9, { pan: s }); D.hit('gongo', t0, .55); D.hit('timpano', t0, .5);
        ['trombones', 'trompas'].forEach((q, k) => { D.put(q, D.near(tones[0], k ? 48 : 41), t0, .85, o.beat * 1.6, { att: .03 }); D.put(q, D.near(tones[2], k ? 48 : 41), t0, .75, o.beat * 1.6, { att: .03 }); });
        D.put('baixo', D.near(tones[0], 30), t0, .9, o.bar, { att: .02 }); D.put('tremulo', D.near(tones[0], 45), t0 + o.beat, .5, o.bar - o.beat, { swell: .5, att: .4 }); D.put('vidro', D.near(tones[2], 72), t0 + o.beat * 2, .4, o.bar * .6, { att: .5 });
        after = 2; prev = null; return;
      }
      if (after) after--;
      D.pad(tones, t0, .24 + .62 * E, o.bar + .35, { dark: dark || E > .85 && at === 3, full: E > .28, swell: at === 3 ? .95 : .5 });
      if (dark || E > .6) D.put('orgao', D.near(tones[0], 36), t0, .35 + .4 * E, o.bar + .2, { att: .5, rel: 1.2 });
      // Dedilhado no começo, arcos depois
      const arp = [D.near(tones[0], 50), D.near(tones[2], 50), D.near(tones[0], 62), D.near(tones[1], 62)];
      if (E < .62) o.run2.forEach((x, j) => { if (E > .25 || j % 2 === 0) D.put(o.keys, arp[x], t0 + j * o.e, .26 + (j % 4 ? 0 : .12) + E * .15, o.e * 2.5, { pan: j % 2 ? .3 : -.3 }); });
      if (E > .38) D.run(tones, o.run, t0, .3 + .6 * E, E > .72);
      // Tambores e viradas
      if (E > .3) D.hit(E > .75 ? 'bumbo' : 'pulso', t0, .35 + .4 * E);
      if (dark) [0, .28].forEach((x, k) => [0, 2].forEach(q => D.hit('pulso', t0 + q * o.beat + x, k ? .4 : .55)));
      if (E > .5) o.drums.forEach((x, j) => D.hit(j ? 'tambor2' : 'tambor', t0 + x * o.e, (j ? .3 : .45) + .4 * (E - .4), { pan: j % 2 ? .35 : -.25 }));
      if (at === 3 && !last && E > .4 && !(bars[i + 1] || {}).out) D.hit('prato', t0 + o.bar, .25 + .4 * E, { peak: 1 });
      if (E > .7 && at === 3) D.hit('timpano', t0 + o.beat * 2, .35 + .3 * E);
      // A melodia: quem venceu nas frases a, os outros nas b; quem canta muda conforme a orquestra enche
      const who = part === 'a' || !others.length ? lead : others[(phrase + i) % others.length], cell = at === 3 ? [0, 4] : part === 'a' ? o.cell : o.cell2;
      if (i > 0 || B < 9) {
        let row; [prev, row] = tuneOver(o, D, mode, tunes[who], cell, c, prev); const v = .4 + .5 * E, pan = (sides[who] || 0) * .4;
        if (E < .42) D.sing(phrase % 2 ? 'flauta' : o.solo === 'vidro' ? 'flauta' : o.solo, row, t0, v, { pan });
        else if (E < .72) { D.sing('violas', row, t0, v * .9, { pan }); D.sing('cellos', row, t0, v, { pan }); if (o.solo === 'trompas' || o.solo === 'flauta') D.sing(o.solo, row, t0, v * .85); }
        else { D.sing('violinos', row.map(([a, m, l]) => [a, m + 12, l]), t0, v); D.sing('trompas', row, t0, v * .95); D.sing('violas', row, t0, v * .7); if (E > .88) D.sing('trombones', row.filter((_, j) => j % 2 === 0), t0, v * .6); }
      }
      // Cada jogada se ouve: uma nota do tema de quem mudou de vida, do lado em que senta; o golpe grande pesa
      const n = b.moves.length, grid = n <= 4 ? 4 : n <= 8 ? 8 : 16;
      b.moves.forEach((m, j) => {
        const t = t0 + Math.floor(j * grid / Math.max(n, 1)) * o.bar / grid + (n > 16 ? (j % Math.ceil(n / 16)) * .03 : 0), d = tunes[m.p][mod(j + i, 5)], s = sides[m.p]; let k = 7 + Math.round(d * 7 / 12); while (![0, 2, 4].includes(mod(k - c, 7))) k += m.n > 0 ? 1 : -1;
        cue.set(m.k, t); D.put('harpa', o.tonic + 12 + D.semi(mode, k), t, m.kind === 'small' ? .55 : .8, 1.6, { pan: s, tight: 1 }); if (m.kind === 'small' && E < .5) D.put('piano', o.tonic + D.semi(mode, k), t, .4, 1.4, { pan: s * .6, tight: 1 });
        if (m.kind === 'small') return;
        const a = m.from === undefined ? m.p : m.from; D.hit('tambor', t, .8, { pan: s }); D.hit('timpano', t, .45); ['trombones', 'trompas'].forEach((q, z) => D.put(q, D.near(tones[z * 2], z ? 52 : 43), t, .72, o.beat * .9, { att: .025, pan: sides[a] * .5 }));
        [4, 3, 2, 1].forEach(z => D.put('arcos', D.near(tones[z % 3], 74 - z * 6), Math.max(0, t - z * o.e / 4), .7 - z * .08, .3, { tight: 1, pan: sides[a] * (z / 4) + s * (1 - z / 4) })); if (m.kind === 'all') D.hit('gongo', t, .35);
      });
    });
    const body = B * o.bar; D.hit('prato', body, winner >= 0 ? .85 : .35, { peak: 1 }); if (winner >= 0) D.hit('timpano', body - o.beat * 1.5, .5);
    const total = finale({ o, D, tune: tunes[lead], t0: body, crown: winner >= 0, short: limit < 30 });
    notes.sort((a, b) => a.t - b.t); return { notes, cue, snaps, finale: body, total, bar: o.bar, meter: '4/4', bars: B, recorded: true };
  }

  /* O fim: a orquestra inteira canta o tema de quem venceu, abre em maior, e sobra o piano com as cinco notas */
  function finale({ o, D, tune, t0, crown, short }) {
    const tail = o.beat * 1.25;
    if (!crown) { D.pad(D.chordOf(o.mode, 5), t0, .5, o.bar + .5, { swell: .5 }); D.pad(D.chordOf(o.mode, 0), t0 + o.bar, .4, 4.4, { swell: .3 }); D.put('piano', o.tonic + 12, t0 + o.bar, .45, 4); return t0 + o.bar + 6.5; }
    const chords = short ? [5, 6] : [0, 5, 2, 6, 5, 6]; let prev = null;
    chords.forEach((c, i) => {
      const t = t0 + i * o.bar, tones = D.chordOf(o.mode, c), up = i / chords.length, cell = i === chords.length - 1 ? [0, 4, 6] : o.cell; let row;
      D.pad(tones, t, .85, o.bar + .35, { swell: .9 }); D.put('orgao', D.near(tones[0], 36), t, .75, o.bar + .2, { att: .15, rel: 1 }); D.run(tones, o.run, t, .8 + .15 * up, true);
      D.hit('bumbo', t, .8); o.drums.forEach((x, j) => D.hit(j ? 'tambor2' : 'tambor', t + x * o.e, j ? .55 : .8, { pan: j % 2 ? .35 : -.25 }));
      [prev, row] = tuneOver(o, D, o.mode, tune, cell, c, prev); D.sing('violinos', row.map(([a, m, l]) => [a, m + 12, l]), t, .92); D.sing('trompas', row, t, .92); D.sing('violas', row, t, .75); D.sing('trombones', row.filter((_, j) => j % 2 === 0), t, .65);
    });
    const end = t0 + chords.length * o.bar + .04, home = D.chordOf(o.mode, 0, true), long = 4.8; D.hit('prato', end, .9, { peak: 1 }); D.hit('timpano', end - o.beat * 2, .7); D.hit('bumbo', end, 1); D.hit('tambor', end, .9); D.hit('gongo', end, .5);
    D.pad(home, end, .95, long, { swell: 0 }); D.put('orgao', D.near(home[0], 36), end, .8, long, { att: .05, rel: 1.5 }); [['trompas', 0, 50], ['trompas', 1, 54], ['trombones', 2, 45], ['trombones', 0, 41], ['violinos', 0, 80]].forEach(([q, x, f]) => D.put(q, D.near(home[x], f), end, .85, long - .4, { att: .04, rel: 1.4 }));
    const quiet = end + long - .5, major = [0, 2, 4, 5, 7, 9, 11]; let t = quiet; // o tema outra vez, sozinho, em tom maior
    tune.forEach((d, i) => { const k = Math.round(d * 7 / 12); D.put('piano', o.tonic + 12 + major[mod(k, 7)] + 12 * Math.floor(k / 7), t, .5 - i * .035, 3); if (!i) { D.put('cellos', D.near(home[0], 43), quiet, .32, 5, { att: .8, rel: 1.5 }); D.put('violas', D.near(home[1], 55), quiet, .3, 5, { att: .9, rel: 1.5 }); } t += tail * (.5 + i * .09); });
    D.put('piano', o.tonic + 12, t + .1, .42, 4.4); D.put('piano', o.tonic - 12, t + .1, .4, 4.4); D.put('vidro', o.tonic + 24, t, .35, 4, { att: .8 }); return t + 5;
  }
  // Só o fim, para a hora da vitória e para ouvir o tema no perfil
  function anthem(tune, seed, colors) { const o = setup(seed, colors), notes = [], D = desk(o, notes), t0 = o.beat * 2; D.hit('prato', t0, .7, { peak: 1 }); const total = finale({ o, D, tune, t0, crown: true, short: true }); notes.sort((a, b) => a.t - b.t); return { total, notes, recorded: true }; }

  /* ---- Durante a partida ---- */
  let bed = null; // a cama de tensão: entra quando alguém fica por um fio, cresce com o perigo e vai embora se nada acontece
  const KEEP = 48;
  function tense(level, key, seed, on) {
    if (!on || !level) { if (bed) stop(6); return; }
    if (!bed) { const o = setup(seed); bed = { o, bus: Gravado.bus(), i: 0, at: 0, key: '', until: 0 }; bed.bus.dry.gain.value = bed.bus.wet.gain.value = 0; bed.timer = setInterval(feed, 400); }
    bed.level = level; if (bed.key !== key) { bed.key = key; bed.until = performance.now() + KEEP * 1000; bed.bus.fade(level > 1 ? .95 : .7, 3.5); }
    feed();
  }
  function feed() {
    const b = bed, c = Som.ctx; if (!b || !c || c.state !== 'running') return; if (performance.now() > b.until) { b.bus.fade(0, 8); b.at = Math.max(b.at, c.currentTime); if (performance.now() > b.until + 9000) { b.key = b.key; b.until = 0; } return; }
    if (b.at < c.currentTime) b.at = c.currentTime + .1; if (b.at > c.currentTime + 1.2) return;
    const list = [], D = desk(b.o, list), o = b.o, len = o.bar * 1.1, root = [0, 0, 1, 0, 5, 0, 1, 6][b.i % 8], tones = D.chordOf('frigio', root), v = b.level > 1 ? .62 : .42;
    D.put('tremulo', D.near(tones[0], 45), 0, v, len + .8, { att: 1, swell: .6, rel: 1.4 }); D.put('orgao', D.near(o.tonic, 36), 0, v * .8, len + .5, { att: .9, rel: 1.4 }); if (b.i % 2) D.put('cellos', D.near(tones[1], 55), 0, v * .7, len, { att: .9, swell: .5, rel: 1.3 });
    for (let q = 0; q < 4; q += b.level > 1 ? 1 : 2) { D.hit('pulso', q * o.beat + .02, .5); D.hit('pulso', q * o.beat + .3, .34); }
    if (b.level > 1) { D.put('vidro', D.near(tones[2], 74), o.beat, .4, len, { att: 1.2 }); if (b.i % 2) o.run.forEach((x, j) => D.put('arcos', D.near(tones[x % 3], 45), j * o.e, .3 + (j % 4 ? 0 : .12), .3, { tight: 1 })); }
    list.forEach(n => Gravado.play(n, b.at - c.currentTime + n.t, b.bus)); b.at += o.bar; b.i++;
  }
  function stop(s = 1) { if (!bed) return; const b = bed; bed = null; clearInterval(b.timer); b.bus.fade(0, s); setTimeout(() => b.bus.end(), s * 1000 + 2500); }
  return { write, anthem, shift, tense, stop, setup, desk };
})();
