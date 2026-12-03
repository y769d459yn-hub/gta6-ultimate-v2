import Foundation
import Capacitor
import StoreKit

/// Premium (suppression des publicités) : achat unique, non consommable, sans abonnement (StoreKit 2).
/// Le droit est relu à chaque démarrage dans Transaction.currentEntitlements : il revient seul après une
/// réinstallation ou sur un autre appareil du même compte Apple. « Restaurer » force la synchronisation (AppStore.sync).
@objc(AchatsPlugin)
public class AchatsPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AchatsPlugin"
    public let jsName = "Achats"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "produit", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "acheter", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "droits", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restaurer", returnType: CAPPluginReturnPromise),
    ]
    static let produitId = "fr.gta6facile.app.premium"
    private var ecoute: Task<Void, Never>?

    override public func load() {
        // achats terminés hors de l'appli (approbation parentale, achat en attente, remboursement)
        ecoute = Task.detached { [weak self] in
            for await r in Transaction.updates {
                if case .verified(let t) = r { await t.finish() }
                let p = await AchatsPlugin.estPremium()
                self?.notifyListeners("premium", data: ["premium": p])
            }
        }
    }

    deinit { ecoute?.cancel() }

    static func estPremium() async -> Bool {
        for await r in Transaction.currentEntitlements {
            if case .verified(let t) = r, t.productID == produitId, t.revocationDate == nil { return true }
        }
        return false
    }

    private func charger() async throws -> Product? {
        try await Product.products(for: [AchatsPlugin.produitId]).first
    }

    @objc func produit(_ call: CAPPluginCall) {
        Task {
            do {
                guard let p = try await charger() else { call.reject("Produit indisponible", "ABSENT"); return }
                call.resolve(["id": p.id, "prix": p.displayPrice, "titre": p.displayName])
            } catch { call.reject(error.localizedDescription, "ERREUR") }
        }
    }

    @objc func acheter(_ call: CAPPluginCall) {
        Task {
            do {
                guard let p = try await charger() else { call.reject("Produit indisponible", "ABSENT"); return }
                switch try await p.purchase() {
                case .success(let v):
                    guard case .verified(let t) = v else { call.reject("Achat non vérifié", "NON_VERIFIE"); return }
                    await t.finish()
                    call.resolve(["premium": true])
                case .userCancelled:
                    call.reject("Achat annulé", "ANNULE")
                case .pending:
                    call.resolve(["premium": false, "enAttente": true])
                @unknown default:
                    call.reject("Résultat inconnu", "ERREUR")
                }
            } catch { call.reject(error.localizedDescription, "ERREUR") }
        }
    }

    @objc func droits(_ call: CAPPluginCall) {
        Task { call.resolve(["premium": await AchatsPlugin.estPremium()]) }
    }

    @objc func restaurer(_ call: CAPPluginCall) {
        Task {
            do { try await AppStore.sync() } catch {
                // annulé ou hors connexion : on renvoie quand même l'état connu
            }
            call.resolve(["premium": await AchatsPlugin.estPremium()])
        }
    }
}
