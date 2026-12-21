# Pawnword 0.1.0 release notes

[Play in your browser](https://pawnword.mechanicalmind.org/) · [Download the offline game](https://github.com/yu7tux/pawnword/releases/download/v0.1.0/pawnword.html) · [Install from npm](../README.md#use-the-packages)

Create your Pawnword by playing both colors. Save after one move or keep playing. Repeat the line from memory to log in, retry after a miss or log out and play again. A different legal move stays in play until you confirm. Even identical final positions can tell two different stories.

- Try the [offline build](../README.md#try-it-locally) with a keyboard, mouse or touch screen. The guided Giuoco Piano takes six half-moves. Save it and repeat without hints.
- Log in using Blindfold, Visible or Empty board. Blindfold keeps pieces in place. Empty board defers checks until Log in. Someone nearby may still see where you point or tap.
- Compare the number of possible sequences with a fixed password format for the first 15 freely chosen moves. Maximum entropy assumes equally likely sequences. Copy stats omits the moves.
- Play in a terminal with coordinate notation. Undo, redo or reset the current entry. Use a promotion suffix to choose a queen, rook, bishop or knight.
- Integrate the [Web Component](../README.md#web-component) or use the shared chess session without a browser. The only comparison mode in this release is SEQUENCE.

**For play only.** This memory game has no accounts and protects no data. Never enter real passwords. No moves are sent to a server. Standard chess is the only ruleset.

| npm package | Version | Entry |
| --- | --- | --- |
| [@pawnword/core](https://www.npmjs.com/package/@pawnword/core/v/0.1.0) | 0.1.0 | Session |
| [@pawnword/chess](https://www.npmjs.com/package/@pawnword/chess/v/0.1.0) | 0.1.0 | ChessSession and parseMove |
| [@pawnword/web](https://www.npmjs.com/package/@pawnword/web/v/0.1.0) | 0.1.0 | ChessBoard and pawnword-board registration |
| [@pawnword/cli](https://www.npmjs.com/package/@pawnword/cli/v/0.1.0) | 0.1.0 | pawnword executable |

Use Node.js 22 or 24. See the [workspace guide](workspace.md) to reproduce the checks. The 0.1.0 release candidate was tested on Windows with Chromium. macOS, physical touch and human screen reader testing remain unverified.

[Contribute](../CONTRIBUTING.md) · [Changelog](../CHANGELOG.md) · [MIT](../LICENSE) · [Third-party notices](../THIRD_PARTY_NOTICES)
