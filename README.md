# superdev-kit

Un plugin Claude Code qui prépare n'importe quel projet pour travailler avec Claude (Python, C#, Angular, TypeScript, Next.js, Docker, Rust, Java/Spring, Go, PHP, React/Vite, Vue, Svelte, CI GitHub Actions et GitLab, et toute autre stack), qui mesure l'écart d'un projet aux bonnes pratiques officielles de sa stack, et qui explique la méthode dans un guide en français.

## Ce qu'il fait

| Skill | Rôle |
|---|---|
| `/superdev-kit:configure-project` | lit le projet, ne pose que les questions auxquelles le code ne répond pas, écrit un `CLAUDE.md` court et le contexte métier, pose les pratiques de la stack en règles ciblées (et sur un projet neuf, la liste des sujets d'architecture à trancher), pose les permissions et hooks de base, propose le linter de la stack, aligne l'éditeur et la CI sur ses règles |
| `/superdev-kit:audit-practices` | compare le projet à la bibliothèque de pratiques (stack, version, principes généraux) et écrit un rapport d'écarts priorisé, avec preuves ; `diff` relit seulement les changements d'une tâche ou d'une branche, sans rien écrire |
| `/superdev-kit:update-practices` | relit les sources officielles pour rafraîchir ou créer une fiche de pratiques |
| `/superdev-kit:learn` | remonte dans le kit une leçon durable apprise sur un projet |
| `/superdev-kit:commit` | un commit propre, vérifié, selon les conventions du projet |
| `/superdev-kit:handover` | une note d'état avant `/clear` ou la fin d'une session |

La **bibliothèque de pratiques** (`practices/`) garde les recherches faites une fois : une fiche par stack, des fiches par version majeure et des fiches générales (SOLID, base de données, sécurité, tests, API, dépendances, données personnelles, observabilité, accessibilité), toutes sourcées et datées. Plusieurs projets de la même stack s'en servent sans refaire la recherche.

Le kit ne remplace pas Superpowers : brainstorming, plans, TDD, exécution et relecture restent à ce plugin (voir le chapitre 5 du guide).

## Installer

Depuis GitHub, dans Claude Code :

```text
/plugin marketplace add nathan-trioleyre/superdev-kit
/plugin install superdev-kit@superdev-kit
```

En local, pour enrichir la bibliothèque : `/plugin marketplace add E:\Projects\superdev-kit`, puis la même commande d'installation. Ouvre alors ta session dans le dépôt du kit, car un plugin installé est une copie en lecture seule.

Ensuite, dans n'importe quel projet : `/superdev-kit:configure-project`.

## Le guide

Le dossier [docs/guide/](docs/guide/) explique comment préparer et faire évoluer un projet pour Claude Code, à partir de la documentation d'Anthropic :

1. [Principes](docs/guide/01-principles.md)
2. [Le contexte](docs/guide/02-context.md)
3. [Le harnais](docs/guide/03-harness.md)
4. [La sécurité](docs/guide/04-security.md)
5. [Travailler avec Superpowers](docs/guide/05-workflow.md)
6. [Faire évoluer le harnais](docs/guide/06-evolve.md)
7. [Installer et utiliser le kit](docs/guide/07-install.md)

## Enrichir la bibliothèque

Ouvre une session dans ce dépôt et lance `/superdev-kit:update-practices <stack>` (ou le chemin d'une fiche écrite dans un autre projet). Aucune fiche n'entre sans source officielle : avant l'enregistrement, un agent neuf, qui ne l'a pas écrite, vérifie chaque puce contre ses sources. Avant de commiter : `npm run verify`.

## Langues

Ce que Claude lit (skills, fiches de pratiques, modèles) est en anglais ; ce que lisent les humains (ce README, le guide, le journal des changements) est en français. Les fichiers générés dans un projet suivent la langue du projet.

## Prérequis

Node 22.18 ou plus, pour les outils du dépôt (`npm ci`, puis `npm run verify`) comme pour les hooks de référence posés dans les projets.

## Licence

MIT, voir [LICENSE](LICENSE).

## Vérifier

- `npm run verify` : tout (lint, formatage, types, tests, cohérence), comme la CI, qui lance aussi `claude plugin validate`.
- `npm run check` : cohérence du dépôt (fiches, skills, manifestes, journal), avec un avertissement pour les fiches de plus de 90 jours (`npm run check:stale` pour ne regarder que cela).
- `npm run check:links` : ouvre chaque source des fiches et du guide ; échoue seulement sur un lien mort (404, 410, hôte inconnu).
- `npm test` : tests du vérificateur, des hooks de référence, du pre-commit et des contrats des skills.

## Conception

La conception et le plan de la refonte sont dans `docs/superpowers/` (specs et plans).
