/**
 * Consistency checker for the superdev-kit repository.
 *
 * Checks the practice sheets, the skills, the plugin manifests and the settings
 * template. Node standard library only (Node 22.18 or later, runs TypeScript directly).
 *
 * Usage: node tools/check.ts [--stale | --links] [root]   (root = current directory by default)
 * Exit code: 0 if everything is consistent, 1 otherwise.
 * Sheets verified more than 90 days ago are only reported as warnings; with --stale, the check
 * only looks at their age and fails if there is any (used by the monthly workflow).
 * With --links, it opens every source URL of the sheets and the guide, and fails only on a link
 * that is surely dead (404, 410, unknown host); a refusal or a timeout is only reported.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN_NAME = "superdev-kit";
const DESCRIPTION_LIMIT = 1536;
const SKILL_LINE_LIMIT = 500;
const MAX_PRACTICES = 20;
const STALE_DAYS = 90;
const DETECTION_FILE = "detection.md";
const MAX_VERSION_PRACTICES = 8;
const CHOICES_MIN = 3;
const CHOICES_MAX = 5;
const CHOICES_TITLE = "Defaults (new project)";
const PRACTICES_TITLE = "Practices";
const TOOL_TAG = "[tool] ";
const TAGS: readonly string[] = [TOOL_TAG, "[judgment] "];
const MS_PER_DAY = 86_400_000;
const SEMVER = /^\d+\.\d+\.\d+$/;
const DATE_PARTS = /^(\d{4})-(\d{2})-(\d{2})$/;
const RULE_IN_BACKTICKS = /`[^`]+`/;
const RULES_IN_BACKTICKS = /`[^`]+`/g;

const REQUIRED_DENY: readonly string[] = [
  "Read(**/.env)",
  "Read(**/.env.local)",
  "Read(**/.env.*.local)",
  "Read(**/secrets/**)",
  "Read(**/*.pem)",
  "Read(**/*.key)",
  "Bash(git push --force*)",
  "Bash(git reset --hard*)",
];
const FILES_TO_KEEP_READABLE: readonly string[] = [".env.example", "config/.env.example"];

export type FrontmatterValue = string | string[];
export type Frontmatter = Record<string, FrontmatterValue>;
type JsonObject = Record<string, unknown>;

/** Readable path for messages: starting at practices/, skills/ or .claude-plugin/. */
function displayName(file: string): string {
  const parts = file.split(/[\\/]/);
  for (const marker of ["practices", "skills", ".claude-plugin"]) {
    const index = parts.indexOf(marker);
    if (index !== -1) {
      return parts.slice(index).join("/");
    }
  }
  return path.basename(file);
}

function isRecord(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Python-like rendering of a possibly missing value, for error messages. */
function show(value: unknown): string {
  if (value === undefined) {
    return "None";
  }
  if (Array.isArray(value)) {
    return `[${value.map(show).join(", ")}]`;
  }
  return typeof value === "string" ? value : JSON.stringify(value);
}

/** Epoch milliseconds of a valid `YYYY-MM-DD` date (UTC midnight), or null if invalid. */
function parseDay(value: unknown): number | null {
  if (typeof value !== "string") {
    return null;
  }
  const match = DATE_PARTS.exec(value);
  if (match === null) {
    return null;
  }
  const [year, month, day] = [match[1], match[2], match[3]].map((part) => Number(part ?? ""));
  const time = Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1);
  const check = new Date(time);
  const valid =
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === (month ?? 1) - 1 &&
    check.getUTCDate() === day;
  return valid ? time : null;
}

function startOfDay(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

function stripQuotes(value: string): string {
  return value.replace(/^["']+|["']+$/g, "");
}

interface FrontmatterState {
  data: Frontmatter;
  currentList: string[] | null;
}

function parseFrontmatterLine(state: FrontmatterState, line: string): void {
  if (/^\s*-\s/.test(line) && state.currentList !== null) {
    state.currentList.push(line.trim().slice(1).trim());
    return;
  }
  const colon = line.indexOf(":");
  if (colon === -1 || line.startsWith(" ")) {
    return;
  }
  const key = line.slice(0, colon).trim();
  const value = line.slice(colon + 1).trim();
  if (value === "") {
    state.currentList = [];
    state.data[key] = state.currentList;
  } else {
    state.currentList = null;
    state.data[key] = stripQuotes(value);
  }
}

/** Read a minimal YAML frontmatter: `key: value` and `  - item` lists. */
export function readFrontmatter(rawText: string): [Frontmatter, string] {
  const text = rawText.replaceAll("\r\n", "\n");
  if (!text.startsWith("---\n")) {
    return [{}, text];
  }
  const end = text.indexOf("\n---", 4);
  if (end === -1) {
    return [{}, text];
  }
  const state: FrontmatterState = { data: {}, currentList: null };
  for (const line of text.slice(4, end).split("\n")) {
    parseFrontmatterLine(state, line);
  }
  const body = text.slice(end + 4);
  return [state.data, body.startsWith("\n") ? body.slice(1) : body];
}

/** Bullets of the `## title` section, or null if the section is missing. */
function bullets(body: string, title: string): string[] | null {
  const found: string[] = [];
  let inSection = false;
  let sectionExists = false;
  for (const line of body.split("\n")) {
    if (line.startsWith("## ")) {
      inSection = line.trim() === `## ${title}`;
      sectionExists = sectionExists || inSection;
    } else if (inSection && line.startsWith("- ")) {
      found.push(line.slice(2).trim());
    }
  }
  return sectionExists ? found : null;
}

function checkSources(name: string, sources: unknown): string[] {
  if (!Array.isArray(sources) || sources.length === 0) {
    return [`${name} : sources doit être une liste non vide d'URL`];
  }
  if (!sources.every((s) => typeof s === "string" && s.startsWith("https://"))) {
    return [`${name} : chaque élément de sources doit être une URL https://`];
  }
  return [];
}

function checkHeader(name: string, data: Frontmatter, key: string, expected: string): string[] {
  const errors: string[] = [];
  if (data[key] !== expected) {
    errors.push(`${name} : ${key} « ${show(data[key])} » différent de « ${expected} »`);
  }
  errors.push(...checkSources(name, data.sources));
  if (parseDay(data.last_verified) === null) {
    errors.push(`${name} : last_verified doit être une date AAAA-MM-JJ valide`);
  }
  return errors;
}

function checkBullet(name: string, bullet: string): string[] {
  const tag = TAGS.find((t) => bullet.startsWith(t));
  if (tag === undefined) {
    return [`${name} : puce sans étiquette [tool] ou [judgment] : « ${bullet.slice(0, 60)} »`];
  }
  if (tag === TOOL_TAG && !RULE_IN_BACKTICKS.test(bullet)) {
    return [`${name} : puce [tool] sans règle citée entre backticks : « ${bullet.slice(0, 60)} »`];
  }
  return [];
}

function checkPractices(name: string, body: string, maximum: number): string[] {
  const found = bullets(body, PRACTICES_TITLE);
  if (found === null) {
    return [`${name} : section « ${PRACTICES_TITLE} » absente`];
  }
  const errors: string[] = [];
  if (found.length < 1 || found.length > maximum) {
    errors.push(
      `${name} : section « ${PRACTICES_TITLE} » : ` +
        `${String(found.length)} puces (de 1 à ${String(maximum)} attendues)`,
    );
  }
  for (const bullet of found) {
    errors.push(...checkBullet(name, bullet));
  }
  return errors;
}

function checkNoChoices(name: string, body: string): string[] {
  if (bullets(body, CHOICES_TITLE) !== null) {
    return [`${name} : la section « ${CHOICES_TITLE} » n'existe que dans les fiches de stack`];
  }
  return [];
}

function checkChoices(name: string, body: string): string[] {
  const choices = bullets(body, CHOICES_TITLE);
  if (choices === null) {
    return [`${name} : section « ${CHOICES_TITLE} » absente`];
  }
  if (choices.length < CHOICES_MIN || choices.length > CHOICES_MAX) {
    return [
      `${name} : section « ${CHOICES_TITLE} » : ` +
        `${String(choices.length)} puces (${String(CHOICES_MIN)} à ${String(CHOICES_MAX)} attendues)`,
    ];
  }
  return [];
}

export function checkStackSheet(file: string): string[] {
  const name = displayName(file);
  const [data, body] = readFrontmatter(fs.readFileSync(file, "utf-8"));
  if (Object.keys(data).length === 0) {
    return [`${name} : frontmatter absent`];
  }
  return [
    ...checkHeader(name, data, "stack", path.basename(path.dirname(file))),
    ...checkChoices(name, body),
    ...checkPractices(name, body, MAX_PRACTICES),
  ];
}

export function checkVersionSheet(file: string): string[] {
  const name = displayName(file);
  const [data, body] = readFrontmatter(fs.readFileSync(file, "utf-8"));
  if (Object.keys(data).length === 0) {
    return [`${name} : frontmatter absent`];
  }
  const stackFolder = path.basename(path.dirname(path.dirname(file)));
  const errors = checkHeader(name, data, "version", path.basename(file, path.extname(file)));
  if (data.stack !== stackFolder) {
    errors.push(
      `${name} : stack « ${show(data.stack)} » ` + `différent du dossier « ${stackFolder} »`,
    );
  }
  return [
    ...errors,
    ...checkNoChoices(name, body),
    ...checkPractices(name, body, MAX_VERSION_PRACTICES),
  ];
}

export function checkGeneralSheet(file: string): string[] {
  const name = displayName(file);
  const [data, body] = readFrontmatter(fs.readFileSync(file, "utf-8"));
  if (Object.keys(data).length === 0) {
    return [`${name} : frontmatter absent`];
  }
  return [
    ...checkHeader(name, data, "theme", path.basename(file, path.extname(file))),
    ...checkNoChoices(name, body),
    ...checkPractices(name, body, MAX_PRACTICES),
  ];
}

/** Python-like `str.splitlines()` for the line count. */
function splitLines(text: string): string[] {
  const lines = text.split(/\r\n|\r|\n/);
  if (lines[lines.length - 1] === "") {
    lines.pop();
  }
  return lines;
}

function checkDescription(name: string, description: unknown): string[] {
  if (typeof description !== "string" || description.trim() === "") {
    return [`${name} : description absente ou vide`];
  }
  if (description.length > DESCRIPTION_LIMIT) {
    return [
      `${name} : description de ${String(description.length)} caractères ` +
        `(maximum ${String(DESCRIPTION_LIMIT)})`,
    ];
  }
  return [];
}

export function checkSkill(folder: string): string[] {
  const file = path.join(folder, "SKILL.md");
  const name = displayName(file);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return [`${name} : SKILL.md absent`];
  }
  const text = fs.readFileSync(file, "utf-8");
  const lines = splitLines(text);
  const errors: string[] = [];
  if (lines.length === 0 || lines[0]?.trim() !== "---") {
    errors.push(`${name} : le frontmatter doit commencer par --- en ligne 1`);
  }
  const [data] = readFrontmatter(text);
  if (data.name !== path.basename(folder)) {
    errors.push(
      `${name} : name « ${show(data.name)} » différent du dossier « ${path.basename(folder)} »`,
    );
  }
  errors.push(...checkDescription(name, data.description));
  if (lines.length >= SKILL_LINE_LIMIT) {
    errors.push(
      `${name} : ${String(lines.length)} lignes, il en faut moins de ${String(SKILL_LINE_LIMIT)}`,
    );
  }
  return errors;
}

function readJson(file: string, errors: string[]): JsonObject | null {
  const name = displayName(file);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    errors.push(`${name} : fichier absent`);
    return null;
  }
  let data: unknown;
  try {
    data = JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    errors.push(`${name} : JSON invalide (${reason})`);
    return null;
  }
  if (!isRecord(data)) {
    errors.push(`${name} : JSON invalide (un objet est attendu)`);
    return null;
  }
  return data;
}

function nonEmptyString(value: unknown): boolean {
  return typeof value === "string" && value.trim() !== "";
}

function checkPluginManifest(plugin: JsonObject): string[] {
  const name = ".claude-plugin/plugin.json";
  const errors: string[] = [];
  if (plugin.name !== PLUGIN_NAME) {
    errors.push(`${name} : name doit valoir « ${PLUGIN_NAME} »`);
  }
  const version = plugin.version;
  if (typeof version !== "string" || !SEMVER.test(version)) {
    errors.push(`${name} : version doit être au format X.Y.Z`);
  }
  if (!nonEmptyString(plugin.description)) {
    errors.push(`${name} : description absente ou vide`);
  }
  return errors;
}

function checkMarketplacePlugins(name: string, plugins: unknown): string[] {
  if (!Array.isArray(plugins) || plugins.length !== 1) {
    return [`${name} : plugins doit contenir exactement un plugin`];
  }
  const first: unknown = plugins[0];
  if (!isRecord(first) || first.name !== PLUGIN_NAME) {
    return [`${name} : plugins[0].name doit valoir « ${PLUGIN_NAME} »`];
  }
  if (first.source !== "./") {
    return [`${name} : plugins[0].source « ${show(first.source)} » différent de « ./ »`];
  }
  return [];
}

function checkMarketplaceManifest(marketplace: JsonObject): string[] {
  const name = ".claude-plugin/marketplace.json";
  const errors: string[] = [];
  if (marketplace.name !== PLUGIN_NAME) {
    errors.push(`${name} : name doit valoir « ${PLUGIN_NAME} »`);
  }
  const owner = marketplace.owner;
  if (!isRecord(owner) || !nonEmptyString(owner.name)) {
    errors.push(`${name} : owner.name absent ou vide`);
  }
  errors.push(...checkMarketplacePlugins(name, marketplace.plugins));
  return errors;
}

export function checkManifests(root: string): string[] {
  const errors: string[] = [];
  const folder = path.join(root, ".claude-plugin");
  const plugin = readJson(path.join(folder, "plugin.json"), errors);
  if (plugin !== null) {
    errors.push(...checkPluginManifest(plugin));
  }
  const marketplace = readJson(path.join(folder, "marketplace.json"), errors);
  if (marketplace !== null) {
    errors.push(...checkMarketplaceManifest(marketplace));
  }
  return errors;
}

/** The first `## X.Y.Z` heading of CHANGELOG.md must be the version of plugin.json. */
export function checkChangelog(root: string): string[] {
  const file = path.join(root, "CHANGELOG.md");
  const manifest = path.join(root, ".claude-plugin", "plugin.json");
  if (!fs.existsSync(file) || !fs.existsSync(manifest)) {
    return [];
  }
  const plugin: unknown = JSON.parse(fs.readFileSync(manifest, "utf-8"));
  const version = isRecord(plugin) ? plugin.version : undefined;
  const first = /^## (\d+\.\d+\.\d+)/m.exec(fs.readFileSync(file, "utf-8"))?.[1];
  if (first === version) {
    return [];
  }
  return [
    `CHANGELOG.md : première entrée « ${show(first)} » différente de la version ` +
      `« ${show(version)} » de .claude-plugin/plugin.json`,
  ];
}

/** Translate an fnmatch pattern (`*`, `?`, `[seq]`) into an anchored regular expression. */
function globToRegExp(pattern: string): RegExp {
  let source = "";
  for (let i = 0; i < pattern.length; i += 1) {
    const char = pattern.charAt(i);
    const close = char === "[" ? pattern.indexOf("]", i + 2) : -1;
    if (char === "*") {
      source += ".*";
    } else if (char === "?") {
      source += ".";
    } else if (close !== -1) {
      const set = pattern.slice(i + 1, close).replace(/^!/, "^");
      source += `[${set.replaceAll("\\", "\\\\")}]`;
      i = close;
    } else {
      source += char.replace(/[.+^${}()|[\]\\/-]/g, "\\$&");
    }
  }
  return new RegExp(`^${source}$`, "s");
}

/** True if a Read(...) rule pattern applies to the path (fnmatch approximation). */
function patternBlocks(pattern: string, file: string): boolean {
  const variants = new Set([pattern]);
  if (pattern.startsWith("./")) {
    variants.add(pattern.slice(2));
  }
  if (pattern.startsWith("**/")) {
    variants.add(pattern.slice(3));
  }
  return [...variants].some((variant) => globToRegExp(variant).test(file));
}

function checkReadRule(name: string, rule: unknown): string[] {
  const match = /^Read\((.*)\)$/s.exec(String(rule));
  const pattern = match?.[1];
  if (pattern === undefined) {
    return [];
  }
  const blocked = FILES_TO_KEEP_READABLE.find((file) => patternBlocks(pattern, file));
  if (blocked === undefined) {
    return [];
  }
  return [`${name} : la règle deny « ${String(rule)} » bloque ${blocked}, qui doit rester lisible`];
}

export function checkSettingsTemplate(file: string): string[] {
  const errors: string[] = [];
  const data = readJson(file, errors);
  if (data === null) {
    return errors;
  }
  const name = displayName(file);
  if ("hooks" in data) {
    errors.push(`${name} : la clé « hooks » est interdite (les hooks sont posés dans le projet)`);
  }
  const permissions = data.permissions;
  const rawDeny = isRecord(permissions) ? permissions.deny : undefined;
  const deny: unknown[] = Array.isArray(rawDeny) ? rawDeny : [];
  for (const required of REQUIRED_DENY) {
    if (!deny.includes(required)) {
      errors.push(`${name} : règle deny manquante : ${required}`);
    }
  }
  for (const rule of deny) {
    errors.push(...checkReadRule(name, rule));
  }
  return errors;
}

/** All `.md` files below a folder, sorted by path. */
function markdownFiles(folder: string): string[] {
  const found: string[] = [];
  const entries = fs.readdirSync(folder, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      found.push(...markdownFiles(full));
    } else if (entry.name.endsWith(".md")) {
      found.push(full);
    }
  }
  return found.sort();
}

function listDir(folder: string, keep: (entry: fs.Dirent) => boolean): string[] {
  if (!fs.existsSync(folder)) {
    return [];
  }
  return fs
    .readdirSync(folder, { withFileTypes: true })
    .filter(keep)
    .map((entry) => entry.name)
    .sort();
}

/** Sheets whose last_verified is older than STALE_DAYS days. */
export function staleSheets(root: string, today: Date = new Date()): string[] {
  const todayMs = startOfDay(today);
  const stale: string[] = [];
  for (const sheet of markdownFiles(path.join(root, "practices"))) {
    const [data] = readFrontmatter(fs.readFileSync(sheet, "utf-8"));
    const date = data.last_verified;
    const dayMs = parseDay(date);
    if (dayMs === null) {
      continue;
    }
    const age = Math.round((todayMs - dayMs) / MS_PER_DAY);
    if (age > STALE_DAYS) {
      stale.push(`${displayName(sheet)} : vérifiée il y a ${String(age)} jours (le ${show(date)})`);
    }
  }
  return stale;
}

function detectionErrors(root: string, line: string): string[] {
  const cells = line
    .trim()
    .replace(/^\|+|\|+$/g, "")
    .split("|")
    .map((cell) => cell.trim());
  const second = cells[1];
  if (!line.startsWith("|") || cells.length !== 2 || second === undefined) {
    return [];
  }
  const errors: string[] = [];
  for (const match of second.matchAll(RULES_IN_BACKTICKS)) {
    const sheet = match[0].replace(/^`+|`+$/g, "");
    if (sheet.includes("<") || sheet.includes("/")) {
      continue;
    }
    const stack = path.join(root, "practices", sheet, "practices.md");
    const general = path.join(root, "practices", "general", `${sheet}.md`);
    if (!fs.existsSync(stack) && !fs.existsSync(general)) {
      errors.push(`practices/${DETECTION_FILE} : la fiche « ${sheet} » n'existe pas`);
    }
  }
  return errors;
}

/** Every sheet named in the detection table must exist. */
export function checkDetection(root: string): string[] {
  const file = path.join(root, "practices", DETECTION_FILE);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return [`practices/${DETECTION_FILE} : fichier absent`];
  }
  return splitLines(fs.readFileSync(file, "utf-8")).flatMap((line) => detectionErrors(root, line));
}

function checkPracticesFolder(practices: string): string[] {
  const errors: string[] = [];
  for (const stack of listDir(practices, (e) => e.isDirectory() && e.name !== "general")) {
    const sheet = path.join(practices, stack, "practices.md");
    if (fs.existsSync(sheet) && fs.statSync(sheet).isFile()) {
      errors.push(...checkStackSheet(sheet));
    } else {
      errors.push(`practices/${stack}/practices.md : fiche absente`);
    }
    const versions = path.join(practices, stack, "versions");
    for (const version of listDir(versions, (e) => e.name.endsWith(".md"))) {
      errors.push(...checkVersionSheet(path.join(versions, version)));
    }
  }
  const general = path.join(practices, "general");
  for (const sheet of listDir(general, (e) => e.name.endsWith(".md"))) {
    errors.push(...checkGeneralSheet(path.join(general, sheet)));
  }
  return errors;
}

export function checkRepo(root: string): string[] {
  const errors = checkManifests(root);
  if (errors.length === 0) {
    errors.push(...checkChangelog(root));
  }
  const practices = path.join(root, "practices");
  if (fs.existsSync(practices) && fs.statSync(practices).isDirectory()) {
    errors.push(...checkDetection(root));
    errors.push(...checkPracticesFolder(practices));
  }
  const skills = path.join(root, "skills");
  for (const folder of listDir(skills, (e) => e.isDirectory())) {
    errors.push(...checkSkill(path.join(skills, folder)));
  }
  const settings = path.join(skills, "configure-project", "templates", "settings.json");
  if (fs.existsSync(settings) && fs.statSync(settings).isFile()) {
    errors.push(...checkSettingsTemplate(settings));
  }
  return errors;
}

type Log = (line: string) => void;

function printLine(line: string): void {
  console.log(line);
}

/** Source URLs of the sheets (`sources`) and of the guide (`## Sources` lists), sorted, once each. */
export function sourceUrls(root: string): string[] {
  const urls = new Set<string>();
  const practices = path.join(root, "practices");
  if (fs.existsSync(practices)) {
    for (const sheet of markdownFiles(practices)) {
      const sources = readFrontmatter(fs.readFileSync(sheet, "utf-8"))[0].sources;
      for (const url of Array.isArray(sources) ? sources : []) {
        urls.add(url);
      }
    }
  }
  const guide = path.join(root, "docs", "guide");
  if (fs.existsSync(guide)) {
    for (const chapter of markdownFiles(guide)) {
      for (const line of splitLines(fs.readFileSync(chapter, "utf-8"))) {
        const match = /^- (https:\/\/\S+)$/.exec(line.trim());
        if (match?.[1] !== undefined) {
          urls.add(match[1]);
        }
      }
    }
  }
  return [...urls].sort();
}

export type LinkState = "ok" | "dead" | "unverified";
/** Opens a URL: the HTTP status, or an error. */
export type Fetcher = (url: string) => Promise<number>;

const DEAD_STATUSES: readonly number[] = [404, 410];
const LINK_TIMEOUT_MS = 20_000;
const LINK_CONCURRENCY = 6;

/** GET with redirects followed; many documentation sites refuse HEAD. */
const httpStatus: Fetcher = async (url) => {
  const response = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(LINK_TIMEOUT_MS),
    headers: { "user-agent": "superdev-kit-link-check" },
  });
  await response.body?.cancel();
  return response.status;
};

/** Error code of a failed fetch (`ENOTFOUND`…), looked up in its cause chain. */
function errorCode(error: unknown): string | undefined {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && isRecord(current); depth += 1) {
    if (typeof current.code === "string") {
      return current.code;
    }
    current = current.cause;
  }
  return undefined;
}

async function linkState(url: string, fetcher: Fetcher): Promise<[LinkState, string]> {
  try {
    const status = await fetcher(url);
    if (DEAD_STATUSES.includes(status)) {
      return ["dead", `HTTP ${String(status)}`];
    }
    return status < 400 ? ["ok", ""] : ["unverified", `HTTP ${String(status)}`];
  } catch (error) {
    const code = errorCode(error);
    if (code === "ENOTFOUND") {
      return ["dead", "hôte inconnu"];
    }
    return ["unverified", code ?? (error instanceof Error ? error.name : "erreur")];
  }
}

/** Each URL that is not ok, with its state and the reason, in the order of `urls`. */
export async function checkLinks(
  urls: readonly string[],
  fetcher: Fetcher = httpStatus,
): Promise<{ url: string; state: LinkState; reason: string }[]> {
  const results: { url: string; state: LinkState; reason: string }[] = [];
  for (let start = 0; start < urls.length; start += LINK_CONCURRENCY) {
    const batch = urls.slice(start, start + LINK_CONCURRENCY);
    const states = await Promise.all(batch.map((url) => linkState(url, fetcher)));
    states.forEach(([state, reason], index) => {
      const url = batch[index];
      if (state !== "ok" && url !== undefined) {
        results.push({ url, state, reason });
      }
    });
  }
  return results;
}

/** --links: reports dead and unverified links; the exit code is 1 if a link is dead. */
export async function mainLinks(
  root: string,
  log: Log = printLine,
  fetcher: Fetcher = httpStatus,
): Promise<number> {
  const urls = sourceUrls(root);
  const problems = await checkLinks(urls, fetcher);
  const dead = problems.filter((problem) => problem.state === "dead");
  for (const problem of problems) {
    const label = problem.state === "dead" ? "Lien mort" : "Lien non vérifiable";
    log(`${label} (${problem.reason}) : ${problem.url}`);
  }
  log(
    `${String(urls.length)} lien(s) vérifié(s), ${String(dead.length)} mort(s), ` +
      `${String(problems.length - dead.length)} non vérifiable(s).`,
  );
  return dead.length > 0 ? 1 : 0;
}

/** Runs the checker and returns the exit code. `log` receives each output line. */
export function main(argv: string[] = process.argv.slice(2), log: Log = printLine): number {
  const staleOnly = argv.includes("--stale");
  const root = argv.find((argument) => !argument.startsWith("--")) ?? ".";
  const practices = path.join(root, "practices");
  const hasPractices = fs.existsSync(practices) && fs.statSync(practices).isDirectory();
  const stale = hasPractices ? staleSheets(root) : [];
  if (staleOnly) {
    stale.forEach(log);
    if (stale.length > 0) {
      log(`\n${String(stale.length)} fiche(s) à relire (plus de ${String(STALE_DAYS)} jours).`);
      return 1;
    }
    log("Aucune fiche ancienne.");
    return 0;
  }
  const errors = checkRepo(root);
  errors.forEach(log);
  for (const line of stale) {
    log(`Avertissement : ${line}`);
  }
  if (errors.length > 0) {
    log(`\n${String(errors.length)} erreur(s) de cohérence.`);
    return 1;
  }
  log("Dépôt cohérent.");
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  process.exitCode = argv.includes("--links")
    ? await mainLinks(argv.find((argument) => !argument.startsWith("--")) ?? ".")
    : main(argv);
}
