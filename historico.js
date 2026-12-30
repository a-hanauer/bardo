/* Estatísticas (o placar) e Histórico (as partidas), o detalhe e a correção de uma partida, o perfil do jogador e o comandante de cada um.
   Só define funções; usa as telas e o estado de app.js. */

/* ---------- A partida desenhada: a mesa aberta e as salvas passam pelo mesmo gráfico ---------- */
// rows: a vida de cada um a cada jogada. ends: em que jogada cada um caiu
function curves() {
  const keep = viewAt, rows = [panels.map(() => state.start)], live = cordEvents().filter(k => !state.events[k].undone);
  live.forEach(k => { viewAt = k; rows.push(situation().players.map(p => p.life)); });
  viewAt = keep; const now = totals();
  return { rows, ...turnsOf(live), ends: panels.map((_, i) => now[i].out ? live.findIndex(k => isOut(state.events[k]) && state.events[k].p === i) + 1 : 0) };
}
// Com a passagem de turno em uso, cada jogada tem o seu lugar: o turno e a fração dele. turns: de quem foi cada turno, com | entre as rodadas
function turnsOf(live) {
  if (!turnInfo() || turnEvents().length < 2) return {};
  let turns = String(state.starter), round = 1, n = 0; const spot = [], inside = [0];
  state.events.forEach((e, k) => {
    if (e.type === 'turn' && !e.undone) { turns += (e.round > round ? '|' : '') + e.p; round = e.round; inside[++n] = 0; }
    else if (live.includes(k)) spot.push([n, ++inside[n]]);
  });
  return { turns, when: [0, ...spot.map(([t, q]) => (t + q / (inside[t] + 1)) / (n + 1))] };
}
const tableMatch = () => ({ ...curves(), ...state.result, t: began(), names: panels.map((_, i) => rawName(i)), colors: panels.map((_, i) => color(i)), lives: totals().map(p => p.life) });
/* No histórico cabem até 48 leituras, ou menos em mesa grande: a primeira, a última, as quedas e o resto espalhado. Duas letras por vida */
const pair = v => Math.max(0, Math.min(1295, Math.round(v))).toString(36).padStart(2, '0');
function packCurve({ rows, ends, turns, when }) {
  const last = rows.length - 1, pick = new Set([0, last, ...ends.filter(Boolean)]), most = Math.min(48, Math.floor(200 / rows[0].length), rows.length);
  for (let k = 1; pick.size < most && k < 200; k++) pick.add(Math.round(last * (k * .618034 % 1)));
  const at = [...pick].sort((a, b) => a - b);
  return { curve: at.map(k => rows[k].map(v => pair(v + 200)).join('')).join(''), at, ...(turns && turns.length <= 300 ? { turns, when: at.map(k => pair(when[k] * 1295)).join('') } : {}) };
}
function savedMatch(g) {
  const n = g.names.length, rows = [], names = g.names.map((_, i) => { const p = g.ids[i] && Grupo.real(g.ids[i]); return p ? p.name : called(g.names[i]); });
  for (let k = 0; g.curve && k < g.curve.length; k += 2 * n) rows.push(g.names.map((_, i) => parseInt(g.curve.substr(k + 2 * i, 2), 36) - 200));
  const when = g.turns && g.when && g.when.length === 2 * rows.length ? rows.map((_, k) => parseInt(g.when.substr(2 * k, 2), 36) / 1295) : null;
  return { ...g, names, rows, when, turns: when && g.turns, ends: g.names.map((_, i) => ((g.outs || []).find(o => o[0] === i) || [0, 0, 0, 0])[3]) };
}
// O que só dá para saber com a partida aberta: a curva, como cada um caiu, os comandantes e o tempo de cada turno
/* As jogadas da partida em texto, para ouvir e filmar depois. Cada uma: tipo, lugar, dados e os segundos desde a anterior */
const LOG = { life: e => [e.n], cmd: e => [e.from, e.k || 0, e.n], group: e => [e.targets.join(''), e.n, e.gain || 0], out: e => [e.v ? 1 : 0], turn: e => [e.from, e.round] };
function writeLog() {
  let t = began(); const text = state.events.filter(e => !e.undone && LOG[e.type]).map(e => { const gap = Math.max(0, Math.round((e.t - t) / 1000)); t = e.t; return [e.type[0] + e.p, ...LOG[e.type](e), gap].join(','); }).join(';');
  return text.length <= 9000 ? { log: text, scale: state.scale, start: state.start } : {};
}
function readLog(g) {
  const n = g.names.length, seat = v => Number.isInteger(v) && v >= 0 && v < n; let t = g.t;
  const events = String(g.log).split(';').map(x => {
    const [head, ...rest] = x.split(','), p = +head.slice(1), v = rest.map(Number); t += (v.pop() || 0) * 1000; if (!seat(p) || v.some(q => !Number.isFinite(q))) return null;
    return { l: () => ({ type: 'life', p, n: v[0], t }), c: () => seat(v[0]) ? { type: 'cmd', p, from: v[0], k: v[1] ? 1 : 0, n: v[2], t } : null, o: () => ({ type: 'out', p, v: !!v[0], n: 0, t }), t: () => ({ type: 'turn', p, from: v[0], round: v[1], n: 0, t }),
      g: () => ({ type: 'group', p, targets: [...rest[0]].map(Number).filter(seat), n: v[1], gain: v[2], t }) }[head[0]]();
  });
  return events.includes(null) || !events.length ? null : events;
}
// Põe uma partida salva no lugar da mesa enquanto toca ou filma. Nada disso é gravado, e a mesa volta como estava
function replay(g, show, back) {
  const events = readLog(g); if (!events) return;
  const keep = { state, players: cfg.players }, m = savedMatch(g); visiting = true;
  state = { count: g.names.length, start: g.start || 40, starter: g.starter, began: g.t, startedAt: g.t, scale: g.scale, events, cmds: g.cmds ? { ...g.cmds } : null, result: { winner: g.winner, at: events.length, ms: g.ms, rounds: g.rounds, song: g.song }, space: keep.state.space };
  cfg.players = keep.players.map((p, i) => i < m.names.length ? { name: m.names[i], color: g.colors[i] } : { ...p }); tune(); build();
  show(() => { state = keep.state; cfg.players = keep.players; visiting = false; tune(); build(); back(); });
}
function record(tale) {
  const c = curves(), { curve, at, turns, when } = packCurve(c), cmds = panels.map((_, i) => seatCards(i)), pace = panels.map(() => [0, 0]);
  if (turnInfo()) { let p = state.starter, t = began(); turnEvents().forEach(e => { pace[p][0] += e.t - t; pace[p][1]++; p = e.p; t = e.t; }); }
  return { ...writeLog(), curve, ...(turns ? { turns, when } : {}), outs: tale.falls.map(f => { const by = f.from !== null ? f.from : f.blow ? f.blow.from : -1; return [f.p, f.poison ? 'p' : f.from !== null ? 'c' : 'v', by, Math.max(0, at.indexOf(c.ends[f.p]))]; }),
    ...(cmds.some(x => x.length) ? { cmds } : {}), ...(pace.some(x => x[1]) ? { pace: pace.map(([ms, k]) => k ? Math.round(ms / k / 1000) : 0) } : {}) };
}
function plot(m, W, H, pad = 0) { // as linhas prontas para SVG e para a imagem
  const { rows, ends } = m, start = Math.max(...rows[0]), top = Math.max(start, ...rows.flat()), low = Math.min(0, ...rows.flat()), n = Math.max(1, rows.length - 1);
  const along = t => pad + (W - 2 * pad) * t, x = k => along(m.turns ? m.when[k] : k / n), y = v => pad + (H - 2 * pad) * (top - v) / (top - low || 1);
  // Todos os turnos têm a mesma largura. laps: onde cada rodada começa
  const seats = m.turns ? [...m.turns.replace(/\|/g, '')] : [], laps = [0]; if (m.turns) m.turns.split('|').forEach(r => laps.push(laps[laps.length - 1] + r.length)); laps.pop();
  return { x, y, seats: seats.map((p, k) => ({ p: +p, from: along(k / seats.length), to: along((k + 1) / seats.length) })), laps: seats.length ? laps.map(k => along(k / seats.length)) : [], marks: [0, start / 2, start], lines: m.names.map((_, i) => { const end = ends[i] || n; return { i, end, gone: !!ends[i], pts: rows.slice(0, end + 1).map((r, k) => [x(k), y(r[i])]) }; }) };
}
function chartOf(m) {
  if (m.rows.length < 2) return '';
  const W = 340, H = 220, c = plot(m, W, H, 12), order = [...c.lines].sort((a, b) => (a.i === m.winner) - (b.i === m.winner)), foot = c.seats.length ? 34 : 0;
  const step = Math.ceil(c.laps.length / 12); // com muitas rodadas, nem todo número cabe
  return `<svg class="chart" viewBox="0 0 ${W} ${H + foot}" role="img" aria-label="${tr`Vida de cada jogador durante a partida${foot ? tr`, em ${c.laps.length} rodadas` : ''}`}">
      ${c.laps.map((x, k) => k % 2 ? `<rect class="lap" x="${x.toFixed(1)}" y="12" width="${((c.laps[k + 1] || W - 12) - x).toFixed(1)}" height="${H - 24}"/>` : '').join('')}
      ${c.marks.map(v => `<path class="grid" d="M12 ${c.y(v)}H${W - 12}"/><text x="${W - 12}" y="${c.y(v) + (v ? 14 : -5)}" text-anchor="end">${String(v).replace('.', COMMA)}</text>`).join('')}
      ${c.seats.map(t => { const gap = t.to - t.from > 5 ? .75 : .25; return `<rect x="${(t.from + gap).toFixed(1)}" y="${H + 1}" width="${(t.to - t.from - 2 * gap).toFixed(1)}" height="6" rx="${gap * 2}" fill="${m.colors[t.p]}"/>`; }).join('')}
      ${foot ? c.laps.map((x, k) => k % step ? '' : `<text x="${((x + (c.laps[k + 1] || W - 12)) / 2).toFixed(1)}" y="${H + 24}" text-anchor="middle">${k + 1}</text>`).join('') : ''}
      ${order.map(l => `<path d="M${l.pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" stroke="${m.colors[l.i]}" stroke-width="${l.i === m.winner ? 6 : 4}"/>`).join('')}
      ${c.lines.map(l => { const [x, y] = l.pts[l.pts.length - 1]; return l.gone ? `<g transform="translate(${x} ${y})"><circle r="10" fill="${m.colors[l.i]}"/><path class="skull" transform="translate(-6.500 -6.500) scale(.54)" fill-rule="evenodd" d="${GLYPHS.skull}"/></g>` : `<circle cx="${x}" cy="${y}" r="7" fill="${m.colors[l.i]}"/>`; }).join('')}</svg>`;
}
const minus = v => String(v).replace('-', '−'), rounds = n => n ? `, ${n} ${n > 1 ? tr`rodadas` : tr`rodada`}` : '';

function resultPage(count = state.count) {
  const { winner, ms, song } = state.result, m = tableMatch(), id = 'g' + began(), can = Grupos.use(matchSpace()).games[id] && Grupo.edits(id), level = can && Grupo.games[id].bracket;
  const el = screen({ title: winner < 0 ? tr`Empate` : tr`${name(winner)} venceu`, mark: 'flag', tint: winner < 0 ? TINT.paper : color(winner), note: duration(ms) + rounds(state.result.rounds),
    body: `${chartOf(m)}
      ${Grupos.use(matchSpace()).games[id] ? placing(Grupo.games[id]) : ''}
      <div class="pairBtns trio">${cfg.sound && cordEvents().length > 1 ? `<button class="sweep" data-act="listen">${icon('sound')}${tr`Ouvir`}</button>` : ''}<button class="sweep" data-act="image">${icon('share')}${tr`Imagem`}</button>${canFilm() && cordEvents().length > 1 ? `<button class="sweep" data-act="film">${icon('film')}${tr`Vídeo`}</button>` : ''}</div>
      ${can ? `<h2>${tr`Bracket da mesa${level ? ': ' + BRACKETS[level - 1] : ''}`}</h2><div class="seg" style="--n:5">${[1, 2, 3, 4, 5].map(n => `<button data-b="${n}" aria-pressed="${level === n}">${n}</button>`).join('')}</div>` : ''}
      ${song ? `<h2>${tr`A balada`}</h2>${Balada.html(song, panels.map((_, i) => name(i)), panels.map((_, i) => color(i)))}` : ''}`,
    foot: `<button class="wide" data-act="more">${tr`Revanche`}</button><button class="wide dark" data-act="again">${tr`Salvar e voltar ao início`}</button>${can ? `<div class="minor"><button data-act="fix">${tr`Corrigir`}</button><button data-act="drop" data-sure="${tr`Descartar a partida?`}" data-why="${tr`Ela sai do histórico e das estatísticas.`}" data-yes="${tr`Descartar`}">${tr`Descartar`}</button></div>` : ''}` }, b => {
    const act = b.dataset.act;
    if (b.dataset.b) { cfg.bracket = level === +b.dataset.b ? 0 : +b.dataset.b; saveCfg(); Grupos.use(matchSpace()); Grupo.change(id, { bracket: cfg.bracket }); return resultPage(count); }
    if (act === 'listen') return score(() => resultPage(count));
    if (act === 'image') return saveImage(m);
    if (act === 'film') return filmPage(() => resultPage(count));
    if (act === 'fix') { Grupos.use(matchSpace()); return editPage(id, () => resultPage(count)); }
    if (act === 'more') return panels.some((_, i) => seatCards(i).length) ? dialog(el, { title: tr`Manter os decks?`, yes: tr`Manter`, no: tr`Trocar`, otherwise: () => rematch(false) }, (_, shut) => { shut(); rematch(true); }) : rematch(true);
    if (act === 'drop') { Grupos.use(matchSpace()); Grupo.drop(id); return goHome(); }
    if (act === 'again') goHome();
  });
}
/* Imagem do resultado, no formato 4:5 */
async function saveImage(m) {
  const { winner, ms, rounds, song } = m, draws = m.rows.length > 1, W = 1080, tall = !draws ? -60 : song ? 440 : 640, H = song ? 1920 - (draws ? 0 : 420) : draws ? 1350 : 720, cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cv.getContext('2d');
  await Promise.all(['900 90px Titulo', '800 60px Numeros', '600 34px Bricolage'].map(f => document.fonts.load(f))).catch(() => {});
  const text = (t, x, y, font, fill, align = 'left') => { g.font = font; g.fillStyle = fill; g.textAlign = align; g.fillText(t, x, y); };
  g.fillStyle = '#17141F'; g.fillRect(0, 0, W, H);
  const title = winner < 0 ? tr`Empate` : tr`${m.names[winner]} venceu`; let size = 104;
  do { g.font = `900 ${size}px Titulo,serif`; size -= 4; } while (g.measureText(title).width > W - 160 && size > 40);
  text(title, 80, 190, g.font, winner < 0 ? '#EDEFD6' : m.colors[winner]);
  text(`${new Date(m.t).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })}, ${duration(ms)}${rounds ? `, ${rounds} ${rounds > 1 ? tr`rodadas` : tr`rodada`}` : ''}`, 80, 250, '600 36px Bricolage,sans-serif', '#B4AFC2');
  const c = draws ? plot(m, W - 160, tall) : { marks: [], lines: [], laps: [], seats: [] }, ox = 80, oy = 330;
  c.laps.forEach((x, k) => { if (k % 2) { g.fillStyle = '#211D2B'; g.fillRect(ox + x, oy, (c.laps[k + 1] || W - 160) - x, tall); } });
  c.seats.forEach(t => { g.fillStyle = m.colors[t.p]; g.beginPath(); g.roundRect(ox + t.from + 1.5, oy + tall + 20, Math.max(1, t.to - t.from - 3), 12, 4); g.fill(); });
  g.lineCap = g.lineJoin = 'round';
  c.marks.forEach(v => { g.strokeStyle = '#35303F'; g.lineWidth = 3; g.beginPath(); g.moveTo(ox, oy + c.y(v)); g.lineTo(W - 80, oy + c.y(v)); g.stroke(); });
  [...c.lines].sort((a, b) => (a.i === winner) - (b.i === winner)).forEach(l => {
    g.strokeStyle = m.colors[l.i]; g.lineWidth = l.i === winner ? 16 : 10; g.beginPath(); l.pts.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](ox + x, oy + y)); g.stroke();
  });
  c.lines.forEach(l => {
    const [x, y] = l.pts[l.pts.length - 1]; g.fillStyle = m.colors[l.i]; g.beginPath(); g.arc(ox + x, oy + y, l.gone ? 28 : 18, 0, 7); g.fill();
    if (l.gone) { g.save(); g.translate(ox + x - 18, oy + y - 18); g.scale(1.5, 1.5); g.fillStyle = '#14121A'; g.fill(new Path2D(GLYPHS.skull), 'evenodd'); g.restore(); }
  });
  const n = m.names.length, cols = n > 4 ? 3 : n, cw = (W - 160 - 20 * (cols - 1)) / cols, rows = Math.ceil(n / cols), ch = rows > 1 ? 104 : 170;
  m.lives.forEach((v, i) => {
    const x = 80 + (i % cols) * (cw + 20), y = oy + tall + 50 + Math.floor(i / cols) * (ch + 16);
    g.fillStyle = m.colors[i]; g.beginPath(); g.roundRect(x, y, cw, ch, 32); g.fill();
    let f = 32; do { g.font = `600 ${f}px Bricolage,sans-serif`; f -= 2; } while (g.measureText(m.names[i]).width > cw - 32 && f > 16);
    text(m.names[i], x + cw / 2, y + (rows > 1 ? 36 : 50), g.font, '#14121A', 'center');
    text(String(v).replace('-', '−'), x + cw / 2, y + ch - (rows > 1 ? 16 : 28), `800 ${rows > 1 ? 58 : 96}px Numeros,serif`, '#14121A', 'center');
  });
  if (song) { const verses = Balada.read(song), room = H - 90 - (oy + tall + 50 + (rows > 1 ? 224 : 170) + 90), lead = Math.min(50, room / (verses.length * 4 + (verses.length - 1) * .6)); versesOn(g, verses, 80, oy + tall + 50 + (rows > 1 ? 224 : 170) + 90, W - 160, Math.min(37, lead * .76), lead, lead * .6); }
  text(APP, W - 80, H - 50, '900 40px Titulo,serif', '#FEC93C', 'right');
  return sharePicture(cv, tr`${APP.toLowerCase()}-partida.png`);
}
async function sharePicture(cv, name) {
  const blob = await new Promise(ok => cv.toBlob(ok, 'image/png')), file = new File([blob], name, { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
/* A noite inteira numa imagem: o placar de quem jogou e cada partida, com quem venceu e de quê */
async function saveNight(list) {
  await Promise.all(['900 90px Titulo', '800 60px Numeros', '600 34px Bricolage'].map(f => document.fonts.load(f))).catch(() => {});
  const plain = (g, i) => { const p = g.ids[i] && Grupo.real(g.ids[i]); return brief(p ? p.name : g.names[i]); }, box = {}; // quem não está na lista entra pelo nome
  list.forEach(g => g.names.forEach((_, i) => { const n = plain(g, i), b = box[n] = box[n] || { n, c: g.colors[i], wins: 0, games: 0 }, p = g.ids[i] && Grupo.real(g.ids[i]); b.c = p ? p.color : g.colors[i]; b.games++; if (g.winner === i) b.wins++; }));
  const rank = Object.values(box).filter((b, _, all) => b.wins || !NOBODY.test(b.n) || !all.some(x => x.wins || !NOBODY.test(x.n))).sort((a, b) => b.wins - a.wins || a.games - b.games || a.n.localeCompare(b.n)), W = 1080, L = 80, R = W - 80, cols = rank.length > 4 ? 3 : rank.length, rows = Math.ceil(rank.length / cols), cw = (W - 160 - 20 * (cols - 1)) / cols, ch = rows > 1 ? 150 : 200, top = 330, shown = list.slice(0, 9), rh = 122, body = top + rows * (ch + 20) + 70;
  const H = Math.max(1350, body + shown.length * rh + (list.length > shown.length ? 60 : 0) + 130), cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cv.getContext('2d');
  const text = (t, x, y, font, fill, align = 'left', room = 0) => { let f = font; if (room) { let z = +f.match(/(\d+)px/)[1]; do { f = font.replace(/\d+px/, z + 'px'); g.font = f; z -= 2; } while (g.measureText(t).width > room && z > 18); } g.font = f; g.fillStyle = fill; g.textAlign = align; g.fillText(t, x, y); };
  g.fillStyle = '#17141F'; g.fillRect(0, 0, W, H);
  const lead = rank.filter(b => b.wins && b.wins === rank[0].wins), d = night(list[0].t); text(lead.length === 1 ? tr`A noite foi de ${lead[0].n}` : lead.length ? tr`Noite empatada` : tr`Noite sem vencedor`, L, 180, '900 100px Titulo,serif', lead.length === 1 ? lead[0].c : '#EDEFD6', 'left', W - 160);
  text(`${DAYS[d.getDay()]}, ${d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })}. ${list.length} ${list.length > 1 ? tr`partidas` : tr`partida`}, ${duration(list.reduce((a, x) => a + x.ms, 0))}`, L, 244, '600 36px Bricolage,sans-serif', '#B4AFC2', 'left', W - 160);
  rank.forEach((b, k) => { const x = L + (k % cols) * (cw + 20), y = top + Math.floor(k / cols) * (ch + 20); g.fillStyle = b.c; g.beginPath(); g.roundRect(x, y, cw, ch, 36); g.fill(); text(b.n, x + cw / 2, y + (rows > 1 ? 48 : 60), '600 34px Bricolage,sans-serif', '#14121A', 'center', cw - 32); text(String(b.wins), x + cw / 2, y + ch - (rows > 1 ? 26 : 38), `800 ${rows > 1 ? 78 : 104}px Numeros,serif`, '#14121A', 'center'); });
  shown.forEach((m, k) => {
    const y = body + k * rh, w = m.winner, c = w < 0 ? '#4A4558' : (m.ids[w] && Grupo.real(m.ids[w]) || { color: m.colors[w] }).color, deck = w >= 0 && (m.cmds || [])[w] || []; if (k) { g.fillStyle = '#2D2839'; g.fillRect(L, y, W - 160, 3); }
    g.fillStyle = c; g.beginPath(); g.roundRect(L, y + 28, 14, rh - 53, 7); g.fill(); const time = duration(m.ms); g.font = '800 40px Numeros,serif'; const tw = g.measureText(time).width;
    text(w < 0 ? tr`Empate` : tr`${plain(m, w)} venceu`, L + 44, y + (deck.length ? 60 : 76), '800 40px Bricolage,sans-serif', '#EDEFD6', 'left', W - 260 - tw); if (deck.length) text(Cartas.named(deck), L + 44, y + 100, '600 30px Bricolage,sans-serif', '#B4AFC2', 'left', W - 260 - tw); text(time, R, y + 76, '800 40px Numeros,serif', '#B4AFC2', 'right');
  });
  if (list.length > shown.length) text(tr`e mais ${list.length - shown.length}`, L, body + shown.length * rh + 46, '600 32px Bricolage,sans-serif', '#B4AFC2');
  text(APP, R, H - 50, '900 40px Titulo,serif', '#FEC93C', 'right'); return sharePicture(cv, tr`${APP.toLowerCase()}-noite.png`);
}

/* ---------- Estatísticas e Histórico: a mesma página, com o placar ou com as partidas ---------- */
const hist = { tab: 'placar', span: '', who: '', erased: null }; // span: '' é tudo, '2026' um ano, '2026-12' um mês
const DAYS = [tr`Domingo`, tr`Segunda`, tr`Terça`, tr`Quarta`, tr`Quinta`, tr`Sexta`, tr`Sábado`], MONTHS = [tr`Janeiro`, tr`Fevereiro`, tr`Março`, tr`Abril`, tr`Maio`, tr`Junho`, tr`Julho`, tr`Agosto`, tr`Setembro`, tr`Outubro`, tr`Novembro`, tr`Dezembro`];
const night = t => new Date(t - 6 * 36e5); // partida que passa da meia-noite ainda é da mesma noite
const stampOf = t => { const d = night(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const dayName = t => { const d = night(t), y = d.getFullYear(); const day = DAYS[d.getDay()], month = MONTHS[d.getMonth()].slice(0, 3), old = y !== new Date().getFullYear(); return LANG === 'en' ? `${day}, ${month} ${d.getDate()}${old ? ', ' + y : ''}` : `${day}, ${d.getDate()} ${month.toLowerCase()}${old ? ' ' + y : ''}`; };
const when = g => `${dayName(g.t)}, ${duration(g.ms)}${rounds(g.rounds)}`;
// O nome mostrado é o atual do jogador, não o que valia no dia. Curto, para caber numa linha
const seatName = (g, i) => { const p = g.ids[i] && Grupo.real(g.ids[i]); return esc(brief(p ? p.name : g.names[i])); };
const has = (g, id) => g.ids.some(x => x && (Grupo.real(x) || {}).id === id);
const wonBy = g => g.winner >= 0 && g.ids[g.winner] ? (Grupo.real(g.ids[g.winner]) || {}).id : null;
// Quem venceu leva a bandeira completa; os outros, só o pano
const champFlag = (g, i) => { const p = g.ids[i] && Grupo.real(g.ids[i]); return p ? banner(p) : pennant(g.colors[i]); };
const crewFlag = (g, i) => { const p = g.ids[i] && Grupo.real(g.ids[i]); return p ? flag(p) : pennant(g.colors[i]); };
const gameRow = g => `<button class="line match" data-open="${g.id}">${g.winner < 0 ? pennant('#4A4558') : champFlag(g, g.winner)}
  <span>${g.winner < 0 ? tr`Empate` : seatName(g, g.winner) + tr` venceu`}<small>${duration(g.ms)}${rounds(g.rounds)}</small></span><em>${g.colors.map((c, i) => i === g.winner ? '' : crewFlag(g, i)).join('')}</em>${icon('go')}</button>`;
function nights(list) {
  const by = new Map(); [...list].reverse().forEach(g => { const k = dayName(g.t); by.set(k, [...(by.get(k) || []), g]); });
  return [...by].map(([day, games]) => `<h2 class="split">${day}<small>${games.length > 1 ? tr`${games.length} partidas, ` : ''}${duration(games.reduce((a, g) => a + g.ms, 0))}</small>${games.length > 1 ? `<button class="nav invite" data-night="${games[0].id}" aria-label="${tr`Imagem da noite`}">${icon('share')}</button>` : ''}</h2><div class="group">${games.map(gameRow).join('')}</div>`).join('');
}
const chips = (attr, list, now) => `<div class="friends slide">${list.map(([id, label, c, p]) => `<button class="${c ? '' : 'plain'}" ${c ? `style="--c:${c}"` : ''} data-${attr}="${id}" aria-pressed="${id === now}">${p ? flag(p) : ''}${label}</button>`).join('')}</div>`;

function records(list) {
  const top = (from, f) => from.reduce((a, g) => !a || f(g) > f(a) ? g : a, null), out = [];
  const blow = top(list.filter(g => g.blow), g => g.blow.n), thin = top(list.filter(g => g.winner >= 0 && g.low >= 1), g => -g.low), long = top(list, g => g.ms), known = list.filter(g => g.starter !== null && g.winner >= 0);
  if (blow) out.push([blow, blow.blow.n, tr`maior golpe, de ${seatName(blow, blow.blow.by)}`, blow.colors[blow.blow.by]]);
  if (thin) out.push([thin, thin.low, tr`de vida, e ${seatName(thin, thin.winner)} ainda venceu`, thin.colors[thin.winner]]);
  if (list.length > 1) out.push([long, duration(long.ms), tr`a partida mais longa`]);
  if (known.length > 2) out.push([null, Math.round(100 * known.filter(g => g.winner === g.starter).length / known.length) + '%', tr`das vezes, quem começou venceu`]);
  return out.length ? `<h2>${tr`Recordes`}</h2><div class="records">${out.map(([g, n, text, c]) => `<${g ? `button data-open="${g.id}"` : 'div'}><b ${c ? `style="color:${c}"` : ''}>${n}</b><small>${text}</small></${g ? 'button' : 'div'}>`).join('')}</div>` : '';
}
// O estandarte deitado, em cartão: as duas cores e o símbolo sobre a costura
const reign = (tag, attr, a, title, line, strong) => `<${tag} class="reign" ${attr} style="--b1:${a.color};--b2:${deep(a.two)}"><span><b>${title}</b>${line ? `<small>${line}</small>` : ''}${strong ? `<small class="now-line">${strong}</small>` : ''}</span>
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M-8-8h32v64h-32z" fill="${deep(a.two)}" mask="url(#ins-${a.ins})"/><path d="M24-8h32v64h-32z" fill="${a.color}" mask="url(#ins-${a.ins})"/></svg></${tag}>`;
// O topo das Estatísticas: quem lidera. No empate, as bandeiras lado a lado
function leaders(lead, rank, of) {
  if (!lead.length) return '';
  const names = lead.map(p => esc(brief(p.name))), many = n => `${n} ${n > 1 ? tr`vitórias` : tr`vitória`}`;
  if (lead.length > 1) return `<div class="reign tied"><span><b>${tr`Empate na ponta`}</b><small>${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}</small><small>${tr`${many(lead[0].wins)} cada em ${of}`}</small></span><i>${lead.slice(0, 4).map(banner).join('')}</i></div>`;
  const p = lead[0], a = arms(p), next = rank[1], gap = next ? p.wins - next.wins : 0;
  const now = p.streak > 1 ? tr`${p.streak} seguidas até agora` : next ? tr`${many(gap)} à frente de ${esc(brief(next.name))}` : '';
  return reign('button', `data-who="${p.id}"`, a, tr`${names[0]} lidera`, tr`${many(p.wins)} em ${of}`, now);
}
const topDecks = list => { const rank = Decks.rank(list); return !rank.length ? '' : `<h2 class="split">${tr`Comandantes`}<small>${tr`vitórias`}</small></h2><div class="group">${rank.slice(0, 5).map(rankRow).join('')}${linkRow('data-act="ranks"', rank.length > 5 ? tr`Ver os ${rank.length} decks e as cores` : tr`Ver as cores`)}</div>`; };
function board(list) {
  const s = Grupo.stats(list), titles = epithets(Grupo), rank = Object.keys(s).map(id => ({ ...Grupo.people[id], ...s[id] })).filter(p => !p.gone).sort((a, b) => b.wins - a.wins || a.games - b.games || a.name.localeCompare(b.name));
  if (!rank.length) return `<p>${Grupo.sync.code ? tr`Dê nome aos jogadores para acompanhar as vitórias de cada um.` : tr`Aqui aparecem só os jogadores cadastrados na lista.`}</p>${records(list)}`;
  const lead = rank.filter(p => p.wins && p.wins === rank[0].wins), of = `${list.length} ${list.length > 1 ? tr`partidas` : tr`partida`}`;
  const last = list.slice(-5);
  return `${leaders(lead, rank, of)}
    <h2 class="split">${tr`Vitórias`}${last.length > 2 ? `<small>${tr`últimas ${last.length}`}</small>` : ''}</h2><div class="group">${rank.map(p => `<button class="line match" data-who="${p.id}"><b class="tally">${p.wins}</b>${banner(p)}<span>${esc(p.name)}<small>${tr`${Math.round(100 * p.wins / p.games)}% de ${p.games}${titles[p.id] ? ', ' + titles[p.id].title : ''}`}</small></span>${last.length > 2 ? `<em class="pips">${last.map(g => `<u class="${has(g, p.id) ? '' : 'off'}" ${wonBy(g) === p.id ? `style="background:${p.color}"` : ''}></u>`).join('')}</em>` : ''}${icon('go')}</button>`).join('')}</div>
    ${topDecks(list)}
    ${records(list)}`;
}
function historyPage() {
  Grupo.fresh(); const all = Grupo.list(), months = [...new Set(all.map(g => stampOf(g.t)))].reverse(), years = [...new Set(months.map(m => m.slice(0, 4)))];
  if (!months.some(m => m.startsWith(hist.span))) hist.span = '';
  const people = Object.keys(Grupo.stats(all)).map(id => Grupo.people[id]).filter(p => !p.gone).sort((a, b) => a.name.localeCompare(b.name)); if (!people.some(p => p.id === hist.who)) hist.who = '';
  const spaces = [...Grupos.ids, ...(Grupos.all.local.list().length || !Grupos.ids.length || Grupo.id === 'local' ? ['local'] : [])], placar = hist.tab === 'placar'; // na aba, o cabeçalho troca de grupo; durante a partida, são botões
  const list = placar ? all.filter(g => stampOf(g.t).startsWith(hist.span)) : all.filter(g => !hist.who || has(g, hist.who));
  const spans = [['', tr`Tudo`], ...(years.length > 1 ? years.map(y => [y, y]) : []), ...months.map(m => [m, MONTHS[+m.slice(5) - 1] + (years.length > 1 ? ' ' + m.slice(2, 4) : '')])];
  screen({ title: placar ? tr`Estatísticas` : tr`Histórico`, key: placar ? 'Estatísticas' : 'Histórico', tab: placar ? 'estatisticas' : 'historico', note: Grupo.sync.code ? esc(Grupo.title()) : Grupos.ids.length ? tr`Só neste aparelho` : '', back: goUp, foot: hist.erased ? toast(tr`Partida apagada`) : '',
    body: `${spaces.length > 1 && !opening ? chips('space', spaces.map(id => [id, esc(Grupos.all[id].title())]), Grupo.id) : ''}
      ${!all.length ? `<p>${tr`${placar ? tr`O placar aparece depois da primeira partida salva.` : tr`Nenhuma partida salva.`} Na partida, toque na lira e em Encerrar para guardar o resultado.`}</p>` : `${placar ? (months.length > 1 ? chips('span', spans, hist.span) : '') + board(list) : (people.length > 1 && all.length > 3 ? chips('only', [['', tr`Todos`], ...people.map(p => [p.id, esc(p.name), p.color, p])], hist.who) : '') + nights(list)}`}` }, b => {
    const d = b.dataset, erased = hist.erased; hist.erased = null;
    if (d.act === 'restore') { Grupo.drop(erased, false); return historyPage(); }
    if (d.night) { const day = dayName(Grupo.games[d.night].t); return saveNight(list.filter(g => dayName(g.t) === day)); }
    if (d.open) return matchPage(d.open, () => historyPage());
    if (d.who) return playerPage(d.who, () => historyPage());
    if (d.act === 'ranks') return rankPage(list, () => historyPage());
    if (d.rank) { const x = Decks.rank(list)[+d.rank]; return deckPage(x.p.id, x.c, () => historyPage()); }
    if (d.space) { Grupos.use(d.space); hist.span = hist.who = ''; }
    if (d.span !== undefined) hist.span = d.span; if (d.only !== undefined) hist.who = d.only;
    historyPage(); if (d.space) $('.list', layer).scrollTop = 0;
  });
  if (placar) Cartas.learn(Decks.rank(list).flatMap(d => d.c), () => { if (($('.page', layer) || { dataset: {} }).dataset.key === 'Estatísticas' && !$('.veil', layer)) historyPage(); });
  const on = $('.slide:last-of-type [aria-pressed="true"]', layer); if (on) on.parentNode.scrollLeft = on.offsetLeft - 60;
}

/* ---------- Uma partida ---------- */
// O cartão de quem venceu. A cor viva é a que a pessoa usou na mesa, a mesma do gráfico: se jogou com a reserva, as duas trocam de lado
function winnerCard(g, who) {
  const i = g.winner, p = i >= 0 && g.ids[i] && Grupo.real(g.ids[i]), low = i >= 0 && g.low >= 1 && g.low <= 10 ? tr`caiu até ${g.low} de vida` : '', cmd = i >= 0 && esc(Cartas.named((g.cmds || [])[i]));
  if (!p) return `<div class="fame"><b>${i < 0 ? tr`Empate` : who[i] + tr` venceu`}</b>${low ? `<small>${low}</small>` : ''}</div>`;
  const a = arms(p), c = g.colors[i];
  return reign('div', '', { ins: a.ins, color: c, two: c === a.color ? a.two : a.color }, tr`${seatName(g, i)} venceu`, cmd ? tr`com ${cmd}` : '', low);
}
let seen = {}; // a partida aberta, para redesenhar quando chega novidade do grupo
// Quem ficou em que lugar, com o comandante e como caiu: igual no resultado e no histórico
function placing(g) {
  const at = Grupo.places(g), who = savedMatch(g).names.map(esc), order = g.names.map((_, i) => i).sort((a, b) => at ? at[a] - at[b] : (b === g.winner) - (a === g.winner) || g.lives[b] - g.lives[a]);
  const fell = i => { const o = (g.outs || []).find(x => x[0] === i), by = o && o[2] >= 0 && o[2] !== i ? who[o[2]] : ''; return !o ? (g.falls || []).includes(i) ? tr`caiu` : '' : o[1] === 'p' ? tr`caiu por veneno` : o[1] === 'c' ? tr`caiu para o comandante${by ? tr` de ` + by : ''}` : by ? tr`caiu para ` + by : tr`caiu sem vida`; };
  const how = i => [...((g.cmds || [])[i] || []).map(t => esc(Cartas.named([t]))), i === g.winner ? '' : fell(i)].filter(Boolean).map(t => `<small>${t}</small>`).join('');
  return `<div class="group">${order.map(i => `<div class="line"><u class="crest num" style="--c:${g.colors[i]}">${at ? nth(at[i]) : i === g.winner ? glyph('monarch') : ''}</u><span>${who[i]}${how(i)}</span><b class="finale">${minus(g.lives[i])}</b></div>`).join('')}</div>`;
}
function matchPage(id, back) {
  seen = { id, back }; const g = Grupo.games[id], m = savedMatch(g), who = m.names.map(esc);
  const left = Grupo.manages() ? 0 : Grupo.left(id), can = Grupo.edits(id);
  screen({ title: tr`Partida`, note: `${when(g)}${g.bracket ? ', ' + BRACKETS[g.bracket - 1] : ''}`, tint: g.winner < 0 ? TINT.paper : g.colors[g.winner], back,
    body: `${winnerCard(g, who)}${chartOf(m)}
      ${placing(g)}
      <div class="pairBtns">${g.song ? `<button class="sweep" data-act="song">${icon('scroll')}${tr`Ler a balada`}</button>` : ''}<button class="sweep" data-act="image">${icon('share')}${tr`Imagem`}</button>${opening && g.log ? `${cfg.sound ? `<button class="sweep" data-act="listen">${icon('sound')}${tr`Ouvir`}</button>` : ''}${canFilm() ? `<button class="sweep" data-act="film">${icon('film')}${tr`Vídeo`}</button>` : ''}` : ''}</div>
      ${left ? `<p>${tr`Você salvou esta partida e pode corrigi-la por mais ${Math.ceil(left / 60000)} min.`}</p>` : ''}`,
    foot: can ? `<div class="twins"><button class="wide dark" data-act="edit">${tr`Editar`}</button><button class="wide dark" data-act="drop" data-sure="${tr`Apagar a partida?`}" data-why="${tr`Ela sai do histórico e das estatísticas.`}">${tr`Apagar`}</button></div>` : '' }, b => {
    const act = b.dataset.act, again = () => matchPage(id, back);
    if (act === 'song') return balladPage(id, again);
    if (act === 'image') return saveImage(m);
    if (act === 'listen') return replay(g, score, again);
    if (act === 'film') return replay(g, filmPage, again);
    if (!Grupo.edits(id)) return again(); // o prazo acabou com a tela aberta
    if (act === 'edit') return editPage(id, again);
    Grupo.drop(id); hist.erased = id; hist.tab = 'partidas'; historyPage();
  });
}
function balladPage(id, back) {
  const g = Grupo.games[id], list = g.names.map((_, i) => seatName(g, i));
  screen({ title: tr`A balada`, mark: 'scroll', tint: g.winner < 0 ? TINT.paper : g.colors[g.winner], note: when(g), back, body: `${Balada.html(g.song, list, g.colors)}<div class="legend">${g.lives.map((v, i) => `<span style="--c:${g.colors[i]}"><i class="cut">${list[i]}</i><b>${minus(v)}</b></span>`).join('')}</div>` });
}
function editPage(id, back, e = null) {
  const g = Grupo.games[id]; e = e || { winner: g.winner, bracket: g.bracket, t: g.t, ids: [...g.ids], names: g.names.map((_, i) => savedMatch(g).names[i]), cmds: g.names.map((_, i) => ((g.cmds || [])[i] || []).slice()), open: null };
  const d0 = new Date(e.t), day = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`, again = x => editPage(id, back, { ...e, ...x });
  const el = screen({ title: tr`Editar partida`, upright: true, tint: TINT.paper, back,
    body: `<h2>${tr`Quem venceu?`}</h2><div class="tiles">${e.names.map((n, i) => `<button class="row pick" data-win="${i}" style="--c:${g.colors[i]}" aria-pressed="${e.winner === i}"><i class="cut">${esc(brief(n))}</i></button>`).join('')}<button class="row${e.names.length % 2 ? '' : ' full'}" data-win="-1" aria-pressed="${e.winner === -1}">${tr`Empate`}</button></div>
      <h2>${tr`Quem jogou`}</h2><div class="group">${e.names.map((n, i) => `<button class="line" data-seat="${i}" aria-expanded="${e.open === i}"><u class="dot" style="background:${g.colors[i]}"></u><span>${esc(n)}<small>${e.cmds[i].length ? esc(Cartas.named(e.cmds[i])) : tr`Sem comandante`}</small></span>${icon(e.open === i ? 'x' : 'go')}</button>${e.open === i ? `<div class="inside"><div class="friends">${Grupo.roster().map(p => `<button data-put="${p.id}" style="--c:${p.color}" aria-pressed="${e.ids[i] === p.id}">${esc(p.name)}</button>`).join('')}</div><button class="sweep" data-act="cmdr">${icon('pen')}${tr`${e.cmds[i].length ? tr`Trocar` : tr`Dizer`} o comandante`}</button></div>` : ''}`).join('')}</div>
      <h2>${tr`Data`}</h2><div class="person"><input type="date" value="${day}" aria-label="${tr`Data da partida`}"></div>
      <h2>${tr`Bracket${e.bracket ? ': ' + BRACKETS[e.bracket - 1] : ''}`}</h2><div class="seg" style="--n:5">${[1, 2, 3, 4, 5].map(n => `<button data-b="${n}" aria-pressed="${e.bracket === n}">${n}</button>`).join('')}</div>
      ${e.winner !== g.winner && g.song ? `<p>${tr`A balada conta a vitória de antes, então será refeita ou retirada.`}</p>` : ''}`,
    foot: `<button class="wide" data-act="save">${tr`Salvar`}</button>` }, b => {
    const d = b.dataset;
    if (d.win) return again({ winner: +d.win });
    if (d.b) return again({ bracket: e.bracket === +d.b ? 0 : +d.b });
    if (d.seat) return again({ open: e.open === +d.seat ? null : +d.seat });
    if (d.put) { // quem já está em outro lugar troca com este
      const i = e.open, j = e.ids.findIndex(x => x && (Grupo.real(x) || {}).id === d.put), ids = [...e.ids], names = [...e.names];
      if (j >= 0 && j !== i) { ids[j] = ids[i]; names[j] = names[i]; } ids[i] = d.put; names[i] = Grupo.people[d.put].name; return again({ ids, names });
    }
    if (d.act === 'cmdr') { const i = e.open; return commanderPage({ who: esc(e.names[i]), tint: g.colors[i], now: e.cmds[i], decks: () => Decks.ready(e.ids[i]) }, list => again({ cmds: e.cmds.map((c, j) => j === i ? list : c) })); }
    if (!Grupo.edits(id)) return back();
    const moved = e.winner !== g.winner, open = state.result && 'g' + began() === id; let song = g.song;
    if (moved && open) { state.result.winner = e.winner; song = state.result.song = Balada.write(Balada.facts()); save(); } else if (moved) song = undefined;
    const m = savedMatch(g), low = !moved ? g.low : e.winner >= 0 && m.rows.length ? Math.min(...m.rows.map(r => r[e.winner])) : undefined;
    Grupo.change(id, { winner: e.winner, bracket: e.bracket, t: e.t, ids: e.ids, names: e.names.map(n => n.slice(0, NAME)), song, low, ...(e.cmds.some(c => c.length) || g.cmds ? { cmds: e.cmds } : {}) });
    back();
  });
  $('input[type=date]', el).onchange = x => { const [y, mo, da] = x.target.value.split('-').map(Number); if (!y) return; const t = new Date(e.t); t.setFullYear(y, mo - 1, da); again({ t: Math.min(t.getTime(), Date.now()) }); };
}

/* ---------- Comandante ---------- */
const seatCards = i => (state.cmds && state.cmds[i]) || [];
function seatCommander(i) {
  const p = Grupos.use(matchSpace()).find(rawName(i));
  commanderPage({ who: name(i), tint: color(i), now: seatCards(i), decks: () => p ? Decks.ready(p.id) : [] }, list => { state.cmds = { ...state.cmds, [i]: list }; save(); update(); playerSheet(i); });
}
const MANA = { W: '#EDEFD6', U: '#4F99F9', B: '#8D7FA8', R: '#FA5F3B', G: '#5CC879' };
const manaDots = list => `<em class="mana">${[...'WUBRG'].filter(k => list.some(c => (c.c || '').includes(k))).map(k => `<u style="background:${MANA[k]}"></u>`).join('')}</em>`;
const sortRow = (n, many, lot = false) => `<div class="order"><h2>${n} ${n === 1 ? 'deck' : 'decks'}</h2>${many && lot ? `<button data-lot="1">${icon('dice')}${tr`Sortear`}</button>` : ''}${many ? `<button data-order="1" aria-label="${tr`Ordem: ${Decks.ORDERS[Decks.order()]}. Toque para trocar`}">${icon('sort')}${Decks.ORDERS[Decks.order()]}</button>` : ''}</div>`;
const deckLine = (c, attr, end) => `<button class="line" ${attr}><span>${esc(Cartas.named(c))}</span>${manaDots(c.map(Cartas.read))}${icon(end)}</button>`;
/* Escolher o comandante: os decks da pessoa e a busca. Serve à página e à gaveta da tela inicial.
   changed: a escolha mudou. taken: escolheu um deck pronto, que já vem completo */
const PICKER = `<div class="chosen"></div><div class="person"><input maxlength="40" aria-label="${tr`Nome do comandante`}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></div><div class="found"></div>`;
function deckPicker(el, { now, decks: source = () => [], changed = () => {}, taken }) {
  let list = [...now], shown = [], decks = source(); const input = $('.person input', el), box = $('.found', el);
  const card = (c, k) => `<button class="line" data-card="${k}"><span>${esc(c.n)}${c.p && c.p !== c.n ? `<small>${esc(c.p)}</small>` : ''}</span>${manaDots([c])}${icon('plus')}</button>`;
  const paint = () => {
    $('.chosen', el).innerHTML = list.length ? `<div class="group">${list.map((t, k) => deckLine([t], `data-off="${k}" aria-label="${tr`Tirar ${esc(Cartas.named([t]))}`}"`, 'x')).join('')}</div>` : '';
    input.parentNode.hidden = list.length > 1; input.placeholder = list.length ? tr`Tem um segundo comandante?` : tr`Buscar, em português ou inglês`;
  };
  const find = () => {
    const text = input.value.trim(); box.scrollTop = 0;
    if (!text) { Cartas.stop(); box.innerHTML = !list.length && decks.length ? `${sortRow(decks.length, decks.length > 1, true)}<div class="group">${decks.map((c, k) => deckLine(c, `data-deck="${k}"`, 'plus')).join('')}</div>` : ''; return; }
    Cartas.search(text, (cards, how) => {
      if (!box.isConnected) return; shown = cards; const over = how === 'done' || how === 'offline', free = over && text.length > 2 && !cards.length;
      box.innerHTML = `${cards.length ? `<div class="group">${cards.map(card).join('')}</div>` : ''}${free ? `<div class="group"><button class="line" data-free="1"><span>${tr`Usar “${esc(text)}”`}<small>${how === 'offline' ? tr`Sem internet para procurar a carta` : tr`Nenhum comandante com esse nome`}</small></span>${icon('plus')}</button></div>` : how === 'busy' && !cards.length ? `<p>${tr`Procurando…`}</p>` : ''}`;
    });
  };
  input.oninput = find; input.onkeydown = e => { if (e.key === 'Enter') input.blur(); };
  const resort = () => { if (!box.isConnected) return; decks = source(); if (!input.value.trim()) find(); };
  paint(); find(); Cartas.learn([...list, ...decks.flat()], () => { if (box.isConnected) paint(); resort(); });
  // Na dúvida, a sorte escolhe: a luz corre pelos decks, perde força e para em um
  let spinning = false;
  const draw = () => {
    if (spinning) return; spinning = true; const goal = random(decks.length), rows = [...box.querySelectorAll('[data-deck]')], steps = still() ? 0 : 9 + goal; let n = 0;
    const land = () => { spinning = false; if (!box.isConnected) return; list = [...decks[goal]]; changed(list); if (cfg.sound) Som.turn(); paint(); find(); };
    const step = () => {
      if (!box.isConnected) return; const at = ((goal - (steps - n)) % rows.length + rows.length) % rows.length; rows.forEach((q, k) => q.classList.toggle('lit', k === at)); rows[at].scrollIntoView({ block: 'nearest' }); if (cfg.sound) Som.tick(n % 2);
      if (n++ >= steps) return setTimeout(land, 420); setTimeout(step, 55 + 190 * Math.pow(n / steps, 3));
    };
    if (steps) step(); else land();
  };
  return { list: () => list, tap(b) {
    if (spinning) return true;
    const d = b.dataset; if (d.order) { Decks.turn(); resort(); return true; } if (d.lot) { draw(); return true; } if (!d.off && !d.deck && !d.card && !d.free) return false;
    if (d.deck) { list = [...decks[+d.deck]]; changed(list); if (taken) { Cartas.stop(); taken(list); return true; } }
    else if (d.off) list.splice(+d.off, 1);
    else { const c = d.free ? Cartas.typed(input.value) : shown[+d.card]; if (!d.free) Cartas.keep([c]); if (!list.some(x => x.split('|')[0] === c.n)) list = [...list, Cartas.pack(c)].slice(-2); input.value = ''; input.blur(); }
    changed(list); paint(); find(); return true;
  } };
}
function commanderPage({ who, tint, now, decks }, done) {
  const end = () => { Cartas.stop(); done(pick.list()); };
  const el = screen({ title: tr`Comandante`, note: who, upright: true, tint, back: end, body: PICKER, foot: `<button class="wide" data-act="ok">${tr`Pronto`}</button>` }, b => { if (!pick.tap(b) && b.dataset.act === 'ok') end(); });
  const pick = deckPicker(el, { now, decks, taken: done });
}
/* Um deck: como vai, contra quem ganha e perde, e como cai */
function deckPage(id, c, back) {
  const p = Grupo.real(id), d = Decks.file(p.id, c), foes = Object.values(d.foes).filter(f => f.ahead + f.behind).sort((a, b) => b.ahead + b.behind - a.ahead - a.behind || a.who.localeCompare(b.who)), gap = f => f.ahead - f.behind;
  const often = foes.filter(f => f.ahead + f.behind > 1).sort((a, b) => gap(a) - gap(b)), worst = often[0] && gap(often[0]) < 0 ? often[0] : null, prey = often.length && gap(often[often.length - 1]) > 0 ? often[often.length - 1] : null, here = d.list.filter(x => x[2] === Grupo).map(x => x[0]);
  const cell = (b, t) => `<div><b>${b}</b>${t}</div>`, falls = [[d.falls.v, tr`sem vida`, tr`sem vida`], [d.falls.c, tr`por comandante`, tr`por comandante`], [d.falls.p, tr`por veneno`, tr`por veneno`]].filter(x => x[0]);
  const el = screen({ title: tr`Deck`, note: tr`de ${esc(p.name)}`, upright: true, tint: p.color, back, body: `<div class="fame deckName"><b>${c.map(t => esc(Cartas.named([t]))).join('<br>')}</b>${manaDots(c.map(Cartas.read))}</div>
    ${d.games ? `<div class="stats">${cell(`${d.wins}/${d.games}`, tr`vitórias`)}${cell(Math.round(100 * d.wins / d.games) + '%', tr`de vitórias`)}${cell(d.placed ? (d.sum / d.placed).toFixed(1).replace('.', COMMA) + tr`º` : '–', tr`posição média`)}${cell(duration(d.ms / d.games), tr`por partida`)}${cell(d.best, d.best === 1 ? tr`vitória seguida` : tr`vitórias seguidas`)}${cell(duration(d.ms), tr`de jogo`)}</div>` : `<p>${tr`Este deck ainda não jogou.`}</p>`}
    ${foes.length ? `<h2 class="split">${tr`Contra cada um`}<small>${tr`quem foi mais longe`}</small></h2><div class="group">${foes.slice(0, 12).map(f => `<div class="line duel"><span>${f.c.length ? esc(Cartas.named(f.c)) : esc(f.who)}<small>${[f.c.length ? esc(f.who) : '', f === worst ? tr`carrasco` : f === prey ? tr`freguês` : ''].filter(Boolean).join(', ')}</small></span><i><u style="flex:${f.ahead};background:${p.color}"></u><u style="flex:${f.behind};background:${f.color === p.color ? '#EDEFD6' : f.color}"></u></i><b>${f.ahead}–${f.behind}</b></div>`).join('')}</div>` : ''}
    ${falls.length ? `<h2>${tr`Como cai`}</h2><div class="stats">${falls.map(([n, t]) => cell(n, `${n === 1 ? tr`queda` : tr`quedas`} ${t}`)).join('')}</div>` : ''}
    ${here.length ? `<h2>${tr`Partidas`}</h2><div class="group">${here.slice(-5).reverse().map(gameRow).join('')}</div>` : ''}` }, b => { if (b.dataset.open) matchPage(b.dataset.open, () => deckPage(id, c, back)); });
  Cartas.learn(c, () => { if (el.isConnected) deckPage(id, c, back); });
}
/* Os comandantes do grupo: quem vence mais, e com que cores */
const MANA_NAME = { W: tr`Branco`, U: tr`Azul`, B: tr`Preto`, R: tr`Vermelho`, G: tr`Verde` };
const rankRow = (d, k) => `<button class="line" data-rank="${k}"><b class="tally">${d.wins}</b><span>${esc(Cartas.named(d.c))}<small>${tr`${esc(d.p.name)}, ${Math.round(100 * d.wins / d.games)}% de ${d.games}`}</small></span>${manaDots(d.c.map(Cartas.read))}${icon('go')}</button>`;
function hues(rank) {
  const s = {}; rank.forEach(d => { const has = new Set(d.c.flatMap(t => [...(Cartas.read(t).c || '')])); has.forEach(k => { const x = s[k] = s[k] || { games: 0, wins: 0 }; x.games += d.games; x.wins += d.wins; }); });
  const top = Math.max(.01, ...Object.values(s).map(x => x.wins / x.games)); return Object.keys(s).length < 2 ? '' : `<h2 class="split">${tr`Cores`}<small>${tr`vitórias dos decks que têm a cor`}</small></h2><div class="group hues5">${[...'WUBRG'].map(k => { const x = s[k] || { games: 0, wins: 0 }, v = x.games ? x.wins / x.games : 0; return `<div aria-label="${tr`${MANA_NAME[k]}: ${Math.round(v * 100)}% de ${x.games}`}"><b>${x.games ? Math.round(v * 100) + '%' : '–'}</b><i><u style="height:${Math.round(100 * v / top)}%;background:${MANA[k]}"></u></i><small>${x.wins}/${x.games}</small></div>`; }).join('')}</div>`;
}
function rankPage(list, back) {
  const rank = Decks.rank(list), el = screen({ title: tr`Comandantes`, key: 'Ranking', note: esc(Grupo.title()), upright: true, tint: TINT.paper, back, body: `${hues(rank)}<h2 class="split">${tr`Decks`}<small>${tr`vitórias`}</small></h2><div class="group">${rank.map(rankRow).join('')}</div>` }, b => { const d = rank[+b.dataset.rank]; if (d) deckPage(d.p.id, d.c, () => rankPage(list, back)); });
  Cartas.learn(rank.flatMap(d => d.c), () => { if (el.isConnected) rankPage(list, back); });
}
/* Os decks de alguém: adicionar e remover. O removido sai da hora de escolher; as partidas dele ficam */
function decksPage(id, back) {
  const p = Grupo.real(id), all = Decks.sort(Decks.of(p.id).filter(d => !d.off)), here = () => { const y = $('.list', layer).scrollTop; decksPage(id, back); $('.list', layer).scrollTop = y; };
  const row = (d, k) => `<div class="line deck"><button class="open" data-file="${k}"><span>${esc(Cartas.named(d.c))}<small>${d.games ? tr`${d.wins} ${d.wins === 1 ? tr`vitória` : tr`vitórias`} em ${d.games} ${d.games === 1 ? tr`partida` : tr`partidas`}` : tr`Ainda não jogou`}${manaDots(d.c.map(Cartas.read))}</small></span></button><button class="bin" data-bin="${k}" aria-label="${tr`Remover ${esc(Cartas.named(d.c))}`}">${icon('trash')}</button></div>`;
  const el = screen({ title: tr`Comandantes`, note: esc(p.name), upright: true, tint: p.color, back,
    body: all.length ? `${sortRow(all.length, all.length > 1)}<div class="group">${all.map(row).join('')}</div>` : `<p>${tr`Nenhum deck por aqui. Os comandantes das próximas partidas salvas aparecem sozinhos.`}</p>`,
    foot: `<button class="wide" data-act="add">${tr`Adicionar comandante`}</button>` }, b => {
    if (b.dataset.act === 'add') return commanderPage({ who: esc(p.name), tint: p.color, now: [] }, list => { if (list.length) Decks.say(p.id, list, false); here(); });
    if (b.dataset.order) { Decks.turn(); return here(); }
    if (b.dataset.file) return deckPage(p.id, all[+b.dataset.file].c, here);
    const d = all[+b.dataset.bin];
    dialog(el, { title: tr`Remover ${esc(Cartas.named(d.c))}?`, yes: tr`Remover`, risky: true, body: d.games ? `<p>${tr`Sai da lista de decks. As partidas e as vitórias continuam nas estatísticas.`}</p>` : '' }, (_, shut) => { shut(); Decks.say(p.id, d.c, d.games ? true : null); here(); });
  });
  Cartas.learn(all.flatMap(d => d.c), () => { if (el.isConnected && !$('.veil', el)) here(); });
}
const deckRow = id => { const n = Decks.ready(id).length; return `<button class="line" data-act="decks">${icon('crown').replace('"ic"', '"ic lead"')}<span>${tr`Comandantes`}</span><em>${n || tr`Adicionar`}</em>${icon('go')}</button>`; };

/* ---------- O jogador ---------- */
function playerPage(id, back, { msg = '' } = {}) {
  const p = Grupo.real(id), s = Grupo.stats()[p.id] || { games: 0, wins: 0, ms: 0, best: 0, placed: 0, foes: {} };
  const me = (Grupo.me() || {}).id === p.id, boss = Grupo.manages(), edits = me || boss;
  const mine = Grupo.list().filter(g => has(g, p.id)), at = g => g.ids.findIndex(x => x && (Grupo.real(x) || {}).id === p.id), fame = epithets(Grupo)[p.id];
  const foes = Object.entries(s.foes).map(([k, f]) => ({ ...Grupo.people[k], ...f })).filter(f => !f.gone && f.ahead + f.behind).sort((a, b) => b.games - a.games);
  const gap = f => f.ahead - f.behind, ends = foes.filter(f => f.games > 2).sort((a, b) => gap(a) - gap(b)), worst = ends[0] && gap(ends[0]) < 0 ? ends[0].id : null, prey = ends.length && gap(ends[ends.length - 1]) > 0 ? ends[ends.length - 1].id : null;
  const cards = {}; mine.forEach(g => { const i = at(g), list = (g.cmds || [])[i] || []; if (!list.length) return; const k = Decks.key(list), c = cards[k] = cards[k] || { list, games: 0, wins: 0 }; c.games++; if (g.winner === i) c.wins++; });
  const falls = { c: 0, p: 0, v: 0 }; let first = 0, slow = [0, 0]; mine.forEach(g => { const i = at(g), o = (g.outs || []).find(x => x[0] === i); if (o) falls[o[1]]++; if ((g.falls || []).length > 1 && g.falls[0] === i) first++; if (g.pace && g.pace[i]) { slow[0] += g.pace[i]; slow[1]++; } });
  const cell = (n, one, many) => n ? `<div><b>${n}</b>${n === 1 ? one : many}</div>` : '', facts = cell(first, tr`vez, o primeiro a cair`, tr`vezes, o primeiro a cair`) + cell(falls.c, tr`queda por comandante`, tr`quedas por comandante`) + cell(falls.p, tr`queda por veneno`, tr`quedas por veneno`) + (slow[1] ? `<div><b>${fmt(1000 * slow[0] / slow[1])}</b>${tr`por turno, em média`}</div>` : '');
  const el = screen({ title: me ? tr`Meu desempenho` : tr`Jogador`, tint: p.color, upright: true, back, body: `${me ? `<div class="group"><button class="line match" data-act="profile">${banner(p)}<span>${esc(p.name)}<small>${tr`Editar meu perfil`}</small></span>${icon('go')}</button></div>` : `<div class="person"><button class="swatch held" data-act="arms" aria-label="${tr`Mudar o estandarte`}" ${edits ? '' : 'disabled'}>${banner(p)}</button><input maxlength="${NAME}" value="${esc(p.name)}" aria-label="${tr`Nome`}" ${edits ? '' : 'readonly'} autocomplete="off" autocorrect="off" enterkeyhint="done"></div>`}
    ${msg ? `<p role="status">${msg}</p>` : ''}
    ${fame ? `<div class="fame"><b>${fame.title}</b><small>${fame.why}</small></div>` : ''}
    ${edits && !me ? `<div class="group"><button class="line" data-act="arms">${icon('arms').replace('"ic"', '"ic lead"')}<span>${tr`Estandarte`}</span><em>${SYMBOLS[arms(p).ins][0]}</em>${icon('go')}</button><button class="line" data-act="tune">${icon('note').replace('"ic"', '"ic lead"')}<span>${tr`Tema`}</span>${p.tune ? miniTune(p, p.color) : `<em>${tr`Compor`}</em>`}${icon('go')}</button>${deckRow(p.id)}</div>` : ''}
    ${s.games ? `<div class="stats"><div><b>${s.wins}/${s.games}</b>${tr`vitórias`}</div><div><b>${Math.round(100 * s.wins / s.games)}%</b>${tr`de vitórias`}</div><div><b>${s.placed ? (s.sum / s.placed).toFixed(1).replace('.', COMMA) + tr`º` : '–'}</b>${tr`posição média`}</div>
      <div><b>${s.best}</b>${s.best === 1 ? tr`vitória seguida` : tr`vitórias seguidas`}</div><div><b>${duration(s.ms / s.games)}</b>${tr`por partida`}</div><div><b>${duration(s.ms)}</b>${tr`de jogo`}</div></div>` : `<p>${tr`Ainda sem partidas salvas.`}</p>`}
    ${foes.length ? `<h2 class="split">${tr`Contra cada um`}<small>${tr`quem foi mais longe`}</small></h2><div class="group">${foes.map(f => `<div class="line duel"><span>${esc(f.name)}${f.id === worst ? `<small>${tr`carrasco`}</small>` : f.id === prey ? `<small>${tr`freguês`}</small>` : ''}</span><i><u style="flex:${f.ahead};background:${p.color}"></u><u style="flex:${f.behind};background:${f.color}"></u></i><b>${f.ahead}–${f.behind}</b></div>`).join('')}</div>` : ''}
    ${Object.keys(cards).length ? `<h2 class="split">${tr`Comandantes`}<small>${tr`vitórias`}</small></h2><div class="group">${Object.values(cards).sort((a, b) => b.games - a.games || b.wins - a.wins).map(c => `<button class="line duel" data-file="${esc(JSON.stringify(c.list))}"><span>${esc(Cartas.named(c.list))}</span><b>${c.wins}/${c.games}</b>${icon('go')}</button>`).join('')}${me ? linkRow('data-act="decks"', tr`Gerenciar meus comandantes`) : ''}</div>` : ''}
    ${facts ? `<h2>${first || falls.c || falls.p ? tr`Como cai` : tr`Ritmo`}</h2><div class="stats">${facts}</div>` : ''}
    ${mine.length ? `<h2>${tr`Últimas partidas`}</h2><div class="group">${mine.slice(-3).reverse().map(gameRow).join('')}${mine.length > 3 ? linkRow('data-act="all"', tr`Ver as ${mine.length}`) : ''}</div>` : ''}
    ${me ? `<div class="group">${linkRow('data-act="swap"', tr`Este não sou eu`)}</div>` : boss ? `<div class="group">${linkRow('data-act="merge"', tr`Unir com outro jogador`)}${linkRow(`data-act="hide" data-sure="${tr`Tirar ${esc(p.name)} da lista?`}" data-why="${tr`As partidas continuam no histórico. Se voltar a jogar, reaparece.`}" data-yes="${tr`Tirar`}"`, tr`Tirar da lista`, '', '', 'trash')}</div>` : ''}`
  }, b => {
    const act = b.dataset.act;
    if (b.dataset.open) return matchPage(b.dataset.open, () => playerPage(p.id, back));
    if (b.dataset.file) return deckPage(p.id, JSON.parse(b.dataset.file), () => playerPage(p.id, back));
    if (act === 'all') { Object.assign(hist, { tab: 'partidas', who: p.id }); return historyPage(); }
    if (act === 'profile') { const at = Grupo.id; return profilePage(() => { Grupos.use(at); playerPage(p.id, back); }); }
    if (act === 'arms') return bannerPage(p.id, () => playerPage(p.id, back));
    if (act === 'tune') return themePage(p.id, () => playerPage(p.id, back));
    if (act === 'decks') return decksPage(p.id, () => playerPage(p.id, back));
    if (act === 'swap') return whoPage(goUp);
    if (act === 'merge') return mergePage([p.id], p.id, () => playerPage(p.id, back));
    Grupo.edit(p.id, { gone: true }); back();
  });
  const input = $('input', el); if (!input) return; // o próprio nome se muda no perfil
  input.onchange = () => {
    const to = input.value.trim(), other = to && Grupo.find(to); if (!to || to === p.name) { input.value = p.name; return; }
    if (other && other.id !== p.id) return boss ? mergePage([p.id, other.id], other.id, () => playerPage(p.id, back)) : playerPage(p.id, back, { msg: tr`Já existe ${esc(other.name)} no grupo. Se é a mesma pessoa, peça ao criador para unir os dois.` });
    renameSeats(p.name, to); Grupo.edit(p.id, { name: to }); playerPage(p.id, back);
  };
  input.onkeydown = e => { if (e.key === 'Enter') input.blur(); };
}

/* ---------- Voltar a ser o dono em outro aparelho ---------- */
function claimPage(back, msg = '') {
  const el = screen({ title: tr`Sou o dono`, upright: true, tint: TINT.paper, back, body: `<p>${tr`Digite o código do dono, que aparece na página do grupo no aparelho que o criou.`}</p><div class="person"><input maxlength="10" placeholder="${tr`Código de 8 letras`}" aria-label="${tr`Código do dono`}" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></div>${msg ? `<p role="status">${msg}</p>` : ''}`,
    foot: `<button class="wide" data-act="ok">${tr`Confirmar`}</button>` }, async () => await Grupo.claim($('input', el).value) ? groupPage(tr`Pronto. Você é o dono deste grupo.`) : claimPage(back, tr`Esse não é o código do dono.`));
  $('input', el).onkeydown = e => { if (e.key === 'Enter') $('[data-act=ok]', el).click(); };
}
