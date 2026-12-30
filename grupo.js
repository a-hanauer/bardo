/* Jogadores recorrentes e partidas salvas, com sincronização por grupo (Firestore, via REST).
   Tudo funciona sem internet: grava no aparelho e envia quando der.
   Cada grupo é um espaço separado, com jogadores, partidas e código próprios. O espaço 'local' é o "Sem grupo":
   fica só no aparelho ou, com login (conta.js), na área particular da conta. `Grupo` é sempre o espaço que está sendo mostrado; `Grupos` cuida da coleção.
   Na conta há também os `links`: o perfil ('self') e, de cada grupo, o código, o código do dono e quem é a pessoa nele. */
const NAME = 24; // letras no nome de um jogador
const readKey = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const Space = {
  // Estes valores são públicos por natureza; quem protege os dados são as regras do banco
  api: 'AIzaSyCKhXThjcX4eBk-nXlmp21Vz_Dvh3KKONI', root: 'projects/bardo-e937b/databases/(default)/documents',
  onChange: () => {}, // chamado com (chegou novidade, espaço)

  load(data) {
    this.people = data.people || {};
    Object.values(this.people).forEach(p => { p.color = tone(p.color); if (p.two) p.two = tone(p.two); });
    this.sync = { code: null, since: {}, dirty: {}, ...data.sync };
    this.links = data.links || {};
    this.games = {}; let old = false;
    (data.games || []).forEach(g => {
      if (!g.id) { old = true; g = { ...g, id: 'g' + g.t, u: g.t, ids: this.seats(g.names, g.colors, g.t) }; this.mark('games', g.id); } // versões antigas não ligavam a partida aos jogadores
      if (g.colors) g.colors = g.colors.map(tone);
      this.games[g.id] = g;
    });
    // Quais partidas o banco já tem: as novas vão assinadas por quem salvou, as outras não
    if (!this.sync.up) this.sync.up = Object.fromEntries(Object.keys(this.games).filter(id => !this.sync.dirty['games/' + id]).map(id => [id, 1]));
    this.status = this.live() ? 'wait' : 'off';
    if (old) this.store();
    return this;
  },
  store() {
    if (this.closed) return; // saiu do grupo enquanto sincronizava
    try { localStorage.setItem('bardo.s.' + this.id, JSON.stringify({ people: this.people, games: Object.values(this.games), ...(this.id === 'local' ? { links: this.links } : {}), sync: this.sync })); } catch (e) { /* aparelho sem espaço: segue em memória */ }
  },
  title() { return (this.games.info || {}).title || (this.sync.code ? tr`Grupo ` + this.sync.code.slice(0, 4) : tr`Sem grupo`); },
  rename(title) { this.touch('games', { ...this.games.info, id: 'info', title: title.trim().slice(0, 20) }); }, // o nome do grupo viaja junto com as partidas
  // O que vai para a internet: os grupos sempre, e "Sem grupo" quando há conta
  linked() { const a = Grupos.account; return this.id === 'local' && !!a && !a.out && !Grupos.paused; },
  live() { return !!this.sync.code || this.linked(); },
  box(kind) { return { players: this.people, games: this.games, links: this.links }[kind]; },
  async idle() { while (this.busy) await new Promise(ok => setTimeout(ok, 50)); },
  mark(kind, id) { if (this.live()) this.sync.dirty[kind + '/' + id] = 1; },
  touch(kind, item) { item.u = Date.now(); this.box(kind)[item.id] = item; this.mark(kind, item.id); this.store(); this.soon(); return item; },

  /* ---- jogadores ---- */
  key: n => n.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
  find(name) { const k = this.key(name); return Object.values(this.people).find(p => !p.gone && this.key(p.name) === k); },
  // "Jogador 3" é um lugar sem nome, não uma pessoa
  byName(name, color, when) {
    if (!name.trim() || NOBODY.test(name.trim())) return null;
    const p = this.find(name), old = !p && Object.values(this.people).find(q => q.gone && this.key(q.name) === this.key(name));
    if (p) return p.id;
    if (old && old.into) return this.real(old.id).id; // nome de alguém que foi unido a outro jogador
    if (old) { this.people[old.id] = { ...old, gone: false, u: Date.now() }; this.mark('players', old.id); return old.id; } // quem volta a jogar reaparece na lista
    const id = 'p' + Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 14);
    this.people[id] = { id, name: name.trim().slice(0, NAME), color, u: when || Date.now() }; this.mark('players', id);
    return id;
  },
  // Num grupo, nome novo vira jogador ao salvar. Sem grupo, só se liga a quem já foi cadastrado: visita não enche a lista
  seats(names, colors, when) { const ids = names.map((n, i) => this.sync.code || when ? this.byName(n, colors[i], when) : (this.find(n) || {}).id || null); return ids.map((id, i) => ids.indexOf(id) === i ? id : null); },
  real(id) { let p = this.people[id], n = 0; while (p && p.into && n++ < 20) p = this.people[p.into]; return p; }, // segue nomes unificados
  edit(id, change) { return this.touch('players', { ...this.people[id], ...change }); },

  /* ---- quem usa este aparelho, e quem criou o grupo ---- */
  me() { const p = this.sync.me && this.real(this.sync.me); return p && !p.gone ? p : null; },
  // Ao dizer quem é, a pessoa leva o perfil dela para a ficha. Se tocou no nome errado e trocou depois, a ficha errada volta a ser o que era
  setMe(id) {
    const last = this.sync.me, was = this.sync.was, look = p => ({ name: p.name, color: p.color, two: p.two, ins: p.ins, tune: p.tune, beat: p.beat, decks: p.decks });
    if (last && last !== id && was && was.id === last && this.people[last]) {
      if (this.key(was.look.name) === this.key(this.people[last].name) && !(this.stats()[last] || {}).games) this.remove(last); // ficha criada só para ela, sem partidas: some
      else this.edit(last, { ...was.look, owner: false });
    }
    if (last !== id) this.sync.was = Grupos.self ? { id, look: look(this.people[id]) } : null;
    this.sync.me = id; if (this.sync.made && !this.people[id].owner) this.edit(id, { owner: true });
    this.store(); Grupos.tell(); if (Grupos.self) this.wear(); else Grupos.setSelf(Grupos.lookOf(this.people[id]));
  },
  // O perfil vale em todos os grupos; esta é a cópia dele na ficha deste. Se outra pessoa daqui já usa o nome, só o nome fica como estava
  wear() {
    const p = this.me(), s = Grupos.self; if (!p || !s) return true;
    const other = this.find(s.name), taken = !!other && other.id !== p.id, to = { name: taken ? p.name : s.name, color: s.color, two: s.two, ins: s.ins, tune: s.tune, beat: s.beat, decks: s.decks || p.decks };
    if (['name', 'color', 'two', 'ins'].some(k => p[k] !== to[k]) || ['tune', 'beat', 'decks'].some(k => JSON.stringify(p[k] || '') !== JSON.stringify(to[k] || ''))) this.edit(p.id, to);
    return !taken;
  },
  // O dono é o aparelho que criou o grupo, ou outro que digitou o código do dono. Dizer que se é o criador não basta
  isOwner() { return !!this.sync.made; },
  hasOwner() { return !!this.sync.made || !!(this.games.info || {}).key; },
  async lock(code) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(this.id + ':' + code.toUpperCase().replace(/[^A-Z0-9]/g, ''))); return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('').slice(0, 32); },
  newKey() { return Array.from(crypto.getRandomValues(new Uint8Array(8)), b => this.letters[b % 32]).join(''); },
  // O grupo guarda só a marca do código, nunca o código
  async guard() {
    if (!this.sync.made || !(this.games.info || {}).title || this.games.info.key) return;
    this.sync.key = this.newKey(); Grupos.tell();
    this.touch('games', { ...this.games.info, key: await this.lock(this.sync.key) });
  },
  // Tranca o grupo no banco e apresenta o código do dono, uma vez por aparelho. Daí em diante o próprio banco recusa edição de quem não é dono
  async seal(base, auth) {
    const uid = this.uid(auth); if (!this.sync.made || !this.sync.key || !uid || this.sync.sealed === uid) return;
    const put = (path, fields, more) => this.call(this.url('', ':commit'), { writes: [{ update: { name: this.root + path, fields }, ...more }] }, auth);
    if (!this.sync.locked) {
      try { await put(base, { key: { stringValue: await this.lock(this.sync.key) } }, { updateMask: { fieldPaths: ['key'] }, currentDocument: { exists: true } }); } catch (e) { if (e.status !== 403) throw e; } // já estava trancado
      this.sync.locked = true; this.store();
    }
    try { await put(`${base}/owners/${uid}`, { k: { stringValue: this.sync.key } }); this.sync.sealed = uid; this.store(); } catch (e) { if (e.status !== 403) throw e; this.error = e; }
  },
  uid(token) { try { return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).user_id || null; } catch (e) { return null; } },
  async claim(code) {
    if ((this.games.info || {}).key !== await this.lock(code)) return false;
    this.sync.made = true; this.sync.key = code.toUpperCase().replace(/[^A-Z0-9]/g, ''); this.store(); Grupos.tell(); if (this.sync.me) this.setMe(this.sync.me); this.soon(); return true;
  },
  manages() { return !this.sync.code || this.isOwner(); }, // sem grupo, o aparelho é de quem usa
  // Duas pessoas na mesma partida não podem ser a mesma
  clash(ids) { return this.list().some(g => new Set(g.ids.map((x, i) => x && ids.includes(this.real(x).id) ? i : -1).filter(i => i >= 0)).size > 1); },
  // As partidas não mudam: quem sai aponta para quem fica, e por isso dá para desfazer
  merge(keep, others) {
    const before = [keep, ...others].map(id => ({ ...this.people[id] }));
    if (others.some(id => this.people[id].owner)) this.edit(keep, { owner: true });
    const decks = Decks.mix(...[keep, ...others].map(id => this.people[id].decks)); if (decks.length) this.edit(keep, { decks });
    others.forEach(id => this.edit(id, { gone: true, into: keep, owner: false }));
    return before;
  },
  undoMerge(before) { before.forEach(p => this.touch('players', { gone: false, into: undefined, owner: false, ...p })); },
  remove(id) { const p = this.people[id]; if (p) this.touch('players', { ...p, gone: true }); },
  roster() { const s = this.stats(), mine = (this.me() || {}).id; return Object.values(this.people).filter(p => !p.gone).map(p => ({ ...p, ...(s[p.id] || { games: 0, wins: 0, last: 0 }) })).sort((a, b) => (b.id === mine) - (a.id === mine) || b.last - a.last || a.name.localeCompare(b.name)); },

  /* ---- partidas ---- */
  list() { return Object.values(this.games).filter(g => g.names && !g.gone).sort((a, b) => a.t - b.t); },
  save(g) {
    const id = 'g' + g.t; this.sync.saved = { ...Object.fromEntries(Object.entries(this.sync.saved || {}).filter(([, t]) => Date.now() - t < this.FIX)), [id]: (this.sync.saved || {})[id] || Date.now() };
    return this.touch('games', { ...g, id, ids: this.seats(g.names, g.colors), gone: false });
  },
  // Leva para este grupo o que foi salvo sem grupo
  bring(from) {
    from.list().forEach(g => this.save({ ...g, names: g.names.map((n, i) => { const p = g.ids[i] && from.real(g.ids[i]); return p ? p.name : n; }) }));
    if (from.linked()) { from.list().forEach(g => from.drop(g.id)); Object.keys(from.people).forEach(id => from.remove(id)); } // os outros aparelhos da conta precisam saber
    else { from.people = {}; from.games = {}; }
    from.sync.me = null; from.store(); Grupos.settle();
  },
  // Quem salvou a partida pode corrigi-la por alguns minutos. Depois, só o dono
  FIX: 10 * 60000,
  left(id) { return Math.max(0, ((this.sync.saved || {})[id] || 0) + this.FIX - Date.now()); },
  edits(id) { return this.manages() || this.left(id) > 0; },
  change(id, to) { const g = { ...this.games[id], ...to }; Object.keys(g).forEach(k => g[k] === undefined && delete g[k]); return this.touch('games', g); },
  // A classificação de cada lugar: 1 para quem venceu, e depois quem resistiu mais. Partidas antigas podem não ter como saber
  places(g) {
    const n = g.names.length, falls = (g.falls || []).filter(i => i !== g.winner); if (g.winner < 0) return null;
    if (n > 2 && !falls.length) return null;
    const stood = n - 1 - falls.length; return g.names.map((_, i) => i === g.winner ? 1 : falls.includes(i) ? n - falls.indexOf(i) : stood ? 2 : n);
  },
  drop(id, gone = true) { this.touch('games', { ...this.games[id], gone }); },
  stats(list = this.list()) {
    const s = {};
    list.forEach(g => { const at = this.places(g); g.ids.forEach((raw, i) => {
      const p = raw && this.real(raw); if (!p) return;
      const r = s[p.id] = s[p.id] || { games: 0, wins: 0, last: 0, ms: 0, streak: 0, best: 0, sum: 0, placed: 0, foes: {} }, won = g.winner === i;
      r.games++; r.ms += g.ms; r.last = Math.max(r.last, g.t);
      if (won) { r.wins++; r.streak++; r.best = Math.max(r.best, r.streak); } else r.streak = 0;
      if (at) { r.sum += at[i]; r.placed++; }
      g.ids.forEach((o, j) => { const q = j !== i && o && this.real(o); if (!q) return; const f = r.foes[q.id] = r.foes[q.id] || { games: 0, ahead: 0, behind: 0 }; f.games++; const a = at ? at[i] : won ? 1 : 2, b = at ? at[j] : g.winner === j ? 1 : 2; if (a < b) f.ahead++; if (b < a) f.behind++; });
    }); });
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
  token() { return Grupos.asking = Grupos.asking || this.ask().finally(() => { Grupos.asking = null; }); },
  async ask() { // conta anônima do aparelho, uma só para todos os grupos: ninguém digita nada
    const s = Grupos.auth;
    if (s.token && s.until > Date.now() + 60000) return s.token;
    if (s.refresh) {
      try {
        const r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + this.api, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.refresh) });
        if (r.ok) { const t = await r.json(); Object.assign(s, { token: t.id_token, refresh: t.refresh_token, until: Date.now() + t.expires_in * 1000 }); Grupos.store(); return s.token; }
        // Só uma recusa definitiva solta a conta. Limite de uso ou falha passageira, não: a identidade do aparelho se perderia
        if (r.status !== 400 || !/TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED/.test(await r.text().catch(() => ''))) throw new Error('refresh');
        s.refresh = null; if (Grupos.account && s === Grupos.auth) Grupos.account.out = true; // apagada em outro aparelho, por exemplo: segue como anônimo até entrar de novo
      } catch (e) { if (s.refresh) throw e; }
    }
    const t = await this.call('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + this.api, { returnSecureToken: true });
    Object.assign(s, { token: t.idToken, refresh: t.refreshToken, until: Date.now() + t.expiresIn * 1000 }); Grupos.store();
    return s.token;
  },
  url(path, verb = '') { return `https://firestore.googleapis.com/v1/${this.root}${path}${verb}`; },
  stamp: [{ fieldPath: 's', setToServerValue: 'REQUEST_TIME' }],

  soon() { clearTimeout(this.timer); if (this.live()) this.timer = setTimeout(() => this.run(), 1200); },
  // Ao abrir o app e as telas que mostram dados do grupo: busca o que os outros aparelhos salvaram
  fresh() { if (this.live() && !this.busy && Date.now() - (this.tried || 0) > 15000) this.run(); },
  async run() {
    if (!this.live() || this.closed) return;
    if (this.busy) { this.again = true; return; }
    this.busy = true; this.tried = Date.now(); this.status = 'busy'; this.onChange(false, this);
    try {
      const auth = await this.token(), mine = !this.sync.code, got = []; let news = 0, refused = false;
      if (mine && !this.linked()) { this.busy = false; this.status = 'off'; Grupos.store(); return this.onChange(false, this); } // a conta saiu
      const base = mine ? `/users/${Grupos.account.uid}` : `/groups/${this.sync.code}`;
      for (const kind of ['players', 'games', ...(mine ? ['links'] : [])]) news += await this.pull(kind, base, auth, got);
      this.unify(); if (mine) { Grupos.adopt(got); Grupos.publish(); } else { await this.guard(); await this.seal(base, auth); }
      const todo = Object.keys(this.sync.dirty);
      for (let i = 0; i < todo.length; i += 100) {
        const part = todo.slice(i, i + 100), sent = {};
        const writes = part.map(k => { const [kind, id] = k.split('/'), x = this.box(kind)[id]; if (!x) return null; sent[k] = x.u;
          const w = { update: { name: `${this.root}${base}/${kind}/${id}`, fields: { d: { stringValue: JSON.stringify(x) }, u: { integerValue: String(x.u) } } }, updateMask: { fieldPaths: ['d', 'u'] }, updateTransforms: this.stamp };
          return kind === 'games' && !mine && x.names && !this.sync.up[id] ? this.sign(w, this.uid(auth)) : w; }).filter(Boolean);
        const send = list => this.call(this.url('', ':commit'), { writes: list }, auth);
        const no = e => e.status === 400 || e.status === 403;
        // Se o banco recusar o lote, vai um por um: um registro ruim não segura os outros. Partida grande demais vai sem o gráfico, e em último caso só com o resultado
        const one = async w => {
          const d = JSON.parse(w.update.fields.d.stringValue), less = [{}, { log: undefined }, { log: undefined, curve: undefined, turns: undefined, when: undefined }, { log: undefined, curve: undefined, turns: undefined, when: undefined, outs: undefined, cmds: undefined, pace: undefined, song: undefined }].slice(0, d.names ? 4 : 1);
          const forms = less.flatMap(cut => [w, ...(w.update.fields.by ? [this.unsign(w)] : [])].map(v => ({ ...v, update: { ...v.update, fields: { ...v.update.fields, d: { stringValue: JSON.stringify({ ...d, ...cut }) } } } })));
          for (let k = 0; k < forms.length; k++) try { return await send([forms[k]]); } catch (e) { if (!no(e) || k === forms.length - 1) throw e; }
        };
        if (writes.length) try { await send(writes); } catch (e) {
          if (!no(e)) throw e;
          for (const w of writes) try { await one(w); } catch (z) { if (!no(z)) throw z; if (await this.restore(w, auth)) { news++; continue; } this.error = z; refused = true; delete sent[w.update.name.split('/').slice(-2).join('/')]; }
        }
        part.forEach(k => { const [kind, id] = k.split('/'), x = this.box(kind)[id]; if (kind === 'games' && sent[k]) this.sync.up[id] = 1; if (!x || sent[k] && x.u === sent[k]) delete this.sync.dirty[k]; });
      }
      this.sync.at = Date.now(); this.status = refused ? 'error' : 'ok'; this.store();
      if (news) this.onChange(true, this);
    } catch (e) { this.status = navigator.onLine === false || !e.status ? 'offline' : 'error'; this.error = e; }
    this.busy = false; this.onChange(false, this);
    if (this.again) { this.again = false; this.soon(); }
  },
  sign(w, uid) { if (!uid) return w; const { updateMask, ...all } = w; return { ...all, update: { ...w.update, fields: { ...w.update.fields, by: { stringValue: uid } } }, updateTransforms: [...this.stamp, { fieldPath: 'c', setToServerValue: 'REQUEST_TIME' }] }; },
  unsign(w) { const { by, ...fields } = w.update.fields; return { update: { ...w.update, fields }, updateMask: { fieldPaths: ['d', 'u'] }, updateTransforms: this.stamp }; },
  // O banco recusou a mudança de quem não é dono (o prazo passou, por exemplo): volta a valer o que está no grupo
  async restore(w, auth) {
    const [kind, id] = w.update.name.split('/').slice(-2); if (kind !== 'games' || this.manages()) return false;
    let x; try { x = this.clean(kind, (await this.call(this.url(w.update.name.slice(this.root.length)), null, auth)).fields.d.stringValue); } catch (e) { if (e.status === 404 || e.status === 403) return false; throw e; }
    if (!x) return false;
    this.games[id] = x; this.sync.up[id] = 1; delete this.sync.dirty[kind + '/' + id]; return true;
  },
  async pull(kind, base, auth, got) {
    let news = 0;
    for (;;) {
      const [s, name] = this.sync.since[kind] || [];
      const rows = await this.call(this.url(base, ':runQuery'), { structuredQuery: { from: [{ collectionId: kind }], orderBy: [{ field: { fieldPath: 's' } }, { field: { fieldPath: '__name__' } }],
        ...(s ? { startAt: { values: [{ timestampValue: s }, { referenceValue: name }], before: false } } : {}), limit: 200 } }, auth);
      const docs = rows.filter(r => r.document);
      docs.forEach(({ document: { name: path, fields } }) => {
        this.sync.since[kind] = [fields.s.timestampValue, path];
        if (kind === 'games') this.sync.up[path.split('/').pop()] = 1;
        const x = this.clean(kind, fields.d.stringValue), box = this.box(kind);
        if (x && (!box[x.id] || x.u > box[x.id].u)) { box[x.id] = x; delete this.sync.dirty[kind + '/' + x.id]; news++; if (kind === 'links') got.push(x.id); }
      });
      if (docs.length < 200) return news;
    }
  },
  // Dado que vem de fora é conferido campo a campo antes de entrar no app
  clean(kind, text) {
    let x; try { x = JSON.parse(text); } catch (e) { return null; }
    const id = v => typeof v === 'string' && /^[a-z0-9]{2,39}$/i.test(v) ? v : null, n = v => Number.isFinite(v) ? v : 0, hue = v => /^#[0-9a-f]{6}$/i.test(v) ? tone(v) : PALETTE[9], str = v => String(v || '').slice(0, NAME);
    if (!x || !id(x.id)) return null;
    if (kind === 'players') return { id: x.id, name: str(x.name), color: hue(x.color), ...(PALETTE.includes(tone(x.two)) ? { two: tone(x.two) } : {}), ...(known(x.ins) ? { ins: known(x.ins) } : {}), u: n(x.u), ...(x.gone ? { gone: true } : {}), ...(x.owner ? { owner: true } : {}), ...(id(x.into) ? { into: x.into } : {}), ...(Array.isArray(x.beat) && x.beat.length > 0 && x.beat.length <= 16 && x.beat.every(b => Array.isArray(b) && Number.isInteger(b[0]) && b[0] >= 0 && b[0] < 8 && Number.isInteger(b[1]) && b[1] >= 0 && b[1] < 13) ? { beat: x.beat.map(b => [b[0], b[1]]).filter((b, i, all) => all.findIndex(z => z[0] === b[0] && z[1] === b[1]) === i && all.slice(0, i).filter(z => z[0] === b[0]).length < 2) } : {}), ...(Array.isArray(x.tune) && x.tune.length === 5 && x.tune.every(d => Number.isInteger(d) && d >= 0 && d <= 12) ? { tune: x.tune.slice() } : {}), ...(Array.isArray(x.decks) ? { decks: Decks.clean(x.decks) } : {}) };
    if (kind === 'links') {
      if (x.id === 'self') { const { gone, owner, into, ...look } = this.clean('players', text); return look.name ? look : null; }
      return /^[A-Z0-9]{12}$/.test(x.id) ? { id: x.id, u: n(x.u), ...(x.gone ? { gone: true } : { ...(/^[A-Z0-9]{8}$/.test(x.key) ? { key: x.key } : {}), ...(id(x.me) ? { me: x.me } : {}) }) } : null;
    }
    if (x.id === 'info') return { id: 'info', title: String(x.title || '').slice(0, 20), u: n(x.u), ...(/^[0-9a-f]{32}$/.test(x.key) ? { key: x.key } : {}) };
    if (!Array.isArray(x.names) || x.names.length < 2 || x.names.length > 6) return null;
    const each = f => x.names.map((_, i) => f(i));
    const seat = v => Number.isInteger(v) && v >= 0 && v < x.names.length;
    const more = { ...(Array.isArray(x.falls) ? { falls: [...new Set(x.falls.filter(seat))] } : {}), ...(Number.isFinite(x.low) ? { low: x.low } : {}),
      ...(x.blow && seat(x.blow.by) && Number.isFinite(x.blow.n) ? { blow: { by: x.blow.by, n: x.blow.n } } : {}), ...(typeof x.song === 'string' && /^[a-zA-Z0-9.|]{1,300}$/.test(x.song) ? { song: x.song } : {}),
      ...(typeof x.curve === 'string' && /^[0-9a-z]{4,400}$/.test(x.curve) && x.curve.length % (2 * x.names.length) === 0 ? { curve: x.curve } : {}),
      ...(typeof x.turns === 'string' && /^[0-5](\|?[0-5]){1,300}$/.test(x.turns) && [...x.turns].every(z => z === '|' || +z < x.names.length) && typeof x.when === 'string' && /^([0-9a-z]{2}){2,48}$/.test(x.when) ? { turns: x.turns, when: x.when } : {}),
      ...(Array.isArray(x.outs) ? { outs: x.outs.filter(o => Array.isArray(o) && seat(o[0]) && /^[vcp]$/.test(o[1])).slice(0, 6).map(o => [o[0], o[1], seat(o[2]) ? o[2] : -1, Math.max(0, Math.min(99, Math.trunc(n(o[3]))))]) } : {}),
      ...(Array.isArray(x.cmds) ? { cmds: each(i => (Array.isArray(x.cmds[i]) ? x.cmds[i] : []).slice(0, 2).map(c => String(c).slice(0, 125)).filter(Boolean)) } : {}),
      ...(typeof x.log === 'string' && /^[lcgot][0-5](,-?\d{1,7}){2,5}(;[lcgot][0-5](,-?\d{1,7}){2,5})*$/.test(x.log) && x.log.length <= 9000 && /^[a-z]{3,12}$/.test(x.scale) ? { log: x.log, scale: x.scale, start: Math.max(1, Math.min(999, Math.trunc(n(x.start)) || 40)) } : {}),
      ...(Array.isArray(x.pace) ? { pace: each(i => Math.max(0, Math.trunc(n(x.pace[i])))) } : {}) };
    return { ...more, id: x.id, t: n(x.t), ms: n(x.ms), u: n(x.u), names: each(i => str(x.names[i])), colors: each(i => hue((x.colors || [])[i])), lives: each(i => n((x.lives || [])[i])), ids: each(i => id((x.ids || [])[i])),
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

let Grupo; // o espaço em uso
const Grupos = {
  all: {}, ids: [], auth: {}, asking: null, // ids: os códigos, na ordem em que a pessoa entrou
  self: null, // o perfil de quem usa o aparelho: nome, cores, símbolo, tema e decks. Um só, para todos os grupos
  account: null, paused: false, // a conta com login, se houver: { uid, kind, mail, first, rival, out }
  open(id, data = {}) { const g = Object.create(Space); g.id = id; this.all[id] = g; return g.load(data); },
  load() {
    const saved = readKey('bardo.spaces');
    if (saved) {
      this.auth = saved.auth || {}; this.account = saved.account || null; this.ids = saved.ids || [];
      ['local', ...this.ids].forEach(id => this.open(id, readKey('bardo.s.' + id) || {}));
    } else { // até a versão 33 havia um espaço só, com ou sem grupo
      const { token, refresh, until, ...sync } = readKey('bardo.sync') || {}, data = { people: readKey('bardo.people'), games: readKey('bardo.history'), sync };
      this.auth = token ? { token, refresh, until } : {};
      this.open('local', sync.code ? {} : data);
      if (sync.code) { this.ids = [sync.code]; this.open(sync.code, data); }
      Object.values(this.all).forEach(g => g.store()); this.store();
    }
    const s = saved && saved.me; if (s && s.name) this.self = { ...s, color: tone(s.color), two: tone(s.two) };
    // Até a versão 68 cada grupo tinha o seu perfil: vale o do primeiro grupo, aplicado nos outros
    else { const p = this.ids.map(id => this.all[id].me()).find(Boolean); if (p) { this.self = this.lookOf(p); this.store(); this.each(g => g.wear()); } }
    this.settle(); this.use(this.ids[0]);
  },
  /* ---- cópia de segurança: o que só existe neste aparelho, num arquivo ---- */
  pack() { const g = this.all.local; return JSON.stringify({ app: 'bardo', v: 1, at: Date.now(), me: this.self, people: Object.values(g.people), games: Object.values(g.games) }); },
  // Soma ao que já existe; se os dois lados têm o mesmo item, fica o mais novo. Devolve o que entrou, ou null se o arquivo não serve
  unpack(text) {
    let x; try { x = JSON.parse(text); } catch (e) { return null; } if (!x || x.app !== 'bardo' || !Array.isArray(x.people) || !Array.isArray(x.games)) return null;
    const g = this.all.local, n = { people: 0, games: 0 }, put = (kind, box, list, key) => list.slice(0, 20000).forEach(raw => { const v = g.clean(kind, JSON.stringify(raw)); if (v && v.id !== 'info' && (!box[v.id] || v.u > box[v.id].u)) { if (!v.gone && !box[v.id]) n[key]++; box[v.id] = v; g.mark(kind, v.id); } });
    put('players', g.people, x.people, 'people'); put('games', g.games, x.games, 'games'); g.unify();
    if (!this.self && x.me) { const p = g.clean('players', JSON.stringify({ ...x.me, id: 'eu' })); if (p && p.name) { this.self = this.lookOf(p); this.store(); this.each(q => q.wear()); } }
    g.store(); this.settle(); g.soon(); return n;
  },
  lookOf(p) { return { name: p.name, ...arms({ id: '', ...p }), ...(p.tune ? { tune: p.tune } : {}), ...(p.beat ? { beat: p.beat } : {}), ...(p.decks ? { decks: p.decks } : {}) }; },
  // Quem tem perfil também está na lista de "Sem grupo"
  settle() { const g = this.all.local, s = this.self; if (!s) return; if (!g.me()) g.sync.me = g.byName(s.name, s.color); g.wear(); g.store(); },
  // Muda o perfil e leva a mudança a todos os grupos. Devolve os grupos onde o nome já era de outra pessoa
  setSelf(change) {
    this.self = { ...this.self, ...change }; this.store(); this.tell();
    const table = this.all[matchSpace()], was = table.me(), before = was && was.name; this.settle();
    const kept = this.ids.filter(id => !this.all[id].wear()).map(id => this.all[id].title()), now = table.me();
    if (before && now && cfg.players.some(q => table.key(q.name) === table.key(before))) {
      cfg.players.forEach((q, i) => { if (table.key(q.name) !== table.key(before)) return; q.name = now.name; if (opening && i < state.count && !state.events.length) takeHue(i, now); }); // já sentado, antes de começar: a mesa acompanha
      saveCfg(); update();
    }
    return kept;
  },
  store() { try { localStorage.setItem('bardo.spaces', JSON.stringify({ ids: this.ids, auth: this.auth, me: this.self, ...(this.account ? { account: this.account } : {}) })); } catch (e) { /* segue em memória */ } },
  use(id) { return (Grupo = this.all[id] || this.all.local); },
  enter(code, made) { const g = this.open(code, { sync: { code, made } }); this.ids.push(code); this.store(); g.store(); this.tell(); return this.use(code); },
  async create(title) {
    const S = Space, key = S.newKey(), code = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => S.letters[b % 32]).join(''), mark = await S.lock.call({ id: code }, key); // o grupo já nasce trancado
    await S.call(S.url('', ':commit'), { writes: [{ update: { name: `${S.root}/groups/${code}`, fields: { key: { stringValue: mark } } }, updateTransforms: S.stamp, currentDocument: { exists: false } }] }, await S.token());
    const g = this.enter(code, true); Object.assign(g.sync, { key, locked: true }); g.touch('games', { id: 'info', title: title.trim().slice(0, 20), key: mark }); this.tell(); await g.run(); return g;
  },
  async join(text) {
    const code = text.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 12) throw Object.assign(new Error('code'), { status: 404 });
    if (this.all[code]) return this.use(code); // já está nele
    await Space.call(Space.url('/groups/' + code), null, await Space.token());
    const g = this.enter(code, false); await g.run(); return g;
  },
  leave(id, elsewhere) { // elsewhere: a pessoa saiu em outro aparelho da conta
    if (!elsewhere && this.all.local.linked()) this.all.local.touch('links', { id, gone: true });
    this.all[id].closed = true; delete this.all[id]; this.ids = this.ids.filter(x => x !== id); this.store();
    try { localStorage.removeItem('bardo.s.' + id); } catch (e) { /* nada a apagar */ }
    if (!elsewhere || Grupo.id === id) this.use('local');
  },
  /* ---- conta ---- */
  tell() { this.all.local.soon(); }, // algo que a conta guarda mudou
  // Entra com a credencial da Apple ou do Google. A conta anônima do aparelho vira a conta com login, e continua dona do que era.
  // Se a pessoa já tinha conta, o aparelho passa para ela: tudo daqui é somado ao que está lá, e os grupos são assumidos de novo com o código do dono
  async signIn(kind, body, mail = '') {
    const S = Space, L = this.all.local, old = this.auth.refresh ? await S.token() : null, r = await this.present(body, old);
    await L.idle();
    const uid = r.localId || S.uid(r.idToken);
    this.auth = { token: r.idToken, refresh: r.refreshToken, until: Date.now() + r.expiresIn * 1000 }; this.account = { uid, kind, mail, first: true };
    this.link(); this.store(); await L.run(); this.each(g => g.run());
  },
  // Troca a credencial por uma sessão. A da Apple só vale uma vez: na segunda tentativa vai o recibo que o banco devolveu (pendingToken)
  async present(body, old) {
    const ask = extra => Space.call('https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=' + Space.api, { requestUri: 'http://localhost', returnSecureToken: true, returnIdpCredential: true, ...extra });
    const taken = t => /FEDERATED_USER_ID_ALREADY_LINKED|EMAIL_EXISTS/.test(t || ''); let r, no;
    try { r = await ask({ postBody: body, ...(old ? { idToken: old } : {}) }); no = r.errorMessage; } catch (e) { if (!old || !taken(e.info)) throw e; r = {}; no = e.info; }
    if (old && taken(no)) r = await ask(r.pendingToken ? { pendingToken: r.pendingToken } : { postBody: body });
    if (!r.idToken || r.errorMessage) throw Object.assign(new Error('idp'), { status: 409, info: r.needConfirmation ? 'OTHER_PROVIDER' : r.errorMessage || '' });
    return r;
  },
  // Tudo de "Sem grupo" vai para a conta; o que estiver mais novo lá substitui
  link() {
    const L = this.all.local; Object.assign(L.sync, { since: {}, up: {}, dirty: {} }); L.links = {}; L.status = L.live() ? 'wait' : 'off';
    if (L.live()) { Object.keys(L.people).forEach(id => L.mark('players', id)); Object.keys(L.games).forEach(id => L.mark('games', id)); }
    L.store();
  },
  // O que chegou da conta passa a valer aqui. Na primeira vez, nada do aparelho é tirado: grupos se somam, e dois perfis diferentes esperam a escolha da pessoa
  adopt(got) {
    const a = this.account, L = this.all.local, first = a.first;
    // As saídas vêm antes: o perfil novo deixaria mudanças por enviar no grupo, e quem tem algo por enviar não sai
    got.sort((p, q) => !L.links[p].gone - !L.links[q].gone).forEach(id => {
      const x = L.links[id], g = this.all[id];
      if (id === 'self') { if (a.rival || first && this.self && this.face(this.self) !== this.face(x)) a.rival = true; else this.dress(x, first && this.self && Decks.mix(this.self.decks, x.decks)); return; }
      if (x.gone) { if (g && !first && !Object.keys(g.sync.dirty).length) this.leave(id, true); return; }
      const mine = g || this.open(id, { sync: { code: id } }); if (!g) this.ids.push(id);
      if (x.key && !mine.sync.key) Object.assign(mine.sync, { made: true, key: x.key, sealed: null });
      if (x.me && !(first && mine.sync.me)) mine.sync.me = x.me;
      mine.store(); mine.soon();
    });
    a.first = false; this.store();
  },
  publish() {
    const L = this.all.local, put = x => { const now = L.clean('links', JSON.stringify(x)), was = L.links[x.id]; if (now && JSON.stringify({ ...was, u: 0 }) !== JSON.stringify({ ...now, u: 0 })) L.touch('links', now); };
    if (this.self && !this.account.rival) put({ id: 'self', u: 0, ...this.lookOf(this.self) });
    this.ids.forEach(id => { const s = this.all[id].sync; put({ id, u: 0, ...(s.made && s.key ? { key: s.key } : {}), ...(s.me ? { me: s.me } : {}) }); });
  },
  face: p => JSON.stringify([p.name, tone(p.color), p.two ? tone(p.two) : '', p.ins || '', p.tune || '', p.beat || '']), // o que se vê e se ouve do perfil; os comandantes sempre se somam
  dress(x, decks) { this.self = { ...this.lookOf(x), ...(decks && decks.length ? { decks } : {}) }; this.store(); this.settle(); this.each(g => g.wear()); },
  // A pessoa escolheu entre o perfil deste aparelho e o da conta
  choose(theirs) {
    const x = this.all.local.links.self, decks = Decks.mix(this.self.decks, x.decks); this.account.rival = false;
    this.dress(theirs ? x : this.self, decks); return this.all.local.run();
  },
  // Sai da conta. Nada some do aparelho, e os grupos seguem com uma conta anônima nova, que se apresenta com o código do dono
  async signOut() { const L = this.all.local; await L.run(); await L.idle(); this.drop(); },
  drop() { this.account = null; this.auth = {}; this.link(); this.store(); this.each(g => g.run()); },
  // Apaga da internet a área particular e a própria conta. body: uma entrada recém-feita, que o banco exige; code: a autorização que a Apple deu junto, para ser revogada
  async eraseAccount(body, code) {
    const S = Space, L = this.all.local, r = await this.present(body); let revoked = true;
    if ((r.localId || S.uid(r.idToken)) !== this.account.uid) {
      if (r.isNewUser) await S.call('https://identitytoolkit.googleapis.com/v1/accounts:delete?key=' + S.api, { idToken: r.idToken }).catch(() => {}); // não deixa para trás uma conta vazia
      throw Object.assign(new Error('other'), { status: 409, info: 'OTHER_ACCOUNT' });
    }
    this.paused = true;
    try {
      await L.idle(); const base = '/users/' + this.account.uid;
      for (const kind of ['players', 'games', 'links']) for (;;) {
        const rows = (await S.call(S.url(base, ':runQuery'), { structuredQuery: { from: [{ collectionId: kind }], select: { fields: [{ fieldPath: '__name__' }] }, limit: 300 } }, r.idToken)).filter(x => x.document);
        if (rows.length) await S.call(S.url('', ':commit'), { writes: rows.map(x => ({ delete: x.document.name })) }, r.idToken);
        if (rows.length < 300) break;
      }
      if (code) try { await S.call('https://identitytoolkit.googleapis.com/v2/accounts:revokeToken?key=' + S.api, { providerId: 'apple.com', tokenType: 'CODE', token: code, idToken: r.idToken }); } catch (e) { if (!e.status || e.status >= 500) throw e; revoked = false; }
      await S.call('https://identitytoolkit.googleapis.com/v1/accounts:delete?key=' + S.api, { idToken: r.idToken });
    } catch (e) { this.paused = false; this.link(); throw e; }
    this.paused = false; this.drop(); return revoked;
  },
  each(f) { this.ids.forEach(id => f(this.all[id])); }
};
Grupos.load();
addEventListener('online', () => { Grupos.all.local.run(); Grupos.each(g => g.run()); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { Grupos.all.local.fresh(); Grupos.each(g => g.fresh()); } });
