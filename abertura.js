/* Abertura do app: quatro cordas da Pauta surgem no meio da tela, soam uma a uma e se afastam como uma cortina,
   abrindo a tela inicial. Só ao abrir, fora de partida. Um toque pula */
const Abertura = {
  HUES: ['#FEC93C', '#5CC879', '#4F99F9', '#FA5F3B'], // na ordem em que ficam na mesa de quatro
  AT: [-60, -20, 20, 60], // altura de cada nota, a partir do centro
  HIT: [.65, .93, 1.21, 1.49], OPEN: 2.05, END: 2.9, // segundos: quando cada corda soa, a cortina começa e tudo acaba
  NOTES: [62, 69, 74, 77], // o mesmo arpejo de harpa que abre a partida, sempre neste tom
  // Desenha dentro de um <svg>
  stage(svg) {
    const four = tag => this.HUES.map(c => `<${tag} data-n="${tag}" ${tag === 'path' ? `fill="none" stroke="${c}"` : `fill="${c}"`}/>`).join('');
    svg.innerHTML = `<g fill="#0E0C13"><path data-n="bg"/></g>${four('path')}${four('circle')}`;
    return { bg: svg.querySelector('[data-n=bg]'), cords: svg.querySelectorAll('[data-n=path]'), dots: svg.querySelectorAll('circle') };
  },
  // Um quadro. g: { w, h, u: escala da mesa }
  draw(s, t, { w, h, u }) {
    const cl = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), io = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2, out = x => 1 - (1 - x) ** 3, mix = (a, b, x) => a + (b - a) * x;
    const open = io(cl(this.OPEN, this.END - .02)), cx = w / 2, cy = h / 2, xs = [];
    s.cords.forEach((c, i) => {
      const d = t - this.HIT[i], x = xs[i] = cx + (i - 1.5) * 10 * u + (i < 2 ? -1 : 1) * open * (cx + 12 * u) * (i % 3 ? 1 : 1.12), long = cy * out(cl(i * .05, .55 + i * .05));
      const push = d < 0 ? 0 : 5 * u * Math.exp(-d * 2.8) * Math.min(1, d * 40), bend = q => push * (Math.sin(Math.PI * q) * Math.cos(d * 56) + .3 * Math.exp(-d * 2) * Math.sin(2 * Math.PI * q) * Math.cos(d * 112));
      let p = `M${x} ${cy - long}`;
      if (push > .05) for (let j = 1; j <= 32; j++) p += `L${(x + bend(j / 32)).toFixed(2)} ${(cy - long + 2 * long * j / 32).toFixed(1)}`; else p += `V${cy + long}`;
      c.setAttribute('d', p); c.setAttribute('stroke-width', 2 * u); c.setAttribute('stroke-opacity', d < 0 ? .42 : mix(Math.max(.6, Math.exp(-d * 1.2)), 1, Math.min(1, open * 8)));
      // A nota nasce com o toque, como na Pauta, e vai embora com a corda
      const dot = s.dots[i], pop = d < 0 ? 0 : d < .1 ? 1.6 * d / .1 : Math.max(1, 1.6 - (d - .1) * 4), y = this.AT[i] * u;
      dot.setAttribute('cx', x + (long ? bend(.5 + y / long / 2) : 0)); dot.setAttribute('cy', cy + y); dot.setAttribute('r', 4 * u * pop);
    });
    // O fundo escuro abre no meio, preso às duas cordas de dentro
    const edge = Math.min(1, open * 12), l = Math.max(0, mix(cx, xs[1], edge)), r = Math.min(w, mix(cx, xs[2], edge));
    s.bg.setAttribute('d', `M0 0H${l}V${h}H0ZM${r} 0H${w}V${h}H${r}Z`);
  },
  /* O som, só no app nativo: o navegador bloqueia áudio antes do primeiro toque. Espera a harpa gravada por um instante; se ela não
     chegar, a abertura segue muda. Sempre 'ambient', para não parar a música de outros apps, mesmo com o silencioso ignorado nos Ajustes */
  async voice() {
    if (typeof Nativo === 'undefined' || !Nativo.on || !Som.level) return null;
    try {
      const loud = Som.loud; Som.loud = false; const awake = Som.wake(); Som.loud = loud; if (!awake) return null;
      const c = Som.ctx; Som.wet.gain.value = 0; // a gravação já traz a sua sala
      await Promise.race([Promise.all([Gravado.load(c, ['harpa']), c.resume()]), new Promise(ok => setTimeout(ok, 700))]);
      return c.state === 'running' && Gravado.ready(['harpa']) ? Gravado.bus() : null;
    } catch (e) { return null; }
  },
  async play() {
    const home = () => opening && $('.page .from svg', layer);
    if (!home() || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), s = this.stage(svg), size = () => ({ w: innerWidth, h: innerHeight, u: unit }); let t0 = 0, skip = false;
    svg.id = 'abertura'; svg.setAttribute('aria-hidden', 'true'); this.draw(s, 0, size()); document.body.append(svg);
    svg.addEventListener('pointerdown', () => { skip = true; });
    const bus = await this.voice(), end = () => { svg.remove(); if (bus) { if (skip) bus.fade(0, .25); setTimeout(() => bus.end(), 5000); } };
    const tick = now => {
      if (!t0) { t0 = now; if (bus && !skip) this.NOTES.forEach((m, i) => Gravado.play({ inst: 'harpa', m, v: .74 + i * .02, len: 3, pan: .1 + i * .33 }, this.HIT[i] - .02, bus)); }
      const t = (now - t0) / 1000;
      if (t >= this.END || skip || !home()) return end();
      this.draw(s, t, size());
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
};
