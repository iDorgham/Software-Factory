#!/usr/bin/env node
// Stop hook for this project. Every reply must end with the Next Prompt section
// defined in docs/start/RESPONSE-STANDARD.md. If it is missing or malformed,
// block the stop (at most MAX_BLOCKS times per turn) and ask Claude to add it
// through the factory-next-step agent.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_BLOCKS = 2;
const input = JSON.parse(readFileSync(0, 'utf8') || '{}');

const counterFile = join(
  tmpdir(),
  `factory-next-prompt-${String(input.session_id || 'session').replace(/[^\w-]/g, '')}.count`
);
const readCount = () => {
  try {
    return Number(readFileSync(counterFile, 'utf8')) || 0;
  } catch {
    return 0;
  }
};

// Stop input carries the final reply. The transcript can lag behind it, so it is
// only a fallback for clients that do not send last_assistant_message.
function replyText() {
  if (typeof input.last_assistant_message === 'string') return input.last_assistant_message;
  let lines;
  try {
    lines = readFileSync(input.transcript_path, 'utf8').split(/\r?\n/).filter(Boolean);
  } catch {
    return null;
  }
  let text = '';
  for (const line of lines) {
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (entry.type === 'user') {
      text = '';
    } else if (entry.type === 'assistant') {
      const content = entry.message?.content;
      if (typeof content === 'string') text += content + '\n';
      else if (Array.isArray(content)) {
        for (const block of content) {
          if (block.type === 'text') text += block.text + '\n';
        }
      }
    }
  }
  return text;
}

// Model names listed in the model guide, with and without the "Claude " prefix.
function guideModels() {
  const guide = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'start', 'MODELS.md');
  try {
    const names = [...readFileSync(guide, 'utf8').matchAll(/^\| (Claude [A-Z]\w+ [\d.]+|GPT-[\d.]+ \w+) \|/gm)]
      .map((m) => m[1]);
    return names.flatMap((n) => [n, n.replace(/^Claude /, '')]);
  } catch {
    return [];
  }
}

const COMMAND = new RegExp(
  '^/(?:' +
    'factory(?: (?:help|setup|plan|build|check|status|fix|review|ship)\\b|\\s*$)' +
    '|prompts:factory-(?:onboard|coordinate|publish|review|ship|reconcile)\\b' +
    '|(?:clear|init|simplify|code-review|security-review)\\b' +
    '|(?!prompts:|factory)[a-z][\\w-]*:[a-z][\\w-]*' +
    ')'
);

// Returns the list of problems with the Next Prompt section; empty means valid.
function problems(reply) {
  const at = reply.lastIndexOf('**Next Prompt**');
  if (at < 0) return ['no **Next Prompt** section'];
  const section = reply.slice(at);
  const found = [];
  if (!/^\*\*Next Prompt\*\*\s*(?:—|–|-|:)\s*(Claude|Codex|Owner)\b/.test(section)) {
    found.push('the heading does not name an owner (Claude, Codex or Owner)');
  }
  const model = section.match(/\*\*Model:\*\*\s*(.+)/)?.[1] ?? '';
  const known = guideModels();
  if (!model) found.push('no **Model:** line');
  else if (!/^`?none\b/i.test(model) && known.length && !known.some((n) => model.includes(n))) {
    found.push('the model is not one listed in docs/start/MODELS.md');
  }
  const blocks = [...section.matchAll(/```[^\n]*\n([\s\S]*?)```/g)];
  const last = blocks.at(-1);
  if (!last) {
    found.push('no prompt in a code block');
  } else {
    if (!COMMAND.test(last[1].trimStart().split('\n')[0].trim())) {
      found.push('the prompt does not start with an allowed slash command');
    }
    const after = section.slice(last.index + last[0].length).trim();
    if (after && !/^\*\*Agent:\*\*[^\n]*$/.test(after)) {
      found.push('text follows the prompt block; the section must come last');
    }
  }
  return found;
}

const reply = replyText();
if (reply === null) process.exit(0); // nothing readable: do not block the user

// A stop that is not a continuation starts a new turn.
if (!input.stop_hook_active) rmSync(counterFile, { force: true });

const found = problems(reply.replace(/\r\n/g, '\n'));
const count = readCount();
if (!found.length || count >= MAX_BLOCKS) {
  rmSync(counterFile, { force: true });
  process.exit(0);
}
writeFileSync(counterFile, String(count + 1));

const reason = [
  `The Next Prompt section is not complete: ${found.join('; ')}.`,
  'Delegate it to the factory-next-step agent (Agent tool, subagent_type "factory-next-step"),',
  'giving it the user\'s last request and your answer in one paragraph.',
  'End your reply with what it returns: the owner, a Model line and a code block',
  'starting with a slash command. Follow docs/start/RESPONSE-STANDARD.md.'
].join(' ');

process.stdout.write(JSON.stringify({ decision: 'block', reason }));
process.exit(0);
