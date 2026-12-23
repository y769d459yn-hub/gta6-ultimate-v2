# Véhicules : contre-vérification et finalisation (23/12/2026)

## 1. Contre-vérification de mon propre audit (pages générées main / branche, comparées balise par balise)
- **Données brutes, pages générées, pages publiées :**
  - l'erreur des « 126 résumés » venait d'une lecture de `data/catalogue.json` (données brutes) ;
  - les contrôles ci-dessous portent sur le HTML généré (`docs/`), identique à ce que publie le build.
- **Méta-descriptions modifiées par la branche : 70** (balises title, H1 et canonical : 0 changement). Les 70 se répartissent ainsi :
  - 66 affichaient un poids complet (« 1 200 kg ») ;
  - 2 affichaient un poids coupé par la troncature (« … propulsion, 2… ») : declasse-moonbeam (2 400 kg) et interstate-ambulance (2 500 kg). Le chiffre « 67 » du premier commit comptait l'un des deux, d'où l'écart 66 / 67 ;
  - 2 changent à cause d'une autre correction : vapid-shuttle (nombre de places masqué) et whiffler-dashound (transmission masquée).
- **Nouvelles contradictions trouvées dans mes corrections, puis corrigées (06a3e36f) :**
  - 4 descriptions figées par le gel SEO gardaient l'ancienne valeur :
    - Spritz et Wastelander : places masquées encore affichées ;
    - Sungrazer '61 : 2 places au lieu de 4 ;
    - Primo : transmission masquée encore affichée ;
  - Wastelander affichait « (MTL) » alors que le constructeur GTA VI est HVY ;
  - les 6 fiches au constructeur corrigé affichaient « Dinka Marquis dans GTA 6 (Calder) ». La parenthèse est maintenant omise quand le constructeur diffère du nom figé ;
  - Sentinel '85 : « inspirée de la BMW E30 M3 ». GTA Wiki attribue cette inspiration à GTA Online ; pour GTA VI : BMW Série 3 (E30) **cabriolet**. Erreur démontrée.
- Contrôle final : 0 valeur masquée encore affichée, 0 ancienne inspiration, 0 ancienne valeur de places (sur les 81 fiches corrigées). npm test : 0 erreur.
- **Divergence et erreur démontrée :**
  - erreur démontrée = la source donne une valeur explicitement propre à GTA VI, différente de la nôtre (ex. Manufacturer « Bottcher ( GTA VI ) ») ;
  - divergence = valeurs différentes sans attribution claire au jeu, ou variante différente. Les divergences sont **masquées**, jamais remplacées.

## 2. Pfister Comet '88 (fiche du test SEO)
- Le poids (1 200 kg = GTA Online) n'est plus affiché nulle part (description, corps, données structurées) : vérifié dans le HTML.
- La valeur GTABase GTA 6 (1 340 kg) n'est **pas publiée** : source unique et fiche protégée par le test. Elle est gardée dans les données internes.

## 3. Constructeurs (6 + 1) : vérification
| Fiche | Ancien | GTA VI | Preuve |
|---|---|---|---|
| western-company-duster | Western Company | Bottcher | GTA Wiki, infobox par jeu |
| dinka-marquis | Dinka | Calder | GTA Wiki |
| ped-scorcher | PED | Del Perro | GTA Wiki + GTABase (Candyman Scorcher : Del Perro) |
| mammoth-streamer216 | Mammoth | Lapwing | GTA Wiki |
| mtl-wastelander | MTL | HVY | GTA Wiki |
| cartwright-biff | HVY / Cartwright | Cartright | GTA Wiki |
| jobuilt-hauler (fiche spéciale) | Cartwright | Cartright | GTA Wiki (Hauler) |

GTABase n'a pas de page GTA 6 pour ces modèles (404, absents du plan de site).

**Titres et H1 à harmoniser après le gel (proposition, rien appliqué ; URL inchangées) :**
| Page | Titre actuel | H1 actuel | Proposition |
|---|---|---|---|
| vehicules/western-company-duster/ | Western Company Duster GTA 6 : fiche et photo | Western Company Duster | Bottcher Duster |
| vehicules/dinka-marquis/ | Dinka Marquis GTA 6 : fiche, photo et caractéristiques | Dinka Marquis | Calder Marquis |
| vehicules/ped-scorcher/ | PED Scorcher GTA 6 : … | PED Scorcher | Del Perro Scorcher |
| vehicules/mammoth-streamer216/ | Mammoth Streamer216 GTA 6 : … | Mammoth Streamer216 | Lapwing Streamer216 |
| vehicules/mtl-wastelander/ | MTL Wastelander GTA 6 : … (figé) | MTL Wastelander | HVY Wastelander |
| vehicules/cartwright-biff/ | Cartwright Biff GTA 6 : … | Cartwright Biff | Cartright Biff |
| vehicules/jobuilt-hauler/ | JoBuilt Hauler GTA 6 : où le trouver… | JoBuilt Hauler | Cartright Hauler |

## 4. Les 32 fiches spéciales : contrôle individuel
Le contrôle porte sur ce qui est réellement affiché (bloc « Caractéristiques » et méta-données).

**Confirmées par GTABase GTA 6 (page de la variante ou du modèle de base) :**
- dinka-enduro : Dinka, Honda XL350/XR500/CB, 2 places ;
- imponte-phoenix-bloodbath : 2 places, propulsion ;
- vapid-dominator-buggy : Vapid, 2 places ;
- vapid-ganado : Vapid, 2 places ;
- progen-emerus-royal-ruby : 1 374 kg (Honeycomb Emerus) ;
- grotti-cheetah-95, declasse-vamos-74, pegassi-tempesta : rien d'autre que le nom n'est affiché ; pages GTABase présentes (Cheetah '95, Vamos '74, Mojito Tempesta).

**Confirmées par GTA Wiki :**
- kayak-crest : Crest ;
- hydroglisseur : Airgator ;
- obey-tailgater-s : 4 places, Audi RS 3.

**Corrigées (dde79deb) :**
- jobuilt-hauler : constructeur ;
- maibatsu-penumbra-shirley : transmission masquée ;
- mallard-flammes : transmission masquée ;
- shitzu-squalo : inspiration, places masquées, type « bateau de croisière ».

**Incertaines, conservées :**
- obey-tailgater-s : « propulsion » est la valeur de GTA Online (GTA Wiki), sans valeur GTA VI ; fiche du test SEO ;
- jobuilt-hauler : propulsion et 2 places sans source GTA VI ;
- phoenix-bloodbath, ganado, dominator-buggy : inspiration absente de GTABase.

**Sans caractéristique affichée, rien à vérifier :**
- bombora-s23, maibatsu-penumbra-ff, pegassi-infernus ;
- fiches génériques : helicoptere-toits, jet-ski, jets-militaires, moto-sportive, vedette, lapwing-stolen-valor.

**Déjà contrôlées (b18) :**
- bf-bandito-77, hauners-ridgway, vapid-stanier-55 : concordantes ;
- bravado-gauntlet-hellfire, imponte-ruiner, mammoth-dodo, pfister-comet-s2 : poids divergents, déjà non affichés ;
- granforma-zorrusso : transmission masquée.

## 5. Les 70 références GTABase absentes ou indisponibles
- 15 nouvelles adresses trouvées, dont :
  - **10 intégrées** (acdd74e8 ; nom et constructeur identiques) ;
  - 5 rejetées : Ripley (« Brute » chez GTABase, « HVY » chez nous, à arbitrer), Valiant Tempesta (page police sans constructeur), et Buccaneer Custom, Phantom, Rumpo Custom (autre variante).
- 55 sans page GTABase, cherchées sur GTA Wiki (b19) :
  - 35 « non confirmé » :
    - 16 sont du **contenu coupé** de GTA VI (« [CUT] ») ;
    - 4 sont seulement mentionnés ;
    - 13 sont absents de GTA VI ;
    - 2 n'ont pas de page.
    - Le statut est **cohérent** dans 35 cas sur 35.
  - 17 « confirmé » : GTA VI figure dans « Appears in ». Cohérent.
  - **pegassi-faggio** : GTA Wiki ne le liste pas dans GTA VI et cite le Ragno et le Nimbe (fiches distinctes). Ramené à « à confirmer » (c7fc614e).
  - **rb-s-ii** : pas de page propre ; GTA Wiki le documente sous le nom « Garda » (GTA VI). Cohérent, nom à réexaminer.
  - 1 « à confirmer » : GTA VI absent de « Appears in ». Cohérent.

## Bilan du lot véhicules
| Total | Vérifiés individuellement | Confirmés | Incorrects corrigés | Incertains (masqués ou conservés) | Restant |
|---|---|---|---|---|---|
| 362 fiches | 32 spéciales + 81 corrigées + 70 références | voir ci-dessus | 6 constructeurs, 6 inspirations, 5 places, 1 statut, 1 type, 10 adresses | 24 places, 17 transmissions, poids non vérifiés | 250 fiches du catalogue jamais confrontées une par une à GTA Wiki (seulement aux 68 contradictions GTABase) |
