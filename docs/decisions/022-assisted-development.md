# 022 — Maintainer review of Codex contributions

Accepted 2026-12-21

The [Founder and Lead Maintainer](../../MAINTAINERS.md) sets scope and decides whether to accept a change. Planning assistance can turn an issue into an implementation brief. Codex can implement that brief, run checks and open a pull request. A separate review checks the result against the issue and reports findings to the maintainer.

## From issue to merge

1. Select an issue. Agree on the expected behavior, acceptance checks and work that should stay out of the pull request.
2. Start a short-lived branch from current `main`. Keep the change focused and preserve unrelated work.
3. Test the proposed revision. Include the commit, environment, commands, results, skipped checks and limitations in the PR. Identify Codex-assisted work.
4. Link the issue. Use a closing keyword only when the PR satisfies the whole issue. Use a reference for partial work.
5. Review the diff and reproduce the relevant checks independently of the implementation session. Report findings against the reviewed commit with a location, impact and way to verify each fix. After corrections, review the updated revision.
6. The Lead Maintainer decides whether to accept the reviewed revision. Record that decision. A tool's recommendation cannot grant approval. If the maintainer is also the PR author, document the review in the PR conversation.
7. After acceptance and passing checks, use squash merge by default. Verify that GitHub closed the intended issue and remove the merged project branch.

## First review

For [issue 6](https://github.com/yu7tux/pawnword/issues/6), reproduce a clean installation, inspect the four workspace entry points and verify the existing offline demo. Walk through one change with the maintainer from its acceptance criterion to the diff and the test evidence. Keep release work separate.

These steps apply to maintainer-led Codex work. The existing [contribution guide](../../CONTRIBUTING.md) and [governance process](../../GOVERNANCE.md) continue to apply to community contributions.
