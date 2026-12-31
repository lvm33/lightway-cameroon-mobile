# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Client API typé (contrat OpenAPI)

Le contrat du microservice « Identité et accès » est copié dans `docs/api/identite.openapi.yaml`. La source de vérité est `apps/identite-service/docs/api/openapi.yaml` dans le dépôt backend : quand elle change, recopiez-la ici. Le contrat du microservice « Conduite » suit la même règle : `docs/api/conduite.openapi.yaml`, recopié depuis `apps/conduite-service/docs/api/openapi.yaml`.

| Commande | Rôle |
|---|---|
| `npm run api:types` | Régénère `src/api/identite.schema.ts` et `src/api/conduite.schema.ts` depuis les contrats. Fichiers générés : ne pas les modifier à la main, mais les committer. |
| `npm run api:mock` | Lance une fausse API (Prism) sur le port 4010, qui répond selon les exemples du contrat. |

Le code appelle l'API par `src/services/authApi.ts`, qui s'appuie sur `src/api/client.ts` (openapi-fetch) :

- `publicClient` pour les routes `/api/v1/auth/*`, sans jeton ;
- `apiClient` pour les routes protégées : il ajoute le jeton d'accès et, sur une réponse 401, renouvelle la session une seule fois puis rejoue la requête.

Les erreurs du serveur (RFC 9457) deviennent des `AuthApiError` avec `code`, `retryAfter` (réponses 429) et `fieldErrors` (code VALIDATION).

Pour développer sans le backend : lancez `npm run api:mock`, puis mettez dans `.env` l'adresse de Prism vue depuis l'appareil (voir `.env.example`) et relancez `npx expo start -c`.

## Conduite : carte, navigation et simulateur GPS

Le code est dans `src/features/conduite/` : `domaine/` (règles de guidage, sans React ni Expo), `ports/`, `adaptateurs/` (GPS, voix, API), `vue-modeles/`, `carte/` (MapLibre), `composants/` et `vues/`.

- **Expo Go ne suffit plus** : MapLibre contient du code natif. Construisez l'application une fois avec `npx expo run:android`, puis lancez `npx expo start`.
- **Carte** : tuiles OpenStreetMap servies par [OpenFreeMap](https://openfreemap.org), sans clé. La mention « © OpenStreetMap » est obligatoire et doit rester visible.
- **Navigation** : ouvrez `/conduite?lat=4.0511&lon=9.7043` pour démarrer vers une destination ; sans paramètre, l'écran est en conduite libre. L'itinéraire vient de `conduite-service`, qui a besoin d'OSRM (README du dépôt backend).
- **Simulateur** (développement seulement) : bouton « Simulateur GPS » de l'accueil. Il rejoue le trajet Yaoundé – Douala, en temps réel ou accéléré, avec sortie d'itinéraire, perte du signal ou précision dégradée. Il ne demande ni GPS ni serveur. Le trajet (`simulation/donnees/`) a été calculé par OSRM, et non enregistré sur la route ; un GPX enregistré peut le remplacer. Les points de prévention du simulateur sont fictifs et ne sont pas dans l'application publiée.
- **Web** : si Metro affiche « Failed to start watch mode », lancez-le avec la variable `CI=1` (sans rechargement automatique).

## Authentication setup

Copy `.env.example` to `.env` and fill in the Google client IDs. The mobile app sends the Google `idToken` to `POST /api/v1/auth/google`, and password reset uses `POST /api/v1/auth/password/forgot` then `POST /api/v1/auth/password/reset`. Without client IDs, the Google button displays a configuration message instead of opening a sign-in flow.

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
