<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/saadrent-logo-dark.svg">
    <img src="docs/assets/saadrent-logo.svg" width="280" alt="SaadRent">
  </picture>
</p>

<h1 align="center">L'expérience de location, côté client.</h1>

<p align="center">Une interface automobile pensée pour chercher, comparer et réserver une voiture au Maroc.</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB" alt="React 19">
  <img src="https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white" alt="React Router 7">
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-0F172A?logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS 3">
  <img src="https://img.shields.io/badge/Playwright-Tests-2EAD33?logo=playwright&logoColor=white" alt="Tests avec Playwright">
</p>

<p align="center">
  <a href="#aperçu-bureau">Aperçu</a> · <a href="#démarrage-local">Installation</a> · <a href="#vérification">Tests</a> · <a href="https://github.com/saadshr/carrental-backend">API Laravel</a>
</p>

## Aperçu bureau

![Accueil SaadRent : navigation, recherche et sélection de véhicules](docs/assets/home-desktop-1920.jpg)

**Accueil — navigateur 1920 × 1080.** Capture réelle de l'application locale connectée à l'API Laravel avec des données de démonstration. Les visuels automobiles sont les illustrations utilisées par l'interface.

<details>
<summary>Voir l'accueil complet — navigateur de 1600 px de large</summary>

![Page d'accueil complète : sélection de véhicules, catégories et pied de page](docs/assets/home-full-desktop-1600.jpg)

Capture de toute la page depuis une fenêtre de 1600 × 1000, sans montage.

</details>

### Le catalogue

![Catalogue SaadRent sur ordinateur avec recherche, filtres et tri](docs/assets/catalog-desktop-1600.jpg)

**Catalogue — navigateur 1600 × 1000.** Recherche par marque ou modèle, catégories, budget maximal, disponibilité et tri. Toutes les captures de ce README sont au format bureau et sont conservées dans [docs/assets](docs/assets).

## Parcours disponibles

- **Découvrir** : accueil éditorial, sélection de véhicules et recherche vers le catalogue.
- **Choisir** : catalogue filtrable, tri, fiches véhicule et tarif journalier en DH.
- **Réserver** : dates, estimation du montant, notes et validation côté serveur. La sélection est conservée lors du passage par la connexion.
- **Suivre** : espace personnel, informations du compte, historique et annulation des réservations autorisées.
- **Administrer** : gestion des véhicules, suivi et confirmation des réservations, indicateurs issus de l'API.

Les routes principales sont `/`, `/cars`, `/cars/:id`, `/login`, `/register`, `/dashboard`, `/reservations` et `/admin`. L'accès aux espaces protégés dépend de l'authentification et du rôle.

## Démarrage local

Prérequis : **Node.js 20+**, npm et le [backend Laravel](https://github.com/saadshr/carrental-backend) installé et démarré. Les deux dépôts restent indépendants.

```powershell
git clone https://github.com/saadshr/carrental-frontend.git
Set-Location carrental-frontend
npm ci
npm start
```

Ouvrir [localhost:3000](http://localhost:3000). Par défaut, le client utilise `http://127.0.0.1:8000/api`. Pour une autre adresse, créer un fichier local `.env.local` :

```dotenv
REACT_APP_API_URL=http://127.0.0.1:8000/api
```

Redémarrer le serveur après modification. Cette variable est intégrée au build et doit contenir une URL publique, jamais un secret. L'API doit autoriser l'origine du navigateur dans sa configuration CORS. Le client transmet le JWT dans l'en-tête `Authorization: Bearer …` et gère les erreurs de validation et les sessions expirées.

## Architecture

React 19 et React Router 7 assurent les pages et la navigation. Axios centralise les appels à l'API ; Tailwind CSS et les composants partagés portent l'identité visuelle. Les règles de réservation, le prix définitif et les permissions restent gérés par Laravel.

- [src](src) : pages, composants, intégration API et styles.
- [public](public) : ressources statiques et point d'entrée HTML.
- [tests/e2e](tests/e2e) : parcours navigateur Playwright.
- [scripts/e2e.cjs](scripts/e2e.cjs) : lancement isolé des tests de bout en bout.
- [docs/assets](docs/assets) : logo et captures réelles utilisés ici.

## Vérification

```powershell
# Tests unitaires, sans mode interactif
npm test -- --watchAll=false

# Build de production
npm run build

# Parcours de bout en bout avec le backend
npm run test:e2e
```

Les tests unitaires couvrent notamment les filtres, les calculs de dates et de prix, les médias et leurs URL. Le lanceur E2E attend le backend dans `../carrental-backend` avec ses dépendances PHP installées ; `SAADRENT_BACKEND_DIR` permet d'indiquer un autre emplacement. PHP avec SQLite et Chrome doivent être disponibles pour la configuration actuelle.

Les tests E2E démarrent leurs propres serveurs sur les ports **3011 / 8011**, utilisent une base SQLite temporaire et des identifiants éphémères, puis nettoient leurs ressources. Ils refusent de réutiliser un serveur existant. Ils ne valident pas le comportement spécifique à MySQL.

Le build est produit dans `build/`. Configurer l'hébergement pour renvoyer `index.html` sur les routes React et définir `REACT_APP_API_URL` avant la compilation.

## Périmètre actuel

La disponibilité affichée correspond au statut actuel du véhicule ; il n'existe pas de calendrier de disponibilité par période. Le modèle API fournit une image par véhicule. Les informations du profil sont consultables ; leur modification et le paiement en ligne ne font pas partie du parcours actuel. La validation sur une instance MySQL authentifiée reste à effectuer côté backend.

---

Développé par **Saad Sahraoui** · [GitHub](https://github.com/saadshr) · [Dépôt backend](https://github.com/saadshr/carrental-backend)
