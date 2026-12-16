# Connexion avec Apple : pas à pas pour le propriétaire

État vérifié le 16/12/2026 : le code est prêt (branche `app-mobile`, détails dans `app/CONNEXION-APPLE.md`). Côté Supabase, seuls Google et l'e-mail sont activés. **Apple n'est pas encore activé.** C'est obligatoire avant la soumission, selon la règle 4.8 d'Apple : quand Google est proposé, Apple doit l'être aussi.

**Prérequis** : compte Apple Developer actif (99 $/an, à payer par toi uniquement) et ton **Team ID** (developer.apple.com → Membership).

| # | Où | Action | Temps |
|---|---|---|---|
| 1 | developer.apple.com → Identifiers | `fr.gta6facile.app` → cocher **Sign In with Apple** → Save | 2 min |
| 2 | developer.apple.com → Keys | **+** → nom « Connexion Apple », cocher Sign in with Apple → App ID `fr.gta6facile.app` → Register → noter le **Key ID** → **Download** le `.p8` (un seul téléchargement possible) | 4 min |
| 3 | Supabase → Authentication → Providers → Apple | Enable ; Client IDs = `fr.gta6facile.app` ; Secret Key vide → Save | 2 min |
| 4 | Supabase → SQL Editor, puis Edge Functions | coller `app/supabase/apple.sql` → Run ; fonction `apple` (copier `app/supabase/functions/apple/index.ts`) → Deploy ; ajouter les secrets `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_KEY_P8` (texte du .p8), `APPLE_CLIENT_ID` = `fr.gta6facile.app` | 8 min |
| 5 | iPhone, build TestFlight | Profil → Continuer avec Apple → favoris synchronisés → Supprimer mon compte → vérifier dans Réglages que l'appli n'est plus liée | 5 min |

Sécurité :
- le `.p8`, le Team ID et les secrets ne passent **jamais** par la conversation ni par le dépôt ; supprime le fichier de l'iPhone après l'étape 4 ;
- l'étape 4 modifie la base Supabase : c'est toi qui l'exécutes, quand tu le décides (ce n'est pas la migration #253, qui reste en brouillon).

Après l'étape 3, je peux vérifier sans secret que le fournisseur Apple est actif (réglages publics de Supabase). L'étape 5 n'est validée que sur un iPhone réel, pas sur simulateur.
