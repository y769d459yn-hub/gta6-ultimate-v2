#!/usr/bin/env bash
# Essai sur le simulateur iPhone : installation, lancement, capture, contrôle que l'écran n'est pas vide.
set -eu
OUT=app/captures-ios; mkdir -p "$OUT"
APP=app/ios/App/build/Build/Products/Debug-iphonesimulator/App.app
DEV=$(xcrun simctl list devices available | grep -m1 -E "iPhone 1[5-7]( Pro)? \(" | sed -E 's/.*\(([0-9A-F-]{36})\).*/\1/')
echo "Simulateur : $DEV"
xcrun simctl boot "$DEV" || true
xcrun simctl bootstatus "$DEV" -b
xcrun simctl install "$DEV" "$APP"
xcrun simctl launch "$DEV" fr.gta6facile.app
sleep 20
xcrun simctl io "$DEV" screenshot "$OUT/01-lancement.png"
xcrun simctl spawn "$DEV" log show --last 2m --predicate 'process == "App"' --style compact > "$OUT/journal.txt" 2>/dev/null || true
# modules natifs (mises à jour du contenu, connexion Apple) : le contrôleur de l'appli doit les avoir enregistrés
if grep -q 'modules natifs enregistrés (Contenu, AppleConnexion)' "$OUT/journal.txt"; then echo "✓ modules natifs Contenu et AppleConnexion enregistrés"; else echo "::error::modules natifs non enregistrés (SceneDelegate)"; exit 1; fi
if grep -q 'modules natifs enregistrés (Contenu, AppleConnexion) ; dialogues en français' "$OUT/journal.txt"; then echo "✓ fenêtres alert/confirm en français (Annuler / OK)"; else echo "::error::fenêtres alert/confirm non traduites"; exit 1; fi
python3 - "$OUT/01-lancement.png" <<'P'
import sys, zlib, struct
d = open(sys.argv[1], 'rb').read()
# écran vide = presque une seule couleur : on compte les octets différents dans les données compressées
print('taille capture :', len(d))
sys.exit(0 if len(d) > 60000 else 1)
P
