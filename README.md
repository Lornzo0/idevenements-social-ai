# IDévénements Social AI

Tableau de bord du compte Instagram professionnel @idevenements : audience, meilleurs formats, meilleurs jours et heures, top et flop des publications, enseignements automatiques.

## Comment ça marche

- `index.html` : le tableau de bord (une seule page, sans framework). Bouton « démo » pour tester sans Instagram.
- `api/login.js` : envoie vers la page de connexion officielle d'Instagram.
- `api/callback.js` : récupère le code d'Instagram et l'échange contre un jeton valable 60 jours.
- `api/data.js` : va chercher profil, publications, statistiques et audience, et rafraîchit le jeton automatiquement.
- `api/_store.js` : mémoire serveur (Upstash Redis) qui garde la connexion Instagram.
- `api/logout.js` : oublie la connexion.

Connexion utilisée : **Instagram API with Instagram Login** (pas besoin de page Facebook).
La personne qui gère le compte Instagram se connecte **une seule fois** : le jeton est gardé côté serveur, et toute l'équipe voit les stats sur n'importe quel appareil, sans partager de mot de passe. Le jeton est rafraîchi automatiquement chaque semaine.

## Mise en ligne (Vercel)

1. Importer ce dépôt dans Vercel (aucun réglage de build).
2. Vercel > projet > Storage : créer une base **Upstash for Redis** (offre gratuite) et la connecter au projet.
3. Variables d'environnement : `IG_APP_ID` et `IG_APP_SECRET` (Meta for Developers > Instagram > Configuration de l'API avec connexion Instagram > Configurer la connexion professionnelle Instagram).
4. Dans Meta, URL de redirection OAuth : `https://<adresse-du-site>/api/callback`.
5. Ajouter @idevenements comme testeur Instagram de l'app (Rôles de l'app) et accepter l'invitation depuis Instagram.
