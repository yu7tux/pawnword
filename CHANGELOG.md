# Changelog

## Unreleased

### 0.1.0 candidate

- Added Visible, Blindfold (default) and Empty board for login. Private Board is the [next priority](ROADMAP.md).
- Added an offline login game with variable length, masked moves, retry, logout and a confirm-to-forget option. The optional comparison panel covers the first 15 freely chosen moves.
- Added a guided Giuoco Piano and a custom memory game with two explicit confirmations. The order of moves counts.
- Added a shared core, standard chess adapter, keyboard and touch Web Component, text CLI and offline site.
- Prepared four independently versioned 0.1.0 packages, license checks and clean consumer tests.

### Prototype

- Added an offline chess demo for the Giuoco Piano. Play both sides with pointer or keyboard controls, request hints, reset the board and replay the opening.
- Added tests for the scripted line and simulated input events.
- Included the MIT license notice in the generated HTML.

### Project documentation

- Recorded the planned plugin architecture, input behavior, Web and terminal interfaces, and package structure.
- Added [governance](GOVERNANCE.md), a [maintainer list](MAINTAINERS.md), a [code of conduct](CODE_OF_CONDUCT.md), an RFC template and a [roadmap](ROADMAP.md).
