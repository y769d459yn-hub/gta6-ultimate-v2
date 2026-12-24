# Test réel avec deux comptes distincts (préparé le 24/12/2026)

Ces tests sont natifs. Seuls les comptes de test sont utilisés ; aucun compte d'utilisateur n'est touché.

## Préparation (5 min)
- **Compte T1** : e-mail + mot de passe, avec une adresse à toi (par exemple « Masquer mon adresse e-mail » d'iCloud). Confirme le lien reçu.
- **Compte T2** : « Continuer avec Apple » sur l'iPhone, avec « Masquer mon adresse e-mail ».
- Facultatif, **compte T3** : Google, pour vérifier ce fournisseur.
- Appareils : l'iPhone (TestFlight, nouveau build) et Safari (site gta6facile.fr), sur l'iPhone ou un autre appareil.

## Scénarios (cocher chaque résultat)
| # | Action | Résultat attendu |
|---|---|---|
| 1 | Site, sans compte : 2 favoris, 1 mission cochée. Se connecter avec T1 → OK à la question « progression rattachée à aucun compte » | Favoris et mission dans T1 |
| 2 | Appli : se connecter avec T1 | Mêmes favoris et mission |
| 3 | Appli : pseudo, avatar, bannière, 1 repère personnel, 1 « Lire plus tard », véhicule en vedette du garage | Après « Synchroniser » ou réouverture du site, puis reconnexion sur un autre appareil : tout est présent |
| 4 | Appli en mode Avion : retirer 1 favori, ajouter 1 repère. Site : ajouter 1 autre favori. Couper le mode Avion, rouvrir l'appli | Favori retiré absent partout, les deux ajouts présents |
| 5 | Site : se déconnecter de T1, se connecter avec T2 | **Aucune** donnée de T1 dans T2 |
| 6 | Site : se déconnecter de T2, se reconnecter avec T1 | Les données de T1 reviennent, rien de T2 |
| 7 | Appli : se déconnecter, se connecter avec T2 | Appareil vidé, aucune donnée de T1 ; T2 a ses propres données |
| 8 | Mot de passe oublié (T1) : lien reçu → nouveau mot de passe de 8 caractères ou plus | Connexion avec le nouveau mot de passe |
| 9 | Appli : Paramètres → supprimer le compte T2 (Apple) | Révocation Apple d'abord, puis suppression ; Réglages iPhone → Connexion avec Apple : GTA6Facile n'apparaît plus |
| 10 | Supprimer le compte T1 (site) | Connexion impossible ensuite ; données de T1 effacées |

## Contrôle côté Supabase (lecture seule, après le scénario 7)
```sql
select u.email, e.maj, jsonb_array_length(coalesce(e.donnees->'favs','[]')) as favoris,
  (select jsonb_array_length(a.reperes) from public.espace_appli a where a.user_id = u.id) as reperes
from auth.users u left join public.espace e on e.user_id = u.id
where u.email in ('ADRESSE_T1', 'ADRESSE_T2');
```
Après les scénarios 9 et 10, la même requête ne doit plus renvoyer aucune ligne.

## En cas d'écart
Note le numéro du scénario et ce qui s'affiche. Ne supprime rien d'autre : on corrige à partir de la sauvegarde `sauvegarde.espace_20261224`.
