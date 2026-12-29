import ActivityKit
import Foundation

/// O que a Tela Bloqueada e a Dynamic Island mostram da partida. Os textos chegam prontos do app.
struct PartidaAttributes: ActivityAttributes {
    struct Player: Codable, Hashable {
        var name: String
        var color: String
        var life: Int
        var out: Bool
    }

    struct ContentState: Codable, Hashable {
        var title: String
        var since: Date
        /// Lugar de quem joga agora; -1 sem turnos.
        var turn: Int
        var players: [Player]
        /// O que o VoiceOver diz de quem já caiu, no idioma do app.
        var gone: String?
    }
}
