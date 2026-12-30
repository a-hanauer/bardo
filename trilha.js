/* A orquestra que acompanha a partida, com os instrumentos de gravados.js. Nada vem pronto. A partida é lida como uma história
   (quem liderou, quem virou, como se morreu) e ela escolhe a linguagem, o tom, a forma e o fim. A mesma partida dá sempre a mesma trilha.
   Ao vivo, a cama de tensão usa as mesmas linguagens, e cada jogada soa dentro dela. */
const Trilha = (() => {
  const MODES = { eolio: [0, 2, 3, 5, 7, 8, 10], dorico: [0, 2, 3, 5, 7, 9, 10], frigio: [0, 1, 3, 5, 7, 8, 10], hijaz: [0, 1, 4, 5, 7, 8, 10], harmonico: [0, 2, 3, 5, 7, 8, 11], mixolidio: [0, 2, 4, 5, 7, 9, 10], lidio: [0, 2, 4, 6, 7, 9, 11], maior: [0, 2, 4, 5, 7, 9, 11] };
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const HEX = [0, 1, 2, 3, 4, 6], deg = d => HEX[mod(d, 6)] + 7 * Math.floor(d / 6); // o tema da pessoa tem seis notas por oitava; aqui viram graus da escala de sete
  /* O tema de alguém: cinco notas de referência (tune) e, para quem compôs na pauta, as notas com ritmo em tune.score: [colcheia de 0 a 7, nota de 0 a 12].
     score devolve [colcheia, nota, duração]; tops, só a melodia de cima, na ordem */
  const score = tune => { const all = (tune.score || tune.map((d, i) => [i, d])).slice().sort((a, b) => a[0] - b[0] || b[1] - a[1]), at = [...new Set(all.map(x => x[0]))]; return all.map(([c, d]) => [c, d, (at[at.indexOf(c) + 1] || 8) - c]); };
  const tops = tune => { const seen = new Set(); return score(tune).filter(x => !seen.has(x[0]) && seen.add(x[0])).map(x => x[1]); };
  const five = notes => { const t = tops({ score: notes }); return [0, 1, 2, 3, 4].map(i => t[Math.round(i * (t.length - 1) / 4)]); }; // o resumo que o resto da música usa
  function rng(seed) { let s = (Math.floor(seed) ^ 0x9e3779b9) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const shift = seed => Math.floor(rng(seed)() * 7) - 3; // o tom desta partida, a até três semitons do ré
  const TONES = [tr`Dó`, tr`Dó sustenido`, tr`Ré`, tr`Mi bemol`, tr`Mi`, tr`Fá`, tr`Fá sustenido`, tr`Sol`, tr`Lá bemol`, tr`Lá`, tr`Si bemol`, tr`Si`];

  /* As dez linguagens. n: colcheias por compasso; strong: tempos fortes; e: segundos por colcheia; harmony: acordes em graus (a frase, a resposta, a ponte) */
  const STYLES = {
    saga: { name: tr`Saga`, why: tr`uma grande batalha`, n: 8, strong: [0, 4], e: [.35, .42], modes: ['dorico', 'eolio'], keys: ['harpa', 'piano'], coda: 'trompas',
      harmony: [{ a: [0, 5, 2, 6], b: [0, 5, 3, 6], c: [5, 6, 0, 0] }, { a: [0, 0, 5, 6], b: [0, 2, 5, 6], c: [3, 0, 5, 6] }, { a: [0, 6, 5, 6], b: [0, 6, 3, 5], c: [2, 6, 0, 5] }, { a: [0, 3, 5, 6], b: [0, 3, 2, 6], c: [5, 5, 6, 6] }, { a: [0, 2, 6, 3], b: [5, 2, 6, 0], c: [5, 6, 3, 0] }, { a: [5, 6, 0, 2], b: [3, 5, 6, 0], c: [0, 2, 5, 6] }],
      runs: [[0, 1, 2, 1, 3, 1, 2, 1], [0, 2, 1, 2, 0, 2, 3, 2], [0, 0, 2, 0, 1, 0, 2, 3], [0, 1, 2, 3, 2, 1, 2, 1]], beats: [[0, 5], [0, 3, 6], [0, 6, 7], [0, 3, 4, 6]], cells: [[0, 3, 4, 6], [0, 4, 6], [0, 2, 4, 6], [0, 3, 6]], hold: [0, 4] },
    orbita: { name: tr`Órbita`, why: tr`longa e calculada`, n: 6, strong: [0, 2, 4], e: [.3, .37], modes: ['eolio', 'dorico'], keys: ['piano'], coda: 'piano',
      harmony: [{ a: [5, 6, 0, 0], b: [5, 6, 2, 0], c: [3, 6, 5, 6] }, { a: [0, 2, 5, 3], b: [0, 2, 6, 5], c: [5, 5, 6, 6] }, { a: [5, 0, 6, 4], b: [5, 0, 3, 6], c: [5, 6, 0, 6] }, { a: [3, 5, 0, 6], b: [3, 5, 2, 6], c: [0, 0, 5, 6] }, { a: [0, 5, 2, 6], b: [3, 0, 5, 6], c: [5, 2, 3, 6] }],
      runs: [[0, 1, 2, 3, 2, 1], [0, 2, 1, 3, 1, 2], [3, 2, 1, 0, 1, 2]], beats: [[0], [0, 4]], cells: [[0, 4], [0, 2, 4], [0, 3, 4], [0, 2]], hold: [0] },
    fissao: { name: tr`Fissão`, why: tr`disputada no detalhe`, n: 8, strong: [0, 4], e: [.27, .32], modes: ['harmonico', 'eolio'], keys: ['piano'], coda: 'piano', rush: 1,
      harmony: [{ a: [0, 0, 5, 5], b: [3, 3, 0, 4], c: [5, 3, 4, 4] }, { a: [0, 5, 3, 4], b: [0, 2, 5, 4], c: [3, 3, 4, 4] }, { a: [0, 0, 1, 4], b: [5, 5, 3, 4], c: [0, 3, 5, 4] }, { a: [0, 2, 3, 4], b: [5, 3, 1, 4], c: [0, 0, 3, 4] }, { a: [3, 0, 4, 0], b: [3, 5, 1, 4], c: [5, 5, 4, 4] }],
      runs: [[0, 1, 2, 3, 2, 3, 2, 1], [0, 2, 3, 2, 1, 2, 3, 2], [3, 2, 1, 2, 0, 1, 2, 1]], beats: [[0, 4], [0, 2, 4, 6], [0, 3, 6]], cells: [[0, 2, 4], [0, 4, 6], [0, 1, 2, 4], [0, 4]], hold: [0] },
    submundo: { name: tr`Submundo`, why: tr`decidida pelos comandantes`, n: 7, strong: [0, 2, 4], e: [.2, .235], modes: ['hijaz', 'frigio'], keys: ['alaude'], coda: 'alaude',
      harmony: [{ a: [0, 0, 1, 0], b: [0, 1, 6, 0], c: [3, 3, 1, 1] }, { a: [0, 1, 0, 6], b: [0, 0, 3, 1], c: [5, 6, 1, 1] }, { a: [0, 0, 6, 1], b: [3, 0, 1, 0], c: [0, 1, 5, 1] }, { a: [0, 3, 1, 0], b: [5, 3, 1, 0], c: [3, 1, 3, 1] }, { a: [0, 6, 5, 1], b: [0, 6, 1, 0], c: [5, 5, 1, 1] }],
      runs: [[0, 2, 1, 0, 2, 0, 3], [0, 0, 3, 2, 0, 1, 2], [0, 3, 0, 2, 1, 2, 1], [0, 2, 0, 3, 2, 1, 2]], beats: [[0, 4], [0, 2, 4], [0, 3, 4]], cells: [[0, 2, 4, 5], [0, 4], [0, 2, 3, 4], [0, 1, 4]], hold: [0, 4] },
    seda: { name: tr`Seda`, why: tr`uma virada`, n: 6, strong: [0, 3], e: [.27, .33], modes: ['eolio', 'harmonico'], keys: ['piano', 'harpa'], coda: 'violino',
      harmony: [{ a: [0, 5, 3, 4], b: [0, 2, 5, 4], c: [5, 6, 0, 0] }, { a: [0, 6, 5, 2], b: [3, 0, 5, 4], c: [5, 2, 3, 4] }, { a: [5, 2, 6, 0], b: [5, 3, 0, 4], c: [3, 6, 2, 5] }, { a: [0, 2, 3, 4], b: [5, 0, 3, 4], c: [2, 6, 5, 4] }, { a: [0, 4, 5, 2], b: [3, 0, 3, 4], c: [5, 6, 2, 4] }],
      runs: [[0, 2, 3, 1, 3, 2], [0, 1, 2, 3, 2, 1], [0, 2, 1, 3, 2, 3]], beats: [[0], [0, 3], [0, 5]], cells: [[0, 2, 3], [0, 3, 5], [0, 1, 2, 3], [0, 3]], hold: [0] },
    marcha: { name: tr`Marcha`, why: tr`a mesa inteira apanhou`, n: 8, strong: [0, 4], e: [.27, .31], modes: ['dorico', 'eolio'], keys: ['pizz'], coda: 'trompete',
      harmony: [{ a: [0, 0, 6, 0], b: [0, 5, 6, 0], c: [3, 0, 5, 6] }, { a: [0, 6, 5, 6], b: [0, 3, 6, 0], c: [2, 2, 6, 6] }, { a: [0, 2, 3, 6], b: [0, 2, 5, 6], c: [5, 5, 6, 6] }, { a: [0, 0, 5, 6], b: [2, 6, 0, 0], c: [3, 5, 6, 6] }],
      runs: [[0, 0, 2, 0, 1, 0, 2, 0], [0, 2, 2, 0, 1, 2, 2, 0], [0, 0, 1, 1, 2, 2, 3, 3]], beats: [[0, 4], [0, 4, 6], [0, 3, 4]], cells: [[0, 3, 4, 6], [0, 2, 4, 7], [0, 4, 6], [0, 3, 4, 7]], hold: [0, 4] },
    peste: { name: tr`Peste`, why: tr`o veneno correu a mesa`, n: 8, strong: [0, 3, 6], e: [.29, .34], modes: ['frigio', 'harmonico'], keys: ['pizz'], coda: 'clarineta',
      harmony: [{ a: [0, 1, 0, 1], b: [0, 5, 1, 0], c: [3, 3, 1, 1] }, { a: [0, 0, 1, 1], b: [5, 1, 0, 0], c: [0, 3, 1, 1] }, { a: [0, 3, 1, 0], b: [0, 5, 3, 1], c: [5, 5, 1, 1] }],
      runs: [[0, 2, 1, 3, 2, 1, 0, 1], [3, 2, 1, 2, 0, 1, 2, 1], [0, 1, 0, 2, 0, 3, 0, 1]], beats: [[0, 3, 6], [0, 6], [0, 3]], cells: [[0, 3, 6], [0, 1, 3, 6], [0, 3], [0, 3, 4, 6]], hold: [0, 6] },
    roda: { name: tr`Roda`, why: tr`cheia de vida`, n: 6, strong: [0, 3], e: [.18, .21], modes: ['mixolidio', 'dorico', 'lidio'], keys: ['alaude'], coda: 'violino',
      harmony: [{ a: [0, 6, 3, 0], b: [0, 3, 6, 0], c: [3, 0, 6, 6] }, { a: [0, 0, 6, 6], b: [3, 6, 0, 0], c: [3, 3, 6, 6] }, { a: [0, 3, 0, 6], b: [0, 6, 3, 0], c: [1, 3, 6, 6] }],
      runs: [[0, 2, 1, 3, 2, 1], [0, 1, 2, 3, 1, 2], [0, 2, 3, 0, 2, 1]], beats: [[0, 3], [0, 2, 3], [0, 3, 5]], cells: [[0, 2, 3, 5], [0, 1, 2, 3], [0, 3, 4, 5], [0, 2, 3]], hold: [0, 3] },
    vigilia: { name: tr`Vigília`, why: tr`uma longa espera`, n: 8, strong: [0, 4], e: [.42, .5], modes: ['dorico', 'eolio'], keys: ['harpa'], coda: 'cellos',
      harmony: [{ a: [0, 3, 0, 4], b: [5, 2, 3, 0], c: [5, 6, 0, 0] }, { a: [0, 6, 3, 0], b: [0, 5, 3, 4], c: [2, 5, 6, 0] }, { a: [5, 0, 3, 0], b: [2, 6, 3, 4], c: [5, 3, 6, 0] }],
      runs: [[0, 1, 2, 3, 2, 1, 2, 1], [0, 2, 1, 2, 3, 2, 1, 2]], beats: [[0], [0, 4]], cells: [[0, 4], [0, 3, 4], [0, 4, 6], [0, 2, 4]], hold: [0] },
    cacada: { name: tr`Caçada`, why: tr`todos contra um`, n: 10, strong: [0, 3, 6, 8], e: [.2, .235], modes: ['eolio', 'frigio', 'dorico'], keys: ['pizz'], coda: 'trompas',
      harmony: [{ a: [0, 0, 5, 6], b: [0, 1, 6, 0], c: [3, 3, 5, 6] }, { a: [0, 6, 0, 5], b: [0, 0, 1, 6], c: [5, 5, 6, 6] }, { a: [0, 3, 0, 6], b: [5, 6, 0, 0], c: [1, 1, 6, 6] }],
      runs: [[0, 0, 2, 0, 0, 2, 0, 3, 0, 2], [0, 2, 0, 1, 2, 1, 3, 2, 1, 2], [0, 0, 1, 2, 0, 1, 3, 1, 2, 1]], beats: [[0, 3, 6, 8], [0, 3, 6], [0, 2, 3, 6, 8]], cells: [[0, 3, 6, 8], [0, 6], [0, 3, 6], [0, 2, 3, 6]], hold: [0, 6] }
  };
  const LIKE = { W: ['marcha', 'vigilia'], U: ['orbita', 'vigilia'], B: ['submundo', 'peste'], R: ['fissao', 'cacada'], G: ['roda', 'saga'] }; // as cores dos decks puxam para um lado

  /* Quem é quem: as cores do comandante escolhem a voz de cada jogador, sem repetir. A voz canta; o toque marca a vida */
  const VOICE = { W: ['violino', 'trompete'], U: ['flauta', 'clarineta'], B: ['cellos', 'clarineta'], R: ['trompas', 'alaude'], G: ['oboe', 'flauta'] }, VOICES = ['violino', 'trompas', 'cellos', 'oboe', 'flauta', 'alaude', 'clarineta', 'trompete'];
  const TOUCH = { violino: 'arcos', flauta: 'harpa', oboe: 'harpa', alaude: 'alaude', cellos: 'piano', trompas: 'piano', clarineta: 'pizz', trompete: 'pizz' }, TOUCHES = ['harpa', 'piano', 'alaude', 'arcos', 'pizz'];
  function cast(colors, seed = 0) {
    const used = new Set(), hand = new Set(), turn = Math.floor(rng(seed + 7)() * VOICES.length), all = VOICES.map((_, i) => VOICES[(i + turn) % VOICES.length]), out = colors.map(() => null);
    const take = (i, list) => { const v = list.find(x => !used.has(x)); if (v) { used.add(v); out[i] = { voice: v }; } };
    colors.forEach((c, i) => { if (c) take(i, [...c].flatMap(k => VOICE[k] || [])); }); out.forEach((o, i) => { if (!o) take(i, all); if (!out[i]) out[i] = { voice: all[i % all.length] }; });
    out.forEach((o, i) => { const t = [TOUCH[o.voice], ...TOUCHES].find(x => !hand.has(x)); o.touch = t || TOUCHES[i % 5]; o.up = t ? 0 : 12; hand.add(o.touch); }); return out;
  }

  /* A leitura da partida. Cada jogada traz a vida de todos depois dela: { p, from, n, kind, lives: [vida ou null], at } */
  function read(moves, winner, seed, start = 40, colors = []) {
    const r = rng(seed + 31), life = moves.filter(m => m.lives), hits = moves.filter(m => m.n < 0 && m.kind !== 'out'), total = hits.reduce((a, m) => a - m.n, 0) || 1, heal = moves.reduce((a, m) => a + Math.max(0, m.n || 0), 0);
    let lead = -1, swaps = 0; life.forEach(m => { const top = Math.max(...m.lives.map(x => x === null ? -99 : x)), who = m.lives.indexOf(top); if (m.lives.filter(x => x === top).length === 1 && who !== lead) { if (lead >= 0) swaps++; lead = who; } });
    const own = winner >= 0 ? life.map(m => m.lives[winner]).filter(x => x !== null) : [], low = own.length ? Math.min(...own) : start, end = own.length ? own[own.length - 1] : start;
    const last = life.filter(m => { const foes = m.lives.filter((x, i) => x !== null && i !== winner); return winner >= 0 && m.lives[winner] !== null && foes.length && Math.min(...foes) - m.lives[winner] >= start / 10; }).length / Math.max(1, life.length); // quanto tempo o vencedor passou em último
    const cmd = hits.filter(m => m.from !== undefined).reduce((a, m) => a - m.n, 0) / total, big = hits.filter(m => m.kind !== 'small').length / Math.max(1, hits.length), mins = moves.length > 1 && moves[0].at ? (moves[moves.length - 1].at - moves[0].at) / 60000 : 60;
    const took = {}, fell = moves.findIndex(m => m.kind === 'out'), early = (fell < 0 ? moves : moves.slice(0, fell)).filter(m => m.n < 0); early.forEach(m => { took[m.p] = (took[m.p] || 0) - m.n; }); const focus = early.length > 5 ? Math.max(0, ...Object.values(took)) / early.reduce((a, m) => a - m.n, 0) : 0, // quanto do dano, até a primeira queda, foi num só
      seats = life[0] ? life[0].lives.length : 0, wide = hits.filter(m => m.kind === 'all').length / Math.max(1, hits.length), poison = Math.max(0, ...moves.map(m => m.poison || 0)), pace = total / Math.max(1, mins);
    const score = moves.length < 4 ? { saga: .4, orbita: .4, fissao: .4, submundo: .4, seda: .4, marcha: .4, roda: .4, vigilia: .4, peste: 0, cacada: 0 } : { marcha: wide * 2.6 + .1, peste: poison / 10 * 1.3, roda: clamp(heal / total) * 2.3 + .05, vigilia: mins > 25 ? clamp((1.3 - pace) / .8) * 1.9 : 0, cacada: seats > 2 ? clamp((focus - .5) / .2) * 1.4 : 0, saga: .5 + big * .8, orbita: clamp((mins - 55) / 60) + .2, fissao: clamp(swaps / Math.max(4, moves.length * .3)) * .9 + (end <= start / 5 ? .35 : 0) + clamp((45 - mins) / 40) * .3, submundo: cmd * 1.7 + .1, seda: last * 1.4 + (low <= start / 8 ? .35 : 0) };
    const mana = colors.flatMap((c, i) => i === winner ? [...(c || ''), ...(c || '')] : [...(c || '')]); mana.forEach(k => (LIKE[k] || []).forEach(s => { if (score[s]) score[s] += .4 / mana.length; }));
    const style = Object.keys(score).map(k => [k, score[k] + r() * .3]).sort((a, b) => b[1] - a[1])[0][0];
    return { style, end: winner < 0 ? 'aberto' : last > .4 ? 'virada' : low <= start / 8 ? 'sobrevivente' : end >= start * .7 ? 'soberano' : 'triunfo', low, last, swaps, cmd };
  }

  function setup(seed, style) {
    const r = rng(seed); r(); const pick = l => l[Math.floor(r() * l.length)], name = STYLES[style] ? style : pick(Object.keys(STYLES)), S = STYLES[name];
    const o = { r, pick, name, S, n: S.n, home: 50 + shift(seed), mode: pick(S.modes), pace: S.e[0] + r() * (S.e[1] - S.e[0]), harmony: pick(S.harmony), run: pick(S.runs), run2: pick(S.runs), drums: pick(S.beats), cell: pick(S.cells), cell2: pick(S.cells), keys: pick(S.keys) };
    o.vary = () => { o.run = pick(S.runs); o.run2 = pick(S.runs); o.drums = pick(S.beats); o.cell = pick(S.cells); o.cell2 = pick(S.cells); if (r() < .5) o.harmony = pick(S.harmony); }; // a mesma linguagem, com outro desenho
    o.tonic = o.home; o.clock = (k = 1) => { o.e = o.pace * k; o.beat = o.e * 2; o.bar = o.e * o.n; }; o.clock(); return o;
  }
  const RANGE = { violinos: [62, 88], violas: [52, 76], cellos: [43, 69], flauta: [67, 88], trompas: [45, 72], trombones: [41, 62], vidro: [64, 86], piano: [48, 88], harpa: [50, 88], violino: [57, 86], oboe: [59, 81], alaude: [52, 79], sinos: [60, 76], arcos: [43, 84], trompete: [57, 79], clarineta: [52, 82], pizz: [38, 84] };
  const PLUCK = ['piano', 'harpa', 'alaude', 'sinos', 'arcos', 'pizz'];

  function desk(o, notes) {
    const hum = (t, v, loose) => [Math.max(0, t + (o.r() - .5) * 2 * loose), clamp(v * (.93 + o.r() * .14), .04)];
    const put = (inst, m, t, v, len, x = {}) => { const [at, f] = hum(t, v, x.tight ? .003 : .009); notes.push({ t: at, inst, m, v: f, len, ...x }); };
    const semi = (mode, d) => MODES[mode][mod(d, 7)] + 12 * Math.floor(d / 7);
    const hit = (name, t, v, x = {}) => put(Gravado.drum(name), name, t, v, undefined, { tight: 1, tune: o.tonic, ...x });
    let last = [57, 62, 67, 72].map(m => m + o.home - 50); // as quatro vozes caminham o mínimo de um acorde ao outro, como num coral
    // O quinto grau pede a sensível, menos nos modos que não a têm
    const chordOf = (mode, c, major) => [0, 2, 4].map((x, i) => mod(o.tonic + semi(mode, c + x) + (i === 1 && (major || mode === 'eolio' && mod(c, 7) === 4) && mod(semi(mode, c + 2) - semi(mode, c), 12) === 3 ? 1 : 0), 12));
    const voices = tones => { const used = []; last = last.map((m, i) => { const base = [57, 62, 67, 72][i] + (o.home - 50); let best = m, low = 99; for (let k = base - 7; k <= base + 7; k++) if (tones.includes(mod(k, 12)) && !used.includes(k)) { const cost = Math.abs(k - m) + Math.abs(k - base) * .25 + (used.some(u => mod(u, 12) === mod(k, 12)) ? 2 : 0); if (cost < low) { low = cost; best = k; } } used.push(best); return best; }).sort((a, b) => a - b); return last; };
    const near = (pc, floor) => floor + mod(pc - floor, 12);
    const pad = (tones, t, v, len, { dark = false, swell = .5, full = true, thin = false } = {}) => {
      const [a, b, c, d] = voices(tones), root = tones[0], x = { att: .45, swell, rel: 1.1 };
      put('baixo', near(root, 33), t, v * .9, len, { ...x, swell: 0 }); put(dark ? 'tremulo' : 'cellos', near(root, 43), t, v, len, x); if (thin) return [a, b, c, d]; put('cellos', a, t, v * .8, len, x); put('violas', b, t, v * .85, len, x); put('violas', c, t, v * .75, len, { ...x, pan: .2 });
      if (full) { put('violinos', d, t, v * .8, len, x); if (v > .5) put('violinos', d + (tones.includes(mod(d + 5, 12)) ? 5 : tones.includes(mod(d + 4, 12)) ? 4 : 3), t, v * .55, len, { ...x, pan: -.2 }); }
      return [a, b, c, d];
    };
    // Um desenho que se repete, sobre as notas do acorde
    const four = (tones, floor) => { const low = near(tones[0], floor); return [low, near(tones[2], low), low + 12, near(tones[1], low + 12)]; };
    const run = (tones, pattern, t, v, double, inst = 'arcos', floor = 45, len = .3) => {
      const q = four(tones, floor), n = o.n * (double ? 2 : 1), strong = o.S.strong.map(x => x * (double ? 2 : 1));
      for (let i = 0; i < n; i++) { const m = q[pattern[i % pattern.length]], acc = i === 0 ? 1 : strong.includes(i) ? .8 : i % 2 ? .5 : .62; put(inst, m, t + i * o.bar / n, v * acc, len, { tight: 1, pan: i % 2 ? .25 : -.05 }); if (inst === 'arcos' && v > .55 && strong.includes(i)) put('arcos', m + 12, t + i * o.bar / n, v * acc * .7, .3, { tight: 1, pan: -.4 }); }
    };
    // Uma melodia num instrumento: a linha inteira muda de oitava, para não quebrar o desenho; corda dedilhada repete a nota longa
    const sing = (inst, row, t, v, x = {}) => {
      if (!row.length) return; const [a, b] = RANGE[inst], mean = row.reduce((s, q) => s + q[1], 0) / row.length, up = 12 * Math.round(((a * .42 + b * .58) - mean) / 12), soft = PLUCK.includes(inst);
      row.forEach(([at, m, len], i) => { let k = m + up; while (k < a) k += 12; while (k > b) k -= 12; put(inst, k, t + at, v * (i ? .9 : 1), len + (soft ? 1.4 : .16), { att: soft ? 0 : i ? .07 : .12, ...x }); if (inst === 'alaude' && len > o.e * 2.5) for (let j = 1; j * o.e / 2 < len - .05; j++) put(inst, k, t + at + j * o.e / 2, v * (.36 + .24 * j * o.e / 2 / len), .4, { ...x, tight: 1 }); });
    };
    const motif = (tune, mode, t, gap, count = 5) => {
      if (!tune.score) return plain(tune, mode, t, gap, count);
      let row = score(tune); const at = [...new Set(row.map(x => x[0]))]; if (at.length > count && count < 5) row = row.filter(x => x[0] <= at[count - 1]).map(x => [x[0], x[1], Math.min(x[2], 3)]);
      const from = count < 5 ? row[0][0] : 0, u = gap * (count - 1 + 2.4) / (count < 5 ? Math.max(3, Math.max(...row.map(x => x[0] + x[2])) - from) : 8); return row.map(([c, d, l]) => [t + (c - from) * u, o.tonic + 12 + semi(mode, deg(d)), l * u]);
    };
    const plain = (tune, mode, t, gap, count) => tune.slice(0, count).map((d, i) => [t + i * gap, o.tonic + 12 + semi(mode, deg(d)), i === count - 1 ? gap * 2.4 : gap]);
    return { put, semi, hit, chordOf, voices, near, pad, run, sing, four, motif };
  }

  /* O acompanhamento de um compasso em cada linguagem. E: quanto a orquestra enche, de 0 a 1 */
  const PLAY = {
    saga(o, D, { t, tones, E, at, dark, still }) {
      D.pad(tones, t, .24 + .62 * E, o.bar + .35, { dark: dark || E > .85 && at === 3, full: E > .28, swell: at === 3 ? .95 : .5 });
      const q = D.four(tones, 50); if (E < .62) o.run2.forEach((x, j) => { if (E > .25 || j % 2 === 0) D.put(o.keys, q[x], t + j * o.e, .26 + (j % 4 ? 0 : .12) + E * .15, o.e * 2.5, { pan: j % 2 ? .3 : -.3 }); });
      if (E > .38) D.run(tones, o.run, t, .3 + .6 * E, E > .72); if (E > .3) D.hit(E > .75 ? 'bumbo' : 'pulso', t, .35 + .4 * E);
      if (E > .5) o.drums.forEach((x, j) => D.hit(j ? 'tambor2' : 'tambor', t + x * o.e, (j ? .3 : .45) + .4 * (E - .4), { pan: j % 2 ? .35 : -.25 }));
      if (E > .8) [4, 12].forEach(x => D.hit('bigorna', t + x * o.e / 2, .3 + .2 * E, { pan: .4 })); if (E > .7 && at === 3 && !still) D.hit('timpano', t + o.beat * 2, .35 + .3 * E);
    },
    orbita(o, D, { t, tones, E, at, still, far }) { // o relógio não para, e tudo cresce em volta dele
      const v = .2 + .7 * E, [a, b, c, d] = D.voices(tones); [[36, 0], [48, 1], [55, 2]].slice(0, E > .3 ? 3 : 2).forEach(([f, x]) => D.put('orgao', D.near(tones[x], f), t, v * (x ? .75 : .95), o.bar + .3, { att: .4, swell: E > .6 ? .9 : .5, rel: 1.2 }));
      D.put('baixo', D.near(tones[0], 33), t, v * .8, o.bar + .2, { att: .3 }); const q = D.four(tones, 57); o.run.forEach((x, j) => { D.put('piano', q[x] + (E > .55 ? 12 : 0), t + j * o.e, .3 + (j ? 0 : .12) + E * .28, o.e * 3, { pan: j % 2 ? .25 : -.25, tight: 1 }); });
      if (!far) [0, 2, 4].forEach((x, j) => D.hit(j ? 'relogio' : 'relogio2', t + x * o.e, (j ? .3 : .4) + .12 * E, { pan: j ? .3 : -.3 }));
      if (E > .35) { D.put('violas', b, t, v * .7, o.bar + .3, { att: .5, swell: .6 }); D.put('cellos', a, t, v * .7, o.bar + .3, { att: .5, swell: .6 }); D.put('violinos', D.near([7, 0].map(x => mod(o.tonic + x, 12)).find(x => tones.includes(x)) ?? tones[2], 79), t, v * .5, o.bar + .3, { att: .5 }); }
      if (E > .55) { D.put('violinos', d, t, v * .8, o.bar + .3, { att: .4, swell: .6 }); D.run(tones, o.run2, t, .25 + .5 * E, true); D.hit('pulso', t, .6); } if (E > .72) { ['trombones', 'trompas'].forEach((k, z) => D.put(k, D.near(tones[z * 2], z ? 50 : 41), t, v * .85, o.bar, { att: .15, swell: .7 })); D.hit('bumbo', t, .5 + .3 * E); if (at === 3 && !still) D.hit('timpano', t + 4 * o.e, .5); }
    },
    fissao(o, D, { t, tones, E, at, dark }) { // semicolcheias que aceleram, e um chão que falta
      const v = .22 + .68 * E, [a, b, c, d] = D.voices(tones); D.run(tones, o.run, t, v, true, 'arcos', E > .5 ? 57 : 50); if (E > .6) D.run(tones, o.run2, t, v * .7, true, 'arcos', 69);
      D.put(dark ? 'tremulo' : 'cellos', D.near(tones[0], 40), t, v * .8, o.bar + .3, { att: .3, swell: at === 3 ? .95 : .5 }); if (E > .25) D.put('violinos', d + (E > .7 ? 12 : 0), t, v * .75, o.bar + .3, { att: .5, swell: .85 }); if (E > .45) D.put('violas', b, t, v * .75, o.bar + .3, { att: .4, swell: .8 });
      if (at % 2 === 0) { D.put('piano', D.near(tones[0], 36), t, .4 + .4 * E, o.bar * 1.8); D.put('piano', D.near(tones[0], 48), t, .3 + .4 * E, o.bar * 1.8); } if (E > .3) o.drums.forEach((x, j) => D.hit('pulso', t + x * o.e, (j ? .4 : .6) + .2 * E));
      if (E > .65) { o.S.strong.forEach((x, z) => ['trombones', 'trompas'].forEach((k, w) => D.put(k, D.near(tones[w * 2], w ? 50 : 41), t + x * o.e, v * (z ? .7 : .85), o.e * 1.5, { att: .02, rel: .5 }))); D.hit('tambor', t, .4 + .4 * E); D.hit('relogio2', t + o.beat, .4); D.hit('relogio2', t + 3 * o.beat, .4); }
    },
    submundo(o, D, { t, tones, E, at }) { // sete tempos, alaúde e tambor de mão
      const v = .28 + .62 * E, q = D.four(tones, 50); o.run.forEach((x, j) => { D.put('alaude', q[x], t + j * o.e, v * (o.S.strong.includes(j) ? .95 : .66), .9, { tight: 1, pan: -.35 }); if (E > .42) D.put('arcos', q[x] - 12, t + j * o.e, v * (o.S.strong.includes(j) ? .85 : .5), .28, { tight: 1, pan: .3 }); });
      D.put('baixo', D.near(tones[0], 33), t, v * .8, o.bar + .1, { att: .05 }); D.put('cellos', D.near(tones[0], 43), t, v * .6, o.bar + .2, { att: .3, swell: .5 }); if (E > .5) { D.put('violas', D.near(tones[2], 55), t, v * .6, o.bar + .2, { att: .3 }); D.put('violinos', D.near(tones[0], 74), t, v * .5, o.bar + .2, { att: .4 }); }
      if (E > .16) { o.drums.forEach((x, j) => D.hit('dum', t + x * o.e, (j ? .45 : .6) + .25 * E, { pan: -.15 })); [2, 3, 5, 6].filter(x => !o.drums.includes(x)).forEach((x, j) => D.hit('tek', t + x * o.e, .26 + .3 * E * (j % 2 ? .7 : 1), { pan: .3 })); } if (E > .35) D.hit('aro', t, .4 + .4 * E);
      if (E > .62) { D.hit('tambor', t, .35 + .45 * E); D.hit('tambor2', t + 4 * o.e, .3 + .4 * E, { pan: .3 }); [2, 6].forEach(x => D.hit('bigorna', t + x * o.e, .22 + .25 * E, { pan: .45 })); D.put('trombones', D.near(tones[0], 41), t, v * .8, o.e * 1.8, { att: .02, rel: .6 }); D.put('trompas', D.near(tones[2], 48), t + 4 * o.e, v * .75, o.e * 1.6, { att: .02, rel: .6 }); } if (E > .8 && at === 3) [4, 4.5, 5, 5.5, 6, 6.5].forEach((x, j) => D.hit(j % 2 ? 'tek' : 'tambor2', t + x * o.e, .4 + j * .08));
    },
    seda(o, D, { t, tones, E, at, still }) { // piano e cordas de perto, sem peso até precisar
      const v = .2 + .66 * E, q = D.four(tones, 45), w = [q[0], q[1], q[2], q[3], q[1] + 12, q[2] + 12], line = [0, 2, 3, 4, 3, 2]; line.forEach((x, j) => D.put(o.keys, w[Math.min(5, x + (E > .5 && j === 3 ? 1 : 0))], t + j * o.e, .3 + (j ? 0 : .14) + E * .25, o.e * 3.4, { pan: j % 2 ? .22 : -.22 }));
      if (E > .22) D.put(o.keys === 'harpa' ? 'piano' : 'harpa', D.near(tones[1], 72), t + 3 * o.e, .24 + .3 * E, 1.6, { pan: .4 }); if (E > .16) D.pad(tones, t, v * .8, o.bar + .35, { thin: E < .34, full: E > .5, swell: at === 3 ? .9 : .5 }); else D.put('cellos', D.near(tones[0], 43), t, v * .8, o.bar + .3, { att: .5 });
      if (at % 2 === 0 && E < .5) D.put('vidro', D.near(tones[2], 74), t + o.e, .22 + .2 * E, o.bar * 1.4, { att: .8 }); if (E > .55) { D.run(tones, o.run, t, .22 + .5 * E, E > .78); o.drums.forEach((x, j) => D.hit(j ? 'aro' : 'bumbo', t + x * o.e, .3 + .4 * E * (j ? .7 : 1))); }
      if (E > .75) { D.put('trompas', D.near(tones[0], 48), t, v * .75, o.bar + .1, { att: .15, swell: .7 }); D.put('trombones', D.near(tones[2], 43), t, v * .6, o.bar + .1, { att: .15, swell: .7 }); if (at === 3 && !still) D.hit('timpano', t + 3 * o.e, .5); }
    },
    marcha(o, D, { t, tones, E, at, dark, far }) { // caixa, passo firme e metais
      const v = .24 + .62 * E, q = D.four(tones, 41); o.S.strong.forEach((x, j) => { D.put('pizz', j ? q[1] : q[0], t + x * o.e, .5 + .3 * E, 1, { tight: 1 }); D.put('baixo', D.near(tones[j ? 2 : 0], 33), t + x * o.e, v * .8, o.e * 2.6, { att: .03 }); });
      if (!far || at === 3) [0, 2, 3, 4, 6, 6.5, 7].forEach((x, j) => D.hit(j % 2 ? 'caixa2' : 'caixa', t + x * o.e, (x % 4 ? .2 : .32) + .34 * E, { pan: .2 })); D.pad(tones, t, v * .75, o.bar + .3, { dark, thin: E < .24, full: E > .45 });
      if (E > .34) D.run(tones, o.run, t, .24 + .55 * E, E > .8, 'arcos', 50); if (E > .4) o.drums.forEach((x, j) => D.hit(j ? 'tambor2' : 'bumbo', t + x * o.e, .3 + .4 * E, { pan: -.2 }));
      if (E > .55) [[0, 1.6], [3, .8], [4, 2.4]].forEach(([x, l]) => ['trombones', 'trompas'].forEach((k, w) => D.put(k, D.near(tones[w * 2], w ? 50 : 41), t + x * o.e, v * (x === 3 ? .6 : .8), l * o.e, { att: .02, rel: .5 }))); if (E > .7 && at === 3) [4, 5, 5.5, 6, 6.5, 7, 7.25, 7.5, 7.75].forEach((x, j) => D.hit(j % 2 ? 'caixa2' : 'caixa', t + x * o.e, .3 + j * .06)); if (E > .75) D.put('trompete', D.near(tones[0], 69), t + 4 * o.e, v * .7, o.e * 3, { att: .04, pan: .2 });
    },
    peste(o, D, { t, tones, E, at, dark }) { // passos miúdos, clarineta grave e vidro
      const v = .22 + .6 * E, q = D.four(tones, 50); o.run.forEach((x, j) => { if (E > .3 || [0, 3, 6].includes(j)) D.put('pizz', q[x], t + j * o.e, .3 + (o.S.strong.includes(j) ? .2 : 0) + .3 * E, .9, { tight: 1, pan: j % 2 ? .4 : -.4 }); }); D.put('clarineta', D.near(tones[0], 52), t, v * .8, o.bar + .2, { att: .3, swell: .6 }); D.put('baixo', D.near(tones[0], 33), t, v * .7, o.bar, { att: .2 });
      if (at % 2) { D.put('vidro', D.near(tones[2], 74), t, .24 + .2 * E, o.bar * 1.2, { att: 1 }); D.put('vidro', D.near(tones[2], 74) + 1, t + o.bar * .5, .16 + .16 * E, o.bar * .7, { att: 1 }); } if (E > .3) D.put('tremulo', D.near(tones[0], 45), t, v * .7, o.bar + .3, { att: .5, swell: at === 3 ? .95 : .5 });
      if (E > .42) { o.drums.forEach((x, j) => D.hit(j ? 'relogio' : 'pulso', t + x * o.e, .45 + .2 * E, { pan: j % 2 ? .4 : -.2 })); D.put('violas', D.near(tones[1], 58), t, v * .6, o.bar + .2, { att: .4, swell: .8 }); } if (E > .6) { D.run(tones, o.run2, t, .2 + .5 * E, E > .8, 'arcos', 57); D.put('trombones', D.near(tones[0], 41), t, v * .75, o.bar * .7, { att: .3, swell: .95, rel: .3 }); D.hit('bumbo', t, .4 + .3 * E); } if (E > .74) o.S.strong.forEach(x => D.hit('tambor', t + x * o.e, .35 + .35 * E));
    },
    roda(o, D, { t, tones, E, at }) { // dança: alaúde, pizzicato e pandeiro de aro
      const v = .26 + .5 * E, q = D.four(tones, 55); [0, 2, 3, 5].forEach((x, j) => (j % 2 ? [3] : E > .5 ? [1, 3] : [0, 1, 3]).forEach((n, k) => D.put('alaude', q[n], t + x * o.e + k * .012, v * (x % 3 ? .5 : .7), .45, { tight: 1, pan: -.3, rel: .25 }))); D.put('pizz', D.near(tones[0], 38), t, .5 + .3 * E, 1); D.put('pizz', D.near(tones[2], 38), t + 3 * o.e, .42 + .3 * E, 1);
      if (E > .18) { D.hit('aro', t, .3 + .35 * E); D.hit('tek', t + 2 * o.e, .2 + .2 * E, { pan: .3 }); D.hit('dum', t + 3 * o.e, .26 + .3 * E); D.hit('tek', t + 5 * o.e, .22 + .2 * E, { pan: .3 }); } if (E > .34) { D.put('cellos', D.near(tones[0], 43), t, v * .6, o.bar + .15, { att: .1 }); D.put('violas', D.near(tones[1], 57), t, v * .5, o.bar + .15, { att: .15 }); }
      if (E > .5) D.run(tones, o.run, t, .24 + .5 * E, false, 'arcos', 62); if (E > .62) { D.put('violinos', D.near(tones[2], 72), t, v * .6, o.bar + .15, { att: .15 }); D.put('trompas', D.near(tones[0], 50), t, v * .65, o.bar, { att: .08 }); o.drums.forEach((x, j) => D.hit(j ? 'tambor2' : 'tambor', t + x * o.e, .25 + .4 * E)); } if (E > .8 && at === 3) D.hit('bumbo', t, .6);
    },
    vigilia(o, D, { t, tones, E, at, dark }) { // coral lento de órgão e cordas, com sinos ao longe
      const v = .22 + .62 * E, [a, b, c, d] = D.voices(tones); [[D.near(tones[0], 36), .9], [a - 12, .6], [b, .6], [c, .5]].forEach(([m, k]) => D.put('orgao', m, t, v * k, o.bar + .3, { att: .4, rel: 1.4 })); D.put('baixo', D.near(tones[0], 33), t, v * .7, o.bar + .2, { att: .4 });
      if (E > .16) { D.put('cellos', a, t, v * .75, o.bar + .4, { att: .6, swell: .5 }); D.put('violas', b, t, v * .65, o.bar + .4, { att: .6, swell: .5 }); } if (at === 0) D.put('sinos', D.near(tones[0], 60), t, .26 + .3 * E, 4.8, { pan: .4 }); if (E > .3) { const q = D.four(tones, 50); o.run.forEach((x, j) => { if (E > .5 || j % 2 === 0) D.put('harpa', q[x], t + j * o.e, .26 + .24 * E, 2, { pan: j % 2 ? .3 : -.3 }); }); D.put('violinos', d, t, v * .7, o.bar + .4, { att: .6, swell: .6 }); }
      if (E > .52) { D.put('trompas', D.near(tones[0], 50), t, v * .75, o.bar + .1, { att: .3, swell: .6 }); D.put('trombones', D.near(tones[2], 43), t, v * .65, o.bar + .1, { att: .3, swell: .6 }); D.hit('bumbo', t, .3 + .4 * E); } if (E > .66) { D.run(tones, o.run2, t, .2 + .45 * E, true); D.hit('timpano', t + 4 * o.e, .3 + .25 * E); D.hit('tambor', t, .4 * E + .2); }
    },
    cacada(o, D, { t, tones, E, at, dark }) { // cinco tempos, tambores que perseguem e trompas que chamam
      const v = .26 + .62 * E, q = D.four(tones, 45); o.run.forEach((x, j) => { if (E > .24 || o.S.strong.includes(j)) D.put(E > .4 ? 'arcos' : 'pizz', q[x], t + j * o.e, v * (o.S.strong.includes(j) ? .95 : .55), .3, { tight: 1, pan: j % 2 ? .25 : -.1 }); });
      D.put(dark ? 'tremulo' : 'cellos', D.near(tones[0], 43), t, v * .7, o.bar + .2, { att: .2, swell: at === 3 ? .95 : .5 }); D.put('baixo', D.near(tones[0], 33), t, v * .8, o.bar, { att: .04 }); o.drums.forEach((x, j) => { if (E > .2 || !j) D.hit(E > .5 ? j ? 'tambor2' : 'tambor' : 'aro', t + x * o.e, (j ? .3 : .42) + .4 * E, { pan: j % 2 ? .35 : -.3 }); });
      if (at % 2 && E > .22) { D.put('trompas', D.near(tones[0], 50), t + 6 * o.e, v * .65, o.e * 1.7, { att: .03 }); D.put('trompas', D.near(tones[2], 50), t + 8 * o.e, v * .7, o.e * 2.4, { att: .03 }); } if (E > .42) { D.put('violas', D.near(tones[1], 57), t, v * .6, o.bar + .2, { att: .2, swell: .7 }); D.put('violinos', D.near(tones[2], 70), t, v * .55, o.bar + .2, { att: .3, swell: .85 }); }
      if (E > .6) { D.hit('bumbo', t, .4 + .35 * E); [0, 6].forEach(x => D.put('trombones', D.near(tones[0], 41), t + x * o.e, v * .8, o.e * 2, { att: .02, rel: .5 })); } if (E > .76) { [3, 8].forEach(x => D.hit('bigorna', t + x * o.e, .3 + .2 * E, { pan: .4 })); if (at === 3) [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5].forEach((x, j) => D.hit(j % 2 ? 'tambor2' : 'tambor', t + x * o.e, .35 + j * .07)); }
    }
  };
  // A melodia: o tema da pessoa, conduzido pelas notas do acorde (musica.js). No acorde de casa, o tema aparece inteiro, como ela o compôs
  function tuneOver(o, D, mode, tune, cell, c, prev, whole) {
    const row = whole ? null : Musica.line(tune, cell, c, prev, o.S.strong, null), len = (j, at) => ((at[j + 1] === undefined ? o.n : at[j + 1]) - at[j]) * o.e; if (row) return [row[row.length - 1], row.map((d, j) => [cell[j] * o.e, o.tonic + D.semi(mode, d), len(j, cell)])];
    if (tune.score) { const S = score(tune), snap = c => Math.round(c * o.n / 8 * 2) / 2, top = S.filter((x, i) => !i || x[0] !== S[i - 1][0]); return [mod(deg(top[top.length - 1][1]), 7) + 7, S.map(([c, d, l]) => [snap(c) * o.e, o.tonic + D.semi(mode, 7 + deg(d)), (snap(c + l) - snap(c)) * o.e])]; } // com o ritmo que a pessoa escreveu
    const at = { 8: [0, 2, 3, 4, 6], 6: [0, 1, 2, 3, 4], 7: [0, 1, 2, 4, 5], 10: [0, 2, 3, 6, 8] }[o.n], line = tune.map(d => 7 + deg(d)); return [mod(line[4], 7) + 7, line.map((d, j) => [at[j] * o.e, o.tonic + D.semi(mode, d), len(j, at)])];
  }
  // Quem canta o quê, conforme a orquestra enche
  function melody(o, D, row, t, E, voice, pan) {
    const v = .4 + .48 * E; if (E < .4) return D.sing(voice, row, t, v + .06, { pan }); if (E < .7) { D.sing(voice, row, t, v, { pan }); D.sing(voice === 'cellos' ? 'violas' : 'cellos', row, t, v * .75, { pan }); if (E > .55) D.sing('violinos', row, t, v * .6); return; }
    D.sing('violinos', row.map(([a, m, l]) => [a, m + 12, l]), t, v); D.sing('trompas', row, t, v * .95); D.sing('violas', row, t, v * .65); if (['violino', 'oboe', 'alaude', 'flauta', 'trompete', 'clarineta'].includes(voice)) D.sing(voice, row, t, v * .8, { pan }); if (E > .88) D.sing('trombones', row.filter((_, j) => j % 2 === 0), t, v * .6);
  }
  // Por baixo da melodia, uma linha lenta que anda no sentido contrário
  function counter(o, D, tones, row, t, E, inst) { if (E < .5 || !row.length) return; const down = row[row.length - 1][1] > row[0][1], a = D.near(tones[down ? 2 : 1], 55), b = D.near(tones[down ? 1 : 2], down ? a - 11 : a), h = o.S.strong[o.S.strong.length - 1] * o.e; D.put(inst, a, t, .22 + .4 * E, h + .1, { att: .15, pan: -.2 }); D.put(inst, b, t + h, .2 + .4 * E, o.bar - h + .2, { att: .12, pan: -.2 }); }

  function write({ moves, tunes, sides, winner, seed, limit = 48, colors = [], start = 40 }) {
    const story = read(moves, winner, seed, start, colors), o = setup(seed, story.style), S = o.S, notes = [], D = desk(o, notes), who = cast(tunes.map((_, i) => colors[i] || ''), seed), cue = new Map(), snaps = new Map(), first = winner >= 0 ? winner : moves[0] ? moves[0].p : 0;
    const outs = moves.filter(m => m.kind === 'out').length, rest = moves.length - outs, room = Math.max(6, Math.floor(limit / o.bar)), least = Math.min(room, o.bar < 2 ? 12 : 8);
    // Reparte as jogadas pelos compassos. A eliminação tem um só para ela
    let bars, per = Math.max(1.5, rest / Math.max(1, Math.min(room, Math.max(least, Math.ceil(rest / 3) + outs)) - outs));
    for (;; per *= 1.12) {
      bars = []; let now = null, left = 0; moves.forEach(m => { if (m.kind === 'out') { bars.push({ out: m, moves: [m] }); now = null; left = 0; return; } if (left < .999 / per || !now) { bars.push(now = { moves: [] }); left = 1; } now.moves.push(m); left -= 1 / per; });
      if (bars.length <= room || per > 400) break;
    }
    while (bars.length < least || bars.length % 2) bars.push({ moves: [] });
    const B = bars.length, hurt = bars.map(b => b.moves.reduce((a, m) => a + Math.abs(m.n || 0) * (m.kind === 'all' ? 1.5 : 1), 0)), worst = Math.max(1, ...hurt);
    // O tom muda a cada queda, sempre por terças, e a última parte fica um tom abaixo: o final volta para casa subindo
    const parts = 1 + bars.filter((b, i) => b.out && i < B - 1).length, keys = parts === 1 ? [0] : [0, ...[3, -4, 3, -4].slice(0, parts - 2), -2];
    let t0 = 0, prev = null, after = 0, dark = false, alive = tunes.length, E = .25, part = 0, step = 0, chief = first;

    bars.forEach((b, i) => {
      const last = i === B - 1, prog = i / Math.max(1, B - 1); o.clock(S.rush ? 1.14 - .3 * prog : last ? 1.08 : 1);
      if (b.moves[0]) { const m = b.moves[b.moves.length - 1]; dark = b.moves[0].dark; alive = b.moves[0].alive; if (m.lives) { const top = Math.max(...m.lives.map(x => x === null ? -99 : x)), k = m.lives.indexOf(top); if (m.lives[k] !== null) chief = k; } }
      const at = step % 4, phrase = Math.floor(step / 4), mode = dark && !b.out ? 'frigio' : o.mode, line = phrase % 3 === 2 ? 'c' : phrase % 2 ? 'b' : 'a', c = o.harmony[line][at]; b.t = t0;
      if (b.out) { // tudo para: o golpe, a cauda na sala, e a voz de quem saiu dizendo o começo do seu tema
        const m = b.out, s = sides[m.p], tones = D.chordOf(o.mode, 0), slow = Math.max(o.bar, 3.3); cue.set(m.k, t0); snaps.set(m.k, t0 + Math.min(.8, o.beat)); D.hit('bumbo', t0, .95); D.hit('tambor', t0 + .012, .9, { pan: s }); D.hit('gongo', t0, .4); D.hit('timpano', t0, .4);
        ['trombones', 'trompas'].forEach((q, k) => { D.put(q, D.near(tones[0], k ? 48 : 41), t0, .85, 1.1, { att: .03 }); D.put(q, D.near(tones[2], k ? 48 : 41), t0, .75, 1.1, { att: .03 }); }); D.put('baixo', D.near(tones[0], 30), t0, .9, 1.1, { att: .02 });
        if (!last) { D.put('tremulo', D.near(tones[0], 45), t0 + 1.1, .36, slow - .8, { swell: .5, att: .4 }); D.put('sinos', D.near(tones[0], 60), t0 + 1, .5, 4, { pan: s }); D.sing(who[m.p].voice, D.motif(tunes[m.p], 'eolio', 0, .55, 3), t0 + 1.15, .5, { pan: s * .6 }); }
        t0 += last ? o.bar : slow; part++; o.tonic = o.home + (keys[Math.min(part, keys.length - 1)] || 0); after = 2; prev = null; step = 0; if (!last) o.vary(); return;
      }
      const goal = clamp((.26 + .34 * prog + .2 * (1 - alive / tunes.length) + .2 * hurt[i] / worst + (dark ? .08 : 0) + (b.moves.some(m => m.kind !== 'small') ? .06 : 0)) * (after === 2 ? .5 : after ? .8 : 1), .1); E = i ? E * .35 + goal * .65 : goal; if (after) after--;
      const tones = D.chordOf(mode, c), next = bars[i + 1] || {}; PLAY[o.name](o, D, { t: t0, tones, E, at, dark, still: last || next.out });
      if (dark) [0, .28].forEach((x, k) => S.strong.slice(0, 2).forEach(q => D.hit('pulso', t0 + q * o.e + x, k ? .36 : .5))); if (at === 3 && !last && E > .4 && !next.out) D.hit('prato', t0 + o.bar, .25 + .4 * E, { peak: 1 });
      // Quem lidera a mesa conduz a melodia. Na ponte, responde quem mais apanha
      const hitters = b.moves.filter(m => m.n < 0).map(m => m.p), lead = line === 'c' && hitters.length ? hitters[0] : at < 2 || !hitters.length ? chief : b.moves[0].from !== undefined ? b.moves[0].from : chief, cell = at === 3 ? S.hold : line === 'a' ? o.cell : o.cell2;
      if (i > 0 || B < 9) { let row; [prev, row] = tuneOver(o, D, mode, tunes[lead], cell, c, prev, at === 0 && mod(c, 7) === 0); melody(o, D, row, t0, E, who[lead].voice, (sides[lead] || 0) * .4); counter(o, D, tones, row, t0, E, 'violas'); }
      // Cada jogada se ouve no toque de quem mudou de vida, do lado em que senta; o golpe grande pesa
      const n = b.moves.length, grid = n <= S.strong.length ? 0 : n <= o.n ? o.n : o.n * 2;
      b.moves.forEach((m, j) => {
        const t = t0 + (grid ? Math.floor(j * grid / n) * o.bar / grid : S.strong[Math.floor(j * S.strong.length / n)] * o.e) + (n > o.n * 2 ? (j % Math.ceil(n / o.n / 2)) * .03 : 0), s = sides[m.p], W = who[m.p]; let k = 7 + mod(deg(tunes[m.p][mod(j + i, 5)]), 7); while (![0, 2, 4].includes(mod(k - c, 7))) k += m.n > 0 ? 1 : -1;
        cue.set(m.k, t); let z = o.tonic + W.up + D.semi(mode, k); while (z > RANGE[W.touch][1]) z -= 12; D.put(W.touch, z, t, m.kind === 'small' ? .56 : .8, 1.6, { pan: s, tight: 1 }); if (m.n > 0) D.put('harpa', z + (z < 76 ? 12 : 0), t + .07, .45, 1.6, { pan: s, tight: 1 });
        if (m.kind === 'small') return;
        const a = m.from === undefined ? m.p : m.from; if (m.n > 0) { [0, 2, 4, 7].forEach((x, q) => D.put('harpa', o.tonic + 12 + D.semi(mode, c + x), t + q * .06, .6, 2, { pan: s })); return; } D.hit('tambor', t, .8, { pan: s }); D.hit('timpano', t, .45); ['trombones', 'trompas'].forEach((q, z2) => D.put(q, D.near(tones[z2 * 2], z2 ? 52 : 43), t, .72, .7, { att: .025, pan: sides[a] * .5 }));
        [4, 3, 2, 1].forEach(q => D.put('arcos', D.near(tones[q % 3], 74 - q * 6), Math.max(0, t - q * o.e / 4), .7 - q * .08, .3, { tight: 1, pan: sides[a] * (q / 4) + s * (1 - q / 4) })); if (m.kind === 'all') D.hit('gongo', t, .35);
      });
      t0 += o.bar; step++;
    });
    o.tonic = o.home; o.clock(S.rush ? .84 : 1); const body = t0; D.hit('prato', body, winner >= 0 && story.end !== 'sobrevivente' ? .85 : .35, { peak: 1 });
    const total = finale({ o, D, tune: tunes[first], voice: who[first].voice, t0: body, end: story.end, short: limit < 30 });
    notes.sort((a, b) => a.t - b.t); return { notes, cue, snaps, finale: body, total, bar: o.bar, bars: B, starts: bars.map(b => b.t), recorded: true, story, style: S.name, why: S.why, tone: TONES[mod(o.home, 12)], voice: who[first].voice };
  }

  /* O fim, contado do jeito que a vitória veio: por um fio, de virada, soberana ou em triunfo. Depois, a voz de quem venceu, sozinha, em tom maior */
  function finale({ o, D, tune, voice, t0, end, short }) {
    const S = o.S; if (end === 'aberto') { D.pad(D.chordOf(o.mode, 5), t0, .5, o.bar + .5); D.pad(D.chordOf(o.mode, 0), t0 + o.bar, .4, 4.4, { swell: .3 }); D.put('piano', o.tonic + 12, t0 + o.bar, .45, 4); return t0 + o.bar + 6.5; }
    const alone = end === 'sobrevivente' || end === 'virada', want = short ? 5.2 : 15, count = Math.max(short ? 2 : 4, Math.round(want / o.bar / 2) * 2), lift = Math.max(1, Math.round(count / 3)), base = o.harmony.a.concat(o.harmony.b); let t = t0, prev = null, row;
    // Por um fio e de virada começam quase no silêncio: a voz sozinha, e o coração embaixo
    if (alone) { const quiet = short ? 1.9 : 4.2, gap = quiet / 6; D.put('tremulo', D.near(o.tonic, 45), t, .36, quiet + .3, { att: .6, swell: .95 }); D.sing(voice, D.motif(tune, o.mode, 0, gap, 5), t + .1, .6); for (let x = 0; x < quiet - .3; x += .95) { D.hit('pulso', t + x, .55); D.hit('pulso', t + x + .28, .36); } t += quiet; D.hit('prato', t, .9, { peak: 1 }); }
    for (let i = 0; i < count; i++) {
      const up = i / count, rise = i >= count - lift, mode = rise ? 'maior' : o.mode, left = count - i, c = rise ? (left === 1 ? 4 : left % 2 ? 4 : 3) : base[i % base.length], tones = D.chordOf(mode, c), at = i % 4, E = Math.min(1, (alone ? .72 : .84) + .2 * up); o.clock((S.rush ? .84 : 1) * (left === 1 ? 1.1 : 1));
      PLAY[o.name](o, D, { t, tones, E, at: rise ? 1 : at, dark: false, still: true }); if (!['orbita', 'vigilia'].includes(o.name)) D.put('orgao', D.near(tones[0], 36), t, .65, o.bar + .2, { att: .15, rel: 1 }); if (end === 'soberano') S.strong.forEach((x, j) => { D.hit(j % 2 ? 'caixa2' : 'caixa', t + x * o.e, .5); D.hit('caixa', t + (x + 1) * o.e, .3); D.hit('caixa2', t + (x + 1.5) * o.e, .34); });
      [prev, row] = tuneOver(o, D, mode, tune, left === 1 ? S.strong : at === 3 ? S.hold : o.cell, c, prev, !rise && mod(c, 7) === 0 && at === 0); melody(o, D, row, t, Math.max(.9, E), voice, 0); counter(o, D, tones, row, t, E, 'trombones'); if (at === 3) D.hit('prato', t + o.bar, .55, { peak: 1 }); t += o.bar;
    }
    const fin = t + .04, home = D.chordOf('maior', 0), long = S.rush ? 1.5 : 4.6; D.hit('prato', fin, .9, { peak: 1 }); D.hit('timpano', fin - .7, .7); D.hit('bumbo', fin, 1); D.hit('tambor', fin, .9); D.hit('gongo', fin, .5); D.put('sinos', D.near(home[0], 62), fin, .6, 4);
    D.pad(home, fin, .95, long, { swell: 0 }); D.put('orgao', D.near(home[0], 36), fin, .8, long, { att: .05, rel: 1.5 }); [['trompas', 0, 50], ['trompas', 1, 54], ['trombones', 2, 45], ['trombones', 0, 41], ['violinos', 0, 80]].forEach(([q, x, f]) => D.put(q, D.near(home[x], f), fin, .85, long - .3, { att: .04, rel: 1.4 }));
    const quiet = fin + long + (S.rush ? 1.9 : -.4), gap = .62, solo = short ? voice : S.coda === 'piano' ? 'piano' : voice, mine = D.motif(tune, 'maior', 0, gap, 5); // a Fissão corta no auge: um segundo de sala vazia, e o piano
    D.put('cellos', D.near(home[0], 43), quiet, .3, 5, { att: .8, rel: 1.5 }); D.put('violas', D.near(home[1], 55), quiet, .28, 5, { att: .9, rel: 1.5 }); D.sing(solo, mine, quiet, .5); if (solo !== 'piano') D.sing('piano', mine, quiet, .32);
    const t2 = quiet + gap * 6.4; D.put('piano', o.tonic + 12, t2, .4, 4.4); D.put('piano', o.tonic - 12, t2, .4, 4.4); D.put('vidro', o.tonic + 24, t2 - .2, .35, 4, { att: .8 }); return t2 + 4.6;
  }
  // Só o fim, para a hora da vitória e para ouvir o tema no perfil
  function anthem({ tune, seed, voice, style, end = 'triunfo' }) { const o = setup(seed, style), notes = [], D = desk(o, notes), t0 = .7; D.hit('prato', t0, .7, { peak: 1 }); const total = finale({ o, D, tune, voice: voice || cast([''], seed)[0].voice, t0, end, short: true }); notes.sort((a, b) => a.t - b.t); return { total, notes, recorded: true, style: o.S.name }; }

  /* ---- Durante a partida. A música acompanha do começo ao fim: um fio de som no início, que engrossa com o dano, com quem está mais fraco
     e com as quedas. Sem jogadas, ela recua. Alguém por um fio escurece tudo; no duelo, os dois temas se respondem ---- */
  let bed = null, seen = null;
  const REST = 50, SLEEP = 600, clock = () => performance.now() / 1000; // segundos sem jogada até recuar, e até calar
  // s: { on, level: 0 a 2, duel, rise: 0 a 1, key: muda a cada mudança de vida, count, out, seed, style(), who, tunes, weak: quem corre perigo, pair: quem está vivo }
  function tense(s) {
    const was = seen; seen = s.on ? { level: s.level, count: s.count, out: s.out, calm: !s.hurt } : null; if (!s.on) return stop(1.5);
    const fresh = was && s.count > was.count;
    if (!bed) { const name = s.style(); bed = { o: setup(s.seed, name), seed: s.seed, bus: Gravado.bus(), i: 0, at: Som.ctx.currentTime + 2.4, E: .1, hit: clock(), key: s.key, list: [], tones: null }; bed.D = desk(bed.o, bed.list); bed.bus.dry.gain.value = bed.bus.wet.gain.value = 0; bed.timer = setInterval(feed, 400); }
    Object.assign(bed, { level: s.level, duel: s.duel && !s.level, rise: s.rise, who: s.who, tunes: s.tunes, weak: s.weak, pair: s.pair, sides: s.sides, style: s.style });
    if (bed.key !== s.key) { bed.key = s.key; bed.hit = clock(); }
    if (s.lead !== bed.lead) { if (bed.lead >= 0 && s.lead >= 0 && fresh) bed.cue = s.lead; bed.lead = s.lead; } // alguém tomou a frente: a próxima frase é dele, com as trompas
    if (fresh && was.calm && s.hurt) { const K = bed.o.home; [['trompas', K - 5, .2, .5], ['trompas', K, .62, 1.6], ['cellos', K, .62, 1.6]].forEach(([q, m, w, len]) => Gravado.play({ inst: q, m, v: .5, len, att: .05, rel: 1.2 }, w)); } // o primeiro sangue da partida
    if (fresh && s.level > was.level) sting(s.level); else if (fresh && was.level && !s.level && s.out === was.out) relief(); go(bed, 1.5); feed();
  }
  // O susto: a nota que cresce até o corte, e o silêncio curto depois dela
  function sting(level) {
    const T = bed.o.home, P = (inst, m, w, v, x) => Gravado.play({ inst, m, v, ...x }, w); if (level < 2) { P('tremulo', T, .15, .5, { len: 2.4, att: .5, swell: .7 }); P('percussao', 'pulso', .15, .7); P('percussao', 'pulso', .45, .5); return; }
    bed.at = Math.max(bed.at, Som.ctx.currentTime + 1.7); [0, 1, 6].forEach((x, i) => P(i < 2 ? 'violinos' : 'violas', T + 24 + x - (i > 1 ? 12 : 0), .05, .7, { len: 1.05, att: .3, swell: 1, rel: .2 })); P('percussao', 'prato', 1.1, .5, { peak: 1, len: 3.3 }); P('percussao', 'bumbo', 1.12, .85); P('trombones', T - 9, 1.12, .7, { len: .6, att: .02 });
  }
  // Escapou: a tensão se resolve num acorde maior, a harpa sobe, e a música recomeça mais leve
  function relief() { const T = bed.o.home; hush(3.4); bed.E = .15; [['cellos', 0], ['violas', 7], ['violas', 16], ['violinos', 24]].forEach(([inst, s]) => Gravado.play({ inst, m: T + s, v: .5, len: 2.6, att: .3, swell: .4, rel: 1.5 }, .35)); [0, 4, 7, 12, 16].forEach((s, i) => Gravado.play({ inst: 'harpa', m: T + 12 + s, v: .5 }, .45 + i * .11)); }
  const loud = b => b.level > 1 ? .92 : b.level || b.duel ? .76 : .36 + .44 * b.E, go = (b, s) => { if (!b.hushed && !b.ducked && !b.asleep) b.bus.fade(loud(b), s); };
  // O dano vem primeiro: a cada toque a música abaixa, e volta em seguida
  function duck() { const b = bed; if (!b || b.hushed || b.asleep) return; b.ducked = true; b.bus.fade(loud(b) * .5, .05); clearTimeout(b.back); b.back = setTimeout(() => { b.ducked = false; if (bed === b) go(b, 1.1); }, 420); }
  function hush(s) { const b = bed; if (!b || !Som.ctx) return; b.bus.fade(0, .12); b.at = Som.ctx.currentTime + s; b.hushed = true; clearTimeout(b.back); b.ducked = false; clearTimeout(b.wait); b.wait = setTimeout(() => { b.hushed = false; if (bed === b) go(b, 1.5); }, s * 1000); }
  function feed() {
    const b = bed, c = Som.ctx; if (!b || !c || c.state !== 'running') return; const idle = clock() - b.hit;
    if (idle > SLEEP) { if (!b.asleep) { b.bus.fade(0, 9); b.asleep = true; } b.at = 0; return; } if (b.asleep) { b.asleep = false; go(b, 3); }
    if (b.at < c.currentTime) b.at = c.currentTime + .1; if (b.at > c.currentTime + 1.2) return;
    // A cada dezesseis compassos, relê a partida: se a história mudou, a linguagem muda junto, no mesmo tom
    if (b.i && b.i % 16 === 0 && !b.level) { const name = b.style(); if (name !== b.o.name) { b.o = setup(b.seed, name); b.D = desk(b.o, b.list); } }
    if (b.i && b.i % 8 === 0) b.o.vary();
    const { o, D, list } = b, hot = Som.heat ? Som.heat() : 0, mode = b.level ? 'frigio' : o.mode, at = b.i % 4, phrase = Math.floor(b.i / 4), line = phrase % 4 === 3 ? 'c' : phrase % 2 ? 'b' : 'a', c1 = b.level > 1 ? [0, 1, 0, 6][at] : b.level ? [0, 0, 5, 1][at] : o.harmony[line][at];
    const goal = clamp((b.level > 1 ? .64 : b.level ? .44 : b.duel ? .58 : .14 + .5 * b.rise) + hot * .32, 0, .88) * (idle > REST && !b.level ? .45 : 1), was = b.E; b.E = E0(was, goal); const E = b.E; b.mode = mode; list.length = 0; o.clock(b.level > 1 ? .94 : 1);
    const tones = D.chordOf(mode, c1); b.tones = tones; PLAY[o.name](o, D, { t: 0, tones, E, at, dark: b.level > 0, still: true, far: E < .3 });
    if (b.level) { D.put('orgao', D.near(o.tonic, 36), 0, .3 + .15 * b.level, o.bar + .5, { att: .6, rel: 1.4 }); for (let q = 0; q < o.bar - .3; q += b.level > 1 ? .72 : 1.05) { D.hit('pulso', q + .02, .5); D.hit('pulso', q + .28, .34); } }
    if (b.level > 1) { const up = [0, 1, 3, 5, 6, 7, 8, 10][b.i % 8]; D.put('violinos', o.tonic + 24 + up, 0, .34 + .02 * (b.i % 8), o.bar + .3, { att: .5, swell: .9 }); } // uma linha que só sobe
    // O tema de quem está por um fio, devagar; no duelo, os dois se respondem; no resto, os vivos se revezam, com espaço entre um e outro
    const every = Math.max(2, Math.round(4.4 / o.bar)), turn = Math.floor(b.i / every), calm = !b.level && !b.duel, p = b.level ? b.weak : b.duel ? b.pair[turn % 2] : b.cue >= 0 ? b.cue : (turn % (E > .4 ? 2 : 3)) ? -1 : b.pair[Math.floor(turn / (E > .4 ? 2 : 3)) % b.pair.length];
    if (b.i > 1 && b.i % every === 0 && p >= 0 && idle < REST * 3) { const row = D.motif(b.tunes[p], mode, 0, every * o.bar / 8, b.level ? 3 : 5), v = b.level ? .46 : b.duel ? .56 : .36 + .3 * E; D.sing(b.who[p].voice, row, 0, v, { pan: (b.sides[p] || 0) * .8 }); if (calm && b.cue >= 0) { D.sing('trompas', row, 0, v * .8); b.cue = -1; } else if (calm && E > .45) D.sing('violinos', row, 0, v * .6); }
    list.forEach(n => Gravado.play(n, b.at - c.currentTime + n.t, b.bus)); if (Math.abs(b.E - was) > .02) go(b, o.bar); b.at += o.bar; b.i++;
  }
  const E0 = (a, b) => a + (b - a) * (b > a ? .6 : .3); // cresce depressa, recua devagar
  function stop(s = 1) { if (!bed) return; const b = bed; bed = null; clearInterval(b.timer); clearTimeout(b.back); clearTimeout(b.wait); b.bus.fade(0, s); setTimeout(() => b.bus.end(), s * 1000 + 2500); }
  // As seis notas da escala que está soando, para o toque de cada um cair dentro dela
  const steps = () => bed && !bed.hushed && bed.mode ? HEX.map(d => MODES[bed.mode][d]) : null;
  return { STYLES, score, tops, five, write, anthem, read, cast, shift, tense, hush, duck, stop, setup, desk, deg, steps, RANGE, get bed() { return bed && !bed.asleep && !bed.hushed ? bed : null; } };
})();
