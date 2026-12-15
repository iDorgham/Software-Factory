#!/usr/bin/env node
// Stop hook for this project. Every reply must end with the Next step block
// (Next Prompt, Next PowerShell code or Next terminal code) defined in
// docs/start/RESPONSE-STANDARD.md. If it is missing or malformed, or the reply
// shows a token or private key, block the stop (at most MAX_BLOCKS times per
// turn) and ask Claude to fix it.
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

const CLAUDE_PROMPT = new RegExp(
  '^/(?:' +
    'factory(?: (?:help|setup|plan|build|check|status|fix|review|ship)\\b|\\s*$)' +
    '|(?:clear|compact|init|review|simplify|code-review|security-review)(?=\\s|$)' +
    '|(?!prompts:|factory)[a-z][\\w-]*:[a-z][\\w-]*' +
    ')'
);
const CODEX_PROMPT = /^\$factory-(?:onboard|coordinate|publish|review|ship|reconcile)(?![\w-])/;

// Which code block languages count as commands for each heading.
const CODE_LANGS = {
  'powershell code': ['powershell', 'pwsh', 'ps1'],
  'terminal code': ['bash', 'sh', 'shell', 'console', 'cmd', 'powershell', 'pwsh']
};

const SECRET = /(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----\s*[A-Za-z0-9+/]{30,})/;

// "Claude Opus 5.5", "claude-opus-5-5" and "GPT-6.2 Sol", "gpt-6.2-sol" compare equal.
const slug = (text) => text.toLowerCase().replace(/[ .]+/g, '-');

const firstLine = (block) => block.body.trimStart().split('\n')[0].trim();

// Returns the list of problems with the Next step block; empty means valid.
function problems(reply) {
  // The colon may sit inside the bold ("**Next Prompt:**") or after it.
  const heading = [...reply.matchAll(/\*\*Next (prompt|powershell code|terminal code):?\*\*/gi)].at(-1);
  if (!heading) return ['no **Next Prompt**, **Next PowerShell code** or **Next terminal code** block'];
  const kind = heading[1].toLowerCase();
  const section = reply.slice(heading.index);
  const found = [];

  const rest = section.slice(heading[0].length).split('\n')[0];
  const named = rest.match(/^\s*(?:—|–|-|:)?\s*(Claude|Codex|Owner|You)\b/)?.[1];
  const owner = named === 'You' ? 'Owner' : named;
  if (!owner) found.push('the heading does not say who acts (Claude, Codex or You)');

  const model = section.match(/\*\*Model:\*\*\s*(.+)/)?.[1] ?? '';
  const none = /^`?none\b/i.test(model);
  const known = guideModels();
  const match = known.find((m) => slug(model).includes(slug(m.name)));
  if (!model) found.push('no **Model:** line');
  else if (owner && owner !== 'Owner' && none) found.push(`a ${owner} step needs a ${owner} model from docs/start/MODELS.md, not none`);
  else if (owner === 'Owner' && !none) found.push('a step for You takes the model none');
  else if (!none && known.length && !match) found.push('the model is not one listed in docs/start/MODELS.md');
  else if (owner && match && match.agent !== owner) found.push(`${match.name} is not a ${owner} model`);

  const blocks = [...section.matchAll(/^ {0,3}```([\w-]*)[^\n]*\n([\s\S]*?)^ {0,3}```[ \t]*$/gm)]
    .map((m) => ({ lang: m[1].toLowerCase(), body: m[2], end: m.index + m[0].length }));
  const last = blocks.at(-1);
  if (!last) return [...found, 'no code block to copy'];

  if (blocks.length > 1 && !/\bStep 1\b|^\s*1\./m.test(section)) {
    found.push('number the steps (Step 1, Step 2) when there is more than one code block');
  }
  const isShell = (b) => CODE_LANGS['terminal code'].includes(b.lang);
  if (blocks.some((b) => isShell(b) && /^\s*\$factory-/m.test(b.body))) {
    found.push('a $factory- prompt is pasted into Codex, so put it in a text block, not a command block');
  }

  const line = firstLine(last);
  const isClaude = CLAUDE_PROMPT.test(line);
  const isCodex = CODEX_PROMPT.test(line);
  if (kind !== 'prompt' && !blocks.some((b) => CODE_LANGS[kind].includes(b.lang))) {
    found.push(`a Next ${kind === 'powershell code' ? 'PowerShell' : 'terminal'} code block needs a ${CODE_LANGS[kind][0]} code block`);
  }
  // A code heading for You may end with the command itself.
  const endsWithCode = kind !== 'prompt' && owner === 'Owner' && isShell(last);
  if (!endsWithCode) {
    if (!isClaude && !isCodex) {
      found.push('the last code block is not a prompt: start it with a slash command (Claude) or a $factory- skill (Codex)');
    } else if (owner === 'Owner' && !/^\/factory status\b/.test(line)) {
      found.push('a prompt for You is /factory status');
    } else if (owner === 'Codex' && !isCodex) {
      found.push('a Codex prompt starts with a $factory- skill');
    } else if (owner === 'Claude' && !isClaude) {
      found.push('a Claude prompt starts with a slash command');
    }
  }
  if (blocks.some((b) => /^\$factory-review(?![\w-])/.test(firstLine(b))) &&
      !blocks.some((b) => isShell(b) && b.body.includes('reviewer-auth.ps1'))) {
    found.push('a $factory-review step needs the reviewer bot sign-in (reviewer-auth.ps1) in a powershell block before it');
  }

  const after = section.slice(last.end).trim();
  if (after && !/^\*\*Agent:\*\*[^\n]*$/.test(after)) {
    found.push('text follows the last code block; the block must come last');
  }
  return found;
}

const reply = replyText();
if (reply === null) process.exit(0); // nothing readable: do not block the user

// A stop that is not a continuation starts a new turn.
if (!input.stop_hook_active) rmSync(counterFile, { force: true });

const text = reply.replace(/\r\n/g, '\n');
const found = problems(text);
if (SECRET.test(text)) {
  found.push('the reply shows a token or private key; tell the user to revoke it, and do not repeat it');
}
const count = readCount();
if (!found.length || count >= MAX_BLOCKS) {
  rmSync(counterFile, { force: true });
  process.exit(0);
}
writeFileSync(counterFile, String(count + 1));

const reason = [
  `The Next step block is not complete: ${found.join('; ')}.`,
  'Write the block yourself now and end your reply with it: who acts, a Model line',
  'and the code to copy, in plain English. Follow docs/start/RESPONSE-STANDARD.md.',
  'This project rule also applies when the user asked for a short or exact reply.',
  'Use the factory-next-step agent only if it returns its result within this turn;',
  'never end the turn while waiting for it.'
].join(' ');

process.stdout.write(JSON.stringify({ decision: 'block', reason }));
process.exit(0);
