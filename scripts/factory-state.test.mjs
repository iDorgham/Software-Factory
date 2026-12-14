import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import {
  deriveState,
  gitSourceFacts,
  latestCheckRuns,
  MAIN_REQUIRED_CHECKS,
  normalizeChecks,
  normalizeLinearIssues,
  parseTaskFile,
  parseWorkflowCheckNames,
  pathsOverlap,
  readMainRequirements,
  renderText,
  requiredMainChecks,
  selectNext,
  writeSnapshot,
} from './factory-state.mjs';

const OK = {
  git: { ok: true, ref: 'origin/main', sha: 'abc123' },
  github: { ok: true, fetchedAt: '2026-12-14T00:00:00Z' },
  linear: { ok: true, fetchedAt: '2026-12-14T00:00:00Z', via: 'test' },
};

function task(id, extra = {}) {
  return { id, title: `Task ${id}`, file: `${id}-x.md`, dependsOn: [], touches: [`src/${id}/**`], valid: true, error: null, ...extra };
}

function linear(id, statusType, extra = {}) {
  const names = { backlog: 'Backlog', unstarted: 'Todo', started: 'In Progress', completed: 'Done', canceled: 'Canceled' };
  return { identifier: `DEV-${id.slice(-3)}`, title: `[${id}] Task`, url: `https://linear.app/x/${id}`, priority: 0, statusName: names[statusType], statusType, labels: [], ...extra };
}

const green = (names = ['Kit check']) => names.map((name) => ({ name, state: 'pass' }));

function pr(id, number, extra = {}) {
  return {
    number,
    title: `[${id}] Work`,
    url: `https://github.com/o/r/pull/${number}`,
    state: 'OPEN',
    isDraft: false,
    headRefName: `factory/${id}-work`,
    headSha: `head${number}`,
    labels: [],
    mergedAt: null,
    mergeSha: null,
    baseRefName: 'main',
    checks: [...green(), { name: 'factory/decision', state: 'pass' }],
    reviewDecision: null,
    unresolvedThreads: 0,
    ...extra,
  };
}

function merged(id, number, extra = {}) {
  return pr(id, number, { state: 'MERGED', mergedAt: '2026-12-10T00:00:00Z', mergeSha: `merge${number}`, ...extra });
}

function facts({ tasks, linearIssues = [], pullRequests = [], branches = [], mainChecks = {}, mainRequirements = {}, sources = OK }) {
  return { generatedAt: '2026-12-14T00:00:00Z', repoUrl: 'https://github.com/o/r', sources, tasks, linearIssues, pullRequests, branches, mainChecks, mainRequirements };
}

function stepOf(f, id) {
  const state = deriveState(f);
  return state.tasks.find((t) => t.id === id);
}

// AC-01: one test per step with sample facts.

test('Ready: Linear Todo, dependencies Done, no PR', () => {
  const f = facts({
    tasks: [task('SF-001'), task('SF-002', { dependsOn: ['SF-001'] })],
    linearIssues: [linear('SF-001', 'completed'), linear('SF-002', 'unstarted')],
    pullRequests: [merged('SF-001', 10)],
    mainChecks: { merge10: green(['Kit check', 'Dashboard build']) },
  });
  const t = stepOf(f, 'SF-002');
  assert.equal(t.step, 'Ready');
  assert.equal(stepOf(f, 'SF-001').step, 'Done');
});

test('Build: Linear started and no PR, or a draft PR', () => {
  const f = facts({
    tasks: [task('SF-001'), task('SF-002')],
    linearIssues: [linear('SF-001', 'started'), linear('SF-002', 'started')],
    pullRequests: [pr('SF-002', 5, { isDraft: true })],
  });
  assert.equal(stepOf(f, 'SF-001').step, 'Build');
  const t = stepOf(f, 'SF-002');
  assert.equal(t.step, 'Build');
  assert.equal(t.pr.number, 5);
});

test('PR: branch pushed without a PR', () => {
  const f = facts({ tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'started')], branches: ['factory/SF-001-work'] });
  assert.equal(stepOf(f, 'SF-001').step, 'PR');
});

test('CI: checks still running or none reported', () => {
  const running = facts({ tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'started')], pullRequests: [pr('SF-001', 3, { checks: [{ name: 'Kit check', state: 'pending' }] })] });
  assert.equal(stepOf(running, 'SF-001').step, 'CI');
  const none = facts({ tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'started')], pullRequests: [pr('SF-001', 3, { checks: [] })] });
  assert.equal(stepOf(none, 'SF-001').step, 'CI');
});

test('Fix: failed check, unresolved thread, or changes requested', () => {
  const base = { tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'started')] };
  const failed = stepOf(facts({ ...base, pullRequests: [pr('SF-001', 3, { checks: [{ name: 'Kit check', state: 'fail' }] })] }), 'SF-001');
  assert.equal(failed.step, 'Fix');
  assert.match(failed.reason, /Kit check/);
  assert.equal(stepOf(facts({ ...base, pullRequests: [pr('SF-001', 3, { unresolvedThreads: 2 })] }), 'SF-001').step, 'Fix');
  assert.equal(stepOf(facts({ ...base, pullRequests: [pr('SF-001', 3, { reviewDecision: 'CHANGES_REQUESTED' })] }), 'SF-001').step, 'Fix');
});

test('Review: checks green but decision check not passed', () => {
  const base = { tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'started')] };
  assert.equal(stepOf(facts({ ...base, pullRequests: [pr('SF-001', 3, { checks: green() })] }), 'SF-001').step, 'Review');
  const skipped = pr('SF-001', 3, { checks: [...green(), { name: 'factory/decision', state: 'skipped' }] });
  assert.equal(stepOf(facts({ ...base, pullRequests: [skipped] }), 'SF-001').step, 'Review');
});

test('Merge: green with decision passed, or merged with main checks running', () => {
  const base = { tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'started')] };
  assert.equal(stepOf(facts({ ...base, pullRequests: [pr('SF-001', 3)] }), 'SF-001').step, 'Merge');
  const running = facts({ ...base, pullRequests: [merged('SF-001', 3)], mainChecks: { merge3: [{ name: 'Kit check', state: 'pending' }] } });
  assert.equal(stepOf(running, 'SF-001').step, 'Merge');
});

test('Done: merged, main checks passed, Linear completed', () => {
  const f = facts({ tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'completed')], pullRequests: [merged('SF-001', 3)], mainChecks: { merge3: green(['Kit check', 'Dashboard build']) } });
  const t = stepOf(f, 'SF-001');
  assert.equal(t.step, 'Done');
  assert.deepEqual(deriveState(f).progress, { done: 1, total: 1 });
});

test('Needs you: parked PR label, Linear label, or main red after merge', () => {
  const parked = stepOf(facts({ tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'started')], pullRequests: [pr('SF-001', 3, { labels: ['factory:needs-owner'] })] }), 'SF-001');
  assert.equal(parked.step, 'Needs you');
  assert.equal(parked.needsOwner.link, 'https://github.com/o/r/pull/3');
  const asked = stepOf(facts({ tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'unstarted', { labels: ['factory:needs-owner'] })] }), 'SF-001');
  assert.equal(asked.step, 'Needs you');
  const red = stepOf(facts({ tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'completed')], pullRequests: [merged('SF-001', 3)], mainChecks: { merge3: [{ name: 'Kit check', state: 'fail' }] } }), 'SF-001');
  assert.equal(red.step, 'Needs you');
  assert.ok(red.needsOwner.action);
});

test('Unknown: dependency not done, Linear backlog', () => {
  const f = facts({
    tasks: [task('SF-001'), task('SF-002', { dependsOn: ['SF-001'] }), task('SF-003')],
    linearIssues: [linear('SF-001', 'started'), linear('SF-002', 'unstarted'), linear('SF-003', 'backlog')],
  });
  assert.equal(stepOf(f, 'SF-002').step, 'Unknown');
  assert.match(stepOf(f, 'SF-002').reason, /SF-001/);
  assert.equal(stepOf(f, 'SF-003').step, 'Unknown');
});

// AC-02: missing or conflicting data gives Unknown, never Done.

test('No Linear item, or two, is Unknown', () => {
  const none = facts({ tasks: [task('SF-001')], pullRequests: [merged('SF-001', 3)], mainChecks: { merge3: green() } });
  assert.equal(stepOf(none, 'SF-001').step, 'Unknown');
  const two = facts({
    tasks: [task('SF-001')],
    linearIssues: [linear('SF-001', 'completed'), linear('SF-001', 'completed', { identifier: 'DEV-99' })],
    pullRequests: [merged('SF-001', 3)],
    mainChecks: { merge3: green() },
  });
  const t = stepOf(two, 'SF-001');
  assert.equal(t.step, 'Unknown');
  assert.match(t.reason, /2 Linear items/);
});

test('Similar prefixes do not match another task', () => {
  const f = facts({ tasks: [task('SF-001')], linearIssues: [{ ...linear('SF-001', 'unstarted'), title: '[SF-0011] Other' }] });
  assert.equal(stepOf(f, 'SF-001').step, 'Unknown');
});

test('Conflicts and missing facts never give Done', () => {
  const doneish = { tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'completed')], pullRequests: [merged('SF-001', 3)], mainChecks: { merge3: green() } };
  for (const source of ['git', 'github', 'linear']) {
    const f = facts({ ...doneish, sources: { ...OK, [source]: { ok: false } } });
    const state = deriveState(f);
    assert.equal(state.tasks[0].step, 'Unknown', source);
    assert.deepEqual(state.next, []);
  }
  // Main checks unknown
  assert.equal(stepOf(facts({ ...doneish, mainChecks: {} }), 'SF-001').step, 'Unknown');
  // No checks on main at all
  assert.equal(stepOf(facts({ ...doneish, mainChecks: { merge3: [] } }), 'SF-001').step, 'Unknown');
  // Merged and green but Linear still in progress
  assert.equal(stepOf(facts({ ...doneish, linearIssues: [linear('SF-001', 'started')] }), 'SF-001').step, 'Unknown');
  // Linear Done with no merged PR
  assert.equal(stepOf(facts({ ...doneish, pullRequests: [] }), 'SF-001').step, 'Unknown');
  // Open PR beside a merged one
  assert.equal(stepOf(facts({ ...doneish, pullRequests: [merged('SF-001', 3), pr('SF-001', 4)] }), 'SF-001').step, 'Unknown');
  // Open PR while Linear says Done
  assert.equal(stepOf(facts({ ...doneish, pullRequests: [pr('SF-001', 4)] }), 'SF-001').step, 'Unknown');
  // Two open PRs
  assert.equal(stepOf(facts({ ...doneish, linearIssues: [linear('SF-001', 'started')], pullRequests: [pr('SF-001', 4), pr('SF-001', 5)] }), 'SF-001').step, 'Unknown');
  // Review threads unreadable
  assert.equal(stepOf(facts({ ...doneish, linearIssues: [linear('SF-001', 'started')], pullRequests: [pr('SF-001', 4, { unresolvedThreads: null })] }), 'SF-001').step, 'Unknown');
  // Unreadable task file
  assert.equal(stepOf(facts({ ...doneish, tasks: [task('SF-001', { valid: false, error: 'bad' })] }), 'SF-001').step, 'Unknown');
});

test('Missing or conflicting Linear data still reports an open PR, so next never overlaps it', () => {
  const noLinear = facts({
    tasks: [task('SF-001', { touches: ['shared/**'] }), task('SF-002', { touches: ['shared/**'] })],
    linearIssues: [linear('SF-002', 'unstarted')],
    pullRequests: [pr('SF-001', 1)],
  });
  const state = deriveState(noLinear);
  const sf001 = state.tasks.find((t) => t.id === 'SF-001');
  assert.equal(sf001.step, 'Unknown');
  assert.equal(sf001.pr?.number, 1);
  assert.deepEqual(state.next, []);

  const twoLinear = facts({
    tasks: [task('SF-003', { touches: ['shared/**'] })],
    linearIssues: [linear('SF-003', 'unstarted'), linear('SF-003', 'unstarted', { identifier: 'DEV-99' })],
    pullRequests: [pr('SF-003', 2)],
  });
  const sf003 = stepOf(twoLinear, 'SF-003');
  assert.equal(sf003.step, 'Unknown');
  assert.equal(sf003.pr?.number, 2);
});

test('Two open PRs for one task still reserve its paths', () => {
  const f = facts({
    tasks: [task('SF-001', { touches: ['shared/**'] }), task('SF-002', { touches: ['shared/**'] })],
    linearIssues: [linear('SF-001', 'started'), linear('SF-002', 'unstarted')],
    pullRequests: [pr('SF-001', 1), pr('SF-001', 2)],
  });
  const state = deriveState(f);
  const sf001 = state.tasks.find((t) => t.id === 'SF-001');
  assert.equal(sf001.step, 'Unknown');
  assert.match(sf001.reason, /2 open PRs/);
  assert.ok(sf001.pr, 'a representative PR is still attached');
  assert.deepEqual(state.next, []);
});

test('A skipped required check or an unrelated check on main never gives Done', () => {
  const base = { tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'completed')], pullRequests: [merged('SF-001', 3)] };
  const skipped = stepOf(facts({ ...base, mainChecks: { merge3: [{ name: 'Kit check', state: 'skipped' }, { name: 'Dashboard build', state: 'pass' }] } }), 'SF-001');
  assert.equal(skipped.step, 'Unknown');
  assert.match(skipped.reason, /skipped: "Kit check"/);
  const unrelated = stepOf(facts({ ...base, mainChecks: { merge3: [{ name: 'unrelated', state: 'pass' }] } }), 'SF-001');
  assert.equal(unrelated.step, 'Unknown');
  assert.match(unrelated.reason, /Kit check/);
});

test('Done requires both Kit check and Dashboard build on main, not just one', () => {
  const base = { tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'completed')], pullRequests: [merged('SF-001', 3)] };
  const onlyKit = stepOf(facts({ ...base, mainChecks: { merge3: green(['Kit check']) } }), 'SF-001');
  assert.equal(onlyKit.step, 'Unknown');
  assert.match(onlyKit.reason, /Dashboard build/);
  const onlyDashboard = stepOf(facts({ ...base, mainChecks: { merge3: green(['Dashboard build']) } }), 'SF-001');
  assert.equal(onlyDashboard.step, 'Unknown');
  assert.match(onlyDashboard.reason, /Kit check/);
  const both = stepOf(facts({ ...base, mainChecks: { merge3: green(['Kit check', 'Dashboard build']) } }), 'SF-001');
  assert.equal(both.step, 'Done');
});

test('gitSourceFacts: a failed refresh is unavailable even when the stale ref still reads fine', () => {
  const ok = gitSourceFacts({ ref: 'origin/main', refreshError: null, readResult: { ok: true, sha: 'abc' } });
  assert.deepEqual(ok, { ok: true, ref: 'origin/main', sha: 'abc' });
  const staleButReadable = gitSourceFacts({ ref: 'origin/main', refreshError: 'network unreachable', readResult: { ok: true, sha: 'abc' } });
  assert.equal(staleButReadable.ok, false);
  assert.match(staleButReadable.error, /network unreachable/);
  const readFailed = gitSourceFacts({ ref: 'main', refreshError: null, readResult: { ok: false, error: 'bad ref' } });
  assert.deepEqual(readFailed, { ok: false, ref: 'main', sha: null, error: 'bad ref' });
});

test('A failed auto-refresh of main is unavailable end to end, never scheduled', () => {
  const f = facts({
    tasks: [task('SF-001'), task('SF-002', { dependsOn: ['SF-001'] })],
    linearIssues: [linear('SF-001', 'completed'), linear('SF-002', 'unstarted')],
    pullRequests: [merged('SF-001', 3)],
    mainChecks: { merge3: green(['Kit check', 'Dashboard build']) },
    sources: { ...OK, git: gitSourceFacts({ ref: 'origin/main', refreshError: 'offline', readResult: { ok: true, sha: 'abc' } }) },
  });
  const state = deriveState(f);
  assert.equal(state.tasks.find((t) => t.id === 'SF-001').step, 'Unknown');
  assert.equal(state.tasks.find((t) => t.id === 'SF-002').step, 'Unknown');
  assert.deepEqual(state.next, []);
});

test('A closed, unmerged PR is ignored', () => {
  const f = facts({ tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'unstarted')], pullRequests: [pr('SF-001', 3, { state: 'CLOSED' })] });
  assert.equal(stepOf(f, 'SF-001').step, 'Ready');
});

// AC-04: next.

function readyTask(id, touches, extra = {}) {
  return { id, step: 'Ready', touches, priority: 0, pr: null, ...extra };
}
function runningTask(id, touches, step = 'Build') {
  return { id, step, touches, priority: 0, pr: { state: 'OPEN' } };
}

test('next: overlapping touches with a running task or another pick is skipped', () => {
  const tasks = [
    runningTask('SF-010', ['scripts/**']),
    readyTask('SF-011', ['scripts/factory-state*']),
    readyTask('SF-012', ['apps/dashboard/**']),
  ];
  assert.deepEqual(selectNext(tasks), ['SF-012']);
  const picks = [readyTask('SF-011', ['docs/a/**']), readyTask('SF-012', ['docs/a/b.md']), readyTask('SF-013', ['docs/c.md'])];
  assert.deepEqual(selectNext(picks), ['SF-011', 'SF-013']);
});

test('next: a parked task with an open PR still holds its paths', () => {
  const tasks = [
    { id: 'SF-010', step: 'Needs you', touches: ['.gitignore'], pr: { state: 'OPEN' } },
    readyTask('SF-011', ['.gitignore']),
    readyTask('SF-012', ['b/**']),
  ];
  assert.deepEqual(selectNext(tasks), ['SF-012']);
});

test('next: a task without touches runs only on its own', () => {
  assert.deepEqual(selectNext([readyTask('SF-001', null), readyTask('SF-002', ['a/**'])]), ['SF-001']);
  assert.deepEqual(selectNext([readyTask('SF-001', ['a/**']), readyTask('SF-002', null), readyTask('SF-003', ['b/**'])]), ['SF-001', 'SF-003']);
  assert.deepEqual(selectNext([runningTask('SF-009', ['x/**']), readyTask('SF-001', null)]), []);
  assert.deepEqual(selectNext([runningTask('SF-009', null), readyTask('SF-001', ['a/**'])]), []);
});

test('next: no free slot gives nothing, one slot gives one', () => {
  assert.deepEqual(selectNext([runningTask('SF-001', ['a/**']), runningTask('SF-002', ['b/**'], 'Review'), readyTask('SF-003', ['c/**'])]), []);
  assert.deepEqual(selectNext([runningTask('SF-001', ['a/**']), readyTask('SF-003', ['c/**']), readyTask('SF-004', ['d/**'])]), ['SF-003']);
  assert.deepEqual(selectNext([readyTask('SF-003', ['c/**']), readyTask('SF-004', ['d/**']), readyTask('SF-005', ['e/**'])]), ['SF-003', 'SF-004']);
});

test('next: order by Linear priority, then ID; no-priority last', () => {
  const tasks = [readyTask('SF-001', ['a/**'], { priority: 0 }), readyTask('SF-002', ['b/**'], { priority: 3 }), readyTask('SF-003', ['c/**'], { priority: 1 })];
  assert.deepEqual(selectNext(tasks), ['SF-003', 'SF-002']);
});

test('next never holds a task with an open PR or an unfinished dependency', () => {
  const f = facts({
    tasks: [task('SF-001'), task('SF-002', { dependsOn: ['SF-001'] }), task('SF-003')],
    linearIssues: [linear('SF-001', 'unstarted'), linear('SF-002', 'unstarted'), linear('SF-003', 'unstarted')],
    pullRequests: [pr('SF-003', 7, { checks: [] })],
  });
  const state = deriveState(f);
  assert.deepEqual(state.next, ['SF-001']);
});

test('pathsOverlap is conservative', () => {
  assert.equal(pathsOverlap('scripts/factory-state*', 'scripts/factory-evidence*'), false);
  assert.equal(pathsOverlap('scripts/**', 'scripts/factory-state*'), true);
  assert.equal(pathsOverlap('.gitignore', '.gitignore'), true);
  assert.equal(pathsOverlap('.gitignore', 'apps/**'), false);
  assert.equal(pathsOverlap('apps/dashboard/**', 'apps/dashboard/src/a.ts'), true);
  assert.equal(pathsOverlap('docs/a.md', 'docs/ab.md'), false);
});

// Parsing and output.

test('parseTaskFile reads front matter, lists, comments and title', () => {
  const text = '---\nid: SF-018\nrisk: low   # note\nchange_type: integration\ndepends_on: [SF-009]\ntouches: ["scripts/factory-state*", ".gitignore"]\n---\n# SF-018 · One reader for factory state\n';
  const t = parseTaskFile('SF-018-factory-state.md', text);
  assert.equal(t.valid, true);
  assert.equal(t.title, 'One reader for factory state');
  assert.equal(t.risk, 'low');
  assert.deepEqual(t.dependsOn, ['SF-009']);
  assert.deepEqual(t.touches, ['scripts/factory-state*', '.gitignore']);
  const noTouches = parseTaskFile('SF-001-x.md', '---\nid: SF-001\ndepends_on: []\n---\n# SF-001 · X\n');
  assert.equal(noTouches.touches, null);
  assert.equal(parseTaskFile('SF-002-x.md', 'no front matter').valid, false);
  assert.equal(parseTaskFile('SF-002-x.md', '---\nid: SF-003\ndepends_on: []\n---\n').valid, false);
});

test('normalizers accept connector and GitHub shapes', () => {
  const [issue] = normalizeLinearIssues({ issues: [{ id: 'DEV-1', title: '[SF-001] X', status: 'Todo', statusType: 'unstarted', priority: { value: 2, name: 'High' }, url: 'u' }] });
  assert.deepEqual(issue, { identifier: 'DEV-1', title: '[SF-001] X', url: 'u', priority: 2, statusName: 'Todo', statusType: 'unstarted', labels: [] });
  const [gql] = normalizeLinearIssues([{ identifier: 'DEV-2', title: 't', priority: 1, state: { name: 'Done', type: 'completed' }, labels: { nodes: [{ name: 'factory:needs-owner' }] } }]);
  assert.equal(gql.statusType, 'completed');
  assert.deepEqual(gql.labels, ['factory:needs-owner']);
  assert.throws(() => normalizeLinearIssues({}));
  assert.deepEqual(
    normalizeChecks([
      { __typename: 'CheckRun', name: 'a', status: 'COMPLETED', conclusion: 'SUCCESS' },
      { __typename: 'CheckRun', name: 'b', status: 'IN_PROGRESS', conclusion: '' },
      { __typename: 'CheckRun', name: 'c', status: 'COMPLETED', conclusion: 'SKIPPED' },
      { __typename: 'CheckRun', name: 'd', status: 'COMPLETED', conclusion: 'TIMED_OUT' },
      { __typename: 'StatusContext', context: 'factory/decision', state: 'SUCCESS' },
      { __typename: 'StatusContext', context: 'e', state: 'PENDING' },
    ]).map((c) => c.state),
    ['pass', 'pending', 'skipped', 'fail', 'pass', 'pending'],
  );
});

test('latestCheckRuns keeps only the newest run per check name', () => {
  const runs = [
    { id: 10, name: 'decide', status: 'completed', conclusion: 'cancelled' },
    { id: 12, name: 'decide', status: 'completed', conclusion: 'success' },
    { id: 11, name: 'Kit check', status: 'completed', conclusion: 'success' },
  ];
  assert.deepEqual(latestCheckRuns(runs).map((r) => [r.name, r.id]), [['decide', 12], ['Kit check', 11]]);
});

test('snapshot shape, text output and atomic write', () => {
  const f = facts({ tasks: [task('SF-001')], linearIssues: [linear('SF-001', 'unstarted')] });
  const state = deriveState(f);
  assert.equal(state.schema, 'factory-state/v1');
  assert.deepEqual(Object.keys(state), ['schema', 'generatedAt', 'sources', 'next', 'tasks', 'progress']);
  for (const key of ['id', 'title', 'step', 'reason', 'needsOwner', 'pr', 'links', 'lastReport']) assert.ok(key in state.tasks[0], key);
  assert.match(renderText(state), /SF-001\s+Ready/);
  const dir = mkdtempSync(join(tmpdir(), 'factory-state-'));
  try {
    const file = join(dir, 'runtime', 'state.json');
    writeSnapshot(state, file);
    assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), state);
    assert.deepEqual(readdirSync(join(dir, 'runtime')), ['state.json']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Historical merges: SF-009 merged at bba2273, before PR #12 added the
// "Dashboard build" job, so its own revision defines the only required check.

const HISTORICAL_WORKFLOW = `name: Kit check

on:
  pull_request:

jobs:
  kit-check:
    runs-on: ubuntu-24.04
    steps:
      - name: Run kit check
        run: node scripts/check-kit.mjs
`;

const CURRENT_WORKFLOW = `name: Kit check

jobs:
  kit-check:
    name: Kit check
    runs-on: ubuntu-24.04
    steps:
      - name: Run kit check
        run: node scripts/check-kit.mjs

  dashboard-build:
    name: "Dashboard build"
    runs-on: ubuntu-24.04
    steps:
      - name: Build dashboard
        run: npm run build
`;

test('parseWorkflowCheckNames: job key without a name, and names set on jobs', () => {
  assert.deepEqual(parseWorkflowCheckNames(HISTORICAL_WORKFLOW), ['kit-check']);
  assert.deepEqual(parseWorkflowCheckNames(CURRENT_WORKFLOW), ['Kit check', 'Dashboard build']);
  assert.deepEqual(parseWorkflowCheckNames('name: nothing here\n'), []);
});

test('requiredMainChecks: no record or an after-gate merge keeps the current gate', () => {
  assert.equal(requiredMainChecks(undefined), MAIN_REQUIRED_CHECKS);
  assert.equal(requiredMainChecks({ afterGate: true, names: null }), MAIN_REQUIRED_CHECKS);
  assert.deepEqual(requiredMainChecks({ afterGate: false, names: ['kit-check'] }), ['kit-check']);
});

test('A historical merge is Done when its own revision check passes, without Dashboard build', () => {
  const f = facts({
    tasks: [task('SF-009')],
    linearIssues: [linear('SF-009', 'completed')],
    pullRequests: [merged('SF-009', 10)],
    mainChecks: { merge10: green(['kit-check']) },
    mainRequirements: { merge10: { afterGate: false, names: ['kit-check'] } },
  });
  const t = stepOf(f, 'SF-009');
  assert.equal(t.step, 'Done');
});

test('A historical merge still needs its own required check to pass', () => {
  const f = facts({
    tasks: [task('SF-009')],
    linearIssues: [linear('SF-009', 'completed')],
    pullRequests: [merged('SF-009', 10)],
    mainChecks: { merge10: [{ name: 'other', state: 'pass' }] },
    mainRequirements: { merge10: { afterGate: false, names: ['kit-check'] } },
  });
  const t = stepOf(f, 'SF-009');
  assert.equal(t.step, 'Unknown');
  assert.match(t.reason, /"kit-check"/);
});

test('A merge at or after the gate still needs both current checks, even with a one-job workflow', () => {
  const f = facts({
    tasks: [task('SF-020')],
    linearIssues: [linear('SF-020', 'completed')],
    pullRequests: [merged('SF-020', 30)],
    mainChecks: { merge30: green(['kit-check']) },
    mainRequirements: { merge30: { afterGate: true, names: null } },
  });
  const t = stepOf(f, 'SF-020');
  assert.equal(t.step, 'Unknown');
  assert.match(t.reason, /Dashboard build/);
});

test('A historical merge whose revision workflow cannot be read is Unknown, never Done', () => {
  const f = facts({
    tasks: [task('SF-009')],
    linearIssues: [linear('SF-009', 'completed')],
    pullRequests: [merged('SF-009', 10)],
    mainChecks: { merge10: green(['kit-check']) },
    mainRequirements: { merge10: { afterGate: false, names: null } },
  });
  const t = stepOf(f, 'SF-009');
  assert.equal(t.step, 'Unknown');
  assert.match(t.reason, /Could not read the checks required/);
});

function git(cwd, args) {
  return execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

test('readMainRequirements places merges against the gate using each revision workflow', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sf018-gate-'));
  try {
    git(dir, ['init', '-q']);
    mkdirSync(join(dir, '.github', 'workflows'), { recursive: true });
    const file = join(dir, '.github', 'workflows', 'kit-check.yml');
    writeFileSync(file, HISTORICAL_WORKFLOW);
    git(dir, ['add', '.']);
    git(dir, ['commit', '-q', '-m', 'historical']);
    const historical = git(dir, ['rev-parse', 'HEAD']);
    writeFileSync(file, CURRENT_WORKFLOW);
    git(dir, ['commit', '-qam', 'gate']);
    const gate = git(dir, ['rev-parse', 'HEAD']);
    writeFileSync(join(dir, 'x.txt'), 'later');
    git(dir, ['add', '.']);
    git(dir, ['commit', '-q', '-m', 'later']);
    const later = git(dir, ['rev-parse', 'HEAD']);
    const prs = [
      { state: 'MERGED', mergeSha: historical },
      { state: 'MERGED', mergeSha: gate },
      { state: 'MERGED', mergeSha: later },
      { state: 'OPEN', mergeSha: null },
    ];
    const requirements = readMainRequirements(dir, prs, gate.slice(0, 7));
    assert.deepEqual(requirements[historical], { afterGate: false, names: ['kit-check'] });
    assert.deepEqual(requirements[gate], { afterGate: true, names: null });
    assert.deepEqual(requirements[later], { afterGate: true, names: null });
    assert.equal(Object.keys(requirements).length, 3);

    // An unresolvable gate places nothing before it: every merge keeps the current gate.
    const unresolved = readMainRequirements(dir, prs, 'does-not-exist');
    assert.deepEqual(unresolved[historical], { afterGate: true, names: null });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// Merge destination: Done requires a merge into main. Historical merges into
// main keep their own-revision checks (see above).

test('A merge into a non-main branch is never Done, even with green main checks', () => {
  const f = facts({
    tasks: [task('SF-001')],
    linearIssues: [linear('SF-001', 'completed')],
    pullRequests: [merged('SF-001', 3, { baseRefName: 'staging' })],
    mainChecks: { merge3: green(['Kit check', 'Dashboard build']) },
  });
  const t = stepOf(f, 'SF-001');
  assert.equal(t.step, 'Unknown');
  assert.match(t.reason, /merged into staging, not main/);
});

test('A merge with no known destination branch is Unknown, never Done', () => {
  const f = facts({
    tasks: [task('SF-001')],
    linearIssues: [linear('SF-001', 'completed')],
    pullRequests: [merged('SF-001', 3, { baseRefName: null })],
    mainChecks: { merge3: green(['Kit check', 'Dashboard build']) },
  });
  const t = stepOf(f, 'SF-001');
  assert.equal(t.step, 'Unknown');
  assert.match(t.reason, /unknown branch/);
});

test('A historical merge into main is still Done with its own revision check', () => {
  const f = facts({
    tasks: [task('SF-009')],
    linearIssues: [linear('SF-009', 'completed')],
    pullRequests: [merged('SF-009', 10, { baseRefName: 'main' })],
    mainChecks: { merge10: green(['kit-check']) },
    mainRequirements: { merge10: { afterGate: false, names: ['kit-check'] } },
  });
  assert.equal(stepOf(f, 'SF-009').step, 'Done');
});

// SF-011 (PR #16, merge 78b2458): both required checks passed, then an
// unrelated factory-decision "decide" job was skipped on the same merge commit.
test('SF-011 scenario: an unrelated skipped check does not override passing required checks', () => {
  const f = facts({
    tasks: [task('SF-011')],
    linearIssues: [linear('SF-011', 'completed')],
    pullRequests: [merged('SF-011', 16)],
    mainChecks: { merge16: [...green(['Kit check', 'Dashboard build']), { name: 'decide', state: 'skipped' }] },
    mainRequirements: { merge16: { afterGate: true, names: null } },
  });
  const t = stepOf(f, 'SF-011');
  assert.equal(t.step, 'Done');
});

test('A required check that is skipped (not passing) still blocks Done', () => {
  const f = facts({
    tasks: [task('SF-011')],
    linearIssues: [linear('SF-011', 'completed')],
    pullRequests: [merged('SF-011', 16)],
    mainChecks: { merge16: [{ name: 'Kit check', state: 'skipped' }, { name: 'Dashboard build', state: 'pass' }, { name: 'decide', state: 'pass' }] },
  });
  const t = stepOf(f, 'SF-011');
  assert.equal(t.step, 'Unknown');
  assert.match(t.reason, /skipped: "Kit check"/);
});
