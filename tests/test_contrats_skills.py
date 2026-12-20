"""Contrats des skills et du guide : des phrases clés qu'un changement ne doit pas faire disparaître."""

import re
import unittest
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SKILLS_AVEC_REGLE = ("audit-pratiques", "actualiser-pratiques", "apprendre")


def lire(relatif):
    return (RACINE / relatif).read_text(encoding="utf-8")


def regle_d_ecriture(skill):
    lignes = [
        ligne
        for ligne in lire(f"skills/{skill}/SKILL.md").splitlines()
        if ligne.startswith("La session est dans le dépôt du kit")
    ]
    assert len(lignes) == 1, f"{skill} : la règle d'écriture doit figurer une fois"
    return lignes[0]


class TestHooksDeConfigurerProjet(unittest.TestCase):
    def setUp(self):
        self.texte = lire("skills/configurer-projet/SKILL.md")
        self.lignes_de_hook = [
            ligne for ligne in self.texte.splitlines() if '"type": "command"' in ligne
        ]

    def test_trois_hooks_documentes(self):
        self.assertEqual(len(self.lignes_de_hook), 3, self.lignes_de_hook)

    def test_chaque_commande_de_hook_part_de_la_racine_du_projet(self):
        for ligne in self.lignes_de_hook:
            with self.subTest(ligne=ligne[:60]):
                self.assertIn("CLAUDE_PROJECT_DIR", ligne)

    def test_le_hook_stop_ecrit_aussi_sur_stdout(self):
        stop = next(
            ligne
            for ligne in self.lignes_de_hook
            if ligne.lstrip().startswith('"Stop"')
        )
        for morceau in ("1>&2", "echo", "exit 2"):
            self.assertIn(morceau, stop)

    def test_le_pre_commit_ne_remplace_pas_un_hook_git_existant(self):
        self.assertIn("déjà défini", self.texte)
        self.assertIn(".git/hooks/", self.texte)

    def test_les_hooks_couvrent_windows_et_posix(self):
        self.assertIn("Windows natif", self.texte)
        self.assertIn("POSIX", self.texte)


class TestAucunRenvoiAuxPresets(unittest.TestCase):
    def test_les_fiches_ne_citent_pas_de_preset(self):
        for fiche in sorted((RACINE / "pratiques").glob("*/pratiques.md")):
            with self.subTest(stack=fiche.parent.name):
                texte = fiche.read_text(encoding="utf-8").lower()
                self.assertNotIn("preset", texte)

    def test_les_skills_ne_citent_pas_de_preset(self):
        for skill in sorted((RACINE / "skills").glob("*/SKILL.md")):
            with self.subTest(skill=skill.parent.name):
                texte = skill.read_text(encoding="utf-8").lower()
                self.assertNotIn("preset", texte)


class TestFichesCI(unittest.TestCase):
    def test_la_fiche_github_actions_existe(self):
        self.assertTrue((RACINE / "pratiques" / "github-actions" / "pratiques.md").is_file())

    def test_la_fiche_gitlab_ci_existe(self):
        self.assertTrue((RACINE / "pratiques" / "gitlab-ci" / "pratiques.md").is_file())


class TestEditeurEtCI(unittest.TestCase):
    configurer = (RACINE / "skills" / "configurer-projet" / "SKILL.md").read_text(encoding="utf-8")
    audit = (RACINE / "skills" / "audit-pratiques" / "SKILL.md").read_text(encoding="utf-8")

    def test_configurer_projet_traite_chaque_editeur(self):
        for attendu in (".vscode/settings.json", ".vscode/extensions.json", "Visual Studio", ".idea/", "JetBrains"):
            with self.subTest(attendu=attendu):
                self.assertIn(attendu, self.configurer)

    def test_configurer_projet_compare_la_ci_a_verifier(self):
        for attendu in (".gitlab-ci.yml", ".github/workflows", "même commande « vérifier »"):
            with self.subTest(attendu=attendu):
                self.assertIn(attendu, self.configurer)

    def test_audit_charge_les_fiches_de_ci(self):
        for attendu in ("github-actions", "gitlab-ci"):
            with self.subTest(attendu=attendu):
                self.assertIn(attendu, self.audit)


class TestModelesCites(unittest.TestCase):
    def test_chaque_modele_cite_par_un_skill_existe(self):
        import re

        for skill in sorted((RACINE / "skills").glob("*/SKILL.md")):
            texte = skill.read_text(encoding="utf-8")
            for nom in re.findall(r"\$\{CLAUDE_SKILL_DIR\}/modeles/([^`\s]+)", texte):
                with self.subTest(skill=skill.parent.name, modele=nom):
                    self.assertTrue((skill.parent / "modeles" / nom).is_file())


class TestCIDuKit(unittest.TestCase):
    WORKFLOW = RACINE / ".github" / "workflows" / "verifier.yml"

    def test_les_actions_sont_epinglees_par_sha(self):
        uses = re.findall(r"uses:\s*(\S+)", self.WORKFLOW.read_text(encoding="utf-8"))
        self.assertTrue(uses)
        for action in uses:
            if action.startswith("docker://"):
                self.assertRegex(action, r"@sha256:[0-9a-f]{64}$")
            else:
                self.assertRegex(action, r"@[0-9a-f]{40}$")

    def test_dependabot_surveille_les_actions(self):
        dependabot = RACINE / ".github" / "dependabot.yml"
        self.assertTrue(dependabot.is_file())
        self.assertRegex(dependabot.read_text(encoding="utf-8"),
                         r'package-ecosystem:\s*"?github-actions"?')

    def test_actionlint_verifie_les_workflows(self):
        self.assertIn("actionlint", self.WORKFLOW.read_text(encoding="utf-8"))


class TestAuditPratiques(unittest.TestCase):
    def setUp(self):
        self.texte = lire("skills/audit-pratiques/SKILL.md")

    def test_les_fiches_de_version_sont_cumulatives(self):
        self.assertIn("et après", self.texte)

    def test_deux_fiches_qui_visent_les_memes_fichiers_donnent_un_seul_fichier_de_regles(
        self,
    ):
        self.assertIn("un seul fichier de règles", self.texte)

    def test_les_regles_generales_ont_leur_fichier(self):
        self.assertIn(".claude/rules/general.md", self.texte)


class TestRegleDEcritureDansLeKit(unittest.TestCase):
    def test_le_paragraphe_est_identique_dans_les_trois_skills(self):
        self.assertEqual(len({regle_d_ecriture(s) for s in SKILLS_AVEC_REGLE}), 1)

    def test_il_couvre_les_fiches_le_modele_et_le_guide(self):
        regle = regle_d_ecriture("apprendre")
        for destination in ("pratiques/", "modeles/", "docs/guide/"):
            self.assertIn(destination, regle)

    def test_il_prevoit_le_fichier_de_lecons_hors_du_kit(self):
        self.assertIn("docs/lecons-pour-le-kit.md", regle_d_ecriture("apprendre"))


class TestActualiserEtApprendre(unittest.TestCase):
    def test_actualiser_lit_la_bibliotheque_du_plugin_hors_du_kit(self):
        self.assertIn(
            "${CLAUDE_SKILL_DIR}/../../pratiques",
            lire("skills/actualiser-pratiques/SKILL.md"),
        )

    def test_actualiser_accepte_un_fichier_de_lecons(self):
        texte = lire("skills/actualiser-pratiques/SKILL.md")
        self.assertIn(
            "lecons-pour-le-kit.md", texte.split("---", 2)[1]
        )  # argument-hint
        self.assertIn("Leçons venues d'un autre projet", texte)

    def test_apprendre_renvoie_vers_actualiser_pour_integrer_les_lecons(self):
        self.assertIn(
            "/actualiser-pratiques docs/lecons-pour-le-kit.md",
            lire("skills/apprendre/SKILL.md"),
        )


class TestGuideInstaller(unittest.TestCase):
    def test_l_ancien_moteur_reste_recuperable_dans_l_historique(self):
        self.assertIn("773634c", lire("docs/guide/07-installer.md"))


if __name__ == "__main__":
    unittest.main()
