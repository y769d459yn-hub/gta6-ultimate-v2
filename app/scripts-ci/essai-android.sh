#!/usr/bin/env bash
# Essai de l'APK sur l'émulateur : lancement, navigation dans plusieurs pages, captures et erreurs JavaScript.
set -u
OUT=app/captures-android; mkdir -p "$OUT"
APK=app/android/app/build/outputs/apk/debug/app-debug.apk
adb install -r "$APK"
adb logcat -c
adb shell am start -W -n fr.gta6facile.app/.MainActivity
sleep 15
adb exec-out screencap -p > "$OUT/01-lancement.png"
npm i --no-save --no-audit --no-fund --prefix /tmp/pw playwright@1.49.1 >/dev/null 2>&1
NODE_PATH=/tmp/pw/node_modules node app/scripts-ci/essai-android.cjs "$OUT"; r=$?
adb logcat -d | grep -E "Capacitor/Console|chromium.*(Uncaught|ERROR)|AndroidRuntime" > "$OUT/journal.txt" || true
grep -E "AndroidRuntime.*FATAL" "$OUT/journal.txt" && { echo "::error::L'appli s'est arrêtée (plantage)"; exit 1; }
exit $r
