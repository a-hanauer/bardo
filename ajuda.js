/* Como usar: cartões ilustrados. As figuras são desenhadas em SVG com as peças do próprio app (cores, símbolos, lira),
   e o ponto branco é o dedo: pulsa onde se toca e percorre o caminho quando se arrasta. */
const Ajuda = (() => {
  const O = PALETTE[0], B = PALETTE[1], G = PALETTE[2], R = PALETTE[3], PAPER = '#EDEFD6', INK = '#14121A', CARD = '#35303F', MUTED = '#A9A3B7';
  const box = (x, y, w, h, c, r = 20) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const num = (x, y, t, s, c = INK) => `<text class="n" x="${x}" y="${y + s * .35}" font-size="${s}" fill="${c}">${t}</text>`;
  const txt = (x, y, t, s = 12, c = INK, a = 'middle') => `<text x="${x}" y="${y + s * .36}" font-size="${s}" fill="${c}" text-anchor="${a}">${t}</text>`;
  const sym = (k, x, y, s, c = INK) => `<svg x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="${GLYPHS[k]}" fill="${c}" fill-rule="evenodd"/></svg>`;
  const line = (k, x, y, s, c) => `<svg x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>`;
  const lyre = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="#1F1B29"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><svg x="${x - r * .68}" y="${y - r * .68}" width="${r * 1.36}" height="${r * 1.36}" viewBox="0 0 100 100" color="${INK}">${$('#menuBtn svg').innerHTML}</svg>`;
  const pill = (x, y, t, w, bg = '#fff', c = INK) => box(x - w / 2, y - 12, w, 24, bg, 12) + txt(x, y, t, 12, c);
  const badge = (k, x, y, bg, r = 13) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/>${sym(k, x, y, r * 1.25)}`;
  const three = (x, y) => [-9, 0, 9].map(d => `<circle cx="${x + d}" cy="${y}" r="2.600" fill="${INK}"/>`).join('');
  const tap = (x, y) => `<g class="tap" style="transform-origin:${x}px ${y}px"><circle class="wave" cx="${x}" cy="${y}" r="14" style="transform-origin:${x}px ${y}px"/><circle class="tip" cx="${x}" cy="${y}" r="13"/></g>`;
  const drag = (x, y, dx, dy) => `<circle class="tip go" cx="${x}" cy="${y}" r="13" style="--dx:${dx}px;--dy:${dy}px"/>`;
  const dots = d => `<path d="${d}" class="trail edge"/><path d="${d}" class="trail"/>`;
  const art = s => `<svg class="art" viewBox="16 8 288 134" aria-hidden="true">${s}</svg>`;
  const seat = (x, y, w, h, c, who, life, s = 44, down = 5) => box(x, y, w, h, c) + txt(x + w / 2, y + 18, who, 13) + num(x + w / 2, y + h / 2 + down, life, s);
  const mark = (k, x, y, off) => `<g${off ? ' opacity=".3"' : ''}>${box(x - 17, y - 12, 34, 24, INK, 12)}${sym(k, x, y, 15, '#fff')}</g>`;
  const four = lives => seat(16, 8, 140, 63, O, '', lives[0], 38) + seat(164, 8, 140, 63, B, '', lives[1], 38) + seat(16, 79, 140, 63, G, '', lives[2], 38) + seat(164, 79, 140, 63, R, '', lives[3], 38);
  const zone = (x, w) => `<rect x="${x}" y="8" width="${w}" height="134" fill="${INK}" opacity=".16"/>`;
  const panel = (c, who, life, inside = '') => box(16, 8, 288, 134, c, 26) + inside + txt(160, 30, who, 13) + num(160, 77, life, 66) + num(44, 77, '−', 32) + num(276, 77, '+', 32) + three(160, 126);

  const ART = {
    vida: () => art(`<clipPath id="ajA"><rect x="16" y="8" width="288" height="134" rx="26"/></clipPath>` + panel(O, 'Ana', 39, `<g clip-path="url(#ajA)">${zone(16, 84)}${zone(220, 84)}</g>`) + tap(44, 104)),
    extras: () => art(panel(O, 'Ana', 39, zone(100, 120)) + tap(206, 114)),
    ataque: () => art(seat(16, 8, 134, 134, B, 'Caio', 40, 54, -4) + seat(170, 8, 134, 134, R, 'Bia', 33, 54, -4) + dots('M62 118Q150 142 238 118') + badge('sword', 240, 117, PAPER, 15) + drag(62, 118, 178, -1)),
    global: () => art(four([40, 37, 37, 37]) + dots('M36 52Q92 78 136 74') + lyre(160, 75, 22) + drag(36, 52, 124, 23)),
    desfazer: () => art(box(16, 8, 140, 63, PAPER, 18) + box(164, 8, 140, 63, CARD, 18) + box(16, 79, 140, 63, CARD, 18) + box(164, 79, 140, 63, CARD, 18) + line('undo', 40, 39, 24, INK) + txt(84, 39, tr`Desfazer`, 13)
      + line('dice', 238, 39, 28, O).replace('stroke-width="2.6"', 'stroke-width="2"').replace('<text', `<text fill="${O}" stroke="none"`) + line('gear', 82, 111, 26, G) + line('flag', 238, 111, 26, R) + `<circle cx="160" cy="75" r="22" fill="#1F1B29"/><circle cx="160" cy="75" r="17" fill="#fff"/>` + line('x', 160, 75, 16, INK) + tap(128, 31)),
    pauta: () => art(box(16, 14, 288, 120, '#0E0C13', 24) + [[O, 44], [B, 64], [G, 84], [R, 104]].map(([c, y]) => `<path d="M26 ${y}H${y === 84 ? 226 : 294}" stroke="${c}" stroke-width="2.500" stroke-linecap="round"/>`).join('')
      + [[O, 52, 44], [B, 74, 64, 1], [R, 96, 104], [O, 196, 44, 1], [B, 262, 64]].map(([c, x, y, up]) => up ? `<g transform="translate(${x} ${y})">${plusMark(7, 4.2, 1.8, c, '#0E0C13')}</g>` : `<circle cx="${x}" cy="${y}" r="4.500" fill="${c}"/>`).join('') + `<rect x="116" y="40" width="7" height="68" rx="3.500" fill="#fff"/>` + badge('sword', 150, 64, B) + badge('heart', 182, 104, R) + badge('skull', 226, 84, '#fff')
      + drag(70, 130, 180, 0)),
    primeiro: () => art([[16, O, 'Ana', 17], [164, B, 'Caio', 8]].map(([x, c, who, v]) => box(x, 8, 140, 134, '#0E0C13') + txt(x + 70, 26, who, 13, c) + `<path d="M${x + 70} 42l34 19.500v39L${x + 70} 120l-34-19.500v-39z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>` + num(x + 70, 81, v, 40)).join('') + tap(286, 112)),
    segundo: () => art(txt(160, 20, tr`+ 2º comandante`, 13, MUTED) + box(16, 40, 288, 70, O, 22) + num(48, 75, '−', 26) + num(272, 75, '+', 26) + num(160, 75, 5, 52) + box(16, 118, 288, 26, PAPER, 13) + txt(160, 131, tr`Bia: vida 33 → 28`, 12) + tap(236, 24)),
    marcas: () => art(seat(16, 8, 140, 134, G, '', 40, 54, 14) + seat(164, 8, 140, 134, R, '', 40, 54, 14) + txt(62, 34, 'Davi', 13) + mark('monarch', 102, 34) + txt(212, 34, 'Bia', 13) + mark('monarch', 250, 34, true) + tap(122, 50)),
    turnos: () => art(four([40, 37, 40, 33]) + `<path transform="translate(160 75) rotate(28) scale(.92)" d="${$('.drop .body').getAttribute('d')}" fill="#fff" stroke="#1F1B29" stroke-width="10" stroke-linejoin="round" paint-order="stroke"/>` + lyre(160, 75, 24).replace(/<circle.*?\/>/, '') + tap(146, 96)),
    fora: () => art(box(40, 10, 240, 130, '#0E0C13', 24) + `<rect x="40" y="10" width="240" height="130" rx="24" fill="none" stroke="${R}" stroke-width="2.500"/>` + `<text class="n" x="160" y="58" font-size="21" fill="${PAPER}">${tr`Bia está fora?`}</text>` + box(56, 84, 100, 40, CARD, 20) + txt(106, 104, tr`Continua`, 13, '#fff') + box(164, 84, 100, 40, PAPER, 20) + txt(210, 104, tr`Eliminar`, 13) + tap(256, 122)),
    lado: () => art(box(112, 8, 96, 134, CARD, 18) + box(119, 15, 82, 120, '#0E0C13', 12) + `<g transform="rotate(-90 160 75)"><text class="n" x="160" y="53" font-size="17" fill="${PAPER}">${tr`Ajustes`}</text>${[64, 81, 98].map((y, i) => box(110, y, 100, 12, [O, B, G][i], 6)).join('')}</g>` + [[62, CARD], [258, B]].map(([x, c]) => `<circle cx="${x}" cy="58" r="15" fill="${c}"/><path d="M${x - 26} 108a26 28 0 0152 0z" fill="${c}"/>`).join('')),
    lista: () => art([['Ana', O, 1], ['Caio', B, 1], ['Bia', R, 0]].map(([t, c, on], i) => { const x = 16 + i * 98; return box(x, 24, 90, 42, on ? c : CARD, 21) + `<circle cx="${x + 22}" cy="45" r="6" fill="${on ? INK : c}"/>` + txt(x + 52, 45, t, 14, on ? INK : '#fff'); }).join('')
      + `<rect x="17" y="83" width="160" height="42" rx="21" fill="none" stroke="#6F6884" stroke-width="2" stroke-dasharray="6 5"/>` + txt(97, 104, tr`+ Adicionar`, 14, MUTED) + tap(292, 64)),
    decks: () => art(box(16, 8, 288, 134, CARD, 22) + [['Krenko, Mob Boss', [R]], ['Atraxa, Praetors’ Voice', [PAPER, B, G]]].map(([t, cs], i) => box(28, 22 + i * 58, 264, 48, '#0E0C13', 16) + txt(44, 46 + i * 58, t, 14, '#fff', 'start') + cs.map((c, j) => `<circle cx="${270 - j * 15}" cy="${46 + i * 58}" r="5" fill="${c}"/>`).join('')).join('') + tap(150, 60)),
    grupo: () => art([[34, O], [214, B]].map(([x, c]) => box(x, 8, 72, 134, CARD, 16) + box(x + 6, 14, 60, 122, '#0E0C13', 11) + [0, 1, 2].map(i => box(x + 14, 30 + i * 26, [44, 32, 22][i], 14, [O, B, R][i], 7)).join('') + badge('monarch', x + 36, 116, PAPER, 10)).join('') + dots('M118 48H202') + dots('M118 102H202') + pill(160, 75, 'ABCD EFGH', 88, PAPER)),
    escolha: () => art([[tr`Quinta do Magic`, 1], [tr`Trabalho`, 0], [tr`Sem grupo`, 0]].map(([t, on], i) => box(16, 8 + i * 46, 288, 40, on ? PAPER : CARD, 16) + txt(34, 28 + i * 46, t, 14, on ? INK : '#fff', 'start') + (on ? line('check', 280, 28, 20, INK) : '')).join('') + tap(262, 76)),
    fim: () => art(box(16, 14, 138, 122, CARD, 22) + badge('monarch', 85, 48, O, 18) + `<text class="n" x="85" y="92" font-size="17" fill="${PAPER}">${tr`Ana venceu`}</text>` + txt(85, 112, '48 min', 12, MUTED) + box(166, 14, 138, 122, CARD, 22)
      + [[O, 'M180 50L208 46 236 62 264 58 290 60'], [B, 'M180 50L204 66 230 78 256 108 268 118'], [G, 'M180 50L214 58 240 92 250 118'], [R, 'M180 50L200 74 222 86 282 118']].map(([c, d]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join(''))
  };

  const key = (k, c, t) => `<span><i style="background:${c}">${glyph(k)}</i>${t}</span>`;
  const PAGES = [
    [tr`Essencial`, [
      ['vida', tr`Mudar a vida`, tr`Toque nas laterais do seu painel, em + ou −. Segure para mudar mais rápido.`],
      ['ataque', tr`Dano de comandante`, tr`Arraste de quem atacou até quem levou. O dano fica registrado e a vida desce junto.`],
      ['global', tr`Dano na mesa inteira`, tr`Arraste do seu painel até a lira. Também serve para dreno.`],
      ['extras', tr`Taxa e marcadores`, tr`Toque no centro do painel: no número, no nome ou nos três pontos. Em + Extra há veneno, energia, monarca, Anel e outros.`],
      ['desfazer', tr`Errou?`, tr`Abra o menu na lira e toque em Desfazer. Com os turnos ligados, segure a lira para abrir. Para algo mais antigo, use a Pauta.`],
      ['pauta', tr`Pauta`, tr`Uma corda por jogador, uma nota por mudança de vida: o ponto é perda, o + é ganho. Deslize o dedo para rever, corrigir, remover ou voltar até uma jogada.`,
        () => `<div class="keys">${key('sword', B, tr`Dano de comandante`)}${key('burst', O, tr`Perda grande`)}${key('heart', R, tr`Ganho grande`)}${key('skull', '#fff', tr`Eliminação`)}<span><i class="bar"></i>${tr`Dano na mesa inteira`}</span></div>`]
    ]],
    [tr`Na partida`, [
      ['primeiro', tr`Quem começa`, tr`Com a mesa criada, cada um toca no seu painel quando estiver pronto e rola um d20. O maior começa. Na lira dá para rolar por todos ou pular.`],
      ['segundo', tr`Dois comandantes`, tr`Quem escolhe os dois ao sentar já começa com ambos. Se não, ao atacar com o segundo, toque em + 2º comandante.`],
      ['fora', tr`Eliminação`, tr`O app pergunta quando a vida zera, com 21 de dano do mesmo comandante ou com 10 de veneno. Quem sai encolhe e os outros ganham espaço.`],
      ['marcas', tr`Coroa e iniciativa`, tr`Para passar a outro jogador, toque no símbolo ao lado do nome.`],
      ['turnos', tr`Turnos e tempo`, tr`Ligue no botão Turnos da tela inicial; o tipo de cronômetro fica em Ajustes. A lira aponta quem está na vez. Toque nela para passar e segure para abrir o menu. Passou sem querer? Toque em VOLTAR no seu painel. Cada turno vira um compasso na Pauta, com traço mais forte quando a rodada vira.`],
      ['lado', tr`Senta de lado?`, tr`Em Ajustes, escolha para qual lugar o menu fica virado.`],
      ['fim', tr`Fim da partida`, tr`Quando sobra um, o resultado aparece sozinho e já fica salvo. Para acabar antes, toque na lira, em Encerrar e em quem venceu. Revanche recomeça com a mesma mesa. Para parar e seguir outro dia, use Continuar depois. No Histórico, o botão ao lado da noite gera uma imagem com todas as partidas dela. Estatísticas mostra o placar e o retrospecto de cada um; Histórico, as partidas de cada noite. Quem salvou pode corrigir por 10 minutos; depois, só o dono do grupo.`],
      ['pauta', tr`A partida vira canção`, tr`No resultado, leia a balada com o que aconteceu, ouça a partida inteira ou grave um vídeo para mandar ao grupo. Depois, está tudo na partida, em Histórico. Perto da morte, a música escurece. Quem vence ouve o seu tema por inteiro.`]
    ]],
    [tr`Grupo`, [
      ['lista', tr`Jogadores`, tr`Na tela inicial, toque num lugar da mesa para escolher quem senta ali e a cor. Quem é novo entra pela pílula Adicionar. Se a pessoa já estiver em outro lugar, os dois trocam. O botão do centro muda o formato da mesa.`],
      ['decks', tr`Comandantes e decks`, tr`Depois de escolher a pessoa, diga com qual comandante ela joga. Os que já jogaram aparecem prontos, e um ícone ao lado do nome marca quem já escolheu. Na dúvida, toque em Sortear. Para adicionar, remover ou ver como cada deck vai, abra Comandantes no perfil ou na página do jogador.`],
      ['pauta', tr`Seu tema`, tr`No seu perfil, em Ajustes, componha a melodia que soa quando a sua vida muda: quatro batidas, com contratempo e até duas notas juntas. Antes da primeira jogada, deslize o dedo nas cordas do centro para tocar o tema de cada um.`],
      ['grupo', tr`Mesmo grupo, vários celulares`, tr`Na aba Grupo, crie um e envie o código. A partida acontece num celular só, e jogadores e resultados aparecem em todos. Dá para estar em vários grupos.`],
      ['escolha', tr`De qual grupo é a partida?`, tr`O nome no alto da tela inicial é o grupo da partida: toque para trocar. Em Sem grupo, os jogadores são avulsos e o resultado fica só neste celular.`]
    ]]
  ];
  let at = 0;
  function open(tab = 0) {
    at = tab;
    const el = screen({ title: tr`Como usar`, back: () => settings(), body: `<div class="seg lessonTabs" style="--n:3" role="tablist">${PAGES.map((p, i) => `<button role="tab" data-tab="${i}" aria-pressed="${i === at}" aria-selected="${i === at}">${p[0]}</button>`).join('')}</div>
      ${PAGES[at][1].map(([k, title, text, more]) => `<article class="lesson">${ART[k]()}<div><h3>${title}</h3><p>${text}</p>${more ? more() : ''}</div></article>`).join('')}` }, b => { if (b.dataset.tab) { open(+b.dataset.tab); } });
    $('.list', el).scrollTop = 0;
  }
  return { open };
})();
