import Foundation

/// Cópia em arquivo do localStorage do Bardo, um arquivo por chave. O iOS pode limpar o armazenamento da WebView; estes, não.
enum Guardado {
    private static let queue = DispatchQueue(label: "bardo.guardado")
    private static let folder: URL = {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("Guardado", isDirectory: true)
        try? FileManager.default.createDirectory(at: base, withIntermediateDirectories: true)
        return base
    }()

    private static func file(_ key: String) -> URL? {
        guard let name = key.addingPercentEncoding(withAllowedCharacters: .alphanumerics) else { return nil }
        return folder.appendingPathComponent(name)
    }

    static func set(_ key: String, _ value: String) {
        queue.async { if let url = file(key) { try? Data(value.utf8).write(to: url, options: .atomic) } }
    }

    static func remove(_ key: String) {
        queue.async { if let url = file(key) { try? FileManager.default.removeItem(at: url) } }
    }

    static func all() -> [String: String] {
        queue.sync {
            var kept: [String: String] = [:]
            for url in (try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil)) ?? [] {
                if let key = url.lastPathComponent.removingPercentEncoding, let text = try? String(contentsOf: url, encoding: .utf8) { kept[key] = text }
            }
            return kept
        }
    }
}
