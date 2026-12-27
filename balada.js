/* A balada: o bardo conta a partida em quadras, só com o que aconteceu de verdade.
   Verso curto, rima no segundo e no quarto. Os textos não supõem se alguém é ele ou ela.
   A escolha das quadras vem da hora em que a partida começou: a mesma partida dá sempre a mesma balada. */
const Balada = (() => {
  const ONES = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const TENS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const HUNDREDS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  function words(n) {
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' e ' + ONES[n % 10] : '');
    if (n === 100) return 'cem';
    return n < 1000 ? HUNDREDS[Math.floor(n / 100)] + (n % 100 ? ' e ' + words(n % 100) : '') : String(n);
  }

  // Cada quadra: [rima, versos]. Duas quadras da mesma balada nunca repetem a rima
  const V = {
    vinte: [
      ['eu', 'Vinte cravado no dado,\na mesa inteira gemeu:\n{s} abriu a partida\ncom a sorte que o dado deu.']],
    baixo: [
      ['ar', 'Com {r} apenas no dado,\nninguém espera ganhar.\nPois foi {s}, com tão pouco,\nquem pôde então começar.']],
    dado: [
      ['ou', 'Rolou o dado na mesa\ne em {r} ele parou.\nFoi assim, por pura sorte,\nque {s} começou.'],
      ['ade', 'Silêncio, que a lira é minha\ne a história é de verdade:\ncom {r} no dado, {s}\nabriu a hostilidade.'],
      ['em', 'Quem tira {r} no dado\nnão pede licença a ninguém:\n{s} jogou primeiro,\ne a mesa jogou também.']],
    comeco: [
      ['edo', 'Sentou-se a mesa completa,\ncada um com seu segredo.\n{s} tomou a frente\ne jogou sem nenhum medo.'],
      ['ar', 'Cartas na mão, vela acesa,\nninguém queria esperar.\n{s} abriu o jogo\ne pôs a roda a girar.']],
    mesa: [
      ['eu', 'Escutem, que a lira conta\no que esta mesa viveu:\n{c} foram à batalha\ne uma só corda venceu.'],
      ['ino', 'Eram {c} sobre a mesa,\ncada qual com seu destino,\n{l} de vida no peito\ne um plano bem pequenino.']],

    golpe: [
      ['ou', 'Foi {a} quem ergueu a espada\ne {d} quem não se guardou:\n{n} de dano num golpe,\ne a mesa inteira calou.'],
      ['ar', 'O comandante de {a}\nnão veio para conversar:\ntirou {n} de {d}\nantes de alguém respirar.'],
      ['ao', 'Lembrem do golpe de {a},\nque ainda ecoa no salão:\n{n} em cima de {d},\nsem aviso nem perdão.']],
    perda: [
      ['er', 'Houve um golpe, o mais pesado,\nque ninguém vai esquecer:\n{d} perdeu {n} de vida\nsem ter como se esconder.'],
      ['ou', 'De onde veio, já não sei,\nmas sei o que ele levou:\n{n} da vida de {d},\ne a corda quase quebrou.']],
    onda: [
      ['ar', 'Veio uma onda de {a}\nque ninguém viu se formar:\n{n} de cada vida em volta\nforam embora com o mar.'],
      ['al', 'Choveu fogo sobre a mesa,\nchuva grossa, chuva igual:\n{n} de cada vida em volta,\ne foi {a} o temporal.']],
    gotas: [
      ['ar', 'Foi guerra de conta-gotas,\nsem golpe de arrepiar:\num ponto aqui, outro ali,\naté a vida acabar.']],

    queda: [
      ['ou', '{f} caiu primeiro,\ne a corda se arrebentou.\nFicou na pauta o silêncio\ndo tema que ali parou.'],
      ['ar', 'Quebrou a corda de {f},\nfoi a primeira a quebrar.\nA lira perdeu um tom,\nmas não parou de tocar.'],
      ['ento', '{f} saiu mais cedo,\ne fez-se ali um momento:\numa corda balançando\nsozinha, solta no vento.']],
    dupla: [
      ['ou', '{f} e {g} caíram\nno mesmo golpe que entrou:\nduas cordas de uma vez,\ne a lira desafinou.'],
      ['ar', '{f} e {g} caíram\nnum mesmo golpe de azar.\nDuas cordas de uma vez\ndeixaram de ressoar.']],

    virada: [
      ['eiro', '{v} chegou a {m} de vida,\ne a mesa sentiu o cheiro.\nSó que a morte, dessa vez,\nconfundiu o paradeiro.'],
      ['im', 'Com {m} de vida, {v}\nbebeu da borda do fim.\nVoltou de lá devagar,\ne a história virou assim.']],
    duelo: [
      ['ante', 'Tantas vezes sobre {d}\n{a} jogou o comandante\nque a espada aprendeu sozinha\no caminho dali em diante.'],
      ['al', 'Entre {a} e {d}\nhouve um assunto pessoal:\n{n} de dano na conta,\nsem recibo no final.']],
    fonte: [
      ['e', '{p} bebeu de uma fonte\nque ninguém sabe onde é:\n{n} de vida num gole,\ne a morte deu marcha à ré.']],
    longa: [
      ['io', 'Passou hora, passou hora,\na vela virou pavio,\ne ninguém largava as cartas\nnem pra espantar o frio.']],

    farto: [
      ['ao', 'E {v} venceu sorrindo,\ncom {L} de vida na mão.\nA mesa pede revanche,\ne a lira pede o refrão.']],
    fio: [
      ['oria', '{v} chegou ao fim\ncom {L} de vida, e vitória.\nFoi por pouco, foi por um fio,\nmas é assim que se faz história.']],
    ligeiro: [
      ['ar', 'Foi depressa: o café\nnem chegou a esfriar,\ne {v} já recolhia\nas cartas para guardar.']],
    fim: [
      ['ou', 'E quando a poeira baixou\ne a última corda soou,\nera o tema de {v},\no tema de quem ganhou.'],
      ['iu', 'Guardem as cartas na caixa,\nque a noite já se cumpriu.\nA mesa agora é de {v},\ne foi a mesa quem viu.'],
      ['ar', 'Ficou {v} na mesa\ne mais ninguém pra tocar.\nQue a próxima seja logo:\nhá contas a acertar.']],
    empate: [
      ['er', 'Ninguém venceu, e está bem:\nhá noites de não saber.\nA lira guarda as cordas\npra próxima que houver.']]
  };

  /* Os fatos, tirados da partida que está na mesa */
  function facts() {
    const live = state.events.map((e, k) => k).filter(k => !state.events[k].undone && ON_CORD.includes(state.events[k].type));
    const w = state.result ? state.result.winner : -1, t0 = began(), f = { winner: w, count: state.count, start: state.start, starter: state.starter, roll: state.roll, moves: live.length, falls: [], ms: state.result ? state.result.ms : 0 };
    const pairs = {}; let low = state.start, lowAt = 0, best = null, heal = null; const keep = viewAt;
    live.forEach(k => {
      const e = state.events[k], n = loss(e);
      viewAt = k; const players = situation().players;
      if (w >= 0 && players[w].life < low) { low = players[w].life; lowAt = e.t; }
      if (n > 0 && (!best || n > loss(best))) best = e;
      if (e.type === 'life' && e.n > 0 && (!heal || e.n > heal.n)) heal = e;
      if (e.type === 'cmd' && e.n > 0) { const key = e.from + '>' + e.p, x = pairs[key] = pairs[key] || { a: e.from, d: e.p, n: 0, times: 0, t: 0 }; x.n += e.n; x.times++; x.t = e.t; }
      if (e.type === 'out') { f.falls = f.falls.filter(x => x.p !== e.p); if (e.v) f.falls.push({ p: e.p, t: e.t }); }
    });
    viewAt = keep;
    f.life = w >= 0 ? totals()[w].life : 0;
    Object.assign(f, { low, lowAt, best, heal, duel: Object.values(pairs).sort((a, b) => b.times - a.times || b.n - a.n)[0], t0 });
    return f;
  }

  /* A balada pronta é um código curto, como "golpe.0.a1.d2.n21": quadra, versão, lugares e números.
     Assim cabe na partida salva e acompanha quem trocar de nome. Por isso, quadras novas entram sempre no fim de cada lista */
  const WHO = 'sadfgpv'; // letras que são jogadores; as outras são números
  function write(f = facts()) {
    const used = new Set(), out = []; let seed = Math.floor(f.t0 / 1000) % 9973;
    const dice = n => { seed = (seed * 73 + 41) % 9973; return seed % n; };
    const say = (kind, fill) => {
      const fresh = V[kind].map((_, k) => k).filter(k => !used.has(V[kind][k][0]) && !(f.winner < 0 && /venceu/.test(V[kind][k][1]) && kind === 'mesa')), list = fresh.length ? fresh : V[kind].map((_, k) => k), k = list[dice(list.length)]; used.add(V[kind][k][0]);
      out.push([kind, k, ...Object.entries(fill).map(([x, v]) => x + v)].join('.'));
    };
    // Abertura
    const s = f.starter;
    if (s !== null && s !== undefined && f.roll) say(f.roll === 20 ? 'vinte' : f.roll <= 8 ? 'baixo' : 'dado', { s, r: f.roll });
    else if (s !== null && s !== undefined) say('comeco', { s });
    else say('mesa', { c: f.count, l: f.start });
    // O miolo: os dois ou três fatos mais fortes, na ordem em que aconteceram
    const mid = [], b = f.best, [f1, f2] = f.falls;
    if (b && loss(b) >= 5) {
      const n = loss(b), t = b.t;
      if (b.type === 'cmd') mid.push([90, 'golpe', { a: b.from, d: b.p, n }, t]);
      else if (b.type === 'group') mid.push([90, 'onda', { a: b.p, n }, t]);
      else mid.push([80, 'perda', { d: b.p, n }, t]);
    } else if (b && f.falls.length) mid.push([50, 'gotas', {}, b.t]);
    if (f.winner >= 0 && f.low >= 1 && f.low <= Math.max(5, f.start / 4) && f.life - f.low >= 3) mid.push([95, 'virada', { v: f.winner, m: f.low }, f.lowAt]);
    if (f1 && f.falls.length > 1) {
      if (f2.t - f1.t < 9e4 && f.count > 2) mid.push([88, 'dupla', { f: f1.p, g: f2.p }, f1.t + 1]);
      else mid.push([70, 'queda', { f: f1.p }, f1.t + 1]);
    }
    if (f.duel && f.duel.times >= 3) mid.push([75, 'duelo', { a: f.duel.a, d: f.duel.d, n: f.duel.n }, f.duel.t]);
    if (f.heal && f.heal.n >= 10) mid.push([65, 'fonte', { p: f.heal.p, n: f.heal.n }, f.heal.t]);
    if (f.ms > 9e6) mid.push([60, 'longa', {}, f.t0 + f.ms * .6]);
    const room = f.moves > 24 ? 3 : f.moves > 6 ? 2 : 1;
    mid.sort((x, y) => y[0] - x[0]).slice(0, room).sort((x, y) => x[3] - y[3]).forEach(([, kind, fill]) => say(kind, fill));
    // Desfecho
    const v = f.winner;
    if (v < 0) say('empate', {});
    else say(f.life >= f.start ? 'farto' : f.life >= 1 && f.life <= 5 ? 'fio' : f.ms && f.ms < 24e5 ? 'ligeiro' : 'fim', { v, L: Math.max(0, f.life) });
    return out.join('|');
  }

  // Quadras prontas: listas de versos, e cada verso em pedaços (texto, ou { i } no lugar de um nome)
  function read(code) {
    return code.split('|').map(q => {
      const [kind, k, ...rest] = q.split('.'), v = Object.hasOwn(V, kind) && V[kind][+k]; if (!v) return null;
      const fill = {}; rest.forEach(x => { fill[x[0]] = +x.slice(1); });
      return v[1].split('\n').map(line => line.split(/(\{\w\})/).filter(Boolean).map(x => { const m = /^\{(\w)\}$/.exec(x); return !m ? x : WHO.includes(m[1]) ? { i: fill[m[1]] || 0 } : words(Math.max(0, fill[m[1]] || 0)); }));
    }).filter(Boolean);
  }
  // Na tela, cada nome na cor de quem é (nomes já escapados)
  const html = (code, names, colors) => `<div class="ballad">${read(code).map(s => `<p>${s.map(l => l.map(x => x.i === undefined ? x : `<b style="color:${colors[x.i]}">${names[x.i] || "?"}</b>`).join('')).join('<br>')}</p>`).join('')}</div>`;
  return { facts, write, read, html, words, V };
})();

/* Epítetos: um título por jogador, tirado do histórico do grupo. Muda quando a história muda */
const epithets = space => {
  const list = space.list(), all = {}, idOf = (g, i) => { const p = g.ids[i] && space.real(g.ids[i]); return p && !p.gone ? p.id : null; };
  let blow = null;
  list.forEach(g => {
    g.ids.forEach((_, i) => {
      const id = idOf(g, i); if (!id) return;
      const r = all[id] = all[id] || { id, games: 0, wins: 0, streak: 0, dry: 0, first: 0, last: 0, lives: 0, starts: 0, t: 0 }, won = g.winner === i, falls = g.falls || [];
      r.games++; r.t = g.t;
      if (won) { r.wins++; r.streak++; r.dry = 0; if (g.low >= 1 && g.low <= 5) r.lives++; } else { r.streak = 0; if (g.winner >= 0) r.dry++; }
      if (falls.length > 1 && falls[0] === i) r.first++;
      if (falls.length > 1 && falls[falls.length - 1] === i && !won) r.last++;
      if (g.starter === i) r.starts++;
    });
    if (g.blow && idOf(g, g.blow.by) && (!blow || g.blow.n > blow.n)) blow = { id: idOf(g, g.blow.by), n: g.blow.n };
  });
  const most = Math.max(0, ...Object.values(all).map(r => r.games)), busy = Object.values(all).filter(r => r.games === most), out = {};
  Object.values(all).forEach(r => {
    if (r.games < 3) return;
    const pick = [
      [r.streak >= 3, 'Mão de Ferro', `${r.streak} vitórias seguidas`],
      [r.lives >= 2, 'Sete Vidas', `venceu ${r.lives} vezes depois de chegar a 5 de vida ou menos`],
      [r.games >= 5 && r.wins / r.games >= .5, 'Coroa Pesada', `${r.wins} vitórias em ${r.games} partidas`],
      [r.first >= 3 && r.first / r.games >= .4, 'Corda Fina', `primeira corda a arrebentar em ${r.first} partidas`],
      [r.dry >= 5, 'Paciência de Pedra', `${r.dry} partidas à espera da próxima vitória`],
      [blow && blow.id === r.id && blow.n >= 10, 'Braço de Gigante', blow ? `maior golpe do grupo: ${blow.n}` : ''],
      [r.last >= 3, 'Sombra do Trono', `última corda a cair em ${r.last} partidas`],
      [r.games >= 4 && r.starts / r.games >= .5, 'Mimo do Dado', `começou ${r.starts} de ${r.games} partidas`],
      [r.games >= 5 && busy.length === 1 && busy[0] === r, 'Alma da Taverna', 'quem mais aparece para jogar']
    ].find(x => x[0]);
    if (pick) out[r.id] = { title: pick[1], why: pick[2] };
  });
  return out;
};
