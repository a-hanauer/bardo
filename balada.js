/* A balada: o bardo conta a partida em quadras, só com o que aconteceu de verdade.
   Verso curto, rima no segundo e no quarto. Os textos não supõem se alguém é ele ou ela.
   A escolha das quadras vem da hora em que a partida começou: a mesma partida dá sempre a mesma balada. */
const Balada = (() => {
  const ONES = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const TENS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const HUNDREDS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  const EN_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function english(n) {
    if (n < 20) return EN_ONES[n];
    if (n < 100) return EN_TENS[Math.floor(n / 10)] + (n % 10 ? '-' + EN_ONES[n % 10] : '');
    return n < 1000 ? EN_ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + english(n % 100) : '') : String(n);
  }
  function words(n) {
    if (LANG === 'en') return english(n);
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' e ' + ONES[n % 10] : '');
    if (n === 100) return 'cem';
    return n < 1000 ? HUNDREDS[Math.floor(n / 100)] + (n % 100 ? ' e ' + words(n % 100) : '') : String(n);
  }

  // Cada quadra: [rima, versos]. Duas quadras da mesma balada nunca repetem a rima
  const PT = {
    vinte: [
      ['eu', 'Vinte cravado no dado,\na mesa inteira gemeu:\n{s} abriu a partida\ncom a sorte que o dado deu.'],
      ['ao', 'Rolou o dado, e foi vinte:\nninguém pôde dizer não.\n{s} largou na frente\ncom o destino na mão.'],
      ['im', 'Vinte, gritaram na mesa,\ne ninguém achou ruim\nque {s} olhasse em volta\ne dissesse: é por mim.'],
      ['ar', 'Um vinte logo de cara\nfaz qualquer mesa calar.\n{s} sorriu para o dado\ne começou a jogar.'],
      ['or', 'Deu vinte, o número inteiro,\ne a mesa mudou de cor.\n{s} abriu a partida\nsem disfarçar o fervor.']],
    baixo: [
      ['ar', 'Com {r} apenas no dado,\nninguém espera ganhar.\nPois foi {s}, com tão pouco,\nquem pôde então começar.'],
      ['ou', 'O dado caiu em {r},\ne a mesa quase chorou:\ncom um número tão magro,\n{s} foi quem começou.'],
      ['ao', 'Foi {r} o maior dos dados,\nque pobre competição!\nMesmo assim coube a {s}\na primeira decisão.'],
      ['inho', 'A sorte dormia fundo\ne deu {r}, bem baixinho.\nBastou para que {s}\nabrisse logo o caminho.'],
      ['ia', 'Os dados estavam frios,\ne {r} já resolvia:\n{s} tomou a ponta\ne começou a porfia.']],
    dado: [
      ['ou', 'Rolou o dado na mesa\ne em {r} ele parou.\nFoi assim, por pura sorte,\nque {s} começou.'],
      ['ade', 'Silêncio, que a lira é minha\ne a história é de verdade:\ncom {r} no dado, {s}\nabriu a hostilidade.'],
      ['em', 'Quem tira {r} no dado\nnão pede licença a ninguém:\n{s} jogou primeiro,\ne a mesa jogou também.'],
      ['ida', 'Cada um lançou seu dado,\ne a sorte foi decidida:\ncom {r}, coube a {s}\nabrir a nossa partida.'],
      ['ao', 'Girou na mesa o destino,\nparou em {r}, e então\n{s} puxou a carta\ne pôs a terra no chão.'],
      ['im', 'Toda história tem começo,\ne esta começa assim:\n{s} tirou {r} no dado\ne deu a partida, enfim.'],
      ['ura', 'Foi {r} o número eleito,\ne começou a aventura:\n{s} puxou a fila,\ne a estrada ia ser dura.'],
      ['eiro', 'Dado não guarda segredo,\ndado é juiz verdadeiro:\ndeu {r}, apontou {s}\ne disse: joga primeiro.'],
      ['ente', 'O dado correu ligeiro\ne parou em {r}, contente.\nFoi desse jeito que {s}\npassou de todos à frente.']],
    comeco: [
      ['edo', 'Sentou-se a mesa completa,\ncada um com seu segredo.\n{s} tomou a frente\ne jogou sem nenhum medo.'],
      ['ar', 'Cartas na mão, vela acesa,\nninguém queria esperar.\n{s} abriu o jogo\ne pôs a roda a girar.'],
      ['ao', 'Embaralhou-se o destino,\ncortou-se o monte na mão.\n{s} jogou primeiro\ne pôs a terra no chão.'],
      ['ia', 'Mal as cartas se assentaram,\ne a mesa já se media.\n{s} saiu na frente\ncom cara de quem sabia.'],
      ['eu', 'Alguém tinha que ir primeiro,\ne ninguém se ofereceu.\nFoi {s} quem deu o passo,\ne o resto então sucedeu.'],
      ['ida', 'Com {s} se abre a história\nque aqui vai ser repetida:\nprimeira terra na mesa,\nprimeiro passo da lida.'],
      ['ento', 'Antes do primeiro golpe,\nhouve um último momento.\n{s} quebrou o silêncio\ne pôs tudo em movimento.']],
    mesa: [
      ['eu', 'Escutem, que a lira conta\no que esta mesa viveu:\n{c} foram à batalha\ne uma só corda venceu.'],
      ['ino', 'Eram {c} sobre a mesa,\ncada qual com seu destino,\n{l} de vida no peito\ne um plano bem pequenino.'],
      ['ar', 'Sentaram-se {c} à mesa\ncom vontade de brigar.\nSe eu disser como acabou,\nperde a graça de cantar.'],
      ['ao', 'Com {l} de vida cada,\n{c} entraram no salão.\nGuardem bem essa conta,\nque ela muda de feição.'],
      ['ade', 'Quem começou, não me lembro,\ne nem faz falta, em verdade.\nLembro que {c} jogaram\ncom muita sinceridade.'],
      ['edo', 'Eram {c}, e era tarde,\nou talvez fosse bem cedo.\nQuando as cartas se embaralham,\no relógio é um brinquedo.'],
      ['ia', 'Afinem bem os ouvidos,\nque começa a cantoria:\n{c} em volta da mesa,\ne a mesa toda tremia.']],

    golpe: [
      ['ou', 'Foi {a} quem ergueu a espada\ne {d} quem não se guardou:\n{n} de dano num golpe,\ne a mesa inteira calou.'],
      ['ar', 'O comandante de {a}\nnão veio para conversar:\ntirou {n} de {d}\nantes de alguém respirar.'],
      ['ao', 'Lembrem do golpe de {a},\nque ainda ecoa no salão:\n{n} em cima de {d},\nsem aviso nem perdão.'],
      ['or', '{d} contava com a sorte,\n{a} contava com o rancor:\nforam {n} de uma vez,\nsem aviso de tambor.'],
      ['ado', 'Quando {a} atacou {d},\no ferro vinha afiado:\n{n} de dano direto,\nsem conversa e sem recado.'],
      ['ida', 'Disse {a}: eu ataco {d}.\nE a frase saiu comprida,\nporque vinha com {n}\nde dano em cima da vida.'],
      ['ente', 'De todos os golpes dados,\num ficou na minha mente:\n{a} tirou {n} de {d}\nnum ataque, de repente.'],
      ['eu', '{a} mandou o comandante,\n{d} viu e não se mexeu:\n{n} de dano na conta,\ne a mesa toda entendeu.'],
      ['inho', 'Quem olhasse para {d}\nvia estreitar-se o caminho:\n{a} chegou com {n}\ne não chegou de mansinho.'],
      ['ia', 'O golpe maior da história\nninguém na mesa previa:\n{n}, de {a} em {d},\ncom toda a pontaria.']],
    perda: [
      ['er', 'Houve um golpe, o mais pesado,\nque ninguém vai esquecer:\n{d} perdeu {n} de vida\nsem ter como se esconder.'],
      ['ou', 'De onde veio, já não sei,\nmas sei o que ele levou:\n{n} da vida de {d},\ne a corda quase quebrou.'],
      ['ao', 'Sumiram {n} de vida\nsem deixar explicação.\n{d} olhou para a mesa,\ne a mesa olhou para o chão.'],
      ['ia', '{d} tinha a vida em ordem,\nou pelo menos dizia.\nVeio um tombo de {n}\ne levou a garantia.'],
      ['eu', 'Se {d} falar mais baixo,\nsaibam o que aconteceu:\nperdeu {n} de uma vez\ne ainda não esqueceu.'],
      ['ura', 'Tem tombo que é só tropeço,\ntem tombo de grande altura.\nO de {d} foi de {n},\ne deixou a conta dura.'],
      ['ado', 'No caderno de {d}\nhá um número riscado:\nsão {n} de vida a menos,\ntudo num golpe fechado.'],
      ['ento', 'A vida de {d} voou\nfeito folha com o vento:\n{n}, num sopro só,\nnum descuido, num momento.']],
    onda: [
      ['ar', 'Veio uma onda de {a}\nque ninguém viu se formar:\n{n} de cada vida em volta\nforam embora com o mar.'],
      ['al', 'Choveu fogo sobre a mesa,\nchuva grossa, chuva igual:\n{n} de cada vida em volta,\ne foi {a} o temporal.'],
      ['er', '{a} não escolheu alvo,\ndecidiu não escolher:\n{n} de dano para todos,\ne quem quisesse, correr.'],
      ['ao', '{a} bateu forte na mesa,\ne tremeu todo o salão:\n{n} de cada vida em volta,\nsem nenhuma distinção.'],
      ['ou', 'Quando {a} abriu os braços,\no teto desmoronou:\n{n} sobre cada vida,\ne a poeira demorou.'],
      ['ente', 'Golpe de {a} não tem rumo,\npega a mesa simplesmente:\n{n} de dano espalhado,\nigual para toda a gente.'],
      ['ia', 'A conta veio de {a},\ne a mesa inteira dividia:\n{n} por cabeça, à vista,\nsem troco nem cortesia.']],
    gotas: [
      ['ar', 'Foi guerra de conta-gotas,\nsem golpe de arrepiar:\num ponto aqui, outro ali,\naté a vida acabar.'],
      ['ou', 'Ninguém bateu com marreta,\nfoi no dente que se lutou:\num arranhão, mais um outro,\ne a vida se desfiou.'],
      ['ao', 'Não houve golpe de mestre,\nnem rajada, nem trovão.\nHouve paciência de chuva\ncavando pedra no chão.'],
      ['inho', 'A morte, nesta partida,\nveio a pé, devagarinho:\nde um em um, de dois em dois,\nfoi comendo no caminho.']],

    queda: [
      ['ou', '{f} caiu primeiro,\ne a corda se arrebentou.\nFicou na pauta o silêncio\ndo tema que ali parou.'],
      ['ar', 'Quebrou a corda de {f},\nfoi a primeira a quebrar.\nA lira perdeu um tom,\nmas não parou de tocar.'],
      ['ento', '{f} saiu mais cedo,\ne fez-se ali um momento:\numa corda balançando\nsozinha, solta no vento.'],
      ['eu', 'Primeiro quem foi? Foi {f}.\nA corda esticou, gemeu,\narrebentou num estalo,\ne o salão emudeceu.'],
      ['ado', '{f} abriu a fila\nde quem vê do outro lado:\ncarta virada pra baixo\ne conselho não cobrado.'],
      ['ao', 'Alguém tem que cair antes,\nmanda a velha tradição.\nDessa vez coube a {f}\nconhecer primeiro o chão.'],
      ['ade', '{f} partiu da mesa\nantes da outra metade.\nFicou o lugar vazio\ne um restinho de saudade.'],
      ['ida', 'Foi {f} a primeira corda\na despedir-se da vida.\nQuem cai cedo vira plateia,\ne a plateia é divertida.'],
      ['im', 'Para {f}, a cantiga\nteve mais cedo o seu fim.\nMas quem cai primeiro escolhe\no lanche do botequim.']],
    dupla: [
      ['ou', '{f} e {g} caíram\nno mesmo golpe que entrou:\nduas cordas de uma vez,\ne a lira desafinou.'],
      ['ar', '{f} e {g} caíram\nnum mesmo golpe de azar.\nDuas cordas de uma vez\ndeixaram de ressoar.'],
      ['im', '{f} e {g}, de mãos dadas,\nencontraram o seu fim:\numa corda, outra corda,\ne a lira cantou assim.'],
      ['ao', 'Foi {f}, e logo {g},\nmesmo tombo, mesmo chão.\nQuem piscou naquela hora\nperdeu a demolição.'],
      ['ento', 'Primeiro {f}, depois {g},\nquase no mesmo momento:\nduas cordas arrebentadas\ncantando juntas no vento.']],

    virada: [
      ['eiro', '{v} chegou a {m} de vida,\ne a mesa sentiu o cheiro.\nSó que a morte, dessa vez,\nconfundiu o paradeiro.'],
      ['im', 'Com {m} de vida, {v}\nbebeu da borda do fim.\nVoltou de lá devagar,\ne a história virou assim.'],
      ['ou', '{v} tinha {m} de vida\nquando a mesa se enganou:\nviraram-lhe as costas cedo,\ne a história desvirou.'],
      ['ar', 'Com {m} de vida apenas,\nninguém queria apostar.\n{v} guardou a resposta\npara a hora de falar.'],
      ['ao', 'Vi {v} na beira do poço\ncom {m} de vida na mão.\nO poço chamou pelo nome,\ne a resposta foi: hoje não.'],
      ['io', 'De {v} sobrou só {m},\na vida presa num fio.\nMas corda bem esticada\naguenta até desafio.'],
      ['ia', '{v} tinha {m} de vida,\ne a mesa já repartia\no que ia sobrar da herança.\nNão sobrou. Quem diria.']],
    duelo: [
      ['ante', 'Tantas vezes sobre {d}\n{a} jogou o comandante\nque a espada aprendeu sozinha\no caminho dali em diante.'],
      ['al', 'Entre {a} e {d}\nhouve um assunto pessoal:\n{n} de dano na conta,\nsem recibo no final.'],
      ['ou', '{a} podia ir a qualquer lado,\nmas foi {d} que mirou.\nGolpe por golpe, somados,\nem {n} a conta parou.'],
      ['or', 'O que {a} tinha com {d}\nnão era bem desamor,\nmas foram {n} de dano\nentregues com todo ardor.'],
      ['ez', 'Bateu uma, bateu duas,\nvoltou a bater outra vez:\n{a} não largava {d},\ne a conta em {n} se fez.'],
      ['eiro', 'Se procurarem {a},\nprocurem {d} primeiro:\nforam {n} de dano\nno mesmo alvo certeiro.']],
    fonte: [
      ['e', '{p} bebeu de uma fonte\nque ninguém sabe onde é:\n{n} de vida num gole,\ne a morte deu marcha à ré.'],
      ['ou', '{p} achou um remédio\nque a mesa toda invejou:\n{n} de vida de uma vez,\ne a cor do rosto voltou.'],
      ['er', 'Quando a mesa só perdia,\n{p} resolveu crescer:\n{n} de vida de uma vez,\nsem ninguém pra agradecer.'],
      ['ento', 'Entre um golpe e outro golpe,\n{p} tomou novo alento:\n{n} de vida na conta\ne mais vela para o vento.'],
      ['ao', '{p} fez um trato com o céu\nou com coisa do porão:\nganhou {n} de vida\nsem mostrar a condição.']],
    longa: [
      ['io', 'Passou hora, passou hora,\na vela virou pavio,\ne ninguém largava as cartas\nnem pra espantar o frio.'],
      ['ar', 'O relógio da parede\ndesistiu de acompanhar.\nA partida ia comprida,\ne ninguém quis levantar.'],
      ['ia', 'Esfriou o que era quente,\nesquentou a água fria,\ne a partida ainda andava\nsem saber aonde ia.'],
      ['ao', 'Tem partida que é conto,\ntem partida que é sermão.\nEssa teve vários tomos\ne uma longa introdução.']],

    farto: [
      ['ao', 'E {v} venceu sorrindo,\ncom {L} de vida na mão.\nA mesa pede revanche,\ne a lira pede o refrão.'],
      ['ou', '{v} terminou com {L}\nde vida, e ainda sobrou.\nTem vitória que é suada,\nessa nem despenteou.'],
      ['al', 'Com {L} de vida, {v}\nchegou bem até o final.\nDizem que sentiu um vento,\nmas nada de anormal.'],
      ['ade', '{v} ganhou, e de vida\nterminou com quantidade:\n{L}, contados em voz alta,\npor pura vaidade.']],
    fio: [
      ['oria', '{v} chegou ao fim\ncom {L} de vida, e vitória.\nFoi por pouco, foi por um fio,\nmas é assim que se faz história.'],
      ['ou', 'Com {L} de vida, {v}\nfoi quem por último ficou.\nUm sopro a mais, e a balada\ncantava quem não ganhou.'],
      ['or', 'Sobrou só {L} de vida\npara {v}, que pavor!\nHá vitória que se ganha\nsuando de toda cor.'],
      ['ao', '{v} venceu com {L} de vida\ne a mão sobre o coração.\nA corda ficou tão fina\nque mal fazia canção.']],
    ligeiro: [
      ['ar', 'Foi depressa: o café\nnem chegou a esfriar,\ne {v} já recolhia\nas cartas para guardar.'],
      ['ou', 'Piscou, perdeu: a partida\nmal abriu, já se fechou.\n{v} levou a vitória,\ne a mesa nem esquentou.'],
      ['ao', 'Foi curta como um espirro\ne certeira, a confusão:\n{v} ganhou tão depressa\nque já pedem revisão.']],
    fim: [
      ['ou', 'E quando a poeira baixou\ne a última corda soou,\nera o tema de {v},\no tema de quem ganhou.'],
      ['iu', 'Guardem as cartas na caixa,\nque a noite já se cumpriu.\nA mesa agora é de {v},\ne foi a mesa quem viu.'],
      ['ar', 'Ficou {v} na mesa\ne mais ninguém pra tocar.\nQue a próxima seja logo:\nhá contas a acertar.'],
      ['eu', 'Perguntem à lira o nome\nde quem a mesa venceu.\nA lira dirá: foi {v},\ne o resto já se esqueceu.'],
      ['ao', 'Levantem os copos todos,\nque acabou a confusão:\n{v} fica com a glória,\ne a louça, com a multidão.'],
      ['ade', 'Assim termina a cantiga,\ncontada com lealdade:\n{v} ganhou a partida,\ne o que eu contei é verdade.'],
      ['im', '{v} levou a partida,\ne a lira repete assim:\nquem quiser mudar a história\nembaralhe outra vez, enfim.'],
      ['ente', 'Hoje a coroa é de {v},\namanhã será diferente.\nMas até o último acorde,\n{v} é quem passa à frente.'],
      ['ia', 'A última corda é de {v},\ne canta com alegria.\nAs outras, já remendadas,\npedem revanche outro dia.'],
      ['ida', '{v} escreveu o nome\nno alto desta partida.\nQuem quiser escrever por cima\nque venha com mais vida.']],
    empate: [
      ['er', 'Ninguém venceu, e está bem:\nhá noites de não saber.\nA lira guarda as cordas\npra próxima que houver.'],
      ['ao', 'Nem vitória nem derrota:\na mesa fechou questão.\nGuardem cartas, guardem mágoas,\nque fica em pé a canção.'],
      ['im', 'Não há nome no meu verso,\nninguém ganhou, foi assim.\nHá histórias que são boas\nmesmo quando não têm fim.'],
      ['ou', 'A lira procurou dono,\nprocurou e não achou:\nhoje a vitória é da mesa,\nque junta se levantou.']],
    fatal: [
      ['al', '{a} bateu com {n},\ne a batida foi fatal:\n{d} largou as cartas\ne pediu água com sal.'],
      ['ou', 'Veio {a} com {n},\ne {d} não aguentou.\nTem golpe que deixa marca,\nesse nem marca deixou.'],
      ['ada', 'Num só ataque, {n}:\nfoi a conta encerrada.\n{a} recolheu o ferro,\n{d} não recolheu nada.'],
      ['im', '{d} ainda fez as contas,\nmas {n} é conta ruim:\no comandante de {a}\nescreveu ali o fim.'],
      ['er', 'Contra {n} de dano\nnão há muito o que fazer:\n{a} olhou para {d},\ne já deu pra perceber.']],
    veneno: [
      ['eno', '{f} não caiu de espada,\nnem de raio, nem de aceno:\nfoi caindo gota a gota,\nque assim trabalha o veneno.'],
      ['ar', 'De vida ainda sobrava,\nmas não deu pra aproveitar:\no veneno achou {f}\ne não quis negociar.'],
      ['ia', 'Ninguém viu ferro nem fogo\nquando {f} já caía:\nera um frio pelas veias,\num veneno que subia.'],
      ['ou', '{f} tinha ainda força,\nmas o veneno chegou.\nDez gotas, e nem mais uma:\na corda se desatou.'],
      ['inho', 'Cuidado com quem derruba\nsem barulho, de mansinho:\n{f} caiu de veneno,\nbebido devagarinho.']],
    ferro: [
      ['ante', '{f} tinha vida de sobra,\nmas caiu no mesmo instante:\nvinte e um é o que se aguenta\nde um mesmo comandante.'],
      ['ar', 'O comandante de {a}\nsabia mesmo contar:\nfez vinte e um sobre {f}\ne então pôde descansar.'],
      ['ou', 'A vida de {f} era muita,\nmas a espada não ligou:\nvinte e um de um comandante,\ne a regra antiga cobrou.']],
    intocado: [
      ['eu', 'Choveu golpe sobre a mesa,\nmas em {v} mal choveu.\nHá quem se esconda na luz,\nhá quem se esconda no breu.'],
      ['ou', 'Passou a guerra na porta\nde {v}, e mal entrou.\nQuem quase não levou tombo\nfoi quem por fim festejou.'],
      ['ao', 'Enquanto a mesa sangrava\ne se rasgava no chão,\n{v} passava de lado,\nquase sem um arranhão.'],
      ['ade', 'Ninguém mexeu com {v}:\nfoi por medo ou por bondade?\nQuando a mesa percebeu,\njá era tarde, em verdade.']],
    ponta: [
      ['im', 'Quem abriu fechou a porta,\nhá partidas que são assim:\n{v} deu o primeiro passo\ne deu o último, enfim.'],
      ['ar', '{v} começou o jogo\ne o jogo foi terminar.\nA mesa, no meio disso,\ntentou muito atrapalhar.'],
      ['ou', 'O primeiro passo é curto,\nmas {v} não desperdiçou:\nsaiu na frente da fila,\ne na frente terminou.'],
      ['ida', '{v} abriu a cantiga\ne fechou, logo em seguida,\ncom o mesmo pé direito\nque pôs no chão na saída.']],
    azar: [
      ['eiro', 'De que serve ter a sorte\nde jogar logo primeiro?\nPerguntem isso a {f},\nque foi ao chão por inteiro.'],
      ['ida', '{f} foi quem deu a largada\ne também a despedida:\nabriu a porta da frente\ne logo achou a saída.'],
      ['ao', 'Começar não é vantagem,\n{f} que o diga, então:\nprimeira carta na mesa,\nprimeira queda no chão.']],
    lider: [
      ['ia', '{p} reinava lá no alto\ncom {n}, quem diria.\nMas do alto a queda é longa,\ne a mesa inteira sabia.'],
      ['ado', '{p} chegou a {n} de vida,\ntudo certo e encaminhado.\nMas quem tem vida de sobra\ndorme sempre vigiado.'],
      ['or', 'Com {n} de vida, {p}\ntinha brilho e tinha cor.\nQuem brilha no meio da mesa\nvira alvo de atirador.'],
      ['ao', '{p} tinha {n} de vida\ne a partida quase na mão.\nO quase, como se sabe,\nnão entra em nenhuma canção.'],
      ['eu', 'Quem visse {p} com {n}\nachava que já venceu.\nA mesa viu a mesma coisa,\ne foi aí que doeu.']],
    vinganca: [
      ['ar', '{d} feriu, {a} guardou,\nque o tempo sabe cobrar:\na resposta veio em ferro\ne veio para ficar.'],
      ['ou', 'Quem bate esquece depressa,\nquem apanhou não olvidou:\no que recebeu de {d},\n{a} com juros pagou.'],
      ['ao', '{a} guardou cada pancada\nque levou de {d}, e então\ndevolveu tudo em ferro,\nsem esquecer um tostão.'],
      ['eu', '{d} bateu e foi embora,\ne logo depois se esqueceu.\n{a} anotou num cantinho\ne na volta devolveu.'],
      ['ez', 'Quem planta golpe em {a}\ncolhe o seu, por sua vez:\n{d} semeou primeiro,\ne a colheita assim se fez.']],
    silencio: [
      ['ar', 'Houve um tempo sem batalha,\nninguém queria atacar:\ncada qual armou seu muro\ne ficou a se espiar.'],
      ['ento', 'Teve uma hora na mesa\nde silêncio e fingimento:\ntodo mundo se dizia\nsem cartas e sem intento.'],
      ['ao', 'Por um bom tempo na mesa\nsó se ouviu respiração:\nninguém queria ser o dedo\nque acende a confusão.'],
      ['ou', 'A guerra tirou um cochilo,\na mesa inteira esperou.\nQuando alguém mexeu na carta,\na guerra se espreguiçou.']],
    volta: [
      ['ou', '{p} saiu da história,\nmas a história não deixou:\nemendou a própria corda,\nsentou na mesa e voltou.'],
      ['ao', '{p} já estava lá fora,\ncarta guardada na mão,\nquando a morte leu direito\ne pediu revogação.'],
      ['im', 'Deram {p} por história\nque já tinha tido fim.\n{p} sentou-se de novo\ne disse: falem de mim.']],
    final: [
      ['ao', 'No fim sobraram dois nomes,\n{v} e {g}, no salão:\nduas cordas esticadas\nsobre o mesmo pedaço de chão.'],
      ['ia', '{g} foi quem chegou mais perto\ndo que {v} já trazia.\nCaiu por último, e em pé,\nque é queda de valentia.'],
      ['ou', 'Restaram {v} e {g},\ne o ar na mesa pesou.\nSó uma corda cantava\nquando a poeira baixou.'],
      ['im', '{g} chegou à última porta,\nmas a porta disse, enfim:\npara um lado fica {v},\npara o outro fica o fim.']],
    derradeiro: [
      ['al', 'Para o último capítulo,\n{v} guardou o principal:\n{n} em cima de {g},\ncortina e ponto final.'],
      ['ado', '{g} ainda resistia,\núltimo muro de pé, cansado.\nEntão {v} veio com {n},\ne o caso ficou encerrado.'],
      ['ou', '{v} esperou o instante,\ne o instante enfim chegou:\n{n} em cima de {g},\ne a lira silenciou.']]
  };

  const V = LANG === 'en' ? BALLAD : PT; // as duas têm as mesmas quadras nas mesmas posições: ver ballad.js

  /* Os fatos, tirados da partida que está na mesa */
  function facts() {
    const live = state.events.map((e, k) => k).filter(k => !state.events[k].undone && ON_CORD.includes(state.events[k].type));
    const w = state.result ? state.result.winner : -1, t0 = began(), f = { winner: w, count: state.count, start: state.start, starter: state.starter, roll: state.roll, moves: live.length, falls: [], ms: state.result ? state.result.ms : 0 };
    const pairs = {}; let low = state.start, lowAt = 0, best = null, heal = null, quiet = 0, quietAt = 0, back = null, prev = null; const keep = viewAt, half = Math.floor(live.length / 2);
    live.forEach((k, j) => {
      const e = state.events[k], n = loss(e);
      viewAt = k; const players = situation().players;
      if (prev && e.t - prev.t > quiet) { quiet = e.t - prev.t; quietAt = prev.t; }
      if (j === half && live.length > 7) { const rank = players.map((p, i) => ({ p: i, n: p.life })).sort((a, b) => b.n - a.n); if (rank[0].n - rank[1].n >= 8 && rank[0].p !== w && !players[rank[0].p].out) f.leader = { ...rank[0], t: e.t }; }
      if (w >= 0 && players[w].life < low) { low = players[w].life; lowAt = e.t; }
      if (n > 0 && (!best || n > loss(best))) best = e;
      if (e.type === 'life' && e.n > 0 && (!heal || e.n > heal.n)) heal = e;
      if (e.type === 'cmd' && e.n > 0) { const key = e.from + '>' + e.p, x = pairs[key] = pairs[key] || { a: e.from, d: e.p, n: 0, times: 0, t: 0 }; x.n += e.n; x.times++; x.t = e.t; x.first = x.first || e.t; }
      if (e.type === 'out') { 
        if (!e.v && f.falls.some(x => x.p === e.p)) back = { p: e.p, t: e.t };
        f.falls = f.falls.filter(x => x.p !== e.p);
        if (e.v) { // de que foi a queda: veneno, vinte e um de um comandante, ou o golpe que veio logo antes
          const z = players[e.p], from = z.cmd.findIndex(c => Math.max(...[].concat(c)) >= 21), blow = prev && prev.type === 'cmd' && prev.p === e.p && e.t - prev.t < 12e4 ? prev : null;
          f.falls.push({ p: e.p, t: e.t, poison: z.poison >= 10 && z.life > 0, from: from >= 0 && z.life > 0 ? from : null, blow });
        }
      }
      prev = e;
    });
    viewAt = keep;
    f.life = w >= 0 ? totals()[w].life : 0;
    const hits = Object.values(pairs);
    f.grudge = hits.filter(x => x.n >= 5).map(x => ({ x, y: pairs[x.d + '>' + x.a] })).find(({ x, y }) => y && y.n >= 5 && y.first < x.first && x.n >= y.n);
    Object.assign(f, { quiet, quietAt, back, low, lowAt, best, heal, duel: Object.values(pairs).sort((a, b) => b.times - a.times || b.n - a.n)[0], t0 });
    return f;
  }

  /* A balada pronta é um código curto, como "golpe.0.a1.d2.n21": quadra, versão, lugares e números.
     Assim cabe na partida salva e acompanha quem trocar de nome. Por isso, quadras novas entram sempre no fim de cada lista */
  const WHO = 'sadfgpv'; // letras que são jogadores; as outras são números
  // recent: códigos das últimas baladas do grupo, da mais antiga para a mais nova. O bardo evita repetir o que cantou há pouco
  function write(f = facts(), recent = []) {
    const used = new Set(), out = [], sung = {}; let seed = Math.floor(f.t0 / 1000) % 9973;
    recent.forEach((code, i) => (code || '').split('|').forEach(q => { sung[q.split('.').slice(0, 2).join('.')] = i + 1; }));
    const dice = n => { seed = (seed * 73 + 41) % 9973; return seed % n; };
    // kinds: do mais específico para o mais geral. Vale a primeira opção que não repete rima nem foi cantada há pouco
    const say = (kinds, fill) => {
      const all = [].concat(kinds).flatMap((kind, rank) => V[kind].map((v, k) => ({ kind, k, rank, rhyme: v[0], old: sung[kind + '.' + k] || 0 }))).filter(x => !(x.kind === 'mesa' && x.k === 0 && f.winner < 0));
      const free = all.filter(x => !used.has(x.rhyme)), pool = free.length ? free : all, fresh = pool.filter(x => !x.old);
      const rank = fresh.length ? Math.min(...fresh.map(x => x.rank)) : 0, old = Math.min(...pool.map(x => x.old)), list = fresh.length ? fresh.filter(x => x.rank === rank) : pool.filter(x => x.old === old), x = list[dice(list.length)];
      used.add(x.rhyme);
      const needs = new Set([...PT[x.kind][x.k][1].matchAll(/\{(\w)\}/g)].map(m => m[1]));
      out.push([x.kind, x.k, ...Object.entries(fill).filter(([z]) => needs.has(z)).map(([z, v]) => z + v)].join('.'));
    };
    // Abertura
    const s = f.starter, v = f.winner, known = s !== null && s !== undefined;
    if (known && f.roll) say(f.roll === 20 ? ['vinte', 'dado'] : f.roll <= 8 ? ['baixo', 'dado'] : ['dado', 'comeco'], { s, r: f.roll });
    else if (known) say('comeco', { s });
    else say('mesa', { c: f.count, l: f.start });
    // O miolo: os fatos mais fortes, na ordem em que aconteceram. Cada assunto (about) entra uma vez só
    const mid = [], add = (force, about, kinds, fill, t) => mid.push({ force, about, kinds, fill, t }), b = f.best, [f1, f2] = f.falls, last = f.falls[f.falls.length - 1], killed = b && b.type === 'cmd' && loss(b) >= 5 ? f.falls.find(x => x.blow === b) : null;
    if (b && loss(b) >= 5) {
      const n = loss(b), t = b.t;
      if (b.type === 'cmd') add(killed ? 93 : 90, 'golpe', killed ? ['fatal', 'golpe'] : 'golpe', { a: b.from, d: b.p, n }, t);
      else if (b.type === 'group') add(90, 'golpe', 'onda', { a: b.p, n }, t);
      else add(80, 'golpe', 'perda', { d: b.p, n }, t);
    } else if (b && f.falls.length) add(50, 'golpe', 'gotas', {}, b.t);
    if (v >= 0 && f.low >= 1 && f.low <= Math.max(5, f.start / 4) && f.life - f.low >= 3) add(95, 'vencedor', 'virada', { v, m: f.low }, f.lowAt);
    if (v >= 0 && f.count > 2 && f.falls.length > 1 && f.low >= f.start * .75) add(72, 'vencedor', 'intocado', { v }, f.t0 + f.ms * .7);
    if (f.back) add(96, 'volta', 'volta', { p: f.back.p }, f.back.t);
    const rest = f.falls.filter(x => x !== killed), odd = rest.find(x => x.poison) || rest.find(x => x.from !== null && x.from !== undefined); // cada queda é contada uma vez só
    if (odd) add(89, 'queda', odd.poison ? 'veneno' : 'ferro', { f: odd.p, a: odd.from }, odd.t);
    if (f1 && f.falls.length > 1) {
      if (f2.t - f1.t < 9e4 && f.count > 2 && !(killed && last === f2)) add(88, 'queda', 'dupla', { f: f1.p, g: f2.p }, f1.t + 1);
      else if (f1 === killed) { /* o golpe já conta esta queda */ }
      else if (known && f1.p === s) add(78, 'queda', ['azar', 'queda'], { f: f1.p }, f1.t + 1);
      else add(70, 'queda', 'queda', { f: f1.p }, f1.t + 1);
    }
    if (f.grudge) add(82, 'rixa', 'vinganca', { a: f.grudge.x.a, d: f.grudge.x.d }, f.grudge.x.t);
    if (f.duel && f.duel.times >= 3) add(75, 'rixa', 'duelo', { a: f.duel.a, d: f.duel.d, n: f.duel.n }, f.duel.t);
    if (f.leader) add(74, 'lider', 'lider', { p: f.leader.p, n: f.leader.n }, f.leader.t);
    if (f.heal && f.heal.n >= 10) add(68, 'fonte', 'fonte', { p: f.heal.p, n: f.heal.n }, f.heal.t);
    if (v >= 0 && last && f.count > 2 && f.falls.length > 1 && last.p !== v && f2.t - f1.t >= 9e4) {
      const end = last.blow && last.blow.from === v && last.blow !== b && last.blow.n >= 5;
      add(end ? 77 : 64, 'final', end ? ['derradeiro', 'final'] : 'final', { v, g: last.p, n: end ? last.blow.n : 0 }, last.t + 2);
    }
    if (known && v === s && f.moves > 6) add(62, 'ponta', 'ponta', { v }, 9e15);
    if (f.quiet > 72e4) add(61, 'tempo', 'silencio', {}, f.quietAt + 1);
    if (f.ms > 9e6) add(60, 'tempo', 'longa', {}, f.t0 + f.ms * .6);
    // Fato parecido com o da última balada perde um pouco da vez, para a história mudar de uma partida para outra
    const lately = new Set((recent[recent.length - 1] || '').split('|').map(q => q.split('.')[0]));
    mid.forEach(x => { const kinds = [].concat(x.kinds), tired = V[kinds[0]].every((_, k) => sung[kinds[0] + '.' + k]); x.force += dice(9) - (lately.has(kinds[0]) ? 10 : 0) - (tired ? 25 : 0); });
    const room = f.moves > 24 ? 3 : f.moves > 6 ? 2 : 1, told = new Set();
    mid.sort((x, y) => y.force - x.force).filter(x => !told.has(x.about) && told.add(x.about)).slice(0, room).sort((x, y) => x.t - y.t).forEach(x => say(x.kinds, x.fill));
    // Desfecho
    if (v < 0) say('empate', {});
    else say(f.life >= f.start ? ['farto', 'fim'] : f.life >= 1 && f.life <= 5 ? ['fio', 'fim'] : f.ms && f.ms < 24e5 ? ['ligeiro', 'fim'] : 'fim', { v, L: Math.max(0, f.life) });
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
  return { facts, write, read, html, words, V, PT };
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
  // Cada título é de uma pessoa só: fica com quem mais merece, e quem perde a disputa concorre ao próximo
  const free = Object.values(all).filter(r => r.games >= 3), share = (n, r) => n / r.games;
  [[tr`Mão de Ferro`, r => r.streak >= 3 && r.streak, r => tr`${r.streak} vitórias seguidas`],
    [tr`Sete Vidas`, r => r.lives >= 2 && r.lives, r => tr`venceu ${r.lives} vezes depois de chegar a 5 de vida ou menos`],
    [tr`Coroa Pesada`, r => r.games >= 5 && share(r.wins, r) >= .5 && share(r.wins, r), r => tr`${r.wins} vitórias em ${r.games} partidas`],
    [tr`Corda Fina`, r => r.first >= 3 && share(r.first, r) >= .4 && share(r.first, r), r => tr`primeira corda a arrebentar em ${r.first} partidas`],
    [tr`Paciência de Pedra`, r => r.dry >= 5 && r.dry, r => tr`${r.dry} partidas à espera da próxima vitória`],
    [tr`Braço de Gigante`, r => blow && blow.id === r.id && blow.n >= 10 && blow.n, () => tr`maior golpe do grupo: ${blow.n}`],
    [tr`Sombra do Trono`, r => r.last >= 3 && r.last, r => tr`última corda a cair em ${r.last} partidas`],
    [tr`Mimo do Dado`, r => r.games >= 4 && share(r.starts, r) >= .5 && share(r.starts, r), r => tr`começou ${r.starts} de ${r.games} partidas`],
    [tr`Alma da Taverna`, r => r.games >= 5 && busy.length === 1 && busy[0] === r && r.games, () => tr`quem mais aparece para jogar`]
  ].forEach(([title, worth, why]) => {
    const best = free.filter(r => !out[r.id] && worth(r)).sort((a, b) => worth(b) - worth(a) || b.wins - a.wins || b.games - a.games || (a.id < b.id ? -1 : 1))[0];
    if (best) out[best.id] = { title, why: why(best) };
  });
  return out;
};
