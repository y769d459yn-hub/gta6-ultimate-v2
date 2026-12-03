package fr.gta6facile.app;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Premium (suppression des publicités) : achat unique, non consommable, sans abonnement (Google Play Billing).
 * Le droit est relu à chaque démarrage (queryPurchasesAsync) : il revient seul après une réinstallation
 * ou sur un autre appareil du même compte Google. Chaque achat est confirmé (acknowledge), sinon Google le rembourse.
 */
@CapacitorPlugin(name = "Achats")
public class AchatsPlugin extends Plugin {
    static final String PRODUIT = "premium";
    private BillingClient client;
    private PluginCall enCours;
    private final List<Runnable> enAttente = new ArrayList<>();
    private boolean connexion;

    @Override
    public void load() {
        client = BillingClient.newBuilder(getContext())
            .setListener(this::surAchats)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .build();
    }

    @Override
    protected void handleOnDestroy() {
        if (client != null) client.endConnection();
    }

    /** exécute la suite une fois connecté au Play Store */
    private synchronized void pret(Runnable suite, PluginCall call) {
        if (client.isReady()) { suite.run(); return; }
        enAttente.add(suite);
        if (connexion) return;
        connexion = true;
        client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) {
                List<Runnable> l;
                synchronized (AchatsPlugin.this) { connexion = false; l = new ArrayList<>(enAttente); enAttente.clear(); }
                if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) for (Runnable x : l) x.run();
                else if (call != null) call.reject("Play Store indisponible (" + r.getResponseCode() + ")", "INDISPONIBLE");
            }
            @Override public void onBillingServiceDisconnected() {
                synchronized (AchatsPlugin.this) { connexion = false; }
            }
        });
    }

    private boolean valide(Purchase p) {
        return p.getProducts().contains(PRODUIT) && p.getPurchaseState() == Purchase.PurchaseState.PURCHASED;
    }

    private void confirmer(Purchase p) {
        if (p.isAcknowledged()) return;
        client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), r -> {});
    }

    private void lireDroits(PluginCall call) {
        pret(() -> client.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
            (r, achats) -> {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) { call.reject("Lecture impossible (" + r.getResponseCode() + ")", "ERREUR"); return; }
                boolean premium = false;
                for (Purchase p : achats) if (valide(p)) { premium = true; confirmer(p); }
                JSObject o = new JSObject(); o.put("premium", premium); call.resolve(o);
            }), call);
    }

    private void details(PluginCall call, java.util.function.Consumer<ProductDetails> suite) {
        QueryProductDetailsParams q = QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(
            QueryProductDetailsParams.Product.newBuilder().setProductId(PRODUIT).setProductType(BillingClient.ProductType.INAPP).build())).build();
        pret(() -> client.queryProductDetailsAsync(q, (r, res) -> {
            List<ProductDetails> l = res.getProductDetailsList();
            if (r.getResponseCode() != BillingClient.BillingResponseCode.OK || l == null || l.isEmpty()) { call.reject("Produit indisponible", "ABSENT"); return; }
            suite.accept(l.get(0));
        }), call);
    }

    @PluginMethod
    public void produit(PluginCall call) {
        details(call, d -> {
            JSObject o = new JSObject();
            o.put("id", d.getProductId()); o.put("titre", d.getName());
            ProductDetails.OneTimePurchaseOfferDetails x = d.getOneTimePurchaseOfferDetails();
            o.put("prix", x != null ? x.getFormattedPrice() : "");
            call.resolve(o);
        });
    }

    @PluginMethod
    public void acheter(PluginCall call) {
        details(call, d -> {
            BillingFlowParams f = BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(
                BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build())).build();
            getActivity().runOnUiThread(() -> {
                enCours = call;
                BillingResult r = client.launchBillingFlow(getActivity(), f);
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) { enCours = null; call.reject("Achat impossible (" + r.getResponseCode() + ")", "ERREUR"); }
            });
        });
    }

    private void surAchats(BillingResult r, List<Purchase> achats) {
        PluginCall call = enCours; enCours = null;
        int code = r.getResponseCode();
        boolean premium = false, attente = false;
        if (achats != null) for (Purchase p : achats) {
            if (!p.getProducts().contains(PRODUIT)) continue;
            if (valide(p)) { premium = true; confirmer(p); }
            else if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) attente = true;
        }
        if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) premium = true;
        JSObject o = new JSObject(); o.put("premium", premium);
        // seulement un achat validé : une annulation ne doit jamais retirer un Premium déjà acquis
        if (premium) notifyListeners("premium", o);
        if (call == null) return;
        if (premium || attente) { o.put("enAttente", attente && !premium); call.resolve(o); }
        else if (code == BillingClient.BillingResponseCode.USER_CANCELED) call.reject("Achat annulé", "ANNULE");
        else call.reject("Achat non abouti (" + code + ")", "ERREUR");
    }

    @PluginMethod
    public void droits(PluginCall call) { lireDroits(call); }

    @PluginMethod
    public void restaurer(PluginCall call) { lireDroits(call); }
}
