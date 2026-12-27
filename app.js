'use strict';

// Iluminura: pigmentos de manuscrito. As seis primeiras se distinguem também por quem é daltônico
const PALETTE = ['#EFA91E', '#5990FE', '#2E9E8E', '#E2603C', '#EDEFD6', '#D2A2D2', '#BBDD64', '#A2A774', '#FFAA9A', '#8D94C0'];
const COLOR_NAMES = ['Ocre', 'Azul', 'Verdete', 'Vermelhão', 'Pergaminho', 'Malva', 'Limão', 'Oliva', 'Salmão', 'Ardósia'];
const OLD_PALETTE = ['#FFC23D', '#B7A6FF', '#35D6B5', '#FF6B6B', '#6FB6FF', '#FF9ED2', '#B8E04A', '#FF9345', '#F1EDF9', '#A9B4C8'];
const KEY = 'bardo.v1', CFG_KEY = 'bardo.cfg', MERGE_MS = 2500;
/* Desenhos cheios, em grade de 24 x 24: usados na mesa e na área do jogador */
const GLYPHS = {
  duo: 'M1.500 4h9.500v8c0 4-2 6.500-4.750 8C3.500 18.500 1.500 16 1.500 12zM13 4h9.500v8c0 4-2 6.500-4.750 8C15 18.500 13 16 13 12z',
  poison: 'M12 1.500S4.500 10.500 4.500 15.500a7.500 7 0 0015 0C19.500 10.500 12 1.500 12 1.500z',
  tax: 'M6 3h14a2 2 0 010 5H6a2 2 0 010-5zM4 9.700h14a2 2 0 010 5H4a2 2 0 010-5zM6 16.400h14a2 2 0 010 5H6a2 2 0 010-5z',
  energy: 'M14.500 1L4 14h6.500L8.500 23 20 9.500h-7z',
  xp: 'M12 1.500l3.200 6.700 7.300.9-5.400 5 1.400 7.300L12 17.800l-6.500 3.600 1.400-7.300-5.400-5 7.300-.9z',
  rad: 'M6.50 2.47A11 11 0 0117.50 2.47L14.20 8.19A4.4 4.4 0 009.80 8.19zM23.00 12.00A11 11 0 0117.50 21.53L14.20 15.81A4.4 4.4 0 0016.40 12.00zM6.50 21.53A11 11 0 011.00 12.00L7.60 12.00A4.4 4.4 0 009.80 15.81zM12 9.6a2.4 2.4 0 100 4.8 2.4 2.4 0 000-4.8z',
  storm: 'M7 13.500a4.600 4.600 0 01-.4-9.200A6.200 6.200 0 0118.300 5.700 4 4 0 0118 13.500zM13.600 15h-4L7.500 19.500h3L9.500 24l6-6h-3z',
  mana: 'M8.500 1.500h7V4H14.500v4.500l6 10.500a2.300 2.300 0 01-2 3.500h-13a2.300 2.300 0 01-2-3.500l6-10.500V4H8.500z',
  free: 'M3.500 4h2.600v16H3.500zM8.300 4h2.600v16H8.300zM13.100 4h2.600v16h-2.600zM17.900 4h2.600v16h-2.600zM1.500 17.200L21 5l1.400 2.200L2.900 19.400z',
  ring: 'M12 7a8.200 8.200 0 100 16.400A8.200 8.200 0 0012 7zm0 3.200a5 5 0 110 10 5 5 0 010-10zM12 .500l3.300 3.300L12 7.200 8.700 3.800z',
  speed: 'M12 4A10.500 10.500 0 001.500 14.500c0 1.800.4 3.300 1.200 4.800h3.500a7.300 7.300 0 1111.600 0h3.500c.8-1.500 1.200-3 1.200-4.800A10.500 10.500 0 0012 4zM17.500 9l-6.800 5.200a2.200 2.200 0 102.900 3.100z',
  room: 'M6.500 1.500h11A1.500 1.500 0 0119 3v19.500H5V3a1.500 1.500 0 011.500-1.500zM15.300 11a1.500 1.500 0 100 3 1.500 1.500 0 000-3z',
  dungeon: 'M3.500 22.500V2H7v3.500h3.200V2h3.600v3.500H17V2h3.500v20.500H15V17a3 3 0 00-6 0v5.500z',
  heart: 'M12 21.500C6.500 17 1.500 13 1.500 8.200A5.700 5.700 0 0112 5a5.700 5.700 0 0110.500 3.200C22.500 13 17.500 17 12 21.500z',
  blessing: 'M5 17a7 7 0 0114 0zM1.500 19h21v3h-21zM10.700 1.500h2.600v6h-2.600zM3 7.300l1.900-1.800 3.700 4-1.900 1.700zM21 7.300l-1.900-1.800-3.700 4 1.900 1.700z',
  monarch: 'M1.500 5.500l5.600 4.700L12 2.500l4.900 7.700 5.600-4.700L20 19.500H4z',
  initiative: 'M12.300.500C12.800 4.500 17.500 6 17.500 11a5.500 5.500 0 01-11 0C6.500 8.200 8.600 7.400 9.200 4.600c1.200.9 1.700 1.700 1.900 2.900 1.200-1.700 1.700-4 1.200-7zM9 18h6l-1.200 5.500h-3.600z',
  sword: 'M22 2l-1.200 5.500-9 9-4.300-4.300 9-9zM5.800 11.800l6.400 6.400-1.900 1.900-2-1.300-3.100 3.700-3.700-3.700 3.700-3.100-1.300-2z',
  burst: 'M12 .500l2.600 6.200L20.800 3.200 17.300 9.400 23.500 12l-6.200 2.600 3.500 6.200-6.200-3.500L12 23.500l-2.600-6.200-6.200 3.500 3.500-6.200L.500 12l6.200-2.600L3.200 3.200l6.200 3.500z',
  moon: 'M21 14.500A9.500 9.500 0 019.500 3 9.500 9.500 0 1021 14.500z',
  sun: 'M12 7a5 5 0 100 10 5 5 0 000-10zM10.800 1h2.400v4h-2.400zM10.800 19h2.400v4h-2.400zM1 10.800h4v2.400H1zM19 10.800h4v2.400h-4zM4.900 3.200l2.800 2.800L6 7.700 3.200 4.900zM19.100 3.200l1.700 1.700L18 7.700 16.300 6zM4.900 20.800l2.800-2.800L6 16.300l-2.800 2.800zM19.100 20.800l1.700-1.700-2.800-2.800-1.700 1.700z',
  skull: 'M12 1.500A9 9 0 003 10.500c0 3 1.500 5.300 3.700 6.600V21a1.500 1.500 0 001.500 1.500h7.600a1.500 1.500 0 001.500-1.500v-3.900c2.200-1.300 3.700-3.600 3.700-6.600a9 9 0 00-9-9zM8.300 9a2.200 2.200 0 110 4.400 2.200 2.200 0 010-4.400zM15.700 9a2.200 2.200 0 110 4.400 2.200 2.200 0 010-4.400z'
};
const glyph = k => `<svg class="gl" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="${k === 'free' ? 'nonzero' : 'evenodd'}" d="${GLYPHS[k]}"/></svg>`;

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
const COUNTERS = {
  poison: { name: 'Veneno' }, energy: { name: 'Energia' }, xp: { name: 'Experiência' }, rad: { name: 'Radiação' },
  storm: { name: 'Storm' }, mana: { name: 'Mana' }, free: { name: 'Livre' },
  ring: { name: 'Anel', max: 4 }, speed: { name: 'Velocidade', max: 4 }, room: { name: 'Sala', max: 7 }, dungeon: { name: 'Masmorras' },
  blessing: { name: 'Bênção', max: 1 }
};
const MARKS = { monarch: { name: 'Monarca' }, initiative: { name: 'Iniciativa' } };
const BRACKETS = ['Exhibition', 'Battlecruiser', 'Clash', 'High-Power', 'Unlimited'];
const seatStyle = ([r, c, h, w]) => `grid-area:${r}/${c}/span ${h}/span ${w}`;

const $ = (s, el = document) => el.querySelector(s);
const table = $('#table'), layer = $('#layer'), cord = $('#cord'), menuBtn = $('#menuBtn'), arrow = $('#arrow');

/* ---------- Estado: tudo é calculado a partir da lista de acontecimentos ---------- */
const VERSION = 48; // a mesma do CACHE em sw.js
const DEFAULTS = {
  life: 40, hold: 10, zeros: 'dim', askOut: true, draw: true, cord: true, sound: 2, loud: false, scale: 'auto', turnMode: 'off', turnMin: 5, menuTo: -1, bracket: 0,
  layout: { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
  players: [0, 1, 2, 3, 4, 5].map(i => ({ name: '', color: PALETTE[i] }))
};
function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
const stored = read(CFG_KEY) || {};
const cfg = { ...DEFAULTS, ...stored, layout: { ...DEFAULTS.layout, ...stored.layout } };
if (!Array.isArray(cfg.players) || cfg.players.length !== 6) cfg.players = DEFAULTS.players;
// Quem já tinha cores salvas passa para as equivalentes da paleta nova
cfg.players.forEach(p => { const k = OLD_PALETTE.indexOf(p.color); if (k >= 0) p.color = PALETTE[k]; });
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

// Enquanto a Pauta é tocada, a mesa mostra a partida como estava neste acontecimento
let viewAt = null;

/* Percorre os acontecimentos válidos e devolve a situação da mesa */
function situation() {
  const players = Array.from({ length: state.count }, () => {
    const p = { life: state.start, cmd: Array.from({ length: state.count }, () => [0, 0]), tax: [0, 0], out: false };
    for (const k in COUNTERS) p[k] = 0;
    return p;
  });
  const now = { players, marks: { monarch: null, initiative: null }, day: null, duo: {} }; // duo: quem já usou o 2º comandante
  const list = viewAt === null ? state.events : state.events.slice(0, viewAt + 1);
  for (const e of list) {
    if (e.undone) continue;
    const p = players[e.p], k = e.k || 0;
    if (e.type === 'life') p.life += e.n;
    else if (e.type === 'cmd') { p.cmd[e.from][k] += e.n; p.life -= e.n; if (k) now.duo[e.from] = true; }
    else if (e.type === 'tax') { p.tax[k] += e.n; if (k) now.duo[e.p] = true; }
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
// Contadores extras que cada jogador colocou na própria área nesta partida
const pinned = i => (state.extras && state.extras[i]) || [];
function pin(i, k, on) {
  state.extras = { ...state.extras, [i]: on ? [...pinned(i).filter(x => x !== k), k] : pinned(i).filter(x => x !== k) };
  save(); update();
}
const totals = () => situation().players;
const alive = () => totals().map((p, i) => p.out ? -1 : i).filter(i => i >= 0);
const began = () => state.began || (state.events[0] ? state.events[0].t : Date.now());

const esc = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rawName = i => cfg.players[i].name.trim() || 'Jogador ' + (i + 1);
const name = i => esc(rawName(i));
const color = i => cfg.players[i].color;
const pale = c => c === '#EDEFD6'; // sobre o pergaminho, os destaques brancos viram tinta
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
  offerRedo(null);
  if (k >= 0) {
    list[k].n += ev.n; list[k].t = now;
    if (!list[k].n) list.splice(k, 1);
  } else list.push({ ...ev, t: now });
  save(); update();
}

/* ---------- Mesa ---------- */
let panels = [];
const deltas = [];

/* ---------- Tela ----------
   Os formatos são desenhados para a tela em pé. Deitada, a mesa gira junto: cada painel continua
   diante da mesma pessoa. turnedBy: quanto o conteúdo girou em relação à tela em pé. */
let turnedBy = 0, unit = 1;
function readScreen() {
  const w = table.clientWidth, h = table.clientHeight;
  const angle = (screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0;
  turnedBy = w <= h * 1.05 ? 0 : angle === 270 || angle === -90 ? 90 : -90;
}
function oriented(lay) {
  if (!turnedBy) return { ...lay, cols: '1fr 1fr' };
  const last = Math.max(...lay.seats.map(s => s[0] + s[2])), spin = r => ((r + turnedBy + 540) % 360) - 180;
  const seats = lay.seats.map(([r, c, h, w, rot]) => turnedBy < 0 ? [4 - c - w, r, w, h, spin(rot)] : [c, last + 1 - r - h, w, h, spin(rot)]);
  // repeat(6,1fr) é simétrico; as outras medidas são uma lista simples
  const sizes = lay.rows.startsWith('repeat') ? lay.rows : (turnedBy < 0 ? lay.rows.split(' ') : lay.rows.split(' ').reverse()).join(' ');
  return { ...lay, rows: '1fr 1fr', cols: sizes, seats };
}
/* unit: 1 num iPhone comum; menor em telas pequenas, maior em tablets. Tudo é desenhado nessa medida */
function readUnit() {
  const a = area(), short = Math.min(a.w, a.h), long = Math.max(a.w, a.h);
  unit = Math.max(0.74, Math.min(short / 381, long / 700, 2));
  document.documentElement.style.setProperty('--u', unit);
}

function build() {
  readScreen();
  const lay = oriented(currentLayout());
  table.innerHTML = '';
  panels = lay.seats.map((seat, i) => {
    const el = document.createElement('section');
    const rows = Math.max(...lay.seats.map(x => x[0] + x[2])), low = seat[0] + seat[2] === rows;
    el.className = 'panel' + (!turnedBy && low && seat[1] === 1 ? ' bl' : '') + (!turnedBy && low && seat[1] + seat[3] === 3 ? ' br' : '');
    el.classList.toggle('pale', pale(color(i)));
    el.dataset.i = i; el.dataset.rot = seat[4];
    el.style.cssText = `--c:${color(i)}`;
    el.innerHTML = `<div class="inner"><button class="mid" tabindex="-1" aria-hidden="true"></button>
      <button class="half minus" data-step="-1" aria-label="Tirar vida de ${name(i)}">−</button>
      <button class="half plus" data-step="1" aria-label="Somar vida a ${name(i)}">+</button>
      <div class="head"></div><div class="life"></div>
      <button class="strip" aria-label="Contadores de ${name(i)}"></button></div><div class="gone">${glyph('skull')}<span>${name(i)}</span></div>`;
    table.appendChild(el);
    bindPanel(el, i);
    return el;
  });
  squeezed = totals().map(p => p.out).join();
  layout(); update();
  prelude();
}

/* Área ocupada pelos painéis (já sem a barra de status) */
let frame = null;
function area() { return frame; }
function readFrame() {
  const c = getComputedStyle(table), left = parseFloat(c.paddingLeft), top = parseFloat(c.paddingTop);
  const w = table.clientWidth - left - parseFloat(c.paddingRight), h = table.clientHeight - top - parseFloat(c.paddingBottom);
  frame = { left, top, w, h, cx: left + w / 2, cy: top + h / 2 };
}

/* Onde fica cada painel. A conta é feita com a tela em pé e depois girada.
   Quem foi eliminado encolhe para uma tira, e os vivos dividem o espaço que sobra */
function arrange(outs) {
  const lay = currentLayout(), k = unit, g = 8 * k, thin = 44 * k, Q = turnedBy ? frame.w : frame.h;
  let P = turnedBy ? frame.h : frame.w;
  if (state.count === 2 || outs.every(Boolean)) outs = outs.map(() => false);
  const fr = lay.rows.startsWith('repeat') ? Array(6).fill(1) : lay.rows.split(' ').map(parseFloat);
  const sum = (from, n) => fr.slice(from - 1, from - 1 + n).reduce((a, b) => a + b, 0);
  const seats = lay.seats, faceOff = seats.every(s => s[3] === 2);
  // Formatos com jogador na ponta deixam pouco vão entre as colunas: ali a Pauta vai para a lateral, inteira
  const rail = cfg.cord && seats.some(s => s[3] === 2), seam = (cfg.cord && !rail ? staffWidth() + 12 : 8) * k, whole = P;
  if (rail) P -= (staffWidth() + 6) * k;
  // Faixas de cima para baixo: ou um painel de lado a lado, ou um bloco com duas colunas
  const bands = [];
  for (let r = 1; r <= fr.length;) {
    const full = row => seats.findIndex(s => s[0] === row && s[3] === 2), f = full(r);
    if (f >= 0) { bands.push({ full: true, seats: [f], from: r, rows: seats[f][2] }); r += seats[f][2]; continue; }
    let end = r; while (end <= fr.length && full(end) < 0) end++;
    bands.push({ seats: [...seats.keys()].filter(i => seats[i][3] === 1 && seats[i][0] >= r && seats[i][0] < end), from: r, rows: end - r }); r = end;
  }
  bands.forEach(b => { b.weight = sum(b.from, b.rows); b.gone = b.seats.every(i => outs[i]); });
  const split = (items, total, gap) => { // items: { weight, gone, min }
    const alive = items.some(x => !x.gone), fixed = x => alive && x.gone ? x.min : 0;
    const free = total - gap * (items.length - 1) - items.reduce((n, x) => n + fixed(x), 0), all = items.reduce((n, x) => n + (alive && x.gone ? 0 : x.weight), 0);
    let at = 0;
    return items.map(x => { const size = fixed(x) || free * x.weight / all, r = [at, size]; at += size + gap; return r; });
  };
  const boxes = [], cols = b => [1, 2].map(c => b.seats.filter(i => seats[i][1] === c).sort((x, y) => seats[x][0] - seats[y][0]));
  bands.forEach(b => { const n = b.full ? 1 : Math.max(...cols(b).map(c => c.length)); b.min = n * thin + (n - 1) * g; });
  split(bands, Q, faceOff ? seam : g).forEach(([y, h], n) => {
    const b = Object.assign(bands[n], { y, h });
    if (b.full) { boxes[b.seats[0]] = { x: 0, y, w: P, h }; return; }
    const both = cols(b), wide = split(both.map(c => ({ weight: 1, gone: !b.gone && c.every(i => outs[i]), min: thin })), P, seam);
    b.seam = wide[0][1] + seam / 2;
    both.forEach((c, m) => split(c.map(i => ({ weight: sum(seats[i][0], seats[i][2]), gone: outs[i], min: thin })), h, g)
      .forEach(([dy, dh], q) => { boxes[c[q]] = { x: wide[m][0], y: y + dy, w: wide[m][1], h: dh }; }));
  });
  // Lira: na junção do formato; se ali ficou uma tira, vai para o meio da Pauta
  const block = bands.find(b => !b.full), menu = lay.menu, lyre = { x: block ? block.seam : P / 2, y: Q / 2 };
  if (menu === null) { if (block) lyre.y = block.y + block.h / 2; }
  else {
    const n = bands.findIndex(b => b.seats.includes(menu)), b = bands[n], end = seats[menu][0] + seats[menu][2] - b.from;
    lyre.y = b.full ? b.y + b.h + (faceOff ? seam : g) / 2 : b.y + (b.h + g) * sum(b.from, end) / b.weight - g / 2;
    const edge = b.full || end === b.rows, next = bands[n + 1];
    if (block && (b.gone || !block.gone && edge && next && next.gone)) lyre.y = block.y + block.h / 2;
  }
  lyre.y = Math.max(36 * k, Math.min(Q - 36 * k, lyre.y));
  const line = rail ? { along: 'y', at: whole - staffWidth() * k / 2, from: 0, to: Q } : faceOff ? { along: 'x', at: lyre.y, from: 0, to: P } : block && !block.gone ? { along: 'y', at: block.seam, from: block.y, to: block.y + block.h } : null;
  // Da tela em pé para a tela real
  const { left, top } = frame, spot = ({ x, y, w = 0, h = 0 }) => !turnedBy ? { left: left + x, top: top + y, w, h }
    : turnedBy < 0 ? { left: left + y, top: top + whole - x - w, w: h, h: w } : { left: left + Q - y - h, top: top + x, w: h, h: w };
  const c = spot(lyre);
  return { outs, faceOff, rail, boxes: boxes.map(spot), lyre: { x: c.left, y: c.top }, line: line && (line.along === 'y' ? spot({ x: line.at, y: line.from, h: line.to - line.from }) : spot({ x: line.from, y: line.at, w: line.to - line.from })) };
}

let squeezed = '';
function layout(moving) {
  readFrame(); readUnit();
  const k = unit, plan = arrange(squeezed ? squeezed.split(',').map(x => x === 'true') : panels.map(() => false));
  const { x: cx, y: cy } = plan.lyre;
  if (moving) { table.classList.add('moving'); clearTimeout(layout.timer); layout.timer = setTimeout(() => table.classList.remove('moving'), 500); }
  menuBtn.style.left = cx + 'px';
  menuBtn.style.top = cy + 'px';
  const flat = arrange(panels.map(() => false)); // a ordem dos turnos vem dos lugares, não do tamanho dos painéis
  panels.forEach((el, i) => {
    const r = el.box = plan.boxes[i], f = flat.boxes[i], thin = plan.outs[i];
    el.angle = Math.atan2(f.top + f.h / 2 - frame.cy, f.left + f.w / 2 - frame.cx);
    Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.w + 'px', height: r.h + 'px' });
    el.classList.toggle('squeezed', thin);
    const rot = +el.dataset.rot, turned = Math.abs(rot) === 90;
    if (thin) { // na tira, o texto corre no sentido do comprimento
      const tall = r.h > r.w, turn = tall === turned ? rot : tall ? 90 : 0;
      // Se a lira cobre o meio da tira, o texto vai para o maior trecho livre
      const long = Math.max(r.w, r.h), a = (tall ? cy - r.top : cx - r.left), off = tall ? Math.min(Math.abs(cx - r.left), Math.abs(cx - r.left - r.w)) : Math.min(Math.abs(cy - r.top), Math.abs(cy - r.top - r.h));
      let mid = long / 2, room = long;
      if (off < 40 * k && a > -40 * k && a < long + 40 * k) { const before = a - 40 * k, after = long - a - 40 * k; room = Math.max(before, after); mid = before > after ? before / 2 : long - after / 2; }
      Object.assign($('.gone', el).style, { left: (tall ? r.w / 2 : mid) + 'px', top: (tall ? mid : r.h / 2) + 'px', maxWidth: room / k - 20 + 'px', transform: `translate(-50%,-50%) rotate(${turn}deg) scale(${k})` });
      return;
    }
    const w = (turned ? r.h : r.w) / k;
    const h = (turned ? r.w : r.h) / k;
    // O nome fica no meio da borda do topo do jogador: se o botão central cai ali, abre espaço
    const mx = r.left + r.w / 2, my = r.top + r.h / 2;
    const hx = rot === 90 ? r.left + r.w : rot === -90 ? r.left : mx;
    const hy = Math.abs(rot) === 180 ? r.top + r.h : rot === 0 ? r.top : my;
    const tight = h < 176, across = (rot === 90 ? cy - my : rot === -90 ? my - cy : rot === 0 ? cx - mx : mx - cx) / k;
    let gap = Math.hypot(hx - cx, hy - cy) / k, shift = 0;
    if (gap < 90 && tight && w >= 380) { shift = across > 0 ? across - 115 : across + 115; gap = 115; } // painel comprido: o nome anda para o lado da lira
    const near = gap < 90;
    // Nome e contadores têm a linha central à mesma distância das bordas; o número fica no centro exato do painel
    const pad = tight ? 8 : 12, zone = tight ? 28 : 34, air = tight ? 4 : 8, top = near ? 78 : pad + zone / 2; // com a lira perto, o nome desce e livra a ponta da gota
    const low = pad + zone + air, high = near ? top + 12 + air : low;
    const edge = w < 250 ? 12 : w * 0.09, reserve = Math.max(low, high);
    const fitIn = (limit, taken) => { // número no centro exato; se a lira apertar demais, centra no espaço que sobra
      let mid = h / 2, size = Math.min(limit, (h - 2 * reserve - taken) / 0.72);
      const free = Math.min(limit, (h - low - high - taken) / 0.72);
      if (size < free * 0.8) { size = free; mid = high + (h - low - high) / 2; }
      return { mid, size };
    };
    // − e + dos lados ou, em painel alto, embaixo e em cima: vale o que deixar o número maior
    const aside = fitIn(Math.min((w - 2 * (edge + (w < 170 ? 28 : 40) * 0.62 + 6)) / 1.42, 180), 0), over = fitIn(Math.min((w - 20) / 1.36, 180), 136);
    const stack = w < 250 && over.size > aside.size * 1.1, { mid, size } = stack ? over : aside, sign = w < 170 && !stack ? 28 : 40;
    el.classList.toggle('tight', tight);
    el.classList.toggle('slim', !near && 2 * (gap - 46) < 150); // perto da lira só cabe o essencial
    el.dataset.chip = zone;
    $('.head', el).style.maxWidth = (near ? w - 20 : Math.min(w - 20, 2 * (gap - 46))) + 'px';
    Object.assign($('.inner', el).style, { width: w + 'px', height: h + 'px', transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${k})` });
    for (const [key, v] of [['--top', top], ['--low', pad + zone / 2], ['--mid', mid], ['--shift', shift], ['--life', Math.max(30, size)]]) el.style.setProperty(key, v + 'px');
    el.style.setProperty('--edge', edge + 'px');
    el.style.setProperty('--side', Math.min(w * .38, Math.max(64, w * .25, (w - size * 1.36) / 2 - 4)) + 'px'); // + e − vão até o número; dali para o centro, extras
    el.style.setProperty('--sign', sign + 'px');
    el.classList.toggle('narrow', w < 250);
    el.classList.toggle('tall', stack);
    if (stack) el.style.setProperty('--step', (size * .36 + Math.min(mid - high, h - mid - low)) / 2 + 'px'); // sinal a meio caminho entre o número e o nome
  });
  stretchCord(plan);
}

/* Perto da morte: 1 = em perigo, 2 = por um fio. low diz se a causa é a própria vida */
const BEAT = [0, 1400, 800]; // ms por batida
function danger(p) {
  if (p.out) return { level: 0 };
  const most = Math.max(0, ...p.cmd.flat());
  const life = p.life <= state.start / 8 ? 2 : p.life <= state.start / 4 ? 1 : 0;
  const other = p.poison >= 9 || most >= 18 ? 2 : p.poison >= 8 || most >= 15 ? 1 : 0;
  return { level: Math.max(life, other), low: life > 0 };
}
function pulse(el, p) {
  const { level, low } = danger(p), phase = -(Date.now() % (BEAT[level] || 1)) + 'ms';
  if (+(el.dataset.danger || 0) !== level) {
    if (level) { el.dataset.danger = level; el.style.setProperty('--phase', phase); el.style.setProperty('--beat', BEAT[level] + 'ms'); }
    else delete el.dataset.danger;
  }
  el.classList.toggle('dying', !!low);
  $('.strip', el).style.setProperty('--phase', phase); // a faixa é redesenhada: reentra no mesmo compasso
}

// A gota mira o ponto do painel mais perto da lira, e gira sempre pelo caminho mais curto
function aim(i = aim.at) {
  aim.at = i; const on = i !== null && i !== undefined; menuBtn.classList.toggle('turn', on); menuBtn.setAttribute('aria-label', on ? 'Passar a vez. Segure para abrir o menu' : 'Menu do Bardo');
  if (i === null || i === undefined || !panels[i]) return;
  const b = panels[i].box, x = parseFloat(menuBtn.style.left), y = parseFloat(menuBtn.style.top), q = 46 * unit, into = (v, a, len) => Math.max(a + Math.min(q, len / 2), Math.min(a + len - Math.min(q, len / 2), v));
  const to = Math.atan2(into(y, b.top, b.h) - y, into(x, b.left, b.w) - x) * 180 / Math.PI, was = aim.deg === undefined ? to : aim.deg;
  aim.deg = was + ((to - was) % 360 + 540) % 360 - 180;
  const pick = $('.drop', menuBtn); pick.style.transform = `rotate(${aim.deg}deg)`;
  menuBtn.classList.toggle('east', Math.cos(to * Math.PI / 180) > .3);
}
const BACK_TIME = 15000;
function update() {
  const now = situation(), turn = turnInfo(), choosing = canPick();
  if (viewAt === null) { // alguém saiu ou voltou: a mesa se rearruma
    const key = now.players.map(p => p.out).join();
    if (key !== squeezed) { const first = !squeezed; squeezed = key; layout(!first); }
  }
  menuBtn.dataset.day = now.day || '';
  aim(turn && !now.players[turn.p].out ? turn.p : null);
  // Quem acabou de passar pode voltar a vez. Depois de um tempo, o botão encolhe e o nome reaparece
  const passed = turn && viewAt === null ? turnEvents().pop() : null, came = passed && !passed.auto && !now.players[passed.from].out ? passed.from : null, quiet = passed && Date.now() - passed.t > BACK_TIME;
  clearTimeout(update.timer); if (came !== null && !quiet) update.timer = setTimeout(update, Math.max(200, BACK_TIME + 50 - (Date.now() - passed.t)));
  now.players.forEach((p, i) => {
    const el = panels[i], d = deltas[i], mine = turn && turn.p === i && !p.out;
    el.classList.toggle('out', p.out);
    el.classList.toggle('active', !!mine);
    const marks = Object.keys(MARKS).filter(m => now.marks[m] === i)
      .map(m => `<button class="mark" data-mark="${m}" aria-label="${MARKS[m].name}: passar">${glyph(m)}</button>`).join('');
    const timed = !['off', 'count'].includes(cfg.turnMode);
    const time = `<span class="clock" data-p="${i}"></span>`;
    $('.head', el).innerHTML = `<span class="who">${name(i)}</span>${marks}` +
      (p.out ? '<span class="tag">FORA</span>'
        : choosing && !mine && (state.starter === i || state.starter === null || !state.rolled) ? `<button class="tag begin${state.starter === i ? ' first' : ''}" aria-pressed="${state.starter === i}" aria-label="${name(i)} começa">${state.starter === i ? '<b>COMEÇA</b><i aria-hidden="true">1º</i>' : '1º'}</button>`
        : mine ? `<span class="tag yours${timed ? ' timed' : ''}"><b>${(cfg.passed || 0) < 3 ? 'TOQUE NA LIRA' : 'SUA VEZ'}</b>${timed ? time : ''}</span>`
        : i === came ? `<button class="tag back${quiet ? ' quiet' : ''}" aria-label="Voltar a vez para ${name(i)}">${icon('undo')}<b>VOLTAR</b></button>${quiet && cfg.turnMode === 'total' ? `<span class="tag idle">${time}</span>` : ''}`
        : turn && cfg.turnMode === 'total' ? `<span class="tag idle">${time}</span>`
        : !turn && state.starter === i && Date.now() - began() < 300000 ? '<span class="tag first"><b>COMEÇOU</b><i aria-hidden="true">1º</i></span>' : '') +
      (d && d.n ? `<span class="tag delta">${d.n > 0 ? '+' : '−'}${Math.abs(d.n)}</span>` : '');
    const life = $('.life', el);
    life.textContent = String(p.life).replace('-', '−');
    life.classList.toggle('long', String(p.life).length > 2);
    $('.strip', el).innerHTML = strip(p, i) || '<span class="more">•••</span>';
    fit(el);
    pulse(el, p);
  });
  Som.dark = gloomy();
  tick();
  drawCord();
  checkSoon();
  fateText();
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
    const two = hasTwo(j) || pair[1], c = `--from:${color(j)}`;
    if (!two || (!pair[0] && !pair[1] && cfg.zeros === 'dim')) return chip(pair[0], 'cmd', pair[0] >= 15, 'Dano de ' + name(j), '', c);
    return pair.map((v, k) => !v && cfg.zeros !== 'show' ? '' : chip(v, 'cmd two', v >= 15, `Dano de ${name(j)}, comandante ${'AB'[k]}`, `<small>${'AB'[k]}</small>`, c)).join('');
  }).join('');
  const two = hasTwo(i) || p.tax[1];
  const tax = !two || (!p.tax[0] && !p.tax[1] && cfg.zeros === 'dim') ? chip(p.tax[0], 'pill', false, 'Taxa', glyph('tax'))
    : p.tax.map((v, k) => !v && cfg.zeros !== 'show' ? '' : chip(v, 'pill', false, 'Taxa ' + 'AB'[k], `${glyph('tax')}<small>${'AB'[k]}</small>`)).join('');
  const extras = Object.keys(COUNTERS).filter(k => p[k] || pinned(i).includes(k)).map(k =>
    COUNTERS[k].max === 1 ? `<span class="chip pill on" aria-label="${COUNTERS[k].name}">${glyph(k)}</span>` : chip(p[k], 'pill', k === 'poison' && p[k] >= 8, COUNTERS[k].name, glyph(k))).join('');
  return cmd + tax + extras;
}
// Encolhe as fichas até a faixa caber no painel; em último caso, esconde as zeradas
// O anúncio (COMEÇA, SORTEADO) ocupa a largura do painel e nunca passa dela
function fitBanner(el) {
  const box = $('.starts', el), room = $('.inner', el).clientWidth - 28;
  box.classList.toggle('slender', $('b', box).offsetWidth > room * 1.3 && $('.inner', el).clientHeight > 300); // estreito e alto: o número do dado cresce
  [...box.children].forEach(x => { x.style.whiteSpace = 'nowrap'; const w = x.offsetWidth; if (w > room) x.style.fontSize = parseFloat(getComputedStyle(x).fontSize) * room / w * .99 + 'px'; });
}
function fit(el) {
  const box = $('.strip', el), room = $('.inner', el).clientWidth - 16;
  box.classList.remove('full', 'wrap');
  for (let c = +el.dataset.chip || 34; c >= 14; c -= 2) {
    el.style.setProperty('--chip', c + 'px');
    el.style.setProperty('--gap', (c > 28 ? 6 : 3) + 'px');
    if (c === 20) box.classList.toggle('full', box.offsetWidth > room);
    if (box.offsetWidth <= room) return;
    // Painel estreito tem altura de sobra: quebra em linhas em vez de encolher demais
    if (c === 22 && el.classList.contains('tall')) { box.classList.add('wrap'); return; }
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
// Quem cai na própria vez não tem como passar: a vez segue sozinha. A passagem fica logo depois da queda e desfaz junto com ela
function moveOn() {
  const t = viewAt === null && turnInfo();
  if (t && totals()[t.p].out && alive().length > 1) passTurn(true);
}
const echo = k => { const e = state.events[k], z = state.events[k + 1]; return e && e.type === 'out' && z && z.auto ? k + 1 : -1; };
function passTurn(auto = false) {
  const t = turnInfo(), out = totals().map(p => p.out), order = clockwise(), n = order.length;
  const base = order.indexOf(state.starter), pos = (order.indexOf(t.p) - base + n) % n;
  for (let d = 1; d <= n; d++) {
    const next = order[(base + pos + d) % n];
    if (out[next] && d < n) continue;
    if (!auto) Som.turn();
    return add({ type: 'turn', p: next, from: t.p, round: t.round + (pos + d >= n ? 1 : 0), n: 0, ...(auto ? { auto } : {}) }, false);
  }
}
// Volta só a vez (e a rodada, se ela tinha virado). O dano marcado depois da passagem continua valendo
function turnBack() {
  const last = turnEvents().pop(); if (!last || viewAt !== null) return;
  state.events = state.events.filter(z => z !== last); offerRedo(null); save(); Som.undo(); update();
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
    el.textContent = !spent[+el.dataset.p] && el.parentNode.classList.contains('idle') ? '' : fmt(Math.abs(ms) < 1000 ? 0 : ms);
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
    if (v >= 21) r.push([`cmd${j}${k}`, `${v} de dano do comandante ${hasTwo(j) ? 'AB'[k] + ' ' : ''}de ${name(j)}`]);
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
    askOut(i, fresh[1], () => { state.stay[i] = keys; save(); checkSoon(); });
    return;
  }
  const left = alive();
  if (left.length > 1) state.finishAsked = false;
  else if (left.length === 1 && !state.finishAsked) { state.finishAsked = true; finishPage(left[0]); }
  save();
}
function askOut(i, why, stay = () => {}) {
  const box = sheet(i);
  box.classList.add('dark');
  box.innerHTML = `${why ? `<h2>${why}</h2>` : ''}<div class="ask">${name(i)} está fora?</div>
    <div class="actions"><button class="pillBtn ghost" data-act="stay">Continua no jogo</button><button class="pillBtn" data-act="out">Eliminar</button></div>`;
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    close();
    if (b.dataset.act === 'out') setOut(i, true); else stay();
  };
}
function setOut(i, v) {
  if (!v) state.stay = { ...state.stay, [i]: reasons(totals()[i]).map(r => r[0]) };
  if (v) { Som.fall(side(i)); snapCord(i); } else Som.undo();
  add({ type: 'out', p: i, v, n: 0 }, false);
  if (v) moveOn();
}

function showDelta(i, n) {
  const d = deltas[i] || (deltas[i] = { n: 0 });
  d.n += n; clearTimeout(d.timer);
  d.timer = setTimeout(() => { d.n = 0; update(); }, MERGE_MS);
}
function changeLife(i, n) { showDelta(i, n); add({ type: 'life', p: i, n }); Som.life(i, totals()[i].life, n, side(i)); }

/* Som: cada jogador soa do lado em que senta, e cada partida tem a sua escala */
const side = i => Math.max(-.5, Math.min(.5, (panels[i].box.left + panels[i].box.w / 2 - frame.cx) / frame.w * 1.4));
function tune() {
  if (!SCALES[state.scale]) { const keys = Object.keys(SCALES); state.scale = keys[random(keys.length)]; save(); }
  Object.assign(Som, { level: cfg.sound, loud: cfg.loud, scale: SCALES[cfg.scale] ? cfg.scale : state.scale, seed: Math.floor(began() / 1000) });
}
function playEvent(e, k, when = 0) { // a mesma nota que soou quando a jogada aconteceu
  const now = viewAt; viewAt = k; Som.dark = gloomy(); viewAt = now;
  if (e.type === 'life') { const keep = viewAt; viewAt = k; const { life } = situation().players[e.p]; viewAt = keep; Som.life(e.p, life, e.n, side(e.p), when); }
  else if (e.type === 'cmd') Som.attack(Math.abs(e.n), side(e.from), side(e.p), when);
  else if (e.type === 'group') Som.chord(when);
  else if (e.type === 'out' && e.v) Som.fall(side(e.p), when);
}

/* O golpe: pontos que correm até a espada. Sobre um alvo válido a espada salta para o centro dele,
   e só quem participa continua aceso */
const strike = {
  start(i, x, y) {
    Object.assign(this, { i, x0: x, y0: y, x, y, tx: x, ty: y, target: null, size: 15, on: true });
    arrow.style.setProperty('--c', color(i));
    arrow.style.display = 'block';
    panels[i].classList.add('source');
    this.frame();
  },
  move(x, y, target) {
    if (target && target.classList.contains('out')) target = null;
    this.tx = x; this.ty = y;
    if (target) { const r = target.getBoundingClientRect(); this.tx = r.left + r.width / 2; this.ty = r.top + r.height / 2; }
    if (target === this.target) return;
    this.target = target;
    const all = target === menuBtn;
    menuBtn.classList.toggle('aim', all);
    arrow.classList.toggle('all', all);
    panels.forEach((p, j) => {
      const foe = j !== this.i && !p.classList.contains('out'), hit = foe && (all || p === target);
      p.classList.toggle('target', hit);
      p.classList.toggle('aside', !!target && !hit && j !== this.i);
    });
    arrow.classList.toggle('lock', !!target && !all);
  },
  frame() {
    if (!this.on) return;
    const ease = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : .38, u = unit, lock = this.target && this.target !== menuBtn;
    this.x += (this.tx - this.x) * ease; this.y += (this.ty - this.y) * ease;
    this.size += ((this.target === menuBtn ? 0 : lock ? 34 : 17) - this.size) * ease;
    // A linha para antes da espada, com uma folga, e os pontos nunca aparecem cortados
    const { x0, y0, x, y } = this, dx = x - x0, dy = y - y0, len = Math.hypot(dx, dy) || 1, gap = 18 * u;
    const room = len - (this.target === menuBtn ? 46 * u : this.size * u + 9 * u), n = Math.floor(room / gap), run = (performance.now() / 700 * gap) % gap;
    let dots = '';
    for (let k = 0; k <= n; k++) {
      const d = k * gap + (ease === 1 ? 0 : run); if (d > room) break;
      const near = Math.min(1, d / (gap * .8), (room - d) / (gap * .8)); // nasce e some crescendo
      dots += `M${(x0 + dx / len * d).toFixed(1)} ${(y0 + dy / len * d).toFixed(1)}h0`;
      if (near < .35) dots = dots.slice(0, dots.lastIndexOf('M'));
    }
    arrow.querySelectorAll('.dots').forEach(p => p.setAttribute('d', dots || 'M0 0'));
    arrow.classList.toggle('short', !dots);
    $('.tip', arrow).setAttribute('transform', `translate(${x} ${y}) scale(${Math.max(.01, this.size / 34 * u)})`);
    requestAnimationFrame(() => this.frame());
  },
  end() {
    this.on = false; this.target = null;
    arrow.style.display = 'none'; arrow.classList.remove('all', 'lock');
    menuBtn.classList.remove('aim');
    panels.forEach(p => p.classList.remove('source', 'target', 'aside'));
  }
};

/* Toque = 1, segurar = 5 ou 10. Arrastar até outro painel = dano de comandante; até o centro = efeito na mesa */
let gestureAt = 0;
const overMenu = (x, y) => { const r = menuBtn.getBoundingClientRect(); return Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) < 40 * unit; };
function bindPanel(el, i) {
  let g = null, last = { t: 0 };
  const end = () => {
    if (!g) return;
    clearTimeout(g.hold); clearInterval(g.repeat); g = null;
    strike.end();
  };
  el.addEventListener('pointerdown', e => {
    if (g) return;
    const half = e.target.closest('.half'), strip = e.target.closest('.strip,.mid,.head');
    const small = e.target.closest('.back,.mark,.begin');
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
    clearTimeout(g.hold);
    if (!g.drag) { g.drag = true; strike.start(i, g.x, g.y); }
    const over = panelAt(e.clientX, e.clientY), all = overMenu(e.clientX, e.clientY);
    if (over !== el || all) g.left = true; // a lira fica sobre a borda do painel: chegar nela já é sair, mesmo num gesto rápido
    strike.move(e.clientX, e.clientY, all ? menuBtn : over !== el ? over : null);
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
      if (overMenu(e.clientX, e.clientY)) playerSheet(i, true);
      else if (over && over !== el) damageSheet(i, +over.dataset.i);
    } else if (!held) {
      if (small) smallTap(small);
      else if (el.classList.contains('out')) playerSheet(i);
      else if (step) { changeLife(i, step); last = { step, t: Date.now() }; }
      else if (strip) { // toques rápidos que escorregam para o centro continuam contando vida
        if (Date.now() - last.t < 400) { changeLife(i, last.step); last.t = Date.now(); } else playerSheet(i);
      }
    }
  });
  el.addEventListener('pointercancel', end);
  el.addEventListener('lostpointercapture', end);
  // Teclado (e leitores de tela): o clique sintético não passa pelos eventos de ponteiro
  el.addEventListener('click', e => {
    if (e.detail !== 0) return;
    const half = e.target.closest('.half'), small = e.target.closest('.back,.mark,.begin');
    if (small) smallTap(small);
    else if (el.classList.contains('out')) playerSheet(i);
    else if (half) changeLife(i, +half.dataset.step);
    else if (e.target.closest('.strip')) playerSheet(i);
  });
}
const smallTap = b => b.classList.contains('begin') ? pickStarter(+b.closest('.panel').dataset.i) : b.classList.contains('back') ? turnBack() : markSheet(b.dataset.mark);
function panelAt(x, y) {
  return panels.find(p => { const r = p.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
}

/* ---------- Folhas viradas para o jogador ---------- */
// No iPhone o clique que segue um gesto pode cair no botão que acabou de surgir sob o dedo
layer.addEventListener('click', e => { if (Date.now() - gestureAt < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
function open(html) { layer.innerHTML = html; layer.hidden = false; armBack(); }

/* Android: o gesto de voltar fecha a tela aberta em vez de sair do app. No iPhone não se mexe no
   histórico, porque isso ligaria o gesto de voltar da borda, que atrapalha arrastar dano */
const ANDROID = /Android/i.test(navigator.userAgent);
let armed = false;
function armBack() { if (ANDROID && !armed) { history.pushState({ bardo: 1 }, ''); armed = true; } }
addEventListener('popstate', () => {
  armed = false;
  if (layer.hidden) return;
  const b = $('[data-nav=back],[data-act=unpick],[data-nav=exit],.sheet [data-act=close],[data-act=stay],[data-act=x]', layer);
  gestureAt = 0;
  (b || layer).click();
  if (!layer.hidden) armBack();
});
function close() {
  layer.hidden = true; layer.innerHTML = '';
  if (viewAt !== null) { viewAt = scrub = null; panels.forEach(p => p.classList.remove('dimmed')); update(); }
  checkSoon();
}

function sheet(i) {
  const rot = +panels[i].dataset.rot, a = area(), long = (Math.abs(rot) === 90 ? a.h : a.w) / unit, deep = (Math.abs(rot) === 90 ? a.w : a.h) / unit;
  const wide = long > deep * 1.1, w = Math.min(long, wide ? 860 : 480), h = Math.min(deep, wide ? 480 : 720);
  open(`<div class="sheet ${wide ? 'wideSheet' : 'tall'}" role="dialog" style="--c:${color(i)};left:${a.cx}px;top:${a.cy}px;width:${w}px;height:${h}px;transform:translate(-50%,-50%) rotate(${rot}deg) scale(${unit})"></div>`);
  return $('.sheet', layer);
}

const topBar = title => `<div class="top"><h2>${title}</h2><button class="sq" data-act="close" aria-label="Voltar à mesa">${icon('x')}</button></div>`;

// O 2º comandante (parceiro, antecedente) liga na própria partida: ao atacar com ele ou em + Extra. Partida nova recomeça sem
function hasTwo(i, now = situation()) { return !!now.duo[i] || pinned(i).includes('duo'); }

function damageSheet(from, to) {
  const box = sheet(from), now = situation(); let two = hasTwo(from, now); // virada para quem atacou
  // Sugere o último dano causado por esse comandante
  const past = k => state.events.filter(e => e.type === 'cmd' && e.from === from && !e.undone && e.n > 0 && (k === undefined || (e.k || 0) === k)).pop();
  const suggest = k => { const e = past(k); return e ? e.n : 1; };
  let k = two && past() ? past().k || 0 : 0, n = suggest(k);
  box.classList.add('dark');
  const step = v => `<button data-n="${v}" aria-label="${v > 0 ? 'Mais' : 'Menos'} ${Math.abs(v)}">${v > 0 ? '+' : '−'}${Math.abs(v) > 1 ? Math.abs(v) : ''}</button>`;
  const paint = () => {
    const life = totals()[to].life;
    const after = v => String(v).replace('-', '−');
    box.innerHTML = `${topBar(`${glyph('sword')}${name(from)} atacou ${name(to)}`)}<div class="body">
      ${two ? `<div class="tabs">${[0, 1].map(j => `<button data-k="${j}" aria-pressed="${j === k}">Comandante ${'AB'[j]}</button>`).join('')}</div>` : `<button class="second" data-act="two">${icon('plus')}2º comandante</button>`}
      <div class="dial" style="--c:${color(from)}">${step(-5)}${step(-1)}<output>${n}</output>${step(1)}${step(5)}</div>
      <button class="pillBtn go" data-act="ok">${name(to)}: vida ${after(life)} → ${after(life - n)}</button></div>`;
  };
  paint();
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act === 'two') { two = true; k = 1; n = suggest(k); return paint(); }
    if (b.dataset.k) { k = +b.dataset.k; n = suggest(k); return paint(); }
    if (b.dataset.n) { n = Math.max(1, n + +b.dataset.n); return paint(); }
    if (b.dataset.act === 'ok') { showDelta(to, -n); add({ type: 'cmd', p: to, from, k, n }, false); Som.attack(n, side(from), side(to)); }
    close();
  };
}

/* Área do jogador. Um cartão por oponente, taxa e os extras que ele colocar. Com all, só o dano na mesa inteira: é o golpe solto na lira */
const EXTRAS = ['duo', 'poison', 'energy', 'xp', 'rad', 'storm', 'mana', 'free', 'ring', 'speed', 'room', 'dungeon', 'monarch', 'initiative', 'blessing', 'day'];
const EXTRA_NAME = { ...MARKS, ...COUNTERS, day: { name: 'Dia e noite' }, duo: { name: '2º comandante' } };
function playerSheet(i, all = false) {
  const box = sheet(i), wide = box.classList.contains('wideSheet');
  box.classList.add('dark');
  let amount = 1, picking = false;

  // Mesmo gesto da mesa: metade do cartão soma, metade tira
  const tile = ({ drop = '', c = color(i), head, label, value, type, from = '', k = 0, step = 1, extra, warn }) => {
    const data = `data-type="${type}" data-from="${from}" data-k="${k}"`;
    return `<div class="tile${warn ? ' warn' : ''}${['', '', ' two', ' long'][Math.min(3, String(value).length)]}" style="--c:${c}">
      <button class="plus" ${data} data-n="${step}" aria-label="Somar ${label}">+</button>
      ${(extra || drop) && !value ? `<button class="minus" data-drop="${drop || type}" aria-label="Remover ${label}">${icon('x')}</button>` : `<button class="minus" ${data} data-n="${-step}" aria-label="Tirar ${label}">−</button>`}
      <span class="label">${head}</span><output>${value}</output></div>`;
  };
  const badge = (k, g, label) => `<div class="tile mark-tile" style="--c:${color(i)}">${k === 'day' ? '<button class="plus" data-day="1" aria-label="Alternar dia e noite">⇄</button>' : ''}
    <button class="minus" data-drop="${k}" aria-label="Remover ${label}">${icon('x')}</button><span class="label"><span>${label}</span></span><output>${glyph(g)}</output></div>`;

  const damage = now => {
    const p = now.players[i], tiles = [];
    const pair = (values, two, make) => two || values[1] ? values.forEach((v, k) => tiles.push(make(v, k, ' ' + 'AB'[k]))) : tiles.push(make(values[0], 0, ''));
    p.cmd.forEach((v, j) => j === i || pair(v, hasTwo(j, now), (n, k, ab) =>
      tile({ c: color(j), head: `<span>${name(j)}</span>${ab ? `<b>${ab}</b>` : ''}`, label: name(j) + ab, value: n, type: 'cmd', from: j, k, warn: n >= 15 })));
    pair(p.tax, hasTwo(i, now), (n, k, ab) => tile({ drop: k && !now.duo[i] ? 'duo' : '', head: glyph('tax') + `<span>Taxa${ab}</span>`, label: 'Taxa' + ab, value: n, type: 'tax', k, step: 2 }));
    EXTRAS.filter(k => k !== 'duo' && active(k, now)).forEach(k => {
      if (k === 'day') tiles.push(badge(k, now.day === 'day' ? 'sun' : 'moon', now.day === 'day' ? 'Dia' : 'Noite'));
      else if (MARKS[k] || k === 'blessing') tiles.push(badge(k, k, EXTRA_NAME[k].name));
      else tiles.push(tile({ head: glyph(k) + `<span>${COUNTERS[k].name}</span>`, label: COUNTERS[k].name, value: p[k], type: k, extra: true, warn: k === 'poison' && p[k] >= 8 }));
    });
    // De lado: uma fileira de cartões altos, ou duas de cartões baixos. De frente: duas ou três colunas
    const n = tiles.length + 1, tallTiles = wide && n <= 9;
    const cols = wide ? Math.ceil(n / 2) : n > 12 ? 3 : 2;
    return `<div class="tiles-grid ${tallTiles ? 'high' : 'low'}" style="${tallTiles ? '' : `grid-template-columns:repeat(${cols},minmax(0,1fr))`}">${tiles.join('')}
      <div class="ends${!wide && tiles.length % cols === 0 ? ' across' : ''}"><button class="add" data-act="pick">${icon('plus')}<span>Extra</span></button>
      <button class="add" data-act="out">${p.out ? icon('undo') : glyph('skull')}<span>${p.out ? 'Voltar ao jogo' : 'Eliminar'}</span></button></div></div>`;
  };
  const active = (k, now) => k === 'duo' ? hasTwo(i, now) : k === 'day' ? !!now.day : MARKS[k] ? now.marks[k] === i : !!now.players[i][k] || pinned(i).includes(k);
  const picker = now => `<div class="picker" style="--n:${wide ? 8 : 3}">${EXTRAS.map(k => {
    const on = active(k, now);
    return `<button data-add="${k}" ${on ? 'disabled' : ''}>${glyph(k === 'day' ? 'sun' : k)}<span>${EXTRA_NAME[k].name}</span></button>`;
  }).join('')}</div>`;
  const mesa = now => {
    const foes = alive().filter(j => j !== i).length;
    return `<div class="dial" style="--c:${color(i)}"><button data-amount="-1" aria-label="Menos 1">−</button><output>${amount}</output><button data-amount="1" aria-label="Mais 1">+</button></div>
      <div class="effects">${[['foes', 0], ['all', -amount], ['drain', amount], ['total', amount * foes]].map(([g, me]) =>
        `<button data-group="${g}"><span>Oponentes −${amount}</span>${me ? `<b class="${me > 0 ? 'gain' : ''}">Eu ${me > 0 ? '+' : '−'}${Math.abs(me)}</b>` : ''}</button>`).join('')}</div>`;
  };

  const paint = () => {
    const now = situation();
    box.innerHTML = `<div class="top">${picking ? `<button class="sq" data-act="unpick" aria-label="Voltar">${icon('back')}</button><h2>Colocar um extra</h2>`
      : `<span class="me" style="--c:${color(i)}">${name(i)}</span><h2>${all ? 'Dano na mesa' : wide ? '' : name(i)}</h2>`}
      <button class="sq" data-act="close" aria-label="Voltar à mesa">${icon('x')}</button></div>
      <div class="body">${picking ? picker(now) : all ? mesa(now) : damage(now)}</div>`;
  };
  paint();
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset, now = situation(), p = now.players[i];
    if (d.act === 'close') return close();
    if (d.act === 'pick' || d.act === 'unpick') picking = d.act === 'pick';
    else if (d.amount) amount = Math.max(1, amount + +d.amount);
    else if (d.group) { group(i, d.group, amount); return close(); }
    else if (d.act === 'out') { if (!p.out) return askOut(i); close(); return setOut(i, false); }
    else if (d.add) {
      picking = false;
      if (d.add === 'day') add({ type: 'day', v: 'day', n: 0 }, false);
      else if (MARKS[d.add]) add({ type: 'mark', mark: d.add, p: i, n: 0 }, false);
      else if (d.add === 'blessing') add({ type: 'blessing', p: i, n: 1 });
      else pin(i, d.add, true);
    } else if (d.day) add({ type: 'day', v: now.day === 'day' ? 'night' : 'day', n: 0 }, false);
    else if (d.drop) {
      if (d.drop === 'day') add({ type: 'day', v: null, n: 0 }, false);
      else if (MARKS[d.drop]) add({ type: 'mark', mark: d.drop, p: null, n: 0 }, false);
      else if (d.drop === 'blessing') add({ type: 'blessing', p: i, n: -1 });
      else pin(i, d.drop, false);
    } else {
      const n = +d.n, k = +d.k, from = d.from === '' ? undefined : +d.from;
      const value = (d.type === 'cmd' ? p.cmd[from][k] : d.type === 'tax' ? p.tax[k] : p[d.type]) + n;
      if (value < 0 || (COUNTERS[d.type] && value > (COUNTERS[d.type].max || 999))) return;
      if (d.type === 'cmd') showDelta(i, -n);
      if (EXTRAS.includes(d.type) && !pinned(i).includes(d.type)) pin(i, d.type, true); // continua à vista se voltar a zero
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
  Som.chord(0, .6);
}

/* Tocar na coroa ou na iniciativa: escolher quem fica com ela */
function markSheet(mark) {
  const holder = situation().marks[mark], box = sheet(holder);
  box.classList.add('dark');
  box.innerHTML = `${topBar(`${glyph(mark)}Passar ${mark === 'monarch' ? 'a coroa' : 'a iniciativa'} para`)}<div class="body"><div class="heirs">${alive().filter(j => j !== holder).map(j =>
    `<button data-i="${j}" style="--c:${color(j)}">${name(j)}</button>`).join('')}<button class="none" data-act="none">Ninguém</button></div></div>`;
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    close();
    if (b.dataset.act !== 'close') add({ type: 'mark', mark, p: b.dataset.i ? +b.dataset.i : null, n: 0 }, false);
  };
}

/* ---------- Navegação ----------
   A lira é o único menu. Cada ação abre uma tela só, com o mesmo nome e o mesmo ícone.
   ✕ volta à mesa; a seta, nas telas internas de Ajustes, volta um nível. */
const ICONS = {
  skip: '<path d="M8 5.500l10 6.500-10 6.500z"/>',
  home: '<path d="M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1h-4.500V14h-5v6.500H5a1 1 0 0 1-1-1z"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 20.500c.8-4 4-6 8-6s7.200 2 8 6"/>',
  undo: '<path d="M8 5L3 10l5 5M3 10h11a6 6 0 010 12h-3"/>', redo: '<path d="M16 5l5 5-5 5M21 10H10a6 6 0 000 12h3"/>',
  time: '<path d="M5 5h.01M5 12h.01M5 19h.01M10 5h10M10 12h10M10 19h7"/>', dice: '<path d="M12 1.6l9 5.2v10.4l-9 5.2-9-5.2V6.8z"/><text x="12" y="15.6" text-anchor="middle" font-size="10" font-weight="800">20</text>',
  flag: '<path d="M5 22V3M5 4h13l-3 5 3 5H5"/>', more: '<path d="M4 7h16M4 12h16M4 17h16"/>', start: '<text x="12" y="19.5" text-anchor="middle" font-size="21" font-weight="800">1º</text>',
  hist: '<path d="M4 20v-9M10 20V4M16 20v-7M21 20H3"/>', gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="M15 5l-7 7 7 7"/>', go: '<path d="M9 5l7 7-7 7"/>', check: '<path d="M5 13l5 5L20 6"/>'
};
ICONS.all = ICONS.dice;
Object.assign(ICONS, {
  table: '<rect x="3" y="3" width="7.500" height="18" rx="2"/><rect x="13.500" y="3" width="7.500" height="18" rx="2"/>',
  people: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7M16 4.500a4 4 0 010 7M18.500 14.500c2.200 1 3.500 3.300 3.500 6.500"/>',
  heart: '<path d="M12 20.500C6.500 16.500 2.500 13 2.500 8.500A5 5 0 0112 6.500a5 5 0 019.500 2c0 4.500-4 8-9.500 12z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>', staff: '<path d="M6 3v18M12 3v18M18 3v18"/><g class="solid"><circle cx="6" cy="15" r="3"/><circle cx="12" cy="8" r="3"/><circle cx="18" cy="13" r="3"/></g>',
  finger: '<path d="M9 12V5a2 2 0 014 0v6l4.500 1a2 2 0 011.600 2.300L18 21H9.500L5 15.500a1.800 1.800 0 012.700-2.400z"/>',
  share: '<path d="M12 15V3M7.500 7L12 2.800 16.500 7M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/>', play: '<path d="M7 4.500l12 7.500-12 7.500z"/>', pause: '<path d="M8 5v14M16 5v14"/>',
  sound: '<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500zM16.500 9a4.500 4.500 0 010 6M19 6a9 9 0 010 12"/>',
  zeros: '<circle cx="4.500" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19.500" cy="12" r="2"/>', turn: '<path d="M20 12a8 8 0 11-2.500-5.800M20 3v4.500h-4.500"/>',
  note: '<path d="M9 18V5.500l10-2V16"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
  scroll: '<path d="M7 4h11a2 2 0 012 2v2h-4M7 4a2 2 0 00-2 2v11M16 8V6M16 8v10a2 2 0 01-2 2H5a2 2 0 01-2-2v-1h9v1a2 2 0 002 2M8 9h4.500M8 13h4.500"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
  help: '<path d="M8.500 9a3.500 3.500 0 115.800 2.600c-1.200 1-2.300 1.700-2.300 3.400M12 19.500h.01"/>', skull: '<path d="M12 3a8 8 0 00-8 8c0 2.700 1.300 4.700 3.300 5.900V20.500h9.400v-3.600c2-1.200 3.300-3.200 3.300-5.900a8 8 0 00-8-8zM9 11.500h.01M15 11.500h.01"/>'
});
// Cada área do menu tem a sua cor, e a tela dela segue na mesma cor
const TINT = { all: '#EFA91E', time: '#5990FE', dice: '#EFA91E', start: '#D2A2D2', gear: '#2E9E8E', flag: '#E2603C', paper: '#EDEFD6' };
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

// O menu pode ficar virado para o lugar de um jogador; -1 = como a tela
const menuRot = () => cfg.menuTo >= 0 && cfg.menuTo < state.count ? +panels[cfg.menuTo].dataset.rot : 0;

/* Ações sem volta pedem dois toques: no primeiro o botão fica vermelho e diz o que vai acontecer.
   Volta ao normal sozinho, ou ao tocar em qualquer outra coisa. Uso: data-sure="texto do segundo toque" */
let calmTimer;
function askTwice(b, root) {
  const label = $('span', b) || b, on = root.querySelector('.danger');
  if (on === b) {
    if (Date.now() - +b.dataset.at < 450) return true; // toque duplo sem querer não confirma
    calm(root); return false;
  }
  calm(root);
  if (!b.dataset.sure) return false;
  b.dataset.calm = label.textContent; b.dataset.at = Date.now();
  label.textContent = b.dataset.sure; b.classList.add('danger');
  calmTimer = setTimeout(() => calm(root), 5000);
  return true;
}
function calm(root) {
  clearTimeout(calmTimer);
  const b = root.querySelector('.danger'); if (!b) return;
  ($('span', b) || b).textContent = b.dataset.calm; b.classList.remove('danger');
}

function screen({ title, note, body, foot = '', mark, back, exit = toTable, upright, tint }, onClick) {
  const old = $('.page', layer), key = title;
  const scroll = old && old.dataset.key === key ? $('.list', old).scrollTop : 0; // redesenhar a mesma tela não perde a posição
  open(`<div class="page" role="dialog" aria-label="${title}" style="--a:${tint || TINT[mark] || TINT.paper}">
    <header>${back ? `<button class="nav back" data-nav="back" aria-label="Voltar">${icon('back')}</button>` : mark ? `<span class="nav from">${icon(mark)}</span>` : ''}
      <div><h1>${title}</h1>${note ? `<p>${note}</p>` : ''}</div>
      <button class="nav exit" data-nav="exit" aria-label="Voltar à mesa">${icon('x')}</button></header>
    <div class="list"><div class="flow">${body}</div></div>${foot ? `<div class="foot">${foot}</div>` : ''}</div>`);
  const el = $('.page', layer);
  el.place = () => {
    const rot = upright ? 0 : menuRot(), a = area(), quarter = Math.abs(rot) === 90;
    const w = Math.min((quarter ? a.h : a.w) / unit, 900), h = (quarter ? a.w : a.h) / unit, side = w > h * 1.1;
    el.classList.toggle('side', side);
    el.classList.toggle('flat', !rot);
    const back = turnedBy - rot; // as miniaturas seguem a posição real da tela
    el.style.setProperty('--back', back + 'deg');
    el.classList.toggle('quarter', Math.abs(back) % 180 === 90);
    Object.assign(el.style, { left: a.cx + 'px', top: a.cy + 'px', width: (side ? w : Math.min(w, 500)) + 'px', height: h + 'px', transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${unit})` });
  };
  el.place();
  el.dataset.key = key;
  $('.list', el).scrollTop = scroll;
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const nav = b.dataset.nav;
    if (nav === 'exit') { editing = null; exit(); }
    else if (nav === 'back') { editing = null; back(); }
    else if (!askTwice(b, el)) onClick(b);
  };
  return el;
}

/* O menu é uma mesa: os botões ocupam a tela como painéis, com o ✕ no centro.
   O formato é sempre o mesmo, não importa onde a lira esteja nem quem já saiu */
function menu() {
  const a = area(), rot = menuRot(), quarter = Math.abs(rot) === 90;
  const w = (quarter ? a.h : a.w) / unit, h = (quarter ? a.w : a.h) / unit, x = w / 2, y = h / 2;
  const end = lastEvent(), fell = end && end.auto ? state.events[state.events.indexOf(end) - 1] : null, pair = fell && fell.type === 'out' && !fell.undone ? [fell, end] : [end], last = pair[0];
  const tile = (k, label, note, cls = '') => `<button data-act="${k}" style="--a:${TINT[k] || 'var(--ink)'}" class="${cls}" ${k === 'undo' && !last ? 'disabled' : ''}>${icon(k)}<b>${label}</b><small>${note}</small></button>`;
  open(`<div class="menu" role="dialog" aria-label="Menu" style="left:${a.cx}px;top:${a.cy}px;width:${w}px;height:${h}px;transform:translate(-50%,-50%) rotate(${rot}deg) scale(${unit})">
    ${state.waiting ? tile('skip', 'Pular', 'Começar sem rolar', 'hot up') : tile('undo', 'Desfazer', last ? describe(last).title : 'Nada para desfazer', 'hot up')}
    ${state.waiting ? tile('all', 'Rolar por todos', 'De uma vez', 'up') : tile('dice', 'Dados', canPick() ? 'Moeda e quem começa' : 'Moeda e sorteio', 'up')}
    ${tile('gear', 'Ajustes', state.count + ' jogadores', 'down')}
    ${state.events.length ? tile('flag', 'Encerrar', duration(Date.now() - began()) + ' de partida', 'down') : tile('flag', 'Início', 'Mesa, jogadores e vida', 'down').replace(icon('flag'), icon('home'))}
    <button class="center" data-act="x" aria-label="Voltar à mesa" style="left:${x}px;top:${y}px">${icon('x')}</button></div>`);
  $('.menu', layer).onclick = e => {
    const b = e.target.closest('button');
    if (!b || b.dataset.act === 'x') return toTable();
    ({ undo: () => { Som.undo(); pair.forEach(z => { z.undone = z.sealed = true; }); save(); update(); toTable(); flash(last); offerRedo(() => { pair.forEach(z => { z.undone = false; }); Som.turn(); save(); update(); flash(last); }); },
      dice: () => dice(), all: () => { toTable(); rollAll(); }, skip: () => { close(); lights(); }, gear: () => settings(), flag: () => finishPage(alive().length === 1 ? alive()[0] : null) })[b.dataset.act]();
  };
}

// Mostra na mesa onde o desfazer mexeu
// Depois de desfazer, um botão na mesa traz a jogada de volta por alguns segundos
const redoBtn = $('#redo');
let redoTimer = null, redo = null;
function offerRedo(fn) {
  clearTimeout(redoTimer); redo = fn; redoBtn.hidden = !fn;
  if (!fn) return;
  // Ao lado da lira, no sentido da Pauta
  const r = menuBtn.style, x = parseFloat(r.left), y = parseFloat(r.top), upright = !turnedBy, room = upright ? frame.top + frame.h - y : frame.left + frame.w - x, d = (room > 150 * unit ? 104 : -104) * unit;
  Object.assign(redoBtn.style, { left: x + (upright ? 0 : d) + 'px', top: y + (upright ? d : 0) + 'px', transform: `translate(-50%,-50%) rotate(${upright ? 90 : 0}deg) scale(${unit})` });
  redoTimer = setTimeout(() => offerRedo(null), 6000);
}
redoBtn.addEventListener('click', () => { const fn = redo; offerRedo(null); if (fn) fn(); });
function flash(e) {
  const hit = e.targets ? [...e.targets, e.gain ? e.p : -1] : e.type === 'cmd' || e.p !== null && e.p !== undefined ? [e.p] : panels.map((_, i) => i);
  panels.forEach((el, i) => { if (hit.includes(i)) { el.classList.remove('undid'); void el.offsetWidth; el.classList.add('undid'); setTimeout(() => el.classList.remove('undid'), 900); } });
}

/* Volta à mesa; partida nova ainda sem quem começa: sorteia agora */
function toTable() {
  if (opening) return homePage(); // sem partida, o ✕ das outras telas volta à abertura
  if (draft) skipIdle();
  draft = null; close(); // sair sem salvar é seguir com a partida que estava em aberto
  moveOn(); // turnos ligados no meio da partida, com a vez em quem já caiu
  prelude();
}

function lastEvent() { return state.events.filter(e => !e.undone).pop(); }
/* A partida pertence a um grupo, ou a nenhum. As telas de grupo e histórico podem mostrar outro sem mudar isso */
function matchSpace() {
  if (state.space === undefined) state.space = Grupos.ids[0] || 'local';
  return Grupos.all[state.space] ? state.space : 'local';
}
function startGame(count, done) {
  const space = matchSpace();
  state = { ...fresh(count), space }; offerRedo(null);
  deltas.forEach(d => d && clearTimeout(d.timer)); deltas.length = 0;
  tune(); save(); build(); done();
}

/* ---------- Fim de partida e histórico ---------- */
function finishPage(winner, count = state.count) {
  if (!state.events.length) return goHome();
  if (state.result && state.result.at === state.events.length) return resultPage(count);
  let bracket = cfg.bracket;
  const turn = turnInfo(), end = draft ? lastTime(state) : Date.now();
  const paint = () => screen({ title: 'Encerrar', mark: 'flag', note: `${duration(end - began())}${turn ? `, ${turn.round} ${turn.round > 1 ? 'rodadas' : 'rodada'}` : ''}`,
    body: `${cfg.sound && cordEvents().length > 1 ? `<button class="sweep" data-act="listen">${icon('sound')}Ouvir a partida</button>` : ''}<h2>Quem venceu?</h2><div class="tiles">${panels.map((_, i) => `<button class="row pick" data-i="${i}" style="--c:${color(i)}" aria-pressed="${winner === i}">${name(i)}</button>`).join('')}
    <button class="row${panels.length % 2 ? '' : ' full'}" data-i="-1" aria-pressed="${winner === -1}">Empate</button></div>
    <h2>Bracket da mesa (opcional)${bracket ? ': ' + BRACKETS[bracket - 1] : ''}</h2>
    <div class="seg" style="--n:5">${[1, 2, 3, 4, 5].map(n => `<button data-b="${n}" aria-pressed="${bracket === n}">${n}</button>`).join('')}</div>`,
    foot: `<button class="wide" data-act="save" ${winner === null ? 'disabled' : ''}>${winner === null ? 'Escolha quem venceu' : draft ? 'Salvar e começar a nova' : 'Salvar e ver resultado'}</button>
    <div class="twins">${draft ? '' : '<button class="wide dark" data-act="later">Continuar depois</button>'}<button class="wide dark" data-act="drop" data-sure="Descartar mesmo?">Descartar</button></div>` }, b => {
    if (b.dataset.i) { winner = +b.dataset.i; return paint(); }
    if (b.dataset.b) { bracket = bracket === +b.dataset.b ? 0 : +b.dataset.b; return paint(); }
    if (b.dataset.act === 'listen') return score(() => paint());
    if (b.dataset.act === 'later') { keepPaused(snapshot()); return goHome(); }
    if (b.dataset.act === 'drop') { if (!draft) return goHome(); bring(draft); return launch(); }
    state.began = began();
    state.result = { winner, at: state.events.length, ms: end - began(), rounds: turn ? turn.round : null };
    const tale = Balada.facts(); state.result.song = Balada.write(tale, Grupos.use(matchSpace()).list().slice(-8).map(g => g.song)); save();
    Grupos.use(matchSpace()).save({ t: began(), // salvar de novo a mesma partida substitui
      ms: end - began(), names: panels.map((_, i) => rawName(i)), colors: panels.map((_, i) => color(i)),
      lives: totals().map(p => p.life), winner, starter: state.starter, rounds: turn ? turn.round : null, bracket,
      song: state.result.song, falls: tale.falls.map(x => x.p), ...(winner >= 0 ? { low: tale.low } : {}), ...(tale.best && tale.best.type !== 'life' ? { blow: { by: tale.best.type === 'cmd' ? tale.best.from : tale.best.p, n: loss(tale.best) } } : {}) });
    cfg.bracket = bracket; saveCfg();
    if (draft) { bring(draft); return launch(); }
    tune(); if (winner >= 0) Som.hymn(winner); else Som.open(); resultPage(count);
  });
  paint();
}

/* Vida de cada jogador ao longo da partida, uma leitura por jogada */
function curves() {
  const keep = viewAt, rows = [panels.map(() => state.start)];
  cordEvents().filter(k => !state.events[k].undone).forEach(k => { viewAt = k; rows.push(situation().players.map(p => p.life)); });
  viewAt = keep;
  return rows;
}
function chart(W, H, pad = 0) { // devolve as linhas prontas para SVG e para a imagem
  const rows = curves(), top = Math.max(state.start, ...rows.flat()), low = Math.min(0, ...rows.flat()), n = Math.max(1, rows.length - 1);
  const x = k => pad + (W - 2 * pad) * k / n, y = v => pad + (H - 2 * pad) * (top - v) / (top - low || 1);
  const died = panels.map((_, i) => { const list = cordEvents().filter(k => !state.events[k].undone); return totals()[i].out ? list.findIndex(k => isOut(state.events[k]) && state.events[k].p === i) + 1 : 0; });
  return { x, y, marks: [0, state.start / 2, state.start], lines: panels.map((_, i) => { const end = died[i] || n; return { i, end, gone: !!died[i], pts: rows.slice(0, end + 1).map((r, k) => [x(k), y(r[i])]) }; }) };
}
function resultPage(count = state.count) {
  const { winner, ms, rounds, song } = state.result, W = 340, H = 220, c = chart(W, H, 12), order = winner < 0 ? c.lines : [...c.lines].sort((a, b) => (a.i === winner) - (b.i === winner));
  screen({ title: winner < 0 ? 'Empate' : `${name(winner)} venceu`, mark: 'flag', tint: winner < 0 ? TINT.paper : color(winner), note: `${duration(ms)}${rounds ? `, ${rounds} ${rounds > 1 ? 'rodadas' : 'rodada'}` : ''}`,
    body: `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Vida de cada jogador durante a partida">
      ${c.marks.map(v => `<path class="grid" d="M12 ${c.y(v)}H${W - 12}"/><text x="${W - 12}" y="${c.y(v) + (v ? 14 : -5)}" text-anchor="end">${v}</text>`).join('')}
      ${order.map(l => `<path d="M${l.pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" stroke="${color(l.i)}" stroke-width="${l.i === winner ? 6 : 4}"/>`).join('')}
      ${c.lines.map(l => { const [x, y] = l.pts[l.pts.length - 1]; return l.gone ? `<g transform="translate(${x} ${y})"><circle r="10" fill="${color(l.i)}"/><path class="skull" transform="translate(-6.500 -6.500) scale(.54)" fill-rule="evenodd" d="${GLYPHS.skull}"/></g>` : `<circle cx="${x}" cy="${y}" r="7" fill="${color(l.i)}"/>`; }).join('')}</svg>
      <div class="legend">${totals().map((p, i) => `<span style="--c:${color(i)}">${name(i)} <b>${String(p.life).replace('-', '−')}</b></span>`).join('')}</div>
      <div class="pairBtns trio">${cfg.sound && cordEvents().length > 1 ? `<button class="sweep" data-act="listen">${icon('sound')}Ouvir</button>` : ''}<button class="sweep" data-act="image">${icon('share')}Imagem</button>${canFilm() && cordEvents().length > 1 ? `<button class="sweep" data-act="film">${icon('film')}Vídeo</button>` : ''}</div>
      ${song ? `<h2>A balada</h2>${Balada.html(song, panels.map((_, i) => name(i)), panels.map((_, i) => color(i)))}` : ''}`,
    foot: '<button class="wide" data-act="again">Voltar ao início</button>' }, b => {
    const act = b.dataset.act;
    if (act === 'listen') return score(() => resultPage(count));
    if (act === 'image') return saveImage();
    if (act === 'film') return filmPage(() => resultPage(count));
    if (act === 'again') goHome();
  });
}
/* Imagem do resultado, no formato 4:5 */
async function saveImage() {
  const { winner, ms, rounds, song } = state.result, W = 1080, H = song ? 1920 : 1350, tall = song ? 440 : 640, cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cv.getContext('2d');
  await Promise.all(['900 90px Titulo', '800 60px Numeros', '600 34px Bricolage'].map(f => document.fonts.load(f))).catch(() => {});
  const text = (t, x, y, font, fill, align = 'left') => { g.font = font; g.fillStyle = fill; g.textAlign = align; g.fillText(t, x, y); };
  g.fillStyle = '#17141F'; g.fillRect(0, 0, W, H);
  const title = winner < 0 ? 'Empate' : `${rawName(winner)} venceu`; let size = 104;
  do { g.font = `900 ${size}px Titulo,serif`; size -= 4; } while (g.measureText(title).width > W - 160 && size > 40);
  text(title, 80, 190, g.font, winner < 0 ? '#EDEFD6' : color(winner));
  text(`${new Date(began()).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}, ${duration(ms)}${rounds ? `, ${rounds} ${rounds > 1 ? 'rodadas' : 'rodada'}` : ''}`, 80, 250, '600 36px Bricolage,sans-serif', '#B4AFC2');
  const c = chart(W - 160, tall), ox = 80, oy = 330;
  g.lineCap = g.lineJoin = 'round';
  c.marks.forEach(v => { g.strokeStyle = '#35303F'; g.lineWidth = 3; g.beginPath(); g.moveTo(ox, oy + c.y(v)); g.lineTo(W - 80, oy + c.y(v)); g.stroke(); });
  [...c.lines].sort((a, b) => (a.i === winner) - (b.i === winner)).forEach(l => {
    g.strokeStyle = color(l.i); g.lineWidth = l.i === winner ? 16 : 10; g.beginPath(); l.pts.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](ox + x, oy + y)); g.stroke();
  });
  c.lines.forEach(l => {
    const [x, y] = l.pts[l.pts.length - 1]; g.fillStyle = color(l.i); g.beginPath(); g.arc(ox + x, oy + y, l.gone ? 28 : 18, 0, 7); g.fill();
    if (l.gone) { g.save(); g.translate(ox + x - 18, oy + y - 18); g.scale(1.5, 1.5); g.fillStyle = '#14121A'; g.fill(new Path2D(GLYPHS.skull), 'evenodd'); g.restore(); }
  });
  const n = panels.length, cols = n > 4 ? 3 : n, cw = (W - 160 - 20 * (cols - 1)) / cols, rows = Math.ceil(n / cols), ch = rows > 1 ? 104 : 170;
  totals().forEach((p, i) => {
    const x = 80 + (i % cols) * (cw + 20), y = oy + tall + 50 + Math.floor(i / cols) * (ch + 16);
    g.fillStyle = color(i); g.beginPath(); g.roundRect(x, y, cw, ch, 32); g.fill();
    let f = 32; do { g.font = `600 ${f}px Bricolage,sans-serif`; f -= 2; } while (g.measureText(rawName(i)).width > cw - 32 && f > 16);
    text(rawName(i), x + cw / 2, y + (rows > 1 ? 36 : 50), g.font, '#14121A', 'center');
    text(String(p.life).replace('-', '−'), x + cw / 2, y + ch - (rows > 1 ? 16 : 28), `800 ${rows > 1 ? 58 : 96}px Numeros,serif`, '#14121A', 'center');
  });
  if (song) { const verses = Balada.read(song), room = H - 90 - (oy + tall + 50 + (rows > 1 ? 224 : 170) + 90), lead = Math.min(50, room / (verses.length * 4 + (verses.length - 1) * .6)); versesOn(g, verses, 80, oy + tall + 50 + (rows > 1 ? 224 : 170) + 90, W - 160, Math.min(37, lead * .76), lead, lead * .6); }
  text('Bardo', W - 80, H - 50, '900 40px Titulo,serif', '#EFA91E', 'right');
  const blob = await new Promise(ok => cv.toBlob(ok, 'image/png')), file = new File([blob], 'bardo-partida.png', { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const duration = ms => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? m + ' min' : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };

const toast = (text) => `<div class="toast" role="status"><span>${text}</span><button data-act="restore">Restaurar</button></div>`;
const when = g => `${new Date(g.t).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace(' de ', ' ').replace('.', '')}, ${duration(g.ms)}${g.rounds ? `, ${g.rounds} ${g.rounds > 1 ? 'rodadas' : 'rodada'}` : ''}${g.bracket ? ', ' + BRACKETS[g.bracket - 1] : ''}`;
// O nome mostrado é o atual do jogador, não o que valia no dia
const seatName = (g, i) => { const p = g.ids[i] && Grupo.real(g.ids[i]); return esc(p ? p.name : g.names[i]); };
const gameRow = g => `<div class="event"><span class="badge" style="--c:${g.winner < 0 ? '#A9B4C8' : g.colors[g.winner]}">${g.winner < 0 ? '=' : glyph('monarch')}</span>
      <div><span class="title">${g.winner < 0 ? 'Empate' : seatName(g, g.winner) + ' venceu'}</span><small>${when(g)}</small></div>
      <span class="tools">${g.song ? `<button class="flip" data-song="${g.id}" aria-label="Ler a balada">${icon('scroll')}</button>` : ''}<button class="flip" data-game="${g.id}" aria-label="Apagar partida">${icon('trash')}</button></span></div>`;
function balladPage(id, back) {
  const g = Grupo.games[id], list = g.names.map((_, i) => seatName(g, i));
  screen({ title: 'A balada', mark: 'scroll', tint: g.winner < 0 ? TINT.paper : g.colors[g.winner], note: when(g), back, body: `${Balada.html(g.song, list, g.colors)}<div class="legend">${g.lives.map((v, i) => `<span style="--c:${g.colors[i]}">${list[i]} <b>${String(v).replace('-', '−')}</b></span>`).join('')}</div>` });
}
function historyPage(erased = null) {
  Grupo.fresh(); const titles = epithets(Grupo);
  const list = Grupo.list(), rank = Grupo.roster().filter(p => p.games).sort((a, b) => b.wins - a.wins || a.games - b.games);
  const known = list.filter(g => g.starter !== null && g.winner >= 0);
  const avg = list.length ? list.reduce((a, g) => a + g.ms, 0) / list.length : 0;
  const spaces = [...Grupos.ids, ...(Grupos.all.local.list().length || !Grupos.ids.length || Grupo.id === 'local' ? ['local'] : [])];
  const pickSpace = spaces.length > 1 ? `<div class="friends">${spaces.map(id => `<button class="plain" data-space="${id}" aria-pressed="${id === Grupo.id}">${esc(Grupos.all[id].title())}</button>`).join('')}</div>` : '';
  const body = pickSpace + (!list.length ? '<p>Nenhuma partida salva. Toque na lira e em Encerrar para guardar um resultado.</p>' :
    `<div class="stats"><div><b>${list.length}</b>${list.length > 1 ? 'partidas' : 'partida'}</div><div><b>${duration(avg)}</b>em média</div>
      <div><b>${known.length ? Math.round(100 * known.filter(g => g.winner === g.starter).length / known.length) + '%' : '–'}</b>quem começou venceu</div></div>
    <h2>Vitórias</h2>${rank.length ? `<div class="group">${rank.map(p => `<button class="line rank" data-who="${p.id}" style="--c:${p.color}"><span>${esc(p.name)}${titles[p.id] ? `<small>${titles[p.id].title}</small>` : ''}</span><i><u style="width:${100 * p.wins / p.games}%"></u></i><b>${p.wins}/${p.games}</b>${icon('go')}</button>`).join('')}</div>` : `<p>${Grupo.sync.code ? 'Dê nome aos jogadores, em Ajustes, para acompanhar as vitórias de cada um.' : 'Aqui aparecem só os jogadores cadastrados na lista.'}</p>`}
    <h2>Partidas</h2>${list.map(gameRow).reverse().join('')}`);
  screen({ title: 'Histórico', note: Grupo.sync.code ? `Todas as partidas de ${esc(Grupo.title())}` : Grupos.ids.length ? 'Só neste aparelho' : '', back: goUp, body, foot: erased ? toast('Partida apagada') : '' }, b => {
    if (b.dataset.space) { Grupos.use(b.dataset.space); return historyPage(); }
    if (b.dataset.who) return playerPage(b.dataset.who, () => historyPage());
    if (b.dataset.song) return balladPage(b.dataset.song, () => historyPage());
    if (b.dataset.act === 'restore') { Grupo.drop(erased, false); return historyPage(); }
    Grupo.drop(b.dataset.game); historyPage(b.dataset.game);
  });
}

/* ---------- Jogador recorrente: o retrospecto de cada um ---------- */
const palette = (now, attr) => `<div class="palette">${PALETTE.map((c, k) => `<button ${attr}="${k}" style="--c:${c}" aria-label="${COLOR_NAMES[k]}" aria-pressed="${c === now}"></button>`).join('')}</div>`;
function playerPage(id, back, { colors = false, msg = '' } = {}) {
  const p = Grupo.real(id), s = Grupo.stats()[p.id] || { games: 0, wins: 0, ms: 0, best: 0, foes: {} };
  const me = (Grupo.me() || {}).id === p.id, boss = Grupo.manages(), edits = me || boss;
  const foes = Object.entries(s.foes).map(([k, f]) => ({ ...Grupo.people[k], ...f })).filter(f => !f.gone).sort((a, b) => b.games - a.games);
  const mine = Grupo.list().filter(g => g.ids.some(x => x && (Grupo.real(x) || {}).id === p.id)), fame = epithets(Grupo)[p.id];
  const el = screen({ title: me ? 'Meu perfil' : 'Jogador', tint: p.color, upright: true, back, body: `<div class="person"><button class="swatch" data-act="colors" style="--c:${p.color}" aria-label="Cor" aria-expanded="${colors}" ${edits ? '' : 'disabled'}></button><input maxlength="12" value="${esc(p.name)}" aria-label="Nome" ${edits ? '' : 'readonly'} autocomplete="off" autocorrect="off" enterkeyhint="done"></div>
    ${colors ? palette(p.color, 'data-paint') : ''}${msg ? `<p role="status">${msg}</p>` : ''}
    ${fame ? `<div class="fame"><b>${fame.title}</b><small>${fame.why}</small></div>` : ''}
    ${edits ? `<div class="group"><button class="line" data-act="tune">${icon('note').replace('"ic"', '"ic lead"')}<span>Tema</span>${p.tune ? miniTune(p.tune, p.color) : '<em>Compor</em>'}${icon('go')}</button></div>` : ''}
    <div class="stats"><div><b>${s.games}</b>${s.games === 1 ? 'partida' : 'partidas'}</div><div><b>${s.wins}</b>${s.wins === 1 ? 'vitória' : 'vitórias'}</div><div><b>${s.games ? Math.round(100 * s.wins / s.games) + '%' : '–'}</b>de vitórias</div>
      <div><b>${s.best}</b>${s.best === 1 ? 'vitória seguida' : 'vitórias seguidas'}</div><div><b>${s.games ? duration(s.ms / s.games) : '–'}</b>por partida</div><div><b>${s.games ? duration(s.ms) : '–'}</b>de jogo</div></div>
    ${foes.length ? `<h2>Contra cada um</h2><div class="group">${foes.map(f => `<div class="line"><u class="dot" style="background:${f.color}"></u><span>${esc(f.name)}<small>${f.games} ${f.games > 1 ? 'partidas juntos' : 'partida juntos'}</small></span><em>venceu ${f.beat}, perdeu ${f.lost}</em></div>`).join('')}</div>` : ''}
    ${mine.length ? `<h2>Partidas</h2>${mine.map(gameRow).reverse().join('').replace(/<button class="flip" data-game.*?<\/button>/gs, '')}` : ''}`,
    foot: me ? '<button class="wide dark" data-act="swap">Este não sou eu</button>' : boss ? `<button class="wide dark" data-act="merge">Unir com outro jogador</button><button class="wide dark" data-act="hide" data-sure="Toque de novo para tirar">Tirar da lista</button>` : '' }, b => {
    const act = b.dataset.act;
    if (b.dataset.paint) { Grupo.edit(p.id, { color: PALETTE[+b.dataset.paint] }); return playerPage(p.id, back); }
    if (act === 'colors') return playerPage(p.id, back, { colors: !colors });
    if (act === 'tune') return themePage(p.id, () => playerPage(p.id, back));
    if (b.dataset.song) return balladPage(b.dataset.song, () => playerPage(p.id, back));
    if (act === 'swap') return whoPage(() => settings());
    if (act === 'merge') return mergePage([p.id], p.id, () => playerPage(p.id, back));
    Grupo.edit(p.id, { gone: true }); back();
  });
  const input = $('input', el);
  input.onchange = () => {
    const to = input.value.trim(), other = to && Grupo.find(to); if (!to || to === p.name) { input.value = p.name; return; }
    if (other && other.id !== p.id) return boss ? mergePage([p.id, other.id], other.id, () => playerPage(p.id, back)) : playerPage(p.id, back, { msg: `Já existe ${esc(other.name)} no grupo. Se é a mesma pessoa, peça ao criador para unir os dois.` });
    renameSeats(p.name, to); Grupo.edit(p.id, { name: to }); playerPage(p.id, back);
  };
  input.onkeydown = e => { if (e.key === 'Enter') input.blur(); };
}
function renameSeats(from, to) { if (Grupo.id !== matchSpace()) return; cfg.players.forEach(q => { if (Grupo.key(q.name) === Grupo.key(from)) q.name = to; }); saveCfg(); update(); }

/* ---------- Quem é você: ao entrar num grupo ou abrir o perfil pela primeira vez ---------- */
function whoPage(done, { typed = '', hue = null, msg = '' } = {}) {
  const list = Grupo.roster(), used = list.map(p => p.color);
  const other = !typed && !hue && Grupos.mine(); // nome e cor de outro grupo já vêm preenchidos
  if (other && !Grupo.find(other.name)) { typed = other.name; if (!used.includes(other.color)) hue = other.color; }
  hue = hue || PALETTE.find(c => !used.includes(c)) || PALETTE[0];
  const el = screen({ title: 'Quem é você?', upright: true, tint: TINT.paper, exit: done, body: `${list.length ? `<p>Toque no seu nome, se ele já estiver aqui.</p><div class="friends">${list.map(p => `<button data-am="${p.id}" style="--c:${p.color}">${esc(p.name)}</button>`).join('')}</div>` : '<p>Seu nome e sua cor aparecem para todos do grupo.</p>'}
    <h2>${list.length ? 'Não estou na lista' : 'Seu nome'}</h2><div class="person"><span class="swatch" style="--c:${hue}"></span><input maxlength="12" value="${esc(typed)}" placeholder="Nome" aria-label="Seu nome" autocomplete="off" autocorrect="off" enterkeyhint="done"></div>
    ${msg ? `<p role="status">${msg}</p>` : ''}${palette(hue, 'data-paint')}`,
    foot: '<button class="wide" data-act="ok">Pronto</button><button class="wide dark" data-act="skip">Agora não</button>' }, b => {
    const name = $('input', el).value.trim();
    if (b.dataset.paint) return whoPage(done, { typed: name, hue: PALETTE[+b.dataset.paint] });
    if (b.dataset.act === 'skip') return done();
    if (b.dataset.am) { Grupo.setMe(b.dataset.am); return done(); }
    if (!name || /^jogador \d$/i.test(name)) return whoPage(done, { hue, msg: 'Escreva o seu nome.' });
    const same = Grupo.find(name);
    if (same) return whoPage(done, { typed: name, hue, msg: `${esc(same.name)} já está na lista. Se é você, toque no nome. Se não, use outro.` });
    const id = Grupo.byName(name, hue); Grupo.edit(id, { name, color: hue }); Grupo.setMe(id); done();
  });
  $('input', el).onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
}

/* ---------- Novo jogador: deixa a lista pronta antes de jogar ---------- */
function addPage(back, { typed = '', hue = null, msg = '' } = {}) {
  const list = Grupo.roster(), used = list.map(p => p.color);
  hue = hue || PALETTE.find(c => !used.includes(c)) || PALETTE[list.length % PALETTE.length];
  const el = screen({ title: 'Novo jogador', upright: true, tint: TINT.paper, back, body: `<div class="person"><span class="swatch" style="--c:${hue}"></span><input maxlength="12" value="${esc(typed)}" placeholder="Nome" aria-label="Nome do jogador" autocomplete="off" autocorrect="off" enterkeyhint="done"></div>
    ${palette(hue, 'data-paint')}${msg ? `<p role="status">${msg}</p>` : ''}
    ${list.length ? `<h2>Já na lista</h2><div class="friends">${list.map(p => `<button data-who="${p.id}" style="--c:${p.color}">${esc(p.name)}</button>`).join('')}</div>` : ''}`,
    foot: '<button class="wide" data-act="add">Adicionar</button>' }, b => {
    const name = $('input', el).value.trim();
    if (b.dataset.paint) return addPage(back, { typed: name, hue: PALETTE[+b.dataset.paint] });
    if (b.dataset.who) return playerPage(b.dataset.who, () => addPage(back));
    add(name);
  });
  const input = $('input', el), add = name => {
    const again = o => { addPage(back, o); $('.page input', layer).focus(); }; // segue pronto para o próximo nome
    if (!name || /^jogador \d$/i.test(name)) return again({ hue, msg: 'Escreva o nome.' });
    const other = Grupo.find(name); if (other) return again({ typed: name, hue, msg: `${esc(other.name)} já está na lista.` });
    const id = Grupo.byName(name, hue), p = Grupo.people[id];
    Grupo.edit(id, p.name === name ? { color: hue } : {}); again({ msg: `${esc(p.name)} na lista.` });
  };
  input.onkeydown = e => { if (e.key === 'Enter') add(input.value.trim()); };
}

/* ---------- Unir quem foi cadastrado duas vezes ---------- */
function mergePage(pick, keep, back, undo = null) {
  const list = Grupo.roster(), names = pick.map(id => esc(Grupo.people[id].name)), clash = pick.length > 1 && Grupo.clash(pick);
  if (!pick.includes(keep)) keep = pick[0];
  screen({ title: 'Unir jogadores', upright: true, tint: TINT.paper, back, body: `<p>Toque nos nomes que são da mesma pessoa. As partidas e vitórias são somadas.</p>
    <div class="friends">${list.map(p => `<button data-pick="${p.id}" style="--c:${p.color}" aria-pressed="${pick.includes(p.id)}">${esc(p.name)}</button>`).join('')}</div>
    ${clash ? `<p role="status">${names.slice(0, -1).join(', ')} e ${names[names.length - 1]} já jogaram a mesma partida, então não podem ser a mesma pessoa.</p>` : pick.length > 1 ? `<h2>Qual nome fica?</h2><div class="group" role="radiogroup">${pick.map((id, k) => `<button class="line" role="radio" aria-checked="${id === keep}" data-keep="${id}"><u class="dot" style="background:${Grupo.people[id].color}"></u><span>${names[k]}</span>${id === keep ? icon('check') : ''}</button>`).join('')}</div>` : ''}`,
    foot: undo ? toast('Jogadores unidos') : `<button class="wide" data-act="merge" ${pick.length < 2 || clash ? 'disabled' : ''}>${pick.length < 2 ? 'Escolha dois ou mais' : `Unir ${pick.length} jogadores`}</button>` }, b => {
    const d = b.dataset;
    if (d.act === 'restore') { Grupo.undoMerge(undo); return mergePage([], null, back); }
    if (d.pick) return mergePage(pick.includes(d.pick) ? pick.filter(x => x !== d.pick) : [...pick, d.pick], keep, back);
    if (d.keep) return mergePage(pick, d.keep, back);
    const others = pick.filter(x => x !== keep), to = Grupo.people[keep].name;
    others.forEach(x => renameSeats(Grupo.people[x].name, to));
    mergePage([], null, back, Grupo.merge(keep, others));
  });
}

/* ---------- Grupos: os mesmos jogadores e partidas em vários aparelhos ---------- */
const linkRow = (attr, label, note = '', color = '', end = 'go') => `<button class="line" ${attr}>${color ? `<u class="dot" style="background:${color}"></u>` : ''}<span>${label}</span><em>${note}</em>${icon(end)}</button>`;
const people = n => `${n} ${n === 1 ? 'jogador' : 'jogadores'}`;
const failed = e => e.status === 404 ? 'Não achei esse grupo. Confira o código.' : e.status ? 'Não deu certo. Tente de novo.' : 'Sem internet agora.';
// Depois de criar ou entrar: quem é você, e então a página do grupo
const goUp = () => settings();
function welcome(id) {
  Grupos.use(id);
  if (opening) chooseSpace(id); // quem cria ou entra antes de jogar quer jogar nele
  if (Grupo.me()) groupPage(); else whoPage(() => { Grupos.use(id); groupPage(); }); }
function groupsPage({ msg = '', typed = '', busy = false } = {}) {
  const el = screen({ title: 'Grupos', upright: true, tint: TINT.paper, back: goUp, body: `${Grupos.ids.length ? `<div class="group">${Grupos.ids.map(id => linkRow(`data-open="${id}"`, esc(Grupos.all[id].title()), people(Grupos.all[id].roster().length))).join('')}</div>` :
      '<p>Com um grupo, jogadores, partidas e vitórias ficam iguais nos celulares de todos. Dá para ter vários: um para cada turma.</p>'}
      <h2>Entrar num grupo</h2><div class="person"><input maxlength="16" value="${esc(typed)}" placeholder="Código de 12 letras" aria-label="Código do grupo" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="partner" data-act="join" aria-pressed="true" ${busy ? 'disabled' : ''}>Entrar</button></div>${msg ? `<p role="status">${msg}</p>` : ''}`,
    foot: '<button class="wide" data-act="create">Criar um grupo</button>' }, async b => {
    if (b.dataset.open) { Grupos.use(b.dataset.open); Grupo.fresh(); return Grupo.me() ? groupPage() : welcome(Grupo.id); }
    if (b.dataset.act === 'create') return createPage();
    const code = $('input', el).value;
    groupsPage({ typed: code, busy: true, msg: 'Um instante…' });
    try { const g = await Grupos.join(code); welcome(g.id); } catch (e) { groupsPage({ typed: code, msg: failed(e) }); }
  });
  $('input', el).onkeydown = e => { if (e.key === 'Enter') $('[data-act=join]', el).click(); };
}
function createPage({ msg = '', typed = '', busy = false } = {}) {
  const el = screen({ title: 'Novo grupo', upright: true, tint: TINT.paper, back: () => groupsPage(), body: `<div class="person"><input maxlength="20" value="${esc(typed)}" placeholder="Nome, como Quinta do Magic" aria-label="Nome do grupo" autocomplete="off" autocorrect="off" enterkeyhint="done"></div>${msg ? `<p role="status">${msg}</p>` : ''}
      <p>O grupo começa vazio. Depois, envie o código para quem joga com você.</p>`,
    foot: `<button class="wide" data-act="make" ${busy ? 'disabled' : ''}>${busy ? 'Um instante…' : 'Criar'}</button>` }, async () => {
    const title = $('input', el).value.trim();
    if (!title) return createPage({ msg: 'Dê um nome ao grupo.' });
    createPage({ typed: title, busy: true });
    try { const g = await Grupos.create(title); welcome(g.id); } catch (e) { createPage({ typed: title, msg: failed(e) }); }
  });
  $('input', el).onkeydown = e => { if (e.key === 'Enter') $('[data-act=make]', el).click(); };
}
let told = { msg: '', t: 0 }; // o aviso continua na tela enquanto a sincronização redesenha a página
function groupPage(msg = '') {
  if (msg) told = { msg, t: Date.now() }; else if (Date.now() - told.t < 6000) msg = told.msg;
  const g = Grupo, code = g.sync.code; if (!code) return groupsPage();
  const busy = g.status === 'busy', left = Object.keys(g.sync.dirty).length, me = g.me(), list = g.roster(), boss = g.isOwner(), loose = Grupos.all.local.list().length;
  const now = { ok: 'Tudo sincronizado.', busy: 'Sincronizando…', wait: 'Aguardando.', offline: `Sem internet. ${left ? 'O que falta será enviado depois.' : ''}`, error: 'A sincronização falhou. Tente de novo.' }[g.status];
  const el = screen({ title: 'Grupo', upright: true, tint: TINT.paper, back: () => groupsPage(), body: `<div class="person"><input maxlength="20" value="${esc(g.title())}" aria-label="Nome do grupo" ${boss ? '' : 'readonly'} autocomplete="off" autocorrect="off" enterkeyhint="done"></div>
      <div class="code">${g.pretty(code)}</div><p class="turnLine">${msg || now}</p>
      ${me ? '' : `<div class="group">${linkRow('data-act="who"', 'Dizer quem sou eu')}</div>`}
      <h2>Jogadores</h2><div class="group">${list.map(p => linkRow(`data-who="${p.id}"`, esc(p.name), [me && p.id === me.id ? 'você' : '', p.owner ? 'criador' : ''].filter(Boolean).join(', '), p.color)).join('')}${linkRow('data-act="new"', 'Adicionar jogador', '', '', 'plus')}</div>
      ${boss && list.length > 1 ? `<div class="group">${linkRow('data-act="merge"', 'Unir jogadores repetidos')}</div>` : !g.hasOwner() ? `<div class="group">${linkRow('data-act="own"', 'Fui eu que criei o grupo')}</div>` : ''}
      ${boss && loose ? `<div class="group">${linkRow('data-act="bring" data-sure="Toque de novo para trazer"', `Trazer ${loose} ${loose > 1 ? 'partidas' : 'partida'} sem grupo`)}</div>` : ''}
      <div class="group">${linkRow(`data-act="sync" ${busy ? 'disabled' : ''}`, 'Sincronizar agora')}${linkRow('data-act="leave" data-sure="Toque de novo para sair"', 'Sair do grupo')}</div>
      <p>Quem tem o código entra no grupo e vê os jogadores e as partidas.</p>`,
    foot: `<button class="wide" data-act="share">${navigator.share ? 'Enviar código' : 'Copiar código'}</button>` }, async b => {
    const act = b.dataset.act, home = () => { Grupos.use(g.id); groupPage(); };
    if (b.dataset.who) return playerPage(b.dataset.who, home);
    if (act === 'who') return whoPage(home);
    if (act === 'new') return addPage(home);
    if (act === 'merge') return mergePage([], null, home);
    if (act === 'bring') { g.bring(Grupos.all.local); return groupPage('Partidas trazidas para o grupo.'); }
    if (act === 'own') { g.sync.made = true; if (me) g.setMe(me.id); g.store(); return groupPage(); }
    if (act === 'share') {
      const text = g.pretty(code);
      try { if (navigator.share) await navigator.share({ text: `Código do grupo ${g.title()} no Bardo: ${text}` }); else { await navigator.clipboard.writeText(text); groupPage('Código copiado.'); } } catch (e) { /* a pessoa desistiu */ }
      return;
    }
    if (act === 'sync') return g.run();
    if (act === 'leave') {
      if (Object.keys(g.sync.dirty).length) { await g.run(); if (Object.keys(g.sync.dirty).length) return groupPage('Há dados que ainda não foram enviados. Conecte-se à internet antes de sair.'); }
      Grupos.leave(g.id); save(); return groupsPage();
    }
  });
  const big = $('.code', el); // letras largas (M, W) não podem estourar a largura
  for (let f = parseFloat(getComputedStyle(big).fontSize); big.scrollWidth > big.clientWidth && f > 14; f--) big.style.fontSize = f - 1 + 'px';
  const input = $('input', el);
  input.onchange = () => { const to = input.value.trim(); if (to && to !== g.title()) g.rename(to); else input.value = g.title(); };
  input.onkeydown = e => { if (e.key === 'Enter') input.blur(); };
}
Space.onChange = (news, g) => {
  const at = ($('.page', layer) || { dataset: {} }).dataset.key, typing = document.activeElement.tagName === 'INPUT' || $('.danger', layer); // não interrompe quem digita ou confirma
  if (typing) return;
  if (at === 'Grupos' && news) return groupsPage();
  if (g !== Grupo) return;
  if (at === 'Grupo') groupPage();
  else if (news && at === 'Histórico') historyPage();
  else if (news && at === 'Bardo') homePage();
  else if (news && at === 'Jogadores' && editing === null) settings('nomes');
};

/* ---------- Sentar jogadores: um toque ocupa o primeiro lugar sem nome, outro toque libera ---------- */
const seatOf = p => cfg.players.findIndex((q, i) => i < state.count && Grupo.key(q.name) === Grupo.key(p.name));
const freeSeat = () => cfg.players.findIndex((q, i) => i < state.count && !q.name.trim());
function seatChips() {
  const list = Grupo.roster(), free = freeSeat();
  return `<div class="friends">${list.map(p => `<button data-friend="${p.id}" style="--c:${p.color}" aria-pressed="${seatOf(p) >= 0}" ${seatOf(p) < 0 && free < 0 ? 'disabled' : ''}>${esc(p.name)}</button>`).join('')}<button class="fresh" data-act="new">${icon('plus')}Novo jogador</button></div>
      ${list.length ? `<p>${free < 0 ? 'Mesa completa. Toque em alguém para liberar o lugar.' : 'Toque para sentar no próximo lugar livre.'}</p>` : ''}`;
}
function toggleSeat(id) {
  const p = Grupo.people[id], at = seatOf(p), free = freeSeat();
  if (at >= 0) cfg.players[at].name = '';
  else if (free >= 0) {
    const other = cfg.players.find(q => q.color === p.color); // cor em uso: os dois trocam
    if (other) other.color = color(free);
    Object.assign(cfg.players[free], { name: p.name, color: p.color }); build();
  }
  saveCfg(); update();
}

/* ---------- Abertura: a mesa, quem joga e as regras, antes de começar. Todo fim de partida volta para cá ---------- */
const spaceChips = () => !Grupos.ids.length ? '' : `<div class="friends" role="group" aria-label="Grupo da partida">${[...Grupos.ids, 'local'].map(id => `<button class="plain" data-space="${id}" aria-pressed="${id === matchSpace()}">${esc(Grupos.all[id].title())}</button>`).join('')}</div>`;
function chooseSpace(id) {
  if (id === matchSpace()) return;
  state.space = id; Grupos.use(id);
  if (!state.events.length) cfg.players.forEach(q => { if (!Grupo.find(q.name)) q.name = ''; }); // outra turma: os lugares voltam a Jogador 1, 2…
  save(); saveCfg(); update();
}
const tableList = () => `<div class="tables">${LAYOUTS[state.count].map((l, k) => `<button data-layout="${k}" aria-pressed="${l === currentLayout()}">
      <span class="mini" style="grid-template-rows:${l.rows}">${l.seats.map((s, i) => `<span style="${seatStyle(s)};--c:${color(i)}"><b style="transform:rotate(${s[4]}deg)">${state.start}</b></span>`).join('')}</span>${l.name}</button>`).join('')}</div>`;
let opening = false; // tela de abertura: ainda não há partida
function homePage() {
  Grupos.use(matchSpace()); Grupo.fresh();
  const who = Grupos.ids.length || Grupo.roster().length;
  const el = screen({ title: 'Bardo', mark: 'dice', upright: true, body: `${paused ? pausedCard('Partida em aberto') : ''}<h2>Mesa</h2><div class="seg" style="--n:5" role="group" aria-label="Quantos jogadores">${[2, 3, 4, 5, 6].map(n => `<button data-count="${n}" aria-pressed="${n === state.count}">${n}</button>`).join('')}</div>
      ${tableList()}
      <h2>Quem joga</h2>${spaceChips()}
      ${who && (Grupo.sync.code || Grupo.roster().length) ? seatChips() : Grupos.ids.length ? '<p>Jogadores avulsos. O resultado fica só neste aparelho.</p>' : ''}
      <div class="group">${linkRow('data-act="seats"', 'Nomes e cores', `<span class="hues">${cfg.players.slice(0, state.count).map(p => `<u style="background:${p.color}"></u>`).join('')}</span>`)}</div>
      <h2>Vida inicial</h2><div class="amount"><button data-life="-1" aria-label="Menos vida">−</button><output aria-live="polite">${cfg.life}</output><button data-life="1" aria-label="Mais vida">+</button></div>
      <div class="group">${goRow('turnos', 'Turnos e tempo', titleOf(TURNS, cfg.turnMode), 'clock')}${switchRow('draw', 'Rolar para começar', 'Um d20 por jogador, o maior começa', 'start')}</div>
`,
    foot: paused ? '<button class="wide" data-act="resume">Continuar partida</button><button class="wide dark" data-act="start">Criar outra</button>' : '<button class="wide" data-act="start">Criar partida</button>' }, b => {
    const d = b.dataset;
    if (d.act === 'resume') return resume();
    if (d.act === 'start') return paused ? askPaused() : launch();
    if (d.act === 'seats') return settings('nomes');
    if (d.to) return goTo(d.to);
    if (d.toggle) { cfg[d.toggle] = !cfg[d.toggle]; saveCfg(); }
    if (d.act === 'new') return addPage(() => { Grupos.use(matchSpace()); homePage(); });
    if (d.space) chooseSpace(d.space);
    if (d.count && +d.count !== state.count) return startGame(+d.count, homePage);
    if (d.layout) { cfg.layout[state.count] = +d.layout; build(); saveCfg(); }
    if (d.life) { if (held) return; setLife(cfg.life + +d.life); }
    if (d.friend) toggleSeat(d.friend);
    homePage();
  });
  // Toque muda de 1 em 1; segurar anda de 5 em 5
  let timer = 0, held = false;
  const setLife = v => { cfg.life = state.start = Math.max(1, Math.min(999, v)); saveCfg(); save(); update(); $('.amount output', el).textContent = cfg.life; };
  const stop = () => { clearInterval(timer); if (held) setTimeout(homePage, 0); };
  el.querySelectorAll('[data-life]').forEach(b => {
    const dir = +b.dataset.life;
    b.onpointerdown = () => { held = false; clearInterval(timer); timer = setTimeout(() => { held = true; const step = () => setLife(dir > 0 ? Math.floor(cfg.life / 5) * 5 + 5 : Math.ceil(cfg.life / 5) * 5 - 5); step(); timer = setInterval(step, 160); }, 420); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = stop;
  });
  el.classList.add('setup');
  el.classList.add('home'); $('.from', el).innerHTML = $('svg', menuBtn).outerHTML;
  $('.exit', el).outerHTML = `<button class="nav gear" data-to="lista" aria-label="Ajustes">${icon('gear')}</button>`; // na abertura não há mesa para onde voltar
}
/* ---------- Partida em aberto ----------
   Uma partida abandonada nunca some: fica guardada, com os nomes, as cores e o formato dela, até a pessoa decidir */
const PAUSED_KEY = 'bardo.paused', IDLE = 3 * 36e5; // depois de 3 horas parada, a abertura pergunta antes de seguir
let paused = read(PAUSED_KEY), draft = null; // draft: a partida nova que espera a antiga ser salva
const lastTime = s => s.events.length ? s.events[s.events.length - 1].t : s.startedAt;
const snapshot = () => ({ state, players: cfg.players.map(p => ({ ...p })), layout: { ...cfg.layout }, turnMode: cfg.turnMode, lives: totals().map(p => p.life), ms: lastTime(state) - began() });
function keepPaused(p) { paused = p; try { if (p) localStorage.setItem(PAUSED_KEY, JSON.stringify(p)); else localStorage.removeItem(PAUSED_KEY); } catch (e) { /* segue em memória */ } }
function bring(p) { state = p.state; Object.assign(cfg, { players: p.players, layout: p.layout, turnMode: p.turnMode }); saveCfg(); save(); tune(); build(); }
function skipIdle() { // o tempo parado não conta como tempo de jogo
  const gap = Date.now() - lastTime(state);
  state.events.forEach(e => { e.t += gap; }); if (state.began) state.began += gap; state.startedAt += gap; state.live = true; save();
}
function resume() {
  bring(paused); skipIdle(); keepPaused(null); opening = false; toTable();
}
const whenLeft = t => { const day = d => new Date(d).setHours(0, 0, 0, 0), n = Math.round((day(Date.now()) - day(t)) / 864e5); return `${n === 0 ? 'Hoje' : n === 1 ? 'Ontem' : new Date(t).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}, ${new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`; };
const pausedCard = title => `<div class="paused">${title ? `<b>${title}</b>` : ''}<small>${whenLeft(lastTime(paused.state))}, ${duration(paused.ms)} de jogo</small><div class="legend">${paused.lives.map((v, i) => `<span style="--c:${paused.players[i].color}">${esc(paused.players[i].name.trim() || 'Jogador ' + (i + 1))} <b>${String(v).replace('-', '−')}</b></span>`).join('')}</div></div>`;
function launch() { opening = false; state.live = true; state.waiting = cfg.draw; state.startedAt = Date.now(); save(); toTable(); }
function askPaused() {
  screen({ title: 'Partida em aberto', upright: true, tint: TINT.dice, back: homePage, body: `${pausedCard()}<p>Antes de começar outra, salve o resultado desta ou descarte.</p>`,
    foot: `<button class="wide" data-act="save">Salvar o resultado</button><button class="wide dark" data-act="drop" data-sure="Toque de novo para descartar">Descartar</button>` }, b => {
    if (b.dataset.act === 'drop') { keepPaused(null); return launch(); }
    const next = snapshot(); bring(paused); keepPaused(null); opening = false;
    draft = next; finishPage(alive().length === 1 ? alive()[0] : null);
  });
}
// Abre direto na mesa se a partida está rolando; senão, na abertura
function begin() {
  if (opening || draft) return;
  const done = state.result && state.result.at === state.events.length, idle = Date.now() - lastTime(state) > IDLE;
  if (!done && !idle && (state.events.length || state.live)) return;
  if (state.events.length && !done) keepPaused(snapshot());
  goHome();
}
function goHome() { opening = true; dropFate(); startGame(state.count, homePage); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') begin(); }); // o app pode ter ficado aberto de um dia para o outro

/* ---------- Ajustes ---------- */
let editing = null; // jogador com a paleta aberta
const HOLD = [[0, 'Nada', ''], [5, 'De 5 em 5', ''], [10, 'De 10 em 10', '']];
const ZEROS = [['dim', 'Discretos', 'Só um ponto na cor do oponente'], ['show', 'Com número', 'Todos os zeros à vista'], ['hide', 'Ocultos', 'Aparecem quando saem do zero']];
const TURNS = [['off', 'Desligado', 'Ninguém precisa passar a vez'], ['count', 'Só passar', 'Conta as rodadas, sem relógio'], ['up', 'Cronômetro', 'Tempo do turno atual'], ['down', 'Regressivo', 'Limite de tempo por turno'], ['total', 'Tempo total', 'Soma de cada jogador na partida']];
const titleOf = (list, v) => list.find(o => o[0] === v)[1];

const goRow = (to, label, value, ic) => `<button class="line" data-to="${to}">${ic ? icon(ic).replace('"ic"', '"ic lead"') : ''}<span>${label}</span><em>${value}</em>${icon('go')}</button>`;
const switchRow = (key, label, note, ic) => `<button class="line" role="switch" aria-checked="${cfg[key]}" data-toggle="${key}">${ic ? icon(ic).replace('"ic"', '"ic lead"') : ''}<span>${label}${note ? `<small>${note}</small>` : ''}</span><i class="switch"></i></button>`;
function moreRows() {
  const n = Grupo.list().length, me = Grupo.me();
  return (Grupo.sync.code ? goRow('perfil', 'Meu perfil', me ? esc(me.name) : 'Escolher', 'person') : '') + goRow('grupos', 'Grupos', Grupos.ids.length > 1 ? `${Grupos.ids.length} grupos` : Grupos.ids.length ? esc(Grupos.all[Grupos.ids[0]].title()) : 'Nenhum', 'people')
    + goRow('historico', 'Histórico', n ? `${n} ${n > 1 ? 'partidas' : 'partida'}` : 'Vazio', 'hist');
}
function goTo(to) {
  if (to === 'ajuda') return Ajuda.open();
  if (to === 'historico') return historyPage();
  if (to === 'grupos') return groupsPage();
  if (to === 'perfil') return Grupo.me() ? playerPage(Grupo.me().id, goUp) : whoPage(goUp);
  settings(to);
}
function settings(where = 'lista') {
  if (['lista', 'nomes'].includes(where)) Grupos.use(matchSpace());
  if (where === 'nomes') Grupo.fresh();
  const go = goRow, toggle = switchRow;
  const choose = (key, list) => `<div class="group" role="radiogroup">${list.map(([v, t, n]) =>
    `<button class="line" role="radio" aria-checked="${cfg[key] === v || (key === 'menuTo' && faced[0] === v)}" data-set="${key}" data-v="${v}"><span>${t}${n ? `<small>${n}</small>` : ''}</span>${cfg[key] === v || (key === 'menuTo' && faced[0] === v) ? icon('check') : ''}</button>`).join('')}</div>`;
  const seg = (attr, list, on) => `<div class="seg" style="--n:${list.length}">${list.map(n => `<button ${attr} data-v="${n}" aria-pressed="${n === on}">${n}</button>`).join('')}</div>`;
  const dots = cfg.players.slice(0, state.count).map(p => `<u style="background:${p.color}"></u>`).join('');

  const facing = [[-1, 'Não girar', ''], ...panels.map((_, i) => [i, name(i), ''])];
  const faced = facing.find(f => f[0] === cfg.menuTo) || facing[0];
  const pages = {
    menu: () => ['Menu virado para', '<p>A lira e as telas do menu abrem viradas para o lugar escolhido.</p>' + choose('menuTo', facing)],
    lista: () => ['Ajustes', [
      ...(opening ? [] : [['Esta partida', 'dice', go('mesa', 'Formato da mesa', currentLayout().name, 'table') + go('nomes', 'Jogadores', dots, 'people') + go('turnos', 'Turnos e tempo', titleOf(TURNS, cfg.turnMode), 'clock')]]),
      ['Grupos e histórico', 'paper', moreRows()],
      ['Na mesa', 'start', toggle('cord', 'Pauta', 'Uma corda por jogador, com cada jogada', 'staff') + toggle('askOut', 'Perguntar ao eliminar', 'Vida, veneno ou 21 de comandante', 'skull') + go('segurar', 'Segurar + ou −', titleOf(HOLD, cfg.hold), 'finger') + go('zeros', 'Contadores zerados', titleOf(ZEROS, cfg.zeros), 'zeros')],
      ['Aplicativo', 'time', go('som', 'Som', cfg.sound ? cfg.scale === 'auto' ? 'Escala sorteada' : SCALES[cfg.scale].name : 'Desligado', 'sound') + go('menu', 'Menu virado para', faced[1], 'turn') + go('ajuda', 'Como usar', '', 'help')]
    ].map(([t, c, rows]) => `<h2 style="--a:${TINT[c]}">${t}</h2><div class="group" style="--a:${TINT[c]}">${rows}</div>`).join('') + `<p class="turnLine">Bardo, versão ${VERSION}</p>`],
    mesa: () => ['Formato da mesa', `${tableList()}<p>Para mudar o número de jogadores ou a vida inicial, comece outra partida.</p>`],
    nomes: () => ['Jogadores', `${Grupos.ids.length && !opening ? `<h2>Grupo da partida</h2>${spaceChips()}<h2>Lugares</h2>` : ''}<p>Toque na cor para trocar.</p>${Array.from({ length: state.count }, (_, i) => `<div class="person"><button class="swatch" data-edit="${i}" style="--c:${color(i)}" aria-label="Cor de ${name(i)}" aria-expanded="${editing === i}"></button>
      <input data-name="${i}" maxlength="12" value="${esc(cfg.players[i].name)}" placeholder="Jogador ${i + 1}" aria-label="Nome do jogador ${i + 1}" autocomplete="off" autocorrect="off" enterkeyhint="done"></div>
      ${editing === i ? `<div class="palette">${PALETTE.map((c, k) => `<button data-color="${k}" style="--c:${c}" aria-label="${COLOR_NAMES[k]}" aria-pressed="${c === color(i)}"></button>`).join('')}</div>` : ''}`).join('')}<h2>Escolher da lista</h2>${seatChips()}`],
    turnos: () => ['Turnos e tempo', choose('turnMode', TURNS) + (cfg.turnMode === 'down' ? `<h2>Minutos por turno</h2>${seg('data-set="turnMin"', [2, 3, 5, 8, 10], cfg.turnMin)}` : '')],
    som: () => ['Som', `<h2>Volume</h2>${choose('sound', [[0, 'Desligado', ''], [1, 'Baixo', ''], [2, 'Normal', '']])}
      ${navigator.audioSession ? `<div class="group">${toggle('loud', 'Tocar no modo silencioso', 'Pausa a música de outros apps')}</div>` : '<p>No iPhone, a chave de silencioso também corta este som.</p>'}
      <h2>Escala</h2>${choose('scale', [['auto', 'Sortear a cada partida', `Nesta: ${SCALES[state.scale].name.toLowerCase()}`], ...Object.keys(SCALES).map(k => [k, SCALES[k].name, SCALES[k].note])])}`],
    segurar: () => ['Segurar + ou −', choose('hold', HOLD)],
    zeros: () => ['Contadores zerados', choose('zeros', ZEROS)]
  };
  const [title, body] = pages[where](), root = where === 'lista';
  const area = { mesa: 'dice', nomes: 'dice', turnos: 'dice', som: 'time', segurar: 'start', zeros: 'start', menu: 'time' }[where]; // a cor da seção de onde veio
  const el = screen({ title, body, upright: where === 'nomes', mark: 'gear', tint: TINT[area || 'gear'], back: root ? opening ? homePage : null : ['nomes', 'turnos'].includes(where) && opening ? homePage : () => settings() }, b => {
    const d = b.dataset;
    if (d.to) return goTo(d.to);
    if (d.act === 'new') return addPage(() => settings('nomes'));
    if (d.space) { chooseSpace(d.space); return settings('nomes'); }
    if (d.friend) toggleSeat(d.friend);
    else if (d.layout) { cfg.layout[state.count] = +d.layout; build(); }
    else if (d.edit) editing = editing === +d.edit ? null : +d.edit;
    else if (d.color) {
      // Cor já usada: os dois jogadores trocam
      const c = PALETTE[+d.color], other = cfg.players.find(p => p.color === c);
      if (other) other.color = color(editing);
      cfg.players[editing].color = c; editing = null; build();
    } else if (d.toggle) { cfg[d.toggle] = !cfg[d.toggle]; layout(); update(); }
    else if (d.set) {
      cfg[d.set] = ['zeros', 'turnMode', 'scale'].includes(d.set) ? d.v : +d.v;
      update();
    }
    if (where === 'som') { tune(); Som.wake(); Som.scales(); }
    saveCfg(); settings(where);
  });
  el.oninput = e => {
    if (!e.target.dataset.name) return;
    cfg.players[+e.target.dataset.name].name = e.target.value;
    saveCfg(); update();
  };
  el.onkeydown = e => { if (e.key === 'Enter' && e.target.dataset.name) e.target.blur(); };
}

/* ---------- Quem começa ----------
   Antes da primeira jogada, cada painel mostra um 1º: tocar escolhe, tocar de novo desmarca. O sorteio fica em Dados */
function canPick() { return viewAt === null && (!state.events.length || cfg.turnMode !== 'off' && state.starter === null); } // os turnos precisam de um ponto de partida
function pickStarter(i) {
  state.roll = null;
  state.starter = state.starter === i ? null : i;
  if (!state.events.length) state.began = Date.now(); // o relógio do primeiro turno conta daqui
  Som.turn(); save(); update();
}
const random = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;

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
    Som.pluck(4 + k % order.length * 2, 0, .4);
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
function clock(i) { return panels[i].angle; }

/* O resultado fica na tela até alguém tocar; depois, a etiqueta COMEÇOU permanece no painel */
function announce(i) {
  const first = canPick(); // no meio da partida o sorteio só aponta alguém, sem mudar quem começou
  if (first) state.starter = i;
  if (!state.events.length) state.began = Date.now();
  save(); update();
  layer.className = 'clear'; open('');
  table.classList.add('drawing'); menuBtn.hidden = true;
  panels.forEach((p, j) => p.classList.toggle('lit', i === j));
  const el = panels[i];
  el.classList.add('winner');
  $('.inner', el).insertAdjacentHTML('beforeend', `<div class="starts" role="status"><span>${name(i)}</span><b>${first ? 'COMEÇA' : 'SORTEADO'}</b><small>${first ? 'Toque para jogar' : 'Toque para voltar'}</small></div>`);
  fitBanner(el);
  const shownAt = Date.now();
  layer.onclick = () => {
    if (Date.now() - shownAt < 400) return; // evita fechar com o toque que pulou o sorteio
    $('.starts', el).remove();
    panels.forEach(p => p.classList.remove('lit', 'winner'));
    table.classList.remove('drawing'); menuBtn.hidden = false;
    layer.onclick = null; layer.className = ''; close();
  };
}

let rolls = [], sidesNow = 20; // as rolagens ficam enquanto o app estiver aberto
function dice() {
  const label = n => n === 2 ? 'Moeda' : 'd' + n, say = r => r.sides === 2 ? ['Cara', 'Coroa'][r.v - 1] : r.v, all = [4, 6, 8, 10, 12, 20, 100, 2];
  const el = screen({ title: 'Dados', mark: 'dice', body: `<button class="result" data-act="roll"><canvas></canvas></button><p class="say" role="status"></p><div class="rolls" aria-label="Rolagens anteriores"></div>`,
    foot: `<div class="seg" style="--n:4">${all.map(n => `<button data-sides="${n}">${label(n)}</button>`).join('')}</div><button class="wide dark" data-act="draw">${canPick() ? 'Rolar para ver quem começa' : 'Sortear um jogador'}</button>` }, b => {
    if (b.dataset.act === 'draw') {
      if (!canPick()) { close(); return drawStarter(); }
      state.waiting = true; state.starter = null; save(); update(); return toTable();
    }
    if (b.dataset.sides) sidesNow = +b.dataset.sides;
    roll();
  });
  const canvas = $('canvas', el), text = $('.say', el);
  const show = past => {
    el.querySelectorAll('[data-sides]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.sides === sidesNow));
    $('.result', el).setAttribute('aria-label', `Rolar ${label(sidesNow)}`);
    $('.rolls', el).innerHTML = past.slice(0, 6).map(r => `<span style="--c:${Dados.COLOR[r.sides]}"><b>${say(r)}</b>${r.sides === 2 ? '' : `<small>${label(r.sides)}</small>`}</span>`).join('');
  };
  const roll = () => {
    const now = { sides: sidesNow, v: random(sidesNow) + 1 };
    show(rolls); rolls = [now, ...rolls].slice(0, 7);
    text.textContent = '';
    Dados.play(canvas, now.sides, now.v, { done: () => { text.textContent = now.sides === 2 ? say(now) : `${label(now.sides)}: ${now.v}`; } });
  };
  show(rolls);
  text.textContent = 'Toque no dado para rolar';
  document.fonts.load('900 40px Numeros', '0123456789').then(() => { if (text.textContent.startsWith('Toque')) Dados.play(canvas, sidesNow, sidesNow === 2 ? 1 : sidesNow, { still: true }); });
  new ResizeObserver(() => Dados.redraw(canvas)).observe(canvas);
}

function describe(e) {
  const sign = e.n > 0 ? '+' : '−', abs = Math.abs(e.n), who = e.p === null || e.p === undefined ? '' : name(e.p);
  const ab = e.type === 'cmd' && hasTwo(e.from) || e.type === 'tax' && hasTwo(e.p) ? ' ' + 'AB'[e.k || 0] : '';
  switch (e.type) {
    case 'life': return { badge: sign + abs, title: `${who} ${e.n > 0 ? 'ganhou' : 'perdeu'} ${abs} de vida` };
    case 'cmd': return { badge: (e.n > 0 ? '−' : '+') + abs, title: e.n > 0 ? `${name(e.from)} atacou ${who}` : `Correção de dano em ${who}`, kind: 'Dano de comandante' + ab };
    case 'tax': return { badge: sign + abs, title: `${who}: ${sign}${abs} de taxa${ab}` };
    case 'group': return { badge: '−' + abs, title: e.targets.includes(e.p) ? `Todos perderam ${abs}` : `Oponentes de ${who} perderam ${abs}`, kind: e.gain ? `${who} ganhou ${e.gain}` : '' };
    case 'mark': return { badge: glyph(e.mark), title: e.p === null ? `Ninguém com ${e.mark === 'monarch' ? 'a coroa' : 'a iniciativa'}` : `${who} ${e.mark === 'monarch' ? 'virou monarca' : 'tomou a iniciativa'}` };
    case 'day': return { badge: e.v ? glyph(e.v === 'night' ? 'moon' : 'sun') : '–', title: { day: 'Virou dia', night: 'Virou noite' }[e.v] || 'Ciclo de dia e noite encerrado' };
    case 'out': return { badge: e.v ? glyph('skull') : '↩', title: `${who} ${e.v ? 'caiu' : 'voltou ao jogo'}` };
    case 'turn': return { badge: e.round, title: `Vez de ${who}`, kind: 'Rodada ' + e.round };
    case 'reset': return { badge: '0', title: `${who} zerou storm e mana` };
    case 'blessing': return { badge: sign, title: `${who} ${e.n > 0 ? 'recebeu' : 'perdeu'} a bênção da cidade` };
    default: return { badge: sign + abs, title: `${who}: ${sign}${abs} de ${COUNTERS[e.type].name.toLowerCase()}` };
  }
}
const ago = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : `há ${Math.floor(m / 60)} h`; };

/* ---------- Pauta: a partida entre os painéis ----------
   Uma corda por jogador, do lado em que ele está sentado. Cada nota é uma mudança de vida; os momentos
   grandes viram ícones, e a corda de quem é eliminado termina na caveira. Ao toque, a lupa abre as
   jogadas vizinhas e a mesa volta àquele momento. */
let path = null, scrub = null, cordSize = 0;
const ON_CORD = ['life', 'cmd', 'group', 'out'];
const laneGap = () => state.count > 4 ? 8 : 10;
const staffWidth = () => (state.count - 1) * laneGap() + 20;
const reach = () => Math.max(44, staffWidth() + 8) / 2; // metade da área de toque

function stretchCord({ line, lyre: { x: cx, y: cy }, faceOff, rail }) {
  cord.hidden = !cfg.cord || !line;
  if (cord.hidden) { path = null; return; }
  const axis = line.h > line.w ? 'y' : 'x', u = unit;
  const from = axis === 'y' ? line.top : line.left, to = from + Math.max(line.w, line.h), lyre = rail ? -1e6 : axis === 'y' ? cy : cx, cross = axis === 'y' ? line.left : line.top;
  const mid = r => axis === 'y' ? [r.left + r.w / 2, r.top] : [r.top + r.h / 2, r.left];
  const order = panels.map((p, i) => [i, ...mid(p.box)]).sort((p, q) => Math.abs(p[1] - q[1]) > 4 ? p[1] - q[1] : p[2] - q[2]).map(p => p[0]);
  const parts = [[from + 14 * u, Math.min(to - 14 * u, lyre - 44 * u)], [Math.max(from + 14 * u, lyre + 44 * u), to - 14 * u]].filter(p => p[1] - p[0] > 12 * u);
  // Com a tela deitada, o começo continua na mesma ponta física do aparelho
  path = { lyre, order, axis, from, to, cross, parts, len: parts.reduce((n, p) => n + p[1] - p[0], 0), back: faceOff && !rail ? turnedBy < 0 : turnedBy > 0 };
  Object.assign(cord.style, axis === 'y'
    ? { left: cross - reach() * u + 'px', top: from + 'px', width: 2 * reach() * u + 'px', height: to - from + 'px' }
    : { left: from + 'px', top: cross - reach() * u + 'px', width: to - from + 'px', height: 2 * reach() * u + 'px' });
  drawCord();
}
// Distância percorrida na Pauta -> posição na tela, pulando a lira
function along(d) {
  let rest = path.back ? path.len - d : d;
  for (const [a, b] of path.parts) { if (rest <= b - a) return a + rest; rest -= b - a; }
  return path.parts[path.parts.length - 1][1];
}
// Desfeitos só aparecem enquanto ainda dá para refazê-los em sequência
function cordEvents() {
  const ev = state.events;
  let last = ev.length - 1;
  while (last >= 0 && (ev[last].undone || !ON_CORD.includes(ev[last].type))) last--;
  return ev.map((e, k) => k).filter(k => ON_CORD.includes(ev[k].type) && (!ev[k].undone || k > last));
}
const loss = e => e.type === 'cmd' || e.type === 'group' ? e.n : e.type === 'life' ? -e.n : 0;
const isOut = e => e.type === 'out' && e.v;
// O que a jogada fez com a vida de cada um
const effects = e => e.type === 'life' ? [[e.p, e.n]] : e.type === 'cmd' ? [[e.p, -e.n]]
  : e.type === 'group' ? [...e.targets.map(t => [t, -e.n]), ...(e.gain ? [[e.p, e.gain]] : [])] : [[e.p, 0]];
const keyIcon = (e, n) => isOut(e) ? 'skull' : e.type === 'group' ? (e.n >= 7 ? 'burst' : '') : e.type === 'cmd' && n <= -6 ? 'sword' : n <= -7 ? 'burst' : n >= 6 ? 'heart' : '';
const weight = e => isOut(e) ? 999 : Math.max(...effects(e).map(x => Math.abs(x[1])));
const hue = e => e.type === 'group' ? '#fff' : color(e.p); // dano global não é de ninguém: branco

/* As últimas jogadas ficam uma a uma; quando falta espaço, as antigas se juntam em grupos,
   e cada grupo mostra a eliminação ou o maior golpe que contém */
/* Compassos: um traço a cada passagem de turno, mais forte quando a rodada vira. Com muitos turnos ficam só as
   rodadas, e depois uma a cada tantas, para as notas não perderem espaço */
function barLines(room, wTurn, wRound) {
  const all = []; let round = 1;
  state.events.forEach((e, k) => { if (e.type !== 'turn' || e.undone) return; all.push({ k, round: e.round, strong: e.round > round }); round = e.round; });
  const fits = l => l.reduce((n, b) => n + (b.strong ? wRound : wTurn), 0) <= room;
  if (fits(all)) return all;
  const strong = all.filter(b => b.strong);
  for (let every = 1; every <= strong.length; every++) { const some = strong.filter((_, i) => (i + 1) % every === 0); if (fits(some)) return some; }
  return [];
}
function cordMarks() {
  const list = cordEvents(), ev = state.events, u = unit, wT = 7 * u, wR = 11 * u;
  const bars = barLines(path.len * .35, wT, wR), len = path.len - bars.reduce((n, b) => n + (b.strong ? wR : wT), 0);
  const cap = Math.max(8, Math.min(86, Math.floor(len / (8 * u)))), solo = list.length <= cap ? list.length : Math.round(cap * .35);
  const old = list.length - solo, size = Math.max(1, Math.ceil(old / (cap - solo || 1))), bins = [];
  for (let k = 0; k < old; k += size) bins.push([k, Math.min(old, k + size) - 1]);
  for (let k = old; k < list.length; k++) bins.push([k, k]);
  const marks = bins.map(([a, b]) => {
    let top = a;
    for (let j = a + 1; j <= b; j++) if (weight(ev[list[j]]) > weight(ev[list[top]])) top = j;
    const e = ev[list[top]];
    return { a, b, top, key: !e.undone && effects(e).some(x => keyIcon(e, x[1])) };
  });
  // Ícones demais viram ruído: ficam os maiores
  const most = Math.max(3, Math.min(12, Math.round(path.len / (60 * u))));
  marks.filter(m => m.key).sort((x, z) => weight(ev[list[z.top]]) - weight(ev[list[x.top]])).slice(most).forEach(m => { m.key = false; });
  const keys = marks.filter(m => m.key).length, slot = 24 * u, step = Math.min(12 * u, (len - keys * slot) / Math.max(1, marks.length - keys));
  let d = 0, next = 0;
  const barsUntil = k => { while (next < bars.length && bars[next].k < k) { const b = bars[next++], s = b.strong ? wR : wT; b.at = along(d + s / 2); d += s; } };
  marks.forEach(m => { barsUntil(list[m.a]); const s = m.key ? slot : step; m.at = along(d + s / 2); m.size = s; d += s; });
  barsUntil(Infinity);
  return { list, marks, bars };
}
const laneAt = p => (reach() - staffWidth() / 2 + 10 + path.order.indexOf(p) * laneGap()) * unit;
function drawCord() {
  if (!path) return;
  const { list, marks, bars } = cordMarks(), u = unit, y = path.axis === 'y', ev = state.events, W = staffWidth(), R = reach();
  const lane = laneAt, long = path.to - path.from;
  const put = (at, c, l, t) => y ? `top:${at - l / 2}px;left:${c - t / 2}px;height:${l}px;width:${t}px` : `left:${at - l / 2}px;top:${c - t / 2}px;width:${l}px;height:${t}px`;
  const grew = list.length > cordSize && viewAt === null, last = marks[marks.length - 1], hit = grew && last ? effects(ev[list[last.b]]).map(x => x[0]) : [];
  const out = situation().players.map(p => p.out);
  let notes = '';
  const chord = (at, e, big, cls) => { // atravessa, de uma vez, as cordas de quem levou
    const c = e.targets.map(lane), a = Math.min(...c), z = Math.max(...c);
    return `<i class="chord${big ? ' key' : ''}${cls}" style="${put(at, (a + z) / 2, (big ? 21 : 6) * u, z - a + (big ? 21 : 9) * u)};background:${e.undone ? '#6F6884' : '#fff'}">${big ? glyph('burst') : ''}</i>`;
  };
  const ends = path.ends = {};
  marks.forEach(m => {
    const at = m.at - path.from, seen = {}, all = [], isNew = grew && m === last ? ' new' : '';
    for (let j = m.a; j <= m.b; j++) {
      const e = ev[list[j]];
      if (isOut(e) && !e.undone) ends[e.p] = m.at;
      if (e.type === 'group') { all.push(j); continue; }
      effects(e).forEach(([p, n]) => { if (!seen[p] || Math.abs(n) > Math.abs(seen[p][1]) || isOut(e)) seen[p] = [e, n, j]; });
    }
    if (all.length) { const j = all.includes(m.top) ? m.top : all[0]; notes += chord(at, ev[list[j]], m.key && j === m.top, isNew); }
    for (const p in seen) {
      const [e, n, j] = seen[p], k = m.key && j === m.top ? keyIcon(e, n) : '', c = lane(+p);
      if (e.type === 'out' && !k) continue;
      if (k) notes += `<i class="key${isNew}" style="${put(at, c, 21 * u, 21 * u)};background:${k === 'skull' ? '#fff' : color(+p)}">${glyph(k)}</i>`;
      else {
        const t = (e.undone ? 3 : Math.abs(n) >= 4 ? 8 : 6) * u;
        notes += `<i class="${isNew}" style="${put(at, c, e.undone ? t : Math.min(t, Math.max(4 * u, m.size)), t)};background:${e.undone ? '#6F6884' : color(+p)}${n > 0 ? ';opacity:.7' : ''}"></i>`;
      }
    }
  });
  const measure = bars.map(b => `<em class="${b.strong ? 'strong' : ''}" style="${put(b.at - path.from, R * u, (b.strong ? 2 : 1.5) * u, ((path.order.length - 1) * laneGap() + (b.strong ? 14 : 8)) * u)}"></em>`).join('');
  const strings = path.order.map(p => {
    const end = out[p] && ends[p] !== undefined && !snapping.has(p) ? ends[p] - path.from : null, a = 10 * u, z = long - 10 * u;
    const from = end !== null && path.back ? end : a, to = end !== null && !path.back ? end : z;
    return `<u class="${hit.includes(p) ? 'hum' : ''}" style="${put((from + to) / 2, lane(p), Math.max(0, to - from), 2 * u)};background:${color(p)}"></u>`;
  }).join('');
  // A corda que arrebentou fica com a ponta solta, enrolada logo depois da caveira
  const loose = path.order.filter(p => out[p] && ends[p] !== undefined && !snapping.has(p)).map(p => {
    const dir = path.back ? -1 : 1, a = ends[p] + dir * 11 * u, stop = path.back ? path.from + 8 * u : path.to - 8 * u, wall = (path.lyre - ends[p]) * dir > 0 ? path.lyre - dir * 42 * u : stop, len = Math.min(26 * u, (wall - a) * dir, (stop - a) * dir);
    return len < 8 * u ? '' : `<path stroke="${color(p)}" stroke-width="${2 * u}" d="M${curl(len, 3.4 * u).map(([d, w]) => { const s = a - path.from + dir * d, c = lane(p) + w; return y ? `${c.toFixed(1)} ${s.toFixed(1)}` : `${s.toFixed(1)} ${c.toFixed(1)}`; }).join('L')}"/>`;
  }).join('');
  cord.className = y ? '' : 'flat';
  cord.innerHTML = `<s style="${put(long / 2, R * u, long, W * u)}"></s>${measure}${strings}${loose ? `<svg class="loose">${loose}</svg>` : ''}${notes}`;
  cordSize = list.length;
  cord.setAttribute('aria-valuetext', list.length ? `${list.length} ${list.length > 1 ? 'jogadas' : 'jogada'}` : 'Nenhuma jogada');
}

/* scrub: { pos: índice em cordEvents, drag, hold: ponto do toque na lupa, removed: lista antes de remover } */
function lensRange(n) { const size = Math.min(scrub.size || 7, n); return { size, start: Math.max(0, Math.min(n - size, scrub.pos - 3)) }; }
function showReplay() {
  if (!$('.replay', layer)) {
    open('<div class="replay"><div class="lens"></div><div class="card" role="dialog" aria-label="Jogada"></div></div>');
    bindScrub($('.replay', layer));
  }
  const root = $('.replay', layer), box = $('.card', root), glass = $('.lens', root), { list, marks } = cordMarks(), ev = state.events, u = unit, a = area(), rot = menuRot();
  root.classList.toggle('drag', !!scrub.drag);
  if (scrub.removed) {
    viewAt = ev.length; update();
    panels.forEach(p => p.classList.remove('dimmed'));
    glass.hidden = true;
    box.style.setProperty('--c', '#fff');
    box.innerHTML = `<div class="top"><div><b>Jogada removida</b><small>A mesa já foi recalculada</small></div></div>
      <div class="acts"><button data-act="restore">Restaurar</button><button class="main" data-nav="exit">Voltar à mesa</button></div>`;
    return;
  }
  const k = list[scrub.pos], e = ev[k], d = describe(e);
  const lifeAt = n => { viewAt = n; return situation().players[e.p].life; };
  const before = lifeAt(k - 1), after = lifeAt(k);
  update(); // desenha a mesa no momento escolhido
  const hit = e.type === 'group' ? [...e.targets, ...(e.gain ? [e.p] : [])] : e.type === 'cmd' ? [e.p, e.from] : [e.p];
  panels.forEach((p, i) => p.classList.toggle('dimmed', !hit.includes(i)));
  // Lupa
  const y = path.axis === 'y', flip = path.back, A0 = y ? a.top : a.left, L = y ? a.h : a.w, faceOff = !!turnedBy === y && state.count === 2, quarter = Math.abs(rot) === 90;
  const bw = 350 * u, bh = 242 * u, C = y !== quarter ? bh : bw, mark = marks.find(m => scrub.pos <= m.b).at, second = mark > A0 + L / 2;
  // Espaço da lupa: fora do cartão e, se couberem ao menos 5 jogadas, sem cobrir a lira
  let lo = A0, hi = A0 + L;
  if (!faceOff) { if (second) lo += C + 16 * u; else hi -= C + 16 * u; }
  const lo2 = mark > path.lyre ? Math.max(lo, path.lyre + 38 * u) : lo, hi2 = mark > path.lyre ? hi : Math.min(hi, path.lyre - 38 * u), fits = Math.floor(((hi2 - lo2) / u - 10) / 34);
  if (fits >= Math.min(5, list.length)) { lo = lo2; hi = hi2; }
  scrub.size = Math.min(7, Math.max(3, Math.floor(((hi - lo) / u - 10) / 34)));
  const { size, start } = lensRange(list.length);
  glass.hidden = false;
  glass.style.setProperty('--w', Math.max(44, staffWidth() + 2) + 'px');
  glass.className = 'lens' + (y ? '' : ' flat') + (flip ? ' flip' : '');
  glass.innerHTML = list.slice(start, start + size).map((n, j) => {
    const x = ev[n], v = x.type === 'out' ? (x.v ? glyph('skull') : '↩') : (loss(x) > 0 ? '−' : '+') + Math.abs(x.n);
    return `<span class="${start + j === scrub.pos ? 'on' : ''}${x.undone ? ' off' : ''}" style="--c:${isOut(x) ? '#fff' : hue(x)}">
      <b style="transform:rotate(${rot}deg)">${v}</b></span>`;
  }).join('');
  // Cartão
  const later = ev.some((x, n) => n > k && !x.undone), n = Math.abs(e.n || 0);
  box.style.setProperty('--c', isOut(e) ? '#fff' : hue(e));
  box.innerHTML = `<div class="top"><span class="badge">${d.badge}</span>
      <div><b${e.undone ? ' class="struck"' : ''}>${d.title}</b><small>${[e.type === 'cmd' ? 'Comandante' : '', e.undone ? 'desfeito' : before !== after ? `vida ${before} → ${after}`.replace(/-/g, '−') : '', ago(e.t)].filter(Boolean).join(', ')}</small></div>
      <button class="round" data-nav="exit" aria-label="Voltar à mesa">${icon('x')}</button></div>
    <div class="edit"><button data-act="prev" aria-label="Jogada anterior" ${scrub.pos ? '' : 'disabled'}>${icon('back')}</button>
      ${e.type === 'out' ? '<div class="none">Sem valor para corrigir</div>' : `<div><button data-act="less" aria-label="Diminuir o valor" ${n > 1 ? '' : 'disabled'}>−</button><b>${n}</b><button data-act="more" aria-label="Aumentar o valor">+</button></div>`}
      <button data-act="next" aria-label="Próxima jogada" ${scrub.pos < list.length - 1 ? '' : 'disabled'}>${icon('go')}</button></div>
    <div class="acts"><button data-act="remove">Remover</button>
      ${e.undone ? '<button class="main" data-act="redo">Refazer até aqui</button>' : `<button class="main" data-act="rewind" ${later ? '' : 'disabled'}>Voltar até aqui</button>`}</div>`;
  // Lugar: a lupa acompanha o dedo e o cartão fica na outra metade da mesa
  const len = (size * 34 + 10) * u, slot = flip ? size - 1 - (scrub.pos - start) : scrub.pos - start;
  let l0 = mark - (22 + slot * 34) * u;
  hi -= len;
  l0 = Math.max(lo, Math.min(hi, l0));
  scrub.lens = { at: l0, len };
  const half = Math.max(44, staffWidth() + 2) / 2 * u, cross = Math.max((y ? a.left : a.top) + half, Math.min((y ? a.left + a.w : a.top + a.h) - half, path.cross)); // na lateral, sem sair da tela
  Object.assign(glass.style, y ? { left: cross + 'px', top: l0 + len / 2 + 'px' } : { left: l0 + len / 2 + 'px', top: cross + 'px' });
  let bx = a.cx, by = a.cy, fitTo = 1;
  if (faceOff) {
    const half = (y ? a.w : a.h) / 2, gap = (Math.max(44, staffWidth() + 2) / 2 + 8) * u, size = y !== quarter ? bw : bh; // metade livre, depois da lupa
    fitTo = Math.min(1, (half - gap) / size);
    const r = panels[e.p].getBoundingClientRect();
    const off = (half + gap) / 2 * ((y ? r.left > a.cx - 1 : r.top > a.cy - 1) ? -1 : 1);
    if (y) bx += off; else by += off;
  } else {
    const c = second ? Math.max(A0 + C / 2, Math.min(A0 + L / 4, l0 - 10 * u - C / 2)) : Math.min(A0 + L - C / 2, Math.max(A0 + L * .75, l0 + len + 10 * u + C / 2));
    if (y) by = c; else bx = c;
  }
  Object.assign(box.style, { left: bx + 'px', top: by + 'px', transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${u * fitTo})` });
}
function pickAt(e, first) {
  const at = path.axis === 'y' ? e.clientY : e.clientX, { list, marks } = cordMarks();
  if (!list.length) return;
  if (first) {
    const l = scrub && !scrub.removed && scrub.lens;
    if (l && at >= l.at && at <= l.at + l.len) { // toque na lupa escolhe a jogada, sem saltar pela Pauta
      const { size, start } = lensRange(list.length), slot = Math.max(0, Math.min(size - 1, Math.floor(((at - l.at) / unit - 5) / 34)));
      scrub = { ...scrub, pos: start + (path.back ? size - 1 - slot : slot), drag: true, hold: at };
      return showReplay();
    }
    scrub = { pos: -1, drag: true, hold: null };
  }
  if (scrub.hold !== null && Math.abs(at - scrub.hold) < 16 * unit) return;
  scrub.hold = null;
  const m = marks.reduce((x, z) => Math.abs(z.at - at) < Math.abs(x.at - at) ? z : x);
  if (m.top !== scrub.pos) { scrub.pos = m.top; showReplay(); playEvent(state.events[list[m.top]], list[m.top]); }
}
function bindScrub(el) {
  let id = null;
  const inside = e => Math.abs((path.axis === 'y' ? e.clientX : e.clientY) - path.cross) <= reach() * unit;
  el.addEventListener('pointerdown', e => {
    if (id !== null || !path || e.target.closest('.card')) return;
    const at = path.axis === 'y' ? e.clientY : e.clientX;
    if (!inside(e) || at < path.from || at > path.to || overMenu(e.clientX, e.clientY)) return;
    if (!cordEvents().length) return;
    id = e.pointerId;
    try { el.setPointerCapture(id); } catch (err) { /* ponteiro já solto */ }
    pickAt(e, true);
  });
  el.addEventListener('pointermove', e => { if (e.pointerId === id && scrub) pickAt(e); });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null; gestureAt = Date.now();
    if (scrub) { scrub.drag = false; scrub.hold = null; const r = $('.replay', layer); if (r) r.classList.remove('drag'); }
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => el.addEventListener(t, end));
  if (el === cord) return;
  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) { if (!e.target.closest('.card,.lens')) close(); return; }
    if (b.dataset.nav === 'exit') return close();
    const list = cordEvents(), k = list[scrub.pos], x = state.events[k], act = b.dataset.act;
    if (act === 'prev' || act === 'next') { scrub.pos += act === 'next' ? 1 : -1; playEvent(state.events[list[scrub.pos]], list[scrub.pos]); }
    else if (act === 'less' || act === 'more') {
      const old = Math.abs(x.n), n = old + (act === 'more' ? 1 : -1);
      if (x.gain) x.gain = x.gain / old * n;
      x.n = Math.sign(x.n) * n; x.sealed = true; save();
    } else if (act === 'remove') {
      state.began = began();
      scrub.removed = state.events; const also = state.events.slice(k + 2).some(z => z.type === 'turn' && !z.undone) ? null : state.events[echo(k)]; // sem outra passagem depois, a vez volta para quem não caiu
      state.events = state.events.filter(z => z !== x && z !== also); save();
    } else if (act === 'restore') { state.events = scrub.removed; scrub.removed = null; save(); }
    else if (act === 'rewind') {
      const back = state.events.filter((z, n) => n > k && n !== echo(k) && !z.undone);
      back.forEach(z => { z.undone = z.sealed = true; });
      save(); close(); Som.undo();
      return offerRedo(() => { back.forEach(z => { z.undone = false; }); Som.turn(); save(); update(); });
    }
    else if (act === 'redo') { state.events.forEach((z, n) => { if ((n <= k || n === echo(k)) && n >= list.find(m => state.events[m].undone)) z.undone = false; }); save(); return close(); }
    showReplay();
  });
}
$('.tip .gl', arrow).innerHTML = $('path', Object.assign(document.createElement('div'), { innerHTML: glyph('sword') })).outerHTML;
bindScrub(cord); bindSong();
/* Partitura: a partida inteira em linhas, uma corda por jogador, com a lira no lugar da clave.
   Cada nota acende quando toca; tocar numa nota recomeça dali */
let concert = 0;
function score(back) {
  const list = cordEvents().filter(k => !state.events[k].undone), n = state.count, gapY = n > 4 ? 13 : 16, W = 344, x0 = 40, H = (n - 1) * gapY + 44;
  const order = path ? path.order : panels.map((_, i) => i), y = p => 24 + order.indexOf(p) * gapY, need = k => effects(state.events[k]).some(z => keyIcon(state.events[k], z[1])) ? 27 : 17;
  const lines = [[]], bars = barLines(list.length * 12 + 200, 9, 14), measures = [[]]; let x = x0, nextBar = 0; // quebra de linha por largura
  list.forEach(k => {
    for (; nextBar < bars.length && bars[nextBar].k < k; nextBar++) { const b = bars[nextBar], s = b.strong ? 14 : 9; if (x + s > W - 8) { lines.push([]); measures.push([]); x = x0; } measures[measures.length - 1].push([b, x + s / 2]); x += s; }
    const w = need(k); if (x + w > W - 8) { lines.push([]); measures.push([]); x = x0; } lines[lines.length - 1].push([k, x + w / 2]); x += w;
  });
  const gone = {}; // a corda de quem saiu acaba na caveira
  const clef = $('svg', menuBtn).innerHTML, start = began(), size = Math.min(40, H - 20);
  const systems = lines.map((row, line) => {
    const measure = measures[line].map(([b, bx]) => `<path class="measure${b.strong ? ' strong' : ''}" d="M${bx.toFixed(1)} ${24 - (b.strong ? 6 : 3)}v${(n - 1) * gapY + (b.strong ? 12 : 6)}"/>${b.strong && bx > x0 + 40 + (measures[line].some(([z, zx]) => z.strong && zx <= x0 + 40) ? 22 : 0) ? `<text x="${bx.toFixed(1)}" y="9" text-anchor="middle">R${b.round}</text>` : ''}`).join('');
    const notes = row.map(([k, cx]) => {
      const e = state.events[k], at = `data-k="${k}" transform="translate(${cx.toFixed(1)} 0)"`;
      const seal = (cy, fill, g) => `<g transform="translate(0 ${cy})"><g class="dot"><circle r="11" fill="${fill}" class="ring"/><path transform="translate(-7.500 -7.500) scale(.625)" fill="#14121A" fill-rule="evenodd" d="${GLYPHS[g]}"/></g></g>`;
      const dot = (cy, r, fill, o) => `<g transform="translate(0 ${cy})"><circle class="dot" r="${r}" fill="${fill}" opacity="${o}"/></g>`;
      const hit = `<rect x="-13" y="0" width="26" height="${H}" fill="transparent"/>`;
      if (e.type === 'group') { const ys = e.targets.map(y), a = Math.min(...ys), b = Math.max(...ys), big = e.n >= 7, r = big ? 11 : 4; return `<g class="note" ${at}>${hit}<g class="dot"><rect x="${-r}" y="${a - r}" width="${2 * r}" height="${b - a + 2 * r}" rx="${r}" fill="#fff"/>${big ? `<path transform="translate(-7.500 ${(a + b) / 2 - 7.5}) scale(.625)" fill="#14121A" fill-rule="evenodd" d="${GLYPHS.burst}"/>` : ''}</g></g>`; }
      if (e.type === 'out' && !e.v) return '';
      const [p, v] = effects(e)[0], g = keyIcon(e, v);
      return `<g class="note" ${at}>${hit}${g ? seal(y(p), g === 'skull' ? '#fff' : color(p), g) : dot(y(p), Math.abs(v) >= 4 ? 5.5 : 4, color(p), v > 0 ? .7 : 1)}</g>`;
    }).join('');
    const strings = order.map(p => {
      if (gone[p]) return '';
      const end = row.find(([k]) => state.events[k].p === p && isOut(state.events[k])); if (end) gone[p] = true;
      return `${end && W - 4 - end[1] > 22 ? `<path class="cord loose" transform="translate(${end[1] + 12} ${y(p)})" stroke="${color(p)}" d="M${curl(Math.min(26, W - 16 - end[1]), 3.6).map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}"/>` : ''}<path class="cord" data-p="${p}" d="M${x0 - 6} ${y(p)}H${end ? end[1] : W - 4}" stroke="${color(p)}"/>`;
    }).join('');
    return `<svg class="system" viewBox="0 0 ${W} ${H}"><text x="${x0 - 6}" y="9">${row.length ? Math.max(0, Math.round((state.events[row[0][0]].t - start) / 60000)) + ' min' : ''}${measures[line].filter(([b, bx]) => b.strong && bx <= x0 + 40).slice(-1).map(([b]) => `, R${b.round}`).join('')}</text>
      <svg x="0" y="${24 + (n - 1) * gapY / 2 - size / 2}" width="${size * .8}" height="${size}" viewBox="0 0 100 100" color="#EFA91E">${clef}</svg>${measure}${strings}${notes}</svg>`;
  }).join('');
  let at = 0, on = true, timer = null; const id = ++concert, song = songOf(48); let show = null, from = 0;
  const el = screen({ title: 'Partitura', mark: 'time', note: `${SCALES[Som.scale].name}, ${SCALES[Som.scale].note.toLowerCase()}`, back: () => { hush(); back(); }, exit: () => { hush(); toTable(); }, body: `<div class="score">${systems}</div>`,
    foot: `<div class="now" aria-live="off"><span class="badge"></span><div><b></b><small></small></div><button class="round play" data-act="play"></button></div>` }, () => { on = !on; if (on && at >= list.length) { at = 0; el.querySelectorAll('.played').forEach(q => q.classList.remove('played')); } tell(); if (on) play(); else rest(); });
  const now = $('.now', el), tell = () => { $('.play', now).innerHTML = icon(on ? 'pause' : 'play'); $('.play', now).setAttribute('aria-label', on ? 'Pausar' : 'Tocar'); };
  // O relógio é o do áudio: cada nota da partitura acende na hora em que a jogada soa
  const rest = () => { clearInterval(timer); if (show) show.stop(); show = null; }, hush = () => { concert++; rest(); };
  const play = () => {
    rest(); Som.wake(); from = at ? song.cue.get(list[at]) : 0; show = Som.perform(song, from, at ? .12 : .4); if (!show) { on = false; return tell(); }
    timer = setInterval(() => {
      if (id !== concert || !el.isConnected) return rest();
      const s = show.at(); while (at < list.length && song.cue.get(list[at]) <= s + .02) mark();
      if (at >= list.length && s > song.total) { rest(); on = false; tell(); }
    }, 30);
  };
  const mark = () => {
    const k = list[at], e = state.events[k], d = describe(e), note = $(`.note[data-k="${k}"]`, el);
    el.querySelectorAll('.note.live,.cord.hum').forEach(z => z.classList.remove('live', 'hum'));
    if (note) {
      note.classList.add('live', 'played');
      const row = note.closest('.system'); effects(e).forEach(([p]) => { const c = $(`.cord[data-p="${p}"]`, row); if (c) c.classList.add('hum'); });
      const box = $('.list', el); // só rola quando muda de linha
      if (row !== mark.row) { mark.row = row; const r = [...row.parentNode.children].indexOf(row), hgt = row.clientHeight || row.getBoundingClientRect().height / unit; box.scrollTo({ top: Math.max(0, r * (row.parentNode.scrollHeight / row.parentNode.children.length) - box.clientHeight / 2 + hgt / 2), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
    }
    $('.badge', now).style.setProperty('--c', isOut(e) ? '#fff' : hue(e)); $('.badge', now).innerHTML = d.badge;
    $('b', now).innerHTML = d.title; $('small', now).textContent = `${at + 1} de ${list.length}`;
    at++;
  };
  $('.score', el).onclick = e => { const z = e.target.closest('.note'); if (!z) return; at = list.indexOf(+z.dataset.k); el.querySelectorAll('.played').forEach(q => { if (list.indexOf(+q.dataset.k) >= at) q.classList.remove('played'); }); on = true; tell(); play(); };
  tell(); play();
}

/* ---------- Tela sempre acesa ---------- */
let lock = null;
async function keepAwake() {
  if (!('wakeLock' in navigator) || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
  try { lock = await navigator.wakeLock.request('screen'); } catch (e) { /* bateria fraca ou sem permissão */ }
}
document.addEventListener('visibilitychange', keepAwake);
document.addEventListener('pointerup', keepAwake);

/* A lira: com a vez de alguém, um toque passa e segurar abre o menu. Sem turnos, o toque abre o menu */
const HOLD_WAIT = 130, HOLD_TIME = 520; // a espera evita que o contorno pisque num toque comum
let press = null, passedAt = 0, swallow = 0;
menuBtn.style.setProperty('--hold', HOLD_TIME + 'ms');
const holds = () => menuBtn.classList.contains('turn') && viewAt === null;
function letGo() { if (press) press.timers.forEach(clearTimeout); press = null; menuBtn.classList.remove('hold'); }
menuBtn.addEventListener('pointerdown', e => {
  if (!holds() || e.button || press) return;
  try { menuBtn.setPointerCapture(e.pointerId); } catch (err) { /* ponteiro já solto */ }
  press = { id: e.pointerId, x: e.clientX, y: e.clientY, timers: [setTimeout(() => menuBtn.classList.add('hold'), HOLD_WAIT), setTimeout(() => { letGo(); swallow = Infinity; menu(); }, HOLD_WAIT + HOLD_TIME)] };
});
menuBtn.addEventListener('pointermove', e => { if (press && press.id === e.pointerId && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 44 * unit) { letGo(); swallow = Infinity; } });
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, e => {
  if (swallow === Infinity) swallow = Date.now() + 350; // o dedo que abriu o menu não aciona nada ao sair
  if (press && press.id === e.pointerId) { if (t === 'pointerup' && menuBtn.classList.contains('hold')) swallow = Date.now() + 350; letGo(); }
}, true));
addEventListener('click', e => { if (Date.now() < swallow) { e.stopPropagation(); e.preventDefault(); } }, true);
menuBtn.addEventListener('contextmenu', e => { e.preventDefault(); if (!press && swallow !== Infinity) menu(); }); // botão direito e teclado
menuBtn.addEventListener('click', () => {
  if (!holds()) return menu();
  if (Date.now() - passedAt < 400) return; // toque duplo não pula ninguém
  passedAt = Date.now(); cfg.passed = Math.min(9, (cfg.passed || 0) + 1); saveCfg(); passTurn();
});
// O iPhone abre o app menor e só depois libera a tela toda: a mesa acompanha qualquer mudança de tamanho
new ResizeObserver(() => {
  if ($('.sheet,.menu,.replay', layer)) close(); // estes são medidos em px
  const before = turnedBy;
  readScreen();
  if (before !== turnedBy) build(); else { layout(); aim(); }
  panels.forEach(fit);
  const page = $('.page', layer);
  if (page) page.place();
}).observe(table);
document.addEventListener('contextmenu', e => e.preventDefault());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
tune();
build();
// Quem tinha Parceiro ligado nos Ajustes segue com o 2º comandante na partida em andamento
cfg.players.forEach((p, i) => { if (p.partner && i < state.count && !pinned(i).includes('duo')) pin(i, 'duo', true); delete p.partner; });
saveCfg();
keepAwake();
matchSpace();
Grupos.each(g => g.fresh());
moveOn(); // partida que ficou presa na vez de quem já caiu
begin();
