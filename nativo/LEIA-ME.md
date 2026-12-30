# Bardo para iPhone e iPad

O app nativo usa o mesmo código da versão web. Só esta pasta e o `nativo.js` da raiz são próprios dele.

## Abrir no Xcode

    cd nativo
    npm install
    npm run ios
    open ios/App/App.xcodeproj

Rode `npm run ios` de novo sempre que mudar algo na versão web: é ele que copia os arquivos para dentro do app.

Para rodar num iPhone de verdade, escolha o time em Signing & Capabilities nos dois alvos, `App` e `Partida`.

## O que é nativo

- `App/BardoPlugin.swift`: vibração, compartilhamento, cópia dos dados e partida ao vivo, chamados pelo `nativo.js`
- `App/Navegacao.swift`: abas, título, voltar, ajustes e menu de grupos, só fora da partida. O `nativo.js` diz em que tela o app está; os ícones são os de `ICONS`, em `Assets.xcassets/aba-*`
- `App/Entrada.swift` e `App.entitlements`: login da Apple e do Google, pedido por `conta.js`. Exige a capacidade Sign in with Apple no identificador do app e os dois provedores ligados no Firebase; o cliente iOS do Google vai na constante `GOOGLE`, em `conta.js`
- `App/Guardado.swift`: cópia dos dados em arquivo, para o caso de o iOS limpar a memória da página
- `App/CapacitorView.swift`: abre a página e devolve os dados guardados antes de ela carregar
- `App/PartidaAoVivo.swift`, `Compartilhado/` e `Partida/`: tela bloqueada e Dynamic Island

## Cuidados

- Não mude o endereço interno `capacitor://localhost`: os dados salvos ficam presos a ele.
- O nome na tela é Warscore, provisório (29 dez 2026); o site segue Bardo. Para voltar ou trocar: `APP` em `idioma.js`, `capacitor.config.json` e os dois `Info.plist`.
- Os identificadores são `com.ahanauer.bardo` e `com.ahanauer.bardo.partida`. Dá para trocar só até o app ser criado na App Store.
