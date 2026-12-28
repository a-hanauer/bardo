/* A lira, gerada na hora, sem arquivo: o som do Bardo enquanto a orquestra gravada não chega */
const Timbres = (() => {
  // Salas: tempo da cauda, atraso até o eco, brilho no começo e no fim da cauda, batidas nas paredes, volume do eco
  const SETS = {
    epico: { lead: 'lira', back: 'lira', rec: true, hall: { time: 2.8, gap: .03, open: .4, close: .05, early: 5, wet: .6 }, gain: 1, mix: { lead: 1.1, back: .9, full: .85 } }, // enquanto as gravações não chegam, toca a lira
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
  // hold: instrumento que não morre sozinho (sopro, arco, órgão); sem duração marcada, o toque dura isto
  const PLAY = {
    lira: { make: (sr, f) => pull(sr, f, {}) },
  };
  function buffer(c, name, f) {
    const sr = c.sampleRate, a = PLAY[name].make(sr, f), n = a.length, buf = c.createBuffer(1, n, sr); let peak = 1e-6, e = 0; const w = Math.min(n, Math.floor(sr * .35));
    for (let k = 0; k < n; k++) peak = Math.max(peak, Math.abs(a[k])); for (let k = 0; k < w; k++) e += a[k] * a[k];
    const v = PLAY[name].hold ? Math.min(.85 / peak, .2 / Math.sqrt(e / w)) : .85 / peak; // som sustentado soa mais alto que corda: nivela pela energia
    for (let k = 0; k < n; k++) a[k] *= v * Math.min(1, k / 40, (n - k) / (sr * .2));
    buf.getChannelData(0).set(a); return buf;
  }
  return { SETS, PLAY, buffer };
})();
