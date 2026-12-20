# 015 — GitHub Flow and private CI

Accepted 2026-12-21 · Runner activation pending

Keep one long-lived branch, `main`, in working order. Changes from maintainers also go through a pull request. External contributors work from forks.

1. Start a short-lived branch from current main. Examples include `feature/chess960`, `fix/invalid-castling`, `docs/plugin-guide`, `refactor/input-engine`, `test/swap-direction` and `chore/update-dependencies`.
2. Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). Use a descriptive PR title suitable for the squash commit, such as `feat(chess): support Chess960 starting positions`.
3. Follow [Governance](../../GOVERNANCE.md) for scope and RFC review. Link the issue when applicable. Describe what changed and how the change was checked.
4. Require passing automated tests and review before merging. While there is only one maintainer, a documented self-review is sufficient for that maintainer's own changes. A skipped or queued job is not a passing test. Until remote checks are operational, run the automated checks locally and record the result against the reviewed revision.
5. Squash and merge by default. Delete the merged project branch. Leave contributors' forks under their control.

## Private CI

Use a [dedicated self-hosted runner](../private-ci.md) on owner-controlled hardware during private development. No paid hosted fallback. Revisit runner access before adding collaborators or making the repository public. Never route untrusted fork code to a personal machine.

These are project rules. This document does not configure GitHub branch protections, change repository settings or enable a runner.
