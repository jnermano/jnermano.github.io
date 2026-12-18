# jnermano.com — Vitrine B2B

Site statique bilingue (français par défaut, anglais sous `/en/`) d'Ermano Nicolas Joseph, architecte de solutions et DSI à temps partagé pour les PME du Grand Montréal et du Québec. Publié avec GitHub Pages.

- Production visée : https://jnermano.com/ (domaine canonique)
- Hébergement actuel : https://jnermano.github.io/ (redirigé vers jnermano.com une fois le DNS configuré)

## Architecture

Aucune compilation, aucune dépendance locale, aucun service tiers chargé par le site (pas de CDN, pas de police externe : Fraunces est servie depuis `fonts/`, pas de témoin de suivi).

```
index.html              Accueil
services/index.html     Services et offre B2B (onglets, FAQ)
subventions/index.html  Financement et subventions (simulateur d'admissibilité)
realisations/index.html Réalisations (filtres, fiches détaillées)
partenaires/index.html  Partenaires et marque blanche (agences, intégrateurs, cabinets)
solutions/              Catalogue des solutions réutilisables et fiche de l'assistant de préconsultation (démonstrateur)
a-propos/index.html     À propos et gouvernance (ligne du temps, certifications)
contact/index.html      Contact et cadrage (formulaire conditionnel)
confidentialite/index.html  Politique de confidentialité (Loi 25)
en/…                    Version anglaise : /en/, /en/services/, /en/grants/, /en/case-studies/, /en/about/, /en/contact/, /en/privacy/
404.html                Page introuvable (bilingue)
styles.css              Design system (clair/sombre, responsive)
app.js                  Interactions : menu, thème, onglets, filtres, simulateur, formulaire
img/icons.svg           Sprite d'icônes (dérivées de Lucide, licence ISC)
fonts/                  Fraunces (titres), auto-hébergée, licence SIL OFL 1.1
sitemap.xml, robots.txt
```

L'en-tête et le pied de page sont identiques dans chaque page d'une même langue : modifier `index.html` (FR) ou `en/index.html` (EN), puis reporter le bloc dans les autres pages de la langue.

## Bilinguisme

- Chaque page FR porte des balises `hreflang` vers son équivalente EN (et inversement, `x-default` = FR). Le `sitemap.xml` liste les deux langues.
- Le bouton FR/EN de l'en-tête est recalculé par `app.js` (table `SLUGS`) pour pointer vers la page équivalente.
- Les textes générés par JavaScript (simulateur, formulaire, compte à rebours, libellés d'accessibilité) sont dans le dictionnaire `T` de `app.js`, choisi selon `<html lang>`.
- Les attributs `name`/`value` des formulaires et les `id` restent en français dans les deux langues : `app.js` en dépend.

## Développement local

```bash
python3 -m http.server 8080
```

Puis ouvrir http://127.0.0.1:8080/. Un serveur est nécessaire (les liens absolus `/…` et le sprite `img/icons.svg` ne fonctionnent pas en `file://`).

## Configuration (app.js, objet CONFIG)

| Clé | Rôle | Valeur actuelle |
| --- | --- | --- |
| `contactEmail` | Destinataire des demandes de cadrage | courriel personnel |
| `formEndpoint` | Service de formulaires sans serveur. Vide = le formulaire ouvre le client courriel avec un résumé structuré. | Formspree (compte du propriétaire) |
| `bookingUrl` | Lien de prise de rendez-vous. Vide = bouton masqué. | Google Calendar, rendez-vous de 30 min |
| `essorDeadline` | Date limite du volet 1B d'ESSOR, affichée en compte à rebours | 2027-03-31 |

Si un service de formulaires est branché, l'indiquer dans la section 4 de la politique de confidentialité.

## Mise en production de jnermano.com (à faire une fois)

Le domaine est enregistré chez IONOS (expire en mars 2027). Aucun enregistrement DNS n'existe encore.

1. Chez IONOS, créer les enregistrements :
   - `A` `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` `@` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` `www` → `jnermano.github.io`
2. Attendre la propagation (`dig +short jnermano.com A` doit retourner les quatre adresses).
3. Ajouter le fichier `CNAME` à la racine du dépôt contenant une seule ligne : `jnermano.com`, puis pousser. GitHub Pages redirige alors automatiquement `jnermano.github.io` vers `jnermano.com` (301).
4. Dans GitHub → Settings → Pages : vérifier le domaine personnalisé, cocher « Enforce HTTPS » une fois le certificat émis (quelques minutes à une heure).
5. Vérifier `https://jnermano.com/`, `https://www.jnermano.com/` et la redirection depuis `https://jnermano.github.io/`.
6. Mettre à jour le lien du profil LinkedIn et la signature courriel.

Les balises `canonical`, `og:url` et le `sitemap.xml` pointent déjà vers `https://jnermano.com/`.

## Feuille de route

- **Phase 1 (en ligne)** : socle B2B en français, six pages, formulaire de cadrage, politique Loi 25, simulateur d'admissibilité.
- **Phase 2 (en ligne)** : version anglaise sous `/en/` avec `hreflang`, sélecteur FR/EN, JS bilingue.
- **Phase 2 (reste)** : publier les premières études de cas chiffrées avec l'accord des clients.
- **Phase 3** : identité de firme, espace ressources (gouvernance TI, repreneuriat), portfolio de démonstrateurs.

## Confidentialité

Aucun témoin, aucun script d'analytique, aucune police ou bibliothèque externe. Le seul stockage local est la préférence de thème (`enj-theme`). Le simulateur calcule tout dans le navigateur. Voir `/confidentialite/`.
