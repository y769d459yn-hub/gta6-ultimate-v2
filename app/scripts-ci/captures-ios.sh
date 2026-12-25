#!/usr/bin/env bash
# Captures des stores sur de vrais simulateurs iOS : l'appli compilée pour le simulateur (même code que l'envoi App Store),
# 6 écrans par format (iPhone 6,9", iPhone 6,3", iPad 13"). Barre d'état 9:41. Pilotage par un test d'interface XCUITest
# séparé (captures-ios/, projet distinct de l'appli) : toucher « Passer » à l'écran de bienvenue, puis liens profonds fr.gta6facile.app://.
set -u
APP=app/ios/App/build/Build/Products/Debug-iphonesimulator/App.app
OUT=$PWD/app/captures-store/ios; mkdir -p "$OUT"; ko=0
# journal horodaté déposé avec les captures ; chaque commande du simulateur est bornée dans le temps
J="$OUT/journal.txt"; jl() { echo "$(date -u +%H:%M:%S) $*" | tee -a "$J"; }
b() { local t=$1; shift; perl -e 'alarm shift; exec @ARGV' "$t" "$@"; local c=$?; [ $c -ne 0 ] && jl "échec ($c) : $*"; return $c; }
xcrun simctl shutdown all >/dev/null 2>&1; jl "simulateurs précédents éteints"
[ -n "${DIAG_WEBKIT:-}" ] && { ( cd app/www && python3 -m http.server 8765 >/dev/null 2>&1 & ); sudo safaridriver --enable >/dev/null 2>&1; ( safaridriver -p 4445 >/dev/null 2>&1 & ); sleep 3; }
brew install xcodegen >/dev/null 2>&1 || { echo "::error::XcodeGen non installé"; exit 1; }
(cd app/scripts-ci/captures-ios && xcodegen generate --quiet) || exit 1
# compilation du test une seule fois, avant de démarrer les simulateurs
DD=/tmp/dd-captures; perl -e 'alarm shift; exec @ARGV' 1200 xcodebuild build-for-testing -project app/scripts-ci/captures-ios/Captures.xcodeproj -scheme Hote \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath "$DD" > "$OUT/build-test.log" 2>&1 || { echo "::error::compilation du test"; tail -20 "$OUT/build-test.log"; exit 1; }
XTR=$(ls "$DD"/Build/Products/*.xctestrun | head -1); jl "Test compilé : $XTR"
RT=$(xcrun simctl list runtimes available | grep -E '^iOS ' | tail -1 | grep -oE 'com\.apple\.CoreSimulator\.SimRuntime\.[A-Za-z0-9.-]+')
echo "Runtime : $RT"
type_de() { for n in "$@"; do t=$(xcrun simctl list devicetypes | grep -F "$n (com.apple" | head -1 | grep -oE 'com\.apple\.CoreSimulator\.SimDeviceType\.[A-Za-z0-9.-]+'); [ -n "$t" ] && { echo "$t"; return; }; done; }
for spec in "iphone-6.9|1320x2868|iPhone 16 Pro Max;iPhone 17 Pro Max" "iphone-6.3|1206x2622|iPhone 16 Pro;iPhone 17 Pro" "ipad-13|2064x2752|iPad Pro 13-inch (M4);iPad Pro 13-inch (M5)"; do
  [ -n "${FORMATS_IOS:-}" ] && [[ " $FORMATS_IOS " != *" ${spec%%|*} "* ]] && continue
  IFS='|' read -r nom dim noms <<< "$spec"; IFS=';' read -ra liste <<< "$noms"
  T=$(type_de "${liste[@]}"); [ -z "$T" ] && { echo "::error::$nom : aucun modèle parmi $noms"; ko=1; continue; }
  jl "$nom : création"; U=$(xcrun simctl create "capt-$nom" "$T" "$RT"); echo "$nom : $T ($U)"
  b 120 xcrun simctl boot "$U"; jl "$nom : démarrage"; b 600 xcrun simctl bootstatus "$U" -b >/dev/null; jl "$nom : démarré"
  for t in 1 2 3; do b 180 xcrun simctl status_bar "$U" override --time "9:41" --dataNetwork wifi --wifiMode active --wifiBars 3 --cellularMode active --cellularBars 4 --batteryState charged --batteryLevel 100 && break; sleep 10; done
  b 300 xcrun simctl install "$U" "$APP"; jl "$nom : appli installée"; mkdir -p "$OUT/$nom"
  # contrôle préalable : l'appli s'ouvre-t-elle seule sur ce simulateur ?
  b 120 xcrun simctl launch "$U" fr.gta6facile.app | tee -a "$J"; sleep 30; b 60 xcrun simctl io "$U" screenshot "$OUT/diag-$nom-lancement.png" >/dev/null 2>&1; jl "$nom : contrôle du lancement fait"
  xcrun simctl spawn "$U" launchctl list 2>/dev/null | grep -i gta6facile || echo "::warning::$nom : processus de l'appli absent 30 s après le lancement"
  xcrun simctl terminate "$U" fr.gta6facile.app 2>/dev/null
  ( i=0; while sleep 90; do i=$((i+1)); xcrun simctl io "$U" screenshot "$OUT/diag-$nom-$i.png" >/dev/null 2>&1; done ) & SURV=$!
  date; TEST_RUNNER_DOSSIER="$OUT/$nom" perl -e 'alarm shift; exec @ARGV' 720 xcodebuild test-without-building -xctestrun "$XTR" \
    -destination "id=$U" > "$OUT/xcodebuild-$nom.log" 2>&1; jl "xcodebuild $nom : code $?"; date; kill $SURV 2>/dev/null
  grep -E "capture |bienvenue|error|Test Case|failed|passed|XCTAssert|Testing started" "$OUT/xcodebuild-$nom.log" | head -30 | tee -a "$J"; tail -8 "$OUT/xcodebuild-$nom.log" | cut -c1-200
  ls -t ~/Library/Logs/DiagnosticReports 2>/dev/null | grep -iE "^App[-_]|gta6" | head -3 | while read c; do echo "plantage : $c"; cp ~/Library/Logs/DiagnosticReports/"$c" "$OUT/" ; done
  for f in "$OUT/$nom"/[1-6]-*.png; do w=$(sips -g pixelWidth "$f" | awk '/pixelWidth/{print $2}'); h=$(sips -g pixelHeight "$f" | awk '/pixelHeight/{print $2}'); s=$(wc -c < "$f")
    if [ "${w}x${h}" = "$dim" ] && [ "$s" -gt 60000 ]; then echo "✓ $f ${w}x${h} ($s octets)"; else echo "✗ $f ${w}x${h} ($s octets)"; ko=1; fi; done
  # diagnostic WebKit des vignettes des collections (Safari du même simulateur, mêmes fichiers que l'appli)
  if [ -n "${DIAG_WEBKIT:-}" ]; then b 300 python3 app/scripts-ci/diag-webkit.py "$U" "$OUT/diag-webkit-$nom.json" 2>&1 | tail -5 | tee -a "$J"; fi
  b 120 xcrun simctl shutdown "$U"; b 120 xcrun simctl delete "$U"; jl "$nom : terminé"
done
exit $ko
