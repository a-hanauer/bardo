/* Som do Bardo: instrumentos gerados na hora (timbres.js), sem arquivos. Cada partida tem a sua escala (modo medieval)
   e cada jogador, a sua frase dentro dela: dá para saber de ouvido de quem é a vida que mudou. */
const SCALES = {
  epico: { name: 'Épico', note: 'Orquestra gravada', root: 146.83, steps: [0, 2, 3, 5, 7, 10] }, // toca com gravados.js e trilha.js
  dorico: { name: 'Aventura', note: 'Modo dórico', root: 220, steps: [0, 3, 5, 7, 9, 10] },
  mixolidio: { name: 'Taverna', note: 'Modo mixolídio', root: 196, steps: [0, 2, 4, 7, 9, 10] },
  lidio: { name: 'Encanto', note: 'Modo lídio', root: 174.61, steps: [0, 2, 4, 7, 9, 11] },
  frigio: { name: 'Trevas', note: 'Modo frígio', root: 164.81, steps: [0, 1, 3, 5, 7, 10] },
  eolio: { name: 'Lamento', note: 'Modo eólio', root: 220, steps: [0, 3, 5, 7, 8, 10] },
  batalha: { name: 'Batalha', note: 'Modo eólio', root: 164.81, steps: [0, 2, 3, 7, 8, 10] },
  tempestade: { name: 'Tempestade', note: 'Modo dórico', root: 146.83, steps: [0, 2, 3, 5, 7, 10] },
  selva: { name: 'Selva', note: 'Modo dórico', root: 196, steps: [0, 3, 5, 7, 9, 10] }
};
// Perto da morte a escala escurece: a mesma tônica e a mesma quinta, com os outros graus mais baixos
const SHADES = { epico: [0, 1, 3, 5, 7, 8], dorico: [0, 3, 5, 7, 8, 10], mixolidio: [0, 2, 3, 7, 8, 10], lidio: [0, 2, 3, 7, 8, 10], frigio: [0, 1, 3, 5, 7, 8], eolio: [0, 3, 5, 7, 8, 11], batalha: [0, 1, 3, 7, 8, 10], tempestade: [0, 2, 3, 5, 7, 8], selva: [0, 3, 5, 6, 7, 10] };
const PHRASES = [[0, 2, 3, 6, 4], [8, 7, 9, 6, 7], [4, 6, 3, 5, 2], [12, 10, 11, 9, 10], [14, 12, 13, 10, 11], [6, 4, 5, 2, 0]]; // graus da escala da partida
const SNAP = .42; // a corda arrebenta junto com a segunda batida do acorde
const Som = {
  ctx: null, out: null, strings: {}, rooms: {}, room: null, wet: null, place: null, voices: 0, level: 1, loud: false, dark: false, scale: 'dorico', seed: 1, show: null,
  phrase: p => PHRASES[p], // o app troca pela frase que o jogador compôs

  /* O navegador só libera áudio dentro de um toque: isto roda a cada toque, até dar certo */
  wake() {
    if (!this.level) return false;
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return false;
    this.session();
    if (!this.ctx || this.ctx.state === 'closed') {
      const c = this.ctx = new C(), limit = this.limit = c.createDynamicsCompressor(), room = this.room = c.createConvolver(), wet = this.wet = c.createGain();
      this.strings = {}; this.rooms = {}; this.place = null; this.voices = 0;
      this.out = c.createGain();
      limit.threshold.value = -14; limit.ratio.value = 6;
      const cut = c.createBiquadFilter(); cut.type = 'highpass'; cut.frequency.value = 170; // sem os graves, o eco não embola a nota seguinte
      this.out.connect(limit); this.out.connect(cut); cut.connect(room); room.connect(wet); wet.connect(limit); limit.connect(c.destination);
    }
    this.out.gain.value = [0, .45, 1][this.level];
    this.dress();
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    return true;
  },
  // A temática gravada: carrega a orquestra na primeira vez e, até ela chegar, soa a lira
  rec() { return !!this.set().rec && !!this.ctx && Gravado.on && Gravado.ready(Gravado.CORE); },
  fetch() {
    if (!this.ctx || !this.set().rec) return null; if (this.getting) return this.getting;
    const c = this.ctx; return this.getting = Gravado.load(c, Gravado.CORE).then(() => { if (this.rec()) { this.place = null; this.dress(); } return Gravado.load(c); }).then(() => { this.getting = null; });
  },
  key() { return 50 + Trilha.shift(this.seed); },
  // A sala da temática. Só troca o eco quando a temática muda
  set() { return Timbres.SETS[this.scale]; },
  dress() {
    if (!this.ctx || this.place === this.scale) return;
    const R = this.set().hall; this.place = this.scale; if (this.set().rec) { Gravado.plug(this.ctx, this.out); if (!Gravado.ready()) this.fetch(); } const real = this.rec();
    this.room.buffer = this.rooms[this.scale] || (this.rooms[this.scale] = this.air(this.ctx, R)); this.wet.gain.value = real ? 0 : R.wet; // a orquestra traz a própria sala
    this.limit.threshold.value = real ? -5 : -14; this.limit.ratio.value = real ? 10 : 6; this.limit.attack.value = .003; this.limit.release.value = real ? .12 : .25;
  },
  /* O eco também é gerado: ruído que some aos poucos e fica mais abafado, como o som batendo na pedra */
  air(c, R) {
    const sr = c.sampleRate, n = Math.floor(sr * R.time), buf = c.createBuffer(2, n, sr), pre = Math.floor(sr * R.gap);
    for (let k = 0; k < 2; k++) {
      const a = buf.getChannelData(k); let y = 0;
      for (let i = pre; i < n; i++) {
        const t = (i - pre) / (n - pre), shut = R.close + (R.open - R.close) * Math.pow(1 - t, 4);
        y += ((Math.random() * 2 - 1) - y) * shut;
        a[i] = y * Math.pow(.001, t) * (1 - t) / Math.sqrt(shut) * Math.min(1, (i - pre) / (sr * .012));
      }
      for (let e = 0; e < R.early; e++) a[pre + Math.floor(sr * (.004 + .055 * Math.random() * (1 + R.gap * 20)))] += (Math.random() < .5 ? -1 : 1) * (1.6 - e * .12); // primeiras batidas nas paredes
    }
    return buf;
  },
  /* 'ambient' toca junto com a música de outros apps e respeita a chave de silencioso do iPhone; 'playback' ignora a chave */
  session() { try { if (navigator.audioSession) navigator.audioSession.type = this.loud ? 'playback' : 'ambient'; } catch (e) { /* navegador sem esse controle */ } },
  sleep() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); },

  steps() { return this.dark ? SHADES[this.scale] : SCALES[this.scale].steps; },
  pitch(semi) { return SCALES[this.scale].root * (this.set().rec ? Math.pow(2, Trilha.shift(this.seed) / 12) : 1) * Math.pow(2, semi / 12); },
  freq(d) { const o = Math.floor(d / 6); return this.pitch(this.steps()[d - o * 6] + 12 * o); },
  fifth() { return this.steps().indexOf(7); },
  third() { return this.steps().findIndex(x => x === 3 || x === 4); },

  // part: 'lead' é a melodia, 'back' o acompanhamento, 'full' os acordes cheios
  who(part) { const S = this.set(); return S[part] || S.back; },
  string(f, name = this.set().lead) {
    const key = name + Math.round(f * 10);
    return this.strings[key] || (this.strings[key] = Timbres.buffer(this.ctx, name, f));
  },
  skin(name) { return this.strings[name] || (this.strings[name] = Timbres.hit(this.ctx, name)); },
  // Tambores, sinos e vento
  beat(name, when = 0, vol = .7, side = 0, to = this.out) {
    if (!this.level || !this.ctx || !name) return;
    if (this.rec()) return Gravado.play({ inst: 'percussao', m: 'tambor2', v: vol * .7, pan: side }, when);
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + .005 + when;
    s.buffer = this.skin(name); g.gain.value = vol * this.set().gain * (this.set().mix.beat || 1); s.connect(g); let end = g;
    if (side && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = side; g.connect(p); end = p; }
    end.connect(to); s.start(t);
  },
  // len: depois disso o dedo abafa a corda. Sem abafar, uma nota embola na outra
  pluck(d, when = 0, vol = .7, side = 0, len = 0, part = 'lead') { if (this.level && this.ctx) this.sound(this.freq(Math.max(0, Math.min(19, Math.round(d)))), when, vol, side, len, this.out, part); },
  note(semi, when, vol, side, len, to, part) { this.sound(this.pitch(semi), when, vol, side, len, to, part); },
  sound(f, when, vol, side, len, to = this.out, part = 'lead') {
    if (!this.level || !this.ctx || this.voices > 56) return;
    if (this.rec()) { // harpa e piano juntos: um dá o ataque, o outro o corpo
      const m = Math.round(69 + 12 * Math.log2(f / 440)); if (part === 'full') return Gravado.play({ inst: 'piano', m, v: vol * .75, len: len || 3, pan: side }, when);
      Gravado.play({ inst: 'harpa', m, v: vol * .85, len: len || 2.6, pan: side }, when); return Gravado.play({ inst: 'piano', m, v: vol * .5, len: len || 2.6, pan: side * .7 }, when);
    }
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + .005 + when;
    const name = this.who(part), hold = Timbres.PLAY[name].hold; s.buffer = this.string(f, name); if (hold) len = Math.min(2.3, len || hold);
    vol *= this.set().gain * (this.set().mix[part] || 1); g.gain.setValueAtTime(vol, t); if (len) g.gain.setTargetAtTime(0, t + len, .06);
    let end = g;
    if (side && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = side; g.connect(p); end = p; }
    s.connect(g); end.connect(to);
    this.voices++; s.onended = () => { this.voices--; };
    s.start(t); if (len) s.stop(t + len + .45);
  },
  run(list, gap, vol, side) { list.forEach((d, i) => this.pluck(d, i * gap, vol, side)); },

  /* Cada jogador tem a sua frase de cinco notas. A vida diz em que nota ela está: perder anda para a frente, ganhar volta */
  life(p, life, n, side, when = 0) {
    const dir = Math.sign(n), size = Math.abs(n), own = this.phrase(p), k = size < 5 ? 1 : Math.min(6, Math.ceil(size / 2));
    for (let i = 0; i < k; i++) this.pluck(own[(((dir * (k - 1 - i) - life) % 5) + 5) % 5], when + i * .055, .75 - i * .04, side, i < k - 1 ? .09 : 0);
  },
  attack(n, from, to, when = 0) {
    if (this.rec()) { // os arcos correm até quem apanha, e o tambor cai
      const k = Math.max(3, Math.min(7, n)), T = this.key(), P = (inst, m, w, v, x) => Gravado.play({ inst, m, v, ...x }, when + w); for (let i = 0; i < k; i++) P('arcos', T + 12 + this.steps()[(k - i) % 6] + (k - i > 5 ? 12 : 0), i * .055, .4 + i * .06, { len: .3, pan: from + (to - from) * i / k });
      const w = k * .055 + .03, hard = Math.min(1, .5 + n * .05); P('percussao', 'tambor', w, hard, { pan: to }); if (n >= 5) P('percussao', 'bumbo', w, hard * .8); [['cellos', 0], ['cellos', 7], ['trombones', 0]].forEach(([q, s]) => P(q, T + s, w, hard * .8, { len: .8, att: .02, pan: to, rel: .9 })); return;
    }
    const k = Math.max(3, Math.min(7, n));
    for (let i = 0; i < k; i++) this.pluck(6 + k - i, when + i * .042, .4 + i * .05, from, .08);
    this.pluck(0, when + k * .042 + .03, .95, to); this.pluck(this.fifth(), when + k * .042 + .03, .7, to);
  },
  /* Quintas e oitavas abertas, como no canto medieval */
  chord(when = 0, vol = .5) { if (this.rec()) { this.swell(when, vol, 1.8); Gravado.play({ inst: 'percussao', m: 'tambor', v: .4 + vol * .5 }, when); return; } const q = this.fifth(); [0, q, 6, 6 + q, 12].forEach((d, i) => this.pluck(d, when + i * .035, vol, 0, 1.2, 'full')); },
  // Um acorde das cordas, que abre e some na sala
  swell(when, v, len, full = false) { const T = this.key(); [['cellos', 0], ['violas', 7], ['violas', 15], ['violinos', 24], ...(full ? [['trompas', 7], ['baixo', -12]] : [])].forEach(([inst, s]) => Gravado.play({ inst, m: T + s, v, len, att: .12, rel: 1.4 }, when)); },
  open() { if (this.rec()) { this.swell(0, .6, 2.6, true); Gravado.play({ inst: 'percussao', m: 'bumbo', v: .6 }); [0, 7, 12, 15].forEach((s, i) => Gravado.play({ inst: 'harpa', m: this.key() + 12 + s, v: .6 }, .12 + i * .09)); return; } const q = this.fifth(); this.run([0, q, 6, 8, 6 + q, 12, 12 + q], .05, .5); this.beat(this.set().gust || this.set().blow, 0, .5); },
  undo() { const q = this.fifth(); this.run([6, 6 + q, 12], .07, .45); },
  turn() { const q = this.fifth(); this.run([6 + q, 12], .11, .45); },
  tick(up) { this.pluck(up ? 13 : 11, 0, .35); },
  /* Eliminação: um acorde cheio e grave, rasgueado em duas batidas, no tom da partida */
  fall(side = 0, when = 0) {
    if (this.rec()) { // o chão some: bumbo, gongo e metais, e as cordas tremendo na cauda
      const T = this.key(), P = (inst, m, w, v, x) => Gravado.play({ inst, m, v, pan: side * .5, ...x }, when + w); P('percussao', 'tambor', 0, .7); P('trombones', T - 5, 0, .7, { len: .35, att: .02 }); P('percussao', 'bumbo', SNAP, 1); P('percussao', 'gongo', SNAP, .6); P('percussao', 'tambor', SNAP, .95, { pan: side });
      [['trombones', 0], ['trombones', -9], ['trompas', 3], ['trompas', 7], ['baixo', -12]].forEach(([q, s]) => P(q, T + s, SNAP, .85, { len: 1.8, att: .02, rel: 1.4 })); P('tremulo', T, SNAP + .5, .55, { len: 3.4, att: .7, swell: .4, rel: 1.5 }); return;
    }
    const q = this.fifth(), t = this.third();
    [0, q, 6, 6 + t, 6 + q, 12, 12 + t].forEach((d, i) => this.pluck(d, when + i * .018, .8, side * (1 - i / 6), 0, 'full'));
    [0, q, 6, 6 + q, 12].forEach((d, i) => this.pluck(d, when + .42 + i * .022, .95, side * (1 - i / 4), 1.4, 'full'));
    this.beat(this.set().blow, when + SNAP, .65, side * .3);
    this.snap(side, when + SNAP);
  },
  /* A corda arrebenta: o estalo seco e a ponta solta, que afrouxa e desafina */
  snap(side = 0, when = 0, to = this.out) {
    if (!this.level || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + .005 + when, n = Math.floor(c.sampleRate * .09), buf = c.createBuffer(1, n, c.sampleRate), a = buf.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6);
    const crack = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain(), pan = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    if (pan.pan) pan.pan.value = side;
    crack.buffer = buf; hp.type = 'bandpass'; hp.frequency.value = 2600; hp.Q.value = .6; g.gain.value = 1.1;
    crack.connect(hp); hp.connect(g); g.connect(pan); pan.connect(to); crack.start(t);
    const loose = c.createBufferSource(), lg = c.createGain();
    loose.buffer = this.string(this.freq(6 + this.fifth()), 'lira');
    loose.playbackRate.setValueAtTime(1.9, t); loose.playbackRate.exponentialRampToValueAtTime(.32, t + .5);
    lg.gain.setValueAtTime(.6, t); lg.gain.exponentialRampToValueAtTime(.001, t + .62);
    loose.connect(lg); lg.connect(pan); loose.start(t); loose.stop(t + .7);
  },
  /* O tema de quem venceu, em quatro compassos (musica.js). Devolve a duração */
  hymn(p) { this.dark = false; if (this.set().rec) Trilha.stop(1.2); const a = this.rec() && Gravado.ready() ? Trilha.anthem(this.phrase(p), this.seed, this.colors ? this.colors(p) : '') : Musica.anthem(this.phrase(p), this.scale, this.seed); this.perform(a); return a.total; },
  strike(n, when, to) {
    if (n.inst) return Gravado.play(n, when, to);
    if (n.snap) { this.snap(n.side, when, to); this.beat(this.set().blow, when, .6, n.side * .3, to); }
    else if (n.beat) this.beat(n.beat, when, n.v * .7, n.side, to);
    else this.note(n.s, when, n.v * .7, n.side, n.len, to, n.part);
  },
  /* Toca uma música pronta pelo relógio do áudio: as notas são marcadas um pouco antes da hora, e o ritmo não treme
     mesmo se a tela engasgar. from: segundo em que começa; lead: espera antes da primeira nota */
  perform(song, from = 0, lead = .12) {
    if (this.show) this.show.stop();
    const c = this.ctx; if (!this.level || !c) return null;
    this.dress(); if (!song.recorded) song.notes.forEach(n => { if (n.beat) this.skin(n.beat); else if (!n.snap) this.string(this.pitch(n.s), this.who(n.part)); }); // as cordas ficam prontas antes de começar
    const real = song.recorded, bus = real ? Gravado.bus() : c.createGain(); let base = null; if (!real) bus.connect(this.out); // o relógio só vale depois do preparo: durante ele, currentTime fica parado
    let i = song.notes.findIndex(n => n.t >= from - .001), timer = null; if (i < 0) i = song.notes.length;
    const at = () => base === null ? from - lead : c.currentTime - base, feed = () => {
      if (base === null) base = c.currentTime + lead - from;
      for (; i < song.notes.length && song.notes[i].t < at() + .35; i++) { const n = song.notes[i], when = Math.max(0, n.t - at()); this.strike(n, when, bus); }
      if (i >= song.notes.length) { clearInterval(timer); timer = null; }
    };
    timer = setInterval(feed, 60); setTimeout(() => { if (timer) feed(); }, 5);
    return (this.show = { at, stop: () => { clearInterval(timer); timer = null; const t = c.currentTime; if (real) { bus.fade(0, .5); setTimeout(() => bus.end(), 1500); return; } bus.gain.setValueAtTime(bus.gain.value, t); bus.gain.linearRampToValueAtTime(0, t + .09); setTimeout(() => bus.disconnect(), 400); } });
  },
  roll() { for (let i = 0; i < 7; i++) this.pluck(Math.floor(Math.random() * 13), i * .045, .32); this.pluck(12, .36, .6); },
  scales() { this.run([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], .09, .5); this.chord(1.35); }
};
['pointerup', 'touchend', 'click', 'keydown'].forEach(t => document.addEventListener(t, () => Som.wake(), true));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') Som.sleep(); });
