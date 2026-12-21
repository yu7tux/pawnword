# 017 — Public launch and release strategy

Accepted 2026-12-21 · Implementation pending

Keep the repository private during preparation. Open it to contributors as part of the 0.1.0 release. Visitors should be able to try the idea on the web and developers should be able to integrate it from npm.

The [roadmap](../../ROADMAP.md) defines milestones through 1.0.0. The milestones describe the project as a whole. Individual npm packages follow [independent Semantic Versioning](013-packages.md). The interactive terminal board is planned for 0.3.0, following the text CLI in 0.1.0.

## Public launch checklist

Before changing repository visibility:

- [ ] Verify the shared core, standard Chess plugin, Web Component and text CLI. Check enrollment, repeat entry and rejection of a different sequence using automated tests.
- [ ] Try the integration guide with locally packed npm files in a fresh project. Check the package contents, license, entry points and intended public names.
- [ ] Prepare an interactive demo at `pawnword.mechanicalmind.org` using the existing domain. Keep the demo independent of real accounts and sensitive data.
- [ ] Prepare an animated walkthrough for the README, concise installation steps and a working example for each interface.
- [ ] Review the repository history, examples, issues, PRs and logs for private information. Stop and detach any personal runner, check the public CI configuration and confirm that outside contributions cannot reach a private machine.
- [ ] Prepare issues with a clear scope and acceptance checks, including several labeled `good first issue`. Leave useful optional work available to contributors.

At launch, make the repository public, publish the first working npm distribution, put the demo online and publish release notes. Verify the public install in a clean project, open the demo as a signed-out visitor and check the contributor links. Record package versions and the release commit in the notes.

## Starter issue drafts

| Candidate | How a contributor can check it |
| --- | --- |
| Explain the knight symbol in the guided opening | A newcomer can read why N means knight and follow g1 → f3 without prior notation knowledge. |
| Add a text walkthrough alongside the README animation | A reader who cannot play the animation can reproduce the example using the written steps alone. |
| Add a regression test for cancelling a square selection | Select a piece, press Escape and verify that no step was recorded. Confirm that the next valid move still works. |

Check for existing coverage before opening each issue. Keep first-time contributions small enough for a single focused pull request.
