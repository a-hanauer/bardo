/* As três abas do app fora da partida: Jogar, Histórico e Grupo. Ajustes fica na engrenagem.
   Com a partida na mesa não há abas: tudo passa pela lira. */
let tabNow = 'jogar';
const TABS = [['jogar', 'Jogar', 'cards'], ['historico', 'Histórico', 'hist'], ['grupo', 'Grupo', 'people']];
const navBar = on => `<nav class="nave" aria-label="Seções">${TABS.map(([k, t, i]) => `<button data-tab-to="${k}" ${k === on ? 'aria-current="page"' : ''} aria-label="${t}">${icon(i)}<span>${t}</span></button>`).join('')}</nav>`;
function openTab(k = tabNow) {
  tabNow = k; choosing = false; drawer = null; editing = null; quiet(); hist.erased = null;
  if (k === 'jogar') return homePage();
  Grupos.use(tabSpace(k)); return k === 'grupo' ? groupTab() : historyPage();
}
// As abas seguem o grupo da partida. Em "Sem grupo", a aba Grupo mostra o primeiro, se houver
const tabSpace = k => k === 'grupo' && matchSpace() === 'local' && Grupos.ids.length ? Grupos.ids[0] : matchSpace();

/* O nome do grupo, no título de Histórico e de Grupo, é o seletor: tocado, a lista de grupos toma o lugar do conteúdo */
let choosing = false;
const groupList = ids => `<div class="group" role="radiogroup" aria-label="Grupo">${ids.map(id => `<button class="line" role="radio" aria-checked="${id === Grupo.id}" data-open="${id}"><span>${esc(Grupos.all[id].title())}<small>${id === 'local' ? 'Só neste aparelho' : people(Grupos.all[id].roster().length)}</small></span>${id === Grupo.id ? icon('check') : ''}</button>`).join('')}</div>`;
function titlePicker(el, label) {
  const h = $('h1', el); h.innerHTML = `<button class="picker-title" data-act="pick" aria-expanded="${choosing}" aria-label="${esc(Grupo.title())}: ${label}"><span>${h.innerHTML}</span>${icon('down')}</button>`;
  const name = $('h1 span', el); for (let f = 30; name.scrollWidth > name.clientWidth && f > 22; f--) name.style.fontSize = f - 1 + 'px'; // nome comprido encolhe antes de ser cortado
}
function groupTab() {
  const g = Grupo; if (!g.sync.code) return groupsPage();
  g.fresh(); const me = g.me(), list = g.roster().filter(p => !me || p.id !== me.id);
  const row = p => `<button class="line match" data-who="${p.id}"><u class="crest num" style="--c:${p.color}">${esc(p.name[0].toUpperCase())}</u><span>${esc(p.name)}<small>${[p.owner ? 'dono' : '', p.games ? `${p.wins} ${p.wins === 1 ? 'vitória' : 'vitórias'} em ${p.games}` : 'ainda sem partidas'].filter(Boolean).join(', ')}</small></span>${icon('go')}</button>`;
  const groups = () => `${groupList(Grupos.ids)}
      <div class="group">${linkRow('data-act="info"', 'Detalhes deste grupo', g.isOwner() ? 'Você é o dono' : '')}</div>
      <div class="group">${linkRow('data-act="create"', 'Criar um grupo', '', '', 'plus')}${linkRow('data-act="join"', 'Entrar com um código')}</div>`;
  const el = screen({ title: esc(g.title()), key: choosing ? 'aba-grupos' : 'aba-grupo', tab: 'grupo', upright: true, tint: TINT.paper, note: { offline: 'Sem internet', error: 'A sincronização falhou' }[g.status] || '',
    body: choosing ? groups() : `<div class="group">${me ? `<button class="line match" data-who="${me.id}"><u class="crest num" style="--c:${me.color}">${esc(me.name[0].toUpperCase())}</u><span>${esc(me.name)}<small>Meu perfil: nome, cor e tema</small></span>${icon('go')}</button>` : linkRow('data-act="who"', 'Dizer quem sou eu')}</div>
      <h2 class="split">Jogadores<button class="nav invite" data-act="share" aria-label="Convidar para o grupo">${icon('share')}</button></h2><div class="group">${list.map(row).join('')}${linkRow('data-act="new"', 'Adicionar jogador', '', '', 'plus')}</div><p class="copied" role="status"></p>` }, b => {
    const d = b.dataset, act = d.act, home = () => { Grupos.use(g.id); groupTab(); };
    if (act === 'pick') { choosing = !choosing; return groupTab(); }
    if (act === 'share') return shareCode(g, () => { $('.copied', el).textContent = `Código copiado: ${g.pretty(g.sync.code)}`; });
    choosing = false;
    if (d.open) { chooseSpace(d.open); Grupos.use(d.open); return Grupo.me() ? groupTab() : welcome(d.open); }
    if (d.who) return playerPage(d.who, home);
    if (act === 'who') return whoPage(home);
    if (act === 'new') return addPage(home);
    if (act === 'info') return groupPage();
    if (act === 'create') return createPage();
    if (act === 'join') return groupsPage();
  });
  titlePicker(el, 'trocar de grupo, ver detalhes ou criar');
}
async function shareCode(g, copied) {
  const text = g.pretty(g.sync.code);
  try { if (navigator.share) await navigator.share({ text: `Código do grupo ${g.title()} no Bardo: ${text}` }); else { await navigator.clipboard.writeText(text); copied(); } } catch (e) { /* a pessoa desistiu */ }
}
