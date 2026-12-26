'use strict';

const PALETTE = ['#FFC23D', '#B7A6FF', '#35D6B5', '#FF6B6B', '#6FB6FF', '#FF9ED2', '#B8E04A', '#FF9345', '#F1EDF9', '#A9B4C8'];
const COLOR_NAMES = ['Amarelo', 'Lilás', 'Verde-água', 'Coral', 'Azul', 'Rosa', 'Limão', 'Laranja', 'Branco', 'Cinza'];
const KEY = 'bardo.v1', CFG_KEY = 'bardo.cfg', MERGE_MS = 2500;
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
const seatStyle = ([r, c, h, w]) => `grid-area:${r}/${c}/span ${h}/span ${w}`;

const $ = (s, el = document) => el.querySelector(s);
const table = $('#table'), layer = $('#layer'), menuBtn = $('#menuBtn'), arrow = $('#arrow');

/* ---------- Estado: tudo é calculado a partir da lista de acontecimentos ---------- */
const DEFAULTS = {
  life: 40, hold: 10, zeros: 'dim', autoOut: true, draw: true,
  layout: { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
  players: [0, 1, 2, 3, 4, 5].map(i => ({ name: '', color: PALETTE[i] }))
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

function totals() {
  const players = Array.from({ length: state.count }, () => ({ life: state.start, cmd: Array(state.count).fill(0), poison: 0, tax: 0 }));
  for (const e of state.events) {
    if (e.undone) continue;
    const p = players[e.p];
    if (e.type === 'life') p.life += e.n;
    else if (e.type === 'cmd') { p.cmd[e.from] += e.n; p.life -= e.n; }
    else p[e.type] += e.n;
  }
  return players;
}
const isOut = p => cfg.autoOut && (p.life <= 0 || p.poison >= 10 || p.cmd.some(v => v >= 21));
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
    if (e.type === ev.type && e.p === ev.p && e.from === ev.from) {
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
    const pad = Math.hypot(hx - cx, hy - y) < 130 ? 34 : 10;
    Object.assign($('.inner', el).style, { width: w + 'px', height: h + 'px', paddingTop: pad + 'px', transform: `translate(-50%,-50%) rotate(${rot}deg)` });
    el.style.setProperty('--life', Math.max(44, Math.min((h - pad - 78) * 1.3, w * 0.4, 180)) + 'px');
    const chip = Math.max(20, Math.min(34, (w - 24) / (state.count + 3.4)));
    el.style.setProperty('--chip', chip + 'px');
    el.style.setProperty('--gap', (chip > 28 ? 6 : 3) + 'px');
  });
}

function update() {
  totals().forEach((p, i) => {
    const el = panels[i], out = isOut(p), d = deltas[i];
    el.classList.toggle('out', out);
    $('.head', el).innerHTML = `<span class="who">${name(i)}</span>` +
      (out ? '<span class="tag">ELIMINADO</span>' : state.starter === i ? '<span class="tag first">COMEÇOU</span>' : '') +
      (d && d.n ? `<span class="tag delta">${d.n > 0 ? '+' : '−'}${Math.abs(d.n)}</span>` : '');
    const life = $('.life', el);
    life.textContent = String(p.life).replace('-', '−');
    life.classList.toggle('long', String(p.life).length > 2);
    // Zerados: 'dim' = só um sinal discreto, 'show' = com número, 'hide' = somem
    const chip = (v, cls, warn, label, icon, style = '') => {
      if (!v && cfg.zeros === 'hide') return '';
      const quiet = !v && cfg.zeros === 'dim';
      return `<span class="chip ${cls}${v ? ' on' : ''}${quiet ? ' quiet' : ''}${warn ? ' warn' : ''}" style="${style}" aria-label="${label}: ${v}">${icon}${quiet ? '' : v}</span>`;
    };
    const html = p.cmd.map((v, j) => j === i ? '' : chip(v, 'cmd', v >= 15, 'Dano de ' + name(j), '', `--from:${color(j)}`)).join('') +
      chip(p.poison, 'pill', p.poison >= 8, 'Veneno', DROP) + chip(p.tax, 'pill', false, 'Taxa', '<small>TAXA</small>');
    $('.strip', el).innerHTML = html || '<span class="more">•••</span>';
  });
}

function showDelta(i, n) {
  const d = deltas[i] || (deltas[i] = { n: 0 });
  d.n += n; clearTimeout(d.timer);
  d.timer = setTimeout(() => { d.n = 0; update(); }, MERGE_MS);
}
function changeLife(i, n) { showDelta(i, n); add({ type: 'life', p: i, n }); }

/* Toque = 1, segurar = 5 ou 10, arrastar até outro painel = dano de comandante */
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
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, step: half ? +half.dataset.step : 0, strip: !!strip, t: Date.now(), left: false };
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
    panels.forEach(p => p.classList.toggle('target', p === over && p !== el));
    arrow.style.display = 'block';
    const line = $('line', arrow), dot = $('circle', arrow);
    line.setAttribute('x1', g.x); line.setAttribute('y1', g.y);
    line.setAttribute('x2', e.clientX); line.setAttribute('y2', e.clientY);
    dot.setAttribute('cx', e.clientX); dot.setAttribute('cy', e.clientY);
  });
  el.addEventListener('pointerup', e => {
    if (!g || e.pointerId !== g.id) return;
    const { held, step, strip } = g;
    // Toque rápido que escorregou dentro do próprio painel continua sendo toque
    const drag = g.drag && (g.left || Date.now() - g.t > 350);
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
function open(html) { layer.innerHTML = html; layer.hidden = false; }
function close() { layer.hidden = true; layer.innerHTML = ''; }

function sheet(i) {
  const rot = +panels[i].dataset.rot, turned = Math.abs(rot) === 90;
  const w = (turned ? innerHeight - 96 : innerWidth - 16);
  const h = (turned ? innerWidth - 16 : Math.min(440, innerHeight - 96));
  open(`<div class="sheet" role="dialog" style="--c:${color(i)};width:${w}px;height:${h}px;transform:translate(-50%,-50%) rotate(${rot}deg)"></div>`);
  return $('.sheet', layer);
}

function damageSheet(from, to) {
  const box = sheet(to);
  // Sugere o último dano causado por esse comandante
  const prev = state.events.filter(e => e.type === 'cmd' && e.from === from && !e.undone && e.n > 0).pop();
  let n = prev ? prev.n : 1;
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
    if (b.dataset.act === 'ok') { showDelta(to, -n); add({ type: 'cmd', p: to, from, n }, false); }
    close();
  };
}

function countersSheet(i) {
  const box = sheet(i);
  const paint = () => {
    const p = totals()[i];
    const col = (label, value, type, step, from) => `<div class="counter" style="${from === undefined ? '' : '--from:' + color(from)}">
      <span>${label}</span>
      <button data-type="${type}" data-n="${step}" data-from="${from ?? ''}" aria-label="Somar ${label}">+</button>
      <output>${value}</output>
      <button data-type="${type}" data-n="${-step}" data-from="${from ?? ''}" aria-label="Tirar ${label}">−</button></div>`;
    box.innerHTML = `<h2>${name(i)}: dano de comandante, veneno e taxa</h2><div class="counters">` +
      p.cmd.map((v, j) => j === i ? '' : col(name(j), v, 'cmd', 1, j)).join('') +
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
    if (type === 'cmd') showDelta(i, -n);
    add({ type, p: i, from, n });
    paint();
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
  if (needsDraw && cfg.draw && !state.events.length) drawStarter();
  needsDraw = false;
}

function lastEvent() { return state.events.filter(e => !e.undone).pop(); }
function menu() {
  const last = lastEvent();
  page(`<h1>Bardo</h1>
    <button class="row strong" data-act="undo" ${last ? '' : 'disabled'}><span>Desfazer última<small>${last ? describe(last).title : 'Nada para desfazer'}</small></span></button>
    <button class="row" data-act="timeline">Linha do tempo</button>
    <button class="row" data-act="starter"><span>Quem começa<small>${state.starter === null ? 'Ainda não definido' : name(state.starter)}</small></span></button>
    <button class="row" data-act="die">Rolar d20</button>
    <button class="row" data-act="settings"><span>Ajustes<small>${state.count} jogadores, ${currentLayout().name.toLowerCase()}</small></span></button>
    <button class="row" data-act="help">Como usar</button>
    <div class="spacer"></div>
    <button class="wide dark" data-act="new">Nova partida</button>
    <button class="wide" data-act="close">Voltar à mesa</button>`, b => {
    const act = b.dataset.act;
    if (act === 'undo') { last.undone = true; last.sealed = true; save(); update(); menu(); }
    else if (act === 'timeline') timeline();
    else if (act === 'starter') starterPage();
    else if (act === 'die') die();
    else if (act === 'settings') settings();
    else if (act === 'help') help();
    else if (act === 'new') newGame(state.count, toTable, menu);
    else toTable();
  });
}

function help() {
  page(`<h1>Como usar</h1><div class="list help">
    <div><b>Vida</b><p>Toque em + ou −. Segure para mudar mais rápido.</p></div>
    <div><b>Dano de comandante</b><p>Arraste do painel de quem atacou até o de quem levou. A vida desce junto.</p></div>
    <div><b>Veneno, taxa e correções</b><p>Toque na faixa na borda do seu painel.</p></div>
    <div><b>Errou?</b><p>Botão central, Desfazer última. Para algo mais antigo, use a linha do tempo.</p></div></div>
    <button class="wide" data-act="back">Voltar</button>`, menu);
}

/* Mudar o número de jogadores ou reiniciar apaga a partida: confirma se já houve jogadas */
function newGame(count, done, back) {
  const go = () => {
    state = fresh(count);
    deltas.forEach(d => d && clearTimeout(d.timer)); deltas.length = 0;
    needsDraw = true; save(); build(); done();
  };
  if (!state.events.length) return go();
  page(`<h1>Começar outra partida?</h1><p>A partida atual e sua linha do tempo serão apagadas.</p>
    <div class="spacer"></div>
    <button class="wide dark" data-act="go">Apagar e começar com ${count} jogadores</button>
    <button class="wide" data-act="back">Continuar esta partida</button>`, b => b.dataset.act === 'go' ? go() : back());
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
      <input data-name="${i}" maxlength="12" value="${esc(cfg.players[i].name)}" placeholder="Jogador ${i + 1}" aria-label="Nome do jogador ${i + 1}" autocomplete="off" autocorrect="off" enterkeyhint="done"></div>
      ${editing === i ? `<div class="palette">${PALETTE.map((c, k) => `<button data-color="${k}" style="--c:${c}" aria-label="${COLOR_NAMES[k]}" aria-pressed="${c === color(i)}"></button>`).join('')}</div>` : ''}`).join('')}
    <h2>Vida inicial</h2>
    ${seg('life', [[20, 20], [25, 25], [30, 30], [40, 40]])}
    ${pending ? `<p>Esta partida segue com ${state.start}. A mudança vale na próxima.</p>` : ''}
    <h2>Segurar + ou − muda</h2>
    ${seg('hold', [[0, 'Nada'], [5, '5'], [10, '10']])}
    <h2>Contadores zerados</h2>
    ${seg('zeros', [['dim', 'Discretos'], ['show', 'Número'], ['hide', 'Ocultos']])}
    <h2>Partida</h2>
    ${toggle('draw', 'Sortear quem começa', 'A cada nova partida')}
    ${toggle('autoOut', 'Eliminação automática', '0 de vida, 21 de um comandante ou 10 de veneno')}
    </div><button class="wide" data-act="close">Voltar à mesa</button>`, b => {
    const d = b.dataset;
    if (d.act) { editing = null; return toTable(); }
    if (d.count) {
      if (+d.count === state.count) return;
      editing = null;
      return newGame(+d.count, settings, settings);
    }
    if (d.layout) { cfg.layout[state.count] = +d.layout; build(); }
    else if (d.edit) editing = editing === +d.edit ? null : +d.edit;
    else if (d.color) {
      // Cor já usada: os dois jogadores trocam
      const c = PALETTE[+d.color], other = cfg.players.find(p => p.color === c);
      if (other) other.color = color(editing);
      cfg.players[editing].color = c; editing = null; build();
    } else if (d.toggle) { cfg[d.toggle] = !cfg[d.toggle]; update(); }
    else if (d.set) {
      cfg[d.set] = d.set === 'zeros' ? d.v : +d.v;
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
  const order = [...panels.keys()].sort((a, b) => clock(a) - clock(b));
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
  state.starter = i; save(); update();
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

function die() {
  page(`<h1>d20</h1><div class="spacer"></div><div class="result" aria-live="polite">${random(20) + 1}</div><div class="spacer"></div>
    <button class="wide dark" data-act="again">Rolar de novo</button>
    <button class="wide" data-act="close">Voltar à mesa</button>`, b => b.dataset.act === 'again' ? die() : toTable());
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
    return `<div class="event${e.undone ? ' undone' : ''}"><span class="badge" style="--c:${color(e.p)}">${d.badge}</span>
      <div><span class="title">${d.title}</span><small>${d.kind}, ${e.undone ? 'desfeito' : ago(e.t)}</small></div>
      <button data-k="${k}">${e.undone ? 'Refazer' : 'Desfazer'}</button></div>`;
  }).reverse().join('');
  const min = Math.floor((Date.now() - state.startedAt) / 60000);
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
