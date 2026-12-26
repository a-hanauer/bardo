/* Som do Bardo: cordas geradas na hora, sem arquivos. Cada partida tem a sua escala (modo medieval)
   e cada jogador, a sua frase dentro dela: dá para saber de ouvido de quem é a vida que mudou. */
const SCALES = {
  dorico: { name: 'Aventura', note: 'Modo dórico', root: 220, steps: [0, 3, 5, 7, 9, 10] },
  mixolidio: { name: 'Taverna', note: 'Modo mixolídio', root: 196, steps: [0, 2, 4, 7, 9, 10] },
  lidio: { name: 'Encanto', note: 'Modo lídio', root: 174.61, steps: [0, 2, 4, 6, 7, 9] },
  frigio: { name: 'Trevas', note: 'Modo frígio', root: 164.81, steps: [0, 1, 3, 5, 7, 10] },
  eolio: { name: 'Lamento', note: 'Modo eólio', root: 220, steps: [0, 3, 5, 7, 8, 10] }
};
const PHRASES = [[0, 2, 3, 6, 4], [8, 7, 9, 6, 7], [4, 6, 3, 5, 2], [12, 10, 11, 9, 10], [14, 12, 13, 10, 11], [6, 4, 5, 2, 0]]; // graus da escala da partida
// Ambientes: tempo da cauda, atraso até o eco chegar, brilho no começo e no fim da cauda, volume do eco
const ROOMS = {
  seco: { name: 'Seco', wet: 0 },
  atual: { name: 'Atual', time: 1.3, wet: .2 },
  taverna: { name: 'Taverna', time: .9, gap: .008, open: .55, close: .12, early: 9, wet: .5 },
  salao: { name: 'Salão de pedra', time: 2.2, gap: .02, open: .5, close: .06, early: 7, wet: .6 },
  catedral: { name: 'Catedral', time: 4.5, gap: .045, open: .4, close: .03, early: 4, wet: .75 }
};
const Som = {
  ctx: null, out: null, strings: {}, voices: 0, level: 1, loud: false, scale: 'dorico', space: 'atual', queue: [],

  /* O navegador só libera áudio dentro de um toque: isto roda a cada toque, até dar certo */
  wake() {
    if (!this.level) return false;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return false;
    this.session();
    if (!this.ctx || this.ctx.state === 'closed') {
      const c = this.ctx = new C(), limit = c.createDynamicsCompressor(), room = c.createConvolver(), wet = c.createGain();
      this.strings = {}; this.voices = 0;
      this.out = c.createGain();
      limit.threshold.value = -14; limit.ratio.value = 6;
      const cut = c.createBiquadFilter(); cut.type = 'highpass'; this.echo = { room, wet, cut };
      this.out.connect(limit); this.out.connect(cut); cut.connect(room); room.connect(wet); wet.connect(limit); limit.connect(c.destination);
      this.setRoom(this.space);
    }
    this.out.gain.value = [0, .45, 1][this.level];
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    return true;
  },
  /* O eco também é gerado: ruído que some aos poucos e fica mais abafado, como o som batendo na pedra */
  setRoom(k) {
    this.space = k;
    if (!this.echo) return;
    const { room, wet, cut } = this.echo, R = ROOMS[k];
    wet.gain.value = R.wet; if (!R.time) return;
    cut.frequency.value = R.gap ? 170 : 10; // sem os graves, o eco não embola a nota seguinte
    room.buffer = this.air(this.ctx, R);
  },
  air(c, R) {
    const sr = c.sampleRate, n = Math.floor(sr * R.time), buf = c.createBuffer(2, n, sr), pre = Math.floor(sr * (R.gap || 0));
    for (let k = 0; k < 2; k++) {
      const a = buf.getChannelData(k); let y = 0;
      for (let i = pre; i < n; i++) {
        const t = (i - pre) / (n - pre), shut = R.gap ? R.close + (R.open - R.close) * Math.pow(1 - t, 4) : .3;
        y += ((Math.random() * 2 - 1) - y) * shut;
        a[i] = y * (R.gap ? Math.pow(.001, t) * (1 - t) / Math.sqrt(shut) * Math.min(1, (i - pre) / (sr * .012)) : Math.pow(1 - t, 3));
      }
      for (let e = 0; e < (R.early || 0); e++) a[pre + Math.floor(sr * (.004 + .055 * Math.random() * (1 + R.gap * 20)))] += (Math.random() < .5 ? -1 : 1) * (1.6 - e * .12); // primeiras batidas nas paredes
    }
    return buf;
  },
  /* 'ambient' toca junto com a música de outros apps e respeita a chave de silencioso do iPhone; 'playback' ignora a chave */
  session() { try { if (navigator.audioSession) navigator.audioSession.type = this.loud ? 'playback' : 'ambient'; } catch (e) { /* navegador sem esse controle */ } },
  sleep() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); },

  freq(d) { const { root, steps } = SCALES[this.scale], o = Math.floor(d / 6); return root * Math.pow(2, (steps[d - o * 6] + 12 * o) / 12); },
  fifth() { return SCALES[this.scale].steps.indexOf(7); },

  /* Corda pulsada: um ruído curto circula num anel do tamanho da nota e perde brilho a cada volta */
  string(f) {
    const key = Math.round(f * 10);
    if (this.strings[key]) return this.strings[key];
    const sr = this.ctx.sampleRate, n = Math.floor(sr * 2.4), buf = this.ctx.createBuffer(1, n, sr), a = buf.getChannelData(0);
    const P = sr / f - .5, N = Math.floor(P), t = P - N, ap = (1 - t) / (1 + t), ring = new Float32Array(N), noise = new Float32Array(N);
    let y = 0, mean = 0;
    for (let i = 0; i < N; i++) { y += ((Math.random() * 2 - 1) - y) * .5; noise[i] = y; }
    const pick = Math.max(1, Math.floor(N * .28)); // ponto em que o dedo puxa
    for (let i = 0; i < N; i++) { ring[i] = noise[i] - .8 * noise[(i + pick) % N]; mean += ring[i] / N; }
    for (let i = 0; i < N; i++) ring[i] -= mean;
    const loss = Math.pow(.001, 1 / (f * 2.6));
    let i = 0, last = 0, ax = 0, ay = 0, peak = 0;
    for (let k = 0; k < n; k++) {
      const x = ring[i], low = (x + last) * .5 * loss; last = x;
      const q = ap * low + ax - ap * ay; ax = low; ay = q;
      ring[i] = q; i = (i + 1) % N; a[k] = x; peak = Math.max(peak, Math.abs(x));
    }
    for (let k = 0; k < n; k++) a[k] *= .85 / peak * Math.min(1, k / 40, (n - k) / (sr * .2));
    return (this.strings[key] = buf);
  },
  pluck(d, when = 0, vol = .7, side = 0) {
    if (!this.level || !this.ctx || this.voices > 32) return;
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + .005 + when;
    s.buffer = this.string(this.freq(Math.max(0, Math.min(19, Math.round(d)))));
    g.gain.value = vol;
    let end = g;
    if (side && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = side; g.connect(p); end = p; }
    s.connect(g); end.connect(this.out);
    this.voices++; s.onended = () => { this.voices--; };
    s.start(t);
  },
  run(list, gap, vol, side) { list.forEach((d, i) => this.pluck(d, i * gap, vol, side)); },

  /* Cada jogador tem a sua frase de cinco notas. A vida diz em que nota ela está: perder anda para a frente, ganhar volta */
  life(p, life, n, side, when = 0) {
    const dir = Math.sign(n), size = Math.abs(n), own = PHRASES[p], k = size < 5 ? 1 : Math.min(6, Math.ceil(size / 2));
    for (let i = 0; i < k; i++) this.pluck(own[(((dir * (k - 1 - i) - life) % 5) + 5) % 5], when + i * .055, .75 - i * .04, side);
  },
  attack(n, from, to, when = 0) {
    const k = Math.max(3, Math.min(7, n));
    for (let i = 0; i < k; i++) this.pluck(6 + k - i, when + i * .042, .4 + i * .05, from);
    this.pluck(0, when + k * .042 + .03, .95, to); this.pluck(this.fifth(), when + k * .042 + .03, .7, to);
  },
  /* Quintas e oitavas abertas, como no canto medieval */
  chord(when = 0, vol = .5) { const q = this.fifth(); [0, q, 6, 6 + q, 12].forEach((d, i) => this.pluck(d, when + i * .035, vol)); },
  open() { const q = this.fifth(); this.run([0, q, 6, 8, 6 + q, 12, 12 + q], .05, .5); },
  undo() { const q = this.fifth(); this.run([6, 6 + q, 12], .07, .45); },
  turn() { const q = this.fifth(); this.run([6 + q, 12], .11, .45); },
  tick(up) { this.pluck(up ? 13 : 11, 0, .35); },
  /* Eliminação: um acorde cheio e grave, rasgueado em duas batidas, no tom da partida */
  fall(side = 0, when = 0) {
    const q = this.fifth(), t = SCALES[this.scale].steps.findIndex(x => x === 3 || x === 4);
    [0, q, 6, 6 + t, 6 + q, 12, 12 + t].forEach((d, i) => this.pluck(d, when + i * .018, .8, side * (1 - i / 6)));
    [0, q, 6, 6 + q, 12].forEach((d, i) => this.pluck(d, when + .42 + i * .022, .95, side * (1 - i / 4)));
  },
  roll() { for (let i = 0; i < 7; i++) this.pluck(Math.floor(Math.random() * 13), i * .045, .32); this.pluck(12, .36, .6); },
  scales() { this.run([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], .09, .5); this.chord(1.35); }
};
['pointerup', 'touchend', 'click', 'keydown'].forEach(t => document.addEventListener(t, () => Som.wake(), true));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') Som.sleep(); });
