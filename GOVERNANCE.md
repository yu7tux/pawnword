# How Pawnword makes decisions

Pawnword follows the Benevolent Dictator for Life (BDFL) model. The [Founder and Lead Maintainer](MAINTAINERS.md) has the final say on project direction, scope, releases and disputed decisions. The community can propose changes to this model through the same process used for other major decisions.

## Who can do what

| Role | Responsibilities |
| --- | --- |
| Community member | Report problems, suggest ideas and take part in discussions. |
| Contributor | Submit code, tests, documentation and examples. Review proposals and pull requests. |
| Plugin author | Develop, distribute and maintain a game or interface independently. |
| Maintainer | Triage issues, review contributions, merge changes within the agreed scope and maintain assigned areas. |
| Founder and Lead Maintainer | Decide on major proposals, resolve disagreements, appoint maintainers and decide what ships. |

Anyone can propose an improvement or submit a pull request once the repository opens to the public. A person can hold several roles.

## Choosing the right process

**Small change.** A focused pull request is enough for a correction, a test or a small fix. For a new feature, start with an issue describing the visitor's problem. See [Contributing](CONTRIBUTING.md).

**Major change.** Use a public Request for Comments (RFC) for an architectural change, a breaking plugin contract or a change to how existing entries are interpreted. For example, correcting a mislabeled chess square is a fix. Changing how every plugin represents a move calls for an RFC.

1. Open an issue with the [RFC template](.github/ISSUE_TEMPLATE/rfc.md). Explain the problem, alternatives, compatibility impact and how to check the result.
2. Invite affected users, plugin authors and maintainers to challenge the proposal with concrete examples.
3. The Lead Maintainer records an outcome in the thread with reasons. Outcomes are accept, defer or decline. For a deferred proposal, note what evidence would help reopen it.
4. Link accepted decisions to a record in [docs/decisions](docs/decisions) and the implementation work. Keep the record even if a later decision supersedes it.

The initial design records document work done before public launch. After launch, keep significant technical decisions and their rationale public. Use [private reporting](SECURITY.md) for sensitive details.

## Maintaining the project

See [decision 021](docs/decisions/021-project-planning.md) for release milestones, issue priorities and how work moves through review.

The Lead Maintainer invites maintainers based on consistent contributions, sound judgment in reviews and the trust they earn through collaboration. Record each person's scope in [Maintainers](MAINTAINERS.md). Contributors can ask for a decision to be reconsidered by bringing new evidence to the original thread.

Independent plugins require no permission from Pawnword. An official recommendation or catalog listing requires project review. A plugin author can request review in an issue with a link, a working example and the supported Pawnword versions.

The [Code of Conduct](CODE_OF_CONDUCT.md) applies throughout these discussions.
