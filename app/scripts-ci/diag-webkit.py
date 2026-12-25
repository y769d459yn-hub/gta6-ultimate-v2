# Diagnostic WebKit (Safari du simulateur, piloté par safaridriver d'Apple, protocole W3C WebDriver) :
# mesure les vignettes de l'écran Collections (image chargée, taille affichée, styles calculés) sur l'appareil indiqué.
import json, sys, time, urllib.request
udid, sortie = sys.argv[1], sys.argv[2]
W = 'http://localhost:4445'
def req(m, p, d=None):
    r = urllib.request.Request(W + p, data=None if d is None else json.dumps(d).encode(), method=m, headers={'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=300))['value']
s = req('POST', '/session', {'capabilities': {'alwaysMatch': {'browserName': 'safari', 'platformName': 'iOS', 'safari:useSimulator': True, 'safari:deviceUDID': udid}}})['sessionId']
js = lambda code: req('POST', f'/session/{s}/execute/sync', {'script': code, 'args': []})
try:
    req('POST', f'/session/{s}/url', {'url': 'http://localhost:8765/index.html'}); time.sleep(4)
    js("localStorage.setItem('gf:bienvenue','1');sessionStorage.setItem('gf:ouv','1');")
    req('POST', f'/session/{s}/url', {'url': 'http://localhost:8765/index.html?d=1#/collections'}); time.sleep(12)
    r = js("""const q=(e)=>{if(!e)return null;const b=e.getBoundingClientRect(),c=getComputedStyle(e);return {w:Math.round(b.width),h:Math.round(b.height),display:c.display,position:c.position,placeItems:c.placeItems,height:c.height,width:c.width,inset:[c.top,c.right,c.bottom,c.left].join(' ')}};
      return {largeur:innerWidth,ua:navigator.userAgent,tuiles:[...document.querySelectorAll('.xcg .col')].slice(0,3).map(a=>{const sp=a.querySelector('.pi-il'),i=a.querySelector('img');
        return {tuile:q(a),cadre:q(sp),img:q(i),src:i&&i.getAttribute('src'),chargee:i&&i.complete,naturelle:i&&i.naturalWidth,currentSrc:i&&i.currentSrc}})};""")
    json.dump(r, open(sortie, 'w'), ensure_ascii=False, indent=1); print(json.dumps(r, ensure_ascii=False)[:1500])
finally:
    req('DELETE', f'/session/{s}')
