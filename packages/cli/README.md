# @pawnword/cli

Play a chess opening from a plain terminal. Type one move per line and play both colors.

## Play your first game

```sh
npm install @pawnword/cli
npm exec -- pawnword guided
```

Enter the six moves below one at a time. The last move completes the Giuoco Piano introduction.

```text
e2e4
e7e5
g1f3
b8c6
f1c4
f8c5
```

## Try your own line

```sh
npm exec -- pawnword custom --length 4
```

Enter four legal moves, type `confirm`, repeat the sequence and type `confirm` again. Use `undo`, `redo`, `reset`, `help` or `exit`. For a promotion, add the piece letter as in `b7a8n`.

Terminal input can remain visible in scrollback.

**For play only.** Never enter real passwords or use the result to control access to private data.

[Play the demo](https://pawnword.mechanicalmind.org/) · [Source and examples](https://github.com/yu7tux/pawnword) · [Report a bug](https://github.com/yu7tux/pawnword/issues) · MIT
