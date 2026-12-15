#!/usr/bin/env node
// Stop hook for this project. Every reply must end with the Next Prompt section
// defined in docs/start/RESPONSE-STANDARD.md. If it is missing or malformed,
// block the stop (at most MAX_BLOCKS times per turn) and ask Claude to add it.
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

// Model names listed in the model guide, with and without the "Claude " prefix,
// each tagged with the agent that runs it.
function guideModels() {
  const guide = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs', 'start', 'MODELS.md');
  try {
    const names = [...readFileSync(guide, 'utf8').matchAll(/^\| (Claude [A-Z]\w+ [\d.]+|GPT-[\d.]+ \w+) \|/gm)]
      .map((m) => m[1]);
    return names.flatMap((n) => {
      const agent = n.startsWith('Claude ') ? 'Claude' : 'Codex';
      // The guide notes the vendor also writes gpt-6-sol for GPT-6.2 Sol: accept the major-only form.
      const aliases = [n, n.replace(/^Claude /, ''), n.replace(/^(GPT-\d+)\.\d+/, '$1')];
      return [...new Set(aliases)].map((name) => ({ name, agent }));
    });
  } catch {
    return [];
  }
}

const COMMAND = new RegExp(
  '^/(?:' +
    'factory(?: (?:help|setup|plan|build|check|status|fix|review|ship)\\b|\\s*$)' +
    '|prompts:factory-(?:onboard|coordinate|publish|review|ship|reconcile)\\b' +
    '|(?:clear|compact|init|review|simplify|code-review|security-review)(?=\\s|$)' +
    '|(?!prompts:|factory)[a-z][\\w-]*:[a-z][\\w-]*' +
    ')'
);

// "Claude Opus 5.5", "claude-opus-5-5" and "GPT-6.2 Sol", "gpt-6.2-sol" compare equal.
const slug = (text) => text.toLowerCase().replace(/[ .]+/g, '-');

// Returns the list of problems with the Next Prompt section; empty means valid.
function problems(reply) {
  // The colon may sit inside the bold ("**Next Prompt:**") or after it.
  const at = [...reply.matchAll(/\*\*Next Prompt:?\*\*/g)].at(-1)?.index ?? -1;
  if (at < 0) return ['no **Next Prompt** section'];
  const section = reply.slice(at);
  const found = [];
  const owner = section.match(/^\*\*Next Prompt(?::\*\*\s*(?:—|–|-)?|\*\*\s*(?:—|–|-|:))\s*(Claude|Codex|Owner)\b/)?.[1];
  if (!owner) found.push('the heading does not name an owner (Claude, Codex or Owner)');
  const model = section.match(/\*\*Model:\*\*\s*(.+)/)?.[1] ?? '';
  const none = /^`?none\b/i.test(model);
  const known = guideModels();
  const match = known.find((m) => slug(model).includes(slug(m.name)));
  if (!model) found.push('no **Model:** line');
  else if (owner === 'Owner' && !none) found.push('an Owner prompt takes the model none');
  else if (owner && owner !== 'Owner' && none) found.push(`a ${owner} prompt needs a ${owner} model from docs/start/MODELS.md, not none`);
  else if (!none && known.length && !match) found.push('the model is not one listed in docs/start/MODELS.md');
  else if (owner && owner !== 'Owner' && match && match.agent !== owner) {
    found.push(`${match.name} is not a ${owner} model`);
  }
  const blocks = [...section.matchAll(/```[^\n]*\n([\s\S]*?)```/g)];
  const last = blocks.at(-1);
  if (!last) {
    found.push('no prompt in a code block');
  } else {
    const first = last[1].trimStart().split('\n')[0].trim();
    if (!COMMAND.test(first)) {
      found.push('the prompt does not start with an allowed slash command');
    } else if (owner === 'Owner' && !/^\/factory status\b/.test(first)) {
      found.push('an Owner prompt is /factory status');
    } else if (owner === 'Codex' && !/^\/prompts:factory-/.test(first)) {
      found.push('a Codex prompt starts with a /prompts:factory-* command');
    } else if (owner === 'Claude' && /^\/prompts:/.test(first)) {
      found.push('a Claude prompt cannot start with a Codex /prompts: command');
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
  'Write the section yourself now and end your reply with it: the owner, a Model line',
  'and a code block starting with a slash command. Follow docs/start/RESPONSE-STANDARD.md.',
  'This project rule also applies when the user asked for a short or exact reply.',
  'Use the factory-next-step agent only if it returns its result within this turn;',
  'never end the turn while waiting for it.'
].join(' ');

process.stdout.write(JSON.stringify({ decision: 'block', reason }));
process.exit(0);
