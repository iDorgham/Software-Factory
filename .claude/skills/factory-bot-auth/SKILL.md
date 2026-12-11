---
name: factory-bot-auth
description: Authenticate a GitHub App bot such as factory-reviewer-idorgham[bot] with a short-lived installation token, using a local private key kept out of git. Use whenever the user mentions a bot token, a GitHub App key or .pem, reviewer bot authentication, GH_TOKEN for a bot, moving or ignoring a key file, or wants another bot (in this project or another) authorized.
---

Read and follow [the shared factory-bot-auth skill](../../../.agents/skills/factory-bot-auth/SKILL.md). Resolve references in that skill relative to its own directory. Keep the project's authorization and role boundaries in force: Claude sets up and runs authentication only, and does not post reviews, approvals or evidence with a bot token.
