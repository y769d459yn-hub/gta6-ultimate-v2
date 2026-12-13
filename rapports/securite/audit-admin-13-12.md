# Audit de sécurité de l'administration (13/12/2026)

## assets/admin-donnees.json (public, 597 Ko)
- Contenu : données d'origine des rubriques éditables (actualités 11, astuces 65, codes 61, missions 137, dossiers 15, encyclopédie 31, lieux 72, véhicules 30, glitchs 16, versions 3), avec leurs sources (URL), notes internes et historique des glitchs (y compris non publiés).
- Aucune clé, aucun jeton, aucun mot de passe, aucune adresse e-mail, aucun identifiant ni aucune donnée d'utilisateur. Les 5 champs « auteur » sont les signatures publiques des journalistes des articles sources.
- Ces données ne sont pas confidentielles au sens technique : **le dépôt GitHub est public**, donc data/*.json (même contenu, sources et registre des glitchs compris) se lit déjà sur raw.githubusercontent.com. Retirer seulement admin-donnees.json ne protégerait rien.
- Depuis #250, le fichier n'est plus embarqué dans les applis.

## Protections de l'administration (tests en lecture avec la clé publique, 13/12)
- Table admins : lecture refusée (42501). Table espace (données des comptes) : refusée. Table glitch_votes : refusée.
- Fonctions admin_stats et admin_comptes : refusées (401) sans compte administrateur. est_admin renvoie false.
- Table contenu : lecture publique (voulu : contenu publié). Écriture : politique « admin modifie le contenu » (est_admin()). Aucun essai d'écriture n'a été fait, pour ne pas risquer de modifier les données.
- Page admin : contrôle est_admin() avant affichage. La protection réelle reste côté Supabase (RLS et fonctions security definer) ; la page n'est qu'une interface.
- Recherche de secrets dans les fichiers suivis (hors docs/) : aucune clé privée, clé de service, jeton GitHub, certificat ou fichier de signature.

## Si certaines informations doivent rester strictement internes (à valider)
1. Rendre le dépôt privé. GitHub Pages sur un dépôt privé exige un forfait payant (GitHub Pro), sinon il faut un autre hébergement : c'est une dépense, donc l'accord du propriétaire est nécessaire.
2. Sans dépense : sortir les champs internes (sources, notes, historique, glitchs non publiés) vers un dépôt privé séparé, ou vers une table Supabase `registre_interne` en RLS « lecture et écriture : est_admin() » uniquement. La publication lirait alors ces champs avec une clé de service stockée en secret GitHub, que le propriétaire ajoute lui-même. admin-donnees.json ne contiendrait plus que le contenu public, et la page admin lirait le reste via Supabase après connexion. Ce chantier d'architecture et de sécurité se fera dans une PR séparée, après accord.
