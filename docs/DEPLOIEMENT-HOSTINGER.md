# Mettre le site en ligne sur Hostinger

Tout tourne dans **une seule application Node.js** : le site, le tableau de bord
`/admin` et l'API (`app/api/...`). Elle se connecte à la base MySQL du même
compte Hostinger. Il n'y a pas de serveur Python ni de service externe.

**Il faut une offre Hostinger qui accepte les applications Node.js** : Business
(ou « Unlimited ») ou Cloud. L'offre la plus basique ne fait tourner que du PHP.

---

## 1. La base de données

La base est déjà créée, et `01_schema.sql` et `02_seed.sql` sont déjà importés.

1. hPanel → **Bases de données** → **phpMyAdmin** → ouvrez votre base.
2. Onglet **Importer** → choisissez `database/03_bookings_round_trip.sql` → **Exécuter**.
   Ce fichier ajoute les colonnes des transferts aller-retour. Ne l'importez qu'une fois.
3. Notez le **nom de la base**, l'**utilisateur** et son **mot de passe**.

## 2. Le dossier des photos

Chaque mise en ligne remplace le dossier de l'application. Les photos envoyées
depuis l'admin doivent donc être rangées **en dehors** de ce dossier.

1. hPanel → **Gestionnaire de fichiers**. Notez votre dossier personnel, du type
   `/home/u123456789`.
2. Créez-y un dossier `agadirtourshub-uploads`, à côté de `domains`, pas dedans.
3. Le chemin complet, par exemple `/home/u123456789/agadirtourshub-uploads`,
   sera la valeur de `UPLOAD_DIR`.

## 3. Créer l'application depuis GitHub

1. hPanel → **Sites web** → **Créer un site** → **Web App**.
2. Choisissez votre domaine, ou un domaine temporaire pour tester.
3. **Importer votre dépôt Git** → **Se connecter avec GitHub** → autorisez →
   choisissez `mohamednafii/agadirtourshub`.
4. **Paramètres de build** :
   - Framework : **Next.js**
   - Version de Node : **22.x** ou **24.x**
   - Gestionnaire de paquets : **npm**
   - Commande de build : `npm run build`. Elle utilise Webpack (`next build --webpack`) :
     le serveur Hostinger ne peut pas charger Turbopack (GLIBC trop ancienne). Ne retirez pas cette option.
5. **Variables d'environnement** : ajoutez celles de l'étape 4 (bouton **Modifier**,
   ou **Importer .env**).
6. **Déployer**.

## 4. Variables d'environnement

Elles restent chez Hostinger et ne sont jamais dans GitHub.

### Base de données

| Variable | Valeur |
|---|---|
| `DB_HOST` | `127.0.0.1` (pas `localhost`, que Node.js refuse) |
| `DB_PORT` | `3306` |
| `DB_NAME` | le nom de la base |
| `DB_USER` | l'utilisateur de la base |
| `DB_PASSWORD` | son mot de passe |

Autre possibilité : si vous reliez la base depuis **Sites web → Gérer → Bases de
données → Ajouter à l'app**, Hostinger crée lui-même une variable `DATABASE_URL`.
Elle suffit, et les 5 variables ci-dessus deviennent inutiles.

### Admin et site

| Variable | Valeur |
|---|---|
| `JWT_SECRET` | longue chaîne aléatoire (voir ci-dessous) |
| `SITE_URL` | adresse du site, ex. `https://www.agadirtourshub.com` (sans `/` final) |
| `NEXT_PUBLIC_SITE_URL` | la même adresse |
| `UPLOAD_DIR` | le dossier de l'étape 2 |

Pour générer `JWT_SECRET`, lancez sur votre ordinateur :

```
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

### Emails (facultatif, mais conseillé)

Créez d'abord une boîte mail dans hPanel → **E-mails**, par exemple `contact@votre-domaine.com`.

| Variable | Valeur |
|---|---|
| `SMTP_HOST` | `smtp.hostinger.com` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | l'adresse email complète |
| `SMTP_PASSWORD` | le mot de passe de cette boîte |
| `MAIL_FROM` | la même adresse |
| `ADMIN_NOTIFY_EMAIL` | l'adresse qui reçoit les nouvelles réservations et les nouveaux messages |

Sans ces variables, le site fonctionne, mais aucun email n'est envoyé.

### Infos affichées sur le site (facultatif)

`NEXT_PUBLIC_WHATSAPP_NUMBER` (chiffres seulement, ex. `2126XXXXXXXX`),
`NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_EMAIL`,
`NEXT_PUBLIC_SOCIAL_INSTAGRAM`, etc. La liste complète est dans `.env.example`.

> Les variables `NEXT_PUBLIC_...` sont intégrées au moment du build : après une
> modification, cliquez sur **Redéployer**. Pour les autres, un **Redémarrer** suffit.

## 5. Vérifier

Ouvrez `https://votre-domaine/api/health` :

- `{"ok":true,"database":"connected"}` : tout est bon.
- `{"ok":false,"database":"unreachable"}` : vérifiez `DB_HOST=127.0.0.1`, le nom
  de la base, l'utilisateur et le mot de passe, puis cliquez sur **Redémarrer**.

### Les nouvelles excursions livrées avec le site

Quand une nouvelle version du site apporte des excursions, elle les ajoute
elle-même à la base, une seule fois, au premier démarrage
(`lib/server/content-updates.ts`). Rien à importer. Elle ne touche jamais aux prix
ni aux textes que vous avez modifiés dans l'admin. Le journal de l'application
affiche alors `[content] ... applied.`

## 6. Créer le compte admin

Il n'y a pas d'inscription publique : le compte se crée une seule fois, depuis
votre ordinateur.

1. Dans le dossier du projet, lancez :
   ```
   npm run create-admin -- votre@email.com --sql
   ```
2. Tapez le mot de passe deux fois (10 caractères minimum). Il ne s'affiche pas.
3. Le script affiche une ligne `INSERT INTO admin_users ...`. Copiez-la.
4. phpMyAdmin → votre base → onglet **SQL** → collez → **Exécuter**.
5. Ouvrez `https://votre-domaine/admin` et connectez-vous.

Le mot de passe n'est enregistré que sous forme chiffrée. Pour le changer plus
tard : page **Mon compte** de l'admin, ou relancez la même commande.

## 7. Les mises à jour

Avec l'**auto-déploiement** activé (tableau de bord du site, à côté du domaine),
chaque envoi sur la branche `main` de GitHub remet le site à jour tout seul.
Sinon, cliquez sur **Redéployer**.

Les modifications faites dans l'admin (textes, prix, photos, publication)
apparaissent sur le site en quelques secondes, sans redéployer.

## Dépannage

| Problème | Solution |
|---|---|
| `/api/health` dit `unreachable` | `DB_HOST` doit être `127.0.0.1`. Vérifiez les identifiants, puis **Redémarrer**. |
| Les photos disparaissent après une mise à jour | `UPLOAD_DIR` manque ou pointe dans le dossier de l'app (étape 2). |
| La connexion admin ne marche pas | Le compte est-il créé (étape 6) ? Après 5 erreurs, la connexion est bloquée 15 minutes. |
| Un changement de téléphone ou WhatsApp n'apparaît pas | C'est une variable `NEXT_PUBLIC_...` : cliquez sur **Redéployer**. |
| Aucun email n'arrive | Vérifiez les variables `SMTP_...`. Regardez aussi dans les spams. |

---

## Travailler en local

1. Copiez `.env.example` en `.env.local` et remplissez la partie base de données.
   Mettez entre guillemets un mot de passe qui contient `#`, par exemple
   `DB_PASSWORD="abc#123"`.
2. `npm install`, puis `npm run dev`, puis ouvrez http://localhost:3000.

Sans base configurée, le site affiche le contenu intégré (dossier `data/`), et
l'admin ne fonctionne pas.
