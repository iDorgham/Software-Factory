// Tests for the Stop hook. Run: node --test scripts/next-step-check.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('..', import.meta.url);
const hook = new URL('.claude/hooks/next-step-check.mjs', root);
let session = 0;

// Returns the block reason, or '' when the reply is accepted.
function run(reply) {
  const out = spawnSync(process.execPath, [fileURLToPath(hook)], {
    input: JSON.stringify({ session_id: `test-${process.pid}-${session++}`, last_assistant_message: reply }),
    encoding: 'utf8'
  });
  assert.equal(out.status, 0, out.stderr);
  return out.stdout ? JSON.parse(out.stdout).reason : '';
}

const block = (lang, body) => `\`\`\`${lang}\n${body}\n\`\`\``;
const prompt = (owner, model, body) => `**Next Prompt** — ${owner}\n**Model:** ${model}\n${block('text', body)}`;
const signIn = ". 'D:\\kit\\.secrets\\reviewer\\reviewer-auth.ps1'";
const review = '$factory-review https://example.invalid/pull/1 at head abc1234.';
const bot = [
  '**Next PowerShell code** — Codex (reviewer bot)',
  '**Model:** GPT-6.3 Astra, high',
  '**Step 1.** Sign in.',
  block('powershell', signIn),
  '**Step 2.** Paste into Codex.',
  block('text', review)
].join('\n');

test('accepts each kind of block', () => {
  assert.equal(run(prompt('Claude', 'Claude Sonnet 5.5, high', '/factory build SF-019')), '');
  assert.equal(run(prompt('Codex', 'GPT-6.2 Sol, medium', '$factory-ship https://example.invalid/pull/1')), '');
  assert.equal(run(prompt('You', 'none', '/factory status')), '');
  assert.equal(run(bot), '');
  assert.equal(run(`**Next terminal code** — You\n**Model:** none\n${block('bash', 'git status')}`), '');
});

test('accepts both examples in the response standard', () => {
  const doc = readFileSync(new URL('docs/start/RESPONSE-STANDARD.md', root), 'utf8').replace(/\r\n/g, '\n');
  const example = doc.match(/^````text\n([\s\S]*?)^````/m)[1];
  assert.equal(run(example), '');
});

test('blocks a missing or wrong block', () => {
  assert.match(run('All done.'), /no \*\*Next Prompt\*\*/);
  assert.match(run(prompt('Codex', 'GPT-6.2 Sol', '/prompts:factory-ship x')), /not a prompt/);
  assert.match(run(prompt('Claude', 'GPT-6.2 Sol', '/factory status')), /not a Claude model/);
  assert.match(run(prompt('You', 'none', '/factory build SF-019')), /\/factory status/);
  assert.match(run(`**Next PowerShell code** — You\n**Model:** none\n${block('text', '/factory status')}`), /needs a powershell code block/);
  assert.match(run(prompt('Claude', 'Claude Sonnet 5.5', '/factory status') + '\nOne more thing.'), /must come last/);
});

test('protects the bot sign-in', () => {
  assert.match(run(prompt('Codex', 'GPT-6.3 Astra', review)), /reviewer bot sign-in/);
  assert.match(run(bot.replace(block('text', review), block('powershell', review))), /not a command block/);
  assert.match(run(bot.replace('**Step 1.** Sign in.\n', '').replace('**Step 2.** Paste into Codex.\n', '')), /number the steps/);
});

test('blocks a reply that shows a secret', () => {
  const fake = `ghs_${'a'.repeat(36)}`;
  const reason = run(`Token: ${fake}\n${prompt('You', 'none', '/factory status')}`);
  assert.match(reason, /token or private key/);
  assert.ok(!reason.includes(fake));
});
