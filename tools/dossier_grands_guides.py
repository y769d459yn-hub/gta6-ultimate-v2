"""Lot 4 : génère 6 dossiers (grands guides) dans data/dossiers.json à partir de la recherche
rapports/lot4/recherche.json (18 sujets, faits sourcés). Usage : python3 tools/dossier_grands_guides.py
Rien n'est inventé : chaque élément reprend un fait de la recherche ; les faits « à confirmer » sont signalés."""
import json, os, re
from urllib.parse import unquote
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = json.load(open(f'{ROOT}/rapports/lot4/recherche.json'))
SUJ = {t['sujet']: t for t in R}
F, CH, RA, AN, HU, CA, RE, ST, PR, RL, PO, BA, TE, TS, ME, AC, SP, FU = (t['sujet'] for t in R)
EXCLU = ('gtabase.com',)  # pages non lues pendant la recherche : jamais citées

def nom_source(u):
    if 'gta.wiki' in u: return 'GTA Wiki — ' + unquote(u.rsplit('/', 1)[1]).replace('_', ' ')
    if 'meowdb.com' in u: return 'NiaDB — ' + u.rsplit('/', 1)[1].replace('-', ' ')
    s = u.rstrip('/').rsplit('/', 1)[1].replace('-', ' ')
    if 'pcgamer' in u: return 'PC Gamer — ' + s
    if 'videogameschronicle' in u: return 'VGC — ' + s
    return s

def item(sujet, i, t, lien=None):
    p = SUJ[sujet]['points'][i]
    if all(any(x in s for x in EXCLU) for s in p['sources']): raise SystemExit(f'{sujet} {i} : aucune source lue')
    d = p['fait'].replace('….', '…').replace('(voir contradictions)', '(voir « Ce qui varie selon les sources »)')
    if p['fiabilite'] != 'confirmé': d += ' (à confirmer)'
    it = {'t': t, 'd': d}
    if lien: it['lien'] = lien
    return it, [s for s in p['sources'] if not any(x in s for x in EXCLU)]

def sec(titre, icon, items, intro=None, texte=None):
    return {'titre': titre, 'icon': icon, 'intro': intro, 'texte': texte, 'items': items}

def dossier(slug, icon, couleur, court, titre, seo, desc, reponse, sections, liens, faq, varie, texte_varie=None):
    srcs, out = [], []
    for s in sections:
        its = []
        for x in s['items']:
            it, su = item(*x); its.append(it); srcs += su
        o = {'titre': s['titre'], 'icon': s['icon']}
        if s['intro']: o['intro'] = s['intro']
        if s['texte']: o['texte'] = s['texte']
        o['items'] = its; out.append(o)
    if varie:
        o = {'titre': 'Ce qui varie selon les sources', 'icon': 'alert', 'warn': True,
             'intro': 'Ces points diffèrent d’un guide à l’autre : nous présentons les versions sans trancher.'}
        if texte_varie: o['texte'] = texte_varie
        o['items'] = [{'t': t, 'd': d} for t, d in varie]; out.append(o)
    vus = list(dict.fromkeys(srcs))
    return {'slug': slug, 'icon': icon, 'couleur': couleur, 'court': court, 'titre': titre, 'seo': seo, 'desc': desc,
            'reponse': reponse, 'sections': out, 'liens': liens, 'faq': faq,
            'sources': [[nom_source(u), u] for u in vus], 'maj': '2026-12-08'}

def C(sujet, i): return SUJ[sujet]['contradictions'][i]
M = lambda s: f'missions/{s}/'

D = []
# 1. Fins, choix, relation, profil criminel
D.append(dossier('fins-et-choix', 'flag', '#ff3d6e', 'Fins et choix',
  'Toutes les fins de GTA 6 : conditions, choix, relation et profil criminel',
  'Fins de GTA 6 : conditions, meilleure fin et choix',
  'Les fins de GTA 6 et leurs conditions : relation Jason et Lucia, profil criminel, épargne de 2 M$, marché de Méndez, choix décisifs des missions et ce qui reste après le générique.',
  'La fin dépend de quatre facteurs : la relation Jason–Lucia, le profil criminel des deux, au moins 2 000 000 $ sur l’épargne familiale et ton choix face à Méndez. Pour la meilleure fin : relation 4/4, profils Professionnel ou Hardened, 2 M$ d’épargne, tue Méndez, puis choisis « À la nage » et « Sortir ».',
  [sec('Les quatre facteurs de la fin', 'list', [(F, 0, 'Quatre facteurs comptent'), (F, 1, 'Combien de fins ?'), (F, 14, 'Ce que change l’épargne de 2 M$')]),
   sec('Avant et pendant la dernière mission', 'clock', [(F, 2, 'Continuer ou Reporter', M('the-end-of-the-road')), (F, 3, 'Le choix face à Méndez', M('protective-custody')), (F, 4, 'Accepter le marché : la fin du marais'), (F, 5, 'Profil Professionnel : Jason peut tirer')]),
   sec('Les fins du pont', 'flag', [(F, 6, 'Arriver au pont'), (F, 7, '« Pas de reddition »'), (F, 8, '« À la nage » avec un profil bas'), (F, 9, '« À la nage » avec un profil violent'), (F, 10, 'La meilleure fin')]),
   sec('Les fins de la tour', 'building', [(F, 11, 'Relation faible : la tour'), (F, 12, 'Profil violent à la tour'), (F, 13, 'Jason s’échappe avec Rocco')]),
   sec('Après le générique', 'refresh', [(F, 15, 'Les scènes d’épilogue'), (F, 16, 'Se séparer : rupture définitive'), (F, 17, 'Rejouer le final'), (F, 18, 'Relation figée'), (F, 19, 'Codes et menu du 100 %', 'dossiers/100-pour-cent/')]),
   sec('Les choix décisifs de l’histoire', 'swap', [(CH, 0, 'Hey Arnold! : tirer ou laisser partir', M('hey-arnold')), (CH, 1, 'Island Dreams : le requin', M('island-dreams')), (CH, 2, 'Swamped : parler de Brian', M('swamped')), (CH, 3, 'Day Release : les gestes qui comptent', M('day-release')), (CH, 4, 'Buddy...? : le sort de Kyle'), (CH, 5, 'Mami Knows Best : aider Lorena', M('mami-knows-best')), (CH, 6, 'Dealer’s Choice : lot pur ou coupé', M('dealers-choice')), (CH, 7, 'Safe Word : la séance photo', M('safe-word')), (CH, 8, 'Making Gainz : l’injection', M('making-gainz')), (CH, 9, 'Bad Driver! : le sort de Felipe', M('bad-driver')), (CH, 10, 'Headliners : les invités VIP', M('headliners')), (CH, 11, 'VCIA Takedown : Omar', M('vcia-takedown')), (CH, 12, 'VC Baby : aider Mattia', M('vc-baby')), (CH, 13, 'Qui peut-on sauver ?')]),
   sec('La relation Jason et Lucia', 'heart', [(RL, 0, 'Les quatre niveaux'), (RL, 1, 'Voir son niveau'), (RL, 2, 'L’histoire ne suffit pas'), (RL, 3, 'Ce qui fait monter la relation'), (RL, 4, 'Ce qui la fait baisser'), (RL, 5, 'Joue les deux personnages'), (RL, 6, 'Réponds aux SMS'), (RL, 7, 'Braquer à deux'), (RL, 8, 'Les scènes intimes à 4/4'), (RL, 9, 'Ce que coûte un niveau bas'), (RL, 10, 'Ne fais pas attendre Lucia'), (RL, 11, 'Repartir de zéro : rester ou se séparer', M('starting-from-zero')), (RL, 12, 'Les statistiques du couple')]),
   sec('Le profil criminel', 'shield', [(PR, 0, 'Ce que mesure le profil'), (PR, 1, 'Les cinq niveaux'), (PR, 2, 'Où le voir'), (PR, 3, 'Les actions « professionnelles »'), (PR, 4, 'Les bonnes actions'), (PR, 5, 'Ce qui fait baisser le profil'), (PR, 6, 'Ce qui ne compte pas'), (PR, 7, 'Remonter son profil'), (PR, 8, 'Irrécupérable : bloqué pour la partie'), (PR, 9, 'Les effets sur la police'), (PR, 10, 'Dialogues et fins'), (PR, 11, 'Neutraliser plutôt que tuer')])],
  ['missions/', 'dossiers/100-pour-cent/', 'dossiers/trophees/', 'astuces/sauvegarde-par-chapitre/'],
  [['Comment avoir la meilleure fin de GTA 6 ?', 'Atteins la relation 4/4 « Hot Together », garde les deux profils en Professionnel ou Hardened, verse 2 000 000 $ sur l’épargne familiale avant « Garde préventive », tue Méndez, puis choisis « À la nage » et « Sortir ».'],
   ['Peut-on rejouer la fin ?', 'Oui : après le générique, le jeu revient juste avant le choix « Continuer / Reporter » et le marqueur de la fin reste sur la carte. Les choix faits plus tôt ne se changent qu’avec une ancienne sauvegarde.'],
   ['Combien y a-t-il de fins dans GTA 6 ?', 'Aucun chiffre officiel : GTA Wiki les range en trois lieux (pont, tour, marais) avec des variantes, PC Gamer en décrit 9 et NiaDB 8.'],
   ['Que se passe-t-il si j’accepte le marché de Méndez ?', 'Tu obtiens toujours la fin du marais, la plus sombre : le couple se rend et Méndez l’emmène dans les Grassrivers.']],
  [('Nombre de fins', C(F, 0)), ('Fin « Jason s’échappe »', C(F, 1)), ('Mort sur le pont après « À la nage »', C(F, 2)), ('Niveau de relation pour le pont', C(F, 3)),
   ('Gains de certains choix', C(CH, 0)), ('Qui donne 5 000 $ à Lorena', C(CH, 1)), ('Reddition impossible', C(PR, 0)), ('Couleur de l’icône Psycho', C(PR, 1)),
   ('Nom du niveau 2 de la relation', C(RL, 0)), ('Niveau de relation au départ', C(RL, 2))],
  'Les noms français officiels des niveaux (relation, profil) restent à relever en jeu.'))

# 2. Radios
st = [(3, 'AfroBank FM'), (4, 'Back Country Radio'), (5, 'CircoLoco Records Radio'), (6, 'Cocoteo FM'), (7, 'Dirty South Classics'), (8, 'Emotion 98.3'), (9, 'Flash FM'), (10, 'Gloriana Blues Radio'), (11, 'Honey FM'), (12, 'Kaleidoscope FM'), (13, 'La Ola'), (14, 'Leonida Jazz Radio'), (15, 'Radio On-U'), (16, 'Stockyard FM'), (17, 'Symphony FM'), (18, 'The Chamber 106.6'), (19, 'Vice City FM'), (20, 'Vice City Rap Radio'), (21, 'V-Rock'), (22, 'WorldWide FM')]
D.append(dossier('radios', 'music', '#ff2bd6', 'Radios',
  'Toutes les radios de GTA 6 : stations, animateurs et playlists cachées',
  'Radios GTA 6 : liste des stations, animateurs et playlists cachées',
  'Les radios de GTA 6 : les 20 stations musicales avec leur style, leurs animateurs et des morceaux notables, les radios parlées, les podcasts et comment débloquer les 2 playlists cachées.',
  'GTA 6 propose une vingtaine de stations musicales, 2 radios parlées (The Wipe, WKTT), des podcasts à la demande et 2 playlists à débloquer en scannant des affiches avec WAiNK : The Sniper of La Perle et The Vault Radio. Nouveauté : la radio s’écoute aussi à pied, avec des écouteurs.',
  [sec('L’essentiel', 'info', [(RA, 0, 'La radio à pied'), (RA, 1, 'Combien de stations ?'), (RA, 2, 'Radio ou À la demande')]),
   sec('Les stations musicales', 'music', [(RA, i, n) for i, n in st]),
   sec('Radios parlées et podcasts', 'talk', [(RA, 23, 'The Wipe'), (RA, 24, 'WKTT Talk Radio'), (RA, 25, 'Les podcasts à la demande')]),
   sec('Débloquer les playlists cachées', 'secret', [(RA, 26, 'The Sniper of La Perle'), (RA, 27, 'The Vault Radio'), (RA, 28, 'La radio du Thrillbilly Mud Club')])],
  ['dossiers/100-pour-cent/', 'dossiers/secrets/', 'astuces/telephone-apps/'],
  [['Comment débloquer les playlists cachées de GTA 6 ?', 'Scanne des affiches avec l’appli WAiNK : 4 affiches à La Perle et Crosstown pour The Sniper of La Perle (dont une accessible à partir du chapitre 3), et une seule au fond du couloir d’entrée de The Vault pour The Vault Radio.'],
   ['Peut-on écouter la radio à pied ?', 'Oui, pour la première fois dans la série : avec des écouteurs sans fil reliés au téléphone.'],
   ['Combien de radios dans GTA 6 ?', 'Ça dépend du décompte : 19 ou 20 stations musicales, 2 radios parlées et des podcasts ; GTA Wiki en compte 24 en incluant les playlists et la radio du Mud Club.']],
  [('Nombre de stations', C(RA, 0)), ('Identité des animateurs', C(RA, 1))]))

# 3. Animaux et chasse
D.append(dossier('animaux-et-chasse', 'paw', '#3ddc84', 'Animaux et chasse',
  'Animaux et chasse dans GTA 6 : journal, espèces rares et commandes de Bret',
  'Animaux GTA 6 : 255 espèces, chasse et commandes de Bret',
  'Le journal des 255 animaux de GTA 6, comment les étudier, les variantes rares et mutants, les bons coins, et la chasse pour Bret : 15 commandes, récompenses et animaux uniques.',
  'Le journal compte 255 espèces en 8 onglets ; il en faut 100 étudiées pour le 100 %. Côté chasse, Bret Vogel (Killtelligence Provisions, Mount Kalaga) propose 15 commandes à faire dans l’ordre : elles comptent pour le 100 % et débloquent notamment un fusil de précision et un Karin Rebel.',
  [sec('Le journal des animaux', 'book', [(AN, 0, '255 espèces en 8 onglets'), (AN, 1, '100 espèces pour le 100 %'), (AN, 2, 'Étudier un animal'), (AN, 3, 'Le mode Focus aide'), (AN, 4, 'Les poissons')]),
   sec('Variantes rares et bons coins', 'compass', [(AN, 5, 'Albinos, noirs et mutants'), (AN, 6, 'Où chercher'), (AN, 7, 'Fiches officielles')]),
   sec('Animaux, relation et profil criminel', 'heart', [(AN, 8, 'Caresser et jouer'), (AN, 9, 'Maltraiter coûte cher'), (AN, 10, 'Le zoo en rendez-vous')]),
   sec('Chasser pour Bret', 'target', [(HU, 0, 'Bret Vogel'), (HU, 1, 'Vendre ses prises', 'astuces/chasse/'), (HU, 2, 'Choisir la bonne arme'), (HU, 3, 'Exemples de prix')]),
   sec('Les 15 commandes de Bret', 'list', [(HU, 4, '15 commandes dans l’ordre'), (HU, 5, 'Les récompenses')]),
   sec('Les animaux uniques', 'star', [(HU, 6, 'Les animaux signalés par SMS'), (HU, 7, 'Trophée « Fair Game »', 'dossiers/trophees/'), (HU, 8, 'Les animaux secrets')])],
  ['astuces/chasse/', 'astuces/peche/', 'astuces/mode-focus/', 'dossiers/100-pour-cent/'],
  [['Combien d’animaux faut-il étudier pour le 100 % ?', '100 sur les 255 espèces du journal.'],
   ['Combien de commandes de chasse propose Bret ?', '15, à faire dans l’ordre : 12 demandent 2 ou 3 espèces dans une zone marquée, les 3 dernières un animal unique. Elles comptent toutes pour le 100 %.'],
   ['Qui peut chasser dans GTA 6 ?', 'Seulement Jason, selon NiaDB (à confirmer).']],
  [('Touche pour étudier', C(AN, 0)), ('Nombre d’espèces', C(AN, 1)), ('Emplacement du renard blanc', C(HU, 0))]))

# 4. Cambriolages et police
D.append(dossier('cambriolages-et-police', 'siren', '#ff6b3d', 'Cambriolages et police',
  'Cambriolages et police dans GTA 6 : butin, coffres, étoiles et arrestation',
  'Cambriolage GTA 6 : butin, coffres et étoiles de police',
  'Cambrioler dans GTA 6 : Snap Gun, alarmes, receleurs, distributeurs, coffres et chambres fortes, puis le détail des 6 étoiles de recherche, ce qui les déclenche et ce que coûte une arrestation.',
  'Rien de ce que tu voles ne devient de l’argent tout de suite : le butin se met en sac et se revend chez un receleur. Côté police, le niveau de recherche va de 1 à 6 étoiles ; à 6, la poursuite ne s’arrête plus. Si tu es arrêté, tu perds ton liquide et les sacs que tu portes.',
  [sec('Entrer sans bruit', 'secret', [(CA, 1, 'Le Snap Gun', M('dubious-provenance')), (CA, 2, 'L’alarme reste active')]),
   sec('Revendre le butin', 'money', [(CA, 4, 'Sacs et receleurs', 'astuces/ou-vendre-butin/'), (CA, 5, 'Le garage comme dépôt'), (CA, 6, 'Comment tu es payé')]),
   sec('Distributeurs, coffres et chambres fortes', 'bank', [(CA, 7, 'Arracher un distributeur', 'astuces/distributeurs/'), (CA, 8, 'Ouvrir un coffre', 'dossiers/codes-coffres/'), (CA, 11, 'Les chambres fortes'), (CA, 10, 'Combien rapporte chaque cible')]),
   sec('Caméras et arrestation', 'eye', [(CA, 9, 'Les vidéos de surveillance'), (CA, 12, 'Ce que tu perds si tu es arrêté')]),
   sec('Comment marche la recherche', 'siren', [(PO, 0, 'De 1 à 6 étoiles'), (PO, 1, 'Pas toujours d’étoile'), (PO, 2, 'Les étoiles rouges', 'astuces/etoiles-clignotantes/'), (PO, 3, 'L’indice « Couple »', 'astuces/ce-que-sait-la-police/'), (PO, 4, 'L’indice « Arme »')]),
   sec('Étoile par étoile', 'star', [(PO, 5, '1 étoile'), (PO, 6, '2 étoiles'), (PO, 7, '3 étoiles'), (PO, 8, '4 étoiles'), (PO, 9, '5 étoiles'), (PO, 10, '6 étoiles')]),
   sec('Arrestation et mort', 'alert', [(PO, 11, 'Busted'), (PO, 12, 'Récupérer sa voiture'), (PO, 13, 'Plus d’hôpital')])],
  ['astuces/semer-la-police/', 'astuces/eviter-arrestation/', 'astuces/braquer-magasin/', 'dossiers/codes-coffres/', 'dossiers/argent-rapide/'],
  [['Comment avoir le Snap Gun dans GTA 6 ?', 'Yasmani le donne au chapitre 3, après le braquage de bijouterie de « Dubious Provenance ».'],
   ['Que perd-on en se faisant arrêter ?', 'Tout ton liquide, une petite somme sur BuckMe, les sacs de butin que tu portes, et la voiture impliquée part à la fourrière (son contenu reste récupérable).'],
   ['Comment ouvrir une chambre forte ?', 'Elle ne s’ouvre que lorsqu’un fourgon livre la banque : suis-le et entre quand le garde ouvre la porte. Yasmani vend les itinéraires 10 000 $. Attention, ça donne tout de suite 4 étoiles.'],
   ['Peut-on échapper à 6 étoiles ?', 'Non : à 6 étoiles, la recherche couvre tout l’État et seule la mort met fin à la poursuite.']],
  [('Maisons cambriolables', C(CA, 0)), ('Déblocage des chambres fortes', C(CA, 1)), ('Payday Loans de Little Cuba', C(CA, 2)), ('Banques à chambre forte', C(CA, 3)),
   ('Arrivée des chars', C(PO, 0)), ('Somme prélevée à l’arrestation', C(PO, 1))],
  'Cambriolage de maisons : aucune source lue ne confirme encore quelles maisons s’ouvrent ni s’il existe un système dédié. Nous l’ajouterons une fois vérifié.'))

# 5. Argent et propriétés
D.append(dossier('argent-et-proprietes', 'wallet', '#ffb547', 'Argent et propriétés',
  'Argent, épargne et propriétés dans GTA 6 : BuckMe, garages et maison de Jason',
  'Argent GTA 6 : BuckMe, épargne, garages et maison',
  'Gérer son argent dans GTA 6 : plafond de liquide, compte BuckMe, épargne familiale et ses avantages, réparer la maison de Jason, planques, garages et leurs prix, essence, réparations et immatriculation.',
  'Tu ne peux pas porter plus de 20 000 $ en liquide, et tu le perds en cas de mort ou d’arrestation : dépose-le sur BuckMe. L’épargne familiale ne se retire jamais mais compte pour la relation et la fin (objectif 2 M$). Côté biens, seuls les garages s’achètent.',
  [sec('Liquide et compte BuckMe', 'money', [(BA, 0, '20 000 $ de liquide maximum'), (BA, 1, 'Ce qu’on perd en mourant'), (BA, 2, 'Déposer son argent', 'astuces/ouvrir-compte-bancaire/'), (BA, 3, 'Garde un peu de liquide'), (BA, 4, 'Liquide ou BuckMe'), (BA, 5, 'Le plafond du compte')]),
   sec('L’épargne familiale', 'heart', [(BA, 6, 'Buck Yourself'), (BA, 7, 'Les objectifs successifs'), (BA, 8, 'Les intérêts'), (BA, 9, 'Les réductions')]),
   sec('Autres usages de l’argent', 'dollar', [(BA, 10, 'Payer quelqu’un'), (BA, 11, 'Les billets marqués', 'astuces/billets-marques/'), (BA, 12, 'Pas d’entreprise à acheter')]),
   sec('Réparer la maison de Jason', 'wrench', [(RE, 0, 'Quatre chantiers facultatifs'), (RE, 1, 'Les marches extérieures'), (RE, 2, 'Le toit qui fuit'), (RE, 3, 'Le mur de la chambre'), (RE, 4, 'La rambarde'), (RE, 5, 'Ce que ça change', M('coming-home')), (RE, 6, 'Les autres préparatifs'), (RE, 7, 'Après l’incendie', M('home-sweet-home'))]),
   sec('Planques et garages', 'garage', [(RE, 8, 'Rien d’autre à acheter que des garages', 'astuces/planques/'), (RE, 9, 'La garde-robe des planques'), (RE, 10, 'Dormir'), (RE, 11, 'Les garages gratuits'), (RE, 12, 'Prix des 8 garages', 'astuces/stocker-vehicules/')]),
   sec('Essence, réparation et immatriculation', 'car', [(FU, 0, 'La pompe répare aussi', 'astuces/essence/'), (FU, 1, 'La jauge d’essence'), (FU, 2, 'Les voitures électriques'), (FU, 3, 'Immatriculer pour garder', 'astuces/garder-voiture-volee/'), (FU, 4, 'Une place par voiture'), (FU, 5, 'Les camions à treuil')])],
  ['astuces/garder-son-argent/', 'astuces/stocker-vehicules/', 'dossiers/argent-rapide/', 'astuces/reparer-voiture-gratuit/'],
  [['Combien de liquide peut-on porter dans GTA 6 ?', '20 000 $ au maximum par personnage. Au-delà, dépose ton argent sur BuckMe.'],
   ['Peut-on acheter une maison ou une entreprise ?', 'Non : seuls les garages s’achètent, dans l’appli Vice City Real Estate. Les planques viennent de l’histoire.'],
   ['Combien coûtent les garages ?', 'De 5 000 à 50 000 $ selon NiaDB, et 20 % de moins (4 000 à 40 000 $) avec 100 000 $ sur l’épargne familiale. Prix relevés sur une sauvegarde, à confirmer.'],
   ['Faut-il réparer la maison de Jason ?', 'Seules les marches sont obligatoires, mais finir les 4 chantiers avant le retour de Lucia donne une relation de départ nettement meilleure.']],
  [('Plafonds du compte courant', C(BA, 1)), ('Nombre de réparations', C(RE, 0)),
   ('Prix des garages', 'Les « 4 000 à 40 000 $ » souvent cités correspondent aux prix réduits de 20 % grâce à l’épargne familiale ; les prix de base vont de 5 000 à 50 000 $ (NiaDB, une seule sauvegarde).'),
   ('Une 5e planque ?', 'Le penthouse de Giorgio (chapitre 5) : NiaDB le compte comme planque, d’autres guides le classent parmi les garages.')]))

# 6. Personnage et loisirs
D.append(dossier('personnage-et-loisirs', 'person', '#9d7bff', 'Personnage et loisirs',
  'Personnage et loisirs dans GTA 6 : sport, Focus, tenues, téléphone, météo et Studio photo',
  'GTA 6 : sport, stats, tenues, téléphone et loisirs',
  'Faire progresser Jason et Lucia dans GTA 6 : salles de sport et séances, Focus et bonus permanents, tenues, applis du téléphone, météo dynamique, activités de loisir et Studio photo.',
  'Force et Cardio se travaillent en salle : trois exercices font une séance, et trois jours d’affilée font gagner un niveau. Le Focus monte avec les activités (tir, basket, golf, billard, pêche, méditation). Les tenues, le téléphone et le Studio photo complètent la vie quotidienne de Jason et Lucia.',
  [sec('La salle de sport', 'bolt', [(ST, 0, 'Des stats par personnage'), (ST, 1, 'Force et cardio'), (ST, 2, 'Quatre charges par appareil'), (ST, 3, 'Réussir une série'), (ST, 4, 'Le cardio en rythme'), (ST, 5, 'Séances et progression'), (ST, 6, 'Ne pas arrêter en route'), (ST, 7, 'Boissons et barres'), (ST, 8, 'Prix des abonnements'), (ST, 9, 'S’entraîner à deux')]),
   sec('Focus, bonus permanents et silhouette', 'focus', [(ST, 10, 'Faire monter le Focus', 'astuces/mode-focus/'), (ST, 11, 'Remplir la jauge sur le moment'), (ST, 12, 'Les bonus permanents uniques'), (ST, 13, 'Poids et silhouette'), (ST, 14, 'Focus et profil criminel')]),
   sec('Tenues et apparence', 'user', [(TS, 0, 'Combien de vêtements ?'), (TS, 1, 'Les boutiques notables'), (TS, 2, 'Se changer pour semer la police', 'astuces/changer-de-look/'), (TS, 3, 'S’habiller l’un pour l’autre'), (TS, 4, 'La tenue de sport'), (TS, 5, '70 styles pour le 100 %')]),
   sec('Le téléphone', 'phone', [(TE, 0, 'Les applis de l’iFruit', 'astuces/telephone-apps/'), (TE, 1, 'Snapmatic'), (TE, 2, 'WhatUp!'), (TE, 3, 'L’appareil photo'), (TE, 4, 'Scooter Bros', 'astuces/livrer-vehicule/'), (TE, 5, 'Fitness et Météo'), (TE, 6, 'Les Rappels'), (TE, 7, 'Les plugins'), (TE, 8, 'Les coques'), (TE, 9, 'Message rapide au partenaire')]),
   sec('La météo', 'sun', [(ME, 0, 'Une météo locale'), (ME, 1, 'Les types de temps'), (ME, 2, 'Effets en jeu'), (ME, 3, 'L’ouragan'), (ME, 4, 'La pluie corrigée'), (ME, 5, 'Le code météo', 'codes/')]),
   sec('Activités et loisirs', 'ball', [(AC, 0, 'Les courses'), (AC, 1, 'Golf, billard, tir et jeux'), (AC, 2, 'Les activités à deux'), (AC, 3, 'La pêche', 'astuces/peche/'), (AC, 4, 'Les fresques secrètes'), (AC, 5, 'Courses de drones'), (AC, 6, 'La vie quotidienne')]),
   sec('Le Studio photo', 'eye', [(SP, 0, 'Ouvrir le Studio photo'), (SP, 1, 'Les outils'), (SP, 2, 'Où sont les images'), (SP, 3, 'Disponible quand ?')])],
  ['astuces/augmenter-stats/', 'astuces/changer-de-look/', 'astuces/telephone-apps/', 'astuces/stands-de-tir/', 'astuces/activites-eau/'],
  [['Comment augmenter la Force dans GTA 6 ?', 'À la salle de sport : trois exercices font une séance, et trois jours d’affilée d’entraînement font gagner un niveau de Force. Manquer des séances fait perdre les acquis.'],
   ['Les stats de Jason servent-elles à Lucia ?', 'Non, chacun a ses propres statistiques et son propre poids (à confirmer). S’entraîner à deux fait progresser les deux en même temps.'],
   ['Comment ouvrir le Studio photo ?', 'Depuis le menu pause (« Photo Studio »). Le jeu se fige et tu déplaces librement la caméra autour du personnage.'],
   ['Il ne pleut jamais dans GTA 6 ?', 'C’était un blocage du lancement : les mises à jour du 23 et du 30 novembre l’ont corrigé (à confirmer).']],
  [('Noms des statistiques', C(ST, 0)), ('Niveau maximum', C(ST, 1)), ('Prix des salles', C(ST, 2)), ('Appli Météo', C(TE, 0)), ('Bleeter', C(TE, 1)), ('Ouragans', C(ME, 0))]))

p = f'{ROOT}/data/dossiers.json'; J = json.load(open(p))
slugs = {d['slug'] for d in D}
J['dossiers'] = [x for x in J['dossiers'] if x['slug'] not in slugs] + D
json.dump(J, open(p, 'w'), ensure_ascii=False, indent=1)
for d in D: print(d['slug'], sum(len(s['items']) for s in d['sections']), len(d['sources']))
