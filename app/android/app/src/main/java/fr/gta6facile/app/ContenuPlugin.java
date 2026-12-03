package fr.gta6facile.app;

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
 * Chaque version est un dossier « contenu/vAAAAMMJJhhmmss » qui ne contient que les fichiers changés
 * (plus des liens vers ceux de la version précédente). Superposition sert chaque fichier depuis ce dossier
 * s'il y est, sinon depuis le contenu livré avec l'appli. Une nouvelle version sur le store efface ce choix.
 */
@CapacitorPlugin(name = "Contenu")
public class ContenuPlugin extends Plugin {

    private static final Pattern VERSION = Pattern.compile("^v[0-9]{14}$");
    static final String MARQUE = ".version";
    static boolean versionValide(String v) { return v != null && VERSION.matcher(v).matches(); }
    private static final Pattern CHEMIN = Pattern.compile("^(?:[a-z0-9-]+/)*[a-z0-9._-]+\\.(?:html|json|webp|png|jpe?g|avif)$");
    private static final String SITE = "https://gta6facile.fr/";
    private final ExecutorService fil = Executors.newSingleThreadExecutor();

    private File racine() { return Superposition.racine(getContext()); }
    private Superposition sup() { return Superposition.de(getContext()); }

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

    // ---------- état : version servie, version retenue au prochain démarrage, versions présentes ----------
    @PluginMethod
    public void etat(PluginCall call) {
        JSObject r = new JSObject();
        File d = sup().servi();
        r.put("servi", d == null ? "paquet" : d.getName());
        String p = sup().retenu();
        r.put("retenu", p.isEmpty() ? "paquet" : p);
        com.getcapacitor.JSArray l = new com.getcapacitor.JSArray();
        String[] noms = racine().list();
        JSObject tailles = new JSObject();
        if (noms != null) for (String n : noms) if (VERSION.matcher(n).matches()) { l.put(n); tailles.put(n, taille(new File(racine(), n))); }
        r.put("versions", l);
        r.put("octets", tailles);
        call.resolve(r);
    }

    // ---------- nouvelle version : vide (seuls les fichiers changés y seront écrits), ou liens vers une version existante ----------
    @PluginMethod
    public void preparer(PluginCall call) {
        tache(call, () -> {
            File dest = dossier(call, "version");
            File servi = sup().servi();
            if (servi != null && servi.getPath().equals(dest.getPath())) throw new IOException("version en service");
            effacer(dest);
            String depuis = call.getString("depuis", "paquet");
            File tmp = new File(racine(), dest.getName() + ".tmp");
            effacer(tmp);
            if ("paquet".equals(depuis)) { if (!tmp.mkdirs()) throw new IOException("dossier"); }
            else { File src = dossier(call, "depuis"); if (!new File(src, MARQUE).isFile()) throw new IOException("version absente"); lier(src, tmp); }
            remplacer(new File(tmp, MARQUE), dest.getName().getBytes(StandardCharsets.UTF_8));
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
            File d = null;
            if (!"paquet".equals(v)) {
                d = dossier(call, "version");
                if (!new File(d, MARQUE).isFile()) throw new IOException("version absente");
            }
            sup().retenir(d == null ? null : d.getName());
            if (maintenant) { sup().servir(d); getBridge().reload(); }
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    @PluginMethod
    public void supprimer(PluginCall call) {
        tache(call, () -> {
            File d = dossier(call, "version");
            File servi = sup().servi();
            if (servi != null && d.getPath().equals(servi.getPath())) throw new IOException("version en service");
            effacer(d);
            return new JSObject();
        });
    }

    // ---------- outils ----------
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

    private static long taille(File f) {
        if (!f.isDirectory()) return f.length();
        long t = 0; File[] l = f.listFiles();
        if (l != null) for (File e : l) t += taille(e);
        return t;
    }

    private static void effacer(File f) {
        if (f.isDirectory()) { File[] l = f.listFiles(); if (l != null) for (File e : l) effacer(e); }
        f.delete();
    }
}
