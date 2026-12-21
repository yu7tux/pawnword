# Check the workspace locally

Use Node.js 22.x or 24.x and pnpm 10.34.10. The root `packageManager` field pins pnpm. If pnpm is missing, install it in a local tools directory outside the checkout and add that directory's `node_modules/.bin` to your shell's PATH.

```sh
npm install --prefix ../pawnword-tools pnpm@10.34.10
```

From the repository root, confirm the versions and install from the committed lockfile. The first install needs registry access or a populated cache. No hosted runner is required.

```sh
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm run check
```

Tested on Windows 11 x64 with Node.js 22.23.1 and 24.24.0, each with pnpm 10.34.10.

## Run one step

| Command | What it checks |
| --- | --- |
| `pnpm run build` | Compile each package in strict mode and emit ESM and declarations in its own `dist/`. |
| `pnpm run typecheck` | Check all four packages without writing output. |
| `pnpm run check:entries` | After building, import each local package by name and check that TypeScript resolves its built declaration. |
| `pnpm test` | Run the six prototype tests with Node's test runner. |
| `pnpm run check:html` | Rebuild `index.html` and verify the full MIT notice, stylesheet and three scripts. |

`pnpm run check` runs these steps in order and stops on failure. To try only the [guided prototype](../README.md#try-it-locally), run `node --test` and `node build.js` without installing anything. Open `index.html` offline and choose **Forgot your opening?** for hints.

## Package boundaries and tools

Each [planned package](decisions/013-packages.md) starts at its own private `0.0.0` with an empty module. The local names do not imply ownership of an npm scope. The root uses `workspace:*` development links to exercise each package as a consumer. The packages have no runtime dependencies or links to one another.

- `@pawnword/core` is for shared logic and contracts.
- `@pawnword/chess` is for chess rules and actions.
- `@pawnword/web` is the only package with DOM types.
- `@pawnword/cli` is for terminal interaction.

The root remains CommonJS for the existing scripts. Only the packages opt into ESM. TypeScript 5.9.3 (Apache-2.0) compiles the packages, checks types and resolves declarations. It is the only external development dependency and has no transitive dependencies. pnpm 10.34.10 (MIT) manages installs and runs scripts. Neither tool contributes code to the standalone HTML.
