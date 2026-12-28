#!/usr/bin/env bash
# Contrôle d'un paquet Google Play (.aab) avant import dans la Play Console : lecture seule, aucune clé utilisée.
# Usage : verif-aab.sh <fichier.aab> [versionCode attendu]
# Vérifie : signature valide par la clé d'envoi enregistrée (empreinte publique), identifiant de l'appli,
# versionCode supérieur à la dernière version envoyée en test fermé, versionName, SDK minimal inchangé.
set -euo pipefail
AAB="$1"; ATTENDU="${2:-}"
EMPREINTE='1D:E3:DE:01:33:B7:ED:3E:CB:39:4C:74:3F:31:14:35:5F:7F:34:D9:2D:6D:9D:22:EE:82:18:16:A8:C7:3D:35' # clé d'envoi (run 121, 26/12)
PAQUET='fr.gta6facile.app'
DERNIER_CODE=222   # dernière version déposée en test fermé (1.0.0, run 122) : la nouvelle doit être supérieure
MIN_SDK=24
NOM=$(node -p "require('./app/package.json').version" 2>/dev/null || sed -n 's/.*versionName "\(.*\)".*/\1/p' app/android/app/build.gradle)
ok=0; ko=0; v() { if [ "$1" = 1 ]; then echo "✓ $2"; ok=$((ok+1)); else echo "::error::✗ $2"; ko=$((ko+1)); fi; }

test -s "$AAB" || { echo "::error::paquet absent : $AAB"; exit 1; }
echo "paquet : $(du -h "$AAB" | cut -f1)"
# signature
# sans -strict : JDK 21 signale « signed in JarFile but is not signed in JarInputStream » quand META-INF n'est pas en tête
# de l'archive (disposition normale d'un .aab produit par bundletool) ; chaque fichier reste vérifié contre sa signature
jarsigner -verify "$AAB" >/tmp/js.txt 2>&1 || true
if grep -q '^jar verified' /tmp/js.txt && ! grep -qiE 'unsigned entries|not signed by|has been modified|digest error|SecurityException' /tmp/js.txt; then
  v 1 "signature valide : tous les fichiers du paquet signés et intacts (jarsigner)"; else head -20 /tmp/js.txt; v 0 "signature invalide"; fi
emp=$(keytool -printcert -jarfile "$AAB" | sed -n 's/.*SHA256: *//p; s/.*SHA-256: *//p' | head -1 | tr -d ' ')
[ "$emp" = "$EMPREINTE" ] && v 1 "signé par la clé d'envoi enregistrée dans la Play Console" || v 0 "empreinte inattendue : $emp"
# manifeste
curl -sSfL -o /tmp/bundletool.jar https://github.com/google/bundletool/releases/download/1.18.1/bundletool-all-1.18.1.jar
bt() { java -jar /tmp/bundletool.jar dump manifest --bundle "$AAB" --xpath "$1" 2>/dev/null | tr -d '\r\n'; }
pk=$(bt /manifest/@package); vc=$(bt /manifest/@android:versionCode); vn=$(bt /manifest/@android:versionName)
ms=$(bt /manifest/uses-sdk/@android:minSdkVersion); ts=$(bt /manifest/uses-sdk/@android:targetSdkVersion)
echo "identifiant $pk · versionCode $vc · versionName $vn · SDK minimal $ms · SDK cible $ts"
[ "$pk" = "$PAQUET" ] && v 1 "même identifiant que la version en test ($PAQUET)" || v 0 "identifiant différent : $pk"
[ -n "$vc" ] && [ "$vc" -gt "$DERNIER_CODE" ] && v 1 "versionCode $vc > $DERNIER_CODE (mise à jour acceptée par Google Play)" || v 0 "versionCode $vc non supérieur à $DERNIER_CODE"
[ -z "$ATTENDU" ] || { [ "$vc" = "$ATTENDU" ] && v 1 "versionCode attendu ($ATTENDU)" || v 0 "versionCode $vc au lieu de $ATTENDU"; }
[ "$vn" = "$NOM" ] && v 1 "versionName $vn" || v 0 "versionName $vn au lieu de $NOM"
[ "$ms" = "$MIN_SDK" ] && v 1 "SDK minimal inchangé ($MIN_SDK) : aucun testeur exclu" || v 0 "SDK minimal $ms au lieu de $MIN_SDK"
perm=$(java -jar /tmp/bundletool.jar dump manifest --bundle "$AAB" 2>/dev/null | grep -o 'android:name="android.permission[^"]*"' | sort -u | sed 's/android:name=//' | tr '\n' ' ')
echo "autorisations : $perm"
echo "bilan : $ok ✓, $ko ✗"; [ "$ko" = 0 ]
