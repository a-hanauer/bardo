/* Sobre o Bardo: privacidade, "Apagar meus dados", licenças e contato.
   O texto da política mora só aqui: o app, privacidade.html e suporte.html leem deste arquivo. Mudou o que o app guarda ou envia? Mude aqui e a data. */
const Sobre = (() => {
  const APP = 'Bardo'; // o nome do app, em todos os textos deste arquivo e nas duas páginas
  const LAB = ''; // o laboratório que assina o app. A política sempre diz também quem é a pessoa responsável
  const DONO = 'André Hanauer';
  const CONTATO = ''; // e-mail público de suporte e privacidade. Vazio: o app não mostra o contato
  const SITE = 'https://a-hanauer.github.io/bardo/';
  const DATA = '29 de dezembro de 2026';
  const AVISO = `O ${APP} é um app independente, feito por fã. Não é produzido, aprovado nem patrocinado pela Wizards of the Coast. Magic: The Gathering é marca da Wizards of the Coast LLC.`;
  // Cada parte: título e parágrafos
  const POLITICA = () => [
    ['Em resumo', [`O ${APP} não tem anúncios, não rastreia você e não vende dados. Não pede nome real, e-mail, telefone nem localização.`, 'Sem grupo, os nomes e as partidas ficam só no seu aparelho. Com um grupo, eles também ficam na internet, para aparecer nos aparelhos de quem tem o código.']],
    ['No seu aparelho', ['O app guarda o seu perfil (nome, estandarte, tema e comandantes), os jogadores que você cadastra, as partidas, os ajustes e os comandantes já buscados. No iPhone e no iPad, isso pode entrar no backup do aparelho.', 'Imagens e vídeos da partida são feitos no próprio aparelho e só saem dele quando você compartilha.']],
    ['Nos grupos', ['Ao criar ou entrar num grupo, são enviados o nome do grupo e, de cada jogador, o nome, o estandarte, o tema e os comandantes. De cada partida vão quem jogou, a data, a duração, o resultado e as mudanças de vida.', 'Tudo fica no Google Firebase, com o banco de dados em São Paulo. Quem tem o código do grupo vê esses dados e pode salvar partidas. Não existe lista pública de grupos.', 'O aparelho recebe uma conta anônima, que é só um código aleatório. Ela identifica quem salvou cada partida. O Google trata os dados dessa conta nos Estados Unidos e registra o endereço IP por algumas semanas, por segurança.', 'Se você cadastrar outra pessoa, use um apelido ou peça a permissão dela.']],
    ['Serviços de fora', ['A busca de comandantes envia o texto digitado ao Scryfall, que também recebe o endereço IP, como qualquer site. O seu nome não vai junto.', 'A versão web fica no GitHub Pages, que registra o endereço IP de quem acessa.']],
    ['Por quanto tempo', ['No aparelho, até você apagar. No grupo, enquanto o grupo existir.', 'Partida apagada e jogador tirado da lista somem das telas de todos, mas o registro continua no banco, marcado como removido. Para eliminar esse registro, escreva para o contato abaixo.']],
    ['Apagar os seus dados', [`Em Ajustes, Sobre o ${APP}, toque em Apagar meus dados. O app limpa o aparelho, apaga a conta anônima e troca o seu nome por “Jogador removido” nos grupos em que você disse quem é. O estandarte, o tema e a lista de comandantes da sua ficha também saem.`, 'As partidas continuam para os outros jogadores, com o resultado e o comandante usado, mas sem o seu nome. Se você não é o dono do grupo, o nome sai das telas na hora e do registro de cada partida quando o dono abrir o app.', 'Cópias de segurança do Google podem levar até 180 dias para eliminar os dados da conta. Arquivos e imagens que você ou outras pessoas compartilharam não são alcançados.']],
    ['Seus direitos', ['Pela LGPD, você pode pedir para ver, corrigir, levar ou eliminar os seus dados, e reclamar à ANPD. Os dados do grupo são usados para o app fazer o que você pediu: manter jogadores e partidas iguais em todos os aparelhos.', `Se alguém colocou o seu nome num grupo e você não usa o ${APP}, também pode pedir a remoção.`]],
    ['Crianças', [`O ${APP} não é feito para crianças. Menores devem usar os grupos com a autorização de um responsável.`]],
    ['Mudanças', ['Se o app passar a guardar ou enviar algo novo, este texto muda antes, com uma nova data.']],
    ...(CONTATO ? [['Contato', [`${LAB ? `${LAB}, projeto de ${DONO}` : DONO}, responsável pelo ${APP}: ${CONTATO}`]]] : [])
  ];
  const SUPORTE = [
    ['Como mudo a vida?', 'Toque nas laterais do seu painel, em + ou −. Segure para mudar mais rápido.'],
    ['Marquei errado. E agora?', 'Abra o menu na lira e toque em Desfazer. Para algo mais antigo, deslize pela Pauta e corrija a jogada.'],
    ['Como entro no grupo de um amigo?', 'Peça o código de 12 letras. Na aba Grupo, toque em Entrar com um código.'],
    ['Troquei de celular. Como levo tudo?', 'Os grupos voltam com o código de cada um. O que está em Sem grupo vai por Ajustes, Cópia de segurança. Se você é o dono de um grupo, guarde também o código do dono.'],
    ['Por que não consigo corrigir uma partida?', 'Quem salvou corrige por 10 minutos. Depois disso, só o dono do grupo.'],
    ['Estou sem som no iPhone.', 'Confira a chave de silencioso e, em Ajustes, a Trilha sonora.'],
    ['Como apago os meus dados?', `Em Ajustes, Sobre o ${APP}, toque em Apagar meus dados.`]
  ];
  const texto = partes => partes.map(([t, ps]) => `<h2>${t}</h2>${[].concat(ps).map(p => `<p class="prose">${p}</p>`).join('')}`).join('');
  const nativo = () => typeof Nativo !== 'undefined' && Nativo.on;

  /* ---------- Telas do app ---------- */
  const voltar = () => settings();
  function open() {
    screen({ title: `Sobre o ${APP}`, mark: 'gear', tint: TINT.time, back: voltar, body: `
      <div class="group">${linkRow('data-act="policy"', 'Política de privacidade')}${linkRow('data-act="erase"', 'Apagar meus dados')}</div>
      <div class="group">${CONTATO ? linkRow('data-act="mail"', 'Falar com o suporte') : ''}${linkRow('data-act="credits"', 'Licenças e créditos')}</div>
      <p class="prose">${AVISO}</p><p class="turnLine">Versão ${VERSION}</p>` }, b => {
      const act = b.dataset.act;
      if (act === 'policy') return politica();
      if (act === 'erase') return apagar();
      if (act === 'credits') return creditos();
      if (act === 'mail') location.href = `mailto:${CONTATO}?subject=${encodeURIComponent(`${APP}, versão ${VERSION}`)}`;
    });
  }
  function politica() { screen({ title: 'Privacidade', note: `Vale desde ${DATA}`, mark: 'gear', tint: TINT.time, back: open, body: texto(POLITICA()) }, () => {}); }
  async function creditos() {
    const draw = ofl => screen({ title: 'Licenças e créditos', mark: 'gear', tint: TINT.time, back: open, body: texto([
      ['Comandantes', `Nomes e cores vêm do Scryfall, que não produz nem aprova o ${APP}.`],
      ['Orquestra', 'Gravações da VSCO 2 Community Edition e da VCSL, da Versilian Studios, em domínio público (CC0).'],
      ['Letras', 'Bricolage Grotesque e Fraunces, sob a licença SIL Open Font License 1.1.']]) + (ofl ? `<p class="prose legal">${esc(ofl)}</p>` : '')
      + (nativo() ? `<h2>Capacitor</h2><p class="prose legal">${esc(MIT)}</p>` : '') }, () => {});
    const el = draw(''); try { const r = await fetch('fonts/LICENSE.txt'), t = r.ok ? await r.text() : ''; if (t && el.isConnected) draw(t.replace(/([^\n-])\n(?=[^\n-])(?!Copyright)/g, '$1 ')); } catch (e) { /* sem o texto da licença, ficam os créditos */ }
  }

  /* ---------- Apagar meus dados ---------- */
  function apagar({ msg = '', busy = false } = {}) {
    const all = Grupos.ids.map(id => Grupos.all[id]), was = Grupo.id, unsaid = all.filter(g => !g.me() && !g.forgotten()), unsaidNames = unsaid.map(g => g.title()).join(' e '), boss = all.filter(g => g.isOwner() && g.sync.key);
    const row = g => !unsaid.includes(g) ? `<div class="line"><span>${esc(g.title())}<small>${g.me() ? `${esc(g.me().name)} vira “${REMOVED}”` : 'O seu nome já saiu daqui'}</small></span></div>` : `<button class="line" data-who="${g.id}"><span>${esc(g.title())}<small>Diga quem é você para tirar o seu nome</small></span>${icon('go')}</button>`;
    const el = screen({ title: 'Apagar meus dados', mark: 'gear', tint: TINT.time, back: busy ? null : open, body: `${msg ? `<p class="prose" role="status">${msg}</p>` : ''}
      <p class="prose">Apaga deste aparelho o seu perfil, os jogadores, as partidas e os ajustes. Não dá para desfazer.</p>
      ${all.length ? `<h2>Nos seus grupos</h2><div class="group">${all.map(row).join('')}</div><p class="prose">As partidas continuam para os outros, sem o seu nome.${all.some(g => g.me() && !g.isOwner() && g.hasOwner()) ? ' No banco de dados, ele sai de cada partida quando o dono do grupo abrir o app.' : ''}</p>` : ''}
      ${boss.length ? `<h2>Código do dono</h2><div class="group">${boss.map(g => linkRow(`data-key="${g.id}"`, `<b class="whole">${g.pretty(g.sync.key)}</b>`, esc(g.title()), '', 'copy')).join('')}</div><p class="copied" role="status"></p><p class="prose">Sem ele, ninguém mais corrige nem apaga partidas do grupo. Envie a quem vai cuidar dele.</p>` : ''}
      <h2>Antes de apagar</h2><div class="group">${linkRow('data-act="export"', 'Guardar uma cópia', '', '', 'share')}</div>`,
      foot: `<button class="wide" data-act="erase" ${busy ? 'disabled' : `data-sure="Apagar os seus dados?" data-yes="Apagar" data-why="${unsaid.length ? `Em ${esc(unsaidNames)}, você não disse quem é, e o seu nome pode continuar lá. ` : ''}Não dá para desfazer."`}>${busy ? 'Apagando…' : 'Apagar meus dados'}</button>` }, async b => {
      const d = b.dataset;
      if (d.who) { Grupos.use(d.who); return whoPage(() => { Grupos.use(was); apagar(); }); }
      if (d.key) { try { await navigator.clipboard.writeText(b.querySelector('span').textContent); $('.copied', el).textContent = 'Código do dono copiado'; } catch (e) { /* segue na tela */ } return; }
      if (d.act === 'export') return keepCopy();
      if (d.act !== 'erase') return;
      apagar({ busy: true });
      let account; try { account = await Grupos.forget(); } catch (e) { return apagar({ msg: e.status ? 'Não deu certo, e o aparelho não foi apagado. Tente de novo.' : 'Sem internet agora. O aparelho não foi apagado: conecte-se para tirar o seu nome dos grupos.' }); }
      visiting = true; opening = true; wipe(); // daqui em diante nada volta a ser gravado
      const again = () => { wipe(); location.reload(); };
      screen({ title: 'Dados apagados', mark: 'gear', tint: TINT.time, exit: again, body: `<p class="prose">O ${APP} está como novo neste aparelho${all.length > unsaid.length ? ', e o seu nome não aparece mais nos grupos em que você disse quem é' : ''}.</p>${unsaid.length ? `<p class="prose">O seu nome pode continuar em ${esc(unsaidNames)}.</p>` : ''}${account ? '' : '<p class="prose">O Google não deixou apagar a conta anônima deste aparelho. Ela é só um código aleatório, sem o seu nome.</p>'}`,
        foot: '<button class="wide" data-act="again">Começar de novo</button>' }, again);
    });
  }
  function wipe() {
    try {
      Object.keys(localStorage).filter(k => k.startsWith('bardo.')).forEach(k => localStorage.removeItem(k));
      localStorage.setItem('bardo.cfg', '{}'); // no app nativo, sem nenhuma chave a cópia em arquivo voltaria ao recarregar
    } catch (e) { /* armazenamento bloqueado: não havia nada guardado */ }
  }
  const MIT = `MIT License

Copyright (c) 2017-present Drifty Co.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;
  return { open, APP, POLITICA, SUPORTE, AVISO, DATA, CONTATO, SITE, texto };
})();
