/* Os instrumentos do Bardo, todos gerados na hora, sem arquivos. Cada temática escolhe quem faz a melodia (lead),
   quem acompanha (back), quem dá os acordes cheios (full), a batida, o que cai junto com uma eliminação e a sala
   em que tudo soa. O tema de cada jogador é sempre o mesmo; só muda quem o toca. */
const Timbres = (() => {
  // Salas: tempo da cauda, atraso até o eco, brilho no começo e no fim da cauda, batidas nas paredes, volume do eco
  const SETS = {
    epico: { lead: 'lira', back: 'lira', rec: true, hall: { time: 2.8, gap: .03, open: .4, close: .05, early: 5, wet: .6 }, gain: 1, mix: { lead: 1.1, back: .9, full: .85 } }, // enquanto as gravações não chegam, toca a lira
    dorico: { lead: 'lira', back: 'lira', hall: { time: 2.2, gap: .02, open: .5, close: .06, early: 7, wet: .6 }, gain: 1, mix: { lead: 1.15, back: 0.85, full: 0.85 } }, // salão de pedra
    mixolidio: { lead: 'bandolim', back: 'alaude', blow: 'golpe', beat: { '4/4': [[0, 'pe', .75], [2, 'pandeiro', .4], [4, 'pe', .6], [6, 'pandeiro', .5], [7, 'pandeiro', .22]], '6/8': [[0, 'pe', .75], [2, 'pandeiro', .22], [3, 'pandeiro', .5], [5, 'pandeiro', .28]] }, hall: { time: .7, gap: .004, open: .6, close: .2, early: 9, wet: .4 }, gain: 1.25, mix: { lead: 1.2, back: 0.65, full: 0.8, beat: 1.1 } }, // sala cheia, de madeira
    lidio: { lead: 'caixinha', back: 'lira', hall: { time: 3.4, gap: .03, open: .85, close: .16, early: 4, wet: .75 }, gain: 0.55, mix: { back: 1.2, full: 1 } },
    frigio: { lead: 'orgao', back: 'orgao', full: 'orgao', blow: 'sino', toll: 'sino', hall: { time: 4.2, gap: .045, open: .32, close: .04, early: 5, wet: .7 }, gain: 0.6, mix: { back: 0.45, full: 0.35, beat: 1.5 } }, // catedral
    eolio: { lead: 'flauta', back: 'lira', hall: { time: 2.8, gap: .03, open: .4, close: .05, early: 5, wet: .6 }, gain: 0.8, mix: { lead: 1, back: 1.15, full: 1 } },
    batalha: { lead: 'seca', back: 'seca', full: 'trompa', blow: 'golpe', beat: { '4/4': [[0, 'bumbo', 1], [2, 'caixa', .3], [3, 'bumbo', .55], [4, 'bumbo', .85], [6, 'caixa', .42], [7, 'caixa', .26]], '6/8': [[0, 'bumbo', 1], [2, 'bumbo', .5], [3, 'bumbo', .8], [4, 'caixa', .28], [5, 'caixa', .4]] }, hall: { time: .5, gap: .006, open: .4, close: .12, early: 6, wet: .22 }, gain: 1, mix: { lead: 1.9, back: 0.9, full: 0.3, beat: 1.1 } }, // campo aberto
    tempestade: { lead: 'rabeca', back: 'alaude', full: 'rabeca', drone: 'rabeca', blow: 'trovao', gust: 'vento', beat: { '6/8': [[0, 'bumbo', .45], [5, 'bumbo', .2]], '3/4': [[0, 'bumbo', .45], [4, 'bumbo', .18]] }, hall: { time: 2.6, gap: .03, open: .3, close: .05, early: 3, wet: .45 }, gain: 0.75, mix: { lead: 1, back: 0.9, full: 0.35, drone: 0.6, beat: 1.5 } },
    selva: { lead: 'marimba', back: 'marimba', full: 'marimba', blow: 'golpe', beat: { '4/4': [[0, 'conga', .8], [1, 'chocalho', .16], [2, 'chocalho', .28], [3, 'conguinha', .55], [4, 'chocalho', .3], [5, 'madeira', .3], [6, 'conguinha', .6], [7, 'chocalho', .2]], '6/8': [[0, 'conga', .8], [1, 'chocalho', .16], [2, 'conguinha', .5], [3, 'chocalho', .3], [4, 'conguinha', .55], [5, 'madeira', .28]] }, hall: { time: .9, gap: .012, open: .3, close: .1, early: 8, wet: .3 }, gain: 1, mix: { lead: 1.15, back: 0.75, full: 0.7, beat: 1.1 } }
  };
  const noise = () => Math.random() * 2 - 1;

  // Corda puxada: um ruído curto circula num anel do tamanho da nota e perde brilho a cada volta
  function pull(sr, f, { secs = 2.4, soft = .5, at = .28, ring = 2.6, mute = .5 }) {
    const n = Math.floor(sr * secs), a = new Float32Array(n), P = sr / f - .5, N = Math.floor(P), t = P - N, ap = (1 - t) / (1 + t), loop = new Float32Array(N), seed = new Float32Array(N);
    let y = 0, mean = 0;
    for (let i = 0; i < N; i++) { y += (noise() - y) * soft; seed[i] = y; }
    const pick = Math.max(1, Math.floor(N * at)); // ponto em que o dedo puxa
    for (let i = 0; i < N; i++) { loop[i] = seed[i] - .8 * seed[(i + pick) % N]; mean += loop[i] / N; }
    for (let i = 0; i < N; i++) loop[i] -= mean;
    const loss = Math.pow(.001, 1 / (f * ring)); let i = 0, last = 0, ax = 0, ay = 0;
    for (let k = 0; k < n; k++) { const x = loop[i], low = (x * (1 - mute) + last * mute) * loss; last = x; const q = ap * low + ax - ap * ay; ax = low; ay = q; loop[i] = q; i = (i + 1) % N; a[k] = x; }
    return a;
  }
  // Soma de parciais que morrem sozinhos, como em sino e madeira: [razão, volume, quanto dura]
  function sum(sr, f, secs, parts) {
    const n = Math.floor(sr * secs), a = new Float32Array(n);
    parts.forEach(([r, v, dur]) => {
      if (f * r > 9500) return; const w = 2 * Math.PI * f * r / sr, c = 2 * Math.cos(w), fall = Math.pow(.001, 1 / (dur * sr)); let e = v, x = 0, y = -Math.sin(w);
      for (let k = 0; k < n && e > .0004; k++) { a[k] += x * e * Math.min(1, k / 60); const z = c * x - y; y = x; x = z; e *= fall; }
    });
    return a;
  }
  // Som que se sustenta: um ciclo pronto, lido em volta. O brilho entra um pouco depois do corpo. base: razão da nota mais grave do ciclo
  function sustain(sr, f, secs, parts, { base = 1, rise = .03, late = .05, bend = 0, rate = 5.2, beat = 0 }) {
    const n = Math.floor(sr * secs), a = new Float32Array(n), Z = 2048, low = new Float32Array(Z + 1), high = new Float32Array(Z + 1);
    parts.forEach(([k, v]) => { if (f * base * k > 9500) return; const w = k * base > 2.5 ? high : low, ph = k * k * 1.7; for (let i = 0; i <= Z; i++) w[i] += v * Math.sin(2 * Math.PI * k * i / Z + ph); });
    let p = 0, q = 0; const step = f * base / sr;
    for (let i = 0; i < n; i++) {
      const t = i / sr, u = Math.min(1, t / rise), h = Math.min(1, t / late) ** 2, x = p * Z, j = x | 0, z = x - j;
      let v = (low[j] + z * (low[j + 1] - low[j])) * u + (high[j] + z * (high[j + 1] - high[j])) * h;
      if (beat) { const y = q * Z, m = y | 0; v += .55 * (low[m] * u + high[m] * h); q += step * (1 + beat); if (q >= 1) q -= 1; } // uma segunda voz, quase igual
      a[i] = v; p += step * (1 + (bend ? bend * Math.min(1, Math.max(0, (t - .18) / .35)) * Math.sin(2 * Math.PI * rate * t) : 0)); if (p >= 1) p -= 1;
    }
    return a;
  }
  const mix = (a, b, v, late = 0) => { for (let i = 0; i + late < a.length && i < b.length; i++) a[i + late] += b[i] * v; return a; };
  const breath = (a, sr, f, v, hold) => { let lo = 0, bd = 0; const w = 2 * Math.sin(Math.PI * Math.min(f, 5000) / sr), n = a.length; for (let i = 0; i < n; i++) { lo += w * bd; bd += w * (noise() - lo - .5 * bd); a[i] += bd * v * (hold + Math.exp(-i / sr / .05)) * Math.min(1, i / sr / .012); } return a; };

  // hold: instrumento que não morre sozinho (sopro, arco, órgão); sem duração marcada, o toque dura isto
  const PLAY = {
    lira: { make: (sr, f) => pull(sr, f, {}) },
    alaude: { make: (sr, f) => pull(sr, f, { secs: 1.8, soft: .32, at: .4, ring: 1.5 }) },
    bandolim: { make: (sr, f) => { const o = { secs: 1.5, soft: .75, at: .13, ring: 1.3, mute: .42 }; return mix(pull(sr, f * 1.0022, o), pull(sr, f * .9978, o), .9, Math.floor(sr * .009)); } }, // cordas em pares
    seca: { make: (sr, f) => mix(pull(sr, f, { secs: .9, soft: .6, at: .18, ring: .55 }), pull(sr, f / 2, { secs: .9, soft: .4, at: .3, ring: .7 }), .6) },
    caixinha: { make: (sr, f) => sum(sr, f, 2.4, [[1, 1, 2.6], [2, .22, 1.6], [3.01, .16, .9], [5.42, .14, .28], [8.9, .07, .1]]) },
    marimba: { make: (sr, f) => { const a = sum(sr, f, 1.1, [[1, 1, Math.min(1.1, 260 / f)], [3.98, .3, .18], [9.7, .1, .06]]); for (let i = 0, y = 0; i < sr * .02; i++) { y += (noise() - y) * .2; a[i] += y * (1 - i / (sr * .02)) * .8; } return a; } },
    orgao: { hold: .4, make: (sr, f) => breath(sustain(sr, f, 2.8, [[1, .32], [2, 1], [4, .55], [6, .22], [8, .3], [12, .1], [16, .1]], { base: .5, rise: .022, late: .018, beat: .003 }), sr, f * 3, .05, .02) },
    flauta: { hold: .42, make: (sr, f) => breath(sustain(sr, f, 2.8, [[1, 1], [2, .3], [3, .1], [4, .03]], { rise: .045, late: .07, bend: .006 }), sr, f * 2, .16, .16) },
    trompa: { hold: .5, make: (sr, f) => sustain(sr, f, 2.8, Array.from({ length: 9 }, (_, i) => [i + 1, Math.pow(i + 1, -1.05)]), { rise: .035, late: .12, bend: .002, rate: 4.6, beat: .002 }) }, // o brilho chega depois, como num sopro de metal
    rabeca: { hold: .42, make: (sr, f) => { const body = q => .55 + Math.exp(-Math.pow((q - 480) / 220, 2)) + .7 * Math.exp(-Math.pow((q - 1500) / 600, 2)); return breath(sustain(sr, f, 2.8, Array.from({ length: 12 }, (_, i) => [i + 1, body(f * (i + 1)) / (i + 1)]), { rise: .04, late: .07, bend: .005, rate: 5.6, beat: .003 }), sr, 2600, .03, .5); } }
  };
  function buffer(c, name, f) {
    const sr = c.sampleRate, a = PLAY[name].make(sr, f), n = a.length, buf = c.createBuffer(1, n, sr); let peak = 1e-6, e = 0; const w = Math.min(n, Math.floor(sr * .35));
    for (let k = 0; k < n; k++) peak = Math.max(peak, Math.abs(a[k])); for (let k = 0; k < w; k++) e += a[k] * a[k];
    const v = PLAY[name].hold ? Math.min(.85 / peak, .2 / Math.sqrt(e / w)) : .85 / peak; // som sustentado soa mais alto que corda: nivela pela energia
    for (let k = 0; k < n; k++) a[k] *= v * Math.min(1, k / 40, (n - k) / (sr * .2));
    buf.getChannelData(0).set(a); return buf;
  }

  // Percussão e efeitos. Tambor grave tem corpo entre 100 e 250 Hz, que o alto-falante do celular ainda consegue tocar
  const drum = (sr, secs, from, to, dur, skin, click) => { const n = Math.floor(sr * secs), a = new Float32Array(n); let p = 0, y = 0; for (let i = 0; i < n; i++) { const t = i / sr; p += 2 * Math.PI * (to + (from - to) * Math.exp(-t / .03)) / sr; y += (noise() - y) * skin; a[i] = (Math.sin(p) + .5 * Math.sin(p * 1.59) * Math.exp(-t / (dur * .4)) + .25 * Math.sin(p * 2.14) * Math.exp(-t / (dur * .25))) * Math.exp(-t / dur) + y * click * Math.exp(-t / .012); } return a; };
  const hiss = (sr, secs, f, q, env) => { const n = Math.floor(sr * secs), a = new Float32Array(n); let lo = 0, bd = 0; for (let i = 0; i < n; i++) { const t = i / sr, w = 2 * Math.sin(Math.PI * (typeof f === 'function' ? f(t) : f) / sr); lo += w * bd; bd += w * (noise() - lo - q * bd); a[i] = bd * env(t); } return a; };
  const HITS = {
    bumbo: sr => drum(sr, .9, 190, 92, .22, .35, 1.1),
    // O peso de uma eliminação: grave, tom fixo, sem estalo. Tambor de ataque seco aqui, junto da corda que arrebenta, soa como virada de bateria
    golpe: sr => { const n = Math.floor(sr * 1.6), a = new Float32Array(n); let y = 0, z = 0; for (let i = 0; i < n; i++) { const t = i / sr, w = 2 * Math.PI * t; y += (noise() - y) * .05; z += (y - z) * .05; a[i] = (Math.sin(w * 82) * Math.exp(-t / .5) + .6 * Math.sin(w * 123) * Math.exp(-t / .32) + .4 * Math.sin(w * 164) * Math.exp(-t / .2) + z * 5 * Math.exp(-t / .18)) * Math.min(1, t / .014); } return a; },
    caixa: sr => mix(hiss(sr, .16, 3200, .9, t => Math.exp(-t / .035)), drum(sr, .16, 330, 240, .04, .6, .5), .7),
    pe: sr => drum(sr, .35, 210, 120, .06, .25, 1.4),
    pandeiro: sr => { const a = hiss(sr, .3, 7600, .35, t => Math.exp(-t / .07)); return mix(a, sum(sr, 5200, .3, [[1, .4, .3], [1.31, .35, .25], [1.68, .3, .2]]), .5); },
    conga: sr => drum(sr, .5, 230, 172, .13, .4, .8),
    conguinha: sr => drum(sr, .35, 350, 285, .08, .5, .9),
    chocalho: sr => hiss(sr, .12, 6200, .6, t => Math.sin(Math.PI * Math.min(1, t / .09))),
    madeira: sr => sum(sr, 890, .2, [[1, 1, .12], [1.52, .5, .08]]),
    sino: sr => sum(sr, 164.81, 4, [[.5, .5, 4.5], [1, .8, 3.6], [1.19, .6, 3], [1.5, .35, 2.2], [2, .8, 2], [2.52, .3, 1.2], [3.01, .25, .8], [4.17, .2, .4]]),
    trovao: sr => { const n = Math.floor(sr * 2.6), a = new Float32Array(n); let y = 0, z = 0, s = 1; for (let i = 0; i < n; i++) { const t = i / sr; if (i % 1500 === 0) s = .4 + Math.random(); y += (noise() - y) * .06; z += (y - z) * .12; a[i] = (z * 2 + y * .5 * Math.exp(-t / .12)) * s * Math.exp(-t / .75); } for (let i = 1, q = a[0]; i < n; i++) { q += (a[i] - q) * .02; a[i] = q; } return a; },
    vento: sr => hiss(sr, 7, t => 520 + 260 * Math.sin(t * 1.1) + 120 * Math.sin(t * 2.7), .22, t => Math.pow(Math.sin(Math.PI * t / 7), 1.5) * (.8 + .2 * Math.sin(t * 5.1)))
  };
  function hit(c, name) {
    const a = HITS[name](c.sampleRate), n = a.length, buf = c.createBuffer(1, n, c.sampleRate); let peak = 1e-6;
    for (let k = 0; k < n; k++) peak = Math.max(peak, Math.abs(a[k])); for (let k = 0; k < n; k++) a[k] *= .85 / peak * Math.min(1, k / 20, (n - k) / (c.sampleRate * .02));
    buf.getChannelData(0).set(a); return buf;
  }
  return { SETS, PLAY, buffer, hit };
})();
