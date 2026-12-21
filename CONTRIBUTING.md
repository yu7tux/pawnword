# Contributing

Can someone who has never played chess finish the opening? Reproducible reports about that experience are especially useful.

## Choose a starting point

- Look for an unassigned [good first issue](https://github.com/yu7tux/pawnword/labels/good%20first%20issue). Comment with the part you plan to tackle.
- For a small fix, send a focused pull request. Link an existing issue if there is one.
- To suggest a feature, check the [roadmap](ROADMAP.md) and describe the visitor's problem in a [feature proposal](.github/ISSUE_TEMPLATE/idea.md).
- For major architecture or plugin contract changes, open a [Request for Comments](.github/ISSUE_TEMPLATE/rfc.md) before implementation. See [Governance](GOVERNANCE.md) for how decisions are made.
- To report a sensitive problem, follow [Security](SECURITY.md).

## Preparing a contribution

- Include the smallest reproduction, the expected outcome and your browser and input method. Keep screenshots free of sensitive information.
- Branch from main. Run `pnpm install --frozen-lockfile` and `pnpm run check` as described in the [workspace guide](docs/workspace.md). Edit `packages/*/src` or the demo shell under `demo/`. Keep the original `src/` prototype as a reference.
- Add a regression test and try `pawnword.html`. For interface changes, run `pnpm run test:web`. Open one focused PR against main with the issue link, commands, results and any checks skipped.
- For UI changes, try a wrong move, hints, the full line and replay. Try keyboard and touch where available. Say which checks you skipped.
- Explain any new network call or change to the build. The current demo fits in one offline file.
- Follow the [dependency policy](docs/decisions/020-dependencies.md) when adding or upgrading packages. Explain why each new runtime dependency is needed and how it affects what we ship.

The [Lead Maintainer](MAINTAINERS.md) decides scope and releases. A request for changes should name a user-visible problem and give a way to verify the fix. If you disagree, show an example or propose a smaller change. Follow the [Code of Conduct](CODE_OF_CONDUCT.md).
