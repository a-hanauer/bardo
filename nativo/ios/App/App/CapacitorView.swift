import SwiftUI
import Capacitor
import WebKit

/// Com a partida na mesa, o primeiro arrasto a partir da borda é do jogo; o sistema só responde ao segundo.
final class Mesa: ObservableObject {
    static let shared = Mesa()
    @Published var open = false
}

final class BardoViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(BardoPlugin())
        // A cópia dos dados chega à página antes do primeiro script: nativo.js só a usa se o localStorage estiver vazio.
        // Tem de ser aqui: o Capacitor troca o userContentController depois de webViewConfiguration(for:)
        if let data = try? JSONSerialization.data(withJSONObject: Guardado.all()), let json = String(data: data, encoding: .utf8) {
            webView?.configuration.userContentController.addUserScript(WKUserScript(source: "window.BARDO_KEPT = \(json);", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
    }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        BardoViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
