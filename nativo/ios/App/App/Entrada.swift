import AuthenticationServices
import CryptoKit
import UIKit

/// O login da Apple e do Google, sem bibliotecas: devolve à página a credencial que o Firebase confere (conta.js).
/// Nada fica guardado aqui. Da Apple não se pede nome nem e-mail; do Google vem o e-mail, para a pessoa saber em qual conta entrou.
@MainActor
final class Entrada: NSObject {
    enum Falha: Error { case cancel, failed }
    private weak var window: UIWindow?
    private var apple: CheckedContinuation<ASAuthorizationAppleIDCredential, Error>?
    private var web: ASWebAuthenticationSession?

    init(window: UIWindow?) { self.window = window }

    // MARK: Apple

    func withApple() async throws -> [String: String] {
        let nonce = Self.random()
        let request = ASAuthorizationAppleIDProvider().createRequest()
        request.nonce = Self.sha256(nonce).map { String(format: "%02x", $0) }.joined()
        let controller = ASAuthorizationController(authorizationRequests: [request])
        controller.delegate = self
        controller.presentationContextProvider = self
        let credential = try await withCheckedThrowingContinuation { apple = $0; controller.performRequests() }
        guard let data = credential.identityToken, let token = String(data: data, encoding: .utf8) else { throw Falha.failed }
        return ["token": token, "nonce": nonce, "code": credential.authorizationCode.flatMap { String(data: $0, encoding: .utf8) } ?? ""]
    }

    private func finish(_ result: Result<ASAuthorizationAppleIDCredential, Error>) {
        apple?.resume(with: result)
        apple = nil
    }

    // MARK: Google

    /// client: o identificador iOS, "123-abc.apps.googleusercontent.com". A volta para o app usa o mesmo nome ao contrário
    func withGoogle(client: String) async throws -> [String: String] {
        let scheme = client.split(separator: ".").reversed().joined(separator: "."), back = scheme + ":/oauth2redirect"
        let verifier = Self.random(), state = Self.random()
        var page = URLComponents(string: "https://accounts.google.com/o/oauth2/v2/auth")!
        page.queryItems = ["client_id": client, "redirect_uri": back, "response_type": "code", "scope": "openid email", "state": state,
                           "code_challenge": Self.base64url(Self.sha256(verifier)), "code_challenge_method": "S256", "prompt": "select_account"].map { URLQueryItem(name: $0.key, value: $0.value) }
        guard let start = page.url else { throw Falha.failed }
        let answer: URL = try await withCheckedThrowingContinuation { done in
            let session = ASWebAuthenticationSession(url: start, callbackURLScheme: scheme) { url, error in
                if let url { done.resume(returning: url) } else { done.resume(throwing: (error as? ASWebAuthenticationSessionError)?.code == .canceledLogin ? Falha.cancel : Falha.failed) }
            }
            session.presentationContextProvider = self
            web = session
            if !session.start() { web = nil; done.resume(throwing: Falha.failed) }
        }
        web = nil
        let items = URLComponents(url: answer, resolvingAgainstBaseURL: false)?.queryItems ?? []
        func item(_ name: String) -> String? { items.first { $0.name == name }?.value }
        if item("error") == "access_denied" { throw Falha.cancel }
        guard item("state") == state, let code = item("code") else { throw Falha.failed }

        var trade = URLRequest(url: URL(string: "https://oauth2.googleapis.com/token")!)
        trade.httpMethod = "POST"
        trade.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        let plain = CharacterSet.alphanumerics.union(CharacterSet(charactersIn: "-._~"))
        trade.httpBody = Data(["client_id": client, "code": code, "code_verifier": verifier, "redirect_uri": back, "grant_type": "authorization_code"]
            .map { "\($0.key)=\($0.value.addingPercentEncoding(withAllowedCharacters: plain) ?? "")" }.joined(separator: "&").utf8)
        let (data, response) = try await URLSession.shared.data(for: trade)
        guard (response as? HTTPURLResponse)?.statusCode == 200,
              let json = try JSONSerialization.jsonObject(with: data) as? [String: Any], let token = json["id_token"] as? String else { throw Falha.failed }
        return ["token": token]
    }

    // MARK: Contas

    private static func random() -> String { base64url(SymmetricKey(size: .bits256).withUnsafeBytes { Data($0) }) }
    private static func sha256(_ text: String) -> Data { Data(SHA256.hash(data: Data(text.utf8))) }
    private static func base64url(_ data: Data) -> String {
        data.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }
}

extension Entrada: ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding, ASWebAuthenticationPresentationContextProviding {
    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        if let credential = authorization.credential as? ASAuthorizationAppleIDCredential { finish(.success(credential)) } else { finish(.failure(Falha.failed)) }
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        finish(.failure((error as? ASAuthorizationError)?.code == .canceled ? Falha.cancel : Falha.failed))
    }

    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { window ?? ASPresentationAnchor() }
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor { window ?? ASPresentationAnchor() }
}
