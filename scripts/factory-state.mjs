#!/usr/bin/env node
// Software Factory state reader (SF-018).
//
// Reads task files from `main`, the Linear item for each task and the GitHub
// pull requests, checks, review threads and labels, then derives one step per
// task and the tasks that can start next. The step rules live in pure
// functions (`deriveTaskStep`, `selectNext`, `deriveState`) that take facts and
// never call GitHub or Linear, so they can be tested offline.
//
// Usage:
//   node scripts/factory-state.mjs [--text] [--linear-file <path>]
//        [--ref <git ref>] [--tasks-dir <dir>] [--out <path>]
//
// Linear facts come from one of:
//   --linear-file <path>  JSON exported from the Linear connector: an array of
//                         issues, or { "issues": [...] }.
//   LINEAR_API_KEY        Read-only GraphQL query against api.linear.app.
// With neither, the Linear source is unavailable and every task is Unknown.
//
// The snapshot is written to .factory/runtime/state.json (temporary file, then
// rename). Nothing else is written; GitHub and Linear are only read.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const SCHEMA = 'factory-state/v1';
export const MAX_RUNNING = 2;
export const NEEDS_OWNER_LABEL = 'factory:needs-owner';
export const DECISION_CHECK = 'factory/decision';
// The checks that actually verify main after a merge (see
// .github/workflows/kit-check.yml, jobs "Kit check" and "Dashboard build").
// Done requires every one of these to be present and passing, not merely
// the absence of a failure, so an unrelated passing check, a check omitted
// from the run, or only one of the two jobs cannot produce Done.
export const MAIN_REQUIRED_CHECKS = ['Kit check', 'Dashboard build'];
// Merges made before this commit were verified by the workflow as it stood at
// their own merge revision (PR #10 merged a single `kit-check` job; PR #12 at
// this commit renamed it to "Kit check" and added "Dashboard build"). Those
// merges are judged by the check names their own revision defines. Every
// merge at or after this commit, and any merge that cannot be placed against
// it, keeps the current MAIN_REQUIRED_CHECKS, so the current gate still
// applies to all new work.
export const CURRENT_CHECKS_SINCE = 'f239da1';
export const KIT_CHECK_WORKFLOW = '.github/workflows/kit-check.yml';
// A task is Done only when its PR merged into this branch.
export const MAIN_BRANCH = 'main';
export const STEPS = ['Ready', 'Build', 'PR', 'CI', 'Fix', 'Review', 'Merge', 'Done', 'Needs you', 'Unknown'];
// Steps that hold an agent and a slot.
export const ACTIVE_STEPS = new Set(['Build', 'PR', 'CI', 'Fix', 'Review', 'Merge']);

const TASK_FILE = /^([A-Z][A-Z0-9]*-\d{3})-[^/]+\.md$/;
const TASK_ID = /^[A-Z][A-Z0-9]*-\d{3}$/;

// ---------------------------------------------------------------------------
// Task files
// ---------------------------------------------------------------------------

function stripComment(value) {
  let quote = null;
  for (let i = 0; i < value.length; i += 1) {
    const c = value[i];
    if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === '#' && (i === 0 || /\s/.test(value[i - 1]))) {
      return value.slice(0, i).trim();
    }
  }
  return value.trim();
}

function unquote(value) {
  const v = value.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1);
  }
  return v;
}

function parseValue(raw) {
  const value = stripComment(raw);
  if (value.startsWith('[')) {
    if (!value.endsWith(']')) throw new Error(`unclosed list: ${value}`);
    const inner = value.slice(1, -1).trim();
    if (inner === '') return [];
    return inner.split(',').map((item) => unquote(item)).filter((item) => item !== '');
  }
  return unquote(value);
}

/** Parses the simple YAML front matter used by task files. */
export function parseFrontMatter(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  if (lines[0] !== '---') throw new Error('missing front matter');
  const end = lines.indexOf('---', 1);
  if (end < 0) throw new Error('unclosed front matter');
  const data = {};
  for (const line of lines.slice(1, end)) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    const match = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!match) throw new Error(`unreadable front matter line: ${line}`);
    data[match[1]] = parseValue(match[2]);
  }
  return { data, body: lines.slice(end + 1).join('\n') };
}

/**
 * Turns one task file into task facts. A file that cannot be read becomes a
 * task with `valid: false`, which derives to Unknown.
 */
export function parseTaskFile(fileName, text) {
  const fileMatch = TASK_FILE.exec(fileName);
  const fileId = fileMatch ? fileMatch[1] : null;
  try {
    const { data, body } = parseFrontMatter(text);
    const heading = /^#\s+(.+)$/m.exec(body);
    let title = heading ? heading[1].trim() : '';
    title = title.replace(new RegExp(`^${data.id ?? fileId}\\s*[·:\\-–]\\s*`), '');
    const problems = [];
    if (!data.id || !TASK_ID.test(data.id)) problems.push('missing or invalid id');
    if (fileId && data.id && data.id !== fileId) problems.push(`id ${data.id} does not match file name`);
    if (!Array.isArray(data.depends_on)) problems.push('depends_on is not a list');
    if (data.touches !== undefined && !Array.isArray(data.touches)) problems.push('touches is not a list');
    return {
      id: data.id ?? fileId,
      title,
      file: fileName,
      risk: data.risk ?? null,
      dependsOn: Array.isArray(data.depends_on) ? data.depends_on : [],
      touches: Array.isArray(data.touches) && data.touches.length > 0 ? data.touches : null,
      valid: problems.length === 0,
      error: problems.length ? problems.join('; ') : null,
    };
  } catch (error) {
    return { id: fileId, title: '', file: fileName, risk: null, dependsOn: [], touches: null, valid: false, error: error.message };
  }
}

// ---------------------------------------------------------------------------
// Normalising source records
// ---------------------------------------------------------------------------

/** Accepts Linear connector issues or GraphQL nodes and returns one shape. */
export function normalizeLinearIssues(input) {
  const list = Array.isArray(input) ? input : Array.isArray(input?.issues) ? input.issues : null;
  if (!list) throw new Error('Linear data must be an array of issues or { issues: [...] }');
  return list.map((issue) => {
    const priority = typeof issue.priority === 'object' && issue.priority !== null ? issue.priority.value : issue.priority;
    const labels = Array.isArray(issue.labels)
      ? issue.labels
      : Array.isArray(issue.labels?.nodes)
        ? issue.labels.nodes
        : [];
    return {
      identifier: issue.identifier ?? issue.id ?? null,
      title: issue.title ?? '',
      url: issue.url ?? null,
      priority: Number.isInteger(priority) ? priority : null,
      statusName: issue.status ?? issue.state?.name ?? null,
      statusType: issue.statusType ?? issue.state?.type ?? null,
      labels: labels.map((label) => (typeof label === 'string' ? label : label?.name)).filter(Boolean),
    };
  });
}

/** Normalises a GitHub status check rollup to { name, state }. */
export function normalizeChecks(rollup) {
  return (rollup ?? []).map((check) => {
    if (check.__typename === 'StatusContext' || check.context !== undefined) {
      const s = String(check.state ?? '').toUpperCase();
      const state = s === 'SUCCESS' ? 'pass' : s === 'FAILURE' || s === 'ERROR' ? 'fail' : 'pending';
      return { name: check.context, state };
    }
    const status = String(check.status ?? '').toUpperCase();
    const conclusion = String(check.conclusion ?? '').toUpperCase();
    let state = 'pending';
    if (status === 'COMPLETED') {
      if (conclusion === 'SUCCESS') state = 'pass';
      else if (conclusion === 'SKIPPED' || conclusion === 'NEUTRAL') state = 'skipped';
      else state = 'fail';
    }
    return { name: check.name, state };
  });
}

/**
 * GitHub's check-runs list holds every run on a commit, including runs that a
 * rerun superseded. Keep only the latest run (highest id) for each name.
 */
export function latestCheckRuns(runs) {
  const byName = new Map();
  for (const r of runs ?? []) {
    const seen = byName.get(r.name);
    if (!seen || Number(r.id) > Number(seen.id)) byName.set(r.name, r);
  }
  return [...byName.values()];
}

// ---------------------------------------------------------------------------
// Pure step rules
// ---------------------------------------------------------------------------

function taskTag(id) {
  return `[${id}]`;
}

function prBelongsTo(pr, id) {
  return pr.title.startsWith(taskTag(id)) || pr.headRefName === `factory/${id}` || pr.headRefName.startsWith(`factory/${id}-`);
}

function result(step, reason, extra = {}) {
  return { step, reason, needsOwner: null, ...extra };
}

/**
 * Derives one task's base step from its facts. `Ready` is decided later by
 * `deriveState`, because it depends on the dependencies' steps; a task that
 * could be ready is returned as `{ step: 'Ready?' }` internally.
 */
/**
 * The check names that must pass on main for a merged task. `requirement` is
 * `facts.mainRequirements[mergeSha]`: `afterGate: false` with the names read
 * from the workflow at that merge revision for a historical merge, or
 * `afterGate: true` for every merge at or after the current gate. A merge
 * with no recorded requirement gets the current gate. Returns null when a
 * historical revision's check names could not be read, so the caller can
 * fail closed.
 */
export function requiredMainChecks(requirement) {
  if (requirement === undefined || requirement.afterGate) return MAIN_REQUIRED_CHECKS;
  return requirement.names;
}

/**
 * Check-run names a workflow file produces: a job's `name:` if it sets one,
 * otherwise its job key (GitHub reports the job key as the check name). Pure
 * and line-based, because the reader has no YAML dependency. Returns [] when
 * the text has no `jobs:` block.
 */
export function parseWorkflowCheckNames(text) {
  const lines = String(text).split('\n');
  const start = lines.findIndex((line) => /^jobs:\s*(#.*)?$/.test(line));
  if (start < 0) return [];
  const jobs = [];
  let current = null;
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^\S/.test(line) && !line.startsWith('#')) break; // next top-level key
    const job = /^ {2}([A-Za-z0-9_][A-Za-z0-9_-]*):\s*$/.exec(line);
    if (job) {
      current = { key: job[1], name: null };
      jobs.push(current);
      continue;
    }
    const name = /^ {4}name:\s*(.+?)\s*$/.exec(line);
    if (name && current && current.name === null) current.name = name[1].replace(/^(['"])(.*)\1$/, '$2');
  }
  return jobs.map((job) => job.name ?? job.key);
}

export function deriveTaskStep(task, facts) {
  const { sources } = facts;
  const id = task.id;

  // Open PRs are computed before any early return so that a task whose
  // Linear item is missing, duplicated, or unreadable still reports its open
  // PR. Otherwise `selectNext` cannot see that the task is active and may
  // start another task that touches the same files (see the regression test
  // "Missing Linear item does not hide an open PR from next selection").
  const githubOk = Boolean(sources?.github?.ok);
  const prs = githubOk ? (facts.pullRequests ?? []).filter((pr) => prBelongsTo(pr, id)) : [];
  const open = prs.filter((pr) => pr.state === 'OPEN');
  const merged = prs
    .filter((pr) => pr.state === 'MERGED')
    .sort((a, b) => String(b.mergedAt).localeCompare(String(a.mergedAt)));
  const branches = githubOk ? (facts.branches ?? []).filter((b) => b === `factory/${id}` || b.startsWith(`factory/${id}-`)) : [];
  // Any open PR — even a second, conflicting one — means the task's files
  // are in flight. Reserve them regardless of count, so `selectNext` never
  // starts another task over the same paths while this is unresolved.
  const openPr = open[0] ?? null;

  if (!task.valid) return result('Unknown', `Task file unreadable: ${task.error}`, { pr: openPr });
  if (!sources?.git?.ok) return result('Unknown', 'Task files on main could not be read', { pr: openPr });
  if (!githubOk) return result('Unknown', 'GitHub unavailable');
  if (!sources?.linear?.ok) return result('Unknown', 'Linear unavailable', { pr: openPr });

  const linearItems = (facts.linearIssues ?? []).filter((issue) => issue.title.startsWith(taskTag(id)));
  if (linearItems.length === 0) return result('Unknown', `No Linear item titled ${taskTag(id)}`, { pr: openPr });
  if (linearItems.length > 1) {
    return result('Unknown', `${linearItems.length} Linear items titled ${taskTag(id)}: ${linearItems.map((i) => i.identifier).join(', ')}`, {
      linear: linearItems,
      pr: openPr,
    });
  }
  const linear = linearItems[0];
  const linearState = `${linear.statusName ?? '?'} (${linear.statusType ?? '?'})`;
  if (!linear.statusType) return result('Unknown', 'Linear item has no status type', { linear, pr: openPr });

  const base = { linear };

  if (linear.labels.includes(NEEDS_OWNER_LABEL)) {
    return result('Needs you', `Linear item is labelled ${NEEDS_OWNER_LABEL}`, {
      ...base,
      pr: open[0] ?? null,
      needsOwner: { reason: `Linear item is labelled ${NEEDS_OWNER_LABEL}`, action: 'Read the Linear item and answer its question', link: linear.url },
    });
  }

  if (open.length > 1) {
    return result('Unknown', `${open.length} open PRs for ${id}: ${open.map((p) => `#${p.number}`).join(', ')}`, { ...base, pr: openPr });
  }

  if (open.length === 1) {
    const pr = open[0];
    const withPr = { ...base, pr };
    if (merged.length > 0) {
      return result('Unknown', `Open PR #${pr.number} and merged PR #${merged[0].number} both exist`, withPr);
    }
    if (linear.statusType === 'completed' || linear.statusType === 'canceled') {
      return result('Unknown', `PR #${pr.number} is open but Linear says ${linearState}`, withPr);
    }
    if (pr.labels.includes(NEEDS_OWNER_LABEL)) {
      return result('Needs you', `PR #${pr.number} is labelled ${NEEDS_OWNER_LABEL}`, {
        ...withPr,
        needsOwner: { reason: `PR #${pr.number} is parked for the owner`, action: 'Open the PR and follow the checkup it asks for', link: pr.url },
      });
    }
    if (pr.isDraft) return result('Build', `Draft PR #${pr.number}`, withPr);
    if (!Array.isArray(pr.checks)) return result('Unknown', `Checks for PR #${pr.number} unavailable`, withPr);
    if (pr.unresolvedThreads === null || pr.unresolvedThreads === undefined) {
      return result('Unknown', `Review threads for PR #${pr.number} unavailable`, withPr);
    }
    const failed = pr.checks.filter((c) => c.state === 'fail');
    if (failed.length > 0) return result('Fix', `Failed checks: ${failed.map((c) => c.name).join(', ')}`, withPr);
    if (pr.unresolvedThreads > 0) return result('Fix', `${pr.unresolvedThreads} unresolved review thread(s)`, withPr);
    if (pr.reviewDecision === 'CHANGES_REQUESTED') return result('Fix', 'Review requested changes', withPr);
    if (pr.checks.length === 0) return result('CI', 'No checks reported yet', withPr);
    const pending = pr.checks.filter((c) => c.state === 'pending');
    if (pending.length > 0) return result('CI', `Running: ${pending.map((c) => c.name).join(', ')}`, withPr);
    const decision = pr.checks.find((c) => c.name === DECISION_CHECK);
    if (!decision || decision.state !== 'pass') {
      return result('Review', `Checks green; ${DECISION_CHECK} is ${decision ? decision.state : 'missing'}`, withPr);
    }
    return result('Merge', 'Checks green and decision passed; waiting for GitHub to merge', withPr);
  }

  if (merged.length > 0) {
    const pr = merged[0];
    const withPr = { ...base, pr };
    // Done means merged into main. A merge into any other branch, or one whose
    // destination is unknown, never completes the task, whatever main reports.
    if (pr.baseRefName !== MAIN_BRANCH) {
      return result('Unknown', `PR #${pr.number} merged into ${pr.baseRefName ?? 'an unknown branch'}, not ${MAIN_BRANCH}`, withPr);
    }
    const mainChecks = pr.mergeSha ? facts.mainChecks?.[pr.mergeSha] : undefined;
    if (!pr.mergeSha || !Array.isArray(mainChecks)) {
      return result('Unknown', `Checks on main for merged PR #${pr.number} unavailable`, withPr);
    }
    const failed = mainChecks.filter((c) => c.state === 'fail');
    if (failed.length > 0) {
      return result('Needs you', `main is red after PR #${pr.number}: ${failed.map((c) => c.name).join(', ')}`, {
        ...withPr,
        needsOwner: { reason: `Checks on main failed after merging PR #${pr.number}`, action: 'Open the failed run on main and decide on a fix or revert', link: pr.url },
      });
    }
    if (mainChecks.length === 0) return result('Unknown', `No checks on main for PR #${pr.number}`, withPr);
    if (mainChecks.some((c) => c.state === 'pending')) {
      return result('Merge', `PR #${pr.number} merged; checks on main still running`, withPr);
    }
    // Unrelated checks (for example a skipped factory-decision job on the
    // merge commit) do not decide this. Only the required checks below must
    // pass, and a skipped required check is not a pass, so it still blocks.
    // "No failures" is not the same as "actually verified": main must report
    // every check required at this merge by name and have each one pass, not
    // merely some unrelated check that happens to be green. Required checks
    // come from the workflow at the merge revision for historical merges, and
    // from the current gate for everything at or after it.
    const required = requiredMainChecks(facts.mainRequirements?.[pr.mergeSha]);
    if (required === null) {
      return result('Unknown', `Could not read the checks required at the merge of PR #${pr.number}`, withPr);
    }
    const missingOrFailing = required.filter((name) => {
      const check = mainChecks.find((c) => c.name === name);
      return !check || check.state !== 'pass';
    });
    if (missingOrFailing.length > 0) {
      const skippedRequired = missingOrFailing.filter((name) => mainChecks.find((c) => c.name === name)?.state === 'skipped');
      const skippedNote = skippedRequired.length > 0 ? ` (skipped: ${skippedRequired.map((n) => `"${n}"`).join(', ')})` : '';
      return result('Unknown', `Checks on main do not include a passing ${missingOrFailing.map((n) => `"${n}"`).join(' and ')}${skippedNote}`, withPr);
    }
    if (linear.statusType !== 'completed') {
      return result('Unknown', `PR #${pr.number} merged and main is green, but Linear says ${linearState}`, withPr);
    }
    return result('Done', `PR #${pr.number} merged and checks on main passed`, withPr);
  }

  if (branches.length > 1) return result('Unknown', `${branches.length} branches for ${id}: ${branches.join(', ')}`, base);
  if (linear.statusType === 'completed') return result('Unknown', `Linear says ${linearState} but no merged PR was found`, base);
  if (linear.statusType === 'canceled') return result('Unknown', `Linear says ${linearState}`, base);
  if (branches.length === 1) return result('PR', `Branch ${branches[0]} has no PR yet`, base);
  if (linear.statusType === 'started') return result('Build', `Linear says ${linearState}; no PR yet`, base);
  if (linear.statusType === 'unstarted') return result('Ready?', `Linear says ${linearState}`, base);
  return result('Unknown', `Not ready in Linear: ${linearState}`, base);
}

function literalPrefix(pattern) {
  const index = pattern.search(/[*?[{]/);
  return index < 0 ? pattern : pattern.slice(0, index);
}

/** True when two `touches` patterns could match a common path (conservative). */
export function pathsOverlap(a, b) {
  const aWild = /[*?[{]/.test(a);
  const bWild = /[*?[{]/.test(b);
  if (!aWild && !bWild) return a === b;
  const pa = literalPrefix(a);
  const pb = literalPrefix(b);
  if (!aWild) return a.startsWith(pb);
  if (!bWild) return b.startsWith(pa);
  return pa.startsWith(pb) || pb.startsWith(pa);
}

export function touchesOverlap(a, b) {
  if (!a || !b) return true; // a task without touches runs only on its own
  return a.some((x) => b.some((y) => pathsOverlap(x, y)));
}

/**
 * Picks the tasks that can start now: at most MAX_RUNNING minus the running
 * tasks, never overlapping any running/parked task or another pick, and a task
 * without `touches` only when nothing else runs or is picked.
 */
export function selectNext(tasks, { maxRunning = MAX_RUNNING } = {}) {
  const running = tasks.filter((t) => ACTIVE_STEPS.has(t.step) || (t.step === 'Unknown' && t.pr && t.pr.state === 'OPEN'));
  const occupying = [...running, ...tasks.filter((t) => t.step === 'Needs you' && t.pr && t.pr.state === 'OPEN')];
  const slots = Math.max(0, maxRunning - running.length);
  const candidates = tasks
    .filter((t) => t.step === 'Ready')
    .sort((a, b) => {
      const pa = a.priority >= 1 && a.priority <= 4 ? a.priority : 5;
      const pb = b.priority >= 1 && b.priority <= 4 ? b.priority : 5;
      return pa - pb || a.id.localeCompare(b.id);
    });
  const picked = [];
  for (const candidate of candidates) {
    if (picked.length >= slots) break;
    const others = [...occupying, ...picked];
    if (!candidate.touches && others.length > 0) continue;
    if (others.some((o) => !o.touches)) break; // an exclusive task is running or picked
    if (others.some((o) => touchesOverlap(candidate.touches, o.touches))) continue;
    picked.push(candidate);
  }
  return picked.map((t) => t.id);
}

function linksFor(task, derived, repoUrl, ref) {
  const links = [];
  if (repoUrl && task.file) links.push({ label: 'Task file', url: `${repoUrl}/blob/${ref}/${task.filePath ?? task.file}` });
  if (derived.linear?.url) links.push({ label: `Linear ${derived.linear.identifier}`, url: derived.linear.url });
  if (derived.pr?.url) links.push({ label: `PR #${derived.pr.number}`, url: derived.pr.url });
  return links;
}

/** Builds the whole snapshot from facts. Pure: no I/O, no clock unless given. */
export function deriveState(facts, { now = facts.generatedAt } = {}) {
  const tasks = facts.tasks ?? [];
  const derived = new Map(tasks.map((t) => [t.id, deriveTaskStep(t, facts)]));
  const ids = new Set(tasks.map((t) => t.id));

  for (const task of tasks) {
    const d = derived.get(task.id);
    if (d.step !== 'Ready?') continue;
    const missing = task.dependsOn.filter((dep) => !ids.has(dep));
    const notDone = task.dependsOn.filter((dep) => ids.has(dep) && derived.get(dep).step !== 'Done');
    if (missing.length > 0) {
      derived.set(task.id, { ...d, step: 'Unknown', reason: `Unknown dependency: ${missing.join(', ')}` });
    } else if (notDone.length > 0) {
      derived.set(task.id, { ...d, step: 'Unknown', reason: `Not ready: waiting on ${notDone.join(', ')}` });
    } else {
      derived.set(task.id, { ...d, step: 'Ready', reason: `${d.reason}; dependencies done` });
    }
  }

  const ref = facts.sources?.git?.sha ?? 'main';
  const out = tasks.map((task) => {
    const d = derived.get(task.id);
    return {
      id: task.id,
      title: task.title,
      step: d.step,
      reason: d.reason,
      needsOwner: d.needsOwner ?? null,
      pr: d.pr ? { number: d.pr.number, url: d.pr.url, state: d.pr.state, headSha: d.pr.headSha ?? null } : null,
      links: linksFor(task, d, facts.repoUrl, ref),
      lastReport: null,
      dependsOn: task.dependsOn,
      touches: task.touches,
      priority: d.linear?.priority ?? null,
      linear: d.linear && !Array.isArray(d.linear)
        ? { identifier: d.linear.identifier, status: d.linear.statusName, statusType: d.linear.statusType }
        : null,
    };
  });

  const allSourcesOk = ['git', 'github', 'linear'].every((s) => facts.sources?.[s]?.ok);
  return {
    schema: SCHEMA,
    generatedAt: now,
    sources: facts.sources,
    next: allSourcesOk ? selectNext(out) : [],
    tasks: out,
    progress: { done: out.filter((t) => t.step === 'Done').length, total: out.length },
  };
}

/** A short table for people. */
export function renderText(state) {
  const rows = state.tasks.map((t) => [t.id, t.step, t.pr ? `#${t.pr.number}` : '-', t.linear ? t.linear.status ?? '-' : '-', t.reason]);
  const head = ['Task', 'Step', 'PR', 'Linear', 'Reason'];
  const widths = head.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i]).length)));
  widths[4] = Math.min(widths[4], 90);
  const fmt = (r) => r.map((c, i) => String(c).slice(0, widths[i]).padEnd(widths[i])).join('  ').trimEnd();
  const lines = [fmt(head), fmt(widths.map((w) => '-'.repeat(w))), ...rows.map(fmt)];
  const src = Object.entries(state.sources ?? {})
    .map(([name, s]) => `${name} ${s.ok ? 'ok' : `unavailable${s.error ? ` (${s.error})` : ''}`}`)
    .join(', ');
  lines.push('', `Sources: ${src}`);
  lines.push(`Next: ${state.next.length ? state.next.join(', ') : 'none'}`);
  const needs = state.tasks.filter((t) => t.needsOwner);
  lines.push(`Needs you: ${needs.length ? needs.map((t) => `${t.id} — ${t.needsOwner.action} (${t.needsOwner.link})`).join('; ') : 'none'}`);
  lines.push(`Progress: ${state.progress.done}/${state.progress.total} done`);
  return lines.join('\n');
}

/** Writes the snapshot atomically: a temporary file, then rename. */
export function writeSnapshot(state, file) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(state, null, 2)}\n`);
  renameSync(tmp, file);
  return file;
}

// ---------------------------------------------------------------------------
// Reading the sources (I/O)
// ---------------------------------------------------------------------------

function run(cmd, args, cwd) {
  return execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
}

function shortError(error) {
  const text = String(error?.stderr || error?.message || error).split('\n').find((l) => l.trim()) ?? 'error';
  return text.replace(/(gh[opsu]_|lin_api_)[A-Za-z0-9_]+/g, '[redacted]').slice(0, 200);
}

function readTasks(root, ref, tasksDir) {
  const sha = run('git', ['rev-parse', '--verify', `${ref}^{commit}`], root).trim();
  const names = run('git', ['ls-tree', '--name-only', `${sha}`, `${tasksDir}/`], root)
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean);
  const tasks = [];
  for (const path of names) {
    const fileName = path.split('/').pop();
    if (!TASK_FILE.test(fileName)) continue;
    const text = run('git', ['show', `${sha}:${path}`], root);
    tasks.push({ ...parseTaskFile(fileName, text), filePath: path });
  }
  return { sha, tasks };
}

const PR_FIELDS = 'number,title,url,state,isDraft,headRefName,baseRefName,headRefOid,labels,mergedAt,mergeCommit,statusCheckRollup,reviewDecision';
const THREADS_QUERY = `query($owner:String!,$name:String!,$number:Int!){repository(owner:$owner,name:$name){pullRequest(number:$number){reviewThreads(first:100){totalCount nodes{isResolved isOutdated}}}}}`;

function readGitHub(root) {
  const repo = JSON.parse(run('gh', ['repo', 'view', '--json', 'owner,name,url'], root));
  const raw = JSON.parse(run('gh', ['pr', 'list', '--state', 'all', '--limit', '300', '--json', PR_FIELDS], root));
  const pullRequests = raw.map((pr) => ({
    number: pr.number,
    title: pr.title,
    url: pr.url,
    state: pr.state,
    isDraft: pr.isDraft,
    headRefName: pr.headRefName,
    baseRefName: pr.baseRefName ?? null,
    headSha: pr.headRefOid,
    labels: (pr.labels ?? []).map((l) => l.name),
    mergedAt: pr.mergedAt,
    mergeSha: pr.mergeCommit?.oid ?? null,
    checks: normalizeChecks(pr.statusCheckRollup),
    reviewDecision: pr.reviewDecision || null,
    unresolvedThreads: null,
  }));
  const tagged = pullRequests.filter((pr) => /^\[[A-Z][A-Z0-9]*-\d{3}\]/.test(pr.title) || pr.headRefName.startsWith('factory/'));
  for (const pr of tagged.filter((p) => p.state === 'OPEN')) {
    try {
      const data = JSON.parse(run('gh', ['api', 'graphql', '-f', `query=${THREADS_QUERY}`, '-F', `owner=${repo.owner.login}`, '-F', `name=${repo.name}`, '-F', `number=${pr.number}`], root));
      const threads = data.data.repository.pullRequest.reviewThreads;
      if (threads.totalCount > threads.nodes.length) continue; // incomplete: stays null, so Unknown
      pr.unresolvedThreads = threads.nodes.filter((t) => !t.isResolved && !t.isOutdated).length;
    } catch {
      // stays null: the task derives to Unknown
    }
  }
  const mainChecks = {};
  for (const pr of tagged.filter((p) => p.state === 'MERGED' && p.mergeSha)) {
    try {
      const data = JSON.parse(run('gh', ['api', `repos/${repo.owner.login}/${repo.name}/commits/${pr.mergeSha}/check-runs?per_page=100`], root));
      if ((data.total_count ?? 0) > (data.check_runs ?? []).length) continue; // incomplete: stays missing
      mainChecks[pr.mergeSha] = normalizeChecks(
        latestCheckRuns(data.check_runs).map((c) => ({ __typename: 'CheckRun', name: c.name, status: c.status, conclusion: c.conclusion })),
      );
    } catch {
      // missing: the task derives to Unknown
    }
  }
  const branches = run('git', ['ls-remote', '--heads', 'origin', 'factory/*'], root)
    .split('\n')
    .map((l) => l.split('\t')[1])
    .filter(Boolean)
    .map((r) => r.replace('refs/heads/', ''));
  return { repoUrl: repo.url, pullRequests, mainChecks, branches };
}

function readWorkflowCheckNames(root, sha) {
  try {
    const names = parseWorkflowCheckNames(run('git', ['show', `${sha}:${KIT_CHECK_WORKFLOW}`], root));
    return names.length > 0 ? names : null;
  } catch {
    return null;
  }
}

/**
 * Places each merged PR's merge commit before or after the current gate. A
 * commit strictly before the gate gets the check names its own revision's
 * workflow defines (null if that file cannot be read, so the task fails
 * closed). Everything else, including every commit when the gate itself
 * cannot be resolved, keeps the current requirement.
 */
export function readMainRequirements(root, pullRequests, gateRef = CURRENT_CHECKS_SINCE) {
  let historical = null;
  try {
    const gate = run('git', ['rev-parse', '--verify', `${gateRef}^{commit}`], root).trim();
    historical = new Set(
      run('git', ['rev-list', gate], root)
        .split('\n')
        .map((line) => line.trim())
        .filter((sha) => sha && sha !== gate),
    );
  } catch {
    historical = null;
  }
  const requirements = {};
  for (const pr of pullRequests) {
    if (pr.state !== 'MERGED' || !pr.mergeSha) continue;
    requirements[pr.mergeSha] = historical?.has(pr.mergeSha)
      ? { afterGate: false, names: readWorkflowCheckNames(root, pr.mergeSha) }
      : { afterGate: true, names: null };
  }
  return requirements;
}

const LINEAR_QUERY =`query($after:String){issues(first:100,after:$after,includeArchived:true,filter:{title:{startsWith:"["}}){pageInfo{hasNextPage endCursor} nodes{identifier title url priority state{name type} labels{nodes{name}}}}}`;

async function readLinear(options) {
  if (options.linearFile) {
    return { via: `file:${options.linearFile}`, issues: normalizeLinearIssues(JSON.parse(readFileSync(options.linearFile, 'utf8'))) };
  }
  const key = process.env.LINEAR_API_KEY;
  if (!key) throw new Error('no --linear-file and no LINEAR_API_KEY');
  const nodes = [];
  let after = null;
  for (let page = 0; page < 20; page += 1) {
    const response = await fetch('https://api.linear.app/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: key },
      body: JSON.stringify({ query: LINEAR_QUERY, variables: { after } }),
    });
    if (!response.ok) throw new Error(`Linear API returned ${response.status}`);
    const body = await response.json();
    if (body.errors?.length) throw new Error(`Linear API error: ${body.errors[0].message}`);
    nodes.push(...body.data.issues.nodes);
    if (!body.data.issues.pageInfo.hasNextPage) return { via: 'api', issues: normalizeLinearIssues(nodes) };
    after = body.data.issues.pageInfo.endCursor;
  }
  throw new Error('Linear API returned too many pages');
}

/**
 * Decides the `git` source outcome from the ref-refresh attempt and the task
 * read. Pure, so the "a failed refresh of `origin/main` must not be read as
 * available" rule is testable without a git repo: a caller that could not
 * refresh its auto-detected ref (`refreshError` set) gets an unavailable
 * source even when the stale, cached ref still reads fine — a stale ref can
 * silently hide a merged task or a changed dependency. `refreshError` only
 * applies when the caller asked for a specific `--ref`: that ref is used
 * exactly as given, refreshed or not.
 */
export function gitSourceFacts({ ref, refreshError, readResult }) {
  if (refreshError) {
    return { ok: false, ref, sha: null, error: `could not refresh ${ref} from origin: ${refreshError}` };
  }
  if (readResult.ok) return { ok: true, ref, sha: readResult.sha };
  return { ok: false, ref, sha: null, error: readResult.error };
}

export async function collectFacts(options) {
  const root = options.root;
  const now = new Date().toISOString();
  const facts = { generatedAt: now, sources: {}, tasks: [], linearIssues: [], pullRequests: [], branches: [], mainChecks: {}, mainRequirements: {}, repoUrl: null };
  const refreshError = options.refreshError ?? null;
  let readResult = { ok: false, error: 'skipped: refresh failed' };
  if (!refreshError) {
    try {
      const { sha, tasks } = readTasks(root, options.ref, options.tasksDir);
      facts.tasks = tasks;
      readResult = { ok: true, sha };
    } catch (error) {
      readResult = { ok: false, error: shortError(error) };
    }
  }
  facts.sources.git = gitSourceFacts({ ref: options.ref, refreshError, readResult });
  if (!facts.sources.git.ok) facts.tasks = [];
  try {
    Object.assign(facts, readGitHub(root));
    facts.mainRequirements = readMainRequirements(root, facts.pullRequests);
    facts.sources.github = { ok: true, fetchedAt: new Date().toISOString() };
  } catch (error) {
    facts.sources.github = { ok: false, fetchedAt: null, error: shortError(error) };
  }
  try {
    const { via, issues } = await readLinear(options);
    facts.linearIssues = issues;
    facts.sources.linear = { ok: true, fetchedAt: new Date().toISOString(), via };
  } catch (error) {
    facts.sources.linear = { ok: false, fetchedAt: null, error: shortError(error) };
  }
  return facts;
}

function parseArgs(argv) {
  const options = { text: false, linearFile: null, ref: null, tasksDir: 'docs/pilot/tasks', out: null };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`${arg} needs a value`);
      i += 1;
      return argv[i];
    };
    if (arg === '--text') options.text = true;
    else if (arg === '--linear-file') options.linearFile = next();
    else if (arg === '--ref') options.ref = next();
    else if (arg === '--tasks-dir') options.tasksDir = next();
    else if (arg === '--out') options.out = next();
    else if (arg === '--help' || arg === '-h') options.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return options;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log('Usage: node scripts/factory-state.mjs [--text] [--linear-file <path>] [--ref <ref>] [--tasks-dir <dir>] [--out <path>]');
    return;
  }
  options.root = run('git', ['rev-parse', '--show-toplevel'], process.cwd()).trim();
  if (!options.ref) {
    // The local `origin/main` ref is only as fresh as the last fetch, which
    // can predate a task's own merge or a newly added task file. Refresh it
    // before reading from it. If the fetch fails (offline, no network, no
    // 'origin' remote), the cached ref could be stale enough to hide a
    // merged task or a changed dependency, so record the failure and let
    // `collectFacts` report the git source unavailable rather than silently
    // scheduling against data that might be out of date.
    try {
      run('git', ['fetch', '--quiet', 'origin', 'main'], options.root);
    } catch (error) {
      options.refreshError = shortError(error);
    }
    try {
      run('git', ['rev-parse', '--verify', 'origin/main'], options.root);
      options.ref = 'origin/main';
    } catch {
      options.ref = 'main';
    }
  }
  if (options.linearFile) options.linearFile = resolve(options.linearFile);
  const facts = await collectFacts(options);
  const state = deriveState(facts);
  const out = options.out ? resolve(options.out) : join(options.root, '.factory', 'runtime', 'state.json');
  writeSnapshot(state, out);
  process.stdout.write(options.text ? `${renderText(state)}\nSnapshot: ${out}\n` : `${JSON.stringify(state, null, 2)}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(`factory-state: ${shortError(error)}`);
    process.exitCode = 1;
  });
}
