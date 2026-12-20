# Private CI on a dedicated Linux runner

This is the private-phase setup for the Pawnword prototype. It uses the same `node tools/ci/check.cjs` command as local development. The workflow is dormant until the owner sets the repository variable `PAWNWORD_PRIVATE_CI` to `enabled`.

## Isolation comes first

Use an isolated Linux x64 VM dedicated to this repository, with a non-administrator service account. A reasonable starting point for these tests is 2 vCPUs, 4 GiB RAM and a 24 GiB disk. Check the host's spare resources first. Do not run the agent on a workstation containing personal files or development credentials.

- Isolate the guest from the host, other LAN devices and metadata services. Enforce the boundary outside the guest. Allow the required outbound GitHub traffic and normal DNS and time services. No inbound public port is required.
- Do not share a home directory, SSH agent, Docker socket, cloud credentials, clipboard or host filesystem. Install Git, Node.js 24 and the runner prerequisites in the guest. Take a clean snapshot **before** registering the runner.
- Restrict repository write access to the trusted owner. Check existing workflows and queued jobs before registration. A workflow author can change job conditions and request runner labels. Labels, repository variables and conditions alone cannot isolate an untrusted workflow.
- Review code and workflow changes before allowing a private run. Never run unreviewed outside code on this machine by copying it into an owner branch.

## Register and verify

1. Confirm that the repo is still private and the VM has passed the isolation checks. Leave the variable unset. Verify that the service account can run `git --version` and `node --version`.
2. As repository admin, use **Settings → Actions → Runners → New self-hosted runner**. Select Linux and x64. Follow GitHub's current download and checksum commands in a new directory inside the guest. Use the repository URL for `yu7tux/pawnword`. Do not register at organization level.
3. Run the provided configuration as the unprivileged account. Keep the temporary token local and out of messages, shell history, logs and version control. Keep default labels and add the custom label `pawnword-private`. Use a unique runner name. Do not replace an existing registration.
4. Start with `./run.sh` in the foreground. Confirm the repository shows **Idle** with all four labels `self-hosted`, `linux`, `x64` and `pawnword-private`. Keep the runner on demand until verified.
5. Once the workflow is on main, set the Actions **repository variable** `PAWNWORD_PRIVATE_CI` to `enabled`. Dispatch **Pawnword private CI** on main. Inspect the actual runner, tested SHA, Node version, test summary and HTML verification. A skipped job or a queue entry does not qualify the runner. Check a trusted same-repository PR before relying on the PR trigger.
6. If unattended operation is wanted, stop the foreground process and follow GitHub's [Linux service instructions](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/configure-the-application) using the same unprivileged account. Recheck Node availability in the service environment.

## Trigger and cost boundaries

The workflow targets only the private repository. It permits owner-triggered manual checks on main and non-draft PRs from owner branches in the same repository targeting main. It uses a read-only contents token, a pinned checkout action, no saved Git credentials, no cache or artifact uploads and no paid hosted fallback. An offline runner leaves eligible work queued. Cancel unwanted runs before starting the VM.

## Shutdown and public launch

Remove the opt-in variable, cancel queued or active work, stop the runner and remove its repository registration. Check that no private runner is available to the repository **before** opening it to public contributions. Rebuild the guest from a clean image if trust is uncertain. Review public CI separately.

See GitHub's [runner setup](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners), [security guidance](https://docs.github.com/en/actions/reference/security/secure-use) and [billing rules](https://docs.github.com/en/actions/concepts/billing-and-usage).
