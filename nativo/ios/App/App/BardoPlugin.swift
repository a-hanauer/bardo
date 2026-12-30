import Capacitor
import UIKit

/// O lado nativo de nativo.js: vibração, compartilhamento, cópia dos dados, barras de navegação, login, bordas da tela e atividade ao vivo.
@objc(BardoPlugin)
public class BardoPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "BardoPlugin"
    public let jsName = "Bardo"
    public let pluginMethods: [CAPPluginMethod] = ["keep", "drop", "write", "share", "feel", "table", "match", "matchEnd", "bars", "enter"]
        .map { CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise) }

    // MARK: Dados

    @objc func keep(_ call: CAPPluginCall) {
        guard let key = call.getString("key"), let value = call.getString("value") else { return call.reject("faltam dados") }
        Guardado.set(key, value)
        call.resolve()
    }

    @objc func drop(_ call: CAPPluginCall) {
        guard let key = call.getString("key") else { return call.reject("falta a chave") }
        Guardado.remove(key)
        call.resolve()
    }

    // MARK: Compartilhar

    private let outbox = FileManager.default.temporaryDirectory.appendingPathComponent("enviar", isDirectory: true)
    private func parcel(_ name: String) -> URL { outbox.appendingPathComponent((name as NSString).lastPathComponent) }

    @objc func write(_ call: CAPPluginCall) {
        guard let name = call.getString("name"), let data = Data(base64Encoded: call.getString("data") ?? "") else { return call.reject("arquivo inválido") }
        let url = parcel(name)
        do {
            if call.getBool("first") ?? true {
                try FileManager.default.createDirectory(at: outbox, withIntermediateDirectories: true)
                try data.write(to: url)
            } else {
                let handle = try FileHandle(forWritingTo: url)
                defer { try? handle.close() }
                try handle.seekToEnd()
                try handle.write(contentsOf: data)
            }
            call.resolve()
        } catch { call.reject("não deu para gravar o arquivo", nil, error) }
    }

    @objc func share(_ call: CAPPluginCall) {
        var items: [Any] = (call.getArray("files", String.self) ?? []).map(parcel)
        if let text = call.getString("text"), !text.isEmpty { items.append(text) }
        DispatchQueue.main.async { [weak self] in
            guard let self, let host = self.bridge?.viewController, host.presentedViewController == nil else { return call.reject("tela ocupada") }
            let sheet = UIActivityViewController(activityItems: items, applicationActivities: nil)
            sheet.completionWithItemsHandler = { [outbox = self.outbox] _, done, _, _ in
                try? FileManager.default.removeItem(at: outbox)
                call.resolve(["done": done])
            }
            // No iPad a folha é um balão e precisa de um ponto de partida
            if let bubble = sheet.popoverPresentationController {
                bubble.sourceView = host.view
                bubble.sourceRect = CGRect(x: host.view.bounds.midX, y: host.view.bounds.midY, width: 0, height: 0)
                bubble.permittedArrowDirections = []
            }
            host.present(sheet, animated: true)
        }
    }

    // MARK: Vibração

    private lazy var blow = UIImpactFeedbackGenerator(style: .heavy)
    private lazy var snap = UIImpactFeedbackGenerator(style: .rigid)
    private lazy var tick = UISelectionFeedbackGenerator()
    private lazy var turn = UIImpactFeedbackGenerator(style: .soft)

    @objc func feel(_ call: CAPPluginCall) {
        let kind = call.getString("kind"), force = CGFloat(call.getDouble("force") ?? 1)
        DispatchQueue.main.async { [self] in
            switch kind {
            case "hit", "blow": blow.impactOccurred(intensity: force); blow.prepare()
            case "gain": snap.impactOccurred(intensity: force); snap.prepare()
            case "tick": tick.selectionChanged(); tick.prepare()
            case "menu": snap.impactOccurred(intensity: force)
            case "turn": turn.impactOccurred(intensity: force)
            case "fall": // o acorde, e a corda que arrebenta na segunda batida (SNAP, em som.js)
                blow.impactOccurred(intensity: force)
                snap.prepare()
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.42) { self.snap.impactOccurred(intensity: 1) }
            default: break
            }
        }
        call.resolve()
    }

    // MARK: Navegação

    @objc func bars(_ call: CAPPluginCall) {
        func list(_ key: String) -> [JSObject] { call.getArray(key, JSObject.self) ?? [] }
        func text(_ item: JSObject, _ key: String) -> String { item[key] as? String ?? "" }
        var now: Barras.Estado?
        if call.getBool("on") ?? false {
            now = Barras.Estado(lost: call.getBool("lost") ?? false, veil: call.getBool("veil") ?? false, bar: call.getBool("bar") ?? true, back: call.getBool("back") ?? false, tab: call.getInt("tab") ?? 0,
                tabs: list("tabs").map { .init(name: text($0, "name"), icon: text($0, "icon")) },
                trail: list("trail").map { .init(key: text($0, "key"), title: text($0, "title")) },
                groups: list("groups").map { .init(id: text($0, "id"), name: text($0, "name"), note: text($0, "note"), on: $0["on"] as? Bool ?? false) },
                exit: call.getString("exit") ?? "", gear: call.getString("gear") ?? "", create: call.getString("create") ?? "", join: call.getString("join") ?? "")
        }
        DispatchQueue.main.async { [weak self] in
            (self?.bridge?.viewController?.parent as? Moldura)?.show(now)
            call.resolve()
        }
    }

    // MARK: Conta

    private var entrada: Entrada?

    /// Responde "cancel" quando a pessoa fecha a janela, e "failed" no resto; sem internet, vai sem código
    @objc func enter(_ call: CAPPluginCall) {
        let kind = call.getString("kind"), client = call.getString("client") ?? ""
        Task { @MainActor [weak self] in
            guard let self, self.entrada == nil else { return call.reject("já há um login aberto", "cancel") }
            let door = Entrada(window: self.bridge?.viewController?.view.window)
            self.entrada = door
            defer { self.entrada = nil }
            do {
                call.resolve(kind == "google" ? try await door.withGoogle(client: client) : try await door.withApple())
            } catch Entrada.Falha.cancel { call.reject("a pessoa desistiu", "cancel") }
            catch is URLError { call.reject("sem internet") }
            catch { call.reject("o login falhou", "failed") }
        }
    }

    // MARK: Mesa e partida

    @objc func table(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async { Mesa.shared.open = on }
        call.resolve()
    }

    @objc func match(_ call: CAPPluginCall) {
        let players = (call.getArray("players", JSObject.self) ?? []).map {
            PartidaAttributes.Player(name: $0["name"] as? String ?? "", color: $0["color"] as? String ?? "#FFFFFF", life: ($0["life"] as? NSNumber)?.intValue ?? 0, out: $0["out"] as? Bool ?? false)
        }
        let state = PartidaAttributes.ContentState(title: call.getString("title") ?? "", since: Date(timeIntervalSince1970: (call.getDouble("since") ?? 0) / 1000), turn: call.getInt("turn") ?? -1, players: players, gone: call.getString("gone"))
        Task { await PartidaAoVivo.shared.show(state); call.resolve() }
    }

    @objc func matchEnd(_ call: CAPPluginCall) {
        Task { await PartidaAoVivo.shared.end(); call.resolve() }
    }
}
