# Pawnword ♞

**Why type your password when you can play it?**

## Try the chess prototype

Play both sides of the Giuoco Piano to reveal a welcome message. A visitor who has never played chess can choose **Forgot your opening?** and follow the highlighted squares.

This is a toy for public demos. Anyone can read or skip the sequence. Keep private data, accounts and permissions entirely outside the board.

## Try it locally

Use Node.js 22 or 24 from the repository root. The prototype needs no package installation.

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

Drag a piece or choose its start and end squares. With the keyboard, Tab into the board, use arrows to move focus and press Enter to select. Escape clears a selection. A different line leaves the last accepted position intact.

## Scope

This prototype plays one scripted line. It has no chess engine, server, user accounts, analytics or persistent state. The SVG pieces are drawn in the source. The demo ends at a welcome message.

## Planned library

Pawnword will let an application install just the input games it wants. Chess comes first, with [Chess960 and optional move validation](docs/decisions/003-input.md). Go comes next to test whether the same core can handle placing a stone as easily as moving a piece.

The first release is planned to include a Web Component and a text CLI for Linux, Windows and macOS. An interactive terminal board will follow. The current checkout contains the browser prototype only.

- [Game plugins and the shared core](docs/decisions/007-plugins.md)
- [Visual privacy options](docs/decisions/011-visual-privacy.md)
- [Web and terminal release plan](docs/decisions/012-interfaces.md)
- [Monorepo and package plan](docs/decisions/013-packages.md)
- [Ideas for future plugins](IDEAS.md)

## Contributing and project decisions

To check the four private TypeScript packages and the offline prototype together, use pnpm 10.34.10 from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm run check
```

The [workspace guide](docs/workspace.md) covers setup, individual checks and tested versions. The packages have empty entry points while the browser demo remains the only runnable application.

- Start with the [roadmap](ROADMAP.md) and [changelog](CHANGELOG.md) to see what is planned and what works today.
- Read [Contributing](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) before submitting a change.
- See [Governance](GOVERNANCE.md) and [Maintainers](MAINTAINERS.md) for responsibilities and how to propose a major change.
- Follow [Security](SECURITY.md) for sensitive reports.

## License

[MIT](LICENSE) · Copyright (c) 2026 Aleksandar Bakalov.

The standalone HTML includes the license in a comment. Keep it when redistributing the file.
