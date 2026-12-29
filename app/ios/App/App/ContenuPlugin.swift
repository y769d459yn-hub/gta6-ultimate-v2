import Foundation
import Capacitor
import CryptoKit
import AuthenticationServices
import WebKit
import StoreKit

/// Contrôleur de l'appli : identique à celui de Capacitor, avec le module « Contenu » en plus.
class ControleurAppli: CAPBridgeViewController {
    private var dialogues: DialoguesFrancais?
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(ContenuPlugin())
        bridge?.registerPluginInstance(ApplePlugin())
        // balayage depuis le bord gauche = retour (geste natif iOS) ; coupé sur la carte, où il gênerait le déplacement
        webView?.allowsBackForwardNavigationGestures = true
        if let origine = webView?.uiDelegate as? WebViewDelegationHandler {
            let d = DialoguesFrancais(origine: origine, controleur: self)
            dialogues = d // la vue web ne garde qu'une référence faible
            webView?.uiDelegate = d
        }
        NSLog("GTA6Facile : modules natifs enregistrés (Contenu, AppleConnexion)%@", dialogues != nil ? " ; dialogues en français" : "")
    }
}

/// Fenêtres alert() et confirm() en français (Capacitor affiche « Ok » et « Cancel » en dur).
/// Tout le reste (prompt et témoins de Capacitor, nouvelles fenêtres, autorisations) est confié au gestionnaire d'origine.
final class DialoguesFrancais: NSObject, WKUIDelegate {
    private let origine: WebViewDelegationHandler
    private weak var controleur: UIViewController?
    init(origine: WebViewDelegationHandler, controleur: UIViewController) { self.origine = origine; self.controleur = controleur }

    override func responds(to aSelector: Selector!) -> Bool { super.responds(to: aSelector) || origine.responds(to: aSelector) }
    override func forwardingTarget(for aSelector: Selector!) -> Any? { origine.responds(to: aSelector) ? origine : super.forwardingTarget(for: aSelector) }

    private func presenter(_ alerte: UIAlertController) -> Bool {
        guard var vc = controleur, vc.viewIfLoaded?.window != nil else { return false }
        if let p = vc.presentedViewController, !p.isBeingDismissed { vc = p }
        vc.present(alerte, animated: true)
        return true
    }
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        if !presenter(a) { completionHandler() }
    }
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Annuler", style: .cancel) { _ in completionHandler(false) })
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        if !presenter(a) { completionHandler(false) }
    }
    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        origine.webView(webView, runJavaScriptTextInputPanelWithPrompt: prompt, defaultText: defaultText, initiatedByFrame: frame, completionHandler: completionHandler)
    }
}

/// Mises à jour du CONTENU de l'appli (pages, données, images), jamais du code.
/// Chaque version est un dossier complet « Library/NoCloud/ionic_built_snapshots/vAAAAMMJJhhmmss » :
/// copie des fichiers livrés avec l'appli (ou de la version précédente, sans place en plus grâce à APFS),
/// puis remplacement des seuls fichiers changés, vérifiés. L'appli est servie depuis ce dossier
/// (mécanisme officiel de Capacitor : serverBasePath). Une nouvelle version sur l'App Store efface ce choix.
@objc(ContenuPlugin)
public class ContenuPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ContenuPlugin"
    public let jsName = "Contenu"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "etat", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "preparer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ecrire", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "telecharger", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "activer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "supprimer", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "gesteRetour", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "demanderAvis", returnType: CAPPluginReturnPromise)
    ]

    private let site = "https://gta6facile.fr/"
    private let fil = DispatchQueue(label: "fr.gta6facile.contenu")
    private let fm = FileManager.default

    struct Refus: Error { let raison: String }

    private var racine: URL {
        let lib = fm.urls(for: .libraryDirectory, in: .userDomainMask)[0]
        return lib.appendingPathComponent("NoCloud").appendingPathComponent("ionic_built_snapshots")
    }
    private var paquet: URL? { Bundle.main.url(forResource: "public", withExtension: nil) }
    private var controleur: CAPBridgeViewController? { bridge?.viewController as? CAPBridgeViewController }

    private func versionValide(_ v: String?) -> String? {
        guard let v = v, v.range(of: "^v[0-9]{14}$", options: .regularExpression) != nil else { return nil }
        return v
    }
    private func dossier(_ call: CAPPluginCall, _ cle: String) throws -> URL {
        guard let v = versionValide(call.getString(cle)) else { throw Refus(raison: "version invalide") }
        return racine.appendingPathComponent(v, isDirectory: true)
    }
    private func fichier(_ dir: URL, _ chemin: String?) throws -> URL {
        guard let c = chemin, !c.hasPrefix("assets/"),
              c.range(of: "^(?:[a-z0-9-]+/)*[a-z0-9._-]+\\.(?:html|json|webp|png|jpe?g|avif)$", options: .regularExpression) != nil
        else { throw Refus(raison: "chemin refusé") }
        return dir.appendingPathComponent(c)
    }
    private func tache(_ call: CAPPluginCall, _ travail: @escaping () throws -> [String: Any]) {
        fil.async {
            do { call.resolve(try travail()) } catch let r as Refus { call.reject(r.raison) } catch { call.reject(error.localizedDescription) }
        }
    }
    // écrit à côté puis remplace : la version précédente n'est jamais modifiée
    private func remplacer(_ f: URL, _ d: Data) throws {
        try fm.createDirectory(at: f.deletingLastPathComponent(), withIntermediateDirectories: true)
        let tmp = URL(fileURLWithPath: f.path + ".part")
        try d.write(to: tmp)
        if rename(tmp.path, f.path) != 0 { throw Refus(raison: "remplacement") }
    }
    private func hex(_ d: Data) -> String { SHA256.hash(data: d).map { String(format: "%02x", $0) }.joined() }

    @objc func etat(_ call: CAPPluginCall) {
        let base = racine.path
        let servi = controleur?.getServerBasePath() ?? ""
        let retenu = KeyValueStore.standard["serverBasePath", as: String.self] ?? ""
        let nom = { (p: String) -> String in
            let n = URL(fileURLWithPath: p).lastPathComponent
            return self.versionValide(n) != nil && (p.hasPrefix(base) || !p.contains("/")) ? n : "paquet"
        }
        let versions = ((try? fm.contentsOfDirectory(atPath: base)) ?? []).filter { versionValide($0) != nil }
        call.resolve(["servi": servi.hasPrefix(base) ? nom(servi) : "paquet", "retenu": retenu.isEmpty ? "paquet" : nom(retenu), "versions": versions])
    }

    @objc func preparer(_ call: CAPPluginCall) {
        tache(call) {
            let dest = try self.dossier(call, "version")
            try? self.fm.removeItem(at: dest)
            try self.fm.createDirectory(at: self.racine, withIntermediateDirectories: true)
            let tmp = self.racine.appendingPathComponent(dest.lastPathComponent + ".tmp")
            try? self.fm.removeItem(at: tmp)
            let depuis = call.getString("depuis") ?? "paquet"
            let src: URL
            if depuis == "paquet" {
                guard let p = self.paquet else { throw Refus(raison: "paquet absent") }
                src = p
            } else { src = try self.dossier(call, "depuis") }
            guard self.fm.fileExists(atPath: src.appendingPathComponent("index.html").path) else { throw Refus(raison: "version absente") }
            try self.fm.copyItem(at: src, to: tmp) // APFS : copie instantanée, sans place en plus
            try self.fm.moveItem(at: tmp, to: dest)
            return [:]
        }
    }

    @objc func ecrire(_ call: CAPPluginCall) {
        tache(call) {
            let f = try self.fichier(try self.dossier(call, "version"), call.getString("chemin"))
            guard let t = call.getString("texte"), let d = t.data(using: .utf8) else { throw Refus(raison: "texte absent") }
            try self.remplacer(f, d)
            return [:]
        }
    }

    @objc func telecharger(_ call: CAPPluginCall) {
        tache(call) {
            let chemin = call.getString("chemin") ?? ""
            let f = try self.fichier(try self.dossier(call, "version"), chemin)
            let taille = call.getInt("taille") ?? -1
            let sha = call.getString("sha256") ?? ""
            guard taille >= 0, taille <= 8_000_000, let url = URL(string: self.site + chemin) else { throw Refus(raison: "taille refusée") }
            for politique in [URLRequest.CachePolicy.useProtocolCachePolicy, .reloadIgnoringLocalCacheData] {
                var req = URLRequest(url: url, cachePolicy: politique, timeoutInterval: 30)
                req.httpMethod = "GET"
                let fin = DispatchSemaphore(value: 0)
                var recu: Data?
                var code = 0
                URLSession.shared.dataTask(with: req) { d, r, _ in recu = d; code = (r as? HTTPURLResponse)?.statusCode ?? 0; fin.signal() }.resume()
                fin.wait()
                guard code == 200, let d = recu else { throw Refus(raison: "téléchargement \(chemin)") }
                if d.count == taille && self.hex(d) == sha { try self.remplacer(f, d); return [:] }
            }
            throw Refus(raison: "empreinte \(chemin)")
        }
    }

    @objc func activer(_ call: CAPPluginCall) {
        let v = call.getString("version") ?? "paquet"
        let maintenant = call.getBool("maintenant") ?? false
        if v == "paquet" {
            KeyValueStore.standard["serverBasePath"] = nil as String?
            if maintenant, let p = paquet { DispatchQueue.main.async { self.controleur?.setServerBasePath(path: p.path) } }
            call.resolve()
            return
        }
        guard let d = try? dossier(call, "version"), fm.fileExists(atPath: d.appendingPathComponent("index.html").path) else {
            call.reject("version absente"); return
        }
        KeyValueStore.standard["serverBasePath"] = d.path
        if maintenant { DispatchQueue.main.async { self.controleur?.setServerBasePath(path: d.path) } }
        call.resolve()
    }

    /// Geste de retour par balayage : activé partout, sauf sur la carte (déplacement de la carte depuis le bord).
    @objc func gesteRetour(_ call: CAPPluginCall) {
        let actif = call.getBool("actif") ?? true
        DispatchQueue.main.async { self.webView?.allowsBackForwardNavigationGestures = actif; call.resolve() }
    }

    /// Fenêtre native de notation d'Apple. iOS décide seul de l'afficher (3 fois par an au plus) ; les conditions
    /// d'usage sont vérifiées côté interface (natif.js). Aucun lien direct vers la fiche n'est ouvert ici.
    @objc func demanderAvis(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let scene = self.bridge?.viewController?.view.window?.windowScene, scene.activationState == .foregroundActive else { call.resolve(["demande": false]); return }
            if #available(iOS 16.0, *) { AppStore.requestReview(in: scene) } else { SKStoreReviewController.requestReview(in: scene) }
            call.resolve(["demande": true])
        }
    }

    @objc func supprimer(_ call: CAPPluginCall) {
        tache(call) {
            let d = try self.dossier(call, "version")
            let servi = self.controleur.map { c in DispatchQueue.main.sync { c.getServerBasePath() } } ?? ""
            if URL(fileURLWithPath: servi).standardizedFileURL.path == d.standardizedFileURL.path { throw Refus(raison: "version en service") }
            try? self.fm.removeItem(at: d)
            return [:]
        }
    }
}

/// « Se connecter avec Apple » natif (exigé par l'App Store, règle 4.8, puisque Google est proposé).
/// Renvoie le jeton d'identité, que l'appli transmet à Supabase (signInWithIdToken), et le code
/// d'autorisation, qui sert à révoquer l'accès quand l'utilisateur supprime son compte.
@objc(ApplePlugin)
public class ApplePlugin: CAPPlugin, CAPBridgedPlugin, ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    public let identifier = "ApplePlugin"
    public let jsName = "AppleConnexion"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "connecter", returnType: CAPPluginReturnPromise)
    ]
    private var enCours: CAPPluginCall?

    @objc func connecter(_ call: CAPPluginCall) {
        guard let nonce = call.getString("nonce"), nonce.range(of: "^[0-9a-f]{64}$", options: .regularExpression) != nil else {
            call.reject("nonce invalide"); return
        }
        DispatchQueue.main.async {
            if self.enCours != nil { call.reject("déjà en cours"); return }
            self.enCours = call
            let req = ASAuthorizationAppleIDProvider().createRequest()
            req.requestedScopes = [.fullName, .email]
            req.nonce = nonce // empreinte sha256 du nonce, que Supabase vérifie
            let c = ASAuthorizationController(authorizationRequests: [req])
            c.delegate = self
            c.presentationContextProvider = self
            c.performRequests()
        }
    }

    public func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        return bridge?.viewController?.view.window ?? ASPresentationAnchor()
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let call = enCours else { return }
        enCours = nil
        guard let cred = authorization.credential as? ASAuthorizationAppleIDCredential,
              let jeton = cred.identityToken.flatMap({ String(data: $0, encoding: .utf8) }) else {
            call.reject("réponse Apple illisible"); return
        }
        call.resolve([
            "jeton": jeton,
            "code": cred.authorizationCode.flatMap { String(data: $0, encoding: .utf8) } ?? "",
            "prenom": cred.fullName?.givenName ?? "",
            "nom": cred.fullName?.familyName ?? ""
        ])
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        guard let call = enCours else { return }
        enCours = nil
        let annule = (error as? ASAuthorizationError)?.code == .canceled
        call.reject(annule ? "annulé" : error.localizedDescription, annule ? "ANNULE" : "ERREUR")
    }
}
