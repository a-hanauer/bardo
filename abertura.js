/* Abertura do app: as quatro cordas da Pauta se esticam no meio da tela, soam uma a uma e viram as cordas da lira,
   que pousa no cabeçalho da tela inicial. Só ao abrir, fora de partida. Um toque pula */
const Abertura = {
  END: { A: 2.86, B: 2.66, C: 2.5 }, final: 'A',
  HUES: ['#FEC93C', '#5CC879', '#4F99F9', '#FA5F3B'], // na ordem em que ficam na mesa de quatro
  X: [34.31, 44.77, 55.23, 65.69], LOW: [75, 76, 76, 75], AT: [-60, -20, 20, 60],
  // Desenha dentro de um <svg>. lyre: [travessa, corpo]; name: o que aparece embaixo da lira
  stage(svg, [bar, body], name) {
    const side = '<path data-n="bowl" pathLength="1" d="M51 79C33 79 17.5 68 17.5 51.5C17.5 41 23 36 23.2 26" stroke-width="17"/><path data-n="arm" pathLength="1" d="M23.2 28V4" stroke-width="8.4"/><path data-n="curl" pathLength="1" d="M29.1 14.5A5.6 5.6 0 0 1 40.3 14.5A5.6 5.6 0 0 1 29.1 14.5" stroke-width="11.2"/>';
    svg.innerHTML = `<defs><mask id="abre" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><g fill="none" stroke="#fff"><rect data-n="foot" x="28" width="44" fill="#fff" stroke="none"/>${side}<g transform="matrix(-1 0 0 1 100 0)">${side}</g></g></mask>
      <clipPath id="abreBarra"><rect data-n="bar" y="20" height="20"/></clipPath></defs>
      <path data-n="bg" fill="#0E0C13" fill-rule="evenodd"/><circle data-n="wave" fill="none" stroke="#FEC93C"/>${this.X.map(() => '<path data-n="cord" fill="none"/>').join('')}${this.X.map(() => '<path data-n="gold" stroke="#FEC93C"/>').join('')}${this.X.map(() => '<circle data-n="dot"/>').join('')}
      <g data-n="lyre" fill="#FEC93C"><path data-n="body" d="${body}"/><path d="${bar}" clip-path="url(#abreBarra)"/></g><g data-n="name">${name}</g>`;
    const all = n => [...svg.querySelectorAll(`[data-n="${n}"]`)];
    return { bg: all('bg')[0], wave: all('wave')[0], cords: all('cord'), gold: all('gold'), dots: all('dot'), lyre: all('lyre')[0], body: all('body')[0], bar: all('bar')[0], foot: all('foot')[0], bowl: all('bowl'), arm: all('arm'), curl: all('curl'), name: all('name')[0] };
  },
  // Um quadro. g: { w, h, u: escala da mesa }
  draw(s, now, { w, h, u, hub }) {
    const F = this.final, back = F === 'A' && now > 2, t = back ? Math.max(1, 1.86 - (now - 2) * 2) : now; // A: a lira se desfaz em cordas pelo mesmo caminho
    const late = (a, b) => Math.max(0, Math.min(1, (now - a) / (b - a)));
    const cl = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), io = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2, out = x => 1 - (1 - x) ** 3, mix = (a, b, x) => a + (b - a) * x;
    const cut = io(cl(1, 1.42)), open = F === 'A' ? io(late(2.36, 2.84)) : 0, ring = F === 'B' ? late(2.14, 2.62) : 0, gone = F === 'B' ? late(2.14, 2.28) : F === 'C' ? late(2, 2.18) : 0, cx = w / 2, cy = h / 2;
    const k = mix(10 / 10.46, 1.5, cut) * u, x0 = cx, y0 = cy - 30 * u * cut, xs = [];
    s.cords.forEach((c, i) => {
      const d = t - .36 - i * .11, x = xs[i] = x0 + (this.X[i] - 50) * k + (i < 2 ? -1 : 1) * open * (cx + 12 * u) * (i % 3 ? 1 : 1.12), long = out(cl(i * .03, .42 + i * .03));
      const a = mix(cy * (1 - long), y0 - 19 * k, cut), b = mix(cy * (1 + long), y0 + (this.LOW[i] - 50) * k, cut);
      const push = d < 0 ? 0 : 4.6 * u * Math.exp(-d * 4.2) * Math.min(1, d * 40) * (1 - cut), bend = q => push * (Math.sin(Math.PI * q) * Math.cos(d * 56) + .3 * Math.sin(2 * Math.PI * q) * Math.cos(d * 112));
      let p = `M${x} ${a}`;
      const ping = F === 'B' && now > 1.92 ? 2.2 * u * Math.exp(-(now - 1.92 - i * .03) * 5) * Math.cos((now - 1.92 - i * .03) * 60) * (now > 1.92 + i * .03) : 0;
      if (push > .05) for (let j = 1; j <= 32; j++) p += `L${(x + bend(j / 32)).toFixed(2)} ${(a + (b - a) * j / 32).toFixed(1)}`; else p += `V${b}`;
      const lit = mix(.42, 1, d < 0 ? 0 : Math.max(.45, Math.exp(-d * 2), back ? 1 : 0)), thick = mix(2 * u, 4.2 * k, cut), mid = y0 + 3 * k, grow = io(cl(1.04, 1.42)), gold = s.gold[i];
      c.setAttribute('d', p); c.setAttribute('stroke', this.HUES[i]); c.setAttribute('stroke-width', thick); c.setAttribute('stroke-opacity', grow === 1 ? 0 : lit);
      const g1 = mix(mid, y0 - 19 * k, grow), g2 = mix(mid, y0 + (this.LOW[i] - 50) * k, grow); gold.setAttribute('d', `M${x} ${g1}Q${x + ping * 2} ${(g1 + g2) / 2} ${x} ${g2}`); gold.setAttribute('fill', 'none'); gold.setAttribute('stroke-width', thick); gold.setAttribute('opacity', grow ? 1 : 0); // o ouro nasce no meio e encontra as pontas
      const dot = s.dots[i], pop = d < 0 ? 0 : d < .1 ? 1.6 * d / .1 : Math.max(1, 1.6 - (d - .1) * 5), y = cy + this.AT[i] * u;
      dot.setAttribute('cx', x + (b > a ? bend((y - a) / (b - a)) : 0)); dot.setAttribute('cy', y); dot.setAttribute('r', 4 * u * pop * (back ? 0 : 1 - out(cl(1, 1.16)))); dot.setAttribute('fill', this.HUES[i]);
    });
    [...s.cords, ...s.gold, s.lyre].forEach(e => { e.style.opacity = 1 - gone; });
    s.lyre.setAttribute('transform', `translate(${x0} ${y0}) scale(${k}) translate(-50 -50)`);
    const foot = out(cl(1.3, 1.42)), dash = (els, a, b) => { const q = cl(a, b); els.forEach(e => { e.setAttribute('stroke-dasharray', `${q} 2`); e.setAttribute('opacity', q ? 1 : 0); }); };
    s.foot.setAttribute('y', 96 - 13 * foot); s.foot.setAttribute('height', 13 * foot);
    dash(s.bowl, 1.38, 1.58); dash(s.arm, 1.56, 1.65); dash(s.curl, 1.64, 1.78);
    if (t >= 1.78) s.body.removeAttribute('mask'); else s.body.setAttribute('mask', 'url(#abre)');
    const wide = 41 * io(cl(1.32, 1.58)); s.bar.setAttribute('x', 50 - wide); s.bar.setAttribute('width', 2 * wide);
    const say = out(cl(1.62, 1.84)); s.name.setAttribute('opacity', say * (1 - (F === 'A' ? late(2, 2.1) : F === 'B' ? late(2.02, 2.14) : gone))); s.name.setAttribute('transform', `translate(${cx} ${cy + (82 + 8 * (1 - say)) * u}) scale(${u})`);
    // O fundo escuro sai de um jeito em cada final
    const all = `M0 0H${w}V${h}H0Z`, ry = mix(y0, hub && Math.abs(hub.x - cx) < 4 * u ? hub.y : y0, out(ring)), R = Math.hypot(cx, h - cy + 80 * u) * (ring ** 1.7), edge = Math.min(1, open * 12), l = mix(cx, xs[1], edge), q = mix(cx, xs[2], edge);
    s.bg.setAttribute('d', open ? `M0 0H${Math.max(0, l)}V${h}H0ZM${Math.min(w, q)} 0H${w}V${h}H${Math.min(w, q)}Z` : ring ? `${all}M${cx - R} ${ry}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z` : all);
    s.wave.setAttribute('cx', cx); s.wave.setAttribute('cy', ry); s.wave.setAttribute('r', R); s.wave.setAttribute('stroke-width', ring && ring < 1 ? 3 * u : 0);
    if (F === 'C') s.bg.setAttribute('opacity', 1 - late(2.12, 2.46));
  },
  play() {
    const mark = $('.page .from svg', layer);
    if (!opening || !mark || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), paths = [...mark.querySelectorAll('path')].slice(-2).map(p => p.getAttribute('d'));
    svg.id = 'abertura'; svg.setAttribute('aria-hidden', 'true'); document.body.append(svg);
    const s = this.stage(svg, paths, '<text text-anchor="middle">Bardo</text>'); let t0 = 0, skip = false;
    const shown = () => $('.page .from svg', layer), end = () => { svg.remove(); };
    const tick = now => {
      t0 = t0 || now; const t = (now - t0) / 1000, el = shown();
      if (t >= this.END[this.final] || skip || !el) return end();
      const c = $('.shape', layer), b = c && c.getBoundingClientRect();
      this.draw(s, t, { w: innerWidth, h: innerHeight, u: unit, hub: b && { x: b.left + b.width / 2, y: b.top + b.height / 2 } });
      requestAnimationFrame(tick);
    };
    svg.addEventListener('pointerdown', () => { skip = true; });
    requestAnimationFrame(tick);
  }
};
