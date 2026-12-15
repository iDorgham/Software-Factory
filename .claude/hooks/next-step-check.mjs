#!/usr/bin/env node
// Stop hook for this project. Every reply must carry the Next Prompt section
// defined in docs/start/RESPONSE-STANDARD.md. If the final reply lacks it,
// block the stop once and ask Claude to add it through the factory-next-step agent.
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');

// Already continued once because of this hook: never loop.
if (input.stop_hook_active) process.exit(0);

let lines;
try {
  lines = readFileSync(input.transcript_path, 'utf8').split(/\r?\n/).filter(Boolean);
} catch {
  process.exit(0); // unreadable transcript: do not block the user
}

// Collect assistant text after the last user entry (the current turn).
let turnText = '';
for (const line of lines) {
  let entry;
  try {
    entry = JSON.parse(line);
  } catch {
    continue;
  }
  if (entry.type === 'user') {
    turnText = '';
  } else if (entry.type === 'assistant') {
    const content = entry.message?.content;
    if (typeof content === 'string') turnText += content + '\n';
    else if (Array.isArray(content)) {
      for (const block of content) {
        if (block.type === 'text') turnText += block.text + '\n';
      }
    }
  }
}

// Judge only what follows the last Next Prompt heading.
const at = turnText.lastIndexOf('**Next Prompt**');
const section = at < 0 ? '' : turnText.slice(at);
const hasBlock =
  /\*\*Model:\*\*/.test(section) && /```[^\n]*\n\s*\/[a-z]/i.test(section);

if (hasBlock) process.exit(0);

const reason = [
  'This reply has no complete Next Prompt section. Before finishing, add it.',
  'Delegate it to the factory-next-step agent (Agent tool, subagent_type "factory-next-step"),',
  'giving it the user\'s last request and your answer in one paragraph.',
  'Append what it returns unchanged: the owner, a Model line and a code block',
  'starting with a slash command. Follow docs/start/RESPONSE-STANDARD.md.'
].join(' ');

process.stdout.write(JSON.stringify({ decision: 'block', reason }));
process.exit(0);
