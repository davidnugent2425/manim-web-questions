# ADR-0011: Publish from GitHub Releases with npm trusted publishing

## Status

Accepted. Supersedes the "manual and local, never CI" publishing decision in ADR-0009.
Amended before the first release to stage versions on npm for a second approval.

## Context

ADR-0009 kept publishing manual and local while the package's ownership and final home
were undecided. Local publishes carry no trust evidence: no provenance attestation and no
trusted publisher. Consumers that run pnpm's `trustPolicy: no-downgrade`, including this
repo's own flagship consumer, refuse a version whose trust evidence is weaker than an
earlier one, so the publishing path a package starts on constrains every later release.
Local publishing also depends on a long-lived npm credential on the maintainer's machine.

## Decision

- **A published GitHub Release is the only publish trigger.** The `Publish` workflow runs
  on `release: published`, not on merges to `main`, so a release is always a deliberate
  maintainer action with a tag and release notes.
- **Authentication is npm trusted publishing (OIDC).** No npm token is stored in the repo
  or on a machine, and npm attaches provenance to every version automatically.
- **The maintainer approves each publish, twice.** The publish job runs in the `npm`
  GitHub environment, which requires the maintainer's review. The job only stages the
  version (`npm stage publish`); it goes live once the maintainer approves it on npm with
  2FA. The trusted publisher is not allowed to publish directly or manage dist-tags, so a
  compromised workflow can stage a version but cannot release one.
- **The workflow guards the release.** The tag must be `v` plus the `package.json`
  version, the prerelease flag must match the version, the commit must be on `main`, and
  the full CI suite must pass before the approval gate. Prereleases go to the dist-tag
  named by their first prerelease identifier, plain versions to `latest`.

## Consequences

- From the first trusted publish on, publishing locally would be a trust downgrade for
  consumers, so token publishing is disabled on the npm package.
- Each release needs the maintainer at npm with 2FA as well as at GitHub.
- A release needs a version-bump PR merged to `main` before the GitHub Release is created.
- The publish job builds without a dependency cache, so a release is slower than a CI run
  but cannot pick up a poisoned cache.
