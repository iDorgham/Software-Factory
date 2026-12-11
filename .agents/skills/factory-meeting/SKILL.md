---
name: factory-meeting
description: Run a plain-language brainstorming or planning meeting, collecting all questions locally in one batch to save tokens, and hand off a clear summary to factory-plan.
---

# factory-meeting

**Owner:** `factory_facilitator` (Claude or T3 Code)

## When to use
- The user wants to brainstorm an idea, clarify a goal, or prepare for planning before technical tasks are created.
- Requirements are ambiguous, non-technical, or need stakeholder alignment.

## Inputs
- User's initial idea, problem statement, or meeting topic.
- Existing repository context (if any) from `README.md` or `PRODUCT.md`.

## Steps
1. **Plain-Language Framing**: Avoid developer jargon. Speak in clear, everyday language that founders, designers, and developers all understand.
2. **Local Batching (Token-Efficient)**: Instead of multi-turn back-and-forth Q&A, collect all discovery questions into **one structured local checklist** (covering: *Who is this for?*, *What problem does it solve?*, *Must-haves vs. Nice-to-haves*, *How do we know it succeeded?*, *Any constraints or deadlines?*).
3. **3-Line Executive Summary**: Once answered, produce a crisp 3-line summary:
   - **Who it's for:** ...
   - **Problem solved:** ...
   - **Success looks like:** ...
4. **Handoff**: Hand off the approved summary to [factory-plan](../factory-plan/SKILL.md) to create the spec, design, and task files.

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.
- Single-batch plain-language questionnaire (if answers are needed).
- 3-Line Executive Summary + agreed scope ready for `factory-plan`.
- **Agent Attribution**.

## Must not change
- Product code, branches, Linear issues, or GitHub PRs.
