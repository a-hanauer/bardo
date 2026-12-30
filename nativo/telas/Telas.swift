import XCTest

final class Telas: XCTestCase {
    let app = XCUIApplication()
    var n = 0
    let began = Date()
    var kind: String { UIDevice.current.userInterfaceIdiom == .pad ? "ipad" : "iphone" }

    func shot(_ name: String, _ wait: TimeInterval = 0.9) {
        Thread.sleep(forTimeInterval: wait); n += 1
        try? FileManager.default.createDirectory(atPath: "/tmp/telas-bardo", withIntermediateDirectories: true)
        let ok = FileManager.default.createFile(atPath: "/tmp/telas-bardo/\(kind)-\(String(format: "%02d", n))-\(name).png", contents: XCUIScreen.main.screenshot().pngRepresentation)
        print("TELA", Int(Date().timeIntervalSince(began)), kind, name, ok, "barra:", app.navigationBars.allElementsBoundByIndex.map(\.identifier), "abas:", app.tabBars.count)
    }
    func press(_ e: XCUIElement, _ what: String) { if e.waitForExistence(timeout: 4) { e.tap() } else { print("TELA FALTOU", what); XCTFail("faltou \(what)") } }
    func tab(_ s: String) { let b = app.tabBars.buttons[s]; press(b.exists ? b : app.buttons[s].firstMatch, "aba " + s) }

    func testNavegacao() {
        continueAfterFailure = true
        // A página tem animações que nunca param: sem isto cada toque espera um minuto pelo descanso do app
        if let c: AnyClass = NSClassFromString("XCUIApplicationProcess") {
            for name in ["waitForQuiescenceIncludingAnimationsIdle:", "waitForQuiescenceIncludingAnimationsIdle:isPreEvent:"] {
                if let m = class_getInstanceMethod(c, NSSelectorFromString(name)) { let quick: @convention(block) (AnyObject) -> Void = { _ in }; method_setImplementation(m, imp_implementationWithBlock(quick)) }
            }
        }
        app.launchArguments = ["-AppleLanguages", "(pt-BR)", "-AppleLocale", "pt_BR"]
        app.launch()
        shot("jogar", 7)
        tab("Estatísticas"); shot("estatisticas")
        tab("Grupo"); shot("grupo")
        press(app.buttons["Ajustes"].firstMatch, "ajustes"); shot("ajustes")
        press(app.webViews.buttons.containing(NSPredicate(format: "label CONTAINS 'Idioma'")).firstMatch, "idioma"); shot("idioma")
        press(app.navigationBars.buttons.firstMatch, "voltar"); shot("voltou-ajustes")
        let a = app.coordinate(withNormalizedOffset: CGVector(dx: 0.002, dy: 0.5)), b = app.coordinate(withNormalizedOffset: CGVector(dx: 0.9, dy: 0.5))
        a.press(forDuration: 0.05, thenDragTo: b); shot("gesto-voltou-grupo")
        tab("Jogar"); shot("jogar-de-novo")
        press(app.navigationBars.firstMatch.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS 'Quinta'")).firstMatch, "titulo"); shot("menu-grupos")
        press(app.buttons.matching(NSPredicate(format: "label CONTAINS 'Sem grupo'")).firstMatch, "sem grupo"); shot("sem-grupo")
        press(app.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Jogador 1'")).firstMatch, "lugar"); shot("gaveta")
        press(app.webViews.buttons["Adicionar"].firstMatch, "adicionar"); shot("dialogo")
        press(app.webViews.buttons["Cancelar"].firstMatch, "cancelar")
        press(app.webViews.buttons["Pronto"].firstMatch, "pronto"); shot("sem-gaveta")
        XCUIDevice.shared.orientation = .landscapeLeft; shot("deitado", 2)
        press(app.buttons["Ajustes"].firstMatch, "ajustes deitado"); shot("ajustes-deitado")
        press(app.navigationBars.buttons.firstMatch, "voltar deitado")
        XCUIDevice.shared.orientation = .portrait; Thread.sleep(forTimeInterval: 1.5)
        press(app.webViews.buttons["Começar partida"].firstMatch, "começar"); shot("partida", 1.5)
    }
}
