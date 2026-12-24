#!/usr/bin/env bash
# Captures des stores sur de vrais simulateurs iOS : l'appli compilée pour le simulateur (même code que l'envoi App Store),
# 6 écrans par format (iPhone 6,9", iPhone 6,3", iPad 13"). Barre d'état 9:41. L'écran de bienvenue est passé par un vrai
# toucher sur « Passer » (idb), puis la navigation se fait par les liens profonds de l'appli (fr.gta6facile.app://).
set -u
APP=app/ios/App/build/Build/Products/Debug-iphonesimulator/App.app
OUT=app/captures-store/ios; mkdir -p "$OUT"; ko=0
brew tap facebook/fb >/dev/null 2>&1; brew install idb-companion >/dev/null 2>&1 || echo "::warning::idb-companion non installé"
python3 -m pip install --quiet --break-system-packages fb-idb >/dev/null 2>&1 || python3 -m pip install --quiet fb-idb >/dev/null 2>&1
RT=$(xcrun simctl list runtimes available | grep -E '^iOS ' | tail -1 | grep -oE 'com\.apple\.CoreSimulator\.SimRuntime\.[A-Za-z0-9.-]+')
echo "Runtime : $RT"
type_de() { for n in "$@"; do t=$(xcrun simctl list devicetypes | grep -F "$n (com.apple" | head -1 | grep -oE 'com\.apple\.CoreSimulator\.SimDeviceType\.[A-Za-z0-9.-]+'); [ -n "$t" ] && { echo "$t"; return; }; done; }
ROUTES="2-carte|carte/index.html 3-missions|index.html#/missions 4-collections|index.html#/collections 5-astuces|index.html#/astuces 6-profil|index.html#/profil"
for spec in "iphone-6.9|1320x2868|iPhone 16 Pro Max;iPhone 17 Pro Max" "iphone-6.3|1206x2622|iPhone 16 Pro;iPhone 17 Pro" "ipad-13|2064x2752|iPad Pro 13-inch (M4);iPad Pro 13-inch (M5)"; do
  IFS='|' read -r nom dim noms <<< "$spec"; IFS=';' read -ra liste <<< "$noms"
  T=$(type_de "${liste[@]}"); [ -z "$T" ] && { echo "::error::$nom : aucun modèle parmi $noms"; ko=1; continue; }
  U=$(xcrun simctl create "capt-$nom" "$T" "$RT"); echo "$nom : $T ($U)"
  xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b >/dev/null
  xcrun simctl status_bar "$U" override --time "9:41" --dataNetwork wifi --wifiMode active --wifiBars 3 --cellularMode active --cellularBars 4 --batteryState charged --batteryLevel 100
  xcrun simctl install "$U" "$APP"; xcrun simctl launch "$U" fr.gta6facile.app >/dev/null; sleep 25
  mkdir -p "$OUT/$nom"
  # écran de bienvenue : toucher « Passer » à l'endroit indiqué par l'accessibilité de l'appli
  if idb ui describe-all --udid "$U" --json > /tmp/ax.json 2>/dev/null; then
    xy=$(python3 - <<'P'
import json
try: d = json.load(open('/tmp/ax.json'))
except Exception: d = []
for e in d:
    if (e.get('AXLabel') or '').strip() == 'Passer':
        f = e['frame']; print(int(f['x'] + f['width'] / 2), int(f['y'] + f['height'] / 2)); break
P
)
    if [ -n "$xy" ]; then idb ui tap --udid "$U" $xy; echo "bienvenue passée ($xy)"; sleep 5; else echo "::warning::$nom : bouton « Passer » non trouvé"; xcrun simctl io "$U" screenshot "$OUT/$nom/0-bienvenue.png" >/dev/null 2>&1; fi
  else echo "::warning::idb indisponible"; fi
  xcrun simctl io "$U" screenshot "$OUT/$nom/1-accueil.png" >/dev/null 2>&1
  for r in $ROUTES; do n=${r%%|*}; u=${r#*|}; xcrun simctl openurl "$U" "fr.gta6facile.app://$u"; [ "$n" = 2-carte ] && sleep 10 || sleep 6; xcrun simctl io "$U" screenshot "$OUT/$nom/$n.png" >/dev/null 2>&1; done
  for f in "$OUT/$nom"/[1-6]-*.png; do w=$(sips -g pixelWidth "$f" | awk '/pixelWidth/{print $2}'); h=$(sips -g pixelHeight "$f" | awk '/pixelHeight/{print $2}'); s=$(wc -c < "$f")
    if [ "${w}x${h}" = "$dim" ] && [ "$s" -gt 60000 ]; then echo "✓ $f ${w}x${h} ($s octets)"; else echo "✗ $f ${w}x${h} ($s octets)"; ko=1; fi; done
  xcrun simctl shutdown "$U"; xcrun simctl delete "$U"
done
exit $ko
