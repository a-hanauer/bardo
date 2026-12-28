/* As jogadas ao vivo, na orquestra gravada. O toque é imediato e é de quem mudou de vida; o resto responde ao que aconteceu:
   o tamanho do golpe perto da vida que restava, quem bateu, se foi cura, se a mesa está quente e o acorde que está soando. */
const Cena = (() => {
  let hot = 0, when0 = 0, veil = null; // o calor da mesa: sobe com o dano e esfria em uns quinze segundos
  const now = () => performance.now() / 1000, heat = () => hot * Math.exp(-(now() - when0) / 14), warm = n => { Trilha.duck(); hot = Math.min(1, heat() + n); when0 = now(); };
  const P = (inst, m, w, v, x = {}, to) => Gravado.play({ inst, m, v, ...x }, w, to), hit = (name, w, v, x = {}) => P(Gravado.drum(name), name, w, v, { tune: Som.key(), ...x });
  const table = () => Som.table ? Som.table() : { who: Trilha.cast(['', '', '', '', '', ''], Som.seed), tunes: PHRASES };
  const chord = () => { const b = Trilha.bed; return b && b.tones || [0, Som.dark ? 3 : 3, 7].map(x => (Som.key() + x) % 12); }, near = (pc, floor) => floor + (((pc - floor) % 12) + 12) % 12;
  const pitch = d => Som.key() + 12 + Som.steps()[((d % 6) + 6) % 6] + 12 * Math.floor(d / 6);
  function touch(W, d, w, v, side, len = 2.4) { let m = pitch(d) + W.up; const [a, b] = Trilha.RANGE[W.touch]; while (m > b) m -= 12; while (m < a) m += 12; P(W.touch, m, w, v, { len: W.touch === 'arcos' ? .8 : len, pan: side }); if (W.touch !== 'piano') P('piano', m, w, v * .42, { len, pan: side * .6 }); }

  function life(p, left, n, side, w) {
    const T = table(), W = T.who[p] || T.who[0], own = Som.phrase(p), size = Math.abs(n), dir = Math.sign(n), before = Math.max(1, left - n), share = size / before, k = size < 5 ? 1 : Math.min(5, Math.ceil(size / 2)), h = heat();
    warm(n < 0 ? size / 24 : 0);
    for (let i = 0; i < k; i++) touch(W, own[(((dir * (k - 1 - i) - left) % 5) + 5) % 5] + (n > 0 ? 6 : 0), w + i * .06, (n < 0 ? .72 : .6) + (k > 1 ? i * .05 : 0), side, i < k - 1 ? .3 : 2.4);
    if (n > 0) { // cura: a harpa responde em cima; a grande abre as cordas, e um sopro canta
      if (size < 5) return P('harpa', near(chord()[2], 74), w + .09, .36, { pan: side }); const c = chord(), v = Math.min(.7, .4 + size * .02); [['cellos', c[0], 48], ['violas', c[2], 55], ['violinos', c[1], 67], ['violinos', c[0], 74]].forEach(([q, x, f]) => P(q, near(x, f), w + .05, v, { len: 1.9, att: .35, swell: .5, rel: 1.4, pan: side * .4 }));
      if (size >= 8) P('flauta', near(c[2], 74), w + .4, .5, { len: 1.6, att: .1, pan: side }); return;
    }
    if (h > .35 && size < 5) P('arcos', near(chord()[0], 45), w, .35 + h * .4, { len: .3, pan: side }); // mesa quente: até o dano pequeno ganha corpo
    if (size < 5 && share < .3) return;
    const at = w + (k - 1) * .06 + .02, v = Math.min(1, .42 + share * .7 + size * .012), c = chord(); hit('tambor', at, v, { pan: side }); P('cellos', near(c[0], 45), at, v * .8, { len: .6, att: .02, pan: side, rel: .8 });
    if (share >= .33 || size >= 10) { hit('bumbo', at, v * .9); P('trombones', near(c[0], 41), at, v * .85, { len: .9, att: .02, pan: side * .5, rel: 1 }); P('trompas', near(c[1], 50), at, v * .75, { len: .9, att: .02, pan: side * .5, rel: 1 }); }
  }
  /* Dano de comandante: a voz de quem bate atravessa a mesa e o golpe cai no lugar de quem apanha */
  function attack(n, from, to, w, a, b, total = 0) {
    const T = table(), W = a === undefined ? { touch: 'arcos', up: 0 } : T.who[a], own = a === undefined ? [0, 2, 3, 4, 6] : Som.phrase(a), k = Math.max(3, Math.min(5, n)), gap = .062, c = chord(), hard = Math.min(1, .55 + n * .045); warm(n / 16);
    for (let i = 0; i < k; i++) { const s = from + (to - from) * i / (k - 1); touch(W, own[i % 5], w + i * gap, .5 + i * .07, s, .35); P('arcos', near(c[i % 3], 50 + i * 4), w + i * gap, .3 + i * .08, { len: .3, pan: s }); }
    const at = w + k * gap + .02; hit('tambor', at, hard, { pan: to }); P('cellos', near(c[0], 43), at, hard * .8, { len: .8, att: .02, pan: to, rel: .9 }); if (n >= 4) { P('trompas', near(c[0], 50), at, hard * .75, { len: .8, att: .02, pan: to * .6, rel: 1 }); P('trombones', near(c[2], 43), at, hard * .7, { len: .8, att: .02, pan: to * .6, rel: 1 }); } if (n >= 7) hit('bumbo', at, hard * .9);
    if (total >= 14 && total < 21) P('sinos', near(c[0], 60), at + .12, .5 + (total - 14) * .05, { pan: to, len: 4 }); // o sino conta quem está perto dos 21
  }
  /* Dano na mesa inteira: uma pancada só, com um toque de cada lugar */
  function all(w, v, list) { const T = table(), c = chord(); warm(.3); hit('tambor', w, .55 + v * .4); hit('gongo', w, .28); [['cellos', c[0], 45], ['violas', c[2], 55], ['trompas', c[0], 50]].forEach(([q, x, f]) => P(q, near(x, f), w, .45 + v * .3, { len: 1.3, att: .03, rel: 1.3 })); (list || []).forEach((i, j) => touch(T.who[i] || T.who[0], Som.phrase(i)[0], w + .05 + j * .05, .5, Som.seat ? Som.seat(i) : 0)); }
  /* A queda: o golpe, o vazio, um sino, e a voz de quem saiu dizendo o começo do seu tema */
  function fall(side, w, p) {
    quiet(.2); const K = Som.key(), out = veil = Gravado.bus(), Q = (inst, m, t, v, x) => P(inst, m, w + t, v, { pan: side * .5, ...x }, out); Trilha.hush(6.5); hot = 0;
    hit('tambor', w, .7, { pan: side }); Q('trombones', K - 5, 0, .7, { len: .35, att: .02 }); hit('bumbo', w + SNAP, 1); hit('gongo', w + SNAP, .6); hit('tambor', w + SNAP, .95, { pan: side });
    [['trombones', 0], ['trombones', -9], ['trompas', 3], ['trompas', 7], ['baixo', -12]].forEach(([q, s]) => Q(q, K + s, SNAP, .85, { len: 1.3, att: .02, rel: 1.4 })); Q('tremulo', K, SNAP + .6, .46, { len: 4.4, att: .7, swell: .35, rel: 1.6 }); Q('sinos', near(K % 12, 60), 1.5, .52, { len: 4.5 });
    if (p === undefined) return; const T = table(), voice = T.who[p].voice, [a, b] = Trilha.RANGE[voice], own = Som.phrase(p), row = [0, 1, 2].map(i => K + 12 + SHADES.epico[own[i] % 6] + 12 * Math.floor(own[i] / 6)); let up = 0; while (Math.min(...row) + up > (a + b) / 2) up -= 12; while (Math.max(...row) + up < (a + b) / 2) up += 12;
    row.forEach((m, i) => { let k = m + up; while (k > b) k -= 12; while (k < a) k += 12; Q(voice, k, 1.7 + i * .78, .56 - i * .05, { len: i === 2 ? 2 : .85, att: ['alaude'].includes(voice) ? 0 : .12, rel: 1.3 }); });
  }
  function quiet(s = .4) { if (!veil) return; const b = veil; veil = null; b.fade(0, s); setTimeout(() => b.end(), s * 1000 + 1500); }
  // A vez passa: as duas primeiras notas do tema de quem recebe
  function turn(p, side) { const T = table(), own = Som.phrase(p); touch(T.who[p], own[0], 0, .42, side, .6); touch(T.who[p], own[1], .13, .46, side, 1.6); }
  // A mesa se apresenta: cada lugar toca a sua primeira nota, e as cordas abrem embaixo
  function open(seats) { const T = table(), K = Som.key(); [['baixo', -12], ['cellos', 0], ['violas', 7], ['violinos', 24]].forEach(([q, s]) => P(q, K + s, 0, .5, { len: 2.6, att: .5, swell: .55, rel: 1.6 })); hit('pulso', 0, .7); seats.forEach(([p, s], i) => touch(T.who[p], Som.phrase(p)[0], .25 + i * .17, .55, s, 2)); }
  // O tema de alguém, cantado pela voz dele, para ouvir no perfil
  function theme(own, voice) { const [a, b] = Trilha.RANGE[voice], row = own.map(pitch), mean = row.reduce((x, y) => x + y, 0) / 5, up = 12 * Math.round(((a + b) / 2 - mean) / 12), soft = voice === 'alaude'; quiet(.2); veil = Gravado.bus(); row.forEach((m, i) => { let k = m + up; while (k > b) k -= 12; while (k < a) k += 12; P(voice, k, i * .32, .62, { len: i === 4 ? 1.8 : .38, att: soft ? 0 : .06, rel: 1 }, veil); P('harpa', m, i * .32, .4, { len: 2 }, veil); }); P('cellos', Som.key(), 0, .3, { len: 3, att: .6, rel: 1.4 }, veil); }
  return { theme, life, attack, all, fall, turn, open, quiet, heat };
})();
