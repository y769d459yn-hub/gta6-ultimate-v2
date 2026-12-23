package fr.gta6facile.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import com.getcapacitor.ProcessedRoute;
import com.getcapacitor.RouteProcessor;
import java.io.File;

/**
 * Contenu servi par l'appli : chaque fichier est lu dans la version téléchargée s'il y a été remplacé,
 * sinon dans le contenu livré avec l'appli (assets « public »). Une version ne contient donc que les
 * fichiers changés : quelques Mo au lieu d'une copie complète de 100 Mo.
 * Une nouvelle version de l'appli (store) repart toujours de son propre contenu.
 */
public final class Superposition implements RouteProcessor {

    static final String PREFS = "GTA6Contenu";
    private static Superposition instance;
    private final Context ctx;
    private volatile File dossier; // version servie, ou null : contenu livré seulement

    private Superposition(Context c) {
        ctx = c.getApplicationContext();
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String v = p.getString("version", "");
        if (!v.isEmpty() && binaire().equals(p.getString("binaire", "")) && ContenuPlugin.versionValide(v)) {
            File d = new File(racine(ctx), v);
            if (new File(d, ContenuPlugin.MARQUE).isFile()) dossier = d;
        }
        if (dossier == null && !v.isEmpty()) p.edit().putString("version", "").apply();
    }

    static synchronized Superposition de(Context c) {
        if (instance == null) instance = new Superposition(c);
        return instance;
    }

    static File racine(Context c) { return new File(c.getFilesDir(), "contenu"); }

    String binaire() {
        try {
            PackageInfo i = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0);
            return i.lastUpdateTime + "/" + i.versionName;
        } catch (Exception e) { return "?"; }
    }

    File servi() { return dossier; }

    void servir(File d) { dossier = d; }

    /** version choisie pour les prochains démarrages (null : contenu livré) */
    void retenir(String version) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString("version", version == null ? "" : version).putString("binaire", binaire()).apply();
    }

    String retenu() {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        return binaire().equals(p.getString("binaire", "")) ? p.getString("version", "") : "";
    }

    @Override
    public ProcessedRoute process(String basePath, String path) {
        ProcessedRoute r = new ProcessedRoute();
        File d = dossier;
        if (path != null && d != null && !path.contains("..") && !path.startsWith("/_capacitor_")) {
            File f = new File(d, path);
            if (f.isFile()) { r.setPath(f.getPath()); r.setAsset(false); return r; }
        }
        if (path != null && path.startsWith("/_capacitor_")) { r.setPath(path); r.setAsset(false); return r; }
        r.setPath("public" + path);
        r.setAsset(true);
        r.setIgnoreAssetPath(true);
        return r;
    }
}
