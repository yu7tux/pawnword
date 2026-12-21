# 019 — Standard chess rules and licensing

Accepted 2026-12-21 · Implementation pending

Use [chess.js](https://github.com/jhlywa/chess.js/tree/v1.4.0) behind a private adapter in the [Chess package](013-packages.md). The review covers version 1.4.0. The current scripted prototype has no engine dependency.

## Responsibilities

- The adapter asks chess.js to validate and apply standard chess moves, including castling, en passant and promotion. It translates accepted moves and errors into Pawnword's own types. No engine objects, exceptions or imports appear in public contracts.
- Pawnword owns [sequence comparison](008-input-comparison.md), input handling and rendering. Web and CLI use the same plugin. The core and other games can run without chess.js.
- [Free movement and swaps](004-free-movement.md) use Pawnword's own rules. An illegal standard move must never trigger an automatic switch to free movement.
- [Chess960](003-input.md) will use a separate adapter with explicit support for its castling rules. Review any new dependency separately before adoption.

## Distribution

Pawnword's own code keeps its [MIT license](../../LICENSE). The upstream [package manifest](https://github.com/jhlywa/chess.js/blob/v1.4.0/package.json) identifies chess.js as BSD-2-Clause. Its [license](https://github.com/jhlywa/chess.js/blob/v1.4.0/LICENSE) permits use, modification and redistribution, including commercial distribution. Keep each component's terms with its code.

| Delivery | What to check |
| --- | --- |
| npm dependency installed separately | Declare chess.js in the Chess package. Verify the resolved package includes its license. |
| Copied or modified upstream source | Retain the original copyright, both conditions and the full disclaimer in the source. |
| Bundled web, CLI or npm distribution | Preserve the full upstream notice in the bundle or ship it in accompanying materials. For a single offline HTML file, embed it so the file remains self-contained. |

## Acceptance checks

1. Run standard castling, en passant and promotion cases through the adapter. Verify that rejecting an illegal move leaves the board, side to move and action count unchanged.
2. Build a host without Chess and inspect public type declarations for any leaked engine dependency.
3. Before shipping, check the license in the exact resolved version and compare its complete notice with the final distributed files after bundling and minification. Inspect the packed npm archive and the installed package separately. Repeat the review when upgrading or replacing the engine.
