# 018 — Interactive demo for the web and text CLI

Accepted 2026-12-21 · Implementation pending

The 0.1.0 demo offers the same two choices in the browser and in the [text CLI](012-interfaces.md). One visitor plays both sides. The session runs locally without an account or a server. Keep entries in memory for the current session only. Reloading the page or exiting the CLI discards them. Use the demo for play and learning. Keep real credentials and access decisions outside it.

## Try Pawnword

Reuse the [prototype opening](../../README.md#try-it-locally). Guide the visitor through the Giuoco Piano, showing the next move on the board or printing its coordinates in the terminal. After the sixth move, show the welcome message. The example is public and its hints belong to this mode only.

## Create your own Pawnword

1. Start from the standard chess position. The visitor chooses legal moves for White and Black in turn. The demo defaults to [six actions](009-input-length.md), three per side. The host can configure a different count.
2. Wait for [explicit confirmation](010-input-controls.md) at the configured length. Save the ordered moves in memory and return to the initial position with White to move. Clear the entry history so Undo cannot reveal the saved moves.
3. Ask the visitor to play again without hints. Check legality against the current board. Accept a legal move even if it differs from the saved move. An illegal move leaves the board, side to move and count unchanged.
4. Wait for confirmation again. Only then compare the two entries using [SEQUENCE](008-input-comparison.md) and show whether they match.

## Acceptance examples

Run each case separately on the web and in the terminal. A pair of squares on the board corresponds to one coordinate move in the CLI.

| Case | What to try | Expected result |
| --- | --- | --- |
| Guided opening | Follow `e2e4 e7e5 g1f3 b8c6 f1c4 f8c5`. | Hints lead to the welcome message. |
| Own opening | Enter `d2d4 d7d5 c2c4 e7e6 b1c3 g8f6`, confirm and repeat it. | The board resets between entries. The second confirmation reports a match. |
| Different legal move | Repeat the previous example with `c7c6` as the last move. | The move is accepted. No result appears until confirmation, which reports a mismatch. |
| Different order | Set the count to four. Enter `g1f3 g8f6 b1c3 b8c6`, then repeat as `b1c3 g8f6 g1f3 b8c6`. | Both end on the same board. The result is a mismatch because the move order differs. |
| Invalid input | Try `e2e5` from the initial position. | White still has the move and the count stays at zero. |
| End of session | Reload or exit after confirming the first entry. | A fresh session has no saved entry to repeat. |

Sharing a challenge remains a [future idea](../../IDEAS.md#challenge-a-friend).
