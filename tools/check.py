#!/usr/bin/env python3
"""Consistency checker for the superdev-kit repository.

Checks the practice sheets, the skills, the plugin manifests and the settings
template. Standard library only (Python 3.10 or later).

Usage: python tools/check.py [--stale] [root]   (root = current directory by default)
Exit code: 0 if everything is consistent, 1 otherwise.
Sheets verified more than 90 days ago are only reported as warnings; with --stale, the check
only looks at their age and fails if there is any (used by the monthly workflow).
"""

from __future__ import annotations

import datetime
import fnmatch
import json
import re
import sys
from pathlib import Path
from typing import Any

PLUGIN_NAME = "superdev-kit"
DESCRIPTION_LIMIT = 1536
SKILL_LINE_LIMIT = 500
MAX_PRACTICES = 20
STALE_DAYS = 90
DETECTION_FILE = "detection.md"
MAX_VERSION_PRACTICES = 8
CHOICES_MIN, CHOICES_MAX = 3, 5
CHOICES_TITLE = "Defaults (new project)"
PRACTICES_TITLE = "Practices"
TAGS = ("[tool] ", "[judgment] ")
SEMVER = re.compile(r"^\d+\.\d+\.\d+$")
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
RULE_IN_BACKTICKS = re.compile(r"`[^`]+`")

REQUIRED_DENY = (
    "Read(**/.env)",
    "Read(**/.env.local)",
    "Read(**/.env.*.local)",
    "Read(**/secrets/**)",
    "Read(**/*.pem)",
    "Read(**/*.key)",
    "Bash(git push --force*)",
    "Bash(git reset --hard*)",
)
FILES_TO_KEEP_READABLE = (".env.example", "config/.env.example")


def _name(path: Path) -> str:
    """Readable path for messages: starting at practices/, skills/ or .claude-plugin/."""
    parts = path.parts
    for marker in ("practices", "skills", ".claude-plugin"):
        if marker in parts:
            return "/".join(parts[parts.index(marker) :])
    return path.name


def read_frontmatter(text: str) -> tuple[dict[str, object], str]:
    """Read a minimal YAML frontmatter: `key: value` and `  - item` lists."""
    text = text.replace("\r\n", "\n")
    if not text.startswith("---\n"):
        return {}, text
    end = text.find("\n---", 4)
    if end == -1:
        return {}, text
    data: dict[str, object] = {}
    current_list: list[str] | None = None
    for line in text[4:end].split("\n"):
        if re.match(r"^\s*-\s", line) and current_list is not None:
            current_list.append(line.strip()[1:].strip())
        elif ":" in line and not line.startswith(" "):
            key, value = line.split(":", 1)
            value = value.strip()
            if value == "":
                current_list = []
                data[key.strip()] = current_list
            else:
                current_list = None
                data[key.strip()] = value.strip("\"'")
    body = text[end + 4 :]
    return data, body.removeprefix("\n")


def _bullets(body: str, title: str) -> list[str] | None:
    """Bullets of the `## title` section, or None if the section is missing."""
    bullets: list[str] = []
    in_section = False
    found = False
    for line in body.split("\n"):
        if line.startswith("## "):
            in_section = line.strip() == f"## {title}"
            found = found or in_section
        elif in_section and line.startswith("- "):
            bullets.append(line[2:].strip())
    return bullets if found else None


def _check_header(
    name: str,
    data: dict[str, object],
    key: str,
    expected: str,
) -> list[str]:
    errors: list[str] = []
    if data.get(key) != expected:
        errors.append(f"{name} : {key} « {data.get(key)} » différent de « {expected} »")
    sources = data.get("sources")
    if not isinstance(sources, list) or not sources:
        errors.append(f"{name} : sources doit être une liste non vide d'URL")
    elif not all(isinstance(s, str) and s.startswith("https://") for s in sources):
        errors.append(f"{name} : chaque élément de sources doit être une URL https://")
    date = data.get("last_verified")
    try:
        if not isinstance(date, str) or not DATE.match(date):
            raise ValueError(date)
        datetime.date.fromisoformat(date)
    except ValueError:
        errors.append(f"{name} : last_verified doit être une date AAAA-MM-JJ valide")
    return errors


def _check_practices(name: str, body: str, maximum: int) -> list[str]:
    bullets = _bullets(body, PRACTICES_TITLE)
    if bullets is None:
        return [f"{name} : section « {PRACTICES_TITLE} » absente"]
    errors: list[str] = []
    if not 1 <= len(bullets) <= maximum:
        errors.append(
            f"{name} : section « {PRACTICES_TITLE} » : "
            f"{len(bullets)} puces (de 1 à {maximum} attendues)"
        )
    for bullet in bullets:
        tag = next((t for t in TAGS if bullet.startswith(t)), None)
        if tag is None:
            errors.append(f"{name} : puce sans étiquette [tool] ou [judgment] : « {bullet[:60]} »")
        elif tag == "[tool] " and not RULE_IN_BACKTICKS.search(bullet):
            errors.append(
                f"{name} : puce [tool] sans règle citée entre backticks : « {bullet[:60]} »"
            )
    return errors


def _check_no_choices(name: str, body: str) -> list[str]:
    if _bullets(body, CHOICES_TITLE) is not None:
        return [f"{name} : la section « {CHOICES_TITLE} » n'existe que dans les fiches de stack"]
    return []


def check_stack_sheet(path: Path) -> list[str]:
    name = _name(path)
    data, body = read_frontmatter(path.read_text(encoding="utf-8"))
    if not data:
        return [f"{name} : frontmatter absent"]
    errors = _check_header(name, data, "stack", path.parent.name)
    choices = _bullets(body, CHOICES_TITLE)
    if choices is None:
        errors.append(f"{name} : section « {CHOICES_TITLE} » absente")
    elif not CHOICES_MIN <= len(choices) <= CHOICES_MAX:
        errors.append(
            f"{name} : section « {CHOICES_TITLE} » : "
            f"{len(choices)} puces ({CHOICES_MIN} à {CHOICES_MAX} attendues)"
        )
    return errors + _check_practices(name, body, MAX_PRACTICES)


def check_version_sheet(path: Path) -> list[str]:
    name = _name(path)
    data, body = read_frontmatter(path.read_text(encoding="utf-8"))
    if not data:
        return [f"{name} : frontmatter absent"]
    errors = _check_header(name, data, "version", path.stem)
    if data.get("stack") != path.parent.parent.name:
        errors.append(
            f"{name} : stack « {data.get('stack')} » "
            f"différent du dossier « {path.parent.parent.name} »"
        )
    return (
        errors + _check_no_choices(name, body) + _check_practices(name, body, MAX_VERSION_PRACTICES)
    )


def check_general_sheet(path: Path) -> list[str]:
    name = _name(path)
    data, body = read_frontmatter(path.read_text(encoding="utf-8"))
    if not data:
        return [f"{name} : frontmatter absent"]
    errors = _check_header(name, data, "theme", path.stem)
    return errors + _check_no_choices(name, body) + _check_practices(name, body, MAX_PRACTICES)


def check_skill(folder: Path) -> list[str]:
    file = folder / "SKILL.md"
    name = _name(file)
    if not file.is_file():
        return [f"{name} : SKILL.md absent"]
    text = file.read_text(encoding="utf-8")
    lines = text.splitlines()
    errors: list[str] = []
    if not lines or lines[0].strip() != "---":
        errors.append(f"{name} : le frontmatter doit commencer par --- en ligne 1")
    data, _ = read_frontmatter(text)
    if data.get("name") != folder.name:
        errors.append(
            f"{name} : name « {data.get('name')} » différent du dossier « {folder.name} »"
        )
    description = data.get("description")
    if not isinstance(description, str) or not description.strip():
        errors.append(f"{name} : description absente ou vide")
    elif len(description) > DESCRIPTION_LIMIT:
        errors.append(
            f"{name} : description de {len(description)} caractères (maximum {DESCRIPTION_LIMIT})"
        )
    if len(lines) >= SKILL_LINE_LIMIT:
        errors.append(f"{name} : {len(lines)} lignes, il en faut moins de {SKILL_LINE_LIMIT}")
    return errors


def _read_json(path: Path, errors: list[str]) -> dict[str, Any] | None:
    name = _name(path)
    if not path.is_file():
        errors.append(f"{name} : fichier absent")
        return None
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        errors.append(f"{name} : JSON invalide ({exc})")
        return None
    if not isinstance(data, dict):
        errors.append(f"{name} : JSON invalide (un objet est attendu)")
        return None
    return data


def check_manifests(root: Path) -> list[str]:
    errors: list[str] = []
    folder = root / ".claude-plugin"

    plugin = _read_json(folder / "plugin.json", errors)
    if plugin is not None:
        if plugin.get("name") != PLUGIN_NAME:
            errors.append(f".claude-plugin/plugin.json : name doit valoir « {PLUGIN_NAME} »")
        version = plugin.get("version")
        if not isinstance(version, str) or not SEMVER.match(version):
            errors.append(".claude-plugin/plugin.json : version doit être au format X.Y.Z")
        description = plugin.get("description")
        if not isinstance(description, str) or not description.strip():
            errors.append(".claude-plugin/plugin.json : description absente ou vide")

    marketplace = _read_json(folder / "marketplace.json", errors)
    if marketplace is not None:
        name = ".claude-plugin/marketplace.json"
        if marketplace.get("name") != PLUGIN_NAME:
            errors.append(f"{name} : name doit valoir « {PLUGIN_NAME} »")
        owner = marketplace.get("owner")
        if not isinstance(owner, dict) or not str(owner.get("name", "")).strip():
            errors.append(f"{name} : owner.name absent ou vide")
        plugins = marketplace.get("plugins")
        if not isinstance(plugins, list) or len(plugins) != 1:
            errors.append(f"{name} : plugins doit contenir exactement un plugin")
        elif not isinstance(plugins[0], dict) or plugins[0].get("name") != PLUGIN_NAME:
            errors.append(f"{name} : plugins[0].name doit valoir « {PLUGIN_NAME} »")
        elif plugins[0].get("source") != "./":
            errors.append(
                f"{name} : plugins[0].source « {plugins[0].get('source')} » différent de « ./ »"
            )
    return errors


def _pattern_blocks(pattern: str, path: str) -> bool:
    """True if a Read(...) rule pattern applies to the path (fnmatch approximation)."""
    variants = {pattern}
    if pattern.startswith("./"):
        variants.add(pattern[2:])
    if pattern.startswith("**/"):
        variants.add(pattern[3:])
    return any(fnmatch.fnmatchcase(path, v) for v in variants)


def check_settings_template(path: Path) -> list[str]:
    errors: list[str] = []
    data = _read_json(path, errors)
    if data is None:
        return errors
    name = _name(path)
    if "hooks" in data:
        errors.append(
            f"{name} : la clé « hooks » est interdite (les hooks sont posés dans le projet)"
        )
    permissions = data.get("permissions")
    deny = permissions.get("deny", []) if isinstance(permissions, dict) else []
    for required in REQUIRED_DENY:
        if required not in deny:
            errors.append(f"{name} : règle deny manquante : {required}")
    for rule in deny:
        match = re.fullmatch(r"Read\((.*)\)", str(rule))
        if not match:
            continue
        for file in FILES_TO_KEEP_READABLE:
            if _pattern_blocks(match.group(1), file):
                errors.append(
                    f"{name} : la règle deny « {rule} » bloque {file}, qui doit rester lisible"
                )
                break
    return errors


def stale_sheets(root: Path, today: datetime.date | None = None) -> list[str]:
    """Sheets whose last_verified is older than STALE_DAYS days."""
    today = today or datetime.date.today()
    practices = root / "practices"
    stale: list[str] = []
    for sheet in sorted(practices.rglob("*.md")):
        data, _ = read_frontmatter(sheet.read_text(encoding="utf-8"))
        date = data.get("last_verified")
        if not isinstance(date, str) or not DATE.match(date):
            continue
        try:
            age = (today - datetime.date.fromisoformat(date)).days
        except ValueError:
            continue
        if age > STALE_DAYS:
            stale.append(f"{_name(sheet)} : vérifiée il y a {age} jours (le {date})")
    return stale


def check_detection(root: Path) -> list[str]:
    """Every sheet named in the detection table must exist."""
    file = root / "practices" / DETECTION_FILE
    if not file.is_file():
        return [f"practices/{DETECTION_FILE} : fichier absent"]
    errors: list[str] = []
    for line in file.read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if not line.startswith("|") or len(cells) != 2:
            continue
        for sheet in RULE_IN_BACKTICKS.findall(cells[1]):
            sheet = sheet.strip("`")
            if "<" in sheet or "/" in sheet:
                continue
            stack = root / "practices" / sheet / "practices.md"
            general = root / "practices" / "general" / f"{sheet}.md"
            if not stack.is_file() and not general.is_file():
                errors.append(f"practices/{DETECTION_FILE} : la fiche « {sheet} » n'existe pas")
    return errors


def check_repo(root: Path) -> list[str]:
    errors = check_manifests(root)
    if (root / "practices").is_dir():
        errors += check_detection(root)

    practices = root / "practices"
    if practices.is_dir():
        for stack in sorted(p for p in practices.iterdir() if p.is_dir() and p.name != "general"):
            sheet = stack / "practices.md"
            if sheet.is_file():
                errors += check_stack_sheet(sheet)
            else:
                errors.append(f"practices/{stack.name}/practices.md : fiche absente")
            for version in sorted((stack / "versions").glob("*.md")):
                errors += check_version_sheet(version)
        for general in sorted((practices / "general").glob("*.md")):
            errors += check_general_sheet(general)

    skills = root / "skills"
    if skills.is_dir():
        for folder in sorted(p for p in skills.iterdir() if p.is_dir()):
            errors += check_skill(folder)

    settings = skills / "configure-project" / "templates" / "settings.json"
    if settings.is_file():
        errors += check_settings_template(settings)
    return errors


def main(argv: list[str] | None = None) -> int:
    arguments = sys.argv[1:] if argv is None else argv
    stale_only = "--stale" in arguments
    paths = [a for a in arguments if a != "--stale"]
    root = Path(paths[0]) if paths else Path(".")
    stale = stale_sheets(root) if (root / "practices").is_dir() else []
    if stale_only:
        for line in stale:
            print(line)
        if stale:
            print(f"\n{len(stale)} fiche(s) à relire (plus de {STALE_DAYS} jours).")
            return 1
        print("Aucune fiche ancienne.")
        return 0
    errors = check_repo(root)
    for error in errors:
        print(error)
    for line in stale:
        print(f"Avertissement : {line}")
    if errors:
        print(f"\n{len(errors)} erreur(s) de cohérence.")
        return 1
    print("Dépôt cohérent.")
    return 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
