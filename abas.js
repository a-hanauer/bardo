/* As três abas do app fora da partida: Jogar, Histórico e Grupo. Ajustes fica na engrenagem.
   Com a partida na mesa não há abas: tudo passa pela lira. */
let tabNow = 'jogar';
const TABS = [['jogar', 'Jogar', 'cards'], ['historico', 'Histórico', 'hist'], ['grupo', 'Grupo', 'people']];
const navBar = on => `<nav class="nave" aria-label="Seções">${TABS.map(([k, t, i]) => `<button data-tab-to="${k}" ${k === on ? 'aria-current="page"' : ''} aria-label="${t}">${icon(i)}<span>${t}</span></button>`).join('')}</nav>`;
function openTab(k = tabNow) {
  tabNow = k; drawer = null; editing = null; quiet(); hist.erased = null;
  if (k === 'jogar') return homePage();
  Grupos.use(tabSpace(k)); return k === 'grupo' ? groupTab() : historyPage();
}
// As abas seguem o grupo da partida. Em "Sem grupo", a aba Grupo mostra o primeiro, se houver
const tabSpace = k => k === 'grupo' && matchSpace() === 'local' && Grupos.ids.length ? Grupos.ids[0] : matchSpace();

function groupTab() {
  const g = Grupo; if (!g.sync.code) return groupsPage();
  g.fresh(); const me = g.me(), list = g.roster().filter(p => !me || p.id !== me.id), boss = g.isOwner();
  const row = p => `<button class="line match" data-who="${p.id}"><u class="crest num" style="--c:${p.color}">${esc(p.name[0].toUpperCase())}</u><span>${esc(p.name)}<small>${[p.owner ? 'dono' : '', p.games ? `${p.wins} ${p.wins === 1 ? 'vitória' : 'vitórias'} em ${p.games}` : 'ainda sem partidas'].filter(Boolean).join(', ')}</small></span>${icon('go')}</button>`;
  screen({ title: esc(g.title()), key: 'aba-grupo', tab: 'grupo', upright: true, tint: TINT.paper, note: { offline: 'Sem internet', error: 'A sincronização falhou' }[g.status] || '',
    body: `<div class="group">${me ? `<button class="line match" data-who="${me.id}"><u class="crest num" style="--c:${me.color}">${esc(me.name[0].toUpperCase())}</u><span>${esc(me.name)}<small>Meu perfil: nome, cor e tema</small></span>${icon('go')}</button>` : linkRow('data-act="who"', 'Dizer quem sou eu')}</div>
      <h2>Jogadores</h2><div class="group">${list.map(row).join('')}${linkRow('data-act="new"', 'Adicionar jogador', '', '', 'plus')}</div>
      <h2>Grupo</h2><div class="group">${linkRow('data-act="info"', 'Detalhes do grupo', boss ? 'Você é o dono' : '')}${linkRow('data-act="other"', Grupos.ids.length > 1 ? 'Meus grupos' : 'Entrar em outro ou criar', Grupos.ids.length > 1 ? String(Grupos.ids.length) : '')}</div>`,
    foot: '<button class="wide" data-act="share">Convidar para o grupo</button>' }, b => {
    const act = b.dataset.act, home = () => { Grupos.use(g.id); groupTab(); };
    if (b.dataset.who) return playerPage(b.dataset.who, home);
    if (act === 'who') return whoPage(home);
    if (act === 'new') return addPage(home);
    if (act === 'info') return groupPage();
    if (act === 'other') return groupsPage({ inner: true });
    if (act === 'share') return shareCode(g, () => { b.textContent = 'Código copiado'; });
  });
}
async function shareCode(g, copied) {
  const text = g.pretty(g.sync.code);
  try { if (navigator.share) await navigator.share({ text: `Código do grupo ${g.title()} no Bardo: ${text}` }); else { await navigator.clipboard.writeText(text); copied(); } } catch (e) { /* a pessoa desistiu */ }
}
