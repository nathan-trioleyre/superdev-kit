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
| `audit-practices` | pour remettre d'aplomb un projet ancien ou hétérogène |
| `update-practices` | pour rafraîchir une fiche, en créer une ou en intégrer une |
| `learn` | pour remonter dans le kit une leçon apprise sur un projet |
| `commit` | pour un commit propre selon les conventions du projet |
| `handover` | pour noter l'état du travail avant `/clear` |

## Démarrer un projet

1. Ouvre Claude Code dans le projet et lance `/superdev-kit:configure-project`. Réponds à l'interview (quatre questions au plus), relis l'aperçu, accepte ou corrige.
2. Redémarre la session pour charger les hooks, puis vérifie avec `/hooks`.
3. Si le code est ancien, lance `/superdev-kit:audit-practices` et lis le rapport.
4. Pour les changements, suis le cycle du chapitre 5.

## Contribuer à la bibliothèque

Dans le dépôt du kit : `python -m unittest discover -s tests -v` lance les tests du vérificateur, et `python tools/check.py` contrôle les fiches, les skills et les manifestes. Chaque fiche porte ses sources et sa date de vérification ; rien n'entre sans source.

## Sources

- https://code.claude.com/docs/en/plugins
- https://code.claude.com/docs/en/skills
- https://code.claude.com/docs/en/settings
