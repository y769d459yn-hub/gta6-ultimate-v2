# « Se connecter avec Apple » : ce qu'il reste à faire avec ton compte Apple

Tout le code est prêt dans l'appli (branche `app-mobile`) :
- module natif `ApplePlugin` (fenêtre officielle d'Apple) ;
- droit `com.apple.developer.applesignin` dans `App.entitlements` ;
- bouton « Continuer avec Apple » au-dessus de Google, **sur iPhone seulement** (Apple ne l'exige pas sur Android) ;
- session Supabase par `signInWithIdToken`, avec un nonce vérifié ;
- révocation de l'accès Apple avant la suppression du compte (exigence d'Apple), via la fonction `app/supabase/functions/apple`.

Essais faits sans compte Apple, sur un iPhone simulé avec un faux Supabase :
- le bouton est bien placé, et absent sur Android ;
- le jeton et le nonce sont envoyés à Supabase, et le nom est gardé ;
- favoris et progression sont fusionnés et envoyés ;
- à la suppression du compte, la révocation passe **avant** la suppression.

La signature du secret Apple est vérifiée. Le module natif compile avec Xcode 26.

**État au 18/12 (soir)** : étapes 1 à 4 faites et contrôlées en ligne (fonction `apple` déployée sans « Verify JWT » legacy, secrets présents, table inaccessible depuis l'appli et le site). Si la révocation Apple échoue à la suppression du compte, l'appli réessaie puis conserve le compte (et le jeton) sauf accord explicite. **Reste l'étape 5 (TestFlight).**

**Contrôle du 22/12 (lecture seule, sans connexion)** : fournisseur Apple activé dans Supabase ; fonction `apple` en ligne, secrets présents (elle répond « non connecté » et non « configuration incomplète ») ; droit `com.apple.developer.applesignin` présent et accepté par la signature TestFlight. Le bouton « Continuer avec Apple » s'affiche sur iPhone dans l'écran Compte, au-dessus de Google.

Interventions restantes :
1. Fonction `apple` : aucun redéploiement nécessaire. La version en ligne répond avec les champs `etape` et `detail` (« 403 invalid JWT… » pour un jeton invalide), présents seulement dans la dernière version du dépôt (19/12) ; l'ancienne version ne renvoyait que `erreur`.
2. Essai réel sur TestFlight : Profil → compte → « Continuer avec Apple », puis Paramètres → supprimer le compte d'essai (la révocation Apple doit passer avant la suppression).
3. En cas d'erreur « provider not enabled » ou « invalid audience » : vérifier que Client IDs contient exactement `fr.gta6facile.app` (étape 3).

Il reste 5 étapes, toutes faisables depuis l'iPhone (Safari), **après** l'inscription Apple Developer. Compte environ 20 minutes.

## 1. App ID : cocher « Sign In with Apple »
developer.apple.com/account/resources/identifiers/list → `fr.gta6facile.app` (ou à la création de l'App ID, voir `INSTALLER-SUR-IPHONE.md`) → Capabilities → cocher **Sign In with Apple** → Save.

## 2. Clé « Sign in with Apple » (pour la révocation)
1. developer.apple.com/account/resources/authkeys/list → **+**.
2. Nom `Connexion Apple`, cocher **Sign in with Apple** → Configure → App ID principal `fr.gta6facile.app` → Save → Continue → Register.
3. Note le **Key ID**, puis touche **Download**. Le fichier `.p8` ne se télécharge qu'une fois.
4. Dans Fichiers, renomme-le en `.txt` pour pouvoir copier son texte, comme pour la clé TestFlight.

## 3. Supabase : activer Apple
Tableau de bord Supabase → Authentication → Sign In / Providers → **Apple** → Enable.
- **Client IDs** : `fr.gta6facile.app`.
- « Secret Key (for OAuth) » : à laisser vide. La connexion se fait dans l'appli, pas par le site.
- Save.

## 4. Supabase : table et fonction de révocation
1. SQL Editor → New query → colle le contenu de `app/supabase/apple.sql` → Run.
2. Edge Functions → **Deploy a new function** → « Via Editor » → nom `apple` → colle `app/supabase/functions/apple/index.ts` → Deploy.
3. Edge Functions → **Secrets** → ajoute :

| Nom | Valeur |
|---|---|
| `APPLE_TEAM_ID` | ton Team ID (10 caractères) |
| `APPLE_KEY_ID` | Key ID de l'étape 2 |
| `APPLE_KEY_P8` | tout le texte du fichier `.p8` |
| `APPLE_CLIENT_ID` | `fr.gta6facile.app` |

Puis supprime le fichier `.txt` de ton iPhone. Rien de tout cela n'entre dans le dépôt public.

## 5. Essai sur TestFlight
Profil → Se connecter → **Continuer avec Apple** :
- le compte s'ouvre et les favoris se synchronisent ;
- Mon espace → **Supprimer mon compte** fonctionne ;
- iPhone, Réglages → [ton nom] → Connexion avec Apple : l'appli GTA 6 Facile ne doit plus y figurer.

Si le bouton affiche une erreur « provider not enabled » : l'étape 3 n'est pas faite.
