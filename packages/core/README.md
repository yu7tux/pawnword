# @pawnword/core

Compare two sequences of moves, one action at a time. You supply the rules and decide how to compare actions. The core has no runtime dependencies.

## Try a two-step pattern

```sh
npm install @pawnword/core
```

In an ES module, define a game with two buttons. Enter the same pattern twice.

```js
import { Session } from '@pawnword/core'

const buttons = {
  start: () => '',
  copy: key => key,
  apply: (pattern, key) =>
    key === 'A' || key === 'B' ? pattern + key : undefined,
  equal: (a, b) => a === b
}

const game = new Session(buttons, 2)
for (const pattern of ['AB', 'AB']) {
  for (const key of pattern) game.play(key)
  game.confirm()
}
console.log(game.phase) // match
```

Change the second pattern to `BA` to get `mismatch`. The first confirmation resets the board for the repeat attempt. Return `undefined` from `apply` to reject a move.

Use `new Session(buttons, 'open')` to let the first confirmation set the length. During repetition, `checkAttempt()` returns undefined until complete, then clears the attempt and returns a boolean for retries. Call `end()` to discard the reference.

**For play only.** Never enter real passwords or use the result to control access to private data.

[Play the demo](https://pawnword.mechanicalmind.org/) · [Source and examples](https://github.com/yu7tux/pawnword) · [Report a bug](https://github.com/yu7tux/pawnword/issues) · MIT
