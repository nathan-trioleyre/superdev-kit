"""Contrats des skills et du guide.

Des phrases clés qu'un changement ne doit pas faire disparaître.
"""

from __future__ import annotations

import re
import unittest
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SKILLS_AVEC_REGLE = ("audit-pratiques", "actualiser-pratiques", "apprendre")


def lire(relatif: str) -> str:
    return (RACINE / relatif).read_text(encoding="utf-8")


def regle_d_ecriture(skill: str) -> str:
    lignes = [
        ligne
        for ligne in lire(f"skills/{skill}/SKILL.md").splitlines()
        if ligne.startswith("La session est dans le dépôt du kit")
    ]
    assert len(lignes) == 1, f"{skill} : la règle d'écriture doit figurer une fois"
    return lignes[0]


class TestHooksDeConfigurerProjet(unittest.TestCase):
    def setUp(self) -> None:
        self.texte = lire("skills/configurer-projet/SKILL.md")
        self.lignes_de_hook = [
            ligne for ligne in self.texte.splitlines() if '"type": "command"' in ligne
        ]

    def test_trois_hooks_documentes(self) -> None:
        self.assertEqual(len(self.lignes_de_hook), 3, self.lignes_de_hook)

    def test_chaque_commande_de_hook_part_de_la_racine_du_projet(self) -> None:
        for ligne in self.lignes_de_hook:
            with self.subTest(ligne=ligne[:60]):
                self.assertIn("CLAUDE_PROJECT_DIR", ligne)

    def test_le_hook_stop_ecrit_aussi_sur_stdout(self) -> None:
        stop = next(ligne for ligne in self.lignes_de_hook if ligne.lstrip().startswith('"Stop"'))
        for morceau in ("1>&2", "echo", "exit 2"):
            self.assertIn(morceau, stop)

    def test_le_pre_commit_ne_remplace_pas_un_hook_git_existant(self) -> None:
        self.assertIn("déjà défini", self.texte)
        self.assertIn(".git/hooks/", self.texte)

    def test_les_hooks_couvrent_windows_et_posix(self) -> None:
        self.assertIn("Windows natif", self.texte)
        self.assertIn("POSIX", self.texte)


class TestAucunRenvoiAuxPresets(unittest.TestCase):
    def test_les_fiches_ne_citent_pas_de_preset(self) -> None:
        for fiche in sorted((RACINE / "pratiques").glob("*/pratiques.md")):
            with self.subTest(stack=fiche.parent.name):
                texte = fiche.read_text(encoding="utf-8").lower()
                self.assertNotIn("preset", texte)

    def test_les_skills_ne_citent_pas_de_preset(self) -> None:
        for skill in sorted((RACINE / "skills").glob("*/SKILL.md")):
            with self.subTest(skill=skill.parent.name):
                texte = skill.read_text(encoding="utf-8").lower()
                self.assertNotIn("preset", texte)


class TestFichesCI(unittest.TestCase):
    def test_chaque_fiche_de_ci_porte_le_nom_de_son_dossier(self) -> None:
        for stack in ("github-actions", "gitlab-ci"):
            with self.subTest(stack=stack):
                fiche = RACINE / "pratiques" / stack / "pratiques.md"
                self.assertTrue(fiche.is_file())
                self.assertRegex(fiche.read_text(encoding="utf-8"), rf"(?m)^stack: {stack}$")


def paragraphe(texte: str, debut: str) -> str:
    """Le bloc qui commence à la ligne contenant `debut`.

    Il s'arrête à la première ligne vide ou au titre suivant.
    """
    lignes = texte.splitlines()
    index = next(i for i, ligne in enumerate(lignes) if debut in ligne)
    bloc = [lignes[index]]
    for ligne in lignes[index + 1 :]:
        if not ligne.strip() or ligne.startswith("#"):
            break
        bloc.append(ligne)
    return "\n".join(bloc)


class TestEditeurEtCI(unittest.TestCase):
    configurer = lire("skills/configurer-projet/SKILL.md")
    audit = lire("skills/audit-pratiques/SKILL.md")

    def test_configurer_projet_traite_chaque_editeur(self) -> None:
        bloc = paragraphe(self.configurer, "**Éditeur et CI**")
        for editeur, attendu in (
            ("VS Code", ".vscode/settings.json"),
            ("VS Code", ".vscode/extensions.json"),
            ("Visual Studio", "Directory.Build.props"),
            ("JetBrains", "sans modifier `.idea/`"),
        ):
            with self.subTest(editeur=editeur, attendu=attendu):
                ligne = next(ligne for ligne in bloc.splitlines() if f"**{editeur}**" in ligne)
                self.assertIn(attendu, ligne)

    def test_configurer_projet_compare_la_ci_a_verifier(self) -> None:
        bloc = paragraphe(self.configurer, "**Éditeur et CI**")
        ligne = next(ligne for ligne in bloc.splitlines() if "**CI**" in ligne)
        for attendu in (
            ".gitlab-ci.yml",
            ".github/workflows",
            "même commande « vérifier »",
            "`github-actions`",
            "`gitlab-ci`",
        ):
            with self.subTest(attendu=attendu):
                self.assertIn(attendu, ligne)

    def test_audit_charge_chaque_fiche_de_ci_selon_la_plateforme(self) -> None:
        ligne = next(ligne for ligne in self.audit.splitlines() if ligne.startswith("5. **CI**"))
        self.assertRegex(ligne, r"github-actions/pratiques\.md` si `\.github/workflows/` existe")
        self.assertRegex(ligne, r"gitlab-ci/pratiques\.md` si `\.gitlab-ci\.yml` existe")

    def test_audit_compare_l_editeur_et_la_ci(self) -> None:
        ligne = next(
            ligne for ligne in self.audit.splitlines() if ligne.startswith("- **Éditeur et CI**")
        )
        for attendu in ("contrôleur concurrent", "même commande « vérifier »", "Important"):
            with self.subTest(attendu=attendu):
                self.assertIn(attendu, ligne)


class TestModelesCites(unittest.TestCase):
    def test_chaque_modele_cite_par_un_skill_existe(self) -> None:
        cites = 0
        for skill in sorted((RACINE / "skills").glob("*/SKILL.md")):
            texte = skill.read_text(encoding="utf-8")
            for nom in re.findall(r"\$\{CLAUDE_SKILL_DIR\}/modeles/([^`\s]+)", texte):
                cites += 1
                with self.subTest(skill=skill.parent.name, modele=nom):
                    self.assertTrue((skill.parent / "modeles" / nom).is_file())
        self.assertGreater(cites, 0, "aucun modèle cité : l'expression ne trouve plus rien")


class TestCIDuKit(unittest.TestCase):
    WORKFLOW = RACINE / ".github" / "workflows" / "verifier.yml"

    def lignes_actives(self) -> list[str]:
        return [
            ligne
            for ligne in self.WORKFLOW.read_text(encoding="utf-8").splitlines()
            if ligne.strip() and not ligne.lstrip().startswith("#")
        ]

    def job(self, nom: str) -> str:
        lignes = self.lignes_actives()
        index = lignes.index(f"  {nom}:")
        bloc = []
        for ligne in lignes[index + 1 :]:
            if re.match(r"^ {0,2}\S", ligne):
                break
            bloc.append(ligne)
        return "\n".join(bloc)

    def test_les_actions_sont_epinglees_par_sha(self) -> None:
        uses = re.findall(r"uses:\s*(\S+)", "\n".join(self.lignes_actives()))
        self.assertTrue(uses)
        for action in uses:
            with self.subTest(action=action):
                if action.startswith("docker://"):
                    self.assertRegex(action, r"@sha256:[0-9a-f]{64}$")
                else:
                    self.assertRegex(action, r"@[0-9a-f]{40}$")

    def test_dependabot_surveille_les_actions(self) -> None:
        dependabot = RACINE / ".github" / "dependabot.yml"
        self.assertTrue(dependabot.is_file())
        self.assertRegex(
            dependabot.read_text(encoding="utf-8"), r'package-ecosystem:\s*"?github-actions"?'
        )

    def test_un_job_lance_ruff_et_mypy_aux_versions_du_kit(self) -> None:
        job = self.job("qualite")
        for commande in ("ruff check", "ruff format --check", "mypy"):
            with self.subTest(commande=commande):
                self.assertRegex(job, rf"run:.*\b{commande}")
        self.assertRegex(job, r"ruff==\d+\.\d+\.\d+")
        self.assertRegex(job, r"mypy==\d+\.\d+\.\d+")

    def test_un_job_lance_actionlint(self) -> None:
        job = self.job("actionlint")
        self.assertIn("download-actionlint.bash", job)
        self.assertRegex(job, r"run:\s*\$\{\{\s*steps\.get_actionlint\.outputs\.executable\s*\}\}")


class TestAuditPratiques(unittest.TestCase):
    def setUp(self) -> None:
        self.texte = lire("skills/audit-pratiques/SKILL.md")

    def test_les_fiches_de_version_sont_cumulatives(self) -> None:
        self.assertIn("et après", self.texte)

    def test_deux_fiches_qui_visent_les_memes_fichiers_donnent_un_seul_fichier_de_regles(
        self,
    ) -> None:
        self.assertIn("un seul fichier de règles", self.texte)

    def test_les_regles_generales_ont_leur_fichier(self) -> None:
        self.assertIn(".claude/rules/general.md", self.texte)


class TestRegleDEcritureDansLeKit(unittest.TestCase):
    def test_le_paragraphe_est_identique_dans_les_trois_skills(self) -> None:
        self.assertEqual(len({regle_d_ecriture(s) for s in SKILLS_AVEC_REGLE}), 1)

    def test_il_couvre_les_fiches_le_modele_et_le_guide(self) -> None:
        regle = regle_d_ecriture("apprendre")
        for destination in ("pratiques/", "modeles/", "docs/guide/"):
            self.assertIn(destination, regle)

    def test_il_prevoit_le_fichier_de_lecons_hors_du_kit(self) -> None:
        self.assertIn("docs/lecons-pour-le-kit.md", regle_d_ecriture("apprendre"))


class TestActualiserEtApprendre(unittest.TestCase):
    def test_actualiser_lit_la_bibliotheque_du_plugin_hors_du_kit(self) -> None:
        self.assertIn(
            "${CLAUDE_SKILL_DIR}/../../pratiques",
            lire("skills/actualiser-pratiques/SKILL.md"),
        )

    def test_actualiser_accepte_un_fichier_de_lecons(self) -> None:
        texte = lire("skills/actualiser-pratiques/SKILL.md")
        self.assertIn("lecons-pour-le-kit.md", texte.split("---", 2)[1])  # argument-hint
        self.assertIn("Leçons venues d'un autre projet", texte)

    def test_apprendre_renvoie_vers_actualiser_pour_integrer_les_lecons(self) -> None:
        self.assertIn(
            "/actualiser-pratiques docs/lecons-pour-le-kit.md",
            lire("skills/apprendre/SKILL.md"),
        )


class TestGuideInstaller(unittest.TestCase):
    def test_l_ancien_moteur_reste_recuperable_dans_l_historique(self) -> None:
        self.assertIn("773634c", lire("docs/guide/07-installer.md"))


if __name__ == "__main__":
    unittest.main()
