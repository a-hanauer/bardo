/* Tela inicial: a mesa é a tela. Cada lugar mostra quem senta ali, virado como vai ficar na partida.
   Tocar num lugar escolhe a pessoa e a cor; o botão do centro, onde depois fica a lira, troca o formato.
   Vida, temática sonora e dado são ajustes em volta dela. */
let opening = false; // sem partida: o app está na tela inicial
let drawer = null; // gaveta aberta: 'life' ou o número de um lugar
let deckStep = false; // na gaveta de um lugar: false pergunta quem senta, true pergunta o comandante

// Onde a lira vai ficar neste formato, em % da altura
function lyreSpot(l) {
  if (l.menu === null) return 50;
  const rows = l.rows.split(' ').map(parseFloat), sum = a => a.reduce((x, y) => x + y, 0); return sum(rows.slice(0, l.menu + 1)) / sum(rows) * 100;
}
function stage() {
  const l = currentLayout();
  return `<div class="stage"><div class="board" style="grid-template-rows:${l.rows}">${l.seats.map((s, i) => `<button class="seat${s[4] % 180 ? ' turned' : ''}${drawer === i ? ' on' : ''}${cfg.players[i].name.trim() ? '' : ' empty'}" data-seat="${i}" style="${seatStyle(s)};--c:${color(i)}" aria-label="${tr`${name(i)}${seatCards(i).length ? tr`, com ` + esc(Cartas.named(seatCards(i))) : ''}: escolher jogador, cor e comandante`}"><span style="transform:rotate(${s[4]}deg)"><b><u>${name(i)}</u>${seatCards(i).length ? icon('crown') : ''}</b><i>${cfg.life}</i></span></button>`).join('')}
    <button class="shape" data-act="shape" style="top:${lyreSpot(l)}%" aria-label="${tr`Trocar o formato da mesa. Agora: ${l.name}`}">${icon('shape')}</button></div></div>`;
}
const DRAWERS = {
  life: () => `<div class="query"><h2>${tr`Vida inicial`}</h2><button class="ready" data-act="shut">${tr`Pronto`}</button></div><div class="amount"><button data-life="-1" aria-label="${tr`Menos vida`}">−</button><output aria-live="polite">${cfg.life}</output><button data-life="1" aria-label="${tr`Mais vida`}">+</button></div>
    <div class="seg joined" style="--n:3">${[20, 30, 40].map(n => `<button data-lives="${n}" aria-pressed="${n === cfg.life}">${n}</button>`).join('')}</div>`,
  deck: i => `<div class="query"><h2 style="color:${color(i)}">${tr`Com qual comandante?`}<small>${name(i)}</small></h2><button class="ready" data-act="next">${seatCards(i).length ? tr`Pronto` : tr`Pular`}</button></div>${PICKER}`,
  seat: i => `<div class="query"><h2 style="color:${color(i)}">${tr`Quem senta aqui?`}</h2><button class="ready" data-act="shut">${tr`Pronto`}</button></div>${DRAWERS.place(i)}`,
  place: i => `${cfg.players[i].name.trim() ? `<div class="group"><button class="line" data-act="deck">${icon('crown').replace('"ic"', '"ic lead"')}<span>${seatCards(i).length ? esc(Cartas.named(seatCards(i))) : tr`Dizer o comandante`}</span>${icon('go')}</button></div>` : ''}
    <div class="friends">${Grupo.roster().map(p => { const at = seatOf(p); return `<button data-friend="${p.id}" style="--c:${at >= 0 ? color(at) : p.color}" class="${at >= 0 && at !== i ? 'taken' : ''}" aria-pressed="${at === i}">${flag(p)}${esc(p.name)}</button>`; }).join('')}${cfg.players[i].name.trim() && !Grupo.find(cfg.players[i].name) ? `<button data-act="free" style="--c:${color(i)}" aria-pressed="true">${name(i)}</button>` : ''}${Grupo.roster().length > 9 ? '</div><div class="friends">' : ''}<button class="fresh" data-act="new">${icon('plus')}${tr`Adicionar`}</button></div>
    <div class="dots" role="group" aria-label="${tr`Cor`}">${PALETTE.map((c, k) => `<button data-hue="${k}" style="--c:${c}" aria-label="${COLOR_NAMES[k]}" aria-pressed="${c === color(i)}"></button>`).join('')}</div>`
};
function freeUp(i) { cfg.players[i].name = ''; if (state.cmds) { state.cmds = { ...state.cmds }; delete state.cmds[i]; } save(); }
// Escolher alguém para um lugar. Se a pessoa já está em outro, os dois trocam. Tocar em quem já está ali libera o lugar
function seatPerson(i, id) {
  const p = Grupo.people[id], at = seatOf(p), here = cfg.players[i];
  const cmds = { ...state.cmds }; // o comandante vai com a pessoa
  if (at === i) return freeUp(i);
  if (at >= 0) { [cfg.players[i], cfg.players[at]] = [cfg.players[at], here]; [cmds[i], cmds[at]] = [cmds[at] || [], cmds[i] || []]; }
  else { takeHue(i, p); here.name = p.name; delete cmds[i]; }
  state.cmds = cmds; save();
}
// Quem senta usa a cor principal; se alguém da mesa já está com ela, a segunda; e por fim a primeira livre. Quem já sentou não muda
function takeHue(i, p) {
  const taken = c => cfg.players.some((q, k) => k !== i && k < state.count && q.name.trim() && q.color === c);
  hueFor(i, [p.color, arms(p).two, ...PALETTE].find(c => !taken(c)));
}
function hueFor(i, c) { const other = cfg.players.find((q, k) => k !== i && q.color === c); if (other) other.color = cfg.players[i].color; cfg.players[i].color = c; } // cor em uso: os dois trocam

// Segue para o próximo lugar vazio; com a mesa cheia, para o próximo sem comandante. Quem foi pulado não é perguntado de novo
const skipped = new Set(); let round = false; // round: perguntando o deck da mesa toda. Trocar uma pessoa ou um deck já dito não puxa os outros
let solo = false; // aberto pela linha do comandante de alguém que já tinha um
function nextSeat(skip = false) {
  const from = drawer, free = solo ? -1 : freeSeat(); if (skip) skipped.add(from);
  const rest = !round ? undefined : panels.map((_, k) => (from + 1 + k) % state.count).find(k => !seatCards(k).length && !skipped.has(k));
  deckStep = free < 0 && rest !== undefined; drawer = free >= 0 ? free : deckStep ? rest : null;
}

function homePage() {
  Grupos.use(matchSpace()); Grupo.fresh();
  if (typeof drawer === 'number' && drawer >= state.count) drawer = null; if (typeof drawer !== 'number') { deckStep = round = solo = false; skipped.clear(); }
  let pick = null; const fresh = homePage.drawn !== drawer, rise = fresh && !$('.drawer', layer); homePage.drawn = drawer;
  const was = $('.home .stage', layer), from = fresh && was && !$('.home.side', layer) ? was.getBoundingClientRect() : null;
  const el = screen({ title: 'Bardo', key: 'Bardo', tab: 'jogar', upright: true, body: `${paused ? slimPaused() : ''}
      <div class="seats"><span id="howMany">${tr`Jogadores`}</span><div class="seg joined" style="--n:5" role="group" aria-labelledby="howMany">${[2, 3, 4, 5, 6].map(n => `<button data-count="${n}" aria-pressed="${n === state.count}">${n}</button>`).join('')}</div></div>
      ${stage()}
      <div class="rules"><button data-act="life" aria-label="${tr`Vida inicial: ${cfg.life}`}"><b>${cfg.life}</b>${tr`Vida`}</button>${[['sound', 'note', tr`Trilha`, tr`Trilha sonora`, cfg.sound], ['draw', 'dice', tr`Sortear`, tr`Sortear quem começa`, cfg.draw], ['turns', 'clock', tr`Turnos`, tr`Turnos`, cfg.turnMode !== 'off']].map(([act, pic, word, full, on]) => `<button data-act="${act}" class="${on ? '' : 'off'}" aria-pressed="${!!on}" aria-label="${full}"><span>${icon(pic)}</span>${word}</button>`).join('')}</div>`,
    foot: paused ? `<button class="wide" data-act="resume">${tr`Continuar partida`}</button><button class="wide dark" data-act="start">${tr`Começar outra`}</button>` : `<button class="wide" data-act="start">${tr`Começar partida`}</button>` }, b => {
    const d = b.dataset, act = d.act;
    if (pick && pick.tap(b)) return;
    if (act === 'resume') return resume();
    if (act === 'start') return paused ? askPaused() : launch();
    if (d.count) { drawer = null; return +d.count === state.count ? homePage() : startGame(+d.count, homePage); }
    if (act === 'life') drawer = act;
    if (act === 'sound') setSound(cfg.sound ? 0 : cfg.volume || 2);
    if (act === 'shut') drawer = null;
    if (act === 'draw') cfg.draw = !cfg.draw;
    if (act === 'turns') { if (cfg.turnMode === 'off') cfg.turnMode = cfg.turnLast || 'count'; else { cfg.turnLast = cfg.turnMode; cfg.turnMode = 'off'; } } // volta no modo que a pessoa usava
    if (act === 'shape') { cfg.layout[state.count] = (LAYOUTS[state.count].indexOf(currentLayout()) + 1) % LAYOUTS[state.count].length; build(); }
    if (act === 'new') return newcomer(el, drawer, i => { drawer = i; deckStep = !seatCards(i).length; saveCfg(); update(); homePage(); });
    if (act === 'free') freeUp(drawer);
    if (act === 'deck') { deckStep = true; solo = seatCards(drawer).length > 0; round = !solo; }
    if (act === 'next') { Cartas.stop(); nextSeat(!seatCards(drawer).length); }
    if (d.seat) { drawer = drawer === +d.seat ? null : +d.seat; deckStep = round = solo = false; Cartas.stop(); }
    if (d.lives) setLife(+d.lives);
    if (d.life) { if (held) return; setLife(cfg.life + +d.life); return; }
    if (d.hue) { hueFor(drawer, PALETTE[+d.hue]); build(); }
    if (d.friend) {
      const left = seatOf(Grupo.people[d.friend]) === drawer; seatPerson(drawer, d.friend); build();
      if (!left) { if (seatCards(drawer).length) nextSeat(); else deckStep = true; }
    }
    saveCfg(); update(); homePage();
  });
  el.classList.add('home');
  // Vida: toque muda de 1 em 1; segurar anda de 5 em 5
  let timer = 0, held = false;
  const setLife = v => { cfg.life = state.start = Math.max(1, Math.min(999, v)); saveCfg(); save(); update(); const o = $('.amount output', el); if (o) o.textContent = cfg.life; el.querySelectorAll('.seat i,.rules b').forEach(x => { x.textContent = cfg.life; }); el.querySelectorAll('[data-lives]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.lives === cfg.life)); };
  // Com a gaveta aberta sobram a mesa inteira e a escolha: a mesa vai para o mesmo lugar, seja qual for o assento
  if (drawer === null) return glide(el, from);
  const seat = typeof drawer === 'number';
  el.classList.add('choosing');
  el.insertAdjacentHTML('beforeend', `<section class="drawer${rise ? ' rise' : ''}" aria-label="${tr`Escolha`}">${seat ? DRAWERS[deckStep ? 'deck' : 'seat'](drawer) : DRAWERS[drawer]()}</section>`);
  glide(el, from);
  const stop = () => { clearInterval(timer); if (held) setTimeout(() => { held = false; }, 80); };
  el.querySelectorAll('[data-life]').forEach(b => {
    const dir = +b.dataset.life;
    b.onpointerdown = () => { held = false; clearInterval(timer); timer = setTimeout(() => { held = true; const step = () => { if (!b.isConnected) return stop(); setLife(dir > 0 ? Math.floor(cfg.life / 5) * 5 + 5 : Math.ceil(cfg.life / 5) * 5 - 5); }; step(); timer = setInterval(step, 160); }, 420); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = stop;
  });
  if (!seat) return;
  if (deckStep) {
    const i = drawer, p = Grupo.find(cfg.players[i].name); el.classList.add('decking'); $('.drawer input', el).onfocus = () => keys(el);
    pick = deckPicker($('.drawer', el), { now: seatCards(i), decks: () => p ? Decks.ready(p.id) : [], taken: () => { nextSeat(); homePage(); }, changed: list => {
      state.cmds = { ...state.cmds, [i]: [...list] }; save(); $('.ready', el).textContent = list.length ? tr`Pronto` : tr`Pular`;
    } });
  }
}
// Diálogo por cima da página. ok devolve o que está errado, ou nada quando deu certo
function dialog(el, { title, body = '', yes, no: other = tr`Cancelar`, risky = false, otherwise }, ok) {
  const vv = window.visualViewport, veil = document.createElement('div'), was = document.activeElement; veil.className = 'veil';
  veil.innerHTML = `<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialogName"><h2 id="dialogName">${title}</h2>${body}<p role="status"></p>
    <div class="twins"><button class="wide dark" data-say="no">${other}</button><button class="wide${risky ? ' risky' : ''}" data-say="ok">${yes}</button></div></div>`;
  el.append(veil); const input = $('input', veil), above = () => { veil.style.setProperty('--keys', (vv ? Math.max(0, innerHeight - vv.height) / unit : 0) + 'px'); scrollTo(0, 0); };
  const shut = () => { if (vv) vv.removeEventListener('resize', above); veil.remove(); };
  const go = () => { const wrong = ok(input && input.value.trim(), shut); if (wrong) { $('[role=status]', veil).textContent = wrong; if (input) input.focus(); } };
  const no = () => { shut(); if (was && was.isConnected) was.focus({ preventScroll: true }); };
  veil.onclick = e => { e.stopPropagation(); const b = e.target.closest('button'); if (b && b.dataset.say === 'no' && otherwise) { shut(); otherwise(); } else if (e.target === veil || b && b.dataset.say === 'no') no(); else if (b) go(); };
  veil.onkeydown = e => { if (e.key === 'Enter' && e.target === input) go(); if (e.key === 'Escape') { e.stopPropagation(); no(); } };
  if (vv) vv.addEventListener('resize', above);
  (input || $('[data-say=no]', veil)).focus({ preventScroll: true });
}
// O nome de alguém novo, num diálogo só para o app inteiro. done recebe a pessoa e se ela já estava na lista
function askName(el, done) {
  dialog(el, { title: tr`Novo jogador`, yes: tr`Adicionar`, body: `<div class="person"><input maxlength="${NAME}" placeholder="${tr`Nome`}" aria-label="${tr`Nome do jogador`}" autocomplete="off" autocorrect="off" enterkeyhint="done"></div>` }, (name, shut) => {
    if (!name || NOBODY.test(name)) return tr`Escreva o nome.`;
    let p = Grupo.find(name); const known = !!p, look = newArms();
    if (!p) { const id = Grupo.byName(name, look.color); p = Grupo.people[id]; if (p.name === name) p = Grupo.edit(id, look); } // quem saiu da lista volta com o estandarte que tinha
    return done(p, known, shut);
  });
}
// Pela mesa: a pessoa entra na lista e já senta; nome que já existe só senta
function newcomer(el, i, done) { askName(el, (p, known, shut) => { shut(); if (seatOf(p) !== i) seatPerson(i, p.id); build(); done(i); }); }
// Pelo grupo: só entra na lista
function enlist(el, done) { askName(el, (p, known, shut) => { if (known) return tr`${p.name} já está na lista.`; shut(); done(); }); }
// A mesa desliza de onde estava para onde vai ficar
function glide(el, from) {
  const at = $('.stage', el), to = at.getBoundingClientRect();
  if (!from || el.classList.contains('side') || !to.height || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  at.animate([{ transformOrigin: '50% 0', transform: `translateY(${(from.top - to.top) / unit}px) scaleY(${from.height / to.height})` }, { transformOrigin: '50% 0', transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' });
}
// Com o teclado aberto ficam só a mesa e o nome, na parte da tela que sobrou
function keys(el) {
  const vv = window.visualViewport; if (!vv) return;
  const fitKeys = () => {
    if (!el.isConnected) return vv.removeEventListener('resize', fitKeys);
    const lost = innerHeight - vv.height, on = lost > 120 && !el.classList.contains('side');
    el.classList.toggle('typing', on); el.style.setProperty('--keys', (on ? lost / unit : 0) + 'px');
    if (on) scrollTo(0, 0);
  };
  vv.addEventListener('resize', fitKeys); fitKeys();
}
const slimPaused = () => `<div class="paused slim"><span><b>${tr`Partida em aberto`}</b><small>${whenLeft(lastTime(paused.state))}</small></span><span class="hues">${paused.lives.map((v, i) => `<u style="background:${paused.players[i].color}">${String(v).replace('-', '−')}</u>`).join('')}</span></div>`;
