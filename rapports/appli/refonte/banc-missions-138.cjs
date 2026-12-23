// 138 missions (après claude/corrections-missions : Blood Sweat and Gear ajoutée, Tyrone principale) : 138 fiches ouvertes par #/m/ avec titre vérifié contre les données ; facultatives ; recherche ; anti-spoiler ; coche sauvegardée. Remplace banc-missions-137.cjs (adresse de fiche erronée). Usage : node banc-missions-138.cjs <racine du dépôt>
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const D = JSON.parse(fs.readFileSync(process.argv[2] + '/app/www/data/ui-donnees.json', 'utf8')); const M = D.missions || D.mi; const br = await chromium.launch(); const c = await br.newContext({ viewport: { width: 440, height: 956 } });
  await c.addInitScript(() => { localStorage.setItem('gf:bienvenue', 't'); sessionStorage.setItem('gf:ouv', '1'); }); const p = await c.newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  const ok = [], ko = []; const t = (n, v, d = '') => (v ? ok : ko).push(n + (d ? ' — ' + d : ''));
  await p.goto('http://localhost:8765/index.html#/missions'); await p.waitForTimeout(1200); await p.click('[data-mv="toutes"]'); await p.waitForTimeout(500);
  await p.click('[data-mtout="1"]'); await p.waitForTimeout(500);
  const L = await p.evaluate(() => [...document.querySelectorAll('.chap .mr [data-mf]')].filter((e) => e.getClientRects().length).map((e) => e.dataset.mf));
  const ids = [...new Set(L.filter(Boolean))]; console.error('ids', ids.length); t('« Toutes » + Tout déplier : 138 missions visibles', ids.length === 138, ids.length + ' trouvées');
  t('compteur « 138 missions »', await p.evaluate(() => /138 missions/.test(document.body.innerText)));
  await p.click('[data-mtout="0"]'); await p.waitForTimeout(400); t('Tout replier : aucun chapitre ouvert', await p.evaluate(() => ![...document.querySelectorAll('details.chap')].some((d) => d.open)));
  const txt = await p.evaluate(() => document.body.innerText); t('liste sans undefined/null/NaN', !/undefined|\bnull\b|NaN|\[object/.test(txt));
  let mauvais = []; for (const id of ids) { await p.goto('http://localhost:8765/index.html#/m/' + id); await p.waitForTimeout(140); const r = await p.evaluate(() => [document.querySelector('h1.h1m')?.textContent || '', document.body.innerText]); const att = (M.find((x) => x.id === id) || {}).n || '\u0000'; if (!r[0].includes(att)) mauvais.push(id + ' : titre « ' + r[0].slice(0, 40) + ' » au lieu de « ' + att + ' »'); if (!r[0].trim() || /undefined|\bnull\b|NaN|\[object/.test(r[1])) mauvais.push(id + ':' + r[0].slice(0, 30)); }
  t('138 fiches ouvertes, titre présent, sans texte parasite', !mauvais.length && ids.length === 138, mauvais.slice(0, 5).join(' | '));
  await p.goto('http://localhost:8765/index.html#/missions'); await p.waitForTimeout(800); await p.click('[data-mv="fac"]'); await p.waitForTimeout(400); await p.click('[data-mtout="1"]'); await p.waitForTimeout(300);
  const fac = await p.evaluate(() => [...document.querySelectorAll('.chap .mr')].filter((e) => e.getClientRects().length).map((e) => e.querySelector('.num')?.textContent.trim()));
  t('Facultatives : 29 lignes, numéro vide ou T', fac.length === 29 && fac.every((x) => x === '' || x === 'T'), fac.length + ' / ' + [...new Set(fac)].join(','));
  await p.fill('[data-mq]', 'rhum'); await p.waitForTimeout(600); t('recherche « rhum » trouve Récupérer le rhum de Shirley', await p.evaluate(() => /rhum de Shirley/.test(document.body.innerText)));
  t('le champ garde le focus après recherche', await p.evaluate(() => document.activeElement?.matches('[data-mq]')));
  await p.fill('[data-mq]', 'zzzzqq'); await p.waitForTimeout(600); t('recherche sans résultat : message', await p.evaluate(() => /Aucune mission ne correspond/.test(document.body.innerText)));
  await p.fill('[data-mq]', ''); await p.waitForTimeout(500);
  const sw = await p.$('[data-spoil]'); const bb = await sw.boundingBox(); t('interrupteur anti-spoiler entièrement visible', bb && bb.x >= 0 && bb.x + bb.width <= 440 && bb.width > 30);
  await p.click('[data-mv="toutes"]'); await p.waitForTimeout(300); await p.click('[data-spoil]'); await p.waitForTimeout(500);
  const fl = await p.evaluate(() => document.querySelectorAll('.flou').length); t('anti-spoiler activé : missions à venir floutées', fl > 0, fl + ' éléments');
  await p.click('[data-spoil]'); await p.waitForTimeout(400); t('anti-spoiler désactivé : plus de flou', await p.evaluate(() => document.querySelectorAll('.flou').length === 0));
  // progression conservée
  await p.click('[data-mv="histoire"]').catch(() => {}); await p.waitForTimeout(300); const b = await p.$('.ck[aria-pressed="false"]'); await b.click(); await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(1000);
  t('coche conservée après redémarrage', await p.evaluate(() => /1\s*\/\s*109/.test(document.body.innerText) && JSON.parse(localStorage.getItem('lg:missions') || '[]').length === 1));
  t('aucune erreur JS', !err.length, err.slice(0, 2).join(' | '));
  0;
  console.log(ok.map((x) => 'OK  ' + x).concat(ko.map((x) => 'KO  ' + x)).join('\n')); await br.close(); })();
