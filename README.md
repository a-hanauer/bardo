# Bardo

Contador de vida para Magic: The Gathering, com foco em Commander. Web app instalável em iPhone, iPad e Android.

## Como usar

- **Vida:** toque nas laterais do seu painel, em + ou −. Segure para mudar de 5 em 5 ou de 10 em 10.
- **Abertura:** sem partida em andamento, o app abre numa tela para escolher mesa, jogadores, vida e trilha sonora ligada ou não.
- **Quem começa:** com a mesa criada, cada um rola um d20 no próprio painel e o maior começa. Dá para pular, e corrigir tocando no 1º ao lado do nome.
- **A partida vira canção:** cada jogador tem um tema de cinco notas, que pode compor no perfil. A corda de quem cai arrebenta, a música escurece perto da morte e quem vence ouve o próprio tema por inteiro.
- **Balada, epítetos e vídeo:** o resultado traz quadras com o que aconteceu de verdade, o histórico dá um título a cada jogador, e a partida pode ser gravada em vídeo no próprio aparelho.
- **Música com forma:** `musica.js` encaixa as jogadas em compassos, sobre acordes, com refrão (o tema de quem venceu), contraste e final.
- **Corrigir jogadas antigas:** deslize pela Pauta para corrigir, remover ou voltar até uma jogada.
- **Dano de comandante:** arraste do painel do atacante até o de quem levou.
- **Dois comandantes:** ao atacar, toque em "+ 2º comandante". Vale até o fim da partida. A taxa dele também entra por "+ Extra".
- **Dano na mesa inteira e dreno:** arraste do seu painel até a lira.
- **Dano e taxa:** toque no centro do painel: no número, no nome ou nos três pontos. Em "+ Extra", coloque um a um: veneno, energia, experiência, radiação, storm, mana, livre, Anel, velocidade, masmorra, monarca, iniciativa, bênção, dia e noite.
- **Passar a coroa ou a iniciativa:** toque no símbolo ao lado do nome.
- **Lira (botão central):** desfazer, dados, ajustes e encerrar. Durante a partida, o histórico fica em Ajustes.
- **Ajustes:** o que vale para a partida atual (formato, jogadores) e as preferências (turnos, som, Pauta, contadores, lado do menu).
- **Abas (só fora da partida):** Jogar, Estatísticas, Histórico e Grupo. O nome do grupo, no topo, troca o grupo em todas elas. Ajustes fica na engrenagem, com o perfil no topo.
- **Estandarte:** cada jogador tem duas cores e um símbolo de batalha, criatura ou magia (desenhos próprios). Na mesa vale a cor principal; se estiver em uso, a reserva; e por fim a primeira livre.
- **Estatísticas:** placar por período, recordes e retrospecto de cada jogador.
- **Histórico:** partidas agrupadas por noite, gráfico e classificação de cada uma. Só o dono do grupo edita e apaga; quem salvou corrige por 10 minutos.
- **Idioma:** o app segue o do aparelho: português, ou inglês nos demais. Em Ajustes, Idioma, dá para fixar um. Os textos em inglês estão em `ingles.js` e a balada em `ballad.js`; `node nativo/idioma.mjs` confere se falta algum.
- **Comandante:** toque no nome, na área do jogador. A busca aceita português e inglês (dados do Scryfall) e lembra os já usados sem internet.
- **Orquestra:** o som padrão. `trilha.js` lê a partida como história e escolhe uma de dez linguagens (Saga, Órbita, Fissão, Submundo, Seda, Marcha, Peste, Roda, Vigília, Caçada), o tom, a forma e o fim; `cena.js` cuida das reações ao vivo; `gravados.js` toca as gravações.
- **Partida em aberto:** em Encerrar, "Continuar depois" guarda a partida e volta à abertura. Se a mesa parar no meio, o app também guarda e pergunta se é para continuar, salvar ou descartar.

- **Jogadores recorrentes:** na tela inicial, toque num lugar da mesa e escolha quem senta ali. O retrospecto de cada um fica em Estatísticas.
- **Novo jogador:** no Grupo, cadastre amigos antes mesmo da primeira partida.
- **Meu perfil:** no topo de Ajustes. Nome, estandarte e tema são um só e valem em todos os grupos; as vitórias ficam em cada grupo. Ao entrar num grupo, o app pergunta se você já está na lista.
- **Jogadores repetidos:** o criador do grupo une os cadastros em Ajustes → Grupo.
- **Grupos:** cada turma pode ter o seu. Ao começar uma partida, escolha o grupo ou jogue sem grupo, com jogadores avulsos.
- **Conta (só no app nativo, opcional):** em Ajustes → Conta, login da Apple ou do Google. Leva perfil, comandantes, grupos com o código do dono e partidas sem grupo para os outros aparelhos da pessoa.
- **Código do grupo:** em Ajustes → Grupos, crie um grupo e use o código nos outros aparelhos. Jogadores, partidas e estatísticas ficam iguais em todos; a partida em andamento fica só no aparelho em que está sendo jogada.

Sem grupo e sem conta, tudo fica salvo só no aparelho. Com grupo, os dados vão para o Firestore (projeto `bardo-e937b`) e quem tem o código pode ver e alterar.

## Instalar

- **iPhone e iPad:** abra o endereço no Safari, toque em Compartilhar e em "Adicionar à Tela de Início".
- **Android:** abra no Chrome, toque no menu e em "Instalar app" (ou "Adicionar à tela inicial").

A mesa se ajusta a celulares pequenos, dobráveis e tablets. Se a tela girar, cada painel continua diante da mesma pessoa.

## Publicar

Settings → Pages → Deploy from a branch → `main` / `(root)`.

A fonte Bricolage Grotesque é distribuída sob a licença em `fonts/LICENSE.txt`.

## Som gravado

A orquestra usa gravações da [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) e da [VCSL](https://github.com/sgossner/VCSL), da Versilian Studios, em domínio público (CC0). Os arquivos em `sons/` são trechos cortados e nivelados para o app.
