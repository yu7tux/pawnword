# 003 — Pawnword input modes

Accepted product direction · 2026-12-21

The current prototype replays a single public opening. This record describes the planned component. The settings below are design choices and do not constitute a released API.

## Product decision

Pawnword will be a reusable TypeScript Web Component. A host application can ask a person to choose an ordered sequence of moves and enter it again. The component supports configurable length, themes, pointer, touch and keyboard input. The host handles authentication and access control. The public demo must remain usable without credentials.

Two independent choices determine the input experience.

| Initial position | Chess rules enabled | Chess rules disabled |
| --- | --- | --- |
| Standard | Legal moves from the usual board | Free movement from the usual board |
| Chess960 (Fischer Random) | Legal moves including Chess960 castling | Free movement from the specified Chess960 board |

Disabling chess rules still requires a well-formed sequence. In the default [SEQUENCE mode](008-input-comparison.md), a different order counts as a different entry even if both sequences end on the same board. The host must be able to distinguish a free move from a chess move and reproduce the original setup when asking for the sequence again.

[Decision 019](019-chess-engine.md) defines how the Chess plugin checks standard moves and keeps Chess960 and free movement separate.

## Behavior to verify

- A white pawn from e2 to e5 on the ordinary initial board is rejected with chess rules enabled and accepted with them disabled.
- Chess960 supports all 960 valid starting arrangements. The bishops start on opposite colors, the king between the rooks, and Black mirrors White across the ranks. See [FIDE Guidelines II](https://rcc.fide.com/guidelinesii/).
- With Chess960 rules enabled, test castling where only the king moves, only the rook moves, both move or they swap. Each is one input action. Reject castling through check.
- Reopening the same entry restores its starting arrangement and input mode. No fresh random draw on replay. Treat a visible setup as public information.
- Input by keyboard and pointer produces the same ordered sequence.

## Related decision

[004 — Free movement and optional swaps](004-free-movement.md) defines what happens when chess rules are disabled.
