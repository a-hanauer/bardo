import ActivityKit
import SwiftUI
import WidgetKit

@main
struct PartidaBundle: WidgetBundle {
    var body: some Widget { PartidaWidget() }
}

/// As mesmas cores e fontes da mesa (style.css): chapado, sem sombra nem degradê.
private enum Tinta {
    static let bg = Color(hex: "#0E0C13"), card = Color(hex: "#1B1824"), ink = Color(hex: "#14121A")
    static let gold = Color(hex: "#FEC93C"), paper = Color(hex: "#EDEFD6"), muted = Color(hex: "#B4AFC2")
    static func text(_ size: CGFloat) -> Font { .custom("BricolageGrotesque-96ptExtraBold", fixedSize: size) }
    static func number(_ size: CGFloat) -> Font { .custom("Fraunces-9ptBlack", fixedSize: size) }
}

private extension Color {
    init(hex: String) {
        let v = UInt32(hex.dropFirst(), radix: 16) ?? 0xFFFFFF
        self.init(red: Double(v >> 16 & 255) / 255, green: Double(v >> 8 & 255) / 255, blue: Double(v & 255) / 255)
    }
}

private func written(_ life: Int) -> String { String(life).replacingOccurrences(of: "-", with: "−") }

private struct Lira: View {
    var size: CGFloat
    var body: some View { Image("lira").resizable().scaledToFit().frame(width: size, height: size).foregroundStyle(Tinta.gold) }
}

private struct Relogio: View {
    var since: Date
    var body: some View { Text(since, style: .timer).monospacedDigit().multilineTextAlignment(.trailing) }
}

private struct Lugar: View {
    var player: PartidaAttributes.Player
    var active: Bool
    var low: Bool
    var gone: String

    var body: some View {
        let color = Color(hex: player.color), ink = player.out ? color : Tinta.ink
        VStack(spacing: 0) {
            Text(player.name).font(Tinta.text(low ? 12 : 13)).lineLimit(1).minimumScaleFactor(0.75)
            if player.out {
                Image("caveira").resizable().scaledToFit().frame(height: low ? 20 : 30).padding(.vertical, low ? 2 : 5)
            } else {
                Text(written(player.life)).font(Tinta.number(low ? 22 : 36)).lineLimit(1).minimumScaleFactor(0.6)
            }
        }
        .foregroundStyle(ink)
        .padding(.horizontal, 6)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(player.out ? Tinta.card : color, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .overlay { if active { RoundedRectangle(cornerRadius: 14, style: .continuous).strokeBorder(.white, lineWidth: 3) } }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(player.name)
        .accessibilityValue(player.out ? gone : written(player.life))
    }
}

private struct Lugares: View {
    var state: PartidaAttributes.ContentState
    var tall: CGFloat

    var body: some View {
        let n = state.players.count, columns = n > 4 ? 3 : max(n, 1), rows = Array(stride(from: 0, to: n, by: columns))
        VStack(spacing: 6) {
            ForEach(rows, id: \.self) { from in
                HStack(spacing: 6) {
                    ForEach(from..<min(from + columns, n), id: \.self) { i in
                        Lugar(player: state.players[i], active: state.turn == i && !state.players[i].out, low: rows.count > 1, gone: state.gone ?? "")
                    }
                }
            }
        }
        .frame(height: tall)
    }
}

struct PartidaWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: PartidaAttributes.self) { context in
            VStack(spacing: 8) {
                HStack(spacing: 6) {
                    Lira(size: 18)
                    Text(context.state.title).foregroundStyle(Tinta.paper)
                    Spacer()
                    if !context.isStale { Relogio(since: context.state.since).foregroundStyle(Tinta.muted) }
                }
                .font(Tinta.text(15))
                Lugares(state: context.state, tall: context.state.players.count > 4 ? 102 : 78)
            }
            .padding(14)
            .activityBackgroundTint(Tinta.bg)
            .activitySystemActionForegroundColor(Tinta.paper)
        } dynamicIsland: { context in
            let state = context.state, turn = state.players.indices.contains(state.turn) ? state.players[state.turn] : nil
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    HStack(spacing: 6) { Lira(size: 18); Text(state.title).font(Tinta.text(15)).foregroundStyle(Tinta.paper).lineLimit(1) }.padding(.leading, 6)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    if !context.isStale { Relogio(since: state.since).font(Tinta.text(15)).foregroundStyle(Tinta.muted).padding(.trailing, 6) }
                }
                DynamicIslandExpandedRegion(.bottom) { Lugares(state: state, tall: state.players.count > 4 ? 92 : 72) }
            } compactLeading: {
                Lira(size: 20)
            } compactTrailing: {
                // Com turnos, a vida de quem joga, na cor dele; sem turnos, o tempo de mesa
                if let turn { Text(written(turn.life)).font(Tinta.number(18)).foregroundStyle(Color(hex: turn.color)) }
                else if !context.isStale { Relogio(since: state.since).font(Tinta.text(13)).foregroundStyle(Tinta.paper).frame(width: 48) }
            } minimal: {
                Lira(size: 18)
            }
            .keylineTint(Tinta.gold)
        }
    }
}
