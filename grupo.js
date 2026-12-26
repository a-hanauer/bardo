/* Jogadores recorrentes e partidas salvas, com sincronização opcional por grupo (Firestore, via REST).
   Tudo funciona sem internet: grava no aparelho e envia quando der. */
const PEOPLE_KEY = 'bardo.people', GAMES_KEY = 'bardo.history', SYNC_KEY = 'bardo.sync';
const Grupo = {
  // Estes valores são públicos por natureza; quem protege os dados são as regras do banco
  api: 'AIzaSyCKhXThjcX4eBk-nXlmp21Vz_Dvh3KKONI', root: 'projects/bardo-e937b/databases/(default)/documents',
  people: {}, games: {}, sync: {}, status: 'off', onChange: () => {},

  load() {
    const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
    this.people = get(PEOPLE_KEY) || {};
    this.sync = { code: null, since: {}, dirty: {}, ...get(SYNC_KEY) };
    this.games = {}; let old = false;
    (get(GAMES_KEY) || []).forEach(g => {
      if (!g.id) { old = true; g = { ...g, id: 'g' + g.t, u: g.t, ids: this.seats(g.names, g.colors, g.t) }; this.mark('games', g.id); } // versões antigas não ligavam a partida aos jogadores
      this.games[g.id] = g;
    });
    if (old) this.store();
    this.status = this.sync.code ? 'wait' : 'off';
  },
  store() {
    try {
      localStorage.setItem(PEOPLE_KEY, JSON.stringify(this.people));
      localStorage.setItem(GAMES_KEY, JSON.stringify(Object.values(this.games)));
      localStorage.setItem(SYNC_KEY, JSON.stringify(this.sync));
    } catch (e) { /* aparelho sem espaço: segue em memória */ }
  },
  mark(kind, id) { this.sync.dirty[kind + '/' + id] = 1; },
  touch(kind, item) { item.u = Date.now(); this[kind === 'players' ? 'people' : 'games'][item.id] = item; this.mark(kind, item.id); this.store(); this.soon(); return item; },

  /* ---- jogadores ---- */
  key: n => n.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
  find(name) { const k = this.key(name); return Object.values(this.people).find(p => !p.gone && this.key(p.name) === k); },
  // "Jogador 3" é um lugar sem nome, não uma pessoa
  byName(name, color, when) {
    if (!name.trim() || /^jogador \d$/i.test(name.trim())) return null;
    const p = this.find(name), old = !p && Object.values(this.people).find(q => q.gone && this.key(q.name) === this.key(name));
    if (p) return p.id;
    if (old && old.into) return this.real(old.id).id; // nome de alguém que foi unido a outro jogador
    if (old) { this.people[old.id] = { ...old, gone: false, u: Date.now() }; this.mark('players', old.id); return old.id; } // quem volta a jogar reaparece na lista
    const id = 'p' + Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 14);
    this.people[id] = { id, name: name.trim().slice(0, 12), color, u: when || Date.now() }; this.mark('players', id);
    return id;
  },
  seats(names, colors, when) { const ids = names.map((n, i) => this.byName(n, colors[i], when)); return ids.map((id, i) => ids.indexOf(id) === i ? id : null); },
  real(id) { let p = this.people[id], n = 0; while (p && p.into && n++ < 20) p = this.people[p.into]; return p; }, // segue nomes unificados
  edit(id, change) { return this.touch('players', { ...this.people[id], ...change }); },

  /* ---- quem usa este aparelho, e quem criou o grupo ---- */
  me() { const p = this.sync.me && this.real(this.sync.me); return p && !p.gone ? p : null; },
  setMe(id) { this.sync.me = id; if (this.sync.made && !this.people[id].owner) this.edit(id, { owner: true }); this.store(); },
  isOwner() { const m = this.me(); return !!(this.sync.made || m && m.owner); },
  hasOwner() { return !!this.sync.made || Object.values(this.people).some(p => p.owner && !p.gone); },
  manages() { return !this.sync.code || this.isOwner(); }, // sem grupo, o aparelho é de quem usa
  // Duas pessoas na mesma partida não podem ser a mesma
  clash(ids) { return this.list().some(g => new Set(g.ids.map((x, i) => x && ids.includes(this.real(x).id) ? i : -1).filter(i => i >= 0)).size > 1); },
  // As partidas não mudam: quem sai aponta para quem fica, e por isso dá para desfazer
  merge(keep, others) {
    const before = [keep, ...others].map(id => ({ ...this.people[id] }));
    if (others.some(id => this.people[id].owner)) this.edit(keep, { owner: true });
    others.forEach(id => this.edit(id, { gone: true, into: keep, owner: false }));
    return before;
  },
  undoMerge(before) { before.forEach(p => this.touch('players', { gone: false, into: undefined, owner: false, ...p })); },
  remove(id) { const p = this.people[id]; if (p) this.touch('players', { ...p, gone: true }); },
  roster() { const s = this.stats(), mine = (this.me() || {}).id; return Object.values(this.people).filter(p => !p.gone).map(p => ({ ...p, ...(s[p.id] || { games: 0, wins: 0, last: 0 }) })).sort((a, b) => (b.id === mine) - (a.id === mine) || b.last - a.last || a.name.localeCompare(b.name)); },

  /* ---- partidas ---- */
  list() { return Object.values(this.games).filter(g => !g.gone).sort((a, b) => a.t - b.t); },
  save(g) { return this.touch('games', { ...g, id: 'g' + g.t, ids: this.seats(g.names, g.colors), gone: false }); },
  drop(id, gone = true) { this.touch('games', { ...this.games[id], gone }); },
  stats() {
    const s = {};
    this.list().forEach(g => g.ids.forEach((raw, i) => {
      const p = raw && this.real(raw); if (!p) return;
      const r = s[p.id] = s[p.id] || { games: 0, wins: 0, last: 0, ms: 0, streak: 0, best: 0, foes: {} }, won = g.winner === i;
      r.games++; r.ms += g.ms; r.last = Math.max(r.last, g.t);
      if (won) { r.wins++; r.streak++; r.best = Math.max(r.best, r.streak); } else r.streak = 0;
      g.ids.forEach((o, j) => { const q = j !== i && o && this.real(o); if (!q) return; const f = r.foes[q.id] = r.foes[q.id] || { games: 0, lost: 0, beat: 0 }; f.games++; if (g.winner === j) f.lost++; if (won) f.beat++; });
    }));
    return s;
  },

  /* ---- sincronização ---- */
  letters: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
  pretty: c => c.replace(/(.{4})(?=.)/g, '$1 '),
  async call(url, body, auth) {
    const r = await fetch(url, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: 'Bearer ' + auth } : {}) }, body: body && JSON.stringify(body) });
    if (!r.ok) throw Object.assign(new Error('http ' + r.status), { status: r.status, info: await r.text().catch(() => '') });
    return r.json();
  },
  async token() { // conta anônima do aparelho: ninguém digita nada
    const s = this.sync;
    if (s.token && s.until > Date.now() + 60000) return s.token;
    if (s.refresh) {
      try {
        const r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + this.api, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.refresh) });
        if (r.ok) { const t = await r.json(); Object.assign(s, { token: t.id_token, refresh: t.refresh_token, until: Date.now() + t.expires_in * 1000 }); this.store(); return s.token; }
        if (r.status < 500) s.refresh = null; else throw new Error('refresh');
      } catch (e) { if (s.refresh) throw e; }
    }
    const t = await this.call('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + this.api, { returnSecureToken: true });
    Object.assign(s, { token: t.idToken, refresh: t.refreshToken, until: Date.now() + t.expiresIn * 1000 }); this.store();
    return s.token;
  },
  url(path, verb = '') { return `https://firestore.googleapis.com/v1/${this.root}${path}${verb}`; },
  stamp: [{ fieldPath: 's', setToServerValue: 'REQUEST_TIME' }],

  async create() {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => this.letters[b % 32]).join('');
    await this.call(this.url('', ':commit'), { writes: [{ update: { name: `${this.root}/groups/${code}`, fields: {} }, updateTransforms: this.stamp, currentDocument: { exists: false } }] }, await this.token());
    this.sync.made = true;
    return this.enter(code);
  },
  async join(text) {
    const code = text.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 12) throw Object.assign(new Error('code'), { status: 404 });
    await this.call(this.url('/groups/' + code), null, await this.token());
    this.sync.made = false;
    return this.enter(code);
  },
  enter(code) { // o que já está no aparelho vai junto para o grupo
    // A marca de criador é de cada grupo. O recuo de 1 ms deixa a cópia do próprio grupo prevalecer, se ele já conhecia a pessoa
    Object.values(this.people).filter(p => p.owner).forEach(p => { this.people[p.id] = { ...p, owner: false, u: p.u - 1 }; });
    Object.assign(this.sync, { code, since: {}, dirty: {} });
    Object.keys(this.people).forEach(id => this.mark('players', id)); Object.keys(this.games).forEach(id => this.mark('games', id));
    this.store(); return this.run();
  },
  leave() { Object.assign(this.sync, { code: null, since: {}, made: false }); this.status = 'off'; this.store(); },

  soon() { clearTimeout(this.timer); if (this.sync.code) this.timer = setTimeout(() => this.run(), 1200); },
  // Ao abrir o app e as telas que mostram dados do grupo: busca o que os outros aparelhos salvaram
  fresh() { if (this.sync.code && !this.busy && Date.now() - (this.tried || 0) > 15000) this.run(); },
  async run() {
    if (!this.sync.code) return;
    if (this.busy) { this.again = true; return; }
    this.busy = true; this.tried = Date.now(); this.status = 'busy'; this.onChange();
    try {
      const auth = await this.token(), base = `/groups/${this.sync.code}`; let news = 0;
      for (const kind of ['players', 'games']) news += await this.pull(kind, base, auth);
      this.unify();
      const todo = Object.keys(this.sync.dirty);
      for (let i = 0; i < todo.length; i += 100) {
        const part = todo.slice(i, i + 100), sent = {};
        const writes = part.map(k => { const [kind, id] = k.split('/'), x = (kind === 'players' ? this.people : this.games)[id]; if (!x) return null; sent[k] = x.u;
          return { update: { name: `${this.root}${base}/${kind}/${id}`, fields: { d: { stringValue: JSON.stringify(x) }, u: { integerValue: String(x.u) } } }, updateTransforms: this.stamp }; }).filter(Boolean);
        if (writes.length) await this.call(this.url('', ':commit'), { writes }, auth);
        part.forEach(k => { const [kind, id] = k.split('/'), x = (kind === 'players' ? this.people : this.games)[id]; if (!x || x.u === sent[k]) delete this.sync.dirty[k]; });
      }
      this.sync.at = Date.now(); this.status = 'ok'; this.store();
      if (news) this.onChange(true);
    } catch (e) { this.status = navigator.onLine === false || !e.status ? 'offline' : 'error'; this.error = e; }
    this.busy = false; this.onChange();
    if (this.again) { this.again = false; this.soon(); }
  },
  async pull(kind, base, auth) {
    let news = 0;
    for (;;) {
      const [s, name] = this.sync.since[kind] || [];
      const rows = await this.call(this.url(base, ':runQuery'), { structuredQuery: { from: [{ collectionId: kind }], orderBy: [{ field: { fieldPath: 's' } }, { field: { fieldPath: '__name__' } }],
        ...(s ? { startAt: { values: [{ timestampValue: s }, { referenceValue: name }], before: false } } : {}), limit: 200 } }, auth);
      const docs = rows.filter(r => r.document);
      docs.forEach(({ document: { name: path, fields } }) => {
        this.sync.since[kind] = [fields.s.timestampValue, path];
        const x = this.clean(kind, fields.d.stringValue), box = kind === 'players' ? this.people : this.games;
        if (x && (!box[x.id] || x.u > box[x.id].u)) { box[x.id] = x; delete this.sync.dirty[kind + '/' + x.id]; news++; }
      });
      if (docs.length < 200) return news;
    }
  },
  // Dado que vem de fora é conferido campo a campo antes de entrar no app
  clean(kind, text) {
    let x; try { x = JSON.parse(text); } catch (e) { return null; }
    const id = v => typeof v === 'string' && /^[a-z0-9]{2,39}$/i.test(v) ? v : null, n = v => Number.isFinite(v) ? v : 0, hue = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '#8D94C0', str = v => String(v || '').slice(0, 12);
    if (!x || !id(x.id)) return null;
    if (kind === 'players') return { id: x.id, name: str(x.name), color: hue(x.color), u: n(x.u), ...(x.gone ? { gone: true } : {}), ...(x.owner ? { owner: true } : {}), ...(id(x.into) ? { into: x.into } : {}) };
    if (!Array.isArray(x.names) || x.names.length < 2 || x.names.length > 6) return null;
    const each = f => x.names.map((_, i) => f(i));
    return { id: x.id, t: n(x.t), ms: n(x.ms), u: n(x.u), names: each(i => str(x.names[i])), colors: each(i => hue((x.colors || [])[i])), lives: each(i => n((x.lives || [])[i])), ids: each(i => id((x.ids || [])[i])),
      winner: Math.max(-1, Math.min(x.names.length - 1, Math.trunc(n(x.winner)))), starter: x.starter === null ? null : n(x.starter), rounds: x.rounds ? n(x.rounds) : null, bracket: n(x.bracket) >= 0 && n(x.bracket) <= 5 ? Math.trunc(n(x.bracket)) : 0, gone: !!x.gone };
  },
  // O mesmo nome criado em dois aparelhos vira uma pessoa só (fica o id que vem antes, igual em todos)
  unify() {
    const seen = {};
    Object.values(this.people).filter(p => !p.gone).sort((a, b) => a.id < b.id ? -1 : 1).forEach(p => {
      const k = this.key(p.name); if (!seen[k]) { seen[k] = p.id; return; }
      const first = this.people[seen[k]];
      if (p.owner && !first.owner) { this.people[first.id] = { ...first, owner: true, u: Date.now() }; this.mark('players', first.id); }
      this.people[p.id] = { ...p, owner: false, gone: true, into: seen[k], u: Date.now() }; this.mark('players', p.id);
    });
  }
};
Grupo.load();
addEventListener('online', () => Grupo.run());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') Grupo.fresh(); });
