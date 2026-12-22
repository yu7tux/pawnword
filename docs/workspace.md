# Local checks

Use Node.js 22.x or 24.x and pnpm 10.34.10. If needed, install the pinned tool with `npm install --prefix ../pawnword-tools pnpm@10.34.10` and put that directory's `node_modules/.bin` first on PATH. The first install needs registry access or a populated cache.

```sh
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm run check:licenses
pnpm run check
```

The root is private. Four independent ESM packages export their JavaScript and declarations from `dist/index`. Core has no DOM, Node or chess dependency. Its fixed-length or open session stores private action copies and immutable position snapshots. Chess owns the standard adapter and the public guided line. Web handles the DOM and CLI handles stdin. Treat the core contracts as early project interfaces.

| Command | Purpose |
| --- | --- |
| `pnpm run build` | Compile the packages in dependency order. |
| `pnpm run typecheck` | Recheck strict types without emitting files. |
| `pnpm run check:entries` | Resolve built ESM and declaration entries by name. |
| `pnpm test` | Run Node tests, including the six original tests, scripted stdin and five policy cases. |
| `pnpm run check:html` | Rebuild and inspect the original guided prototype. |
| `pnpm run demo` | Review dependencies and generate notices, pawnword.html and site/index.html from built packages. Verify both outputs. |

`pnpm run check` runs these stages in order. Test the original prototype alone without installing packages with `node --test test/opening.test.js test/ui.test.js`, then `node build.js` and open `index.html`. The release demo is **pawnword.html**.

## GitHub Actions

[Pawnword CI](../.github/workflows/ci.yml) runs on pushes to `main` and pull requests targeting `main`, including forks and Dependabot. It uses a read-only checkout without persisted credentials. No repository secrets are needed. Run the commands above from a clean checkout on both Node 22 and 24 to reproduce the Linux jobs. The license check reads the existing review inventory. An unknown version stops the job even when unit tests would pass.

The Node 24 job also runs the following commands on Ubuntu after the workspace check. The temporary directory must be outside the checkout.

```sh
pnpm exec playwright-core install --with-deps chromium
pnpm run test:web
scratch=$(mktemp -d)
mkdir "$scratch/packs"
pnpm -r pack --pack-destination "$scratch/packs"
node tools/consumer.mjs "$scratch/packs" "$scratch/consumer"
```

For a failure check, remove one reviewed version from `tools/reviewed.json` in a disposable branch. Both jobs should fail at the license step. Restore the file before merging and verify both jobs pass.

Maintainers still review license terms and bundled code, inspect changes to pinned actions, and check accessibility, real touch devices and other browsers manually. CI does not publish packages or deploy the demo.

## Browser and CLI

After the main check, run `pnpm exec playwright-core install chromium` or set `PAWNWORD_BROWSER` to an installed Chromium executable. Run `pnpm run test:web`. The login test opens the offline file and exercises save, retry, promotion, logout, forget, keyboard, drag, touch emulation, responsive widths, privacy, reduced motion and both clipboard paths. The visibility suite compares PNGs during and after mouse presses and emulated touches on the masked boards. It checks the full page in Empty board. The separate board fixture compares moves, board contents, counts, turns and completion events with the CLI using [shared fixtures](../test/scenarios.mjs). The separate stdin tests exercise LF and CRLF. To check a served copy, start `pnpm run preview` and set `PAWNWORD_URL` to `http://127.0.0.1:4173/` for the browser test. Stop preview with Ctrl+C. Set `PAWNWORD_FRAMES` to an existing folder to capture the login screens and 15 frames for the README. The demo imports the shared board and chess session via package exports. The login wrapper and optional complexity panel stay outside the npm archives.

To check failure propagation, in a disposable copy add a local `test/negative.test.mjs` containing `throw Error('negative probe')`. Verify that `pnpm run check` exits nonzero and names the failing test. Keep the probe out of Git.

## Check the packed files

Run the main check first. Choose an empty archive location and a new consumer path outside the repository, with no spaces or shell punctuation.

```sh
pnpm -r pack --pack-destination ../packs
node tools/consumer.mjs ../packs ../consumer
```

Use pnpm for packing to replace workspace links with exact versions. The consumer check needs npm, tar and the browser above. It verifies the archive file lists, runs the equivalent of the [local installation](../README.md#use-the-packages) with install scripts disabled, inspects runtime dependencies, MIT and BSD texts, compiles a strict standalone TypeScript example, runs ESM and the installed CLI, and mounts the installed component. It uses the checkout's compiler, browser driver and bundler as test tools. The application resolves all imports from the fresh npm installation. No registry writes are needed.

## Dependency review

Run `pnpm run check:licenses`. The [policy](decisions/020-dependencies.md) applies to every resolved version. Compare installed license and notice texts before updating the approved hashes in [reviewed.json](../tools/reviewed.json). A new version or changed evidence stops the build. Review additional terms, exceptions, bundled helpers and assets manually. The ES2022 demo bundle includes chess.js and module helpers emitted by esbuild. Both HTML outputs include the chess.js BSD notice and the reviewed esbuild-wasm MIT license. The npm packages ship without those bundler helpers.

| Sample review path | Result | Distribution |
| --- | --- | --- |
| Chess → chess.js 1.4.0 | BSD-2-Clause, both conditions and disclaimer retained | npm dependency, full notice also in CLI, web, Chess and HTML |
| CLI → @types/node 22.20.8 → undici-types 6.21.0 | MIT for both | Development types |
| Root → TypeScript 5.9.3 and playwright-core 1.66.1 | Apache-2.0, licenses and ancillary notices checked | Compiler and test driver |
| Root → yaml 2.9.1 and esbuild-wasm 0.28.2 | ISC and MIT respectively | Lockfile reader and bundler (helper notice in HTML) |

The [Dependabot configuration](../.github/dependabot.yml) uses GitHub's [npm ecosystem for pnpm](https://docs.github.com/en/code-security/reference/supply-chain-security/supported-ecosystems-and-repositories) at the workspace root. Verify the graph, alerts and security updates separately with the maintainer.
