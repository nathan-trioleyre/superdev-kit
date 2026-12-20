# 7. Installer et utiliser le kit

## Installer le plugin

**Depuis GitHub** (toi, ta famille, un collègue). Dans Claude Code :

```text
/plugin marketplace add nathan-trioleyre/superdev-kit
/plugin install superdev-kit@superdev-kit
```

Si le dépôt est privé, chaque personne doit y avoir accès sur GitHub. Les mises à jour arrivent par le gestionnaire de plugins ; redémarre la session après une installation pour charger les skills.

**En local** (pour enrichir la bibliothèque de pratiques) : ajoute le dossier du dépôt comme marketplace.

```text
/plugin marketplace add E:\Projects\superdev-kit
/plugin install superdev-kit@superdev-kit
```

Après une modification, `/plugin marketplace update superdev-kit` recharge le plugin. Pour que `/superdev-kit:update-practices` et `/superdev-kit:learn` écrivent dans la bibliothèque, ouvre ta session **dans le dépôt du kit** : un plugin installé est une copie en lecture seule.

## Les skills

Ils s'appellent `/superdev-kit:<nom>`.

| Skill | Quand |
|---|---|
| `configure-project` | en arrivant sur un projet, neuf ou existant |
| `audit-practices` | pour remettre d'aplomb un projet ancien ou hétérogène, ou (`diff`) pour relire les changements d'une tâche avant de les fusionner |
| `update-practices` | pour rafraîchir une fiche, en créer une ou en intégrer une |
| `learn` | pour remonter dans le kit une leçon apprise sur un projet |
| `commit` | pour un commit propre selon les conventions du projet |
| `handover` | pour noter l'état du travail avant `/clear` |

## Démarrer un projet

1. Ouvre Claude Code dans le projet et lance `/superdev-kit:configure-project`. Réponds à l'interview (seulement les questions auxquelles le code ne répond pas), relis l'aperçu, accepte ou corrige.
2. Redémarre la session pour charger les hooks, puis vérifie avec `/hooks`.
3. Si le code est ancien, lance `/superdev-kit:audit-practices` et lis le rapport.
4. Sur un projet neuf, conçois l'architecture dans une session à part (la règle temporaire posée par le kit liste les sujets à trancher), puis relance `/superdev-kit:configure-project` : il reporte les décisions et pose les règles de pratiques.
5. Pour les changements, suis le cycle du chapitre 5.

## Retirer l'ancien kit d'un projet

Un projet configuré par l'ancien moteur (`claude-devkit` avec `apply.py`) garde des fichiers que le plugin n'utilise plus. Avant de lancer `/superdev-kit:configure-project`, retire-les à la main et relis le diff :

| À retirer | Ce que c'était |
|---|---|
| `.claude/kit.json` | décisions et empreintes de l'ancien moteur |
| `.claude/hooks/` (`run-hook.sh`, `guard.py`, `format.py`, `session-check.py`, `verify-stop.py`) | anciens scripts de hook |
| les hooks qui appellent `run-hook.sh` dans `.claude/settings.json` | leur déclaration ; garde tes règles `allow` et `deny` |
| `.claude/agents/code-reviewer.md`, `.claude/skills/review`, `.claude/skills/commit`, `.claude/skills/handoff` | remplacés par Superpowers, `/code-review` et les skills du kit |
| `.claude/codemap.md`, `.claude/logs/` | carte du code et journaux de l'ancien moteur |

`CLAUDE.md`, `CLAUDE.local.md` et `.claude/rules/` restent : `/configure-project` les compare au modèle et fusionne avec ton accord. Sur ta machine, supprime aussi les anciens liens de `~/.claude/skills/` (`claude-devkit*`, `claude-kit*`) et `~/.claude/claude-devkit.json`.

## Mettre à jour

`/plugin marketplace update superdev-kit` récupère la dernière version publiée, puis redémarre la session. Dans un projet, relance `/superdev-kit:configure-project` : il compare les scripts de `.claude/hooks/` aux modèles du kit et propose de les mettre à jour.

## Contribuer à la bibliothèque

Dans le dépôt du kit : `npm run verify` lance tout (lint, formatage, types, tests, cohérence) ; `npm run check` contrôle seul les fiches, les skills, les manifestes et le journal, et `npm run check:links` ouvre chaque source des fiches et du guide. Chaque fiche porte ses sources et sa date de vérification ; rien n'entre sans source, ni sans la vérification d'un agent neuf (`practices-verifier`) qui ne l'a pas écrite.

## Sources

- https://code.claude.com/docs/en/plugins
- https://code.claude.com/docs/en/skills
- https://code.claude.com/docs/en/settings
