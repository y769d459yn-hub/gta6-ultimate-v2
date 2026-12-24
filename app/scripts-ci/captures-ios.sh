#!/usr/bin/env bash
# Captures des stores sur de vrais simulateurs iOS : l'appli compilée pour le simulateur (même code que l'envoi App Store),
# 6 écrans par format (iPhone 6,9", iPhone 6,3", iPad 13"). Barre d'état 9:41. Pilotage par un test d'interface XCUITest
# séparé (captures-ios/, projet distinct de l'appli) : toucher « Passer » à l'écran de bienvenue, puis liens profonds fr.gta6facile.app://.
set -u
APP=app/ios/App/build/Build/Products/Debug-iphonesimulator/App.app
OUT=$PWD/app/captures-store/ios; mkdir -p "$OUT"; ko=0
brew install xcodegen >/dev/null 2>&1 || { echo "::error::XcodeGen non installé"; exit 1; }
(cd app/scripts-ci/captures-ios && xcodegen generate --quiet) || exit 1
RT=$(xcrun simctl list runtimes available | grep -E '^iOS ' | tail -1 | grep -oE 'com\.apple\.CoreSimulator\.SimRuntime\.[A-Za-z0-9.-]+')
echo "Runtime : $RT"
type_de() { for n in "$@"; do t=$(xcrun simctl list devicetypes | grep -F "$n (com.apple" | head -1 | grep -oE 'com\.apple\.CoreSimulator\.SimDeviceType\.[A-Za-z0-9.-]+'); [ -n "$t" ] && { echo "$t"; return; }; done; }
for spec in "iphone-6.9|1320x2868|iPhone 16 Pro Max;iPhone 17 Pro Max" "iphone-6.3|1206x2622|iPhone 16 Pro;iPhone 17 Pro" "ipad-13|2064x2752|iPad Pro 13-inch (M4);iPad Pro 13-inch (M5)"; do
  IFS='|' read -r nom dim noms <<< "$spec"; IFS=';' read -ra liste <<< "$noms"
  T=$(type_de "${liste[@]}"); [ -z "$T" ] && { echo "::error::$nom : aucun modèle parmi $noms"; ko=1; continue; }
  U=$(xcrun simctl create "capt-$nom" "$T" "$RT"); echo "$nom : $T ($U)"
  xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b >/dev/null
  xcrun simctl status_bar "$U" override --time "9:41" --dataNetwork wifi --wifiMode active --wifiBars 3 --cellularMode active --cellularBars 4 --batteryState charged --batteryLevel 100
  xcrun simctl install "$U" "$APP"; mkdir -p "$OUT/$nom"
  # durée bornée par appareil (perl alarm : pas de « timeout » sur macOS) ; capture de diagnostic toutes les 90 s
  ( i=0; while sleep 90; do i=$((i+1)); xcrun simctl io "$U" screenshot "$OUT/diag-$nom-$i.png" >/dev/null 2>&1; done ) & SURV=$!
  TEST_RUNNER_DOSSIER="$OUT/$nom" perl -e 'alarm shift; exec @ARGV' 720 xcodebuild test -project app/scripts-ci/captures-ios/Captures.xcodeproj -scheme Hote \
    -destination "id=$U" > "$OUT/xcodebuild-$nom.log" 2>&1; echo "xcodebuild $nom : code $?"; kill $SURV 2>/dev/null
  grep -E "capture |bienvenue|error:|Test Case|failed|passed|XCTAssert|Testing started|Build succeeded" "$OUT/xcodebuild-$nom.log" | head -30; tail -5 "$OUT/xcodebuild-$nom.log"
  for f in "$OUT/$nom"/[1-6]-*.png; do w=$(sips -g pixelWidth "$f" | awk '/pixelWidth/{print $2}'); h=$(sips -g pixelHeight "$f" | awk '/pixelHeight/{print $2}'); s=$(wc -c < "$f")
    if [ "${w}x${h}" = "$dim" ] && [ "$s" -gt 60000 ]; then echo "✓ $f ${w}x${h} ($s octets)"; else echo "✗ $f ${w}x${h} ($s octets)"; ko=1; fi; done
  xcrun simctl shutdown "$U"; xcrun simctl delete "$U"
done
exit $ko
