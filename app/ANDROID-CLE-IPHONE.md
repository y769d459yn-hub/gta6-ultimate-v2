# Clé d'envoi Google Play depuis l'iPhone (préparé le 24/12/2026, rien n'est lancé)

Rien n'est fait sans toi : la tâche n'existe qu'après fusion de la branche `claude/finalisation-24-12`, et seul toi la lances.

## Pourquoi c'est sûr
- La clé est fabriquée dans la machine jetable de GitHub (`keytool`, RSA 4096, validité 27 ans), puis enregistrée **directement** dans les secrets du dépôt (`ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`) et effacée de la machine (`shred`).
- Elle ne passe par aucun artefact, aucun fichier du dépôt ni aucun journal : le mot de passe est masqué, et seule l'empreinte SHA-256 publique est affichée.
- Elle ne remplace jamais une clé existante : la tâche s'arrête si `ANDROID_KEYSTORE_B64` existe déjà.
- Avec la « signature par Google Play » (activée par défaut), Google garde la vraie clé de signature de l'appli. Cette clé-ci sert seulement à envoyer les paquets. Si elle est perdue un jour, elle se remplace dans la Play Console (Intégrité de l'appli → Demander la réinitialisation de la clé d'importation).
- Limite à connaître : tu n'en as pas de copie hors de GitHub. C'est acceptable grâce à cette réinitialisation possible ; sinon, utilise la méthode sur ordinateur (`PUBLIER-DEPUIS-IPHONE.md`, étape 6).

## Ce que tu fais (environ 3 minutes, dans Safari)
1. Prérequis : le secret `GH_SECRETS_TOKEN` existe déjà (c'est lui qui a enregistré le certificat iOS). Je n'ai pas pu le vérifier d'ici : le proxy refuse la liste des secrets. Vérifie-le dans GitHub → Settings → Secrets and variables → Actions.
2. GitHub → Actions → **Application mobile** → Run workflow → branche `main` → tâche **cle-android** → Run.
3. Résultat attendu : coche verte, puis les deux secrets `ANDROID_KEYSTORE_*` apparaissent dans la liste.
4. Ensuite, tâche **play** → paquet `.aab` à importer toi-même dans la Play Console (test fermé). La Play Console demande un compte à 25 $ : c'est une dépense, à ta décision.

## Ce qui reste à toi seul
- Compte Play Console (25 $, vérification d'identité, téléphone Android prêté pour la vérification).
- Lancer `cle-android`, puis `play`.
- Importer le `.aab` et remplir la fiche : sécurité des données, classification du contenu, public cible, coordonnées. Les réponses sont dans `app/store/FICHE-STORES.md` et `rapports/appli/publication/AUDIT-PUBLICATION.md`.
- Test fermé, obligatoire pour un compte personnel récent : au moins 12 testeurs pendant 14 jours, avant de demander l'accès à la production.
