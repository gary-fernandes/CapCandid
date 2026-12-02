# Cap · Suivi de candidatures

Tableau de bord personnel en français, construit avec Ruby on Rails 8.1 et SQLite. Cap rassemble les entretiens à venir, les débriefs et les candidatures pour lesquelles une réponse se fait attendre.

## Démarrage local

Avec Ruby 3.3.8 (version testée) et Bundler, depuis la racine du projet (sous Windows, les commandes fonctionnent dans Ubuntu via WSL) :

```sh
bundle install
bundle exec rails db:prepare
bundle exec rails server
```

Ouvrir http://localhost:3000. Les données restent dans `storage/development.sqlite3`, exclue de Git. Cette version est conçue pour un seul utilisateur en local. Les horaires sont affichés à l’heure de Paris.

## Démonstration en entretien

Pour ajouter quatre entreprises fictives, exécuter `DEMO=1 bundle exec rails db:seed` sous Linux, macOS ou WSL. Une deuxième exécution conserve les fiches existantes.

1. Ouvrir la fiche Studio Mistral depuis « À relancer ».
2. Relire le débrief, saisir la date du jour dans « Suivi traité le » et enregistrer. La relance disparaît du tableau.
3. Créer une candidature puis ajouter un entretien futur. La candidature passe à « En entretien » et le rendez-vous apparaît dans l’agenda.

Pour ton suivi quotidien, tu peux aussi saisir une prochaine action et sa date sur une candidature. Elle apparaît dans « Actions du jour » dès son échéance et peut être cochée depuis la fiche.

## Fonctionnement

Une candidature possède plusieurs entretiens. Chacun porte sa date, son débrief et sa propre échéance de réponse. Le dashboard calcule les relances à la lecture : l’échéance doit être passée, le suivi ouvert et la candidature encore active. Une offre ou un refus retire le dossier des relances et de l’agenda. La recherche combine entreprise ou poste et étape de candidature.

## Tests

```sh
bundle exec rails test
```

Les tests d’intégration couvrent le parcours candidature → entretien → débrief → relance traitée, la limite de date, les candidatures closes et la validation du lien d’annonce.
