# Pawnword ♞

**Why type your password when you can play it?**

Play both sides of a chess opening. Then try to reproduce it from memory. Even two openings that end on the same board can be different Pawnwords.

[Try it locally](#try-it-locally) · [Demo address for launch](https://pawnword.mechanicalmind.org/) · [0.1.0 release notes](docs/release-0.1.0.md)

**Just for fun.** This game protects no data and has no accounts. Anyone can skip the board. Never use real passwords. Moves stay in the current session. The CLI uses a plain terminal, so input may remain visible in scrollback.

![The guided board highlights six Giuoco Piano moves for White and Black, then welcomes the player.](docs/opening.gif)

## Try it locally

Use Node.js 22 or 24 and pnpm 10.34.10. From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run preview
```

Visit [localhost](http://127.0.0.1:4173/) or open the generated **pawnword.html** directly, even offline. The hosted demo and registry packages await launch approval.

**Try Pawnword** follows the Giuoco Piano. The gold squares show the next move.

| Turn | White | Black |
| --- | --- | --- |
| 1 | e2 → e4 | e7 → e5 |
| 2 | g1 → f3 | b8 → c6 |
| 3 | f1 → c4 | f8 → c5 |

**Create your own Pawnword** accepts six legal moves by default. Select a piece and destination with a click or tap. With a keyboard, use arrows, Enter or Space, and Escape to cancel. Choose a piece when promoting. Confirm to return to a fresh board. Repeat and confirm to see the result. Undo, Redo and Reset act on the current entry only. Start over or reload to end the session.

## CLI

```sh
node packages/cli/bin.js
node packages/cli/bin.js custom --length 4
node packages/cli/bin.js --help
```

Enter one move per line, such as `e2e4`. Append `q`, `r`, `b` or `n` for promotion, e.g. `b7a8n`. Type `undo`, `redo`, `reset`, `confirm`, `help` or `exit`. In guided mode the sixth move completes the opening automatically.

## Use the packages

For the candidate, run this in a fresh npm project next to a folder named `packs` containing the four [local archives](docs/workspace.md#check-the-packed-files).

```sh
npm install ../packs/pawnword-core-0.1.0.tgz ../packs/pawnword-chess-0.1.0.tgz ../packs/pawnword-web-0.1.0.tgz ../packs/pawnword-cli-0.1.0.tgz
npm exec --offline -- pawnword guided
```

After publication the equivalent registry install will be `npm install @pawnword/core@0.1.0 @pawnword/chess@0.1.0 @pawnword/web@0.1.0 @pawnword/cli@0.1.0`. Install just the packages your app uses. Each ships ESM and TypeScript declarations.

### Web Component

In a browser project with an ESM bundler, add the element to your HTML and import the module from your JavaScript entry.

```html
<pawnword-board mode="custom" length="4"></pawnword-board>
```

```js
import '@pawnword/web'

document.querySelector('pawnword-board').addEventListener('pawnword-complete', event => {
  console.log(event.detail.result)
})
```

Set attributes before connecting. Omit `mode` for the menu, use `guided` for the six public moves or `custom` for your own opening. A positive safe integer `length` counts individual half-moves and defaults to six. The bubbling event exposes only `welcome`, `match` or `mismatch`. Detaching the element ends its session.

### Chess without a browser

```js
import { ChessSession, parseMove } from '@pawnword/chess'

const game = new ChessSession('custom', 4)
const move = parseMove('e2e4')
if (move && game.play(move)) console.log(game.position.turn) // Black
game.end()
```

The [consumer example](tools/consumer.mjs) also exercises the generic core without chess rules. See the [workspace guide](docs/workspace.md) for package boundaries, tests and the original prototype.

## Contribute

Browse [good first issues](https://github.com/yu7tux/pawnword/labels/good%20first%20issue), then read [Contributing](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). See the [roadmap](ROADMAP.md), [changelog](CHANGELOG.md), [governance](GOVERNANCE.md) and [maintainers](MAINTAINERS.md). Report sensitive problems [privately](SECURITY.md).

[MIT](LICENSE) · Copyright (c) 2026 Aleksandar Bakalov. Keep [third-party notices](THIRD_PARTY_NOTICES) with the game.
