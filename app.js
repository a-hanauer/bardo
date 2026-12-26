'use strict';

const PALETTE = ['#FFC23D', '#B7A6FF', '#35D6B5', '#FF6B6B', '#6FB6FF', '#FF9ED2', '#B8E04A', '#FF9345', '#F1EDF9', '#A9B4C8'];
const COLOR_NAMES = ['Amarelo', 'Lilás', 'Verde-água', 'Coral', 'Azul', 'Rosa', 'Limão', 'Laranja', 'Branco', 'Cinza'];
const KEY = 'bardo.v1', HIST_KEY = 'bardo.history', CFG_KEY = 'bardo.cfg', MERGE_MS = 2500;
const DROP = '<svg viewBox="0 0 12 16" role="img" aria-label="Veneno"><path d="M6 0S0 7 0 10.5a6 5.5 0 0012 0C12 7 6 0 6 0z"/></svg>';

/* Mesas por número de jogadores. Assento: [linha, coluna, altura, largura, rotação].
   menu: assento em cuja borda inferior fica o botão central (null = meio da tela). */
const LAYOUTS = {
  2: [
    { name: 'Frente a frente', rows: '1fr 1fr', menu: 0, seats: [[1, 1, 1, 2, 180], [2, 1, 1, 2, 0]] },
    { name: 'Laterais', rows: '1fr', menu: null, seats: [[1, 1, 1, 1, 90], [1, 2, 1, 1, -90]] }
  ],
  3: [
    { name: 'Ponta embaixo', rows: '1fr 1fr', menu: 0, seats: [[1, 1, 1, 1, 90], [1, 2, 1, 1, -90], [2, 1, 1, 2, 0]] },
    { name: 'Ponta em cima', rows: '1fr 1fr', menu: 0, seats: [[1, 1, 1, 2, 180], [2, 1, 1, 1, 90], [2, 2, 1, 1, -90]] },
    { name: 'Um contra dois', rows: '1fr 1fr', menu: null, seats: [[1, 1, 2, 1, 90], [1, 2, 1, 1, -90], [2, 2, 1, 1, -90]] }
  ],
  4: [
    { name: 'Laterais', rows: '1fr 1fr', menu: 0, seats: [[1, 1, 1, 1, 90], [1, 2, 1, 1, -90], [2, 1, 1, 1, 90], [2, 2, 1, 1, -90]] },
    { name: 'Uma por lado', rows: '1fr 1.35fr 1fr', menu: 0, seats: [[1, 1, 1, 2, 180], [2, 1, 1, 1, 90], [2, 2, 1, 1, -90], [3, 1, 1, 2, 0]] },
    { name: 'Frente a frente', rows: '1fr 1fr', menu: 0, seats: [[1, 1, 1, 1, 180], [1, 2, 1, 1, 180], [2, 1, 1, 1, 0], [2, 2, 1, 1, 0]] }
  ],
  5: [
    { name: 'Ponta embaixo', rows: '1fr 1fr 1fr', menu: 0, seats: [[1, 1, 1, 1, 90], [1, 2, 1, 1, -90], [2, 1, 1, 1, 90], [2, 2, 1, 1, -90], [3, 1, 1, 2, 0]] },
    { name: 'Ponta em cima', rows: '1fr 1fr 1fr', menu: 1, seats: [[1, 1, 1, 2, 180], [2, 1, 1, 1, 90], [2, 2, 1, 1, -90], [3, 1, 1, 1, 90], [3, 2, 1, 1, -90]] },
    { name: 'Dois contra três', rows: 'repeat(6,1fr)', menu: null, seats: [[1, 1, 3, 1, 90], [4, 1, 3, 1, 90], [1, 2, 2, 1, -90], [3, 2, 2, 1, -90], [5, 2, 2, 1, -90]] }
  ],
  6: [
    { name: 'Laterais', rows: '1fr 1fr 1fr', menu: 0, seats: [[1, 1, 1, 1, 90], [1, 2, 1, 1, -90], [2, 1, 1, 1, 90], [2, 2, 1, 1, -90], [3, 1, 1, 1, 90], [3, 2, 1, 1, -90]] },
    { name: 'Com pontas', rows: '1fr 1.2fr 1.2fr 1fr', menu: 1, seats: [[1, 1, 1, 2, 180], [2, 1, 1, 1, 90], [2, 2, 1, 1, -90], [3, 1, 1, 1, 90], [3, 2, 1, 1, -90], [4, 1, 1, 2, 0]] }
  ]
};
/* Contadores por jogador. Os opcionais só aparecem na mesa quando saem do zero. */
const BOLT = '<svg viewBox="0 0 12 16" role="img" aria-label="Energia"><path d="M8 0L0 9h5l-2 7 9-10H7z"/></svg>';
const COUNTERS = {
  poison: { name: 'Veneno', tag: DROP },
  energy: { name: 'Energia', tag: BOLT },
  xp: { name: 'Experiência', tag: '<small>XP</small>' },
  rad: { name: 'Radiação', tag: '<small>RAD</small>' },
  storm: { name: 'Storm', tag: '<small>STORM</small>' },
  mana: { name: 'Mana', tag: '<small>MANA</small>' },
  free: { name: 'Livre', tag: '<small>LIVRE</small>' },
  ring: { name: 'Anel', tag: '<small>ANEL</small>', max: 4 },
  speed: { name: 'Velocidade', tag: '<small>VEL</small>', max: 4 },
  room: { name: 'Sala', tag: '<small>SALA</small>', max: 7 },
  dungeon: { name: 'Masmorras', tag: '<small>MASM</small>' },
  blessing: { name: 'Bênção', tag: '<small>BÊNÇÃO</small>', max: 1 }
};
const MARKS = {
  monarch: { name: 'Monarca', icon: '<svg viewBox="0 0 20 16"><path d="M1 3l4.5 4L10 0l4.5 7L19 3l-2 12H3z"/></svg>' },
  initiative: { name: 'Iniciativa', icon: '<svg viewBox="0 0 20 16"><path d="M2 16V7a8 7 0 0116 0v9h-5V9a3 3 0 00-6 0v7z"/></svg>' }
};
const BRACKETS = ['Exhibition', 'Battlecruiser', 'Clash', 'High-Power', 'Unlimited'];
const seatStyle = ([r, c, h, w]) => `grid-area:${r}/${c}/span ${h}/span ${w}`;

const $ = (s, el = document) => el.querySelector(s);
const table = $('#table'), layer = $('#layer'), menuBtn = $('#menuBtn'), arrow = $('#arrow');

/* ---------- Estado: tudo é calculado a partir da lista de acontecimentos ---------- */
const DEFAULTS = {
  life: 40, hold: 10, zeros: 'dim', askOut: true, draw: true, turnMode: 'off', turnMin: 5, bracket: 0,
  layout: { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
  players: [0, 1, 2, 3, 4, 5].map(i => ({ name: '', color: PALETTE[i], partner: false }))
};
function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
const stored = read(CFG_KEY) || {};
const cfg = { ...DEFAULTS, ...stored, layout: { ...DEFAULTS.layout, ...stored.layout } };
if (!Array.isArray(cfg.players) || cfg.players.length !== 6) cfg.players = DEFAULTS.players;
function saveCfg() { try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) { /* segue sem salvar */ } }

function fresh(count) { return { count, start: cfg.life, starter: null, startedAt: Date.now(), events: [] }; }
function load() {
  const s = read(KEY);
  // Partidas da primeira versão não guardavam a vida inicial (era sempre 40)
  if (s && LAYOUTS[s.count] && Array.isArray(s.events)) return { start: 40, starter: null, ...s };
  return fresh(4);
}
let state = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* segue sem salvar */ } }

/* Percorre os acontecimentos válidos e devolve a situação da mesa */
function situation() {
  const players = Array.from({ length: state.count }, () => {
    const p = { life: state.start, cmd: Array.from({ length: state.count }, () => [0, 0]), tax: [0, 0], out: false };
    for (const k in COUNTERS) p[k] = 0;
    return p;
  });
  const now = { players, marks: { monarch: null, initiative: null }, day: null };
  for (const e of state.events) {
    if (e.undone) continue;
    const p = players[e.p], k = e.k || 0;
    if (e.type === 'life') p.life += e.n;
    else if (e.type === 'cmd') { p.cmd[e.from][k] += e.n; p.life -= e.n; }
    else if (e.type === 'tax') p.tax[k] += e.n;
    else if (e.type === 'group') {
      e.targets.forEach(t => { players[t].life -= e.n; });
      p.life += e.gain;
    } else if (e.type === 'mark') now.marks[e.mark] = e.p;
    else if (e.type === 'day') now.day = e.v;
    else if (e.type === 'out') p.out = e.v;
    else if (e.type === 'reset') p.storm = p.mana = 0;
    else if (e.type === 'turn') players.forEach(q => { q.storm = q.mana = 0; });
    else p[e.type] += e.n;
  }
  return now;
}
const totals = () => situation().players;
const alive = () => totals().map((p, i) => p.out ? -1 : i).filter(i => i >= 0);
const began = () => state.began || (state.events[0] ? state.events[0].t : Date.now());

const esc = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rawName = i => cfg.players[i].name.trim() || 'Jogador ' + (i + 1);
const name = i => esc(rawName(i));
const color = i => cfg.players[i].color;
const currentLayout = () => LAYOUTS[state.count][cfg.layout[state.count]] || LAYOUTS[state.count][0];

// Toques seguidos no mesmo contador viram um acontecimento só,
// mesmo que outro jogador mexa no painel dele ao mesmo tempo
function add(ev, merge = true) {
  const now = Date.now(), list = state.events;
  let k = -1;
  if (merge) for (let j = list.length - 1; j >= 0 && k < 0; j--) {
    const e = list[j];
    if (e.type === ev.type && e.p === ev.p && e.from === ev.from && (e.k || 0) === (ev.k || 0)) {
      if (e.undone || e.sealed || now - e.t >= MERGE_MS) break;
      k = j;
    }
  }
  if (k >= 0) {
    list[k].n += ev.n; list[k].t = now;
    if (!list[k].n) list.splice(k, 1);
  } else list.push({ ...ev, t: now });
  save(); update();
}

/* ---------- Mesa ---------- */
let panels = [];
const deltas = [];

function build() {
  const lay = currentLayout();
  table.style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))';
  table.style.gridTemplateRows = lay.rows;
  table.innerHTML = '';
  panels = lay.seats.map((seat, i) => {
    const el = document.createElement('section');
    el.className = 'panel';
    el.dataset.i = i; el.dataset.rot = seat[4];
    el.style.cssText = seatStyle(seat) + `;--c:${color(i)}`;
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
  const lay = currentLayout(), area = table.getBoundingClientRect();
  const y = lay.menu === null ? area.top + area.height / 2 : panels[lay.menu].getBoundingClientRect().bottom + 4;
  menuBtn.style.left = '50%';
  menuBtn.style.top = y + 'px';
  const cx = area.left + area.width / 2;
  panels.forEach(el => {
    const rot = +el.dataset.rot, turned = Math.abs(rot) === 90;
    const w = turned ? el.clientHeight : el.clientWidth;
    const h = turned ? el.clientWidth : el.clientHeight;
    // O nome fica no meio da borda do topo do jogador: se o botão central cai ali, abre espaço
    const r = el.getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2;
    const hx = rot === 90 ? r.right : rot === -90 ? r.left : mx;
    const hy = rot === 180 ? r.bottom : rot === 0 ? r.top : my;
    const gap = Math.hypot(hx - cx, hy - y), pad = gap < 130 ? 34 : 10;
    $('.head', el).style.maxWidth = (pad === 34 ? w - 20 : Math.min(w - 20, 2 * (gap - 46))) + 'px';
    Object.assign($('.inner', el).style, { width: w + 'px', height: h + 'px', paddingTop: pad + 'px', transform: `translate(-50%,-50%) rotate(${rot}deg)` });
    el.style.setProperty('--life', Math.max(44, Math.min((h - pad - 78) * 1.3, w * 0.4, 180)) + 'px');
    el.classList.toggle('narrow', w < 250);
  });
}

function update() {
  const now = situation(), turn = turnInfo();
  menuBtn.dataset.day = now.day || '';
  now.players.forEach((p, i) => {
    const el = panels[i], d = deltas[i], mine = turn && turn.p === i && !p.out;
    el.classList.toggle('out', p.out);
    el.classList.toggle('active', !!mine);
    const marks = Object.keys(MARKS).filter(m => now.marks[m] === i)
      .map(m => `<button class="mark" data-mark="${m}" aria-label="${MARKS[m].name}: passar">${MARKS[m].icon}</button>`).join('');
    const timed = !['off', 'count'].includes(cfg.turnMode);
    const time = `<span class="clock" data-p="${i}"></span>`;
    $('.head', el).innerHTML = `<span class="who">${name(i)}</span>${marks}` +
      (p.out ? '<span class="tag">ELIMINADO</span>'
        : mine ? `<button class="tag pass${timed ? ' timed' : ''}"><b>PASSAR</b>${timed ? time : ''}</button>`
        : turn && cfg.turnMode === 'total' ? `<span class="tag idle">${time}</span>`
        : !turn && state.starter === i ? '<span class="tag first">COMEÇOU</span>' : '') +
      (d && d.n ? `<span class="tag delta">${d.n > 0 ? '+' : '−'}${Math.abs(d.n)}</span>` : '');
    const life = $('.life', el);
    life.textContent = String(p.life).replace('-', '−');
    life.classList.toggle('long', String(p.life).length > 2);
    $('.strip', el).innerHTML = strip(p, i) || '<span class="more">•••</span>';
    fit(el);
  });
  tick();
  checkSoon();
}

// Zerados: 'dim' = só um sinal discreto, 'show' = com número, 'hide' = somem
function strip(p, i) {
  const chip = (v, cls, warn, label, icon, style = '') => {
    if (!v && cfg.zeros === 'hide') return '';
    const quiet = !v && cfg.zeros === 'dim';
    return `<span class="chip ${cls}${v ? ' on' : ''}${quiet ? ' quiet' : ''}${warn ? ' warn' : ''}" style="${style}" aria-label="${label}: ${v}">${icon}${quiet ? '' : v}</span>`;
  };
  const cmd = p.cmd.map((pair, j) => {
    if (j === i) return '';
    const two = cfg.players[j].partner || pair[1], c = `--from:${color(j)}`;
    if (!two || (!pair[0] && !pair[1] && cfg.zeros === 'dim')) return chip(pair[0], 'cmd', pair[0] >= 15, 'Dano de ' + name(j), '', c);
    return pair.map((v, k) => !v && cfg.zeros !== 'show' ? '' : chip(v, 'cmd two', v >= 15, `Dano de ${name(j)}, comandante ${'AB'[k]}`, `<small>${'AB'[k]}</small>`, c)).join('');
  }).join('');
  const two = cfg.players[i].partner || p.tax[1];
  const tax = !two || (!p.tax[0] && !p.tax[1] && cfg.zeros === 'dim') ? chip(p.tax[0], 'pill', false, 'Taxa', '<small>TAXA</small>')
    : p.tax.map((v, k) => !v && cfg.zeros !== 'show' ? '' : chip(v, 'pill', false, 'Taxa ' + 'AB'[k], `<small>TAXA ${'AB'[k]}</small>`)).join('');
  const extras = Object.keys(COUNTERS).filter(k => k !== 'poison' && p[k]).map(k =>
    `<span class="chip pill on" aria-label="${COUNTERS[k].name}: ${p[k]}">${COUNTERS[k].tag}${COUNTERS[k].max === 1 ? '' : p[k]}</span>`).join('');
  return cmd + chip(p.poison, 'pill', p.poison >= 8, 'Veneno', DROP) + tax + extras;
}
// Encolhe as fichas até a faixa caber no painel; em último caso, esconde as zeradas
function fit(el) {
  const box = $('.strip', el), room = $('.inner', el).clientWidth - 16;
  box.classList.remove('full', 'wrap');
  for (let c = 34; c >= 14; c -= 2) {
    el.style.setProperty('--chip', c + 'px');
    el.style.setProperty('--gap', (c > 28 ? 6 : 3) + 'px');
    if (c === 20) box.classList.toggle('full', box.offsetWidth > room);
    if (box.offsetWidth <= room) return;
    // Painel estreito tem altura de sobra: quebra em linhas em vez de encolher demais
    if (c === 22 && el.classList.contains('narrow')) { box.classList.add('wrap'); return; }
  }
}

/* ---------- Turnos ---------- */
function clockwise() { return [...panels.keys()].sort((a, b) => clock(a) - clock(b)); }
const turnEvents = () => state.events.filter(e => e.type === 'turn' && !e.undone);
function turnInfo() {
  if (cfg.turnMode === 'off' || state.starter === null) return null;
  const last = turnEvents().pop();
  return last ? { p: last.p, round: last.round, t: last.t } : { p: state.starter, round: 1, t: began() };
}
function passTurn() {
  const t = turnInfo(), out = totals().map(p => p.out), order = clockwise(), n = order.length;
  const base = order.indexOf(state.starter), pos = (order.indexOf(t.p) - base + n) % n;
  for (let d = 1; d <= n; d++) {
    const next = order[(base + pos + d) % n];
    if (out[next] && d < n) continue;
    return add({ type: 'turn', p: next, from: t.p, round: t.round + (pos + d >= n ? 1 : 0), n: 0 }, false);
  }
}
function fmt(ms) {
  const sec = Math.floor(Math.abs(ms) / 1000), h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, r = String(sec % 60).padStart(2, '0');
  return (ms < 0 ? '−' : '') + (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + r;
}
function tick() {
  const spots = document.querySelectorAll('.clock'), turn = turnInfo();
  if (!spots.length || !turn) return;
  const now = Date.now(), spent = Array(state.count).fill(0);
  if (cfg.turnMode === 'total') {
    let p = state.starter, t = began();
    for (const e of turnEvents()) { spent[p] += e.t - t; p = e.p; t = e.t; }
    spent[p] += now - t;
  }
  spots.forEach(el => {
    const left = cfg.turnMin * 60000 - (now - turn.t);
    const ms = cfg.turnMode === 'total' ? spent[+el.dataset.p] : cfg.turnMode === 'down' ? left : now - turn.t;
    el.textContent = fmt(Math.abs(ms) < 1000 ? 0 : ms);
    el.parentNode.classList.toggle('late', cfg.turnMode === 'down' && left < 0);
  });
}
setInterval(tick, 1000);

/* ---------- Eliminação: pergunta, porque zerar a vida nem sempre elimina ---------- */
function reasons(p) {
  const r = [];
  if (p.life <= 0) r.push(['life', 'A vida chegou a ' + String(p.life).replace('-', '−')]);
  if (p.poison >= 10) r.push(['poison', `${p.poison} marcadores de veneno`]);
  p.cmd.forEach((pair, j) => pair.forEach((v, k) => {
    if (v >= 21) r.push([`cmd${j}${k}`, `${v} de dano do comandante ${cfg.players[j].partner ? 'AB'[k] + ' ' : ''}de ${name(j)}`]);
  }));
  return r;
}
let outTimer = null;
function checkSoon() { clearTimeout(outTimer); outTimer = setTimeout(checkOut, 1300); }
function checkOut() {
  if (!layer.hidden || !cfg.askOut) return;
  const players = totals();
  state.stay = state.stay || {};
  for (let i = 0; i < players.length; i++) {
    const why = reasons(players[i]), keys = why.map(r => r[0]);
    const kept = (state.stay[i] || []).filter(k => keys.includes(k)); // motivo que deixou de valer volta a avisar
    state.stay[i] = kept;
    const fresh = why.find(r => !kept.includes(r[0]));
    if (players[i].out || !fresh) continue;
    const box = sheet(i);
    box.innerHTML = `<h2>${fresh[1]}</h2><div class="ask">${name(i)} está fora?</div>
      <div class="actions"><button class="pillBtn ghost" data-act="stay">Continua no jogo</button><button class="pillBtn" data-act="out">Eliminar</button></div>`;
    box.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      close();
      if (b.dataset.act === 'out') setOut(i, true);
      else { state.stay[i] = keys; save(); checkSoon(); }
    };
    return;
  }
  const left = alive();
  if (left.length > 1) state.finishAsked = false;
  else if (left.length === 1 && !state.finishAsked) { state.finishAsked = true; finishPage(left[0]); }
  save();
}
function setOut(i, v) {
  if (!v) state.stay = { ...state.stay, [i]: reasons(totals()[i]).map(r => r[0]) };
  add({ type: 'out', p: i, v, n: 0 }, false);
}

function showDelta(i, n) {
  const d = deltas[i] || (deltas[i] = { n: 0 });
  d.n += n; clearTimeout(d.timer);
  d.timer = setTimeout(() => { d.n = 0; update(); }, MERGE_MS);
}
function changeLife(i, n) { showDelta(i, n); add({ type: 'life', p: i, n }); }

/* Toque = 1, segurar = 5 ou 10. Arrastar até outro painel = dano de comandante; até o centro = efeito na mesa */
let gestureAt = 0;
const overMenu = (x, y) => { const r = menuBtn.getBoundingClientRect(); return Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) < 40; };
function bindPanel(el, i) {
  let g = null;
  const end = () => {
    if (!g) return;
    clearTimeout(g.hold); clearInterval(g.repeat); g = null;
    arrow.style.display = 'none';
    menuBtn.classList.remove('aim');
    panels.forEach(p => p.classList.remove('source', 'target'));
  };
  el.addEventListener('pointerdown', e => {
    if (g) return;
    const half = e.target.closest('.half'), strip = e.target.closest('.strip');
    const small = e.target.closest('.pass,.mark');
    g = { small, id: e.pointerId, x: e.clientX, y: e.clientY, step: half && !el.classList.contains('out') ? +half.dataset.step : 0, strip: !!strip, t: Date.now(), left: false };
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ponteiro já solto */ }
    if (g.step && cfg.hold) g.hold = setTimeout(() => {
      g.held = true; changeLife(i, g.step * cfg.hold);
      g.repeat = setInterval(() => changeLife(i, g.step * cfg.hold), 600);
    }, 450);
  });
  el.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id || g.held) return;
    if (!g.drag && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 28) return;
    g.drag = true; clearTimeout(g.hold);
    el.classList.add('source');
    const over = panelAt(e.clientX, e.clientY);
    if (over !== el) g.left = true;
    const all = overMenu(e.clientX, e.clientY);
    menuBtn.classList.toggle('aim', all);
    panels.forEach(p => p.classList.toggle('target', (all || p === over) && p !== el && !p.classList.contains('out')));
    arrow.style.display = 'block';
    const line = $('line', arrow), dot = $('circle', arrow);
    line.setAttribute('x1', g.x); line.setAttribute('y1', g.y);
    line.setAttribute('x2', e.clientX); line.setAttribute('y2', e.clientY);
    dot.setAttribute('cx', e.clientX); dot.setAttribute('cy', e.clientY);
  });
  el.addEventListener('pointerup', e => {
    if (!g || e.pointerId !== g.id) return;
    const { held, step, strip, small } = g;
    gestureAt = Date.now();
    // Toque rápido que escorregou dentro do próprio painel continua sendo toque
    const drag = g.drag && (g.left || Date.now() - g.t > 350);
    end();
    if (drag) {
      const over = panelAt(e.clientX, e.clientY);
      if (overMenu(e.clientX, e.clientY)) playerSheet(i, 'mesa');
      else if (over && over !== el) damageSheet(i, +over.dataset.i);
    } else if (!held) {
      if (small) smallTap(small);
      else if (step) changeLife(i, step);
      else if (strip) playerSheet(i, 'dano');
    }
  });
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
  // Teclado (e leitores de tela): o clique sintético não passa pelos eventos de ponteiro
  el.addEventListener('click', e => {
    if (e.detail !== 0) return;
    const half = e.target.closest('.half'), small = e.target.closest('.pass,.mark');
    if (small) smallTap(small);
    else if (half) { if (!el.classList.contains('out')) changeLife(i, +half.dataset.step); }
    else if (e.target.closest('.strip')) playerSheet(i, 'dano');
  });
}
const smallTap = b => b.classList.contains('pass') ? passTurn() : markSheet(b.dataset.mark);
function panelAt(x, y) {
  return panels.find(p => { const r = p.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
}

/* ---------- Folhas viradas para o jogador ---------- */
// No iPhone o clique que segue um gesto pode cair no botão que acabou de surgir sob o dedo
layer.addEventListener('click', e => { if (Date.now() - gestureAt < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
function open(html) { layer.innerHTML = html; layer.hidden = false; }
function close() { layer.hidden = true; layer.innerHTML = ''; checkSoon(); }

function sheet(i) {
  const rot = +panels[i].dataset.rot, turned = Math.abs(rot) === 90;
  const w = (turned ? innerHeight - 96 : innerWidth - 16);
  const h = (turned ? innerWidth - 16 : Math.min(520, innerHeight - 96));
  open(`<div class="sheet" role="dialog" style="--c:${color(i)};width:${w}px;height:${h}px;transform:translate(-50%,-50%) rotate(${rot}deg)"></div>`);
  return $('.sheet', layer);
}

function damageSheet(from, to) {
  const box = sheet(to), two = cfg.players[from].partner;
  // Sugere o último dano causado por esse comandante
  const past = k => state.events.filter(e => e.type === 'cmd' && e.from === from && !e.undone && e.n > 0 && (k === undefined || (e.k || 0) === k)).pop();
  const suggest = k => { const e = past(k); return e ? e.n : 1; };
  let k = two && past() ? past().k || 0 : 0, n = suggest(k);
  const paint = () => {
    const life = totals()[to].life;
    box.innerHTML = `<h2>${name(to)}, dano do comandante de ${name(from)}</h2>
      ${two ? `<div class="tabs">${[0, 1].map(j => `<button data-k="${j}" aria-pressed="${j === k}">Comandante ${'AB'[j]}</button>`).join('')}</div>` : ''}
      <div class="big"><button class="round" data-n="-1" aria-label="Menos 1">−</button><output>${n}</output>
      <button class="round" data-n="1" aria-label="Mais 1">+</button></div>
      <div class="actions"><button class="pillBtn ghost" data-n="5">+5</button>
      <button class="pillBtn ghost" data-act="cancel">Cancelar</button>
      <button class="pillBtn" data-act="ok">Confirmar: vida ${life} → ${life - n}</button></div>`;
  };
  paint();
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) { k = +b.dataset.k; n = suggest(k); return paint(); }
    if (b.dataset.n) { n = Math.max(1, n + +b.dataset.n); return paint(); }
    if (b.dataset.act === 'ok') { showDelta(to, -n); add({ type: 'cmd', p: to, from, k, n }, false); }
    close();
  };
}

/* Folha do jogador: dano recebido, contadores extras, marcas e efeitos na mesa */
function playerSheet(i, tab) {
  const box = sheet(i);
  let amount = 1;
  const col = (label, value, type, { step = 1, from = '', k = 0, slim, letter = '' } = {}) => {
    const full = label + (letter && ' ' + letter);
    const data = `data-type="${type}" data-from="${from}" data-k="${k}"`;
    return `<div class="counter${slim ? ' slim' : ''}" style="${from === '' ? '' : '--from:' + color(from)}"><span class="label"><span>${label}</span>${letter ? `<b>${letter}</b>` : ''}</span>
      <button ${data} data-n="${step}" aria-label="Somar ${full}">+</button><output>${value}</output>
      <button ${data} data-n="${-step}" aria-label="Tirar ${full}">−</button></div>`;
  };
  const pair = (values, two, label, type, opt) => two || values[1]
    ? values.map((v, k) => col(label, v, type, { ...opt, k, letter: 'AB'[k] })).join('') : col(label, values[0], type, opt);
  const views = {
    dano: p => `<div class="counters">${p.cmd.map((v, j) => j === i ? '' : pair(v, cfg.players[j].partner, name(j), 'cmd', { from: j, slim: true })).join('')}
      ${col('Veneno', p.poison, 'poison', { slim: true })}${pair(p.tax, cfg.players[i].partner, 'Taxa', 'tax', { step: 2, slim: true })}</div>`,
    extras: p => `<div class="counters">${['energy', 'xp', 'rad', 'storm', 'mana', 'free'].map(k => col(COUNTERS[k].name, p[k], k)).join('')}</div>
      ${p.storm || p.mana ? '<button class="pillBtn ghost" data-act="reset">Zerar storm e mana</button>' : ''}`,
    marcas: (p, now) => `<div class="actions">${Object.keys(MARKS).map(m => `<button class="pillBtn ghost" data-mark="${m}" aria-pressed="${now.marks[m] === i}">${MARKS[m].icon}${MARKS[m].name}</button>`).join('')}
      <button class="pillBtn ghost" data-act="blessing" aria-pressed="${!!p.blessing}">Bênção</button></div>
      <div class="counters">${['ring', 'speed', 'room', 'dungeon'].map(k => col(COUNTERS[k].name, p[k], k)).join('')}</div>`,
    mesa: p => {
      const foes = alive().filter(j => j !== i).length, total = amount * foes;
      return `<div class="big small"><button class="round" data-amount="-1" aria-label="Menos 1">−</button><output>${amount}</output><button class="round" data-amount="1" aria-label="Mais 1">+</button></div>
      <div class="effects"><button class="pillBtn" data-group="foes">Cada oponente perde ${amount}</button>
      <button class="pillBtn" data-group="all">Todos perdem ${amount}, eu também</button>
      <button class="pillBtn" data-group="drain">Oponentes perdem ${amount}, ganho ${amount}</button>
      <button class="pillBtn" data-group="total">Oponentes perdem ${amount}, ganho ${total}</button></div>
      <button class="link" data-act="out">${p.out ? 'Voltar ao jogo' : 'Eliminar ' + name(i)}</button>`;
    }
  };
  const titles = { dano: 'Dano', extras: 'Extras', marcas: 'Marcas', mesa: 'Mesa' };
  const paint = () => {
    const now = situation();
    box.classList.add('tabbed');
    box.innerHTML = `<div class="tabs">${Object.keys(titles).map(t => `<button data-tab="${t}" aria-pressed="${t === tab}">${titles[t]}</button>`).join('')}
      <button class="x" data-act="close" aria-label="Voltar à mesa">✕</button></div><div class="body">${views[tab](now.players[i], now)}</div>`;
  };
  paint();
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset, now = situation(), p = now.players[i];
    if (d.act === 'close') return close();
    if (d.tab) tab = d.tab;
    else if (d.amount) amount = Math.max(1, amount + +d.amount);
    else if (d.group) { group(i, d.group, amount); return close(); }
    else if (d.act === 'out') { close(); return setOut(i, !p.out); }
    else if (d.act === 'reset') add({ type: 'reset', p: i, n: 0 }, false);
    else if (d.act === 'blessing') add({ type: 'blessing', p: i, n: p.blessing ? -1 : 1 });
    else if (d.mark) add({ type: 'mark', mark: d.mark, p: now.marks[d.mark] === i ? null : i, n: 0 }, false);
    else {
      const n = +d.n, k = +d.k, from = d.from === '' ? undefined : +d.from;
      const value = (d.type === 'cmd' ? p.cmd[from][k] : d.type === 'tax' ? p.tax[k] : p[d.type]) + n;
      if (value < 0 || (COUNTERS[d.type] && value > (COUNTERS[d.type].max || 999))) return;
      if (d.type === 'cmd') showDelta(i, -n);
      add({ type: d.type, p: i, from, k, n });
    }
    paint();
  };
}

function group(i, mode, n) {
  const foes = alive().filter(j => j !== i);
  const targets = mode === 'all' ? [...foes, i] : foes;
  const gain = mode === 'drain' ? n : mode === 'total' ? n * foes.length : 0;
  targets.forEach(t => showDelta(t, -n));
  if (gain) showDelta(i, gain);
  add({ type: 'group', p: i, n, targets, gain }, false);
}

/* Tocar na coroa ou na iniciativa: escolher quem fica com ela */
function markSheet(mark) {
  const holder = situation().marks[mark], box = sheet(holder);
  box.innerHTML = `<h2>${MARKS[mark].name}: passar para</h2><div class="actions">${alive().filter(j => j !== holder).map(j =>
    `<button class="pillBtn who" data-i="${j}" style="--c:${color(j)}">${name(j)}</button>`).join('')}</div>
    <div class="actions"><button class="pillBtn ghost" data-act="none">Ninguém</button><button class="pillBtn" data-act="close">Cancelar</button></div>`;
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    close();
    if (b.dataset.act !== 'close') add({ type: 'mark', mark, p: b.dataset.i ? +b.dataset.i : null, n: 0 }, false);
  };
}

/* ---------- Menu e linha do tempo ---------- */
function page(html, onClick) {
  open(`<div class="page" role="dialog">${html}</div>`);
  $('.page', layer).onclick = e => { const b = e.target.closest('button'); if (b) onClick(b); };
}

/* Volta à mesa; partida nova ainda sem quem começa: sorteia agora */
let needsDraw = false;
function toTable() {
  close();
  const draw = needsDraw && cfg.draw && !state.events.length;
  needsDraw = false;
  if (draw) drawStarter();
  else if (cfg.turnMode !== 'off' && state.starter === null) starterPage(); // os turnos precisam de um ponto de partida
}

function lastEvent() { return state.events.filter(e => !e.undone).pop(); }
function menu() {
  const last = lastEvent(), day = situation().day, turn = turnInfo();
  page(`<h1>Bardo</h1>
    <button class="row strong" data-act="undo" ${last ? '' : 'disabled'}><span>Desfazer última<small>${last ? describe(last).title : 'Nada para desfazer'}</small></span></button>
    <div class="tiles">
      <button class="row" data-act="timeline"><span>Linha do tempo<small>${turn ? 'Rodada ' + turn.round : 'Tudo o que aconteceu'}</small></span></button>
      <button class="row" data-act="starter"><span>Quem começa<small>${state.starter === null ? 'Não definido' : name(state.starter)}</small></span></button>
      <button class="row" data-act="dice"><span>Dados e moeda<small>d4 a d100</small></span></button>
      <button class="row" data-act="history"><span>Histórico<small>Partidas e vitórias</small></span></button>
      <button class="row" data-act="settings"><span>Ajustes<small>${state.count} jogadores</small></span></button>
      <button class="row" data-act="help"><span>Como usar<small>Gestos da mesa</small></span></button>
    </div>
    <div class="seg" style="--n:3">${[['', 'Sem ciclo'], ['day', 'Dia'], ['night', 'Noite']].map(([v, t]) => `<button data-day="${v}" aria-pressed="${(day || '') === v}">${t}</button>`).join('')}</div>
    <div class="spacer"></div>
    <div class="tiles"><button class="wide dark" data-act="finish">Encerrar partida</button>
    <button class="wide dark" data-act="new">Nova partida</button></div>
    <button class="wide" data-act="close">Voltar à mesa</button>`, b => {
    const act = b.dataset.act;
    if (b.dataset.day !== undefined) {
      const v = b.dataset.day || null;
      if (v !== day) add({ type: 'day', v, n: 0 }, false);
      return menu();
    }
    if (act === 'undo') { last.undone = true; last.sealed = true; save(); update(); return menu(); }
    ({ timeline, starter: starterPage, dice: () => dice(), history: () => historyPage(), settings, help,
      finish: () => finishPage(alive().length === 1 ? alive()[0] : null),
      new: () => newGame(state.count, toTable, menu), close: toTable })[act]();
  });
}

function help() {
  page(`<h1>Como usar</h1><div class="list help">
    <div><b>Vida</b><p>Toque em + ou −. Segure para mudar mais rápido.</p></div>
    <div><b>Dano de comandante</b><p>Arraste do painel de quem atacou até o de quem levou. A vida desce junto.</p></div>
    <div><b>Dano na mesa inteira</b><p>Arraste do seu painel até o botão central. Serve para dano em grupo e dreno.</p></div>
    <div><b>Contadores e marcas</b><p>Toque na faixa na borda do seu painel: veneno, taxa, energia, monarca, Anel e outros.</p></div>
    <div><b>Passar a coroa ou a iniciativa</b><p>Toque no símbolo ao lado do nome.</p></div>
    <div><b>Turnos</b><p>Ligue em Ajustes. O jogador da vez toca em PASSAR ao terminar.</p></div>
    <div><b>Errou?</b><p>Botão central, Desfazer última. Para algo mais antigo, use a linha do tempo.</p></div></div>
    <button class="wide" data-act="back">Voltar</button>`, menu);
}

/* Mudar o número de jogadores ou reiniciar apaga a partida: confirma se já houve jogadas */
function newGame(count, done, back) {
  if (!state.events.length) return startGame(count, done);
  page(`<h1>Começar outra partida?</h1><p>A partida atual e sua linha do tempo serão apagadas.</p>
    <div class="spacer"></div>
    <button class="wide dark" data-act="save">Salvar o resultado antes</button>
    <button class="wide dark" data-act="go">Apagar e começar com ${count} jogadores</button>
    <button class="wide" data-act="back">Continuar esta partida</button>`, b => {
    if (b.dataset.act === 'go') startGame(count, done);
    else if (b.dataset.act === 'save') finishPage(alive().length === 1 ? alive()[0] : null, count);
    else back();
  });
}
function startGame(count, done) {
  state = fresh(count);
  deltas.forEach(d => d && clearTimeout(d.timer)); deltas.length = 0;
  needsDraw = true; save(); build(); done();
}

/* ---------- Fim de partida e histórico ---------- */
function finishPage(winner, count = state.count) {
  let bracket = cfg.bracket;
  const turn = turnInfo(), end = Date.now();
  const paint = () => page(`<div><h1>Fim de partida</h1><p>${duration(end - began())}${turn ? `, ${turn.round} ${turn.round > 1 ? 'rodadas' : 'rodada'}` : ''}. Quem venceu?</p></div>
    <div class="list"><div class="tiles">${panels.map((_, i) => `<button class="row pick" data-i="${i}" style="--c:${color(i)}" aria-pressed="${winner === i}">${name(i)}</button>`).join('')}
    <button class="row" data-i="-1" aria-pressed="${winner === -1}">Empate</button></div>
    <p>Bracket da mesa (opcional)${bracket ? ': ' + BRACKETS[bracket - 1] : ''}</p>
    <div class="seg" style="--n:5">${[1, 2, 3, 4, 5].map(n => `<button data-b="${n}" aria-pressed="${bracket === n}">${n}</button>`).join('')}</div></div>
    <button class="wide" data-act="save" ${winner === null ? 'disabled' : ''}>Salvar e começar outra</button>
    <button class="wide dark" data-act="back">Voltar ao jogo</button>`, b => {
    if (b.dataset.i) { winner = +b.dataset.i; return paint(); }
    if (b.dataset.b) { bracket = bracket === +b.dataset.b ? 0 : +b.dataset.b; return paint(); }
    if (b.dataset.act === 'back') return toTable();
    const list = read(HIST_KEY) || [];
    list.push({ t: began(), ms: end - began(), names: panels.map((_, i) => rawName(i)), colors: panels.map((_, i) => color(i)),
      lives: totals().map(p => p.life), winner, starter: state.starter, rounds: turn ? turn.round : null, bracket });
    try { localStorage.setItem(HIST_KEY, JSON.stringify(list)); } catch (e) { /* segue sem salvar */ }
    cfg.bracket = bracket; saveCfg();
    startGame(count, toTable);
  });
  paint();
}
const duration = ms => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? m + ' min' : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };

function historyPage(asking = null) {
  const scroll = $('.list', layer) ? $('.list', layer).scrollTop : 0;
  const list = read(HIST_KEY) || [], by = {};
  list.forEach(g => g.names.forEach((n, i) => { const r = by[n] = by[n] || { w: 0, g: 0, c: g.colors[i] }; r.g++; r.c = g.colors[i]; if (g.winner === i) r.w++; }));
  const rank = Object.entries(by).sort((a, b) => b[1].w - a[1].w || a[1].g - b[1].g);
  const known = list.filter(g => g.starter !== null && g.winner >= 0);
  const avg = list.length ? list.reduce((a, g) => a + g.ms, 0) / list.length : 0;
  const body = !list.length ? '<p>Nenhuma partida salva. Use Encerrar partida no menu para guardar o resultado.</p>' :
    `<div class="stats"><div><b>${list.length}</b>${list.length > 1 ? 'partidas' : 'partida'}</div><div><b>${duration(avg)}</b>em média</div>
      <div><b>${known.length ? Math.round(100 * known.filter(g => g.winner === g.starter).length / known.length) + '%' : '–'}</b>quem começou venceu</div></div>
    <h2>Vitórias</h2>${rank.map(([n, r]) => `<div class="rank" style="--c:${r.c}"><span>${esc(n)}</span><i><u style="width:${100 * r.w / r.g}%"></u></i><b>${r.w}/${r.g}</b></div>`).join('')}
    <h2>Partidas</h2>${list.map((g, k) => `<div class="event"><span class="badge" style="--c:${g.winner < 0 ? '#A9B4C8' : g.colors[g.winner]}">${g.winner < 0 ? '=' : MARKS.monarch.icon}</span>
      <div><span class="title">${g.winner < 0 ? 'Empate' : esc(g.names[g.winner]) + ' venceu'}</span><small>${new Date(g.t).toLocaleDateString('pt-BR')}, ${duration(g.ms)}${g.rounds ? `, ${g.rounds} rod.` : ''}${g.bracket ? ', ' + BRACKETS[g.bracket - 1] : ''}</small></div>
      <button data-k="${k}">${asking === k ? 'Confirmar' : 'Apagar'}</button></div>`).reverse().join('')}`;
  page(`<h1>Histórico</h1><div class="list settings">${body}</div><button class="wide" data-act="back">Voltar</button>`, b => {
    if (b.dataset.act) return menu();
    const k = +b.dataset.k;
    if (asking !== k) return historyPage(k);
    list.splice(k, 1);
    try { localStorage.setItem(HIST_KEY, JSON.stringify(list)); } catch (e) { /* segue sem salvar */ }
    historyPage();
  });
  $('.list', layer).scrollTop = scroll;
}

/* ---------- Ajustes ---------- */
let editing = null; // jogador com a paleta aberta
function settings() {
  const scroll = $('.settings', layer) ? $('.settings', layer).scrollTop : 0;
  const seg = (key, opts) => `<div class="seg" style="--n:${opts.length}">${opts.map(([v, t]) =>
    `<button data-set="${key}" data-v="${v}" aria-pressed="${String(cfg[key]) === String(v)}">${t}</button>`).join('')}</div>`;
  const toggle = (key, title, sub) => `<button class="row" role="switch" aria-checked="${cfg[key]}" data-toggle="${key}"><span>${title}<small>${sub}</small></span><i class="switch"></i></button>`;
  const pending = state.events.length && state.start !== cfg.life;
  page(`<h1>Ajustes</h1><div class="list settings">
    <h2>Jogadores</h2>
    <div class="seg" style="--n:5">${[2, 3, 4, 5, 6].map(n => `<button data-count="${n}" aria-pressed="${n === state.count}">${n}</button>`).join('')}</div>
    <h2>Mesa</h2>
    <div class="tables">${LAYOUTS[state.count].map((l, k) => `<button data-layout="${k}" aria-pressed="${l === currentLayout()}">
      <span class="mini" style="grid-template-rows:${l.rows}">${l.seats.map((s, i) => `<span style="${seatStyle(s)};--c:${color(i)}"><b style="transform:rotate(${s[4]}deg)">${state.start}</b></span>`).join('')}</span>${l.name}</button>`).join('')}</div>
    <h2>Nomes e cores</h2>
    ${Array.from({ length: state.count }, (_, i) => `<div class="person"><button class="swatch" data-edit="${i}" style="--c:${color(i)}" aria-label="Cor de ${name(i)}" aria-expanded="${editing === i}"></button>
      <input data-name="${i}" maxlength="12" value="${esc(cfg.players[i].name)}" placeholder="Jogador ${i + 1}" aria-label="Nome do jogador ${i + 1}" autocomplete="off" autocorrect="off" enterkeyhint="done">
      <button class="partner" data-partner="${i}" aria-pressed="${!!cfg.players[i].partner}">Parceiro</button></div>
      ${editing === i ? `<div class="palette">${PALETTE.map((c, k) => `<button data-color="${k}" style="--c:${c}" aria-label="${COLOR_NAMES[k]}" aria-pressed="${c === color(i)}"></button>`).join('')}</div>` : ''}`).join('')}
    <h2>Vida inicial</h2>
    ${seg('life', [[20, 20], [25, 25], [30, 30], [40, 40]])}
    ${pending ? `<p>Esta partida segue com ${state.start}. A mudança vale na próxima.</p>` : ''}
    <h2>Segurar + ou − muda</h2>
    ${seg('hold', [[0, 'Nada'], [5, '5'], [10, '10']])}
    <h2>Contadores zerados</h2>
    ${seg('zeros', [['dim', 'Discretos'], ['show', 'Número'], ['hide', 'Ocultos']])}
    <h2>Turnos</h2>
    <div class="seg small" style="--n:3">${[['off', 'Desligado'], ['count', 'Só passar'], ['up', 'Cronômetro'], ['down', 'Regressivo'], ['total', 'Tempo total']].map(([v, t]) => `<button data-set="turnMode" data-v="${v}" aria-pressed="${cfg.turnMode === v}">${t}</button>`).join('')}</div>
    ${cfg.turnMode === 'down' ? `<p>Minutos por turno</p>${seg('turnMin', [[2, 2], [3, 3], [5, 5], [8, 8], [10, 10]])}` : ''}
    ${cfg.turnMode === 'total' ? '<p>Soma o tempo de cada jogador ao longo da partida.</p>' : ''}
    <h2>Partida</h2>
    ${toggle('draw', 'Sortear quem começa', 'A cada nova partida')}
    ${toggle('askOut', 'Perguntar ao eliminar', '0 de vida, 21 de um comandante ou 10 de veneno')}
    </div><button class="wide" data-act="close">Voltar à mesa</button>`, b => {
    const d = b.dataset;
    if (d.act) { editing = null; return toTable(); }
    if (d.count) {
      if (+d.count === state.count) return;
      editing = null;
      return newGame(+d.count, settings, settings);
    }
    if (d.layout) { cfg.layout[state.count] = +d.layout; build(); }
    else if (d.partner) { cfg.players[+d.partner].partner = !cfg.players[+d.partner].partner; update(); }
    else if (d.edit) editing = editing === +d.edit ? null : +d.edit;
    else if (d.color) {
      // Cor já usada: os dois jogadores trocam
      const c = PALETTE[+d.color], other = cfg.players.find(p => p.color === c);
      if (other) other.color = color(editing);
      cfg.players[editing].color = c; editing = null; build();
    } else if (d.toggle) { cfg[d.toggle] = !cfg[d.toggle]; update(); }
    else if (d.set) {
      cfg[d.set] = ['zeros', 'turnMode'].includes(d.set) ? d.v : +d.v;
      if (d.set === 'life' && !state.events.length) { state.start = cfg.life; save(); }
      update();
    }
    saveCfg(); settings();
  });
  $('.settings', layer).scrollTop = scroll;
  $('.settings', layer).oninput = e => {
    if (!e.target.dataset.name) return;
    cfg.players[+e.target.dataset.name].name = e.target.value;
    saveCfg(); update();
  };
  $('.settings', layer).onkeydown = e => { if (e.key === 'Enter' && e.target.dataset.name) e.target.blur(); };
}

/* ---------- Quem começa ---------- */
const random = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
function starterPage() {
  page(`<h1>Quem começa</h1>
    <button class="wide" data-act="draw">Sortear</button>
    <p>Ou escolha:</p>
    <div class="list">${panels.map((_, i) => `<button class="row pick" data-i="${i}" style="--c:${color(i)}">${name(i)}</button>`).join('')}</div>
    <button class="wide dark" data-act="back">Voltar</button>`, b => {
    needsDraw = false;
    if (b.dataset.act === 'back') return menu();
    close();
    if (b.dataset.i) announce(+b.dataset.i); else drawStarter();
  });
}

let drawTimer = null;
function drawStarter() {
  const winner = random(state.count);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return announce(winner);
  // A luz corre pelos painéis, desacelera e para no sorteado
  const order = clockwise();
  const steps = state.count * Math.ceil(14 / state.count) + order.indexOf(winner);
  layer.className = 'clear'; open('');
  table.classList.add('drawing'); menuBtn.hidden = true;
  let k = 0;
  const tick = () => {
    panels.forEach((p, i) => p.classList.toggle('lit', i === order[k % order.length]));
    if (k === steps) { drawTimer = setTimeout(() => announce(winner), 350); return; }
    k++;
    drawTimer = setTimeout(tick, 60 + 300 * Math.pow(k / steps, 3));
  };
  tick();
  const startedAt = Date.now();
  layer.onclick = () => {
    if (Date.now() - startedAt < 400) return; // o toque que abriu o sorteio ainda está subindo até aqui
    clearTimeout(drawTimer); announce(winner);
  };
}
// Ângulo do painel em volta do centro da mesa, em sentido horário
function clock(i) {
  const r = panels[i].getBoundingClientRect();
  return Math.atan2(r.top + r.height / 2 - innerHeight / 2, r.left + r.width / 2 - innerWidth / 2);
}

/* O resultado fica na tela até alguém tocar; depois, a etiqueta COMEÇOU permanece no painel */
function announce(i) {
  state.starter = i;
  if (!state.events.length) state.began = Date.now();
  save(); update();
  layer.className = 'clear'; open('');
  table.classList.add('drawing'); menuBtn.hidden = true;
  panels.forEach((p, j) => p.classList.toggle('lit', i === j));
  const el = panels[i];
  el.classList.add('winner');
  $('.inner', el).insertAdjacentHTML('beforeend', `<div class="starts" role="status"><span>${name(i)}</span><b>COMEÇA</b><small>Toque para jogar</small></div>`);
  const shownAt = Date.now();
  layer.onclick = () => {
    if (Date.now() - shownAt < 400) return; // evita fechar com o toque que pulou o sorteio
    $('.starts', el).remove();
    panels.forEach(p => p.classList.remove('lit', 'winner'));
    table.classList.remove('drawing'); menuBtn.hidden = false;
    layer.onclick = null; layer.className = ''; close();
  };
}

function dice(sides = 20) {
  const coin = sides === 2, value = random(sides) + 1;
  page(`<h1>${coin ? 'Moeda' : 'd' + sides}</h1><div class="spacer"></div>
    <div class="result${coin ? ' coin' : ''}" aria-live="polite">${coin ? ['Cara', 'Coroa'][value - 1] : value}</div><div class="spacer"></div>
    <p>Toque para rolar de novo</p>
    <div class="seg" style="--n:4">${[4, 6, 8, 10, 12, 20, 100, 2].map(n => `<button data-sides="${n}" aria-pressed="${n === sides}">${n === 2 ? 'Moeda' : 'd' + n}</button>`).join('')}</div>
    <button class="wide" data-act="close">Voltar à mesa</button>`, b => b.dataset.sides ? dice(+b.dataset.sides) : toTable());
}

function describe(e) {
  const sign = e.n > 0 ? '+' : '−', abs = Math.abs(e.n), who = e.p === null || e.p === undefined ? '' : name(e.p);
  const ab = e.type === 'cmd' && cfg.players[e.from].partner || e.type === 'tax' && cfg.players[e.p].partner ? ' ' + 'AB'[e.k || 0] : '';
  switch (e.type) {
    case 'life': return { badge: sign + abs, title: `${who} ${e.n > 0 ? 'ganhou' : 'perdeu'} ${abs} de vida`, kind: 'Vida' };
    case 'cmd': return { badge: (e.n > 0 ? '−' : '+') + abs, title: e.n > 0 ? `${name(e.from)} atacou ${who}` : `Correção de dano em ${who}`, kind: 'Dano de comandante' + ab };
    case 'tax': return { badge: sign + abs, title: `${who}: taxa ${sign}${abs}`, kind: 'Taxa de comandante' + ab };
    case 'group': return { badge: '−' + abs, title: e.targets.includes(e.p) ? `Todos perderam ${abs}` : `Oponentes de ${who} perderam ${abs}`, kind: e.gain ? `Dreno, ${who} ganhou ${e.gain}` : 'Dano na mesa' };
    case 'mark': return { badge: MARKS[e.mark].icon, title: e.p === null ? `Ninguém com ${e.mark === 'monarch' ? 'a coroa' : 'a iniciativa'}` : `${who} ${e.mark === 'monarch' ? 'virou monarca' : 'tomou a iniciativa'}`, kind: MARKS[e.mark].name };
    case 'day': return { badge: e.v === 'night' ? '☾' : e.v === 'day' ? '☀' : '–', title: { day: 'Virou dia', night: 'Virou noite' }[e.v] || 'Ciclo de dia e noite encerrado', kind: 'Dia e noite' };
    case 'out': return { badge: e.v ? '✕' : '↩', title: `${who} ${e.v ? 'foi eliminado' : 'voltou ao jogo'}`, kind: 'Eliminação' };
    case 'turn': return { badge: e.round, title: `Vez de ${who}`, kind: 'Rodada ' + e.round };
    case 'reset': return { badge: '0', title: `${who} zerou storm e mana`, kind: 'Extras' };
    case 'blessing': return { badge: sign, title: `${who} ${e.n > 0 ? 'recebeu' : 'perdeu'} a bênção da cidade`, kind: 'Bênção da cidade' };
    default: return { badge: sign + abs, title: `${who}: ${COUNTERS[e.type].name.toLowerCase()} ${sign}${abs}`, kind: COUNTERS[e.type].name };
  }
}
const ago = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : `há ${Math.floor(m / 60)} h`; };

function timeline() {
  const items = state.events.map((e, k) => {
    const d = describe(e);
    if (e.type === 'turn') return e.undone ? '' : `<div class="turnLine">Rodada ${e.round}, vez de ${name(e.p)}</div>`;
    return `<div class="event${e.undone ? ' undone' : ''}"><span class="badge" style="--c:${e.p === null || e.p === undefined ? '#F1EDF9' : color(e.p)}">${d.badge}</span>
      <div><span class="title">${d.title}</span><small>${d.kind}, ${e.undone ? 'desfeito' : ago(e.t)}</small></div>
      <button data-k="${k}">${e.undone ? 'Refazer' : 'Desfazer'}</button></div>`;
  }).reverse().join('');
  const min = Math.floor((Date.now() - began()) / 60000);
  page(`<div><h1>Linha do tempo</h1><p>Partida com ${min} min</p></div>
    <div class="list">${items || '<p>Nada aconteceu ainda. Cada mudança na mesa aparece aqui.</p>'}</div>
    <button class="wide" data-act="close">Voltar à mesa</button>`, b => {
    if (b.dataset.act) return toTable();
    const e = state.events[+b.dataset.k];
    e.undone = !e.undone; e.sealed = true; // não volta a se fundir com toques novos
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
// O teclado do iPhone também dispara resize: só as folhas (medidas em px) precisam fechar
addEventListener('resize', () => { if ($('.sheet', layer)) close(); layout(); });
document.addEventListener('contextmenu', e => e.preventDefault());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
build();
keepAwake();
