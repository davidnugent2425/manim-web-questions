# Releasing

Publishing is maintainer-only and happens in exactly one place: the `Publish` workflow
(`.github/workflows/publish.yml`), started by publishing a GitHub Release and approved by
the maintainer before anything reaches npm. It authenticates with
[npm trusted publishing](https://docs.npmjs.com/trusted-publishers), so no npm token
exists anywhere, and every version carries a provenance attestation linking it to the
commit and workflow run that built it.

Never run `npm publish` locally. Once a version has been published by a trusted
publisher, a later version without that evidence is a trust downgrade, and consumers
running pnpm's `trustPolicy: no-downgrade` (community-3b1b-quizzes among them) refuse to
install it.

Every publish goes to the user-scoped `@davidnugent2425/manim-web-questions`, and the
unscoped name stays deliberately unclaimed.

## Cutting a release

1. Bump `version` in `package.json` in a PR and merge it to `main`. Dev prereleases are
   versioned `0.1.0-dev.N`.
2. Publish a GitHub Release tagged `v<version>` on `main`, marked as a prerelease when the
   version has a prerelease suffix:

   ```bash
   gh release create v0.1.0-dev.3 --target main --prerelease --generate-notes
   ```

3. The `Publish` workflow checks that the tag is `v` plus the `package.json` version, that
   the release's prerelease flag matches the version, and that the commit is on `main`. It
   then runs the full CI suite and waits for approval on the `npm` environment.
4. Approve it from the workflow run's **Review deployments** button. The workflow
   publishes prereleases under the dist-tag named by their first prerelease identifier
   (`0.1.0-dev.3` goes to `dev`) and plain versions under `latest`.

A failed or rejected run publishes nothing: fix the cause and re-run the workflow. A
published version number can never be reused, so a bad release is fixed by releasing the
next version.

## One-time setup

- **npm:** on the package's settings page, add a trusted publisher for GitHub Actions with
  user `davidnugent2425`, repository `manim-web-questions`, workflow `publish.yml`, and
  environment `npm`. npm does not validate these on save, so a mistake only surfaces as an
  authentication error on the first publish.
- **GitHub:** under Settings → Environments, create `npm` with the maintainer as a required
  reviewer, and optionally limit it to `v*` tags. Leave "Prevent self-review" off, since
  the maintainer both creates and approves the release.
- **After the first trusted publish:** set the package's publishing access to "Require
  two-factor authentication and disallow tokens", so the workflow is the only way left to
  publish.
