# Les bonnes pratiques dans la boucle de développement — conception

Date : 2026-12-20. Statut : validé par Nathan (2026-12-20). Taille : projet (trois parties liées).

## Intention et pourquoi

Nathan veut mener des projets entièrement par l'IA, sans relire le code lui-même, avec un résultat solide du premier coup. Sur un prototype (OCR), le code marchait, mais une relecture approfondie demandée après coup trouvait encore des défauts : le défaut était là dès l'écriture et rien dans la boucle ne l'attrapait.

Le kit possède la matière pour l'éviter : des fiches de pratiques sourcées (stack, version, générales). Mais aujourd'hui elles ne servent qu'à `/audit-practices`, lancé à la main sur un projet existant, et seules les pratiques que le code **contredit** entrent dans le contexte de Claude (`.claude/rules/`). Sur un projet neuf, aucune pratique `[judgment]` (découpe, gestion des erreurs, transactions, sécurité, logs) n'est sous les yeux de Claude, ni à la conception, ni à l'écriture, ni à la relecture. Nathan pensait que l'audit servait justement à « enregistrer les pratiques dans le contexte » : c'est ce qu'il faut construire.

Le cycle visé par Nathan : conception de l'architecture et de toutes les problématiques avant de coder ; tests complets écrits d'abord ; un agent développe avec les règles ; un autre relit avec les mêmes règles. Le kit ne fournit pas ce cycle (Superpowers ou un autre workflow le fait) : il fournit les bonnes pratiques au bon moment.

## Objectifs

- **A. Pratiques en règles dès la configuration.** `/configure-project` écrit dans `.claude/rules/` les puces `[judgment]` des fiches qui concernent le projet, ciblées par dossier, pour tout projet (neuf ou existant), et pas seulement celles que le code contredit.
- **B. Les sujets d'architecture tranchés avant le premier code, et récupérés.** Le kit ne conçoit pas l'architecture : elle se fait dans une session de conception, avec le workflow de l'utilisateur. Sur un projet neuf, `/configure-project` pose une règle temporaire, chargée dans toute session, qui liste les sujets que la conception doit trancher (tirés des fiches). Relancé une fois la conception écrite, il en reporte les décisions dans `## Decisions` de `CLAUDE.md`, pose les règles A sur les dossiers prévus et retire la règle temporaire.
- **D. Interview sans plafond fixe.** La limite de 4 questions de `/configure-project` est remplacée par un principe : une question n'est posée que si le code ne donne pas la réponse et si elle change un fichier écrit ; une à la fois, pré-remplie.
- **C. Relecture d'un diff contre les pratiques.** `/audit-practices` accepte une portée « diff » (les changements depuis une référence git) et relit ces seuls changements contre les fiches, avec preuves, sans écrire de rapport par défaut. Toute session ou tout sous-agent (le relecteur d'un workflow) peut l'appeler.

## Non-objectifs

- Aucun workflow nouveau (conception, plan, TDD, exécution) : le kit reste indépendant de Superpowers et de tout autre workflow ; il passe par ce que toute session Claude Code lit (`CLAUDE.md`, `.claude/rules/`) et par une commande appelable.
- Pas de hook qui lance la relecture C à chaque tour (coût en tokens) : C est appelée à la demande, par l'humain ou par le relecteur d'un workflow.
- Pas de copie des puces `[tool]` dans les règles : le linter et le formateur les appliquent déjà.
- Le garde-fou contre l'affaiblissement des tests : abandonné (pas d'échec observé).

## Anti-objectifs (échec même si ça marche)

- Un `CLAUDE.md` généré qui dépasse ~60 lignes à cause des décisions (B).
- Des règles si longues qu'elles noient le reste : au-delà d'environ 40 lignes chargées pour un même fichier, il faut condenser.
- Des règles qui dépendent du plugin : elles sont copiées dans le projet, qui marche chez quelqu'un qui n'a pas le kit.
- Une relecture C qui invente des écarts hors des fiches, ou qui juge sans preuve `fichier:ligne`.
- Un projet dont les règles du kit écrasent des règles écrites par l'équipe.

## Contraintes

- Les hooks et règles posés dans un projet ne dépendent jamais du plugin (règle du dépôt).
- Fichiers générés dans la langue du projet (règle de `/configure-project`) : les puces copiées des fiches (en anglais) sont traduites si le projet n'est pas en anglais.
- `SKILL.md` sous 500 lignes ; ce qui est lu par Claude en anglais.
- Faits vérifiés dans la documentation de Claude Code (2026-12-20) : les sous-agents ordinaires chargent `CLAUDE.md` et les règles sans `paths:` ; une règle avec `paths:` se charge quand Claude lit, écrit ou modifie un fichier correspondant (l'explicitation pour les sous-agents ordinaires n'est pas écrite noir sur blanc, mais le déclencheur est l'outil, pas la session) ; un sous-agent peut appeler un skill sans le précharger. Les agents intégrés Explore et Plan ne chargent pas `CLAUDE.md`.
- La doc conseille de garder un fichier d'instructions sous 200 lignes ; `/status` avertit au-delà de 40 000 caractères par fichier.

## Approches envisagées

1. **A seule** (règles posées à la configuration) : automatique et indépendante du workflow, mais inutile pendant la conception d'un projet vide (aucun fichier, donc aucune règle ciblée chargée) et sans relecture explicite.
2. **B seule** (décisions d'architecture) : peu de contexte, choix propres au projet, mais ne descend pas au détail de la stack pendant l'écriture.

Pour B, deux formes ont été comparées : (a) `/configure-project` propose lui-même un bloc de décisions pré-remplies d'après l'interview et les fiches ; (b) la conception se fait dans une session à part, et le kit fournit la liste des sujets puis récupère les décisions. Nathan a retenu (b) : avec (a), les réponses seraient surtout génériques (déjà couvertes par A), et les vrais choix d'architecture demandent une vraie discussion, qui n'est pas le rôle d'un kit de configuration.
3. **A + B + C (retenue par Nathan)** : B fixe l'architecture avant le premier code ; A garde les pratiques de stack sous les yeux de tout agent qui écrit ou relit ; C donne une relecture explicite, pratique par pratique, avec preuves, appelée à la demande (aucun coût tant qu'on ne l'appelle pas). Nathan a choisi d'inclure C dès maintenant, parce qu'un relecteur qui a les règles sous les yeux ne les passe pas forcément toutes en revue.

## Conception

### Ordre des étapes sur un projet neuf

1. **Premier `/configure-project`** : lecture, interview (la stack et le genre d'application, puisqu'aucun manifeste ne les montre encore), harnais et outillage par défaut de la fiche, et la **règle temporaire** de B.
2. **Session de conception**, hors du kit, avec n'importe quel workflow : la règle temporaire est dans son contexte, elle produit un document de conception.
3. **`/configure-project` relancé** : il trouve le document de conception, en reporte les décisions (B), pose les règles A avec des `paths:` tirés de l'organisation des dossiers décidée, et retire la règle temporaire.

Projet existant : lecture du code → interview → A (`paths:` tirés des dossiers réels). Si l'organisation change plus tard, relancer `/configure-project` met les `paths:` à jour.

### A. Règles de pratiques posées par `/configure-project`

- **Quand** : à chaque `/configure-project` (projet neuf ou existant), avec aperçu et accord comme les autres fichiers.
- **Quoi** : pour chaque stack, un fichier `.claude/rules/practices-<stack>.md` qui reprend les puces `[judgment]` de la fiche de stack et de la fiche de version chargée (mêmes règles de chargement que l'audit : majeure exacte et fiches « et après » de majeure inférieure). Les puces `[judgment]` des fiches générales retenues par la seconde table de `detection.md` vont dans des fichiers `.claude/rules/practices-<thème>.md` (un par fiche générale), sauf `dependencies` (pratiques de CI et de livraison, pas d'écriture de code).
- **Fichiers du kit, séparés de ceux de l'équipe et de l'audit (décision de Claude)** : le préfixe `practices-` marque les fichiers que le kit écrit et met à jour ; il ne touche jamais un autre fichier de `.claude/rules/`. Les fichiers `<stack>.md` et `general.md` écrits par `/audit-practices` (« ne pas imiter » le code existant) gardent leur nom et leur forme actuels : pas de fusion, pas de migration. Les deux se chargent ensemble pour les mêmes fichiers, sans conflit (l'un dit la pratique, l'autre signale l'exception du code existant).
- **Ciblage** : `paths:` limités aux fichiers concernés : ceux de la stack pour `practices-<stack>.md` (par exemple `src/app/**` pour Angular, `api/**` pour C#), sans chevauchement en multi-stack ; quand deux fiches visent les mêmes fichiers (un framework et `typescript`), un seul fichier nommé d'après le framework. Une fiche générale cible le plus petit ensemble pertinent : `database` les dossiers d'accès aux données, `api` les contrôleurs ou routes, `security` et `tests` le code et les tests du projet ; jamais `**` entier, pour ne pas charger les règles en lisant la doc.
- **Taille (décision de Claude)** : un fichier par fiche générale garde chaque fichier court ; une puce est condensée en une ligne courte sans changer son sens, et aucune puce n'est retirée en silence. Repère : au-delà d'environ 40 lignes chargées pour un même fichier de code, l'aperçu le signale et propose de resserrer les `paths:` ; ce n'est pas une limite dure, et les tests ne comptent pas les lignes.
- **Forme** : en tête un commentaire HTML (retiré du contexte au chargement) qui liste chaque fiche source avec son `last_verified` (par exemple `<!-- superdev-kit: practices/angular/practices.md 2026-12-20, practices/angular/versions/22.md 2026-12-20 -->`).
- **Mise à jour (décision de Claude)** : relancer `/configure-project` compare ce commentaire aux fiches actuelles ; si une date a changé, il régénère le fichier et montre l'avant/après, sinon il ne propose rien. Pas de comparaison ligne à ligne avec les fiches (les puces sont condensées et parfois traduites).

### B. Les sujets d'architecture : règle temporaire, puis décisions

- **Projet neuf** : un projet sans code métier ; un squelette produit par un générateur (`ng new`, `create-next-app`, `dotnet new`…) compte comme neuf. `/configure-project` le dit et l'utilisateur peut refuser B.
- **Règle temporaire** : `.claude/rules/practices-architecture.md`, **sans `paths:`** (chargée dans toute session et tout sous-agent ordinaire, puisqu'il n'y a pas encore de fichier de code). Elle dit, en quelques lignes : avant d'écrire le code applicatif, le document de conception tranche les sujets suivants, puis `/superdev-kit:configure-project` est relancé. Les sujets sont tirés des fiches générales et de stack qui concernent le projet : stratégie de gestion des erreurs (et format des erreurs d'API, RFC 9457, si une API est exposée), découpe et organisation des dossiers, validation aux frontières, accès aux données et transactions, configuration et secrets, journaux, stratégie de tests, authentification et autorisation si besoin. Un sujet sans objet pour le projet n'y figure pas. Le kit ne propose pas de réponse : la conception décide.
- **Récupération** : relancé, `/configure-project` cherche le document de conception (dans `docs/`, ou le chemin que l'utilisateur donne), en tire une ligne par décision qui répond à un sujet de la règle (environ 10 lignes au plus, avec le pourquoi en quelques mots quand il n'est pas évident) et l'écrit dans `## Decisions` de `CLAUDE.md` (section déjà présente dans le modèle), avec aperçu et accord. Un sujet que la conception n'a pas tranché est signalé, pas inventé. La règle temporaire est alors supprimée.
- **Lu par qui** : `CLAUDE.md` est lu par toute session et tout sous-agent (hors Explore et Plan), donc par le plan, le développement et la relecture de n'importe quel workflow.
- **Projet existant** : pas de règle temporaire (l'architecture est dans le code ; l'audit compare). L'utilisateur peut quand même donner un document de conception pour en reporter les décisions.

### D. Interview sans plafond fixe

L'étape 2 de `/configure-project` ne limite plus l'interview à 4 questions. Une question n'est posée que si le code ne donne pas la réponse et si la réponse change un fichier écrit (`CLAUDE.md`, contexte métier, règles) ; une à la fois, pré-remplie ; l'utilisateur peut passer. L'éditeur n'est demandé que s'il n'est pas détecté.

### C. Relecture d'un diff : `/audit-practices diff [<ref>]`

- **Appel** : `/superdev-kit:audit-practices diff` (référence par défaut : le point de divergence avec la branche principale, sinon `HEAD`), ou `diff <ref>`. Sans argument, l'audit complet actuel est inchangé.
- **Portée** : les fichiers et lignes modifiés depuis la référence (`git diff <ref>`), plus les fichiers non suivis ; les fiches chargées sont celles des stacks touchées par ces fichiers et les fiches générales pertinentes.
- **Contrôle** : chaque pratique `[judgment]` est vérifiée **sur les changements seulement** (un écart préexistant hors diff n'est pas rapporté) ; chaque écart cite `fichier:ligne`, la pratique, la source et une gravité (Critique, Important, Mineur) ; les `[tool]` sont laissées au linter. Aucune observation hors des fiches ne reçoit de gravité.
- **Lecture seule (décision de Claude)** : en mode `diff`, l'audit n'écrit rien et ne pose aucune question : pas de rapport, pas de règle, pas de fiche créée pour une stack sans fiche (une ligne le signale), pas de proposition de nettoyage. Il peut donc être appelé par un sous-agent sans personne pour répondre.
- **Sortie** : un résumé dans la conversation, écarts Critique et Important d'abord, avec la correction proposée. Le résultat est fait pour être consommé par un relecteur ou un développeur : « aucun écart » est une réponse valide et courte.
- **Coût** : proportionnel au diff ; sur un gros diff, délégation à `superdev-kit:practices-explorer` comme l'audit complet.
- **Branchement** : la commande se suffit à elle-même ; le guide (chapitre 5) indique de la faire appeler par le relecteur de chaque tâche ou à la fin de chaque fonctionnalité, quel que soit le workflow.

### Documentation

- Guide, chapitres 2 (règles posées par le kit), 5 (où brancher la relecture C dans un cycle), 6 (entretien des règles), 7 (les skills) ; README ; journal ; version.
- Conception du 2026-12-04 : l'anti-objectif « des pratiques chargées à chaque session alors que le projet les respecte déjà » est remplacé par : les pratiques `[judgment]` sont chargées **seulement quand un fichier de la stack est lu ou modifié**, condensées, et jamais les `[tool]`.

## Laissé au constructeur

- La rédaction exacte des étapes dans `configure-project` et `audit-practices` (sous 500 lignes chacun).
- La façon de condenser une puce en une ligne courte, tant que le sens et le nom de l'outil ou de la règle restent.
- Les tests de contrat qui protègent ces comportements (fichiers `practices-*.md` et leur commentaire de sources, règle temporaire sans `paths:`, mode `diff` en lecture seule, `## Decisions`, plus de plafond de 4 questions).
- La façon de reconnaître le document de conception (nom, emplacement) et de demander son chemin s'il n'est pas trouvé.
- Le découpage en commits, un changement logique par commit, et l'incrément de version.
