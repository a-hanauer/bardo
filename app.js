'use strict';

const COLORS = ['#FFC23D', '#B7A6FF', '#35D6B5', '#FF6B6B', '#6FB6FF', '#FF9ED2'];
const START_LIFE = 40, KEY = 'bardo.v1', MERGE_MS = 2500;
const DROP = '<svg viewBox="0 0 12 16" role="img" aria-label="Veneno"><path d="M6 0S0 7 0 10.5a6 5.5 0 0012 0C12 7 6 0 6 0z"/></svg>';

// Rotação de cada assento e linhas da grade, por número de jogadores
const LAYOUTS = {
  2: { cols: 1, seats: [180, 0] },
  3: { cols: 2, seats: [90, -90, 0] },
  4: { cols: 2, seats: [90, -90, 90, -90] },
  5: { cols: 2, seats: [90, -90, 90, -90, 0] },
  6: { cols: 2, seats: [90, -90, 90, -90, 90, -90] }
};

const $ = (s, el = document) => el.querySelector(s);
const table = $('#table'), layer = $('#layer'), menuBtn = $('#menuBtn'), arrow = $('#arrow');

/* ---------- Estado: tudo é calculado a partir da lista de acontecimentos ---------- */
function fresh(count) { return { count, startedAt: Date.now(), events: [] }; }
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && LAYOUTS[s.count] && Array.isArray(s.events)) return s;
  } catch (e) { /* sem armazenamento: começa do zero */ }
  return fresh(4);
}
let state = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* segue sem salvar */ } }

function totals() {
  const players = Array.from({ length: state.count }, () => ({ life: START_LIFE, cmd: Array(state.count).fill(0), poison: 0, tax: 0 }));
  for (const e of state.events) {
    if (e.undone) continue;
    const p = players[e.p];
    if (e.type === 'life') p.life += e.n;
    else if (e.type === 'cmd') { p.cmd[e.from] += e.n; p.life -= e.n; }
    else p[e.type] += e.n;
  }
  return players;
}
const isOut = p => p.life <= 0 || p.poison >= 10 || p.cmd.some(v => v >= 21);
const name = i => 'Jogador ' + (i + 1);

function add(ev) {
  const last = state.events[state.events.length - 1], now = Date.now();
  // Toques seguidos no mesmo contador viram um acontecimento só
  if (last && !last.undone && ev.type !== 'cmd' && last.type === ev.type && last.p === ev.p && now - last.t < MERGE_MS) {
    last.n += ev.n; last.t = now;
    if (last.n === 0) state.events.pop();
  } else {
    state.events.push({ ...ev, t: now });
  }
  save(); update();
}

/* ---------- Mesa ---------- */
let panels = [];
const deltas = [];

function build() {
  const { cols, seats } = LAYOUTS[state.count];
  const rows = Math.ceil(state.count / cols);
  table.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
  table.style.gridTemplateRows = `repeat(${rows},minmax(0,1fr))`;
  table.innerHTML = '';
  panels = seats.map((rot, i) => {
    const el = document.createElement('section');
    el.className = 'panel';
    el.dataset.i = i; el.dataset.rot = rot;
    el.style.setProperty('--c', COLORS[i]);
    if (cols === 2 && state.count % 2 === 1 && i === state.count - 1) el.style.gridColumn = '1 / -1';
    el.innerHTML = `<div class="inner">
      <button class="half minus" data-step="-1" aria-label="Tirar vida de ${name(i)}">−</button>
      <button class="half plus" data-step="1" aria-label="Somar vida a ${name(i)}">+</button>
      <div class="head"></div><div class="life"></div>
      <button class="strip" aria-label="Contadores de ${name(i)}"></button></div>`;
    table.appendChild(el);
    bindPanel(el, i);
    return el;
  });
  layout(); update();
}

function layout() {
  panels.forEach(el => {
    const rot = +el.dataset.rot, turned = Math.abs(rot) === 90;
    const w = turned ? el.clientHeight : el.clientWidth;
    const h = turned ? el.clientWidth : el.clientHeight;
    const inner = $('.inner', el);
    Object.assign(inner.style, { width: w + 'px', height: h + 'px', transform: `translate(-50%,-50%) rotate(${rot}deg)` });
    // Painéis de largura total olham para o centro: abre espaço para o botão do menu
    inner.style.paddingTop = !turned && state.count !== 1 ? '34px' : '10px';
    const free = h - (turned ? 80 : 104);
    $('.life', el).style.fontSize = Math.max(48, Math.min(free * 1.05, w * 0.27, 132)) + 'px';
    const chips = state.count - 1;
    const chip = Math.max(22, Math.min(34, (w - 24) / (chips + 4)));
    el.style.setProperty('--chip', chip + 'px');
    el.style.setProperty('--gap', (chip > 28 ? 6 : 3) + 'px');
  });
  const rows = Math.ceil(state.count / LAYOUTS[state.count].cols);
  const a = panels[0].getBoundingClientRect();
  menuBtn.style.left = '50%';
  menuBtn.style.top = (rows === 1 ? innerHeight / 2 : a.bottom + 4) + 'px';
}

function update() {
  totals().forEach((p, i) => {
    const el = panels[i];
    el.classList.toggle('out', isOut(p));
    const d = deltas[i];
    $('.head', el).innerHTML = `<span>${name(i)}</span>` +
      (isOut(p) ? '<span class="outTag">ELIMINADO</span>' : '') +
      (d && d.n ? `<span class="delta">${d.n > 0 ? '+' : '−'}${Math.abs(d.n)}</span>` : '');
    $('.life', el).textContent = p.life;
    const cmd = p.cmd.map((v, j) => j === i ? '' :
      `<span class="chip${v ? ' on' : ''}${v >= 15 ? ' warn' : ''}" style="--from:${COLORS[j]}" aria-label="Dano de ${name(j)}: ${v}">${v}</span>`).join('');
    $('.strip', el).innerHTML = cmd +
      `<span class="chip pill${p.poison ? ' on' : ''}${p.poison >= 8 ? ' warn' : ''}">${DROP}${p.poison}</span>` +
      `<span class="chip pill${p.tax ? ' on' : ''}"><small>TAXA</small>${p.tax}</span>`;
  });
}

function showDelta(i, n) {
  const d = deltas[i] || (deltas[i] = { n: 0 });
  d.n += n; clearTimeout(d.timer);
  d.timer = setTimeout(() => { d.n = 0; update(); }, MERGE_MS);
}
function changeLife(i, n) { showDelta(i, n); add({ type: 'life', p: i, n }); }

/* Toque = 1, segurar = 10, arrastar até outro painel = dano de comandante */
function bindPanel(el, i) {
  let g = null;
  const end = () => {
    if (!g) return;
    clearTimeout(g.hold); clearInterval(g.repeat); g = null;
    arrow.style.display = 'none';
    panels.forEach(p => p.classList.remove('source', 'target'));
  };
  el.addEventListener('pointerdown', e => {
    if (g) return;
    const half = e.target.closest('.half'), strip = e.target.closest('.strip');
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, step: half ? +half.dataset.step : 0, strip: !!strip };
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ponteiro já solto */ }
    if (g.step) g.hold = setTimeout(() => {
      g.held = true; changeLife(i, g.step * 10);
      g.repeat = setInterval(() => changeLife(i, g.step * 10), 600);
    }, 450);
  });
  el.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id || g.held) return;
    if (!g.drag && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 28) return;
    g.drag = true; clearTimeout(g.hold);
    el.classList.add('source');
    const over = panelAt(e.clientX, e.clientY);
    panels.forEach(p => p.classList.toggle('target', p === over && p !== el));
    arrow.style.display = 'block';
    const line = $('line', arrow), dot = $('circle', arrow);
    line.setAttribute('x1', g.x); line.setAttribute('y1', g.y);
    line.setAttribute('x2', e.clientX); line.setAttribute('y2', e.clientY);
    dot.setAttribute('cx', e.clientX); dot.setAttribute('cy', e.clientY);
  });
  el.addEventListener('pointerup', e => {
    if (!g || e.pointerId !== g.id) return;
    const { drag, held, step, strip } = g;
    end();
    if (drag) {
      const over = panelAt(e.clientX, e.clientY);
      if (over && over !== el) damageSheet(i, +over.dataset.i);
    } else if (!held) {
      if (step) changeLife(i, step);
      else if (strip) countersSheet(i);
    }
  });
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
  // Teclado (e leitores de tela): o clique sintético não passa pelos eventos de ponteiro
  el.addEventListener('click', e => {
    if (e.detail !== 0) return;
    const half = e.target.closest('.half');
    if (half) changeLife(i, +half.dataset.step);
    else if (e.target.closest('.strip')) countersSheet(i);
  });
}
function panelAt(x, y) {
  return panels.find(p => { const r = p.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
}

/* ---------- Folhas viradas para o jogador ---------- */
let repaint = null;
function open(html) { layer.innerHTML = html; layer.hidden = false; }
function close() { layer.hidden = true; layer.innerHTML = ''; repaint = null; }

function sheet(i) {
  const rot = LAYOUTS[state.count].seats[i], turned = Math.abs(rot) === 90;
  const w = (turned ? innerHeight - 96 : innerWidth - 16);
  const h = (turned ? innerWidth - 16 : Math.min(440, innerHeight - 96));
  open(`<div class="sheet" role="dialog" style="--c:${COLORS[i]};width:${w}px;height:${h}px;transform:translate(-50%,-50%) rotate(${rot}deg)"></div>`);
  return $('.sheet', layer);
}

function damageSheet(from, to) {
  const box = sheet(to);
  let n = 1;
  const paint = () => {
    const life = totals()[to].life;
    box.innerHTML = `<h2>${name(to)}, dano do comandante de ${name(from)}</h2>
      <div class="big"><button class="round" data-n="-1" aria-label="Menos 1">−</button><output>${n}</output>
      <button class="round" data-n="1" aria-label="Mais 1">+</button></div>
      <div class="actions"><button class="pillBtn ghost" data-n="5">+5</button>
      <button class="pillBtn ghost" data-act="cancel">Cancelar</button>
      <button class="pillBtn" data-act="ok">Confirmar: vida ${life} → ${life - n}</button></div>`;
  };
  paint();
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) { n = Math.max(1, n + +b.dataset.n); paint(); return; }
    if (b.dataset.act === 'ok') { showDelta(to, -n); add({ type: 'cmd', p: to, from, n }); }
    close();
  };
}

function countersSheet(i) {
  const box = sheet(i);
  const paint = () => {
    const p = totals()[i];
    const col = (label, value, type, step, from) => `<div class="counter" style="${from === undefined ? '' : '--from:' + COLORS[from]}">
      <span>${label}</span>
      <button data-type="${type}" data-n="${step}" data-from="${from ?? ''}" aria-label="Somar ${label}">+</button>
      <output>${value}</output>
      <button data-type="${type}" data-n="${-step}" data-from="${from ?? ''}" aria-label="Tirar ${label}">−</button></div>`;
    box.innerHTML = `<h2>${name(i)}: dano de comandante, veneno e taxa</h2><div class="counters">` +
      p.cmd.map((v, j) => j === i ? '' : col('Jog. ' + (j + 1), v, 'cmd', 1, j)).join('') +
      col('Veneno', p.poison, 'poison', 1) + col('Taxa', p.tax, 'tax', 2) +
      `</div><button class="pillBtn" data-act="ok">Voltar à mesa</button>`;
  };
  paint();
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act) return close();
    const type = b.dataset.type, n = +b.dataset.n, from = b.dataset.from === '' ? undefined : +b.dataset.from;
    const p = totals()[i];
    const current = type === 'cmd' ? p.cmd[from] : p[type];
    if (current + n < 0) return;
    if (type === 'cmd') {
      showDelta(i, -n);
      // Ajustes seguidos do mesmo atacante se somam
      const last = state.events[state.events.length - 1];
      if (last && !last.undone && last.type === 'cmd' && last.p === i && last.from === from && Date.now() - last.t < MERGE_MS) {
        last.n += n; last.t = Date.now();
        if (!last.n) state.events.pop();
        save(); update();
      } else add({ type, p: i, from, n });
    } else add({ type, p: i, n });
    paint();
  };
}

/* ---------- Menu e linha do tempo ---------- */
function page(html, onClick) {
  open(`<div class="page" role="dialog">${html}</div>`);
  $('.page', layer).onclick = e => { const b = e.target.closest('button'); if (b) onClick(b); };
}

function menu() {
  page(`<h1>Bardo</h1>
    <button class="wide dark" data-act="timeline">Linha do tempo</button>
    <button class="wide dark" data-act="start">Sortear quem começa</button>
    <button class="wide dark" data-act="die">Rolar d20</button>
    <p>Jogadores (mudar inicia uma nova partida)</p>
    <div class="seg">${[2, 3, 4, 5, 6].map(n => `<button data-count="${n}" aria-pressed="${n === state.count}">${n}</button>`).join('')}</div>
    <button class="wide dark" data-act="new">Nova partida</button>
    <div class="spacer"></div>
    <button class="wide" data-act="close">Voltar à mesa</button>`, b => {
    const act = b.dataset.act;
    if (b.dataset.count) {
      const n = +b.dataset.count;
      if (n !== state.count) confirmNew(n);
    } else if (act === 'timeline') timeline();
    else if (act === 'new') confirmNew(state.count);
    else if (act === 'die') die();
    else if (act === 'start') pickStarter();
    else close();
  });
}

function confirmNew(count) {
  const go = () => { state = fresh(count); deltas.length = 0; save(); close(); build(); };
  if (!state.events.length) return go();
  page(`<h1>Começar outra partida?</h1><p>A partida atual e sua linha do tempo serão apagadas.</p>
    <div class="spacer"></div>
    <button class="wide dark" data-act="go">Apagar e começar com ${count} jogadores</button>
    <button class="wide" data-act="back">Continuar esta partida</button>`, b => b.dataset.act === 'go' ? go() : close());
}

const random = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
function die() {
  page(`<h1>d20</h1><div class="spacer"></div><div class="result" aria-live="polite">${random(20) + 1}</div><div class="spacer"></div>
    <button class="wide dark" data-act="again">Rolar de novo</button>
    <button class="wide" data-act="close">Voltar à mesa</button>`, b => b.dataset.act === 'again' ? die() : close());
}
function pickStarter() {
  close();
  const el = panels[random(state.count)];
  panels.forEach(p => p.classList.remove('picked'));
  void el.offsetWidth; // reinicia a animação
  el.classList.add('picked');
  $('.head', el).insertAdjacentHTML('beforeend', '<span class="delta">Começa!</span>');
  setTimeout(() => { el.classList.remove('picked'); update(); }, 3000);
}

function describe(e) {
  const sign = e.n > 0 ? '+' : '−', abs = Math.abs(e.n);
  if (e.type === 'cmd') return {
    badge: e.n > 0 ? '−' + abs : '+' + abs,
    title: e.n > 0 ? `${name(e.from)} atacou ${name(e.p)}` : `Correção de dano em ${name(e.p)}`,
    kind: 'Dano de comandante'
  };
  const title = {
    life: `${name(e.p)} ${e.n > 0 ? 'ganhou' : 'perdeu'} ${abs} de vida`,
    poison: `${name(e.p)}: ${sign}${abs} de veneno`,
    tax: `${name(e.p)}: taxa ${sign}${abs}`
  }[e.type];
  return { badge: sign + abs, title, kind: { life: 'Vida', poison: 'Veneno', tax: 'Taxa de comandante' }[e.type] };
}
const ago = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : `há ${Math.floor(m / 60)} h`; };

function timeline() {
  const items = state.events.map((e, k) => {
    const d = describe(e);
    return `<div class="event${e.undone ? ' undone' : ''}"><span class="badge" style="--c:${COLORS[e.p]}">${d.badge}</span>
      <div><span class="title">${d.title}</span><small>${d.kind}, ${e.undone ? 'desfeito' : ago(e.t)}</small></div>
      <button data-k="${k}">${e.undone ? 'Refazer' : 'Desfazer'}</button></div>`;
  }).reverse().join('');
  const min = Math.floor((Date.now() - state.startedAt) / 60000);
  page(`<div><h1>Linha do tempo</h1><p>Partida com ${min} min</p></div>
    <div class="list">${items || '<p>Nada aconteceu ainda. Cada mudança na mesa aparece aqui.</p>'}</div>
    <button class="wide" data-act="close">Voltar à mesa</button>`, b => {
    if (b.dataset.act) return close();
    const e = state.events[+b.dataset.k];
    e.undone = !e.undone; e.t = e.t - MERGE_MS; // não volta a se fundir com toques novos
    const top = $('.list', layer).scrollTop;
    save(); update(); timeline();
    $('.list', layer).scrollTop = top;
  });
}

/* ---------- Tela sempre acesa ---------- */
let lock = null;
async function keepAwake() {
  if (!('wakeLock' in navigator) || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
  try { lock = await navigator.wakeLock.request('screen'); } catch (e) { /* bateria fraca ou sem permissão */ }
}
document.addEventListener('visibilitychange', keepAwake);
document.addEventListener('pointerup', keepAwake);

menuBtn.addEventListener('click', menu);
addEventListener('resize', () => { close(); layout(); });
document.addEventListener('contextmenu', e => e.preventDefault());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
build();
keepAwake();
