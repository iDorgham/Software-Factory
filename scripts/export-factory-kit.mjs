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
  --force          Overwrite existing destination files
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
  'docs/README.md',
  'docs/start',
  'docs/automation',
  'docs/design',
  'docs/pilot/ACCEPTANCE-MATRIX.md',
  'docs/pilot/tasks',
  'docs/tasks',
  'docs/WIRING-GUIDE.md',
  'docs/FACTORY-COMPLETE-GUIDE.md',
  'docs/NEW-PROJECT-GUIDE.md',
  'docs/TODO-SETUP-GUIDE.md',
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
  if (relNorm === 'docs/TODO-SETUP-GUIDE.md') {
    return content
      .replace(/^> \*\*Status note.*$/m, '> **Status note:** Fill `.factory/policy.yaml` and `.github/workflows/factory-decision.yml` with your real repo/team/check values, then install the GitHub App and add the Actions variable/secret before publish mode.')
      .replaceAll('iDorgham/Software-Factory', 'OWNER/REPO')
      .replaceAll('https://github.com/iDorgham/Software-Factory', 'https://github.com/OWNER/REPO')
      .replaceAll('https://github.com/iDorgham', 'https://github.com/<owner-login>')
      .replaceAll('iDorgham', '<owner-login>')
      .replaceAll('https://linear.app/mediabubble/project/software-factory-977570ff23e7/', 'https://linear.app/<workspace>/project/<project>')
      .replaceAll('developers-DEV', 'TEAM-KEY')
      .replace(/PR #\d+/g, 'your PR')
      .replaceAll('`kit-check` (matches the PR check name observed on this repo\'s PR checks).', '`TODO_REQUIRED_CHECK_NAME` (use the exact PR check-run name from your repo).')
      .replaceAll('`kit-check` (matches the PR check name observed on PR #9).', '`TODO_REQUIRED_CHECK_NAME` (use the exact PR check-run name from your repo).')
      .replaceAll('`kit-check`', '`TODO_REQUIRED_CHECK_NAME`')
      .replace(/\bkit-check\b(?!\.ya?ml)/g, 'TODO_REQUIRED_CHECK_NAME')
      // "Kit check" is both the kit workflow's top-level name: and the kit job's check-run name.
      // Trigger wording refers to the workflow name, so it gets its own placeholder; everything
      // else (policy required_checks, PR checks, §1.7) refers to the check-run name.
      .replaceAll('(currently `Kit check`)', '(currently `TODO_REQUIRED_CI_WORKFLOW_NAME`)')
      .replaceAll('trigger for `Kit check`', 'trigger for `TODO_REQUIRED_CI_WORKFLOW_NAME`')
      .replaceAll('no `Kit check` trigger', 'no `TODO_REQUIRED_CI_WORKFLOW_NAME` trigger')
      .replaceAll('`Kit check`', '`TODO_REQUIRED_CHECK_NAME`')
      .replaceAll('Kit check', 'TODO_REQUIRED_CHECK_NAME')
      .replaceAll(' (this repo)', '')
      .replaceAll('(solo/report-only for this repo)', '(solo/report-only)')
      .replaceAll('| Configured | `owner` = human owner GitHub login (final decision maker) |', '| TODO | `owner` = human owner GitHub login (final decision maker) |')
      .replaceAll('| Configured | `linear_team` = Linear team key/name |', '| TODO | `linear_team` = Linear team key/name |')
      .replaceAll('| Configured | `linear_project` = Linear project URL |', '| TODO | `linear_project` = Linear project URL |')
      .replaceAll('| Configured (solo/report-only) | `developer` identity; must be separate before publish mode |', '| TODO | `developer` identity; must be separate before publish mode |')
      .replaceAll('| Configured (solo/report-only) | `reviewer` identity; must be separate before publish mode |', '| TODO | `reviewer` identity; must be separate before publish mode |')
      .replaceAll('| Configured | `required_checks[0].name` = exact PR check-run name |', '| TODO | `required_checks[0].name` = exact PR check-run name |')
      .replaceAll('| Configured | `workflows` = exact workflow name(s) that publish required checks |', '| TODO | `workflows` = exact workflow name(s) that publish required checks |')
      .replaceAll('- [x] Set `owner` in `.factory/policy.yaml`', '- [ ] Set `owner` in `.factory/policy.yaml`')
      .replaceAll('- [x] Set `linear_team` in `.factory/policy.yaml`', '- [ ] Set `linear_team` in `.factory/policy.yaml`')
      .replaceAll('- [x] Set `linear_project` in `.factory/policy.yaml`', '- [ ] Set `linear_project` in `.factory/policy.yaml`')
      .replaceAll('- [x] Set `identities.developer` in `.factory/policy.yaml`', '- [ ] Set `identities.developer` in `.factory/policy.yaml`')
      .replaceAll('- [x] Set `identities.reviewer` in `.factory/policy.yaml`', '- [ ] Set `identities.reviewer` in `.factory/policy.yaml`')
      .replaceAll('- [x] Set `required_checks[0].name` in `.factory/policy.yaml`', '- [ ] Set `required_checks[0].name` in `.factory/policy.yaml`')
      .replaceAll('- [x] Set workflow name in `.github/workflows/factory-decision.yml`', '- [ ] Set workflow name in `.github/workflows/factory-decision.yml`');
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
  if (relNorm === '.factory/policy.yaml' || relNorm === '.github/workflows/factory-decision.yml' || relNorm === 'docs/TODO-SETUP-GUIDE.md') {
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
