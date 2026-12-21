# Pawnword 0.1.0 release notes

**Candidate awaiting approval**

Play a classic opening or create one from scratch. Play both colors, confirm your moves and repeat them from memory. A different legal move stays in play until you confirm. Even identical final positions can tell two different stories.

- Try the [offline build](../README.md#try-it-locally) with a keyboard, mouse or touch screen. The guided Giuoco Piano takes six half-moves.
- Play in a terminal with coordinate notation. Undo, redo or reset the current entry. Use a promotion suffix to choose a queen, rook, bishop or knight.
- Integrate the [Web Component](../README.md#web-component) or use the shared chess session without a browser. The only comparison mode in this release is SEQUENCE.

This is a local memory game. Keep accounts, actual passwords and access decisions outside it. No moves are sent to a server. Standard chess is the only ruleset.

| Proposed npm package | Version | Entry |
| --- | --- | --- |
| @pawnword/core | 0.1.0 | Session |
| @pawnword/chess | 0.1.0 | ChessSession and parseMove |
| @pawnword/web | 0.1.0 | pawnword-board registration |
| @pawnword/cli | 0.1.0 | pawnword executable |

Use Node.js 22 or 24. See [local verification](workspace.md) and the [release candidate PR](https://github.com/yu7tux/pawnword/pull/23) for the tested revision and platform matrix. macOS, physical touch and assistive technology with a human operator remain unverified.

[Contribute](../CONTRIBUTING.md) · [Changelog](../CHANGELOG.md) · [MIT](../LICENSE) · [Third-party notices](../THIRD_PARTY_NOTICES)
