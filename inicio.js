/* Tela inicial: a mesa é a tela. Cada lugar mostra quem senta ali, virado como vai ficar na partida.
   Tocar num lugar escolhe a pessoa e a cor; o botão do centro, onde depois fica a lira, troca o formato.
   Grupo, vida, turnos e dado são ajustes em volta dela. */
let opening = false; // sem partida: o app está na tela inicial
let drawer = null; // gaveta aberta: 'space', 'life' ou o número de um lugar

// Onde a lira vai ficar neste formato, em % da altura
function lyreSpot(l) {
  if (l.menu === null) return 50;
  const rows = l.rows.split(' ').map(parseFloat), sum = a => a.reduce((x, y) => x + y, 0); return sum(rows.slice(0, l.menu + 1)) / sum(rows) * 100;
}
function stage() {
  const l = currentLayout();
  return `<div class="stage"><div class="board" style="grid-template-rows:${l.rows}">${l.seats.map((s, i) => `<button class="seat${s[4] % 180 ? ' turned' : ''}${drawer === i ? ' on' : ''}${cfg.players[i].name.trim() ? '' : ' empty'}" data-seat="${i}" style="${seatStyle(s)};--c:${color(i)}" aria-label="${name(i)}: escolher jogador e cor"><span style="transform:rotate(${s[4]}deg)"><b>${name(i)}</b><i>${cfg.life}</i></span></button>`).join('')}
    <button class="shape" data-act="shape" style="top:${lyreSpot(l)}%" aria-label="Trocar o formato da mesa. Agora: ${l.name}">${icon('shape')}</button></div></div>`;
}
const DRAWERS = {
  space: () => `<h2>De qual grupo é a partida?</h2><div class="group" role="radiogroup">${[...Grupos.ids, 'local'].map(id => `<button class="line" role="radio" aria-checked="${id === matchSpace()}" data-space="${id}"><span>${esc(Grupos.all[id].title())}${id === 'local' ? '<small>O resultado fica só neste aparelho</small>' : ''}</span>${id === matchSpace() ? icon('check') : ''}</button>`).join('')}</div>`,
  life: () => `<h2>Vida inicial</h2><div class="amount"><button data-life="-1" aria-label="Menos vida">−</button><output aria-live="polite">${cfg.life}</output><button data-life="1" aria-label="Mais vida">+</button></div>
    <div class="seg joined" style="--n:3">${[20, 30, 40].map(n => `<button data-lives="${n}" aria-pressed="${n === cfg.life}">${n}</button>`).join('')}</div>`,
  seat: i => `<h2 style="color:${color(i)}">Quem senta aqui?</h2>
    ${Grupo.roster().length ? `<div class="friends">${Grupo.roster().map(p => { const at = seatOf(p); return `<button data-friend="${p.id}" style="--c:${at >= 0 ? color(at) : p.color}" class="${at >= 0 && at !== i ? 'taken' : ''}" aria-pressed="${at === i}">${esc(p.name)}</button>`; }).join('')}</div>` : ''}
    <div class="person"><input maxlength="12" value="${Grupo.find(cfg.players[i].name) ? '' : esc(cfg.players[i].name)}" placeholder="${Grupo.roster().length ? 'Outro nome' : 'Nome'}" aria-label="Nome do jogador ${i + 1}" autocomplete="off" autocorrect="off" enterkeyhint="done"></div>
    <div class="dots" role="group" aria-label="Cor">${PALETTE.map((c, k) => `<button data-hue="${k}" style="--c:${c}" aria-label="${COLOR_NAMES[k]}" aria-pressed="${c === color(i)}"></button>`).join('')}</div>`
};
// Escolher alguém para um lugar. Se a pessoa já está em outro, os dois trocam. Tocar em quem já está ali libera o lugar
function seatPerson(i, id) {
  const p = Grupo.people[id], at = seatOf(p), here = cfg.players[i];
  if (at === i) here.name = '';
  else if (at >= 0) [cfg.players[i], cfg.players[at]] = [cfg.players[at], here];
  else { hueFor(i, p.color); here.name = p.name; }
}
function hueFor(i, c) { const other = cfg.players.find((q, k) => k !== i && q.color === c); if (other) other.color = cfg.players[i].color; cfg.players[i].color = c; } // cor em uso: os dois trocam

function homePage() {
  Grupos.use(matchSpace()); Grupo.fresh();
  if (typeof drawer === 'number' && drawer >= state.count) drawer = null;
  const fresh = homePage.drawn !== drawer, off = cfg.turnMode === 'off'; homePage.drawn = drawer;
  const el = screen({ title: 'Bardo', mark: 'dice', upright: true, body: `${paused ? slimPaused() : ''}
      ${Grupos.ids.length ? `<button class="crew" data-act="space" aria-label="Grupo da partida: ${esc(Grupo.title())}"><span>${esc(Grupo.title())}</span>${icon('down')}</button>` : ''}
      <div class="seg joined" style="--n:5" role="group" aria-label="Quantos jogadores">${[2, 3, 4, 5, 6].map(n => `<button data-count="${n}" aria-pressed="${n === state.count}">${n}</button>`).join('')}</div>
      ${stage()}
      <div class="rules"><button data-act="life" aria-label="Vida inicial: ${cfg.life}"><b>${cfg.life}</b>Vida</button><button data-to="turnos" class="${off ? 'off' : ''}" aria-label="Turnos e tempo: ${titleOf(TURNS, cfg.turnMode)}">${icon('clock')}${off ? 'Sem turnos' : titleOf(TURNS, cfg.turnMode)}</button><button data-act="draw" class="${cfg.draw ? '' : 'off'}" aria-pressed="${!!cfg.draw}">${icon('dice')}${cfg.draw ? 'Rolar início' : 'Sem rolar'}</button></div>`,
    foot: paused ? '<button class="wide" data-act="resume">Continuar partida</button><button class="wide dark" data-act="start">Criar outra</button>' : '<button class="wide" data-act="start">Criar partida</button>' }, b => {
    const d = b.dataset, act = d.act;
    if (act === 'resume') return resume();
    if (act === 'start') return paused ? askPaused() : launch();
    if (d.to) return goTo(d.to);
    if (d.count) { drawer = null; return +d.count === state.count ? homePage() : startGame(+d.count, homePage); }
    if (act === 'space' || act === 'life') drawer = act;
    if (act === 'shut') drawer = null;
    if (act === 'draw') cfg.draw = !cfg.draw;
    if (act === 'shape') { cfg.layout[state.count] = (LAYOUTS[state.count].indexOf(currentLayout()) + 1) % LAYOUTS[state.count].length; build(); }
    if (d.seat) drawer = +d.seat;
    if (d.space) { chooseSpace(d.space); drawer = null; }
    if (d.lives) setLife(+d.lives);
    if (d.life) { if (held) return; setLife(cfg.life + +d.life); return; }
    if (d.hue) { hueFor(drawer, PALETTE[+d.hue]); build(); }
    if (d.friend) {
      const left = seatOf(Grupo.people[d.friend]) === drawer; seatPerson(drawer, d.friend); build();
      const next = freeSeat(); if (!left) drawer = next < 0 ? null : next; // segue para o próximo lugar vazio
    }
    saveCfg(); update(); homePage();
  });
  el.classList.add('home'); $('.from', el).innerHTML = $('svg', menuBtn).outerHTML;
  $('.exit', el).outerHTML = `<button class="nav gear" data-to="lista" aria-label="Ajustes">${icon('gear')}</button>`; // aqui não há mesa para onde voltar
  // Vida: toque muda de 1 em 1; segurar anda de 5 em 5
  let timer = 0, held = false;
  const setLife = v => { cfg.life = state.start = Math.max(1, Math.min(999, v)); saveCfg(); save(); update(); const o = $('.amount output', el); if (o) o.textContent = cfg.life; el.querySelectorAll('.seat i,.rules b').forEach(x => { x.textContent = cfg.life; }); el.querySelectorAll('[data-lives]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.lives === cfg.life)); };
  if (drawer === null) return;

  const seat = typeof drawer === 'number';
  el.insertAdjacentHTML('beforeend', `<button class="scrim${fresh ? ' rise' : ''}" data-act="shut" aria-label="Fechar"></button><section class="drawer${fresh ? ' rise' : ''}" aria-label="Escolha">${seat ? DRAWERS.seat(drawer) : DRAWERS[drawer]()}</section>`);
  const stop = () => { clearInterval(timer); if (held) setTimeout(() => { held = false; }, 80); };
  el.querySelectorAll('[data-life]').forEach(b => {
    const dir = +b.dataset.life;
    b.onpointerdown = () => { held = false; clearInterval(timer); timer = setTimeout(() => { held = true; const step = () => { if (!b.isConnected) return stop(); setLife(dir > 0 ? Math.floor(cfg.life / 5) * 5 + 5 : Math.ceil(cfg.life / 5) * 5 - 5); }; step(); timer = setInterval(step, 160); }, 420); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = stop;
  });
  if (!seat) return;
  // O lugar tocado nunca fica embaixo da gaveta: a mesa sobe o que for preciso
  const place = () => { const flow = $('.flow', el), at = $('.seat.on', el).getBoundingClientRect(), box = $('.drawer', el); flow.style.translate = el.classList.contains('side') ? '' : `0 ${Math.min(0, (el.getBoundingClientRect().bottom - (box.offsetHeight - 12) * unit - 14 * unit - at.bottom) / unit)}px`; };
  place();
  const input = $('.drawer input', el), i = drawer;
  input.oninput = () => { cfg.players[i].name = input.value; saveCfg(); update(); $('.seat.on b', el).textContent = cfg.players[i].name.trim() || `Jogador ${i + 1}`; };
  input.onkeydown = e => { if (e.key === 'Enter') { drawer = null; input.blur(); homePage(); } };
}
const slimPaused = () => `<div class="paused slim"><span><b>Partida em aberto</b><small>${whenLeft(lastTime(paused.state))}</small></span><span class="hues">${paused.lives.map((v, i) => `<u style="background:${paused.players[i].color}">${String(v).replace('-', '−')}</u>`).join('')}</span></div>`;
