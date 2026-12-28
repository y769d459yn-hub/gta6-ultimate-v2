#!/usr/bin/env bash
# Suivi de l'avertissement Apple ITMS-90725 (rapports/appli/publication/SUIVI-ITMS-90725.md) : informatif, ne bloque rien
# et ne change pas le Xcode utilisé. À partir d'avril 2027, Apple exige le SDK iOS 27 (Xcode 27) pour tout envoi.
# SDK du Xcode retenu par la CI (le plus récent des Xcode 26, comme les étapes « Choisir le Xcode »), même si la sélection vient après
x=$(ls -d /Applications/Xcode_26*.app 2>/dev/null | sort -V | tail -1); [ -n "$x" ] && export DEVELOPER_DIR="$x/Contents/Developer"
sdk=$(xcrun --sdk iphoneos --show-sdk-version 2>/dev/null || echo '?')
x27=$(ls -d /Applications/Xcode_27*.app 2>/dev/null | xargs -n1 basename 2>/dev/null | tr '\n' ' ')
case "$sdk" in 27*|28*|29*) echo "ITMS-90725 : SDK iOS $sdk, conforme à l'exigence d'avril 2027"; exit 0;; esac
echo "::warning title=Apple ITMS-90725 (Xcode 27)::compilé avec le SDK iOS $sdk ; à partir d'avril 2027, Apple refuse les envois qui ne sont pas compilés avec le SDK iOS 27 (Xcode 27). Xcode 27 sur cette machine : ${x27:-aucun}. Suivi : rapports/appli/publication/SUIVI-ITMS-90725.md"
