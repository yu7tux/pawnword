# 007 — A shared core and optional game plugins

Accepted 2026-12-21 · Implementation pending

Pawnword is an extensible library for entering graphical passwords through play. Its project tagline is “Why type your password when you can play it?” The chess demo keeps “Your password is your opening.”

## What belongs where

| Part | Responsibility |
| --- | --- |
| Host application | Select the plugins to install, configure the input experience and handle authentication and access control. |
| Pawnword core | Coordinate input and replay through a common interface. Work without any particular game installed. |
| Game plugin | Define the initial setup, rules, accepted actions, representation of input, visual presentation, themes and game-specific settings. |

The TypeScript Web Component direction in [003](003-input.md) remains in place. Chess-specific decisions [003](003-input.md), [004](004-free-movement.md), [005](005-swap-direction.md) and [006](006-identical-swaps.md) apply to the chess plugin. A plugin can represent a tap on an intersection without inventing a source square.

## Development order

1. Build Chess as the first official plugin. Keep the existing public demo available as a working example.
2. Build Go as the second official plugin. Use stone placement to expose assumptions about moving pieces, alternating sides and fixed board dimensions in the shared interface.
3. Support independently maintained community plugins. A contributor should be able to build one outside this repository using the same public interface as Chess and Go.

Other [plugin ideas](../../IDEAS.md) are candidates for discussion. Listing one makes no commitment to implement or maintain it.

## How to check the design

- Run the chess example without installing Go. Run a Go example without installing Chess. Neither example should load the other game's code or assets.
- In the same host, accept a chess move from e2 to e4 and a Go placement at a single intersection through their respective plugins. The core should not branch on game names.
- Replay each example from its own initial setup and configuration. Check that the chosen theme does not change the input.
- Register a minimal external plugin without editing the core or importing its private modules.

[Decision 008](008-input-comparison.md) defines how plugins compare entries. [Decision 012](012-interfaces.md) separates plugin logic from Web and terminal presentation and sets the release order for those interfaces. [Decision 013](013-packages.md) organizes official packages and defines the public tools for plugin authors. [Decision 017](017-release-strategy.md) sets the first public release scope. Final npm names and plugin registration details remain open. The current prototype only demonstrates a scripted chess opening.
