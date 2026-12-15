#!/usr/bin/env node
// Export/copy the Software Factory kit into a new project folder.
// Safe by default: dry-run unless --apply is passed.
//
// Usage:
//   node scripts/export-factory-kit.mjs --target "D:\projects\my-new-project" --dry-run
//   node scripts/export-factory-kit.mjs --target "D:\projects\my-new-project" --apply
//   node scripts/export-factory-kit.mjs --target "D:\projects\my-new-project" --apply --force
//
// Copies the AI kit + wiring/templates/scripts/docs needed to run Software Factory.
// Excludes: .git, node_modules, backups, .t3, .manus, and local env/secret files.

import { isDeepStrictEqual } from 'node:util';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const root = process.cwd();
const args = process.argv.slice(2);
const getArg = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const has = (name) => args.includes(name);

const targetArg = getArg('--target') || args.find((a, i) => !a.startsWith('-') && args[i - 1] !== '--target');
const apply = has('--apply');
const force = has('--force');
const dryRun = has('--dry-run') || !apply;

if (!targetArg || has('--help') || has('-h')) {
  console.log(`Usage (one line):
  node scripts/export-factory-kit.mjs "D:\\projects\\my-new-app" --apply

Options:
  --target <path>  Destination project folder (or pass path as first argument)
  --dry-run        Show what would be copied (default when --apply is not set)
  --apply          Actually copy files
  --force          Overwrite existing destination files (.claude/settings.json is merged, not replaced)
`);
  process.exit(targetArg ? 0 : 1);
}

const target = resolve(targetArg);
if (resolve(target) === resolve(root)) {
  console.error('Target must be different from the kit source folder.');
  process.exit(1);
}

// Core kit paths needed in a new project.
// Includes files referenced by the copied docs so scripts/check-kit.mjs passes in the export.
// Source-project audit/report records are excluded; pilot templates are kept.
const includePaths = [
  'README.md',
  'AGENTS.md',
  'CLAUDE.md',
  '.agents',
  '.claude',
  '.codex',
  '.factory',
  '.github/factory',
  '.github/workflows/factory-decision.yml',
  '.github/workflows/kit-check.yml',
  'apps/dashboard',
  'assets',
  'diagrams',
  'docs/guide',
  'docs/start',
  'docs/automation',
  'docs/design',
  'docs/pilot/ACCEPTANCE-MATRIX.md',
  'docs/pilot/tasks',
  'scripts/check-kit.mjs',
  'scripts/export-factory-kit.mjs',
];

const excludeDirNames = new Set(['.git', 'node_modules', 'backups', '.t3', '.manus', '.next', 'dist', 'build']);
const excludeFileNames = new Set(['.env', '.env.local', '.env.production', '.env.development']);

function shouldSkip(relPath) {
  const parts = relPath.split(/[\\/]+/);
  if (parts.some((p) => excludeDirNames.has(p))) return true;
  const base = parts[parts.length - 1];
  if (excludeFileNames.has(base)) return true;
  if (base.endsWith('.pem') || base.endsWith('.key')) return true;
  return false;
}

function listFiles(src, relBase = '') {
  const st = statSync(src);
  if (st.isFile()) return [relBase];
  const out = [];
  for (const name of readdirSync(src)) {
    const childSrc = join(src, name);
    const childRel = relBase ? join(relBase, name) : name;
    if (shouldSkip(childRel)) continue;
    const childSt = statSync(childSrc);
    if (childSt.isDirectory()) out.push(...listFiles(childSrc, childRel));
    else out.push(childRel);
  }
  return out;
}

// Adds the kit's hooks to a target settings file without replacing anything in it.
// Returns the new text, '' when nothing is missing, or null when it cannot merge.
// Every script file a hook command names, such as "next-step-check.mjs"; a command may
// also pass other scripts as arguments.
const hookScripts = (command) => String(command ?? '').match(/[\w.-]+\.[cm]?js\b/g) ?? [];

// Hooks a target already registers in a settings file, by event.
function registeredHooks(settings) {
  const byEvent = {};
  for (const [event, groups] of Object.entries(settings?.hooks ?? {})) {
    if (!Array.isArray(groups)) continue;
    byEvent[event] = groups.flatMap((g) =>
      (Array.isArray(g?.hooks) ? g.hooks : []).map((hook) => ({ matcher: g.matcher ?? '', hook })));
  }
  return byEvent;
}

function mergeSettings(kitText, targetText, localText = '') {
  let kit;
  let settings;
  try {
    kit = JSON.parse(kitText);
    settings = JSON.parse(targetText);
  } catch {
    return null;
  }
  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  if (!isObject(settings) || (settings.hooks !== undefined && !isObject(settings.hooks))) return null;
  // settings.local.json hooks run too, so a kit hook there counts as registered.
  let local = {};
  if (localText) {
    try {
      local = registeredHooks(JSON.parse(localText));
    } catch {
      return null;
    }
  }
  let added = false;
  for (const [event, groups] of Object.entries(kit.hooks ?? {})) {
    const current = settings.hooks?.[event] ?? [];
    if (!Array.isArray(current)) return null;
    const registered = [...(registeredHooks(settings)[event] ?? []), ...(local[event] ?? [])];
    const missing = [];
    for (const group of groups) {
      let absent = false;
      for (const kitHook of group.hooks) {
        // Any hook that runs the same script counts, whatever its path or quoting.
        const kitScripts = hookScripts(kitHook.command);
        const same = registered.filter((r) => hookScripts(r.hook?.command).some((s) => kitScripts.includes(s)));
        if (!same.length) absent = true;
        // The script registered another way (another path, async, a matcher) would run
        // twice or might not block, so leave the file alone and report it.
        else if (!same.some((r) => r.matcher === (group.matcher ?? '') && isDeepStrictEqual(r.hook, kitHook))) return null;
      }
      if (absent) missing.push(group);
    }
    if (!missing.length) continue;
    settings.hooks = { ...settings.hooks, [event]: [...current, ...missing] };
    added = true;
  }
  return added ? `${JSON.stringify(settings, null, 2)}\n` : '';
}

function sanitizeExportContent(relNorm, content) {
  if (relNorm === '.factory/policy.yaml') {
    return content
      .replace(/^owner:\s*.*/m, 'owner: ""                        # REQUIRED: set to the real owner GitHub login')
      .replace(/^  name:\s*.*$/m, '  name: OWNER/REPO')
      .replace(/^  base_branch:\s*.*$/m, '  base_branch: main')
      .replace(/^  task_prefix:\s*.*$/m, '  task_prefix: PREFIX')
      .replace(/^  linear_team:\s*.*$/m, '  linear_team: "TEAM-KEY"')
      .replace(/^  linear_project:\s*.*$/m, '  linear_project: "PROJECT-URL"')
      .replace(/^  developer:\s*.*$/m, '  developer: "GITHUB-LOGIN"             # pushes Claude branches / opens PR')
      .replace(/^  reviewer:\s*.*$/m, '  reviewer: "GITHUB-LOGIN-OR-APP"       # posts evidence record; must differ from developer')
      .replace(/^  decision_publisher:\s*.*$/m, '  decision_publisher: "APP-SLUG"        # GitHub App that publishes the decision check')
      // Keep a fail-closed placeholder (validatePolicy rejects known placeholders).
      .replace(/^([ \t]*- name:\s*).*/m, '$1"TODO_REQUIRED_CHECK_NAME"   # REQUIRED: exact required check-run name from PR checks')
      .replace(/^([ \t]*#.*check.*name.*)$/gim, '$1');
  }
  if (relNorm === '.github/workflows/factory-decision.yml') {
    return content.replace(/workflows:\s*\[[^\]]*\]/, 'workflows: ["TODO_REQUIRED_CI_WORKFLOW_NAME"]');
  }
  if (relNorm === 'docs/automation/WIRING-GUIDE.md') {
    return content.replaceAll('iDorgham/Software-Factory', 'OWNER/REPO');
  }
  return content;
}

const planned = [];
for (const p of includePaths) {
  const src = join(root, p);
  if (!existsSync(src)) {
    console.warn(`SKIP (missing): ${p}`);
    continue;
  }
  const files = listFiles(src, p);
  for (const rel of files) planned.push(rel);
}

const unique = [...new Set(planned)].sort();
let copied = 0;
let skipped = 0;
let conflicts = 0;

for (const rel of unique) {
  const src = join(root, rel);
  const dest = join(target, rel);
  const relNorm = rel.replace(/\\/g, '/');
  const exists = existsSync(dest);
  // The target's Claude settings are merged, never replaced, with or without --force.
  const localPath = join(target, '.claude', 'settings.local.json');
  if (relNorm === '.claude/settings.json' && (exists || existsSync(localPath))) {
    const merged = mergeSettings(readFileSync(src, 'utf8'), exists ? readFileSync(dest, 'utf8') : '{}', existsSync(localPath) ? readFileSync(localPath, 'utf8') : '');
    if (merged === null) {
      conflicts++;
      console.log(`${dryRun ? 'CONFLICT' : 'SKIP'}: ${rel} (cannot merge; check the Stop hook by hand)`);
    } else if (merged === '') {
      console.log(`OK: ${rel} (hooks already present)`);
    } else {
      if (!dryRun) {
        mkdirSync(dirname(dest), { recursive: true });
        writeFileSync(dest, merged);
      }
      console.log(`${dryRun ? 'PLAN MERGE' : 'MERGE'}: ${rel}`);
      copied++;
    }
    continue;
  }
  if (exists && !force) {
    conflicts++;
    console.log(`${dryRun ? 'CONFLICT' : 'SKIP'}: ${rel} (already exists; use --force to overwrite)`);
    continue;
  }
  if (dryRun) {
    console.log(`PLAN: ${rel}`);
    copied++;
    continue;
  }
  mkdirSync(dirname(dest), { recursive: true });
  if (relNorm === '.factory/policy.yaml' || relNorm === '.github/workflows/factory-decision.yml' || relNorm === 'docs/automation/WIRING-GUIDE.md') {
    writeFileSync(dest, sanitizeExportContent(relNorm, readFileSync(src, 'utf8')));
  } else {
    cpSync(src, dest, { force: true });
  }
  console.log(`COPY: ${rel}`);
  copied++;
}

console.log('');
console.log(`Mode: ${dryRun ? 'dry-run' : 'apply'}`);
console.log(`Files ${dryRun ? 'planned' : 'copied'}: ${copied}`);
console.log(`Conflicts/skipped: ${conflicts}`);
console.log(`Target: ${target}`);
if (dryRun) console.log('Run again with --apply to copy files.');
