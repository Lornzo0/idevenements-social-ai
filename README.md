# IDévénements Social AI

Tableau de bord du compte Instagram professionnel @idevenements : audience, meilleurs formats, meilleurs jours et heures, top et flop des publications, enseignements automatiques.

## Comment ça marche

- `index.html` : le tableau de bord (une seule page, sans framework). Bouton « démo » pour tester sans Instagram.
- `api/login.js` : envoie vers la page de connexion officielle de Meta (Unified login).
- `api/callback.js` : échange le code contre un jeton « utilisateur système » qui n'expire pas, et retrouve le compte Instagram partagé.
- `api/data.js` : va chercher profil, publications, statistiques et audience, sur graph.facebook.com.
- `api/_store.js` : mémoire serveur (Upstash Redis) qui garde la connexion Instagram.
- `api/logout.js` : oublie la connexion.

Connexion utilisée : **Instagram API with Unified Login** (Facebook Login for Business + configuration). C'est la seule méthode proposée aux nouvelles apps Meta depuis fin 2026. Pas besoin de page Facebook, mais le compte Instagram doit être dans un portefeuille business.
La personne qui gère le compte Instagram se connecte **une seule fois** : le jeton est gardé côté serveur, et toute l'équipe voit les stats sur n'importe quel appareil, sans partager de mot de passe. Le jeton n'expire pas.

## Mise en ligne (Vercel)

1. Importer ce dépôt dans Vercel (aucun réglage de build).
2. Vercel > projet > Storage : créer une base **Upstash for Redis** (offre gratuite) et la connecter au projet.
3. Dans Meta, cas d'utilisation Instagram > « API setup with Unified login » : créer une configuration (variante Générale, token utilisateur système, expiration Jamais, actif : comptes Instagram, autorisations `instagram_basic` + `instagram_manage_insights`).
4. Dans Meta, Facebook Login for Business > Paramètres > URI de redirection OAuth valides : `https://<adresse-du-site>/api/callback`.
5. Variables d'environnement Vercel : `META_APP_ID`, `META_APP_SECRET` (Paramètres de l'app > Général) et `META_CONFIG_ID` (ID de la configuration).
6. Tant que l'app Meta est en mode développement, la personne qui se connecte doit avoir un rôle dans l'app (Rôles dans l'application).
