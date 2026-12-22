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

## Position Mode (P2)

Can players remember a picture more easily than a sequence of moves? The first proposed experiment starts with an empty board. Place four pieces, confirm the layout, then recreate it from memory in any order. Repeated pieces and positions that are impossible in a chess game are welcome. Only the squares, piece types and colors need to match.

Compare recall immediately and after a delay with the existing sequence game. Contributors can suggest accessible controls and ways to test recall in [RFC #37](https://github.com/yu7tux/pawnword/issues/37). The proposal is open for discussion and has no target release.

## Android and iOS

Private Board remains the next priority. The priorities below guide exploration. No mobile release has a version or date yet. The [current demo](docs/decisions/018-interactive-demo.md) is a memory game. Use made-up moves and test accounts only.

### Pawnword Vault — mobile password manager (P2)

Could someone use a familiar chessboard to open a password manager and sign in to an existing app? The goal is to work with apps and websites that already support autofill, without asking them to understand chess moves.

1. On a sign-in form, the user chooses Pawnword Vault from the phone’s autofill options.
2. Vault shows the requesting app or website and the matching account. The user plays a short sequence on the phone. A separate experiment could use [Position Mode](#position-mode-p2) at vault unlock.
3. The user confirms with the device’s authentication prompt. Only the selected credential goes to the intended destination. The moves stay on the phone.

Start with a local vault of fictitious accounts. Test the flow with [Android Credential Manager](https://developer.android.com/identity/sign-in/credential-provider) and an [iOS AutoFill credential provider extension](https://developer.apple.com/documentation/authenticationservices/ascredentialproviderviewcontroller/). Check that cancelling, switching apps or encountering an unfamiliar destination leaves the form empty. Compare completion time, errors and recall with ordinary autofill.

Matching a sequence or position alone must never release credentials. Use the platform to protect vault keys independently of the moves. Before considering real accounts, document the threat model, platform-backed key storage, destination checks, recovery and device loss in a [public RFC](GOVERNANCE.md#choosing-the-right-process). Require an independent security review before handling real credentials.

### Other mobile work

| Project | Priority | First experiment |
| --- | --- | --- |
| Pawnword Mobile | P1 | Build an offline Android and iOS prototype using the existing core and chess packages. Evaluate Capacitor for reusing the web board. Test touch input, accessibility and resuming after an interruption on both platforms. |
| Private Board | P1 | Use the phone as the board for the desktop QR flow described above. With a test session, check that the phone identifies the right computer and that an expired or cancelled request cannot complete. |
| Pawnword SDK | P2 | Embed the board in a sample app on each platform. Let the host handle completion and cancellation without receiving the move history. Keep authentication decisions with the host. |
| Pawnword OS | P3 | Explore a chess lock screen on an Android Open Source Project (AOSP) emulator as a separate research project. The mobile apps leave the system lock screen unchanged. |

## Later milestones

| Milestone | Goal |
| --- | --- |
| 0.2.0 | [Chess960](docs/decisions/003-input.md), [free movement and swaps](docs/decisions/004-free-movement.md), advanced configuration |
| 0.3.0 | Go as the second official game and an interactive terminal board (TUI) |
| 0.4.0 | Public plugin SDK, compatibility tests and an example plugin developed outside the monorepo |
| 0.5.0 | Themes, [visual privacy settings](docs/decisions/011-visual-privacy.md), STATE and HYBRID comparison |
| 1.0.0 | Stable public API, documented compatibility and verified release criteria |

[Input length](docs/decisions/009-input-length.md) and [editing controls](docs/decisions/010-input-controls.md) describe the intended behavior. Their detailed rollout remains open. Standalone executables and [other games](IDEAS.md) remain ideas. See [Contributing](CONTRIBUTING.md) to propose a change.
