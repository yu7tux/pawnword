# @pawnword/web

Put an interactive chess memory game on a web page. Visitors can play both sides of a guided opening or create and repeat their own line.

## Add a board

```sh
npm install @pawnword/web
```

In a browser project with an ESM bundler, add this element to your HTML.

```html
<pawnword-board mode="custom" length="4"></pawnword-board>
```

Import the component from your JavaScript entry point after the element exists.

```js
import '@pawnword/web'

const board = document.querySelector('pawnword-board')
board.addEventListener('pawnword-complete', event => {
  console.log(event.detail.result)
})
```

Omit `mode` for the menu. Use `guided` for the Giuoco Piano or `custom` for a memory challenge. The length counts moves by both players, one at a time. Set attributes before connecting the element.

The completion event reports `welcome`, `match` or `mismatch`. Removing the element ends its session.

The standalone login demo builds on the exported `ChessBoard` view. Its optional statistics belong to the demo wrapper. The npm element keeps the modes and event above.

**For play only.** Never enter real passwords or use the result to control access to private data.

[Play the demo](https://pawnword.mechanicalmind.org/) · [Source and examples](https://github.com/yu7tux/pawnword) · [Report a bug](https://github.com/yu7tux/pawnword/issues) · MIT
