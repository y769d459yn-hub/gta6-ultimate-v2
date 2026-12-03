/* GTA 6 Facile : contrôle d'une page HTML reçue par mise à jour à distance.
   Une page n'est acceptée que si elle n'apporte AUCUN code nouveau : mêmes scripts intégrés, mêmes fichiers
   de script et de style que ceux livrés dans l'appli, aucun attribut d'événement inconnu, aucune balise ou
   adresse dangereuse. Partagé par l'appli (natif.js) et par les scripts de fabrication (Node). */
(function (racine) {
  'use strict';
  const EXEC = (attrs) => {
    const m = attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i);
    const t = m ? m[1].toLowerCase() : '';
    return !t || t === 'text/javascript' || t === 'application/javascript' || t === 'module';
  };
  const resoudre = (v, page) => { try { return new URL(v, 'https://appli.invalid' + page).pathname; } catch (e) { return '?'; } };

  // découpe une page en éléments « actifs » ; page = chemin logique, ex. « /vehicules/x/index.html »
  function morceaux(html, page) {
    const r = { scripts: [], srcs: [], css: [], ons: [], interdits: [] };
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
      const src = (m[1].match(/\bsrc\s*=\s*["']([^"']*)["']/i) || [])[1];
      if (src != null) r.srcs.push(/^[a-z][a-z0-9+.-]*:|^\/\//i.test(src) ? src : resoudre(src, page));
      else if (EXEC(m[1])) r.scripts.push(m[2]);
    }
    const sans = html.replace(/<script\b[\s\S]*?<\/script\s*>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
    for (const t of sans.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
      const nom = t[1].toLowerCase(), at = t[2];
      if (/^(iframe|frame|frameset|object|embed|applet|base|portal)$/.test(nom)) r.interdits.push('<' + nom + '>');
      if (nom === 'meta' && /http-equiv\s*=\s*["']?refresh/i.test(at)) r.interdits.push('meta refresh');
      if (nom === 'link' && /\brel\s*=\s*["']?[^"'>]*\b(stylesheet|import|modulepreload|serviceworker|manifest)\b/i.test(at)) {
        const h = (at.match(/\bhref\s*=\s*["']([^"']*)["']/i) || [])[1] || '';
        r.css.push(/^[a-z][a-z0-9+.-]*:|^\/\//i.test(h) ? h : resoudre(h, page));
      }
      for (const a of at.matchAll(/\s(on[a-z]+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi)) r.ons.push(a[1].toLowerCase() + '=' + a[2]);
      for (const a of at.matchAll(/\s(href|src|action|formaction|data|poster|xlink:href)\s*=\s*["']?\s*([a-z]+):/gi)) {
        const sch = a[2].toLowerCase(), attr = a[1].toLowerCase();
        if (sch === 'javascript' || sch === 'vbscript' || (sch === 'data' && attr !== 'src' && attr !== 'poster')) r.interdits.push(attr + '=' + sch + ':');
      }
    }
    return r;
  }

  // règles = { scripts: [sha256…], srcs: […], css: […], ons: […] } ; sha = (texte) => Promise<hex>
  async function verifierPage(html, page, regles, sha) {
    const m = morceaux(html, page), pb = [];
    if (m.interdits.length) pb.push('interdit : ' + m.interdits.join(', '));
    const S = new Set(regles.scripts), Src = new Set(regles.srcs), Css = new Set(regles.css), On = new Set(regles.ons);
    for (const s of m.scripts) if (!S.has(await sha(s))) pb.push('script intégré inconnu');
    for (const s of m.srcs) if (!Src.has(s)) pb.push('fichier de script inconnu : ' + s);
    for (const s of m.css) if (!Css.has(s)) pb.push('feuille de style inconnue : ' + s);
    for (const s of m.ons) if (!On.has(s)) pb.push('événement inconnu : ' + s.slice(0, 40));
    if (!m.srcs.includes('/assets/natif.js')) pb.push('natif.js absent');
    return pb;
  }

  racine.natifVerif = { morceaux, verifierPage };
})(typeof window !== 'undefined' ? window : globalThis);
