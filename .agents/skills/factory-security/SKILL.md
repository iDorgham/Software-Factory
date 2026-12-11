---
name: factory-security
description: Audit repository security, exposed API keys/secrets, branch protection, GitHub Actions permissions, and .factory/policy.yaml settings.
---

# factory-security

**Owner:** `factory_security` (read-only auditor, callable by `/factory check`, `factory-onboard`, `factory-review`, `factory-ship`)

## When to use
- Before pushing or merging a PR (`/factory check`).
- During repository onboarding (`factory-onboard`) or when reviewing GitHub Actions and repository settings.

## Inputs
- Repository working tree, staged/changed files, `.factory/policy.yaml` (or `docs/automation/factory.policy.yaml`), and GitHub repository settings/branch protection state (when available).

## Steps
1. **Secret & API Key Scan**: Scan staged or changed files for common secret patterns (API keys, tokens, private keys, `.env` files). Never print secret values in output; report file path and line number only.
2. **Kit & Link Check**: Run `node scripts/check-kit.mjs` when kit files are present.
3. **Branch Protection & Settings Check**: Verify default branch protection, required status checks, and least-privilege GitHub Actions `permissions` (`contents: read` by default).
4. **Actionable Suggestions**: Output concrete, prioritized security & settings recommendations.

## Outputs

Follow [the factory response standard](../../../docs/start/RESPONSE-STANDARD.md) in the user-facing reply.
- Security & settings audit report (pass/warn/fail per check).
- Exact remediation steps for any exposed secret, missing branch protection, or overly broad permission.
- **Agent Attribution**.

## Must not change
- Never commit, push, approve, merge, or modify repository settings directly without explicit owner authorization.
