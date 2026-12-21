# 020 — Dependency policy

Accepted 2026-12-21 · Automated checks pending

Apply this policy to all [official packages](013-packages.md). Each pull request that introduces a runtime dependency must identify the package that needs it and explain what the dependency provides. Include changes to the lockfile and describe the effect on the distributed files. Use the same review for automated updates.

## License review

Review the exact resolved versions of direct and transitive dependencies, including development tools. Record which ones contribute code or assets to a release. For example, a build tool may insert a runtime helper into the browser bundle.

| License found | Review outcome |
| --- | --- |
| MIT, BSD or ISC | Normally acceptable after checking the exact terms, including the BSD variant, and preserving required notices. |
| Apache-2.0 | Normally acceptable after checking the license text, applicable NOTICE entries and any obligations for modified files. |
| GPL, AGPL, LGPL or MPL | Require an individual review of the version, how the package is used and how it is distributed. Record the maintainer's decision and reasoning in the PR. |
| Missing or unknown license, or terms barring commercial use | Reject the dependency while the license is unknown or the restriction applies. |
| Other identified terms | Review before adoption and document the outcome. |

For an SPDX `OR` expression, record which alternative we use. For `AND`, satisfy all applicable terms. Inspect exceptions and resolve conflicts between metadata and shipped license files before accepting a package.

## Automation for the first workspace

The current prototype has no package manifest or lockfile. Apply the review manually until these checks are implemented with the [pnpm workspace](013-packages.md).

1. Check every resolved dependency against the policy. Report the name, version, dependency path, license evidence and review outcome. Block rejected entries and flag unresolved reviews before merging.
2. Generate `THIRD_PARTY_NOTICES` for each distribution from the components it actually ships. Include the required copyright, license, disclaimer and attribution texts. Keep Pawnword's [MIT license](../../LICENSE) alongside them. Inspect the packed npm files, CLI and final browser output after minification. Embed required notices in a standalone HTML delivery.
3. Configure [Dependabot version updates](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configure-version-updates) for workspace manifests. Verify the dependency graph and alerts separately and configure [security updates](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configure-security-updates). Review incoming PRs before merging. Keep sensitive findings in the [private reporting process](../../SECURITY.md).

## How to test the checks

| Fixture | Expected result |
| --- | --- |
| A direct MIT package depends on an unlicensed package | Reject and show the path through the MIT package. |
| An upgrade changes a transitive license from ISC to MPL-2.0 | Request individual review for the new version. |
| A package offers MIT OR GPL-3.0-only | Record the MIT choice and verify the MIT obligations. |
| A bundled BSD-2-Clause library loses its notice during minification | Fail the distribution check until the complete notice ships with the artifact. |
| A development tool contributes no shipped code or assets | Include it in the review inventory and omit it from the distribution notices unless its terms require otherwise. |
