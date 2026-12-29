import SwiftUI
import Capacitor

@main
struct CapacitorApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate
    @Environment(\.scenePhase) private var phase
    @ObservedObject private var mesa = Mesa.shared

    var body: some Scene {
        WindowGroup {
            CapacitorView()
                .ignoresSafeArea()
                .defersSystemGestures(on: mesa.open ? .all : [])
                .onOpenURL { url in
                    SceneDelegateProxy.shared.handle(openURL: url)
                }
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
                    SceneDelegateProxy.shared.handle(userActivity: activity)
                }
        }
        // O celular fica no centro da mesa: a tela não apaga com o Bardo aberto
        .onChange(of: phase) { UIApplication.shared.isIdleTimerDisabled = $0 == .active }
    }
}
