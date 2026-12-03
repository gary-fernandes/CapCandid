# CapCandid · Suivi de candidatures

Cap aide à décider qui relancer et quel entretien préparer. Chaque compte dispose d’un agenda privé, d’une liste de candidatures et d’un historique de débriefs. Une réponse promise hier apparaît dans « À relancer » tant que le suivi reste ouvert.

## Lancer le projet

Le front utilise React et JSX. Rails transmet à chaque écran les données du compte connecté et traite les formulaires avec la session et la protection CSRF. Les composants sont dans `app/javascript`. Pendant le développement, `npm run dev` recompile les modifications.

Utiliser Node.js 22 avec npm, Ruby 3.3.8, Bundler et PostgreSQL (version 18 testée). Le rôle PostgreSQL local doit pouvoir créer les bases de développement et de test. Par défaut, Rails utilise le socket local et le rôle du système. Pour une connexion par mot de passe, configurer les variables PostgreSQL `PGHOST`, `PGUSER` et `PGPASSWORD` dans le terminal.

```sh
npm ci
npm run build
bundle install
bundle exec rails db:prepare
bundle exec rails server
```

Ouvrir http://localhost:3000 et choisir **Créer mon compte**. Les entretiens s’affichent à l’heure de Paris. Les mots de passe sont hachés avec bcrypt. Une déconnexion révoque la session en base.

## Essayer la démo ou récupérer ses données

Après l’inscription, remplacer l’adresse ci-dessous par celle du compte souhaité. Les quatre candidatures fictives sont facultatives.

```sh
DEMO=1 DEMO_EMAIL='moi@example.com' bundle exec rails db:seed
```

Pour récupérer la version SQLite précédente, placer sa base dans `storage/development.sqlite3`, puis exécuter la commande suivante avec Python 3 installé. L’import lit la base d’origine, rattache les fiches et les entretiens au compte indiqué et valide toutes les écritures dans une transaction. Une seconde exécution pour ce compte conserve les fiches déjà importées.

```sh
CAP_EMAIL='moi@example.com' bundle exec rails cap:import_sqlite
```

## Vérifier le projet

```sh
RAILS_ENV=test bundle exec rails db:prepare
bundle exec rspec
npx playwright install --with-deps chromium
npx playwright test
```

Le test navigateur vérifie la saisie des formulaires React, le débrief, la relance et la reconnexion sur une base de test. Les specs de requêtes couvrent l’inscription, la connexion, la déconnexion, l’isolation entre comptes et le parcours d’un entretien jusqu’à la relance traitée.

## Intégration et livraison continues

GitHub Actions prépare une base PostgreSQL isolée et exécute RSpec sur chaque pull request et chaque push sur `main`. Sur `main`, après les tests, le workflow livre une archive du code au téléchargement dans l’onglet **Actions** du dépôt.

Pour activer le déploiement, connecter le dépôt GitHub à un nouveau **Blueprint** Render avec le fichier `render.yaml`. Celui-ci déclare le service Rails et sa base PostgreSQL, génère la clé de session et injecte la connexion à la base. Vérifier les conditions du plan choisi avant de créer les ressources. Après le premier déploiement, Render attend la réussite des contrôles GitHub sur `main` avant chaque mise à jour. Le démarrage applique les migrations et Render vérifie le point de santé `/up`.

## Parcours de démonstration

1. Créer une candidature puis programmer un entretien. Elle passe à l’étape « En entretien ».
2. Enregistrer un débrief et une date de réponse passée. L’entreprise apparaît dans les relances.
3. Renseigner la date du suivi traité. La relance disparaît, le débrief reste consultable.
4. Ouvrir un autre compte pour présenter l’isolation des deux tableaux de bord.

## Résumer une fiche de poste

Dans une candidature, ouvrir **Fiche de poste**, coller l’annonce puis cliquer sur **Analyser la fiche**. Le texte, le mini-résumé et les compétences extraites sont enregistrés ensemble dans PostgreSQL. L’analyse suit la langue choisie dans Cap. Les compétences sont vérifiées dans le texte source.

Dans **Mon compte → Paramètres → Analyse des fiches de poste**, choisir Google Gemini, OpenRouter, Groq, OpenAI ou Mistral, saisir l’identifiant du modèle fourni par son catalogue et sa clé API, puis enregistrer. L’annonce est transmise au fournisseur choisi au clic sur **Analyser la fiche**. Le modèle doit accepter les requêtes de chat et pouvoir répondre en JSON. Les clés sont chiffrées avec un secret dérivé de `secret_key_base`. Conserver ce secret lors des redéploiements. Repasser en mode local efface la clé du profil.

Par défaut, le moteur tourne sur la même machine que Rails. Installer le serveur [llama.cpp](https://github.com/ggml-org/llama.cpp) et télécharger le fichier Q4_K_M du [modèle Qwen2.5-1.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF). Démarrer le moteur avant la première analyse :

```sh
llama-server -m qwen2.5-1.5b-instruct-q4_k_m.gguf --host 127.0.0.1 --port 3186 -c 16384 -np 1 --alias cap-local
```

Le téléchargement du modèle représente environ 1,1 Go. Une fois installé, il analyse les annonces hors ligne, sans compte fournisseur ni facturation à la requête. Le mode local sur une installation hébergée de Rails nécessite aussi un moteur d’inférence accessible sur sa propre boucle locale.
