/* Instrumentos gravados: a orquestra do Bardo. As gravações são da VSCO 2 Community Edition e da VCSL (Versilian Studios),
   em domínio público (CC0), cortadas e niveladas para o Bardo. Cada arquivo traz as notas de um instrumento em fila, com um
   estalo no começo que marca o zero, porque cada navegador soma um atraso diferente ao abrir um MP3. */
const Gravado = (() => {
  // Por instrumento: [nota ou nome, início, duração, segundos que demora a falar]
  const PACK = {"violinos":[[55,0.1,5.2,0.192],[62,5.42,5.2,0.15],[69,10.74,5.2,0.086],[76,16.06,5.2,0.147],[83,21.38,5.2,0.192]],"violas":[[50,0.1,5.2,0.102],[59,5.42,5.2,0.058],[65,10.74,5.2,0.06],[72,16.06,5.2,0.068]],"cellos":[[40,0.1,5.2,0.038],[47,5.42,5.2,0.099],[53,10.74,5.2,0.044],[60,16.06,5.2,0.028],[67,21.38,5.2,0.029]],"baixo":[[30,0.1,5.2,0.043],[36,5.42,5.2,0.038],[42,10.74,5.2,0.087],[49,16.06,5.2,0.017]],"arcos":[[36,0.1,0.85,0.027],[36,1.07,0.85,0.014],[43,2.04,0.85,0.017],[43,3.01,0.85,0.043],[50,3.98,0.85,0.034],[50,4.95,0.85,0.027],[57,5.92,0.85,0.08],[57,6.89,0.85,0.051],[62,7.86,0.85,0.026],[62,8.83,0.85,0.026],[64,9.8,0.85,0.024],[64,10.77,0.85,0.023],[69,11.74,0.85,0.058],[69,12.71,0.85,0.032],[76,13.68,0.598,0.043],[76,14.3977,0.758,0.074],[83,15.2754,0.85,0.083],[83,16.2454,0.85,0.022]],"tremulo":[[40,0.1,5.2,0.057],[50,5.42,5.2,0.096],[60,10.74,5.2,0.097]],"trompas":[[43,0.1,4.8,0.035],[50,5.02,4.8,0.078],[53,9.94,4.8,0.109],[57,14.86,4.8,0.028],[60,19.78,4.8,0.058],[74,24.7,4.8,0.027],[77,29.62,4.8,0.139]],"trombones":[[41,0.1,4.2,0.033],[50,4.42,4.2,0.035],[60,8.74,4.2,0.039]],"harpa":[[31,0.1,3.2,0.067],[38,3.42,3.2],[45,6.74,3.2],[52,10.06,3.2],[59,13.38,3.2],[65,16.7,3.2],[72,20.02,3.2],[79,23.34,3.2],[86,26.66,3.2]],"orgao":[[36,0.1,5.2,0.192],[39,5.42,5.2,0.073],[45,10.74,5.2,0.192],[48,16.06,5.2,0.122],[57,21.38,5.2,0.047],[66,26.7,5.2,0.029],[75,32.02,5.2,0.016],[84,37.34,5.2]],"flauta":[[69,0.1,4.4,0.064],[72,4.62,4.4,0.032],[76,9.14,4.4,0.035],[81,13.66,4.4,0.034]],"piano":[[36,0.1,4.6],[42,4.82,4.6],[48,9.54,4.6],[54,14.2599,4.6],[60,18.9799,4.6],[66,23.6999,4.6],[72,28.4199,4.6],[78,33.1398,4.6],[84,37.8598,4.6]],"vidro":[[64,0.1,6.0,0.192],[74,6.22,6.0,0.192],[81,12.34,6.0,0.192]],"violino":[[55,0.1,4.6],[60,4.82,4.6,0.036],[67,9.54,4.6,0.085],[72,14.2599,4.6,0.033],[79,18.9799,4.6,0.033]],"oboe":[[58,0.1,4.0,0.023],[65,4.22,4.0],[70,8.34,4.0,0.017],[77,12.46,4.0]],"alaude":[[50,0.1,2.4],[55,2.62,2.4],[61,5.14,2.4],[66,7.66,2.4],[71,10.18,2.4],[76,12.7,2.4]],"sinos":[[60,0.1,5.0],[66,5.22,5.0],[72,10.34,5.0]],"batuques":[["relogio",0.1,0.35],["relogio2",0.57,0.35],["bigorna",1.04,1.509],["dum",2.6687,0.7],["tek",3.4887,0.4],["aro",4.0087,1.4],["caixa",5.5287,0.5],["caixa2",6.1487,0.5]],"trompete":[[57,0.1,3.6],[63,3.82,3.6],[70,7.54,3.6],[77,11.26,3.6,0.016]],"clarineta":[[50,0.1,4.0,0.187],[58,4.22,4.0,0.058],[65,8.34,4.0,0.047],[74,12.46,4.0,0.043],[82,16.58,4.0,0.06]],"pizz":[[36,0.1,1.1],[43,1.32,1.1,0.022],[50,2.54,1.1,0.015],[57,3.76,1.1,0.07],[62,4.98,1.1,0.014],[69,6.2,0.961],[76,7.2811,0.832,0.019],[83,8.2327,0.603,0.056]],"percussao":[["tambor",0.1,1.45],["tambor2",1.67,1.45],["bumbo",3.24,3.6],["pulso",6.96,1.2],["timpano",8.28,3.2],["prato",11.6,6.2,3.2],["gongo",17.92,6.0]]};
  // Volume, lugar no palco, quanto vai para a sala, soltura, brilho mínimo e quanto a força abre o som
  const MIX = {
    violinos: { g: .5, pan: -.45, send: .55, rel: .5, low: 1500 }, violas: { g: .5, pan: .2, send: .5, rel: .5, low: 1100 }, cellos: { g: .55, pan: .4, send: .45, rel: .5, low: 800 }, baixo: { g: .6, pan: .25, send: .25, rel: .4, low: 500 },
    arcos: { g: .55, pan: .1, send: .4, rel: .12, low: 1400 }, tremulo: { g: .45, pan: .1, send: .5, rel: .8, low: 700 }, trompas: { g: .5, pan: -.25, send: .7, rel: .35, low: 600 }, trombones: { g: .5, pan: .35, send: .6, rel: .35, low: 500 },
    harpa: { g: .75, pan: -.3, send: .5, rel: .5, low: 2200 }, orgao: { g: .42, pan: 0, send: .5, rel: .6, low: 1200 }, flauta: { g: .42, pan: -.1, send: .65, rel: .25, low: 2500 }, piano: { g: .62, pan: .05, send: .42, rel: .6, low: 1300 },
    trompete: { g: .4, pan: -.05, send: .6, rel: .3, low: 900 }, clarineta: { g: .42, pan: .2, send: .6, rel: .3, low: 1400 }, pizz: { g: .7, pan: .1, send: .45, rel: .3, low: 2000 },
    violino: { g: .46, pan: -.15, send: .6, rel: .35, low: 2000 }, oboe: { g: .4, pan: .1, send: .6, rel: .25, low: 2000 }, alaude: { g: .55, pan: -.2, send: .35, rel: .4, low: 2200 }, sinos: { g: .42, pan: 0, send: .75, rel: 1.4, low: 2500 }, batuques: { g: .6, pan: 0, send: .35, rel: .2, low: 1800 },
    vidro: { g: .32, pan: .15, send: .8, rel: 1.2, low: 3000 }, percussao: { g: .8, pan: 0, send: .35, rel: .3, low: 900 }
  };
  const ALL = Object.keys(PACK), CORE = ['harpa', 'piano', 'arcos', 'percussao', 'cellos', 'alaude'], box = {}, zero = {}, wait = {}, turn = {};
  let ctx = null, main = null, hall = null, voices = 0;

  // No app nativo, o Capacitor entrega áudio sem status (0): o arquivo veio inteiro mesmo assim
  function fetchOne(c, name) {
    return wait[name] = wait[name] || fetch(`sons/${name}.mp3`).then(r => { if (!r.ok && !(Nativo.on && r.status === 0)) throw new Error('http ' + r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => c.decodeAudioData(b, ok, no))).then(buf => {
      const a = buf.getChannelData(0), n = Math.min(a.length, Math.floor(buf.sampleRate * .32)); let k = 0; for (let i = 0; i < n; i++) if (Math.abs(a[i]) > Math.abs(a[k])) k = i;
      box[name] = buf; zero[name] = k / buf.sampleRate;
    }).catch(() => { delete wait[name]; }); // sem internet: tenta de novo na próxima vez
  }
  const drum = name => PACK.batuques.some(x => x[0] === name) ? 'batuques' : 'percussao';
  const load = (c, names = ALL) => Promise.all(names.map(n => fetchOne(c, n)));
  const ready = (names = ALL) => names.every(n => box[n]);

  // A sala: grave que demora, agudo que some logo, e as primeiras batidas espalhadas, como num palco grande
  function air(c) {
    const sr = c.sampleRate, n = Math.floor(sr * 3.6), buf = c.createBuffer(2, n, sr), pre = Math.floor(sr * .024), a1 = 1 - Math.exp(-2 * Math.PI * 380 / sr), a2 = 1 - Math.exp(-2 * Math.PI * 3400 / sr); let sum = 0;
    for (let k = 0; k < 2; k++) {
      const a = buf.getChannelData(k); let l = 0, m = 0;
      for (let i = pre; i < n; i++) {
        const t = (i - pre) / sr, x = Math.random() * 2 - 1; l += (x - l) * a1; m += (x - m) * a2;
        a[i] = (l * 2.1 * Math.exp(-6.9 * t / 3.1) + (m - l) * Math.exp(-6.9 * t / 2.7) + (x - m) * .55 * Math.exp(-6.9 * t / 1.1)) * Math.min(1, .25 + t / .05) * Math.min(1, (n - i) / (sr * .2));
      }
      for (let e = 0; e < 9; e++) { const at = pre + Math.floor(sr * (.006 + .07 * Math.pow((e + Math.random()) / 9, 1.3))), v = (e % 2 ? -1 : 1) * (2.4 - e * .2); for (let j = 0; j < 14; j++) a[at + j] += v * Math.exp(-j / 4) * .4; }
      for (let i = 0; i < n; i++) sum += a[i] * a[i];
    }
    const k = 1 / Math.sqrt(sum / 2); for (let q = 0; q < 2; q++) { const a = buf.getChannelData(q); for (let i = 0; i < n; i++) a[i] *= k; }
    return buf;
  }
  // Mesa de som: seco e sala somados, um corte no grave que o celular não toca, presença, e a cola do compressor
  function plug(c, out) {
    if (ctx === c) return;
    ctx = c; voices = 0; main = c.createGain(); main.gain.value = .9; hall = c.createConvolver(); hall.normalize = false; hall.buffer = air(c);
    const back = c.createGain(), cut = c.createBiquadFilter(), sub = c.createBiquadFilter(), mud = c.createBiquadFilter(), shine = c.createBiquadFilter(), glue = c.createDynamicsCompressor();
    back.gain.value = .85; cut.type = 'highpass'; cut.frequency.value = 160; sub.type = 'highpass'; sub.frequency.value = 32; mud.type = 'peaking'; mud.frequency.value = 300; mud.Q.value = .8; mud.gain.value = -4; shine.type = 'highshelf'; shine.frequency.value = 4200; shine.gain.value = 5.5;
    glue.threshold.value = -15; glue.knee.value = 10; glue.ratio.value = 1.7; glue.attack.value = .03; glue.release.value = .28;
    hall.room = c.createGain(); hall.room.connect(cut); cut.connect(hall); hall.connect(back); back.connect(sub); main.connect(sub); sub.connect(mud); mud.connect(shine); shine.connect(glue); glue.connect(out);
  }
  // Uma saída própria para cada música, para poder baixar tudo de uma vez
  function bus() { const dry = ctx.createGain(), wet = ctx.createGain(); dry.connect(main); wet.connect(hall.room); return { dry, wet, fade(to, s) { const t = ctx.currentTime; [dry, wet].forEach(g => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(to, t + s); }); }, end() { dry.disconnect(); wet.disconnect(); } }; }

  /* n: { inst, m: nota MIDI ou nome da percussão, v: força de 0 a 1, len, pan, att: subida, swell: cresce até o fim (1) ou no meio (.5) } */
  function play(n, when = 0, to = null) {
    const buf = box[n.inst], X = MIX[n.inst]; if (!ctx || !buf || voices > 90 && ctx.state === 'running' && !ctx.startRendering) return;
    const rows = PACK[n.inst]; let row, rate = 1;
    if (typeof n.m === 'string') { row = rows.find(r => r[0] === n.m); if (n.m === 'timpano') rate = Math.pow(2, ((n.tune || 50) - 50) / 12); }
    else {
      let best = 99; rows.forEach(r => { best = Math.min(best, Math.abs(r[0] - n.m)); }); const near = rows.filter(r => Math.abs(r[0] - n.m) === best), k = turn[n.inst] = (turn[n.inst] || 0) + 1; row = near[k % near.length]; // gravações diferentes da mesma nota se revezam
      rate = Math.pow(2, (n.m - row[0] + (Math.random() - .5) * .06) / 12);
    }
    if (!row) return;
    const c = ctx, t = c.currentTime + .005 + when, whole = row[2] / rate, lead = typeof n.m === 'number' ? (row[3] || 0) / rate + (n.att > .01 && n.att < .2 ? n.att * .4 : 0) : n.peak ? row[3] || 0 : 0, // começa antes, para falar na hora certa
      len = Math.min(n.len || whole, whole), rel = Math.min(n.rel || X.rel, 1.5), s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    let from = 0, at = t - lead; if (at < c.currentTime) { from = c.currentTime - at; at = c.currentTime; if (from > whole - .1) return; }
    s.buffer = buf; s.playbackRate.value = rate; f.type = 'lowpass'; f.Q.value = .3; f.frequency.value = Math.min(18000, X.low * Math.pow(2, .5 + n.v * 4));
    const top = X.g * (.035 + 1.05 * Math.pow(n.v, 1.9)), att = Math.max(n.att || .004, from ? .012 : 0), G = g.gain; // quem entra no meio da gravação sobe rápido, sem estalo
    if (n.swell) { G.setValueAtTime(top * .22, at); G.linearRampToValueAtTime(top, at + len * n.swell); if (n.swell < .9) G.linearRampToValueAtTime(top * .55, at + len); } else { G.setValueAtTime(att > .01 ? 0 : top, at); if (att > .01) G.linearRampToValueAtTime(top, at + att); }
    G.setTargetAtTime(0, at + Math.max(att, len), rel / 3);
    const p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(), w = c.createGain(); if (p.pan) p.pan.value = Math.max(-.9, Math.min(.9, X.pan + (n.pan || 0) * .7)); w.gain.value = X.send * (n.far || 1);
    s.connect(f); f.connect(g); g.connect(p); p.connect(to ? to.dry : main); p.connect(w); w.connect(to ? to.wet : hall.room);
    voices++; s.onended = () => { voices--; p.disconnect(); w.disconnect(); };
    s.start(at, zero[n.inst] + row[1] + from * rate, (len + rel * 1.6) * rate < row[2] - from * rate ? (len + rel * 1.6) * rate : Math.max(.05, row[2] - from * rate));
  }
  return { ALL, CORE, drum, load, ready, plug, bus, play, get on() { return !!ctx; } };
})();
