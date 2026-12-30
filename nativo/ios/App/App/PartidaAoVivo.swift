import ActivityKit
import Foundation

/// Uma só atividade por vez. O actor põe em fila os pedidos, que chegam a cada jogada.
actor PartidaAoVivo {
    static let shared = PartidaAoVivo()
    private typealias Match = Activity<PartidaAttributes>
    /// Mesa parada por 3 horas: o app também passa a perguntar antes de seguir.
    private let idle: TimeInterval = 3 * 3600
    /// Existe enquanto esta partida já ganhou o seu cartão. Fica em arquivo para valer também se o app for fechado no meio.
    private let shown = URL.applicationSupportDirectory.appending(path: "cartao-mostrado")

    func show(_ state: PartidaAttributes.ContentState) async {
        guard ActivityAuthorizationInfo().areActivitiesEnabled else { return }
        let content = ActivityContent(state: state, staleDate: Date().addingTimeInterval(idle))
        // Se o app foi fechado no meio, a atividade antiga continua na tela: segue nela
        let open = Match.activities.filter { $0.activityState == .active || $0.activityState == .stale }
        for extra in open.dropFirst() { await extra.end(nil, dismissalPolicy: .immediate) }
        if let match = open.first {
            await match.update(content)
        } else if !FileManager.default.fileExists(atPath: shown.path) { // já mostrou e sumiu: a pessoa limpou o cartão, e ele não volta nesta partida
            do {
                _ = try Match.request(attributes: PartidaAttributes(), content: content)
                try? FileManager.default.createDirectory(at: .applicationSupportDirectory, withIntermediateDirectories: true)
                try? Data().write(to: shown)
            } catch { NSLog("Bardo: atividade ao vivo recusada: \(error)") }
        }
    }

    func end() async {
        try? FileManager.default.removeItem(at: shown)
        for match in Match.activities { await match.end(nil, dismissalPolicy: .immediate) }
    }
}
