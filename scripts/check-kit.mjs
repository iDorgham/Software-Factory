// Software Factory kit check. Run from the kit root: node scripts/check-kit.mjs
// Checks every Markdown file for broken relative links and heading anchors,
// every shared skill for front matter and required sections, every Claude
// entry point for a valid pointer, and the docs for known stale phrases.
// Exits 1 on any problem. No dependencies.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';

const root = process.cwd();
const problems = [];
const skipDirs = new Set(['.git', 'node_modules', '.manus']);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

// GitHub heading slug: lower case, drop punctuation except - and _, spaces to -.
function slug(text) {
  return text.trim().toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, (m) => (m === '_' ? '_' : ''))
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

const anchorCache = new Map();
function anchorsOf(file) {
  if (anchorCache.has(file)) return anchorCache.get(file);
  const seen = new Map();
  const set = new Set();
  let inFence = false;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    const m = line.match(/^#{1,6}\s+(.*?)\s*#*\s*$/);
    if (!m) continue;
    const base = slug(m[1]);
    const n = seen.get(base) || 0;
    seen.set(base, n + 1);
    set.add(n ? `${base}-${n}` : base);
  }
  anchorCache.set(file, set);
  return set;
}

const files = walk(root);
const md = files.filter((f) => f.endsWith('.md'));

for (const file of md) {
  const text = readFileSync(file, 'utf8').replace(/^(```|~~~)[\s\S]*?^\1/gm, '');
  const links = [...text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)].map((m) => m[1]);
  for (const link of links) {
    if (/^(https?:|mailto:)/.test(link)) continue;
    const [rawPath, anchor] = link.split('#');
    const target = rawPath ? resolve(dirname(file), decodeURIComponent(rawPath)) : file;
    const rel = relative(root, file);
    if (!existsSync(target)) { problems.push(`${rel}: broken link ${link}`); continue; }
    if (anchor && target.endsWith('.md') && !anchorsOf(target).has(anchor)) {
      problems.push(`${rel}: missing anchor #${anchor} in ${relative(root, target)}`);
    }
  }
}

// Shared skills: front matter name matches folder, required sections present.
const skillRoot = join(root, '.agents', 'skills');
const sections = ['## When to use', '## Inputs', '## Outputs', '## Must not change'];
if (existsSync(skillRoot)) {
  for (const name of readdirSync(skillRoot)) {
    const f = join(skillRoot, name, 'SKILL.md');
    if (!existsSync(f)) { problems.push(`.agents/skills/${name}: no SKILL.md`); continue; }
    // A CRLF checkout (core.autocrlf) is judged the same as an LF one.
    const t = readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
    const fm = t.match(/^---\n([\s\S]*?)\n---/);
    if (!fm || !new RegExp(`^name: ${name}$`, 'm').test(fm[1]) || !/^description: \S/m.test(fm[1])) {
      problems.push(`.agents/skills/${name}: front matter needs name: ${name} and a description`);
    }
    for (const s of sections) if (!t.includes(s)) problems.push(`.agents/skills/${name}: missing section "${s}"`);
  }
}

// The installed decision script must match the tested copy; the workflow runs .github/factory.
const gateCopies = [join(root, 'docs', 'automation', 'action', 'decision-core.mjs'), join(root, '.github', 'factory', 'decision-core.mjs')];
if (!gateCopies.every(existsSync)) {
  problems.push('docs/automation/action/decision-core.mjs and .github/factory/decision-core.mjs must both exist');
} else if (readFileSync(gateCopies[0], 'utf8') !== readFileSync(gateCopies[1], 'utf8')) {
  problems.push('.github/factory/decision-core.mjs differs from docs/automation/action/decision-core.mjs; copy the tested file');
}

// Claude entry points must point at an existing shared skill.
const claudeSkills = join(root, '.claude', 'skills');
if (existsSync(claudeSkills)) {
  for (const name of readdirSync(claudeSkills)) {
    const shared = join(skillRoot, name, 'SKILL.md');
    if (!existsSync(shared)) problems.push(`.claude/skills/${name}: no shared skill .agents/skills/${name}`);
  }
}

// Phrases that described earlier designs and must not come back.
const stale = [/E1 to E8/, /E3 to E8/, /This Action is proposed, not built/, /prepare or publish commit-specific confirmation/];
for (const file of files.filter((f) => /\.(md|toml|ya?ml)$/.test(f))) {
  const rel = relative(root, file);
  if (rel.startsWith(join('docs', 'report'))) continue; // historical records keep their wording
  const t = readFileSync(file, 'utf8');
  for (const re of stale) if (re.test(t)) problems.push(`${rel}: stale phrase ${re}`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${md.length} Markdown files.`);
  process.exit(1);
}
console.log(`Kit check passed: ${md.length} Markdown files, links, anchors, skills and pointers.`);
