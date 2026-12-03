package fr.gta6facile.app;

import android.app.Activity;
import android.content.SharedPreferences;
import android.content.res.AssetManager;
import android.system.Os;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Pattern;

/**
 * Mises à jour du CONTENU de l'appli (pages, données, images), jamais du code.
 * Chaque version est un dossier complet « contenu/vAAAAMMJJhhmmss » : copie des fichiers livrés avec l'appli
 * (ou liens vers la version précédente), puis remplacement des seuls fichiers changés, vérifiés.
 * L'appli est ensuite servie depuis ce dossier (mécanisme officiel de Capacitor : serverBasePath).
 * Une nouvelle version de l'appli sur le store efface ce choix (Capacitor, isNewBinary).
 */
@CapacitorPlugin(name = "Contenu")
public class ContenuPlugin extends Plugin {

    private static final Pattern VERSION = Pattern.compile("^v[0-9]{14}$");
    private static final Pattern CHEMIN = Pattern.compile("^(?:[a-z0-9-]+/)*[a-z0-9._-]+\\.(?:html|json|webp|png|jpe?g|avif)$");
    private static final String SITE = "https://gta6facile.fr/";
    private static final String PREFS = com.getcapacitor.plugin.WebView.WEBVIEW_PREFS_NAME;
    private static final String CLE = com.getcapacitor.plugin.WebView.CAP_SERVER_PATH;
    private final ExecutorService fil = Executors.newSingleThreadExecutor();

    private File racine() { return new File(getContext().getFilesDir(), "contenu"); }

    private File dossier(PluginCall call, String cle) throws IOException {
        String v = call.getString(cle, "");
        if (!VERSION.matcher(v).matches()) throw new IOException("version invalide");
        return new File(racine(), v);
    }

    private File fichier(File dir, String chemin) throws IOException {
        if (chemin == null || !CHEMIN.matcher(chemin).matches() || chemin.startsWith("assets/")) throw new IOException("chemin refusé");
        return new File(dir, chemin);
    }

    private void tache(PluginCall call, Travail t) {
        fil.execute(() -> {
            try { call.resolve(t.faire()); } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
        });
    }

    interface Travail { JSObject faire() throws Exception; }

    // ---------- état : dossier servi, dossier retenu au prochain démarrage, versions présentes ----------
    @PluginMethod
    public void etat(PluginCall call) {
        JSObject r = new JSObject();
        String servi = getBridge().getServerBasePath();
        r.put("servi", servi != null && servi.startsWith(racine().getPath()) ? new File(servi).getName() : "paquet");
        String p = getContext().getSharedPreferences(PREFS, Activity.MODE_PRIVATE).getString(CLE, "");
        r.put("retenu", p != null && p.startsWith(racine().getPath()) ? new File(p).getName() : "paquet");
        com.getcapacitor.JSArray l = new com.getcapacitor.JSArray();
        String[] noms = racine().list();
        if (noms != null) for (String n : noms) if (VERSION.matcher(n).matches()) l.put(n);
        r.put("versions", l);
        call.resolve(r);
    }

    // ---------- nouvelle version : copie de l'appli livrée, ou liens vers une version existante ----------
    @PluginMethod
    public void preparer(PluginCall call) {
        tache(call, () -> {
            File dest = dossier(call, "version");
            effacer(dest);
            String depuis = call.getString("depuis", "paquet");
            File tmp = new File(racine(), dest.getName() + ".tmp");
            effacer(tmp);
            if ("paquet".equals(depuis)) copierAssets(getContext().getAssets(), "public", tmp);
            else { File src = dossier(call, "depuis"); if (!new File(src, "index.html").exists()) throw new IOException("version absente"); lier(src, tmp); }
            if (!new File(tmp, "index.html").exists()) throw new IOException("copie incomplète");
            if (!tmp.renameTo(dest)) throw new IOException("renommage");
            return new JSObject();
        });
    }

    // ---------- écriture d'un fichier texte (page ou donnée déjà vérifiée par l'appli) ----------
    @PluginMethod
    public void ecrire(PluginCall call) {
        tache(call, () -> {
            File f = fichier(dossier(call, "version"), call.getString("chemin"));
            String t = call.getString("texte");
            if (t == null) throw new IOException("texte absent");
            remplacer(f, t.getBytes(StandardCharsets.UTF_8));
            return new JSObject();
        });
    }

    // ---------- téléchargement d'une image du site, taille et empreinte vérifiées ----------
    @PluginMethod
    public void telecharger(PluginCall call) {
        tache(call, () -> {
            String chemin = call.getString("chemin");
            File f = fichier(dossier(call, "version"), chemin);
            int taille = call.getInt("taille", -1);
            String sha = call.getString("sha256", "");
            if (taille < 0 || taille > 8_000_000) throw new IOException("taille refusée");
            for (int essai = 0; essai < 2; essai++) {
                HttpURLConnection c = (HttpURLConnection) new URL(SITE + chemin).openConnection();
                c.setConnectTimeout(15000); c.setReadTimeout(30000);
                if (essai > 0) c.setUseCaches(false);
                try {
                    if (c.getResponseCode() != 200) throw new IOException("téléchargement " + chemin);
                    byte[] b = lire(c.getInputStream(), taille);
                    if (b.length == taille && hex(MessageDigest.getInstance("SHA-256").digest(b)).equals(sha)) { remplacer(f, b); return new JSObject(); }
                } finally { c.disconnect(); }
            }
            throw new IOException("empreinte " + chemin);
        });
    }

    // ---------- choix du contenu servi : « paquet » (livré avec l'appli) ou une version ----------
    @PluginMethod
    public void activer(PluginCall call) {
        try {
            String v = call.getString("version", "paquet");
            boolean maintenant = Boolean.TRUE.equals(call.getBoolean("maintenant", false));
            SharedPreferences.Editor ed = getContext().getSharedPreferences(PREFS, Activity.MODE_PRIVATE).edit();
            if ("paquet".equals(v)) {
                ed.putString(CLE, "").apply();
                if (maintenant) getBridge().setServerAssetPath("public");
            } else {
                File d = dossier(call, "version");
                if (!new File(d, "index.html").exists()) throw new IOException("version absente");
                ed.putString(CLE, d.getPath()).apply();
                if (maintenant) getBridge().setServerBasePath(d.getPath());
            }
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    @PluginMethod
    public void supprimer(PluginCall call) {
        tache(call, () -> {
            File d = dossier(call, "version");
            String servi = getBridge().getServerBasePath();
            if (d.getPath().equals(servi)) throw new IOException("version en service");
            effacer(d);
            return new JSObject();
        });
    }

    // ---------- outils ----------
    private static void copierAssets(AssetManager am, String src, File dest) throws IOException {
        String[] enfants = am.list(src);
        if (enfants != null && enfants.length > 0) {
            if (!dest.isDirectory() && !dest.mkdirs()) throw new IOException("dossier");
            for (String e : enfants) copierAssets(am, src + "/" + e, new File(dest, e));
        } else {
            try (InputStream in = am.open(src); OutputStream out = new FileOutputStream(dest)) {
                byte[] buf = new byte[65536]; int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            }
        }
    }

    // liens « durs » : les fichiers inchangés ne prennent pas de place en plus
    private static void lier(File src, File dest) throws IOException {
        if (src.isDirectory()) {
            if (!dest.mkdirs() && !dest.isDirectory()) throw new IOException("dossier");
            String[] l = src.list();
            if (l != null) for (String e : l) lier(new File(src, e), new File(dest, e));
        } else {
            try { Os.link(src.getPath(), dest.getPath()); }
            catch (Exception e) {
                try (InputStream in = new java.io.FileInputStream(src); OutputStream out = new FileOutputStream(dest)) {
                    byte[] buf = new byte[65536]; int n;
                    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                }
            }
        }
    }

    // écrit à côté puis remplace : le fichier lié d'une autre version n'est jamais modifié
    private static void remplacer(File f, byte[] b) throws IOException {
        File p = f.getParentFile();
        if (p != null && !p.isDirectory() && !p.mkdirs()) throw new IOException("dossier");
        File tmp = new File(f.getPath() + ".part");
        try (OutputStream out = new FileOutputStream(tmp)) { out.write(b); }
        try { Os.rename(tmp.getPath(), f.getPath()); } catch (Exception e) { throw new IOException("remplacement"); }
    }

    private static byte[] lire(InputStream in, int max) throws IOException {
        java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(Math.max(max, 1024));
        byte[] buf = new byte[65536]; int n;
        while ((n = in.read(buf)) > 0) { o.write(buf, 0, n); if (o.size() > max) break; }
        in.close();
        return o.toByteArray();
    }

    private static String hex(byte[] b) {
        StringBuilder s = new StringBuilder();
        for (byte x : b) s.append(String.format("%02x", x));
        return s.toString();
    }

    private static void effacer(File f) {
        if (f.isDirectory()) { File[] l = f.listFiles(); if (l != null) for (File e : l) effacer(e); }
        f.delete();
    }
}
