/* As quatro abas do app fora da partida: Jogar, Estatísticas, Histórico e Grupo. Ajustes fica na engrenagem.
   Com a partida na mesa não há abas: tudo passa pela lira. */
let tabNow = 'jogar';
const TABS = [['jogar', 'Jogar', 'cards'], ['estatisticas', 'Estatísticas', 'stats'], ['historico', 'Histórico', 'hist'], ['grupo', 'Grupo', 'people']];
const navBar = on => `<nav class="nave" aria-label="Seções">${TABS.map(([k, t, i]) => `<button data-tab-to="${k}" ${k === on ? 'aria-current="page"' : ''} aria-label="${t}">${icon(i)}<span>${t}</span></button>`).join('')}</nav>`;
function openTab(k = tabNow) {
  tabNow = k; choosing = false; drawer = null; editing = null; quiet(); hist.erased = null;
  if (k === 'jogar') return homePage();
  Grupos.use(matchSpace()); if (k === 'grupo') return groupTab(); hist.tab = k === 'historico' ? 'partidas' : 'placar'; historyPage();
}

/* O seletor de grupo é um só: o nome no cabeçalho, igual em todas as abas. A escolha vale para a partida, o histórico e o grupo.
   Tocado, a lista toma o lugar do conteúdo; escolhido o grupo, a aba em que a pessoa estava volta com ele. */
let choosing = false;
function titlePicker(el) {
  const h = $('h1', el); h.innerHTML = `<button class="picker-title" data-act="pick" aria-expanded="${choosing}" aria-label="${esc(Grupo.title())}: trocar de grupo"><span>${h.innerHTML}</span>${icon('down')}</button>`;
  const name = $('h1 span', el); for (let f = 26; name.scrollWidth > name.clientWidth && f > 20; f--) name.style.fontSize = f - 1 + 'px'; // nome comprido encolhe antes de ser cortado
}
function groupMenu() {
  choosing = true; drawer = null; quiet(); Grupos.use(matchSpace());
  const row = id => `<button class="line" role="radio" aria-checked="${id === Grupo.id}" data-open="${id}"><span>${esc(Grupos.all[id].title())}<small>${id === 'local' ? 'Só neste aparelho' : people(Grupos.all[id].roster().length)}</small></span>${id === Grupo.id ? icon('check') : ''}</button>`;
  screen({ title: 'Grupos', key: 'aba-lista', tab: tabNow, upright: true, tint: TINT.paper, body: `<div class="group" role="radiogroup" aria-label="Grupo">${[...Grupos.ids, 'local'].map(row).join('')}</div>
      <div class="group">${linkRow('data-act="create"', 'Criar um grupo', '', '', 'plus')}${linkRow('data-act="join"', 'Entrar com um código')}</div>` }, b => {
    choosing = false;
    if (b.dataset.open) { chooseSpace(b.dataset.open); hist.span = hist.who = ''; return openTab(); }
    return b.dataset.act === 'create' ? createPage() : groupsPage();
  });
}
function groupTab() {
  if (!Grupos.ids.length) return groupsPage();
  const g = Grupo, shared = !!g.sync.code; g.fresh(); const me = shared && g.me(), list = g.roster().filter(p => !me || p.id !== me.id);
  const row = p => `<button class="line match" data-who="${p.id}"><u class="crest num" style="--c:${p.color}">${esc(p.name[0].toUpperCase())}</u><span>${esc(p.name)}<small>${[p.owner ? 'dono' : '', p.games ? `${p.wins} ${p.wins === 1 ? 'vitória' : 'vitórias'} em ${p.games}` : 'ainda sem partidas'].filter(Boolean).join(', ')}</small></span>${icon('go')}</button>`;
  const lost = { offline: 'Sem internet. O que mudar aqui será enviado depois.', error: 'A sincronização falhou.' }[g.status];
  const el = screen({ title: 'Grupo', key: 'aba-grupo', tab: 'grupo', upright: true, tint: TINT.paper,
    body: `${shared ? `<div class="group">${me ? `<button class="line match" data-who="${me.id}"><u class="crest num" style="--c:${me.color}">${esc(me.name[0].toUpperCase())}</u><span>${esc(me.name)}<small>Meu perfil: nome, cor e tema</small></span>${icon('go')}</button>` : linkRow('data-act="who"', 'Dizer quem sou eu')}</div>` : '<p>Sem grupo, jogadores e partidas ficam só neste aparelho.</p>'}
      <h2 class="split">Jogadores${shared ? `<button class="nav invite" data-act="share" aria-label="Convidar para o grupo">${icon('share')}</button>` : ''}</h2><div class="group">${list.map(row).join('')}${linkRow('data-act="new"', 'Adicionar jogador', '', '', 'plus')}</div><p class="copied" role="status"></p>
      ${shared ? `<div class="group">${linkRow('data-act="info"', 'Detalhes do grupo', g.isOwner() ? 'Você é o dono' : '')}</div>` : ''}${lost ? `<p>${lost}</p>` : ''}` }, b => {
    const d = b.dataset, act = d.act, home = () => { Grupos.use(g.id); groupTab(); };
    if (act === 'share') return shareCode(g, () => { $('.copied', el).textContent = `Código copiado: ${g.pretty(g.sync.code)}`; });
    if (d.who) return playerPage(d.who, home);
    if (act === 'who') return whoPage(home);
    if (act === 'new') return addPage(home);
    if (act === 'info') return groupPage();
  });
}
async function shareCode(g, copied) {
  const text = g.pretty(g.sync.code);
  try { if (navigator.share) await navigator.share({ text: `Código do grupo ${g.title()} no Bardo: ${text}` }); else { await navigator.clipboard.writeText(text); copied(); } } catch (e) { /* a pessoa desistiu */ }
}
