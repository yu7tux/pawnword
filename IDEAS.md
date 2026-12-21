# Pawnword ideas

Chess and Go are the first two planned official plugins. See [decision 007](docs/decisions/007-plugins.md). The game and input ideas below have no assigned release or maintainer.

## Command-line interface for Linux, Windows and macOS

Proposed by Aleksandar Bakalov and accepted on 2026-12-21. [Decision 012](docs/decisions/012-interfaces.md) tracks the text CLI, the interactive terminal board and the option of standalone executables.

## Challenge a friend

A player creates a chess sequence and sends a friend a challenge. The friend watches the moves and tries to repeat them from memory. Leave the sharing mechanism open. This idea has no scheduled release and is outside the [local 0.1.0 demo](docs/decisions/018-interactive-demo.md).

## Boards and puzzles

| Candidate | What the visitor does |
| --- | --- |
| Checkers | Move a piece or perform a chain of jumps. |
| Nine Men's Morris (Mice) | Place pieces, then move them along connected points. |
| Battleship | Arrange a fleet or select a sequence of target coordinates. |
| Reversi | Place a disc and watch the affected discs flip. |
| Four in a row | Choose the column for each drop. |
| Tic-tac-toe | Select squares in a remembered order. |
| Ludo (Ne ljuti se čoveče) | Choose tokens using a repeatable sequence of dice rolls. |
| Dominoes | Choose a tile, its orientation and where it goes. |
| Tangram | Move and rotate shapes to assemble a picture. |
| Gomoku | Place stones to create a pattern. |
| Mahjong solitaire | Select matching pairs in order. |
| Mancala | Select pits and redistribute stones. |
| Backgammon | Move checkers with a repeatable dice sequence. |
| Peg solitaire | Jump over pegs to remove them. |
| Sliding puzzle (15 puzzle) | Slide numbered tiles and compare a path or a resulting arrangement. |

## Other input ideas

- Rotate layers of a cube, turn a combination dial or trace a path through a maze.
- Play notes or chords on a piano, or choose guitar strings and frets.
- Repeat colors and sounds, connect stars or aim at dartboard segments.
- Select polyhedral dice and values, wire a circuit or choose chemical elements.

## Proposing a plugin

Describe one complete example in an issue. Include what appears at the start, which actions count, and whether two paths to the same result should match. Explain how a visitor could repeat it with a keyboard or touch. See [Contributing](CONTRIBUTING.md).
