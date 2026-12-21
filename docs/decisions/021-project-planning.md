# 021 — Planning work on GitHub

Accepted 2026-12-21

Use Issues for specific work and milestones for releases. A useful issue explains the user need, gives observable acceptance criteria and links its prerequisites. A milestone identifies a release goal. Individual packages still follow [independent versioning](013-packages.md).

## First release

Start with [milestone 0.1.0](https://github.com/yu7tux/pawnword/milestone/1). No due date has been set.

| Work | Issues |
| --- | --- |
| Start here | [Workspace](https://github.com/yu7tux/pawnword/issues/6), then [core](https://github.com/yu7tux/pawnword/issues/7), [Chess](https://github.com/yu7tux/pawnword/issues/8) and [local sessions](https://github.com/yu7tux/pawnword/issues/9) |
| Parallel interfaces | [Web Component](https://github.com/yu7tux/pawnword/issues/10) and [text CLI](https://github.com/yu7tux/pawnword/issues/11) |
| Demo and tests | [Interactive site](https://github.com/yu7tux/pawnword/issues/12) and [cross-platform checks](https://github.com/yu7tux/pawnword/issues/13) |
| Distribution | [Dependency checks](https://github.com/yu7tux/pawnword/issues/14) can start after the workspace. Verify [local npm packages](https://github.com/yu7tux/pawnword/issues/15) before publication. |
| Public launch | [Documentation and onboarding](https://github.com/yu7tux/pawnword/issues/16), then the [release checklist](https://github.com/yu7tux/pawnword/issues/17) |

Leave optional [starter issues](https://github.com/yu7tux/pawnword/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) available to contributors outside the milestone. Each should fit one small pull request and include a way to check the result.

## Triage and review

Choose one priority. P0 blocks the release. P1 is important for the planned release. P2 is desirable and P3 is optional. Use `needs discussion` for unresolved questions, `blocked` for a specific obstacle and `breaking change` for incompatible changes. Explain blockers and link the work that will remove them. Use `help wanted` to invite contributions and `good first issue` for an approachable first task.

The GitHub Projects board will use these columns.

| Column | When to move an item here |
| --- | --- |
| Backlog | A task has been proposed. |
| Ready | Scope and acceptance checks are clear and prerequisites are met. |
| In Progress | Someone has started the work. |
| In Review | A linked pull request is ready for review. |
| Done | The agreed outcome has been verified and the issue closed. |

Use Discussions for open questions once available. Follow [Governance](../../GOVERNANCE.md) for major proposals and [Security](../../SECURITY.md) for sensitive reports. Link focused pull requests to the issues they address. Publish release notes through GitHub Releases and close the milestone after verifying the release.
