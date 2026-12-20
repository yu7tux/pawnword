# Contributing

Can someone who has never played chess finish the opening? Reproducible reports about that experience are especially useful.

## Choose a starting point

- For a small fix, send a focused pull request. Link an existing issue if there is one.
- To suggest a feature, check the [roadmap](ROADMAP.md) and describe the visitor's problem in a [feature proposal](.github/ISSUE_TEMPLATE/idea.md).
- For major architecture or plugin contract changes, open a [Request for Comments](.github/ISSUE_TEMPLATE/rfc.md) before implementation. See [Governance](GOVERNANCE.md) for how decisions are made.
- To report a sensitive problem, follow [Security](SECURITY.md).

## Working on a branch

Follow [GitHub Flow](docs/decisions/015-git-workflow.md). External contributors use a fork. Start a short-lived branch from `main` and submit a pull request. Give the PR a Conventional Commit title such as `fix(chess): keep focus on the selected square`.

## Preparing a contribution

- Include the smallest reproduction, the expected outcome and your browser and input method. Keep screenshots free of sensitive information.
- Edit the files under `src/`. Run `node tools/ci/check.cjs` to test, build and check the standalone file. Open `index.html` for UI changes. Include a regression test for changed behavior when feasible.
- For UI changes, try a wrong move, hints, the full line and replay. Try keyboard and touch where available. Say which checks you skipped.
- Explain any new dependency, network call or change to the build. The current demo fits in one offline file.

The [Lead Maintainer](MAINTAINERS.md) decides scope and releases. A request for changes should name a user-visible problem and give a way to verify the fix. If you disagree, show an example or propose a smaller change. Follow the [Code of Conduct](CODE_OF_CONDUCT.md).
