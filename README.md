# Pawnword ♞

**Your password is your opening.**

Play both sides of the Giuoco Piano to reveal a welcome message. A visitor who has never played chess can choose **Forgot your opening?** and follow the highlighted squares.

This is a toy for public demos. Anyone can read or skip the sequence. Keep private data, accounts and permissions entirely outside the board.

## Try it locally

Use Node.js 22 or 24 from the repository root. There are no packages to install.

```sh
node --test
node build.js
```

Open the resulting `index.html` in a browser. It works offline. Repeat the build after editing files under `src/`. The generated page stays out of Git.

| Turn | White | Black |
| --- | --- | --- |
| 1 | e2 → e4 | e7 → e5 |
| 2 | g1 → f3 | b8 → c6 |
| 3 | f1 → c4 | f8 → c5 |

Drag a piece or choose its start and end squares. With the keyboard, Tab into the board, use arrows to move focus and press Enter to select. Escape clears a selection. Undo takes back the last accepted move by one side, even after completion. A different line leaves the last accepted position intact.

## Scope

This prototype plays one scripted line. It has no chess engine, server, user accounts, analytics or persistent state. The SVG pieces are drawn in the source. The demo ends at a welcome message.

See [Contributing](CONTRIBUTING.md) for checks and review criteria. Report sensitive issues as described in [Security](SECURITY.md).
