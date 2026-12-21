# Déployer AgadirToursHub sur Hostinger

Une seule application Node.js contient le site, l'admin (`/admin`) et l'API (`/api/...`).
Offre nécessaire : Business, Unlimited ou Cloud.

## 1. Base de données

Dans phpMyAdmin, onglet Importer, dans cet ordre et une seule fois chacun :

1. `database/01_schema.sql` (**efface tout** : ne jamais le relancer en production)
2. `database/02_seed.sql`
3. `database/03_bookings_round_trip.sql` (sauf si `bookings` a déjà la colonne `trip_type`)

## 2. Dossier des photos

Dans le gestionnaire de fichiers, créer `agadirtourshub-uploads` dans le dossier personnel
(`/home/uXXXXXXXXX/`), à côté de `domains`. Hostinger remplace le dossier de l'application
à chaque déploiement : des photos rangées dedans seraient perdues.

## 3. Application

Sites web → Ajouter un site web → Application web Node.js → importer le dépôt GitHub, branche `main`.
Framework Next.js, Node 22 ou plus, commande de build `npm run build`.

Le build utilise Webpack (`next build --webpack`) : le serveur Hostinger ne peut pas charger
Turbopack (GLIBC trop ancienne). Ne pas retirer cette option.

## 4. Variables d'environnement

| Variable | Valeur |
| --- | --- |
| `DB_HOST` | `127.0.0.1` (pas `localhost`) |
| `DB_PORT` | `3306` |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | ceux de la base |
| `JWT_SECRET` | 32 caractères aléatoires ou plus |
| `SITE_URL`, `NEXT_PUBLIC_SITE_URL` | `https://le-domaine` sans `/` final |
| `UPLOAD_DIR` | le chemin complet du dossier de l'étape 2 |
| `SMTP_*`, `MAIL_FROM`, `ADMIN_NOTIFY_EMAIL` | facultatif, pour les emails |

`DATABASE_URL`, créée par Hostinger quand on relie la base, remplace les `DB_*`.
Si `DB_HOST` existe aussi, ce sont les `DB_*` qui comptent.
Les variables `NEXT_PUBLIC_*` sont lues au moment du build : redéployer après un changement.

## 5. Vérifier

- `/api/health` doit répondre `{"ok":true,"database":"connected"}`.
- `unreachable` : vérifier `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, puis redémarrer.
- Si la base est injoignable, le site affiche le contenu intégré au code au lieu d'une erreur.

## 6. Compte admin

Sur son ordinateur, dans le dossier du projet (après `npm install`) :

```
npm run create-admin -- mon@email.com --sql
```

Coller la ligne `INSERT INTO admin_users ...` dans phpMyAdmin, onglet SQL. Relancer la même
commande sert aussi à changer un mot de passe oublié.

## 7. Tester les photos

Envoyer une photo depuis l'admin, redéployer, puis vérifier qu'elle est toujours là.
Sinon, `UPLOAD_DIR` est mal réglé.
