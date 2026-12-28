/* A partida inteira como música. As jogadas não soam uma atrás da outra: elas entram num compasso, sobre uma
   progressão de acordes, em frases de quatro compassos que voltam (A A B A). A melodia sai dos temas dos jogadores:
   o de quem venceu é o refrão, os outros dão o contraste. Cada jogada escolhe onde a melodia pesa, de que lado soa e
   o que o acompanhamento faz; a eliminação para tudo por um compasso.
   A mesma partida dá sempre a mesma música. */
const Musica = (() => {
  // Escala de sete notas e as frases de acordes (graus): aberta, fechada (volta para casa) e contraste
  const MODES = {
    epico: { steps: [0, 2, 3, 5, 7, 8, 10], open: [0, 5, 2, 6], close: [0, 3, 6, 0], other: [5, 6, 3, 0] },
    dorico: { steps: [0, 2, 3, 5, 7, 9, 10], open: [0, 3, 0, 6], close: [0, 3, 6, 0], other: [2, 6, 3, 0] },
    mixolidio: { steps: [0, 2, 4, 5, 7, 9, 10], open: [0, 3, 0, 6], close: [0, 6, 3, 0], other: [3, 0, 3, 6] },
    lidio: { steps: [0, 2, 4, 6, 7, 9, 11], open: [0, 1, 0, 4], close: [0, 5, 4, 0], other: [5, 1, 0, 4] },
    frigio: { steps: [0, 1, 3, 5, 7, 8, 10], open: [0, 5, 6, 0], close: [0, 1, 6, 0], other: [3, 0, 5, 6] },
    eolio: { steps: [0, 2, 3, 5, 7, 8, 10], open: [0, 5, 2, 6], close: [0, 3, 6, 0], other: [5, 6, 3, 0] },
    batalha: { steps: [0, 2, 3, 5, 7, 8, 10], open: [0, 0, 5, 6], close: [0, 5, 6, 0], other: [2, 6, 5, 6] },
    tempestade: { steps: [0, 2, 3, 5, 7, 9, 10], open: [0, 6, 0, 3], close: [0, 6, 3, 0], other: [2, 6, 0, 3] },
    selva: { steps: [0, 2, 3, 5, 7, 9, 10], open: [0, 3, 0, 3], close: [0, 6, 3, 0], other: [6, 3, 6, 0] }
  };
  const SHADOW = { epico: 'frigio', dorico: 'eolio', mixolidio: 'dorico', lidio: 'eolio', frigio: 'frigio', eolio: 'frigio', batalha: 'frigio', tempestade: 'eolio', selva: 'eolio' }; // perto da morte, um modo mais escuro na mesma tônica
  // Colcheias por compasso, tempos fortes, desenhos da melodia do mais calmo ao mais cheio, cadência e acompanhamento [colcheia, voz]
  const METERS = {
    '4/4': { size: 8, strong: [0, 4], cells: { 3: [[0, 3, 4], [0, 4, 6], [0, 2, 4]], 4: [[0, 3, 4, 6], [0, 2, 4, 6], [0, 2, 3, 4], [0, 4, 5, 6]], 5: [[0, 2, 3, 4, 6], [0, 3, 4, 5, 6], [0, 1, 2, 4, 6], [0, 2, 4, 6, 7]], 6: [[0, 2, 3, 4, 6, 7], [0, 1, 2, 4, 5, 6], [0, 2, 3, 4, 5, 6]] }, rest: [0, 2, 4], back: [[[0, 0], [2, 1], [4, 2], [6, 1]], [[0, 0], [3, 1], [4, 2], [6, 3], [7, 1]], [[0, 0], [2, 1], [3, 2], [4, 3], [6, 2]]] },
    '6/8': { size: 6, strong: [0, 3], cells: { 3: [[0, 2, 3], [0, 3, 5]], 4: [[0, 2, 3, 5], [0, 2, 3, 4], [0, 3, 4, 5]], 5: [[0, 2, 3, 4, 5], [0, 1, 2, 3, 5]], 6: [[0, 1, 2, 3, 4, 5]] }, rest: [0, 2, 3], back: [[[0, 0], [2, 1], [3, 2], [5, 1]], [[0, 0], [1, 1], [2, 2], [3, 3], [4, 2], [5, 1]], [[0, 0], [3, 1], [4, 2], [5, 3]]] },
    '3/4': { size: 6, strong: [0], cells: { 3: [[0, 2, 4], [0, 3, 4], [0, 4, 5]], 4: [[0, 2, 3, 4], [0, 2, 4, 5], [0, 3, 4, 5]], 5: [[0, 2, 3, 4, 5], [0, 1, 2, 4, 5]], 6: [[0, 1, 2, 3, 4, 5]] }, rest: [0, 2], back: [[[0, 0], [2, 1], [4, 2]], [[0, 0], [2, 2], [4, 1], [5, 3]], [[0, 0], [2, 1], [3, 2], [4, 3]]] }
  };
  // Cada escala tem os seus andamentos; a partida sorteia um. O número é a duração da colcheia, em segundos
  const FEEL = { epico: [['4/4', .3], ['6/8', .25]], dorico: [['6/8', .2], ['4/4', .25]], mixolidio: [['4/4', .235], ['6/8', .19]], lidio: [['3/4', .235], ['6/8', .215]], frigio: [['4/4', .27], ['3/4', .27]], eolio: [['6/8', .255], ['3/4', .265]],
    batalha: [['4/4', .185], ['6/8', .175]], tempestade: [['6/8', .235], ['3/4', .245]], selva: [['4/4', .2], ['6/8', .185]] };
  const FORMS = ['ABAC', 'AABC', 'ABBC'];
  const mod = (a, n) => ((a % n) + n) % n;

  function setup(scale, seed) {
    let s = Math.abs(Math.floor(seed)) % 9973 + 1; const dice = n => { s = (s * 73 + 41) % 9973; return s % n; }; dice(2);
    const [meter, eighth] = FEEL[scale][dice(2)], M = METERS[meter];
    return { scale, dice, M, meter, eighth, form: FORMS[dice(FORMS.length)], back: M.back[dice(M.back.length)], other: M.back[dice(M.back.length)] };
  }
  // Quem toca o quê (timbres.js): melodia, acompanhamento, acordes cheios e o chão de cada compasso
  function band(notes, o) {
    const S = Timbres.SETS[o.scale], bar = o.M.size * o.eighth, add = part => (t, s, v, len, side = 0) => notes.push({ t: Math.max(0, t), s, v, len, side, part });
    const beat = (t, name, v, side = 0) => notes.push({ t, beat: name, v, side });
    const bed = (t, i, force = 1) => {
      if (S.beat) S.beat[o.meter].forEach(([x, name, v], k) => beat(t + x * o.eighth, name, v * force, k % 2 ? .25 : -.1));
      if (S.toll && i % 4 === 0) beat(t, S.toll, .3 * force);
      if (S.gust && i % 4 === 0) beat(t, S.gust, .34, i % 8 ? .4 : -.4);
      if (S.drone) [0, 7].forEach((s, k) => notes.push({ t, s: s - 12, v: (k ? .12 : .2) * force, len: bar + .12, side: k ? .3 : -.3, part: 'drone' }));
    };
    bed.last = t => { if (S.blow) beat(t, S.blow, .8); };
    return { put: add('lead'), low: add('back'), full: add('full'), bed };
  }
  const semi = (mode, d) => MODES[mode].steps[mod(d, 7)] + 12 * Math.floor(d / 7);
  const inChord = (d, c) => [0, 2, 4].includes(mod(d - c, 7));

  /* Uma linha de melodia: nota de acorde nos tempos fortes, e entre elas passos curtos que sempre se resolvem */
  function line(tune, cell, chord, prev, strong, home) {
    const goal = tune.map(d => 7 + d * 7 / 12), out = []; let a = prev, b = null;
    cell.forEach((at, i) => {
      const final = home !== null && i === cell.length - 1, hold = (cell[i + 1] === undefined ? 9 : cell[i + 1]) - at >= 3, firm = strong.includes(at) || hold || final;
      const aim = goal[cell.length === 1 ? 0 : Math.round(i * 4 / (cell.length - 1))]; let best = null, low = 1e9;
      for (let d = 5; d <= 16; d++) {
        const ok = inChord(d, chord), jump = a === null ? 0 : Math.abs(d - a); if (firm && !ok) continue; if (final && mod(d, 7) !== home) continue;
        let cost = Math.abs(d - aim) + jump * .55; if (jump > 4) cost += (jump - 4) * 3; if (jump === 6) cost += 6;
        if (!ok && jump !== 1) cost += 9; if (a !== null && jump === 0) cost += b === a ? 9 : 2.2;
        if (a !== null && !inChord(a, chord) && jump !== 1) cost += 7;
        if (cost < low) { low = cost; best = d; }
      }
      out.push(best); b = a; a = best;
    });
    return out;
  }

  /* moves: [{ k, p, from, n, kind, dark, alive }] na ordem. tunes: cinco graus por jogador. winner: -1 se não houver.
     Devolve as notas { t, s (semitons), v, len, side }, a hora de cada jogada e a duração */
  function write({ moves, tunes, sides, winner, scale, seed, limit = 48 }) {
    const o = setup(scale, seed), { M, dice } = o, bar = M.size * o.eighth, notes = [], cue = new Map(), snaps = new Map(), room = Math.max(4, Math.floor(limit / bar));
    // Quantas notas cabem a cada jogada: partida curta respira, partida longa anda depressa
    const want = m => m.kind === 'out' ? 0 : m.kind === 'key' ? 1.6 : 1;
    const plan = (per, dens, stack) => {
      const bars = []; let now = null, left = 0; const fresh = () => { now = { slots: M.cells[dens][0].length, take: 0, moves: [] }; bars.push(now); left = now.slots; };
      moves.forEach(m => {
        if (m.kind === 'out') { bars.push(now = { out: m, moves: [[0, m]] }); left = 0; return; }
        if (left < 1 / stack) fresh();
        if (m.kind === 'key' && stack === 1 && now.take && now.take < now.slots / 2 && left > now.slots / 2) { now.take = Math.ceil(now.slots / 2); left = now.slots - now.take; } // o golpe cai em tempo forte
        now.moves.push([Math.min(now.slots - 1, Math.floor(now.take + 1e-6)), m]); const w = Math.max(1, Math.round(per * want(m))) / stack; now.take += w; left -= w;
      });
      return bars;
    };
    const tries = [[3, 4, 1], [2, 4, 1], [2, 5, 1], [1, 4, 1], [1, 5, 1], [1, 6, 1], [1, 6, 2], [1, 6, 3], [1, 6, 5], [1, 6, 9]];
    let bars, dens; for (const [per, d, stack] of tries) { bars = plan(per, d, stack); dens = d; if (bars.length <= room) break; }
    while (bars.length % 4 || !bars.length) bars.push({ moves: [] }); // a frase sempre termina

    // Motivos: o refrão é o tema de quem venceu; os outros vêm dos temas de quem jogou
    const lead = winner >= 0 ? winner : moves[0] ? moves[0].p : 0, others = tunes.map((_, i) => i).filter(i => i !== lead && moves.some(m => m.p === i)), pick = j => tunes[others.length ? others[j % others.length] : lead];
    const cells = M.cells[dens], first = dice(cells.length), some = d => { const l = M.cells[Math.max(3, Math.min(6, d))]; return l[dice(l.length)]; }; // o segundo motivo respira mais que o refrão, e a ponte corre mais
    const motif = { A: { tune: tunes[lead], cell: cells[first] }, B: { tune: pick(0), cell: some(dens - 1) }, C: { tune: tunes[lead], cell: null }, D: { tune: pick(1), cell: some(dens + 1) } };
    let prev = null, dark = false, voices = tunes.length, owner = lead; const { put, low, full, bed } = band(notes, o);
    const chordAt = (mode, c, i) => semi(mode, c + [0, 4, 7, 9, 11, 14][i]) - (semi(mode, c) > 7 ? 12 : 0); // fundamental, quinta, oitava, terça, quinta, oitava: aberto embaixo, terça só em cima
    const strum = (mode, c, t, v, n, side = 0, len = 1.6) => { for (let i = 0; i < n; i++) full(t + i * .022, chordAt(mode, c, i), v * (1 - i * .05), len, side * (1 - i / n)); };

    bars.forEach((b, i) => {
      const t0 = i * bar, phrase = Math.floor(i / 4), at = i % 4, bridge = phrase % 4 === 2 && bars.length > phrase * 4 + 4, closes = phrase % 2 === 1 || phrase === Math.ceil(bars.length / 4) - 1;
      if (b.moves[0]) { dark = b.moves[0][1].dark; voices = b.moves[0][1].alive; }
      const mode = dark ? SHADOW[scale] : scale, chords = MODES[mode][bridge ? 'other' : closes ? 'close' : 'open'], c = chords[at], letter = bridge ? 'DDBC'[at] : o.form[at];
      if (b.out) { // a corda arrebenta: um acorde inteiro, silêncio, e a batida seca no tempo forte seguinte
        const m = b.out; cue.set(m.k, t0); voices = m.alive; strum(mode, c, t0, .8, 6, sides[m.p], bar); b.snap = t0 + (M.strong[1] || M.size / 2) * o.eighth;
        strum(mode, c, b.snap, .6, 2, sides[m.p], bar * .7); snaps.set(m.k, b.snap); notes.push({ t: b.snap, snap: true, side: sides[m.p] }); prev = null; return;
      }
      bed(t0, i, .65 + .35 * voices / tunes.length);
      const cell = letter === 'C' ? M.rest.length < b.moves.length ? M.cells[dens][first] : M.rest : phrase % 4 === 3 && at === 1 && !motif[letter].cell.includes(M.size - 1) ? [...motif[letter].cell, M.size - 1] : motif[letter].cell, end = letter === 'C' ? (closes ? 0 : null) : null;
      const tune = line(motif[letter].tune, cell, c, prev, M.strong, end), when = cell.map(x => t0 + x * o.eighth), first2 = b.moves.length ? b.moves : [];
      prev = tune[tune.length - 1];
      const hits = {}; first2.forEach(([slot, m]) => { const q = Math.min(cell.length - 1, slot); (hits[q] = hits[q] || []).push(m); });
      tune.forEach((d, j) => {
        const group = hits[j] || [], m = group[0], gap = ((cell[j + 1] === undefined ? M.size : cell[j + 1]) - cell[j]) * o.eighth, t = when[j], firm = M.strong.includes(cell[j]); if (m) owner = m.p;
        const pan = (sides[owner] || 0) * .7; group.forEach((g, z) => cue.set(g.k, t + z * gap / group.length));
        put(t, semi(mode, d), firm ? .8 : m ? .72 : .6, gap + .1, pan);
        if (!m) return;
        const big = group.find(g => g.kind !== 'small');
        if (!big && Math.abs(m.n) >= 3) put(t - .06, semi(mode, d + (m.n > 0 ? -1 : 1)), .28, .07, pan); // apojatura: sobe para quem ganha, desce para quem perde
        if (big) { // golpe grande: acorde arpejado, de quem ataca até quem apanha
          const from = big.from === undefined ? big.p : big.from; [4, 2].forEach((x, y) => { let z = d - 1; while (!inChord(z, c)) z--; if (y) { z--; while (!inChord(z, c)) z--; } put(t - .05 * (y + 1), semi(mode, z), .42, .5, sides[from] * .8); });
          low(t, chordAt(mode, c, 0) - 12, .85, bar * .8, sides[big.p] * .4); if (big.kind === 'all') strum(mode, c, t, .5, 5);
        }
      });
      if (phrase % 4 === 3 && letter !== 'C') tune.forEach((d, j) => { if (M.strong.includes(cell[j])) put(when[j] + .012, semi(mode, d + 7), .26, .6, .25); }); // na volta do refrão, a oitava de cima
      // Acompanhamento: uma voz do acorde para cada jogador vivo. A cada queda, some uma
      (bridge ? o.other : o.back).forEach(([x, z]) => { if (z < Math.max(1, voices)) low(t0 + x * o.eighth, chordAt(mode, c, z) - (z ? 0 : 12), z ? .26 : .5, z ? o.eighth * 1.7 : bar * .7, z ? (z % 2 ? -.35 : .35) : 0); });
    });
    const body = bars.length * bar, tail = hymn({ o, tune: tunes[lead], t0: body, put, low, bed, chordAt, strum, crown: winner >= 0 });
    notes.sort((x, y) => x.t - y.t);
    return { notes, cue, snaps, finale: body, total: tail, bar, meter: Object.keys(METERS).find(k => METERS[k] === M), bars: bars.length };
  }

  /* O final: quem venceu ouve o seu tema em quatro compassos, com a mesa toda acompanhando, e o acorde que fecha */
  function hymn({ o, tune, t0, put, low, bed, chordAt, strum, crown }) {
    const { M } = o, mode = o.scale, bar = M.size * o.eighth, chords = MODES[mode].close; let prev = null;
    if (!crown) { strum(mode, 0, t0, .6, 6, 0, 2.4); return t0 + 2.6; }
    const cells = [M.cells[4][0], M.cells[4][0], M.cells[4][M.cells[4].length - 1]];
    for (let i = 0; i < 3; i++) {
      const c = chords[i], cell = cells[i]; bed(t0 + i * bar, i);
      const row = line(tune, cell, c, prev, M.strong, null), at = t0 + i * bar; prev = row[row.length - 1];
      row.forEach((d, j) => {
        const gap = ((cell[j + 1] === undefined ? M.size : cell[j + 1]) - cell[j]) * o.eighth, t = at + cell[j] * o.eighth, firm = M.strong.includes(cell[j]);
        put(t, semi(mode, d), .85, gap + .12);
        if (firm) { let z = d - 1; while (!inChord(z, c)) z--; put(t + .012, semi(mode, z), .42, gap + .3, -.35); if (i) put(t + .02, semi(mode, d + 7), .3, gap + .3, .35); }
      });
      o.back.forEach(([x, z]) => low(at + x * o.eighth, chordAt(mode, c, z) - (z ? 0 : 12), z ? .3 : .6, z ? o.eighth * 1.7 : bar * .8, z ? (z % 2 ? -.4 : .4) : 0));
    }
    const end = t0 + 3 * bar + .05;
    bed.last(end); low(end, chordAt(mode, 0, 0) - 12, .8, 2.4); strum(mode, 0, end, .72, 6, 0, 2.4); put(end + .15, semi(mode, 14), .7, 2.4);
    return end + 2.6;
  }
  // Só o hino, para o fim da partida e para ouvir o tema no perfil
  // A assinatura de cada temática, escrita à mão: [índice do andamento em FEEL, acordes, compassos de [colcheia, grau]]. 7 é a tônica
  const SIGNS = {
    epico: [0, [0, 5, 2, 6], [[[0, 7], [3, 9], [4, 11]], [[0, 12], [4, 11]], [[0, 9], [3, 11], [4, 13]], [[0, 12], [4, 10]]]],
    dorico: [0, [0, 6, 3, 6], [[[0, 7], [2, 9], [3, 11], [5, 12]], [[0, 13], [3, 10], [5, 11]], [[0, 12], [2, 10], [3, 14], [5, 12]], [[0, 13], [1, 12], [2, 11], [3, 10], [5, 8]]]], // sobe, como quem parte
    mixolidio: [0, [0, 3, 6, 6], [[[0, 11], [1, 11], [2, 12], [3, 11], [4, 9], [6, 7]], [[0, 10], [2, 12], [4, 14], [6, 12]], [[0, 13], [1, 13], [2, 12], [3, 11], [4, 10], [6, 8]], [[0, 10], [2, 9], [4, 8], [5, 9], [6, 10], [7, 8]]]], // dança de roda
    lidio: [0, [0, 1, 0, 1], [[[0, 14], [2, 11], [4, 9]], [[0, 15], [2, 12], [4, 10]], [[0, 16], [1, 15], [2, 14], [4, 11]], [[0, 12], [2, 10], [4, 8], [5, 13]]]], // cai em gotas, do agudo
    frigio: [0, [0, 1, 3, 1], [[[0, 7], [4, 8], [6, 7]], [[0, 12], [4, 10], [6, 8]], [[0, 14], [3, 12], [4, 10]], [[0, 10], [4, 8]]]], // poucas notas, sempre meio tom acima do chão
    eolio: [0, [0, 5, 3, 4], [[[0, 11], [3, 9], [5, 8]], [[0, 12], [2, 11], [3, 9]], [[0, 10], [3, 12], [5, 10]], [[0, 11], [2, 9], [3, 8]]]], // suspiros que descem
    batalha: [0, [0, 0, 5, 6], [[[0, 7], [3, 7], [4, 11], [6, 11], [7, 11]], [[0, 14], [3, 13], [4, 11]], [[0, 12], [3, 12], [4, 14], [6, 12], [7, 14]], [[0, 15], [3, 13], [4, 10], [6, 11], [7, 13]]]], // toque de clarim
    tempestade: [0, [0, 6, 0, 3], [[[0, 7], [1, 8], [2, 9], [3, 11]], [[0, 10], [1, 9], [2, 8], [3, 6]], [[0, 7], [1, 9], [2, 11], [3, 14]], [[0, 12], [1, 11], [2, 10], [3, 12], [5, 10]]]], // ondas, cada uma maior
    selva: [0, [0, 0, 3, 3], [[[0, 7], [3, 9], [6, 11]], [[0, 7], [3, 9], [4, 8], [6, 7]], [[0, 10], [3, 12], [6, 14]], [[0, 12], [2, 11], [3, 10], [6, 12], [7, 10]]]] // três contra quatro, em volta do fogo
  };
  function sign(scale) {
    const [feel, chords, bars] = SIGNS[scale], [meter, eighth] = FEEL[scale][feel], M = METERS[meter], o = { scale, M, meter, eighth }, bar = M.size * eighth, notes = [], { put, low, full, bed } = band(notes, o);
    const chordAt = (c, i) => semi(scale, c + [0, 4, 7, 9, 11, 14][i]) - (semi(scale, c) > 7 ? 12 : 0);
    bars.forEach((row, i) => {
      const t0 = i * bar, c = chords[i]; bed(t0, i);
      row.forEach(([x, d], j) => put(t0 + x * eighth, semi(scale, d), M.strong.includes(x) ? .85 : .66, ((row[j + 1] ? row[j + 1][0] : M.size) - x) * eighth + .1));
      M.back[0].forEach(([x, z]) => low(t0 + x * eighth, chordAt(c, z) - (z ? 0 : 12), z ? .28 : .55, z ? eighth * 1.7 : bar * .8, z ? (z % 2 ? -.4 : .4) : 0));
    });
    const end = bars.length * bar; bed.last(end); low(end, semi(scale, 0) - 12, .8, 2.2); put(end, semi(scale, 7), .85, 2.2); put(end + .03, semi(scale, 14), .5, 2.2);
    for (let i = 0; i < 5; i++) full(end + i * .022, chordAt(0, i), .6, 2.2);
    return { total: end + 2.4, notes: notes.sort((x, y) => x.t - y.t) };
  }
  function anthem(tune, scale, seed) {
    const o = setup(scale, seed), notes = [], { put, low, full, bed } = band(notes, o);
    const chordAt = (mode, c, i) => semi(mode, c + [0, 4, 7, 9, 11, 14][i]) - (semi(mode, c) > 7 ? 12 : 0);
    const strum = (mode, c, t, v, n, side = 0, len = 1.6) => { for (let i = 0; i < n; i++) full(t + i * .022, chordAt(mode, c, i), v * (1 - i * .05), len, 0); };
    const total = hymn({ o, tune, t0: 0, put, low, bed, chordAt, strum, crown: true }); notes.sort((x, y) => x.t - y.t); return { total, notes };
  }
  return { write, anthem, sign, line, MODES };
})();
