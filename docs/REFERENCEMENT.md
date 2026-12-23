# Référencement (Google, Bing)

Le site est prêt pour les moteurs de recherche. Ce guide dit ce qui est automatique,
ce que vous devez faire une fois, et comment gagner des visiteurs ensuite.

## Ce qui est automatique

| Adresse | Rôle |
| --- | --- |
| `/sitemap.xml` | La liste de toutes les pages, dans les 4 langues, avec leurs photos et la date du dernier changement. Une excursion ajoutée dans l'admin y entre toute seule. |
| `/robots.txt` | Autorise les moteurs et leur indique le sitemap. |
| `/2b8da88fccfb20dcdfee5c7d46d429a7.txt` | Prouve à Bing que l'envoi des pages (`npm run index-now`) vient de vous. |

## 1. Inscrire le site sur Google (une seule fois)

1. Ouvrez <https://search.google.com/search-console> avec le compte Google de l'entreprise.
2. **Ajouter une propriété** → **Domaine** → `agadirtourshub.com`.
3. Google donne un texte qui commence par `google-site-verification=`. Copiez-le.
4. Dans Hostinger : hPanel → **Domaines** → `agadirtourshub.com` → **DNS / Serveurs de noms** →
   ajoutez un enregistrement **TXT**, nom `@`, valeur : le texte copié.
5. Revenez sur Google → **Valider**. Si cela échoue, attendez une heure et réessayez.
6. Menu **Sitemaps** → tapez `https://agadirtourshub.com/sitemap.xml` → **Envoyer**.
7. Menu **Inspection de l'URL** → collez une adresse → **Demander une indexation**. Faites-le pour :
   - `https://agadirtourshub.com/`, `/excursions`, `/activities`, `/transfers`
   - `https://agadirtourshub.com/fr`, `/fr/excursions`, `/fr/activities`, `/fr/transfers`

Google limite ces demandes à une dizaine par jour. Les autres pages viennent par le sitemap.
Comptez de quelques jours à quelques semaines.

*Autre méthode pour les étapes 2 à 5 :* propriété **Préfixe de l'URL**, méthode **Balise HTML**. Mettez
le code dans la variable `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` de Hostinger, puis redéployez.

## 2. Bing, Yahoo, DuckDuckGo

Après une mise en ligne qui change les pages :

```bash
npm run index-now
```

Pour voir les résultats, créez un compte sur <https://www.bing.com/webmasters> et choisissez
« Importer depuis Google Search Console ».

## 3. Les recherches visées

Choisies d'après les suggestions de Google (décembre 2026) en anglais, français, espagnol et arabe.
Google ne donne pas le nombre exact de recherches : la Search Console montrera les vrais chiffres.

| Page | Anglais | Français | Espagnol | Arabe |
| --- | --- | --- | --- | --- |
| `/excursions` | agadir excursions, day trips from agadir | excursion agadir | excursiones desde agadir | رحلات سياحية من أكادير |
| `/activities` | things to do in agadir | que faire à agadir, activité agadir | qué hacer en agadir | أنشطة / أماكن سياحية في أكادير |
| `/transfers` | agadir airport transfer, taxi agadir airport | transfert / taxi aéroport agadir | traslado aeropuerto agadir | النقل من مطار أكادير |
| Paradise Valley | paradise valley agadir | paradise valley, vallée du paradis | paradise valley agadir | وادي الجنة أكادير |
| Timlaline | timlalin dunes, sandboarding agadir | dunes timlaline | dunas agadir | كثبان تيملالين |
| Quad | quad biking agadir | quad agadir | quad agadir | كواد أكادير |
| Chameau | camel ride agadir | balade chameau agadir | paseo camello agadir | ركوب الجمال أكادير |
| Transferts | agadir airport to taghazout, agadir to marrakech | aéroport agadir taghazout | agadir marrakech | أكادير مراكش |

Les textes se modifient dans `i18n/*.ts` (`server.hubs`) et `data/seo.ts`. Après une modification,
changez aussi la date `contentUpdated` dans `config/site.ts`.

## 4. Ce qui fera vraiment monter le site

1. **Google Business Profile** (<https://business.google.com>) : gratuit, et c'est ce qui affiche une
   entreprise locale sur Google Maps. À faire en premier.
2. **De vrais avis Google.** Demandez-en un à chaque client après sa sortie. Jamais de faux avis :
   Google supprime la fiche.
3. **Des liens vers le site** depuis les hôtels, riads, écoles de surf et vos pages Instagram et TripAdvisor.
4. **Plus de trajets dans l'admin.** Les gens cherchent aussi « aéroport Agadir » vers Tamraght, Imsouane,
   Essaouira et Taroudant. Chaque trajet publié avec un prix devient une page dans les 4 langues.
5. **Vos propres photos** pour chaque sortie, à la place des photos libres de droits.
