# GF Facile — préparation de la nouvelle application Android

Statut : brouillon, NE PAS compiler ni publier. Application Android distincte, sans modification de main, du site ou de la version iOS distribuée.

## Identité
- Nom public : GF Facile.
- Identifiant d’application : fr.gffacile.app. Le namespace Java historique reste interne.
- Icône native originale : boussole et livre sur fond sombre. Préparer aussi une icône Play Store 512 × 512 et une bannière distincte, sans marque tierce.
- Schéma de retour : fr.gffacile.app://auth. Adapter le JavaScript dans une copie Android isolée, puis valider les redirections OAuth avant diffusion. Ne pas modifier les réglages de production sans autorisation.

## Proposition de fiche française
Nom : GF Facile

Description courte : Carte interactive, guides et suivi de progression en français.

Description : GF Facile est un guide communautaire indépendant en français pour les joueurs. Consultez une carte interactive, retrouvez les guides et organise vos missions, vos collections et votre progression. Cette application est un guide non officiel, et non un jeu. Elle n’est ni affiliée à Rockstar Games ou Take-Two Interactive, ni approuvée par ces sociétés.

## Contrôles bloquants avant diffusion
- Faire un inventaire exhaustif du contenu embarqué (images, cartes, vidéos, textes, métadonnées et ressources statiques). Retirer ou remplacer les éléments dont les droits d’utilisation ne sont pas établis. Une attribution seule ne constitue pas une autorisation. Voir ../DROITS-ET-STORES.md.
- Préparer le contenu Android dans un espace distinct du site et de l’application iOS : en-têtes, écrans d’accueil, logo, titres, dialogues, partage, liens et crédits. Vérifier les écrans réellement affichés.
- Le module Android de mises à jour distantes et sa superposition sont actuellement désactivés. Ne réactiver que pour une source Android dédiée, dont le contenu a été contrôlé.
- Produire les captures téléphone/tablette et la vidéo à partir du véritable contenu Android conforme; ne pas réutiliser les anciens visuels.
- Vérifier le contrat OAuth et le schéma de retour, l’isolation des comptes, la politique de confidentialité et les déclarations Play Console. Tester sur appareil réel.
- Vérifier que le compte reste éligible selon la réponse Google Play. Ne soumettre qu’après validation des contrôles et autorisation explicite.
- Lever alors seulement le blocage Gradle, après audit des tâches et de la configuration Android. Aucune assurance d’acceptation par Google Play.

Aucun build ni envoi aux stores n’est demandé par cette branche.
