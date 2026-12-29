/* A ponte com o app nativo (pasta nativo/). Na versão web nada aqui faz efeito: Nativo.on é falso e as chamadas voltam na hora.
   Vem antes dos outros arquivos, porque pode devolver os dados guardados antes de alguém ler o localStorage. */
const Nativo = (() => {
  const cap = window.Capacitor, on = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  if (!on) return { on, site: new URL('./', location.href).href, feel() {}, table() {} };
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
  document.addEventListener('visibilitychange', () => { if (timer && document.visibilityState === 'hidden') send(); });
  return { on, site: 'https://a-hanauer.github.io/bardo/', feel, table() { if (!timer) timer = setTimeout(send, 250); } };
})();
