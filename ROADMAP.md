# Pawnword roadmap

The [changelog](CHANGELOG.md) records what has landed. [Decision 017](docs/decisions/017-release-strategy.md) sets project milestones without calendar deadlines. Each [package](docs/decisions/013-packages.md) has its own version.

## Available on main

The browser prototype plays one public chess opening. It includes hints, keyboard input, pointer controls, reset and a welcome screen. It builds into one offline HTML file.

## 0.1.0 — First public release

A visitor can choose a chess sequence, repeat it and see whether it matches. The existing opening remains a guided example for newcomers.

- Build the shared core and standard Chess plugin in a strict TypeScript monorepo using pnpm workspaces.
- Deliver a Web Component and a [text CLI](docs/decisions/012-interfaces.md) targeting Linux, Windows and macOS.
- Support enrollment and repeat entry using [SEQUENCE](docs/decisions/008-input-comparison.md). Check that the same actions produce the same result in both interfaces.
- Test a matching sequence, a different legal sequence, invalid input, reset and completion. Document the platforms tested and any limitations.
- Prepare the [public launch checklist](docs/decisions/017-release-strategy.md#public-launch-checklist), including an interactive demo and small tasks for new contributors.

## Next priority after 0.1.0 — Private Board

Private Board is the adopted priority for the next iteration. The computer shows a single-use QR code and session status. The phone shows the board and receives the moves. The player checks which session they are confirming on the phone. The computer never receives the move sequence.

Before implementation, specify how to bind confirmation to that session, verify it independently, expire or cancel requests, handle disconnections and prevent replay. An arbitrary client message cannot prove a login. The local 0.1.0 demo includes no phone pairing or QR control.

## Later milestones

| Milestone | Goal |
| --- | --- |
| 0.2.0 | [Chess960](docs/decisions/003-input.md), [free movement and swaps](docs/decisions/004-free-movement.md), advanced configuration |
| 0.3.0 | Go as the second official game and an interactive terminal board (TUI) |
| 0.4.0 | Public plugin SDK, compatibility tests and an example plugin developed outside the monorepo |
| 0.5.0 | Themes, [visual privacy settings](docs/decisions/011-visual-privacy.md), STATE and HYBRID comparison |
| 1.0.0 | Stable public API, documented compatibility and verified release criteria |

[Input length](docs/decisions/009-input-length.md) and [editing controls](docs/decisions/010-input-controls.md) describe the intended behavior. Their detailed rollout remains open. Standalone executables and [other games](IDEAS.md) remain ideas. See [Contributing](CONTRIBUTING.md) to propose a change.
