# Pawnword ♞

**Why type your password when you can play it?**

Play both sides of a chess opening. Then try to reproduce it from memory. Even two openings that end on the same board can be different Pawnwords.

[Play in your browser](https://pawnword.mechanicalmind.org/) · [Install from npm](#use-the-packages) · [Try it locally](#try-it-locally) · [0.1.0 release notes](docs/release-0.1.0.md)

**Just for fun.** This game protects no data and has no accounts. Anyone can skip the board. Never use real passwords. Moves stay in the current session. The CLI uses a plain terminal, so input may remain visible in scrollback.

![Save six moves, compare their possible combinations and repeat them to unlock the demo.](docs/opening.gif)

## Try it locally

Use Node.js 22 or 24 and pnpm 10.34.10. From the repository root run

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run preview
```

Visit [localhost](http://127.0.0.1:4173/) or open the generated **pawnword.html** directly, even offline. You can also download [pawnword.html from the 0.1.0 release](https://github.com/yu7tux/pawnword/releases/download/v0.1.0/pawnword.html) and open it without Node.js.

**Create your Pawnword** starts with White. Play both sides by clicking, tapping or dragging. Use the arrow keys, Enter or Space to select, and Escape to cancel. Choose a piece when promoting. Each dot represents one turn by either side. The eye shows only your current entry.

**Save Pawnword** becomes available after one legal move. Save whenever you like. Play the same moves on the fresh board, then select **Log in**. Undo, Redo and Clear board affect only the current entry. You can retry or log out and play again. Choose **Forgot your Pawnword?** and confirm to start over. Reloading clears everything.

Choose the board above the login grid. Your pointer and finger movements may still be visible to others. Masking does not change entropy.

| Login view | How to play |
| --- | --- |
| **Blindfold** | The default after saving and logging out. Tap or click from and to. Pieces stay in the starting position. A dot appears for each legal move. |
| **Visible** | Watch pieces move, drag or select squares and use Show or Hide for the current attempt. Switching between Visible and Blindfold keeps completed moves and clears selection and notation visibility. |
| **Empty board** | Enter pairs of squares on a blank grid. Clear board and Log in remain available. Log in checks the entire entry and asks for promotion choices if needed. Switching into or out of this view clears the attempt. |

**Guide me through an example** shows the six moves of the Giuoco Piano in gold. Save the line, then repeat it without hints. In chess notation N stands for knight, as in Nf3 from g1 to f3.

| Turn | White | Black |
| --- | --- | --- |
| 1 | e2 → e4 | e7 → e5 |
| 2 | g1 → f3 | b8 → c6 |
| 3 | f1 → c4 | f8 → c5 |

**Your Pawnword complexity** compares counts for freely chosen lines of 1–15 moves with a fixed arrangement of letters and digits. Maximum entropy assumes equally likely sequences. Familiar openings can be easier to guess. The guided moves are public. Copy stats shares counts and the format only. Longer lines work without statistics. [How the demo works](docs/decisions/018-interactive-demo.md)

## CLI

```sh
npm install @pawnword/cli@0.1.0
npm exec -- pawnword guided
npm exec -- pawnword custom --length 4
npm exec -- pawnword --help
```

Enter one move per line, such as `e2e4`. Append `q`, `r`, `b` or `n` for promotion, e.g. `b7a8n`. Type `undo`, `redo`, `reset`, `confirm`, `help` or `exit`. In guided mode the sixth move completes the opening automatically.

## Use the packages

Use Node.js 22 or 24. Install just the packages your project uses. Each ships ES modules and TypeScript declarations.

```sh
npm install @pawnword/core@0.1.0 @pawnword/chess@0.1.0 @pawnword/web@0.1.0 @pawnword/cli@0.1.0
```

- [@pawnword/core](https://www.npmjs.com/package/@pawnword/core) compares two sequences using your own rules.
- [@pawnword/chess](https://www.npmjs.com/package/@pawnword/chess) adds standard move legality and chess sessions.
- [@pawnword/web](https://www.npmjs.com/package/@pawnword/web) registers the board element.
- [@pawnword/cli](https://www.npmjs.com/package/@pawnword/cli) provides the terminal game.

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
