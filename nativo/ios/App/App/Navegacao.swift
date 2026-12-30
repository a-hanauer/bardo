import Capacitor
import UIKit

/// As barras do iOS fora da partida: abas, título, voltar, ajustes e o menu de grupos.
/// A página é uma só e fica embaixo, parada. Por cima dela vai um UITabBarController com telas transparentes: ele só desenha as barras,
/// e os toques fora delas seguem para a página. Quem manda no caminho é nativo.js, que envia o estado a cada tela.
final class Moldura: UIViewController {
    let web = BardoViewController()
    let barras = Barras()
    private let passagem = Passagem()

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Tinta.fundo
        embed(web, in: view)
        passagem.frame = view.bounds
        passagem.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        passagem.isHidden = true // só aparece quando a página pede
        view.addSubview(passagem)
        embed(barras, in: passagem)
        passagem.barras = barras
        barras.run = { [weak self] in self?.web.bridge?.webView?.evaluateJavaScript($0) }

        let edge = UIScreenEdgePanGestureRecognizer(target: self, action: #selector(pulled))
        edge.edges = .left
        edge.delegate = self
        view.addGestureRecognizer(edge)
    }

    private func embed(_ child: UIViewController, in box: UIView) {
        addChild(child)
        child.view.frame = box.bounds
        child.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        box.addSubview(child.view)
        child.didMove(toParent: self)
    }

    override var childForStatusBarStyle: UIViewController? { web }
    override var childForStatusBarHidden: UIViewController? { web }
    override var childForHomeIndicatorAutoHidden: UIViewController? { web }

    func show(_ now: Barras.Estado?) {
        guard let now else { passagem.isHidden = true; return }
        let fresh = passagem.isHidden
        passagem.isHidden = false
        barras.show(now, animated: !fresh && !UIAccessibility.isReduceMotionEnabled)
        // Com um diálogo aberto, as barras saem da frente
        passagem.isUserInteractionEnabled = !now.veil
        let alpha: CGFloat = now.veil ? 0 : 1
        if fresh { passagem.alpha = alpha } else { UIView.animate(withDuration: 0.15) { self.passagem.alpha = alpha } }
    }

    // MARK: Voltar pela borda

    @objc private func pulled(_ pan: UIScreenEdgePanGestureRecognizer) {
        let wide = max(view.bounds.width, 1), x = min(1, max(0, pan.translation(in: view).x / wide))
        switch pan.state {
        case .began: barras.tell("pull", "start", x)
        case .changed: barras.tell("pull", "move", x)
        case .ended: barras.tell("pull", x + pan.velocity(in: view).x / wide * 0.2 > 0.5 ? "done" : "undo", x)
        case .cancelled, .failed: barras.tell("pull", "undo", x)
        default: break
        }
    }
}

extension Moldura: UIGestureRecognizerDelegate {
    /// Na partida a borda é do ataque: aqui o gesto só existe com as barras na tela e com para onde voltar
    func gestureRecognizerShouldBegin(_ gesture: UIGestureRecognizer) -> Bool {
        !passagem.isHidden && passagem.isUserInteractionEnabled && barras.canGoBack
    }
}

/// Deixa passar para a página todo toque que não caia numa barra
final class Passagem: UIView {
    weak var barras: Barras?

    override func hitTest(_ point: CGPoint, with event: UIEvent?) -> UIView? {
        guard let hit = super.hitTest(point, with: event), hit !== self, let blank = barras?.blank else { return nil }
        if blank.isDescendant(of: hit) || hit.isDescendant(of: blank) || hit.bounds.height > bounds.height * 0.6 { return nil }
        return hit
    }
}

enum Tinta {
    static let fundo = UIColor(red: 14 / 255, green: 12 / 255, blue: 19 / 255, alpha: 1) // --bg
    static let cartao = UIColor(red: 27 / 255, green: 24 / 255, blue: 36 / 255, alpha: 1) // --card
    static let papel = UIColor(red: 237 / 255, green: 239 / 255, blue: 214 / 255, alpha: 1) // --paper
    static let apoio = UIColor(red: 180 / 255, green: 175 / 255, blue: 194 / 255, alpha: 1) // --muted
    static let ouro = UIColor(red: 254 / 255, green: 201 / 255, blue: 60 / 255, alpha: 1)
    static func titulo(_ size: CGFloat) -> UIFont { UIFont(name: "Fraunces-9ptBlack", size: size) ?? .systemFont(ofSize: size, weight: .black) }
    static func texto(_ size: CGFloat) -> UIFont { UIFont(name: "BricolageGrotesque-96ptExtraBold", size: size) ?? .systemFont(ofSize: size, weight: .bold) }
}

final class Barras: UITabBarController, UITabBarControllerDelegate {
    struct Passo: Equatable { let key: String, title: String }
    struct Aba: Equatable { let name: String, icon: String }
    struct Grupo: Equatable { let id: String, name: String, note: String, on: Bool }
    struct Estado {
        var lost = false, veil = false, bar = true, back = false
        var tab = 0
        var tabs: [Aba] = [], trail: [Passo] = [], groups: [Grupo] = []
        var exit = "", gear = "", create = "", join = ""
    }

    var run: (String) -> Void = { _ in }
    private(set) var canGoBack = false
    private var told = ""
    private static let order = ["jogar", "estatisticas", "historico", "grupo"]

    var blank: UIView? { ((selectedViewController as? Trilho)?.topViewController)?.view }

    override func viewDidLoad() {
        super.viewDidLoad()
        delegate = self
        view.backgroundColor = .clear
        let look = UITabBarAppearance()
        if #available(iOS 26, *) { look.configureWithDefaultBackground() } else {
            look.configureWithOpaqueBackground()
            look.backgroundColor = Tinta.cartao
            look.shadowColor = .clear
        }
        for item in [look.stackedLayoutAppearance, look.inlineLayoutAppearance, look.compactInlineLayoutAppearance] {
            item.normal.iconColor = Tinta.apoio
            item.normal.titleTextAttributes = [.foregroundColor: Tinta.apoio, .font: Tinta.texto(11)]
            item.selected.iconColor = Tinta.ouro
            item.selected.titleTextAttributes = [.foregroundColor: Tinta.papel, .font: Tinta.texto(11)]
        }
        tabBar.standardAppearance = look
        tabBar.scrollEdgeAppearance = look
        view.tintColor = Tinta.ouro // no iPad a aba escolhida segue esta cor, não a da tabBar
        tabBar.tintColor = Tinta.ouro
        tabBar.unselectedItemTintColor = Tinta.apoio
    }

    func show(_ now: Estado, animated: Bool) {
        if viewControllers?.count != now.tabs.count {
            // O item vai pronto: a barra de cima do iPad não relê um item trocado depois e deixa a aba escolhida sem nome
            setViewControllers(now.tabs.map { tab in
                let rail = Trilho(owner: self)
                rail.tabBarItem = UITabBarItem(title: tab.name, image: UIImage(named: "aba-" + tab.icon), selectedImage: nil)
                return rail
            }, animated: false)
        }
        guard let rails = viewControllers as? [Trilho], rails.indices.contains(now.tab), !now.trail.isEmpty else { return }
        for (rail, tab) in zip(rails, now.tabs) where rail.tabBarItem.title != tab.name {
            rail.tabBarItem.title = tab.name
        }
        let moved = selectedIndex != now.tab
        if moved { selectedIndex = now.tab }
        let rail = rails[now.tab]
        rail.follow(now.trail, animated: animated && !moved)
        for other in rails where other !== rail && other.viewControllers.count > 1 { other.setViewControllers([other.viewControllers[0]], animated: false) }
        canGoBack = now.back && now.trail.count > 1
        dress(rail, now)
        hideBar(!now.bar, animated: animated)
        if now.lost { told = "" } // a página acabou de abrir e não sabe as medidas
        view.layoutIfNeeded()
        measure()
    }

    private func hideBar(_ hidden: Bool, animated: Bool) {
        if #available(iOS 18, *) {
            if isTabBarHidden != hidden { setTabBarHidden(hidden, animated: animated) }
        } else { tabBar.isHidden = hidden }
    }

    private func dress(_ rail: Trilho, _ now: Estado) {
        guard let item = rail.topViewController?.navigationItem else { return }
        item.hidesBackButton = !now.back
        if !now.gear.isEmpty {
            let gear = UIBarButtonItem(image: UIImage(named: "aba-gear"), primaryAction: UIAction { [weak self] _ in self?.tell("go", "gear") })
            gear.accessibilityLabel = now.gear
            item.rightBarButtonItem = gear
        } else if !now.exit.isEmpty {
            let exit = UIBarButtonItem(systemItem: .close, primaryAction: UIAction { [weak self] _ in self?.tell("go", "exit") })
            exit.accessibilityLabel = now.exit
            item.rightBarButtonItem = exit
        } else { item.rightBarButtonItem = nil }

        guard !now.groups.isEmpty else { item.titleMenuProvider = nil; return }
        let pick = UIMenu(options: [.displayInline, .singleSelection], children: now.groups.map { group in
            UIAction(title: group.name, subtitle: group.note, state: group.on ? .on : .off) { [weak self] _ in self?.tell("go", "group", group.id) }
        })
        let more = UIMenu(options: .displayInline, children: [
            UIAction(title: now.create, image: UIImage(systemName: "plus")) { [weak self] _ in self?.tell("go", "create") },
            UIAction(title: now.join, image: UIImage(systemName: "number")) { [weak self] _ in self?.tell("go", "join") }
        ])
        item.titleMenuProvider = { _ in UIMenu(children: [pick, more]) }
    }

    /// Chama uma função de nativo.js. Os valores vão em JSON, para um nome com aspas não virar código
    func tell(_ name: String, _ args: Any...) {
        guard let data = try? JSONSerialization.data(withJSONObject: args), let json = String(data: data, encoding: .utf8) else { return }
        run("Nativo.\(name)(...\(json))")
    }

    /// Diz à página quanto as barras ocupam, medido pela área segura da tela transparente
    func measure() {
        guard let blank, view.window != nil else { return }
        let safe = blank.safeAreaInsets, bar: Bool
        if #available(iOS 18, *) { bar = !isTabBarHidden } else { bar = !tabBar.isHidden }
        let now = "\(safe.top) \(safe.bottom) \(bar)"
        guard now != told else { return }
        told = now
        tell("room", safe.top, safe.bottom, bar)
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        measure()
    }

    func tabBarController(_ controller: UITabBarController, didSelect chosen: UIViewController) {
        guard Self.order.indices.contains(selectedIndex) else { return }
        tell("go", "tab", Self.order[selectedIndex])
    }
}

/// O caminho dentro de uma aba. O iOS volta sozinho no toque do botão, e a página vem atrás
final class Trilho: UINavigationController {
    private weak var owner: Barras?

    init(owner: Barras) {
        self.owner = owner
        super.init(nibName: nil, bundle: nil)
        setViewControllers([Vazio(owner: owner)], animated: false)
    }

    required init?(coder: NSCoder) { fatalError("sem storyboard") }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .clear
        interactivePopGestureRecognizer?.isEnabled = false // o gesto da borda é o da Moldura, que move a página junto
        let look = UINavigationBarAppearance()
        if #available(iOS 26, *) { look.configureWithTransparentBackground() } else {
            look.configureWithOpaqueBackground()
            look.backgroundColor = Tinta.fundo
            look.shadowColor = .clear
        }
        look.titleTextAttributes = [.foregroundColor: Tinta.papel, .font: Tinta.titulo(21)] // --t4
        navigationBar.standardAppearance = look
        navigationBar.compactAppearance = look
        navigationBar.scrollEdgeAppearance = look
        navigationBar.compactScrollEdgeAppearance = look
        navigationBar.tintColor = Tinta.papel
    }

    func follow(_ trail: [Barras.Passo], animated: Bool) {
        let old = viewControllers.compactMap { $0 as? Vazio }
        let new = trail.enumerated().map { i, step -> Vazio in
            // A raiz é sempre a mesma tela; as outras se reconhecem pela chave
            let screen = i == 0 ? old.first : old.indices.contains(i) && old[i].key == step.key ? old[i] : nil
            let it = screen ?? Vazio(owner: owner)
            it.key = step.key
            if it.navigationItem.title != step.title { it.navigationItem.title = step.title }
            return it
        }
        if new != old { setViewControllers(new, animated: animated && new.count != old.count) }
    }

    override func popViewController(animated: Bool) -> UIViewController? {
        let gone = super.popViewController(animated: animated)
        if gone != nil { owner?.tell("go", "back") }
        return gone
    }

    // Segurar o botão voltar mostra o caminho e pula direto para um passo dele
    override func popToViewController(_ target: UIViewController, animated: Bool) -> [UIViewController]? {
        let gone = super.popToViewController(target, animated: animated)
        if gone?.isEmpty == false, let key = (target as? Vazio)?.key { owner?.tell("go", "back", key) }
        return gone
    }

    override func popToRootViewController(animated: Bool) -> [UIViewController]? {
        guard let root = viewControllers.first else { return nil }
        return popToViewController(root, animated: animated)
    }
}

/// Uma tela transparente: só ocupa o lugar no caminho e mede a área livre entre as barras
final class Vazio: UIViewController {
    var key = ""
    private weak var owner: Barras?

    init(owner: Barras?) {
        self.owner = owner
        super.init(nibName: nil, bundle: nil)
        navigationItem.backButtonDisplayMode = .minimal
        navigationItem.largeTitleDisplayMode = .never
    }

    required init?(coder: NSCoder) { fatalError("sem storyboard") }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .clear
        view.isAccessibilityElement = false
    }

    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        owner?.measure()
    }
}
