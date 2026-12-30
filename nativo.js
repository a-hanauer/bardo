/* A ponte com o app nativo (pasta nativo/). Na versão web nada aqui faz efeito: Nativo.on é falso e as chamadas voltam na hora.
   Vem antes dos outros arquivos, porque pode devolver os dados guardados antes de alguém ler o localStorage. */
const Nativo = (() => {
  const cap = window.Capacitor, on = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  if (!on) return { on, site: new URL('./', location.href).href, feel() {}, table() {}, fit() {} };
  const call = (name, data = {}) => cap.nativePromise('Bardo', name, data), quiet = (name, data) => call(name, data).catch(() => {});
  document.documentElement.classList.add('nativo');

  /* O iOS pode limpar o localStorage quando falta espaço. Cada chave do Bardo tem uma cópia num arquivo do app, que também entra no backup do aparelho */
  const ours = k => String(k).startsWith('bardo.'), kept = window.BARDO_KEPT || {};
  if (!Object.keys(localStorage).some(ours)) for (const k in kept) localStorage.setItem(k, kept[k]);
  const { setItem, removeItem } = Storage.prototype;
  Storage.prototype.setItem = function (k, v) { setItem.call(this, k, v); if (this === localStorage && ours(k)) quiet('keep', { key: String(k), value: String(v) }); };
  Storage.prototype.removeItem = function (k) { removeItem.call(this, k); if (this === localStorage && ours(k)) quiet('drop', { key: String(k) }); };

  /* Compartilhar: a folha do iOS, com o mesmo contrato do navigator.share. O arquivo atravessa em pedaços, porque o vídeo é grande */
  const PIECE = 3 * 2 ** 18; // múltiplo de 3: cada pedaço em base64 fecha sozinho
  const base64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
  async function share({ files = [], text = '' }) {
    for (const f of files) for (let at = 0; at === 0 || at < f.size; at += PIECE) await call('write', { name: f.name, data: await base64(f.slice(at, at + PIECE)), first: at === 0 });
    const { done } = await call('share', { files: files.map(f => f.name), text });
    if (!done) throw new DOMException('A pessoa desistiu', 'AbortError');
  }
  Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
  Object.defineProperty(navigator, 'share', { value: share, configurable: true });

  /* Vibração: perder vida é uma batida grave, ganhar é um estalo seco, e o dano de comandante bate com força total. Mexer em marcador é um toque leve. Desfazer e os botões fora da partida não vibram */
  function feel(e) {
    if (e.type === 'life') quiet('feel', e.n < 0 ? { kind: 'hit', force: Math.min(.95, .77 - e.n * .03) } : { kind: 'gain', force: .75 });
    else if ((e.type === 'cmd' || e.type === 'group') && e.n > 0) quiet('feel', { kind: 'blow', force: 1 });
    else if (e.type === 'out') { if (e.v) quiet('feel', { kind: 'fall', force: 1 }); }
    else if (e.type === 'turn') { if (!e.auto) quiet('feel', { kind: 'turn', force: .8 }); }
    else if (e.type === 'menu') quiet('feel', { kind: 'menu', force: .7 });
    else quiet('feel', { kind: 'tick' }); // marcadores e contadores
  }

  /* A partida na Tela Bloqueada e na Dynamic Island. Os textos vão prontos daqui, no idioma do app */
  let timer = null, sent = '';
  function scene() {
    if (opening || draft || state.result && state.result.at === state.events.length || !state.live && !state.events.length) return null;
    const turn = turnInfo(), first = state.events[0];
    return { title: turn ? tr`Rodada ${turn.round}` : tr`Partida`, since: state.began || (first ? first.t : state.startedAt), turn: turn ? turn.p : -1, gone: tr`fora`,
      players: totals().map((p, i) => ({ name: tableName(i), color: color(i), life: p.life, out: p.out })) };
  }
  function send() {
    clearTimeout(timer); timer = null;
    if (visiting || viewAt !== null) return; // partida antiga ou Pauta: a mesa mostra o passado
    const now = scene(), text = JSON.stringify(now); if (text === sent) return;
    sent = text; quiet(now ? 'match' : 'matchEnd', now || {});
    quiet('table', { on: !!now }); // com a mesa aberta, as bordas são do ataque
  }

  /* Fora da partida, a barra de abas, o título, o voltar e o menu de grupos são do iOS (Navegacao.swift). A página continua desenhando os
     seus botões, escondidos: cada barra nativa toca no botão correspondente, e as telas não precisam saber quem as chamou */
  const layer = document.getElementById('layer'), page = () => layer.querySelector('.page');
  let drawn = []; // o caminho da última página desenhada: go pode andar em trail antes do observador
  let trail = [], told = '', room = { top: 0, bottom: 0 }; // trail: o caminho até a tela atual, com a página de cada passo; room: o que as barras ocupam, em pontos
  const shown = el => el.classList.contains('tabbed') && !el.classList.contains('choosing'); // as abas aparecem só na raiz, sem gaveta aberta
  function fit(el, a, unit) {
    const px = v => Math.max(0, v) / unit + 'px';
    el.style.setProperty('--top', px((room.top || a.top + 44) - a.top)); el.style.setProperty('--bottom', px((room.bottom || 83) - 6));
  }
  const covered = el => !!el.querySelector('.veil') || !!document.getElementById('abertura'); // diálogo ou abertura por cima: as barras ficam de fora
  function walk(el) {
    const key = el.dataset.key, title = el.querySelector('h1').textContent.trim(), step = { key, title, el };
    if (el.classList.contains('tabbed')) { trail = [{ ...step, key: tabNow }]; return; }
    if (!trail.length) trail = [{ key: tabNow, title: TABS.find(t => t[0] === tabNow)[1] }];
    const at = trail.findIndex((s, i) => i && s.key === key);
    trail = [...trail.slice(0, at < 0 ? trail.length : at), step];
  }
  function bars() {
    const el = page(), on = !!el && el.classList.contains('bars');
    if (on) walk(el); else trail = [];
    const label = q => { const b = on && el.querySelector(q); return b ? b.getAttribute('aria-label') : ''; };
    const now = !on ? { on } : { on, lost: !room.top, veil: covered(el), tab: TABS.findIndex(t => t[0] === tabNow), tabs: TABS.map(t => ({ name: t[1], icon: t[2] })), bar: shown(el),
      trail: trail.map(s => ({ key: s.key, title: s.title })), back: !!label('[data-nav=back]'), exit: label('[data-nav=exit]'), gear: label('[data-to=lista].gear'),
      groups: el.querySelector('.picker-title') ? [...Grupos.ids, 'local'].map(id => ({ id, name: Grupos.all[id].title(), note: id === 'local' ? loneNote() : people(Grupos.all[id].roster().length), on: id === Grupo.id })) : [],
      create: tr`Criar um grupo`, join: tr`Entrar com um código` };
    const text = JSON.stringify(now); if (text !== told) { told = text; quiet('bars', now); }
  }
  // O que a barra nativa pediu. Volta sempre a dizer o estado, porque o iOS já andou e a página pode ter ficado
  function go(what, id) {
    const el = page(); if (!el || !el.classList.contains('bars') || covered(el)) { told = ''; return bars(); }
    const tap = q => { const b = page().querySelector(q); gestureAt = 0; if (b) b.click(); bars(); return !!b; };
    if (what === 'tab') { if (id === tabNow && trail.length < 2) el.querySelector('.list').scrollTo({ top: 0, behavior: 'smooth' }); else tap(`[data-tab-to="${id}"]`); }
    else if (what === 'back') { for (let n = trail.length; n > 1; n--) if (!tap('[data-nav=back]') || !id || trail[trail.length - 1].key === id) break; }
    else if (what === 'exit') tap('[data-nav=exit]');
    else if (what === 'gear') tap('.gear');
    else if (what === 'group') enterSpace(id);
    else if (what === 'create') createPage();
    else if (what === 'join') groupsPage();
    told = ''; bars();
  }

  /* Avançar e voltar deslizam como no iOS. ghost guarda a página que sai (ou, no gesto da borda, a que está atrás) */
  const ghost = document.createElement('div'), calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, EASE = { duration: 380, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'both' }, AWAY = '-30vw 0', OUT = '100vw 0', IN = '0px 0';
  ghost.id = 'ghost'; ghost.setAttribute('aria-hidden', 'true'); let runs = [];
  const still = () => { runs.forEach(r => r.cancel()); runs = []; ghost.replaceChildren(); ghost.remove(); layer.style.translate = ''; };
  const haunt = (el, over) => { ghost.replaceChildren(el); ghost.classList.toggle('over', over); document.body.append(ghost); const l = el.querySelector('.list'); if (l) l.scrollTop = el.scrolled || 0; };
  layer.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('list')) e.target.closest('.page').scrolled = e.target.scrollTop; }, true);
  function slide(old, deeper) {
    still(); if (calm()) return;
    haunt(old, !deeper);
    runs = [layer.animate({ translate: [deeper ? OUT : AWAY, IN] }, EASE), ghost.animate({ translate: [IN, deeper ? AWAY : OUT] }, EASE)];
    const mine = runs; mine[0].finished.then(() => { if (runs === mine) still(); }, () => {});
  }
  // O gesto da borda: a página acompanha o dedo, com a anterior atrás. x vai de 0 a 1
  let pulling = false;
  function pull(phase, x) {
    const el = page(), under = trail.length > 1 && trail[trail.length - 2].el;
    if (phase === 'start') { pulling = !!el && el.classList.contains('bars') && !covered(el) && !!el.querySelector('[data-nav=back]'); if (!pulling) return; still(); if (under) haunt(under, false); }
    if (!pulling) return;
    if (phase === 'start' || phase === 'move') { layer.style.translate = x * 100 + 'vw 0'; ghost.style.translate = (x - 1) * 30 + 'vw 0'; return; }
    pulling = false; const done = phase === 'done', rest = { ...EASE, duration: calm() ? 1 : 260 };
    runs = [layer.animate({ translate: [layer.style.translate, done ? OUT : IN] }, rest), ghost.animate({ translate: [ghost.style.translate, done ? IN : AWAY] }, rest)]; ghost.style.translate = '';
    const mine = runs; mine[0].finished.then(() => { if (runs !== mine) return; if (done) { go('back'); drawn = trail; } still(); }, () => {}); // já deslizou com o dedo
  }
  new MutationObserver(list => {
    const was = drawn, old = list.flatMap(m => m.target === layer ? [...m.removedNodes] : []).find(n => n.classList && n.classList.contains('bars'));
    bars(); drawn = trail;
    const deep = trail.length - was.length; if (!old || !was.length || !trail.length || !deep || was[0].key !== trail[0].key) { if (old && deep) still(); return; }
    slide(old, deep > 0);
  }).observe(layer, { childList: true, subtree: true });
  new MutationObserver(bars).observe(document.body, { childList: true }); // a abertura entra e sai do body
  addEventListener('load', bars);
  function setRoom(top, bottom, bar) { room = { top, bottom: bar ? bottom : room.bottom }; const el = page(); if (el && el.place) el.place(); }

  document.addEventListener('visibilitychange', () => { if (timer && document.visibilityState === 'hidden') send(); });
  return { on, site: 'https://a-hanauer.github.io/bardo/', feel, enter: (kind, client) => call('enter', { kind, client }), table() { if (!timer) timer = setTimeout(send, 250); }, fit, go, pull, room: setRoom };
})();
