# Releasing

Publishing is maintainer-only and must only happen in one place: the `Publish` workflow
(`.github/workflows/publish.yml`), started by publishing a GitHub Release. The maintainer
approves each release twice: on GitHub before the workflow stages it on npm, and on npm
(with 2FA) before the staged version goes live. It authenticates with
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
   gh release create v0.1.0 --target main --generate-notes
   gh release create v0.1.1-dev.0 --target main --prerelease --generate-notes
   ```

3. The `Publish` workflow checks that the tag is `v` plus the `package.json` version, that
   the release's prerelease flag matches the version, and that the commit is on `main`. It
   then runs the full CI suite and waits for approval on the `npm` environment.
4. Approve it from the workflow run's **Review deployments** button. The workflow then
   [stages](https://docs.npmjs.com/staged-publishing) the version on npm: prereleases
   under the dist-tag named by their first prerelease identifier (`0.1.0-dev.3` goes to
   `dev`) and plain versions under `latest`.
5. Approve the staged version on npmjs.com (the **Staged Packages** tab) or with
   `npm stage list` then `npm stage approve <stage-id>`. Both prompt for 2FA. Only then
   is the version public.

A failed or rejected workflow run stages nothing: fix the cause and re-run the workflow.
A staged version that should not go out is removed with `npm stage reject <stage-id>`,
which must also happen before the same version can be staged again, including re-running
a workflow that already staged it. A staged version's dist-tag cannot be changed, so a
wrong tag also means reject and re-stage. A published version
number can never be reused, so a bad release is fixed by releasing the next version.

## One-time setup

- **npm:** on the package's settings page, add a trusted publisher for GitHub Actions with
  user `davidnugent2425`, repository `manim-web-questions`, workflow `publish.yml`, and
  environment `npm`. Leave both "allowed actions" (`npm publish` and `npm dist-tag`)
  unticked, so the workflow can only stage. npm does not validate these on save, so a
  mistake only surfaces as an authentication error on the first release.
- **GitHub:** under Settings → Environments, create `npm` with the maintainer as a required
  reviewer, and optionally limit it to `v*` tags. Leave "Prevent self-review" off, since
  the maintainer both creates and approves the release.
- **npm publishing access:** set it to "Require two-factor authentication and disallow
  tokens". Trusted publishing is unaffected, and no token can publish. An interactive
  `npm publish` with 2FA still works, so not publishing locally stays a rule rather than
  something npm enforces.
