# @pawnword/chess

Play both colors in a standard chess opening and try to repeat every move in order. Two lines that end in the same position can still produce a mismatch.

## Play a move

```sh
npm install @pawnword/chess
```

```js
import { ChessSession, parseMove } from '@pawnword/chess'

const game = new ChessSession('custom', 4)
const move = parseMove('e2e4')
if (move && game.play(move)) console.log(game.position.turn) // Black
game.end()
```

The length counts individual moves by either player. Use `parseMove` for coordinates such as `e2e4` or a promotion such as `b7a8n`. The session checks legality. Choose `new ChessSession('guided')` for a six-move introduction with hints.

## Why move order matters

These two lines develop the same four knights in a different order and end in the same position:

```js
import { ChessSession, parseMove } from '@pawnword/chess'

const lineA = ['g1f3', 'g8f6', 'b1c3', 'b8c6']
const lineB = ['b1c3', 'g8f6', 'g1f3', 'b8c6']

function enter(game, line) {
  for (const text of line) if (!game.play(parseMove(text))) throw new Error(`${text} was refused`)
  const { fen } = game.position // confirm() resets the position
  game.confirm()
  return fen
}

function compare(first, repeat) {
  const game = new ChessSession('custom', 4)
  const sameFen = enter(game, first) === enter(game, repeat)
  console.log(`same FEN: ${sameFen}, phase: ${game.phase}`)
}

compare(lineA, lineB) // same FEN: true, phase: mismatch
compare(lineA, lineA) // same FEN: true, phase: match
```

The session compares the moves in order, not the final position, so only repeating line A exactly gives `match`.

For a ready-made board, see [@pawnword/web](https://www.npmjs.com/package/@pawnword/web).

For player-selected lengths use `new ChessSession('custom', 'open')`. The first `confirm()` fixes the length. Call `checkAttempt()` to compare a complete repeat and clear just the attempt, or `confirm()` for a terminal result. `legalMoves(game.position, 'e2')` lists legal choices. Call `end()` to discard the line.

**For play only.** Never enter real passwords or use the result to control access to private data.

[Play the demo](https://pawnword.mechanicalmind.org/) · [Source and examples](https://github.com/yu7tux/pawnword) · [Report a bug](https://github.com/yu7tux/pawnword/issues) · MIT
