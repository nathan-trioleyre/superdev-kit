# 6. Faire évoluer le harnais

Un harnais parfait écrit d'avance n'existe pas. Anthropic recommande de partir d'une base minimale et d'ajouter une instruction ou une brique quand un échec observé le justifie. Ce chapitre donne la méthode.

## La boucle

1. **Observer une erreur réelle** : Claude refait la même faute, annonce « terminé » à tort, ou demande dix fois la même permission.
2. **Choisir la bonne brique** avec le tableau du chapitre 3 (fait, règle ciblée, skill, hook, `deny`…).
3. **Ajouter la plus petite chose** qui corrige l'erreur.
4. **Vérifier** : refaire la situation et constater que l'erreur a disparu.
5. **Nettoyer** : retirer ce qui ne sert plus.

## Symptôme, remède

| Symptôme | Remède |
|---|---|
| Claude refait la même erreur | une ligne dans `CLAUDE.md` ; si elle est ignorée malgré tout, un hook |
| Il ignore une ligne même en majuscules | la ligne est trop noyée ou doit être un hook ou une règle `deny` |
| Il dit « terminé » alors que ça casse | une commande « vérifier » dans `CLAUDE.md`, puis un hook `Stop` si elle est rapide |
| Il recopie le mauvais modèle du code existant | une règle `.claude/rules/` ciblée par `paths:` (voir `/audit-practices`) |
| Trop de demandes de permission | des `allow` précis ; `/fewer-permission-prompts` en propose à partir de tes sessions |
| Le contexte se remplit | `/clear` entre les tâches, un sous-agent pour le travail bruyant, `/compact` avec un sujet |
| Le résultat est bon mais cher | `/effort` plus bas, un modèle léger pour les sous-agents de lecture |
| La même leçon revient dans plusieurs projets | `/superdev-kit:learn` pour la remonter dans le kit (il lit `## Lessons` et la mémoire automatique du projet) |

## Où noter une leçon

Dans `## Lessons` du `CLAUDE.md`, au format `- [YYYY-MM-DD] Rule — Cause`. La cause compte : sans elle, on ne sait plus quand la règle devient inutile.

## Les fiches de version

Une fiche de stack (`practices/<stack>/practices.md`) décrit la **version majeure courante**. Quand une majeure change ce que Claude doit écrire, une fiche `versions/<majeure>.md` porte seulement la différence (8 puces au plus, sans « Choix par défaut »). Il en existe deux sortes :

| Sorte | Quand | Exemple |
|---|---|---|
| **ancienne** | un projet reste sur une majeure plus vieille que la fiche de stack, dont certaines pratiques ne s'appliquent pas | Angular 11 : modules, `*ngIf`, pas de signals |
| **« et après »** | une majeure apporte un changement qui reste vrai pour les suivantes ; son texte dit « et après » | Next.js 15 et après : `params` asynchrones |

Règles de gestion :
- **Créer** une fiche seulement quand la majeure change une pratique concrète (outil déprécié ou remplacé, API qui change de forme). Une majeure sans effet sur le code n'a pas de fiche.
- **Chargement** (fait par `/audit-practices`) : la fiche de la majeure exacte du projet, plus chaque fiche « et après » de majeure inférieure. Un projet Next.js 16 charge `16.md` et `15.md` ; un projet Angular 22, `22.md` et `21.md`.
- **Source** : la page de version ou de migration officielle de la stack, jamais un article de blog.
- **Fusionner** : quand une majeure « et après » est devenue la norme de la fiche de stack, ses puces y entrent et la fiche de version se supprime.
- **Supprimer** une fiche ancienne quand la majeure n'est plus supportée par l'éditeur et que plus aucun projet ne l'utilise.
- **Entretien** : la même durée de vie que les autres fiches (90 jours). `npm run check` signale les fiches anciennes sans bloquer, et un workflow mensuel ouvre une issue (ou complète celle qui est ouverte) avec les fiches anciennes et les sources mortes.

## L'entretien

- **Relancer `/configure-project`** après une mise à jour des fiches : il régénère les fichiers `.claude/rules/practices-*.md` dont une date a changé, avec l'avant/après, sans toucher à tes autres règles.
- **Relire `CLAUDE.md` régulièrement** et couper : `/doctor prompt-audit` repère les instructions périmées ou contradictoires.
- **Supprimer les règles ciblées** de `.claude/rules/` une fois le code remis à niveau : l'audit suivant les propose pour chaque écart corrigé (celles que l'audit a écrites, pas les fichiers `practices-*` posés par `/configure-project`, qui sont régénérés).
- **Rafraîchir les fiches de pratiques** (`/superdev-kit:update-practices`) : un audit, `npm run check` et un workflow mensuel signalent une fiche de plus de 90 jours.
- **Garder la liste des `allow` courte** et relire `/permissions` de temps en temps.
- **Regarder le coût** : chaque ligne chargée à chaque session se paie à chaque session.

## Les pièges classiques

| Piège | Pourquoi c'est un piège |
|---|---|
| Écrire d'avance toutes les règles possibles | elles coûtent à chaque session et la plupart ne servent jamais |
| Copier les pratiques génériques du langage dans `CLAUDE.md` | Claude les connaît, le linter les impose |
| Multiplier agents, skills et hooks « au cas où » | chaque brique a un coût de contexte et d'entretien |
| Régler une règle critique par une consigne | seule la machine garantit |

## Sources

- https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- https://www.anthropic.com/engineering/building-effective-agents
- https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills
- https://code.claude.com/docs/en/best-practices
- https://code.claude.com/docs/en/memory
