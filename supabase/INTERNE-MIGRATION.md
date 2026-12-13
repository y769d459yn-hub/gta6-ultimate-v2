# Données internes hors du dépôt public (option B, Supabase)

État : **préparé, non migré**. Tant que les étapes 1 à 4 ne sont pas faites, le site fonctionne exactement comme avant
(mode transition : sans jeton, la publication utilise les fichiers du dépôt).

## Ce qui change

| Donnée | Avant | Après |
|---|---|---|
| Registre des glitchs `data/glitchs.json` (à vérifier, patchés, faux, historique) | dépôt public | Supabase `interne_fichiers`, admin ou jeton seulement |
| Sources `data/sources.json` | dépôt public | Supabase (idem) |
| Rapports texte `rapports/**` (Search Console, SEO, journal, suivi quotidien, brouillons) : 114 fichiers, 3,7 Mo | dépôt public | Supabase (idem) |
| Fiches de glitchs non publiées dans la table `contenu` | lisibles avec la clé publique | lisibles par l'admin et la publication seulement |
| `assets/admin-donnees.json` (fichier public du site) | registre complet des glitchs | glitchs publiés seulement ; l'admin connecté charge le reste depuis Supabase |
| Pages publiques, carte, appli, comptes, favoris, garages virtuels, votes | inchangés | inchangés (aucune requête Supabase de plus pour afficher une page) |

Accès (testés sur une base PostgreSQL locale, `supabase/tests/`, 32 contrôles) :
- visiteur (clé publique) : aucun accès aux données internes, ni avec un faux jeton ;
- joueur connecté non admin : aucun accès ;
- administrateur connecté : lecture et écriture ; chaque version remplacée est archivée (`interne_historique`) ;
- publication GitHub et contrôle quotidien : jeton dédié (en-tête `x-interne-token`), qui n'ouvre **que** ces données ;
  seule son empreinte SHA-256 est stockée ; révocable à tout moment ;
- la table des jetons n'est lisible par personne via l'API (pas même l'admin).

Aucune clé de service, aucun mot de passe de base n'est utilisé ni nécessaire.

## Manipulations à faire (propriétaire), dans l'ordre — seulement après validation

1. **Supabase → SQL Editor → New query** : coller tout `supabase/interne.sql`, **Run**. Résultat attendu : « Success. No rows returned ».
2. **Créer deux jetons** (même éditeur, une requête par jeton, en changeant le nom) :
   ```sql
   with j as (select encode(extensions.gen_random_bytes(32),'hex') as jeton),
   ins as (insert into public.interne_jetons (empreinte, nom)
           select encode(extensions.digest(convert_to(jeton,'UTF8'),'sha256'),'hex'), 'publication GitHub' from j returning nom)
   select j.jeton, ins.nom from j, ins;
   ```
   puis la même avec `'controle quotidien'`. Copier chaque jeton affiché (64 caractères) : il n'est montré qu'une fois.
   **Ne jamais le coller dans une conversation.**
3. **GitHub → dépôt → Settings → Secrets and variables → Actions** :
   - onglet *Secrets* → *New repository secret* : nom `INTERNE_JETON`, valeur = jeton « publication GitHub » ;
   - (plus tard, étape 6) onglet *Variables* → *New repository variable* : `INTERNE_OBLIGATOIRE` = `1`.
4. **Jeton du contrôle quotidien (Claude)** : je le demande via le formulaire sécurisé de l'environnement
   (hôte `shpzxvdubrqkastpvcgz.supabase.co`, en-tête `x-interne-token`) ; il est injecté par le proxy, je ne le vois jamais.
5. **Envoi initial** : GitHub → Actions → « Données internes : envoi » → *Run workflow* (valeurs par défaut).
   Vérifier dans le journal : `… fichier(s) enregistré(s)` et la liste finale. Contrôle croisé : Supabase → Table Editor → `interne_fichiers`.
6. **Bascule** (PR séparée, après accord) : retirer ces fichiers du dépôt (`git rm --cached`, `.gitignore`), activer
   `INTERNE_OBLIGATOIRE=1`. Dès lors une publication sans jeton valide s'arrête au lieu de publier des données incomplètes.
   La sauvegarde complète ajoute un `donnees-internes-AAAA-MM-JJ.zip` à la release en brouillon (visible des seuls administrateurs du dépôt).

Retour arrière : supprimer la variable `INTERNE_OBLIGATOIRE` et rétablir les fichiers depuis la release de sauvegarde ;
révoquer un jeton : `delete from public.interne_jetons where nom = '…';`.

## Historique Git public : point important

Retirer un fichier du dépôt ne le rend **pas** confidentiel rétroactivement : toutes les versions déjà publiées restent
lisibles dans l'historique (876 commits), les branches, les PR et les clones existants.
- Contrôle fait (13/12) : aucun secret (clé, mot de passe, certificat) dans l'arbre ni dans l'historique complet ;
  seuls des identifiants AdMob **de test** publics de Google. Les données concernées sont des notes de travail,
  des statistiques Search Console agrégées et le registre des glitchs.
- Options :
  1. **Accepter l'historique** (recommandé, sans coût) : les nouvelles données ne seront plus publiques à partir de la bascule.
  2. **Réécrire l'historique** (`git filter-repo` + poussée forcée de toutes les branches + demande à GitHub Support pour purger
     les vues en cache des PR) : destructif, casse les PR ouvertes (#251) et les liens vers d'anciens commits ; les clones et
     forks déjà faits ne sont pas effacés. Déconseillé.
  3. **Rendre le dépôt privé** : solution la plus complète, mais GitHub Pages sur dépôt privé exige un abonnement payant
     (GitHub Pro) → exclu sans votre accord.

## Phase 2 (non incluse, à décider)
- Les 240 images de travail de `rapports/` (≈ 13 Mo, planches véhicules) : stockage Supabase Storage privé ou release en brouillon.
- Les champs « sources » (adresses, dates de lecture) des autres fichiers `data/*.json`, nécessaires au build et aux contrôles.
