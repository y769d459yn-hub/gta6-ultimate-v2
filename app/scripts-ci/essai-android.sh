#!/usr/bin/env bash
# Essai de l'APK sur l'émulateur : lancement, navigation dans plusieurs pages, captures et erreurs JavaScript.
# Chaque étape est bornée (timeout) : un émulateur figé fait échouer l'essai au lieu de bloquer 20 minutes.
set -u
OUT=app/captures-android; mkdir -p "$OUT"
APK=app/android/app/build/outputs/apk/debug/app-debug.apk
adb install -r "$APK"
adb logcat -c
(adb logcat -v time > /tmp/logcat-live.txt 2>&1 &)
adb shell am start -W -n fr.gta6facile.app/.MainActivity
for i in $(seq 1 25); do sleep 2; echo "[diag $(date +%T)] qemu=$(pidof qemu-system-x86_64 || echo MORT) adb=$(timeout 5 adb get-state 2>&1) guest=$(timeout 5 adb shell "grep MemAvailable /proc/meminfo" 2>&1 | tr -s ' ') hote=$(free -m | awk '/Mem/{print $7}')Mo"; done
sudo dmesg 2>/dev/null | tail -15; ls -la /tmp/android-runner/ 2>/dev/null; grep -iE "lowmemorykiller|lmkd|am_kill|FATAL|Fatal signal" /tmp/logcat-live.txt | tail -20; tail -8 /tmp/logcat-live.txt
adb exec-out screencap -p > "$OUT/01-lancement.png"; echo "screencap=$?"
timeout 300 npm i --no-save --no-audit --no-fund --prefix /tmp/pw playwright@1.49.1 >/dev/null 2>&1
NODE_PATH=/tmp/pw/node_modules timeout 720 node app/scripts-ci/essai-android.cjs "$OUT"; r=$?
timeout 60 adb logcat -d | grep -E "Capacitor/Console|chromium.*(Uncaught|ERROR)|AndroidRuntime" > "$OUT/journal.txt" || true
grep -E "AndroidRuntime.*FATAL" "$OUT/journal.txt" && { echo "::error::L'appli s'est arrêtée (plantage)"; exit 1; }
# captures des stores (tâche « captures » uniquement) : vraie appli, rendu de l'émulateur
if [ "${CAPTURES_STORE:-}" = 1 ]; then NODE_PATH=/tmp/pw/node_modules timeout 900 node app/scripts-ci/captures-android.cjs app/captures-store/android || r=1; fi
exit $r
