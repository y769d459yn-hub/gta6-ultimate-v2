# Essais des mises à jour distantes (22/12/2026)

Banc d'essai : appli servie localement, modules natifs Contenu et Preferences simulés, serveur gta6facile.fr simulé avec un paquet construit par `app-contenu` (même empreinte de code que l'appli). Résultat : 13 / 13.

| Scénario | Résultat |
|---|---|
| Coupure réseau pendant le téléchargement | rien d'activé, dossier partiel effacé, échec noté |
| Fichier altéré (empreinte fausse) | refusé, contenu actuel gardé |
| Publication complète (page modifiée, données, nouvelle image, nouvelle fiche, page retirée) | téléchargée, activée au démarrage suivant |
| Page modifiée | affichée |
| Donnée modifiée | visible dans l'écran Codes de la nouvelle interface |
| Nouvelle fiche | dans la liste des véhicules et sa page s'ouvre |
| Fiche supprimée | absente de la liste |
| Nouvelle image | reçue et vérifiée |
| Page retirée du site | renvoi vers la rubrique |
| Version confirmée | démarrage sans erreur → confirmée |
| Version défectueuse (3 démarrages non confirmés) | retour à la version précédente |
| Version défectueuse | jamais retentée |

Condition en production : le paquet `/appli/contenu/` doit être construit avec les scripts de cette branche (fusion dans `main` à valider).
