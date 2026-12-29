/* O começo da partida: a mesa fica apagada, com um d20 na frente de cada um, enquanto o pessoal se arruma.
   Cada jogador toca no seu painel e rola quando estiver pronto. O maior começa, e as luzes se acendem a partir dele. */
let fate = null; // { n, rolls, landed, still in, over }
const fateHint = i => fate.rolls[i] !== null ? (fate.landed.has(i) && fate.rolls[i] === 20 ? tr`20 natural!` : '') : !fate.in.includes(i) ? '' : fate.in.length < fate.n ? tr`Empate! Role de novo` : tr`Pronto? Toque para rolar`;

function prelude() {
  if (!state.waiting || opening || $('.fate', table)) return;
  if (!fate || fate.n !== state.count) fate = { n: state.count, rolls: Array(state.count).fill(null), landed: new Set(), in: [...panels.keys()], over: false };
  table.classList.add('prelude');
  panels.forEach((p, i) => {
    $('.inner', p).insertAdjacentHTML('beforeend', '<button class="fate"><canvas></canvas><b></b><small></small></button>');
    const b = $('.fate', p), canvas = $('canvas', b);
    b.onpointerdown = e => e.stopPropagation(); // aqui não se arrasta ataque
    b.onclick = () => rollFate(i);
    canvas.style.animationDelay = -i * .55 + 's';
    if (fate.rolls[i] !== null) fate.landed.add(i);
    document.fonts.load('900 40px Numeros', '0123456789').then(() => restDie(i));
    new ResizeObserver(() => Dados.redraw(canvas)).observe(canvas);
  });
  fateText(); judgeFate();
}
function restDie(i) {
  const canvas = $('.fate canvas', panels[i]);
  if (canvas && fate && (fate.rolls[i] === null || fate.landed.has(i))) Dados.play(canvas, 20, fate.rolls[i] || 20, { still: true, foot: 48, color: color(i), unrolled: fate.rolls[i] === null });
}
function fateText() {
  if (!fate) return;
  panels.forEach((p, i) => {
    const b = $('.fate', p); if (!b) return;
    if ($('b', b).textContent !== tableName(i)) $('b', b).textContent = tableName(i);
    $('small', b).textContent = fateHint(i);
    b.setAttribute('aria-label', fate.rolls[i] === null ? tr`${rawName(i)}: rolar o d20` : tr`${rawName(i)} tirou ${fate.rolls[i]}`);
    b.classList.toggle('idle', fate.rolls[i] === null && fate.in.includes(i));
    p.classList.toggle('beaten', !fate.in.includes(i));
  });
}
function rollFate(i) {
  if (!fate || fate.over || !fate.in.includes(i) || fate.rolls[i] !== null) return;
  const mine = fate; Som.wake();
  mine.rolls[i] = random(20) + 1; fateText();
  Dados.play($('.fate canvas', panels[i]), 20, mine.rolls[i], { foot: 48, color: color(i), side: side(i), base: i, done: () => { if (fate !== mine) return; mine.landed.add(i); fateText(); judgeFate(); } });
}
function rollAll() { fate.in.filter(i => fate.rolls[i] === null).forEach((i, k) => setTimeout(() => rollFate(i), k * 180)); }
function judgeFate() {
  if (!fate || fate.over || !fate.in.every(i => fate.landed.has(i))) return;
  const mine = fate; mine.over = true; // segura novos toques enquanto todos leem os dados
  setTimeout(() => {
    if (fate !== mine) return;
    const top = Math.max(...mine.in.map(i => mine.rolls[i])), best = mine.in.filter(i => mine.rolls[i] === top);
    if (best.length === 1) return crown(best[0]);
    mine.in = best; mine.over = false; mine.tied = true;
    panels.forEach((p, i) => $('.fate', p).classList.toggle('spent', !best.includes(i))); // quem já saiu não deixa um número maior na mesa
    best.forEach(i => { mine.rolls[i] = null; mine.landed.delete(i); restDie(i); });
    Som.turn(); fateText();
  }, 900);
}
// O vencedor acende primeiro
function crown(w) {
  state.starter = w; state.rolled = true; state.roll = fate.rolls[w]; save();
  layer.className = 'clear'; open(''); menuBtn.hidden = true;
  fate.in = [w]; fateText();
  const p = panels[w], b = $('.fate', p);
  p.classList.add('chosen');
  b.innerHTML = `<div class="starts" role="status"><span>${name(w)}</span><b>${tr`COMEÇA`}</b><small><s>${tr`com`} </s><i>${fate.rolls[w]}</i> ${tr`no ${fate.tied ? tr`desempate` : tr`dado`}`}</small></div>`;
  fitBanner(p);
  Som.dark = false; Som.open();
  const next = setTimeout(() => lights(w), 2000), at = Date.now();
  layer.onclick = () => { if (Date.now() - at > 500) { clearTimeout(next); lights(w); } };
}
// E as luzes correm a mesa, com a vida subindo de zero
function lights(w = null) {
  layer.className = 'clear'; if (layer.hidden) open(''); menuBtn.hidden = true; layer.onclick = null;
  const order = clockwise(), from = Math.max(0, order.indexOf(w)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, gap = calm ? 0 : 260, climb = calm ? 0 : 800;
  state.waiting = false; state.startedAt = state.began = Date.now(); save(); fate = null;
  update();
  order.forEach((_, k) => {
    const i = order[(from + k) % order.length], p = panels[i];
    setTimeout(() => {
      if (!p.isConnected) return;
      const b = $('.fate', p); if (b) b.remove();
      p.classList.remove('chosen', 'beaten'); p.classList.add('awake');
      if (cfg.sound) Som.run([k * 2, k * 2 + 2, k * 2 + 4], .09, .5, side(i));
      const life = $('.life', p), t0 = performance.now(), total = state.start;
      const up = n => { const t = climb ? Math.min(1, (n - t0) / climb) : 1; life.textContent = Math.round(total * (1 - Math.pow(1 - t, 3))); if (t < 1 && p.isConnected) requestAnimationFrame(up); };
      up(t0);
    }, k * gap);
  });
  setTimeout(() => {
    table.classList.remove('prelude'); panels.forEach(p => p.classList.remove('awake'));
    if (cfg.sound) Som.chord(0, .55);
    layer.className = ''; menuBtn.hidden = false; close(); update();
  }, (order.length - 1) * gap + climb + 80);
}
function dropFate() { fate = null; state.waiting = false; table.classList.remove('prelude'); }
