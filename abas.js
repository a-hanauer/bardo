/* As quatro abas do app fora da partida: Jogar, Estatísticas, Histórico e Grupo. Ajustes fica na engrenagem.
   Com a partida na mesa não há abas: tudo passa pela lira. */
let tabNow = 'jogar';
const TABS = [['jogar', tr`Jogar`, 'cards'], ['estatisticas', tr`Estatísticas`, 'stats'], ['historico', tr`Histórico`, 'hist'], ['grupo', tr`Grupo`, 'people']];
const navBar = on => `<nav class="nave" aria-label="${tr`Seções`}">${TABS.map(([k, t, i]) => `<button data-tab-to="${k}" ${k === on ? 'aria-current="page"' : ''} aria-label="${t}">${icon(i)}<span>${t}</span></button>`).join('')}</nav>`;
function openTab(k = tabNow) {
  tabNow = k; choosing = false; drawer = null; hist.erased = null;
  if (k === 'jogar') return homePage();
  Grupos.use(matchSpace()); if (k === 'grupo') return groupTab(); hist.tab = k === 'historico' ? 'partidas' : 'placar'; historyPage();
}

/* O seletor de grupo é um só: o nome no cabeçalho, igual em todas as abas. A escolha vale para a partida, o histórico e o grupo.
   Tocado, a lista toma o lugar do conteúdo; escolhido o grupo, a aba em que a pessoa estava volta com ele. */
let choosing = false;
function titlePicker(el) {
  const h = $('h1', el); h.innerHTML = `<button class="picker-title" data-act="pick" aria-expanded="${choosing}" aria-label="${tr`${esc(Grupo.title())}: trocar de grupo`}"><span>${h.innerHTML}</span>${icon('down')}</button>`;
}
const loneNote = () => Grupos.all.local.linked() ? tr`Só na sua conta` : tr`Só neste aparelho`; // onde fica "Sem grupo"
function groupMenu() {
  choosing = true; drawer = null; Grupos.use(matchSpace());
  const row = id => `<button class="line" role="radio" aria-checked="${id === Grupo.id}" data-open="${id}"><span>${esc(Grupos.all[id].title())}<small>${id === 'local' ? loneNote() : people(Grupos.all[id].roster().length)}</small></span>${id === Grupo.id ? icon('check') : ''}</button>`;
  screen({ title: tr`Grupos`, key: 'aba-lista', tab: tabNow, upright: true, tint: TINT.paper, body: `<div class="group" role="radiogroup" aria-label="${tr`Grupo`}">${[...Grupos.ids, 'local'].map(row).join('')}</div>
      <div class="group">${linkRow('data-act="create"', tr`Criar um grupo`, '', '', 'plus')}${linkRow('data-act="join"', tr`Entrar com um código`)}</div>` }, b => {
    choosing = false;
    return b.dataset.open ? enterSpace(b.dataset.open) : b.dataset.act === 'create' ? createPage() : groupsPage();
  });
}
function enterSpace(id) { chooseSpace(id); hist.span = hist.who = ''; openTab(); }
function groupTab() {
  if (!Grupos.ids.length) return groupsPage();
  const g = Grupo, shared = !!g.sync.code; g.fresh(); const me = g.me(), list = g.roster();
  const row = p => `<button class="line match" data-who="${p.id}">${banner(p)}<span>${esc(p.name)}<small>${[me && p.id === me.id ? tr`você` : '', p.owner ? tr`dono` : '', p.games ? tr`${p.wins} ${p.wins === 1 ? tr`vitória` : tr`vitórias`} em ${p.games}` : tr`ainda sem partidas`].filter(Boolean).join(', ')}</small></span>${icon('go')}</button>`;
  const lost = { offline: tr`Sem internet. O que mudar aqui será enviado depois.`, error: tr`A sincronização falhou.` }[g.status];
  const el = screen({ title: tr`Grupo`, key: 'aba-grupo', tab: 'grupo', upright: true, tint: TINT.paper,
    body: `${shared ? me ? '' : `<div class="group">${linkRow('data-act="who"', tr`Dizer quem sou eu`)}</div>` : `<p>${g.linked() ? tr`Sem grupo, jogadores e partidas ficam só na sua conta.` : tr`Sem grupo, jogadores e partidas ficam só neste aparelho.`}</p>`}
      <h2 class="split">${tr`Jogadores`}${shared ? `<button class="nav invite" data-act="share" aria-label="${tr`Convidar para o grupo`}">${icon('share')}</button>` : ''}</h2><div class="group">${list.map(row).join('')}${linkRow('data-act="new"', tr`Adicionar jogador`, '', '', 'plus')}</div><p class="copied" role="status"></p>
      ${shared ? `<div class="group">${linkRow('data-act="info"', tr`Detalhes do grupo`, g.isOwner() ? tr`Você é o dono` : '')}</div>` : ''}${lost ? `<p>${lost}</p>` : ''}` }, b => {
    const d = b.dataset, act = d.act, home = () => { Grupos.use(g.id); groupTab(); };
    if (act === 'share') return shareCode(g, () => { $('.copied', el).textContent = tr`Convite copiado, com o link e o código`; });
    if (d.who) return playerPage(d.who, home);
    if (act === 'who') return whoPage(home);
    if (act === 'new') return enlist(el, home);
    if (act === 'info') return groupPage();
  });
}
// O convite leva o link do app e o código, num texto só: há aplicativos que descartam o texto quando o link vai separado
const invite = g => tr`Entre no grupo ${g.title()} no Bardo:\n${Nativo.site}\n\nCódigo: ${g.pretty(g.sync.code)}`;
async function shareCode(g, copied) {
  const text = invite(g);
  try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); copied(); } } catch (e) { /* a pessoa desistiu */ }
}
