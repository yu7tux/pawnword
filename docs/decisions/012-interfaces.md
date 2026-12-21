# 012 — One game model for Web and terminal interfaces

Accepted 2026-12-21 · Implementation pending

A visitor should be able to play Pawnword from a browser or from a terminal on Linux, Windows and macOS. Both interfaces use the same [core and game plugins](007-plugins.md).

## Release order

| Stage | Scope |
| --- | --- |
| 0.1.0 | Web Component and a simple text CLI. |
| 0.3.0 | Interactive terminal user interface (TUI) with a navigable board. |
| Future option | Standalone executables for users without Node.js. No release date assigned. |

The [package plan](013-packages.md) separates the Web Component, text CLI and TUI. The [release strategy](017-release-strategy.md) schedules chess extensions for 0.2.0 before the interactive terminal board in 0.3.0.

## Design boundary

The core and game logic can run without a browser DOM or terminal. A plugin defines its rules, actions and state. Interface-specific code draws the board and converts clicks, keystrokes or text into those same actions. Keep [visual privacy settings](011-visual-privacy.md) separate from game rules and input comparison.

For example, selecting e2 and e4 in the browser and typing `e2e4` at a text prompt should produce the same action. A Go placement needs only one coordinate.

## Suggested first checks

1. Run the public chess opening through the Web Component and a text prompt. Compare the accepted actions, board and completion status after each step. Include a wrong move and reset.
2. Check a plain text board, invalid input, quit and end of input in real terminals on Linux, Windows and macOS. Report which systems were actually tested.
3. For the later TUI, try arrows, Enter and Escape, terminal resizing, Unicode pieces and an ASCII fallback. Check that quitting or interrupting restores normal terminal input and the cursor.

The command `pawnword demo chess` is an example under consideration. The current browser demo has a public solution. Keep any future private sequence out of command arguments, shell history and logs. The CLI runs as an application. Operating-system sign-in integration is outside this decision.
