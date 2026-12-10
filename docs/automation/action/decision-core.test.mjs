// Offline tests for the decision rules. Run: node --test docs/automation/action/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  globToRegex, matchesAny, validatePolicy, decide, toCheckRun, parseEvidenceComments,
  findOwnerCommand, policyVersion, isOverdue, EVIDENCE_MARKER,
} from './decision-core.mjs';

const HEAD = 'a'.repeat(40);
const OLD = 'b'.repeat(40);
const PV = policyVersion(3, 'c'.repeat(40));

function policy(over = {}) {
  return {
    schema: 1, revision: 3, mode: 'publish', owner: 'repo-owner',
    repository: { name: 'acme/app', base_branch: 'main', task_prefix: 'APP', tasks_path: 'tasks/' },
    publishing: { route: 'ready-task' },
    identities: { developer: 'dev-bot', reviewer: 'review-bot[bot]', decision_publisher: 'factory-decision', decision_check_name: 'factory/decision', approval_review: false },
    required_checks: [{ name: 'ci / test', app: 'github-actions' }],
    review: { max_rounds: 5, max_attempts_same_failure: 3 },
    human_review: { timeout_hours: 72 },
    eligible: {
      task_risk: ['low'], change_types: ['docs', 'bugfix'], paths: ['src/**', 'docs/**', 'tests/**'],
      max_files_changed: 15, max_lines_changed: 400, ignore_for_size: ['**/*.lock'],
      dependency_updates: 'none', dependency_manifests: ['**/package.json'],
    },
    escalate: { paths: ['.github/**', '**/auth/**', 'tasks/**'], deleted_test_globs: ['tests/**'], triggers: [] },
    ...over,
  };
}

function evidence(over = {}, author = 'review-bot[bot]', sha = HEAD) {
  const data = {
    schema: 'factory-evidence/v1', repository: 'acme/app', pr: 7, task_id: 'APP-001', head_sha: sha,
    policy_version: PV, verdict: 'confirmed', triggers_fired: [], blocking_findings: 0,
    criteria: [{ id: 'AC-01', result: 'pass', evidence: 'https://ci/run/1', judgment: false }],
    ...over,
  };
  return { user: { login: author }, created_at: '2026-12-06T10:00:00Z', body: `${EVIDENCE_MARKER}\n\`\`\`json\n${JSON.stringify(data)}\n\`\`\`` };
}

function facts(over = {}) {
  const p = over.policy || policy();
  return {
    policy: p, policyProblems: validatePolicy(p), policyVersion: PV,
    pr: { number: 7, title: '[APP-001] Fix empty search state', draft: false, authorLogin: 'dev-bot', headSha: HEAD, headRepo: 'acme/app', baseRepo: 'acme/app' },
    files: [{ filename: 'src/search.ts', status: 'modified', additions: 10, deletions: 2 }],
    filesTruncated: false,
    task: { found: 1, frontMatter: { id: 'APP-001', risk: 'low', change_type: 'bugfix' } },
    checks: [{ name: 'ci / test', app: 'github-actions', status: 'completed', conclusion: 'success', headSha: HEAD }],
    evidence: parseEvidenceComments([evidence()], p.identities.reviewer),
    ownerCommand: null,
    ...over,
  };
}

test('globs', () => {
  assert.ok(globToRegex('src/**').test('src/a/b.ts'));
  assert.ok(!globToRegex('src/**').test('srcx/a.ts'));
  assert.ok(globToRegex('**/*.lock').test('yarn.lock'));
  assert.ok(globToRegex('**/*.lock').test('a/b/c.lock'));
  assert.ok(globToRegex('**/auth/**').test('src/auth/login.ts'));
  assert.ok(!globToRegex('*.md').test('docs/a.md'));
  assert.ok(matchesAny('.env.local', ['**/.env*']));
});

test('template placeholders make the policy invalid', () => {
  const p = policy({ owner: '', identities: { ...policy().identities, developer: 'GITHUB-LOGIN' } });
  const problems = validatePolicy(p);
  assert.ok(problems.some((x) => x.includes('owner')));
  assert.ok(problems.some((x) => x.includes('developer')));
  assert.equal(decide(facts({ policy: p })).state, 'invalid-policy');
});

test('publish mode refuses shared agent and owner identities', () => {
  const shared = policy({ owner: 'dev-bot' });
  assert.ok(validatePolicy(shared).some((x) => x.includes('owner identity')));
  const sameReviewer = policy({ identities: { ...policy().identities, reviewer: 'dev-bot' } });
  assert.ok(validatePolicy(sameReviewer).some((x) => x.includes('reviewer identity')));
  assert.equal(validatePolicy(policy({ mode: 'report-only', owner: 'dev-bot' })).length, 0);
});

test('routine eligible PR is confirmed', () => {
  const r = decide(facts());
  assert.equal(r.state, 'confirmed', r.reasons.join('\n'));
  for (const k of ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9']) assert.ok(r.rules[k].pass, k);
});

test('evidence for an older head SHA waits', () => {
  const f = facts({ evidence: parseEvidenceComments([evidence({}, 'review-bot[bot]', OLD)], 'review-bot[bot]') });
  assert.equal(decide(f).state, 'waiting');
});

test('check on an older SHA or still running waits', () => {
  assert.equal(decide(facts({ checks: [{ name: 'ci / test', app: 'github-actions', status: 'completed', conclusion: 'success', headSha: OLD }] })).state, 'waiting');
  assert.equal(decide(facts({ checks: [{ name: 'ci / test', app: 'github-actions', status: 'in_progress', conclusion: null, headSha: HEAD }] })).state, 'waiting');
});

test('check from the wrong app does not count', () => {
  const f = facts({ checks: [{ name: 'ci / test', app: 'some-other-app', status: 'completed', conclusion: 'success', headSha: HEAD }] });
  assert.equal(decide(f).state, 'waiting');
});

test('failed required check requests changes', () => {
  const f = facts({ checks: [{ name: 'ci / test', app: 'github-actions', status: 'completed', conclusion: 'failure', headSha: HEAD }] });
  assert.equal(decide(f).state, 'changes-requested');
});

test('escalation path goes to the owner', () => {
  const r = decide(facts({ files: [{ filename: 'src/auth/session.ts', status: 'modified', additions: 1, deletions: 1 }] }));
  assert.equal(r.state, 'human-review');
  assert.equal(r.rules.E3.pass, false);
});

test('renamed file is judged on its old path too', () => {
  const r = decide(facts({ files: [{ filename: 'src/x.ts', previous_filename: '.github/x.ts', status: 'renamed', additions: 0, deletions: 0 }] }));
  assert.equal(r.rules.E3.pass, false);
});

test('size limit, manifest change and deleted test go to the owner', () => {
  const many = Array.from({ length: 16 }, (_, i) => ({ filename: `src/f${i}.ts`, status: 'modified', additions: 1, deletions: 0 }));
  assert.equal(decide(facts({ files: many })).rules.E4.pass, false);
  const lockOnly = [...many.slice(0, 15), { filename: 'src/yarn.lock', status: 'modified', additions: 900, deletions: 0 }];
  assert.equal(decide(facts({ files: lockOnly })).rules.E4.pass, true);
  assert.equal(decide(facts({ files: [{ filename: 'src/package.json', status: 'modified', additions: 1, deletions: 1 }] })).rules.E5.pass, false);
  assert.equal(decide(facts({ files: [{ filename: 'tests/search.test.ts', status: 'removed', additions: 0, deletions: 40 }] })).rules.E6.pass, false);
});

test('task risk and change type come from the base-branch task file', () => {
  assert.equal(decide(facts({ task: { found: 1, frontMatter: { id: 'APP-001', risk: 'medium', change_type: 'bugfix' } } })).state, 'human-review');
  assert.equal(decide(facts({ task: { found: 0 } })).rules.E1.pass, false);
  assert.equal(decide(facts({ task: { found: 1, frontMatter: { id: 'APP-001', risk: 'low', change_type: 'feature' } } })).rules.E2.pass, false);
  assert.equal(decide(facts({ pr: { ...facts().pr, title: 'Fix search' } })).rules.E1.pass, false);
});

test('evidence written by the developer identity is not trusted', () => {
  const f = facts({ evidence: parseEvidenceComments([evidence({}, 'dev-bot')], 'review-bot[bot]') });
  assert.equal(decide(f).state, 'human-review');
});

test('stale policy version or judgment criterion is not confirmed', () => {
  assert.notEqual(decide(facts({ evidence: parseEvidenceComments([evidence({ policy_version: 'old' })], 'review-bot[bot]') })).state, 'confirmed');
  const judged = evidence({ criteria: [{ id: 'AC-01', result: 'pass', evidence: 'x', judgment: true }] });
  assert.equal(decide(facts({ evidence: parseEvidenceComments([judged], 'review-bot[bot]') })).state, 'human-review');
  const trig = evidence({ triggers_fired: ['client-or-production-data'] });
  assert.equal(decide(facts({ evidence: parseEvidenceComments([trig], 'review-bot[bot]') })).state, 'human-review');
});

test('draft, fork and wrong author', () => {
  assert.equal(decide(facts({ pr: { ...facts().pr, draft: true } })).state, 'waiting');
  assert.equal(decide(facts({ pr: { ...facts().pr, headRepo: 'fork/app' } })).rules.E7.pass, false);
  assert.equal(decide(facts({ pr: { ...facts().pr, authorLogin: 'someone' } })).rules.E7.pass, false);
});

test('review round limit', () => {
  const recs = [1, 2, 3, 4, 5, 6].map((i) => evidence({ head_sha: String(i).repeat(40) }, 'review-bot[bot]', String(i).repeat(40)));
  recs.push(evidence());
  const r = decide(facts({ evidence: parseEvidenceComments(recs, 'review-bot[bot]') }));
  assert.equal(r.rules.E8.pass, false);
  assert.equal(r.state, 'human-review');
});

test('owner commands bind to the current head SHA and owner identity', () => {
  const approve = { user: { login: 'repo-owner' }, created_at: '2026-12-06T11:00:00Z', body: `/factory approve ${HEAD} copy change is fine` };
  const stale = { user: { login: 'repo-owner' }, created_at: '2026-12-06T11:00:00Z', body: `/factory approve ${OLD}` };
  const forged = { user: { login: 'dev-bot' }, created_at: '2026-12-06T11:00:00Z', body: `/factory approve ${HEAD}` };
  assert.equal(findOwnerCommand([stale, forged], 'repo-owner', HEAD), null);
  const cmd = findOwnerCommand([approve], 'repo-owner', HEAD);
  assert.equal(decide(facts({ ownerCommand: cmd })).state, 'owner-approved');
  const reject = findOwnerCommand([{ ...approve, body: `/factory reject ${HEAD} wrong scope`, created_at: '2026-12-06T12:00:00Z' }, approve], 'repo-owner', HEAD);
  assert.equal(reject.action, 'reject');
  assert.equal(decide(facts({ ownerCommand: reject })).state, 'owner-rejected');
});

test('owner commands without a non-empty reason are ignored', () => {
  const reasonless = [
    { user: { login: 'repo-owner' }, created_at: '2026-12-06T12:00:00Z', body: `/factory approve ${HEAD}` },
    { user: { login: 'repo-owner' }, created_at: '2026-12-06T13:00:00Z', body: `/factory reject ${HEAD}    ` },
  ];
  assert.equal(findOwnerCommand(reasonless, 'repo-owner', HEAD), null);
  const reviewRequired = facts({
    task: { found: 1, frontMatter: { id: 'APP-001', risk: 'medium', change_type: 'bugfix' } },
    ownerCommand: findOwnerCommand(reasonless, 'repo-owner', HEAD),
  });
  assert.equal(decide(reviewRequired).state, 'human-review');

  const valid = { user: { login: 'repo-owner' }, created_at: '2026-12-06T11:00:00Z', body: `/factory approve ${HEAD} reason provided` };
  const result = findOwnerCommand([valid, ...reasonless], 'repo-owner', HEAD);
  assert.equal(result.action, 'approve');
  assert.equal(result.reason, 'reason provided');
});

test('check run mapping never lets waiting or report-only pass a required check', () => {
  assert.equal(toCheckRun('confirmed', 'publish').conclusion, 'success');
  assert.equal(toCheckRun('waiting', 'publish').status, 'in_progress');
  assert.equal(toCheckRun('human-review', 'publish').conclusion, 'action_required');
  assert.equal(toCheckRun('invalid-policy', 'publish').conclusion, 'failure');
  assert.equal(toCheckRun('owner-rejected', 'publish').conclusion, 'failure');
  for (const s of ['confirmed', 'waiting', 'human-review', 'owner-approved']) {
    assert.equal(toCheckRun(s, 'report-only').conclusion, 'neutral');
  }
  assert.match(toCheckRun('human-review', 'publish', true).title, /overdue/);
});

test('overdue owner decision', () => {
  assert.equal(isOverdue('2026-12-01T00:00:00Z', '2026-12-06T00:00:00Z', 72), true);
  assert.equal(isOverdue('2026-12-05T00:00:00Z', '2026-12-06T00:00:00Z', 72), false);
  assert.equal(isOverdue(null, '2026-12-06T00:00:00Z', 72), false);
});


test('renamed test file moved outside test globs escalates (E6)', () => {
  const r = decide(facts({ files: [{ filename: 'src/search.test.ts', previous_filename: 'tests/search.test.ts', status: 'renamed', additions: 0, deletions: 0 }] }));
  assert.equal(r.rules.E6.pass, false);
  assert.match(r.rules.E6.detail, /tests deleted/);
});

test('renamed dependency manifest escalates (E5)', () => {
  const r = decide(facts({ files: [{ filename: 'src/package.json', previous_filename: 'package.json', status: 'renamed', additions: 0, deletions: 0 }] }));
  assert.equal(r.rules.E5.pass, false);
});

test('non-array triggers_fired fails closed (E6)', () => {
  const f = facts({ evidence: parseEvidenceComments([evidence({ triggers_fired: 'secret-exposure' })], 'review-bot[bot]') });
  const r = decide(f);
  assert.equal(r.state, 'human-review');
  assert.equal(r.rules.E6.pass, false);
});

test('criteria judgment must be false', () => {
  const f = facts({ evidence: parseEvidenceComments([evidence({ criteria: [{ id: 'AC-01', result: 'pass', evidence: 'https://ci/run/1', judgment: 'false' }] })], 'review-bot[bot]') });
  const r = decide(f);
  assert.equal(r.state, 'human-review');
});
