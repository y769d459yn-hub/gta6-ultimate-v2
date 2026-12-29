// Visuel App Store n° 10 « Garages et propriétés » (iPhone 6,9" 1320 × 2868, iPad 13" 2064 × 2752), même gabarit que les
// 8 visuels 1.0.2 (app/store/aso/composer.cjs, réutilisé tel quel) : écran réel + fragment réel (comparateur), aucune image Rockstar.
// Chiffres : data/garages.json (21 garages vérifiés, 25 places). Rien n'est envoyé sur l'App Store.
// Usage : node app/store/aso/garages/composer-garages.cjs <captures brutes> <app/www> <sortie>
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'composer.cjs'), 'utf8');
const i0 = src.indexOf('const V = ['), i1 = src.indexOf('];\n', i0) + 3;
const V = `const V = [
  { id: '10-garages', raw: '9-garages', t: ['Gère tes', '<em>garages</em>'], s: 'Prix, places, conditions et ton tableau de bord personnel', pills: ['21 garages vérifiés', '25 places', 'Comparateur'], frag: ['raw', '9b-comparer', 70, 330], fc: 'droite' },
];
`;
const code = (src.slice(0, i0) + V + src.slice(i1)).replace('const raw = (id) =>', 'const raw = (id) => (id === \'10-garages\' ? u(`${RAW}/${dev}-9-garages.png`) : 0) ||').replace("path.resolve(__dirname, '..', 'icone-app-store-1024.png')", JSON.stringify(path.resolve(__dirname, '..', '..', 'icone-app-store-1024.png')));
vm.runInThisContext(require('module').wrap(code))(exports, require, module, __filename, __dirname);
