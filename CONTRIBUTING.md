# Contributing to parley-ui

The hard rules are in [AGENTS.md](AGENTS.md). How a component is built: [docs/conventions.md](docs/conventions.md). This file covers the workflow.

## 1. Setup
- Node 24 LTS (pinned in `.nvmrc`) and pnpm (pinned in `packageManager`). Install with `pnpm install --frozen-lockfile`.
- `pnpm check` must pass locally before you push. CI runs the same command.

## 2. Branches, commits, PRs
- `main` is always releasable. Nobody pushes to it directly; every change goes through a PR.
- **Branch names:** `<type>/<short-slug>`, e.g. `feat/dialog`, `fix/menu-typeahead`, `chore/zag-1.50`.
- **Commits** follow Conventional Commits: `type(scope): summary`.
  - Types: `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `chore`, `ci`, `build`.
  - The scope is a component (`dialog`) or a package (`core`, `styles`).
  - Commit types never decide the version; changesets do (§3).
- **One PR = one concern.** A new component, a fix, or a vendored upgrade; never mixed.
- **The PR description says:**
  - what changed and why
  - screenshots (light, dark, RTL) if the look changed
  - which browser and screen-reader pairs were tested, with the date
  - what was not tested
- **Approval:** the owner (@StastkaJan) approves every PR. The owner may merge their own PR when CI is green and the §7 checklist is ticked in the description.
- **Merge rules:** squash-merge, with the PR title as the commit message. CI must be green: `check`, `build`, `size`, `e2e` in 3 browsers, visual diffs, export snapshot, `attw` + `publint`.

## 3. Versioning (changesets)
Every PR that changes published behaviour carries a changeset (`pnpm changeset`). The changeset names its bump explicitly and has three parts: **What** changed, **Why**, and **How to migrate**. CI blocks PRs that have none; docs-only and CI-only PRs use `pnpm changeset --empty`.

**Major** (in 0.x: a minor flagged `BREAKING` in the changeset) if it **intentionally changes documented behaviour or a public surface**:
- props, events, compound parts, or their names
- documented focus or keyboard behaviour, or ARIA output that matches the README
- DOM structure, or the `data-scope` / `data-part` / `data-state` attributes consumers select on
- CSS custom property, token, message key or `@layer` names; `exports` subpaths
- raising the supported React, TypeScript or Baseline floor (docs/spec.md "Support")

**Minor:**
- a new component, prop, variant, token, message key or locale
- changed default token values or default English text (consumers see a difference)
- purely visual changes

**Patch:**
- making behaviour match the README or the WAI-ARIA pattern, including wrong ARIA and broken keys (that is a bug fix, not a break)
- missing translations
- internal refactors

**Removing something takes four steps:**
1. Add the replacement.
2. Mark the old one `@deprecated` in JSDoc and give it a dev-only console warning, once per session, naming the replacement.
3. Ship a codemod in the same release when consumers have to edit code.
4. Remove it in the next major.

## 4. Releases
- Releases come from the changesets "Version Packages" PR. Merging it publishes to npm.
- **Publishing:**
  - npm trusted publishing (OIDC), with provenance.
  - A build job installs with `--ignore-scripts`, builds, checks and packs the tarball, but only when that version is not on npm yet.
  - The publish job holds the OIDC token. It installs and builds nothing: it publishes the packed tarball. A separate tag job then pushes `parley-ui@<version>`; it also runs when the version is on npm but the tag is missing, so rerunning the workflow repairs a failed tag push. Rerun the failed run itself: a rerun keeps its original commit, while a later push's run would tag that later commit instead of the published one.
  - `parley-ui`, `@parley-ui/core` and `@parley-ui/styles` version together, so a change in core or styles bumps the published package.
  - Actions are pinned to full commit SHAs.
- **Bootstrap, once before the first release:**
  1. Make the repository public (provenance needs a public repo).
  2. The owner publishes the first version by hand, from the "Version Packages" branch before merging it, with Node from `.nvmrc`: `pnpm install --frozen-lockfile --ignore-scripts && pnpm build && pnpm pack:check && pnpm --filter parley-ui pack --pack-destination out`, then `npm publish out/parley-ui-<version>.tgz --access public --provenance=false`. The tarball's `publishConfig` asks for provenance, which only works in CI, so the flag turns it off. Wait until `npm view parley-ui@<version> version` prints the version, then merge the PR: the workflow sees it on npm, skips the publish and only tags.
  3. On npmjs.com, add this repo's `release.yml` and the `npm` environment as the package's trusted publisher.
- **Majors after 1.0** come with a migration guide in `apps/docs`. The release workflow does not publish prereleases yet: `npm publish` in `release.yml` passes no `--tag`, and npm refuses a prerelease without one. Add `--tag next` for prerelease versions before using `changeset pre enter next`.
- **Consumers pin versions.** There is no auto-updating CDN build.

## 5. Vendored code (Zag.js)
Zag lives in `packages/core/src/vendor/zag/`, copied from a **tagged release** by `scripts/vendor-zag.mjs` (usage in its header). `UPSTREAM.md` in that folder is generated by the script and lists every file: upstream path, tag **and commit SHA**, and local edits with the reason for each. `pnpm vendor:check` fails when a file has no row.

- **Keep the code as it is upstream.** Vendored files are excluded from Prettier and ESLint, so diffs against upstream stay small.
- **Local edits** are allowed only when there is no other way: a hard-coded English string, or a bug that upstream has not fixed. Each edit is a patch in `packages/core/vendor-patches/NNNN-<slug>.patch` whose first line is `Reason: …`; the script applies the patches after copying and writes the reason into `UPSTREAM.md`. Open an upstream issue or PR when it applies.
- **Drift report:** a scheduled CI job runs `pnpm upstream:diff` monthly against the latest Zag tag. It opens or updates one issue labelled `upstream`, and the owner reads it.
- **Upgrades:**
  - At most one per calendar quarter.
  - One PR per upgrade, titled `chore(core): zag <old> -> <new>`.
  - Run `pnpm upstream:diff`, clone the new tag, run `node scripts/vendor-zag.mjs <checkout>` (it re-applies the patches; fix any that no longer apply), and run both Zag's copied tests (`vitest --project vendor --project vendor-jsdom`) and ours.
  - Add a changeset if behaviour changed.
- **Security fixes** in upstream are taken right away, outside the cadence.
- **Licences:** the Zag MIT `LICENSE` stays in the folder, and `THIRD_PARTY_NOTICES.md` ships in the npm tarball. CI checks both.
- **Allowed runtime dependencies:** `react` and `react-dom` (peers), plus what the vendored Zag packages import (plan ADR-5): `@floating-ui/dom`, `proxy-compare`, `@internationalized/number`, `csstype` (types), and `@internationalized/date` once Tier D starts. `vendor/zag/UPSTREAM.md` lists which package needs which. Anything new needs an ADR in docs/plan.md.

## 5a. Dependency updates
- **Renovate** runs weekly. Dev dependencies are grouped into one PR and auto-merge when CI is green. `pnpm` / `packageManager` bumps come in their own PR.
- **Runtime dependencies** (the list in §5) are updated by hand, within the range Zag's tag expects, with a changeset.
- **`vendor/`** is never touched by Renovate; it follows §5.

## 5b. Visual baselines
- Screenshots live in `e2e/__screenshots__/` and are made only inside the pinned Playwright Docker image (`pnpm test:visual` locally, CI the same).
- After an intended visual change, run `pnpm test:visual --update`, commit the new baselines in the same PR, and add before/after images to the PR.

## 6. Proposing a component
A new component needs a yes to all three:
1. **Useful:** it is common in apps. Name at least two real use cases.
2. **Unique:** it cannot be a variant of, or a composition of, existing components. If it can, extend the existing one instead.
3. **Fits the tier and phase:** the component is listed in docs/plan.md §6, or the owner agrees to add it.

Then write the component README first (API, anatomy, keyboard, messages, CSS variables, tests). It is reviewed before any code.

## 7. Review checklist
- [ ] AGENTS.md MUST / MUST NOT rules hold.
- [ ] The component README is up to date and the conventions.md definition of done is met.
- [ ] Keyboard and axe tests pass, and were mutation-checked (break the behaviour and the test fails).
- [ ] Controlled and uncontrolled modes work. Attributes, `className` and `ref` pass through.
- [ ] Tokens only, logical properties only, and reduced motion is respected.
- [ ] Changeset present with the correct bump. Breaking changes have a migration path.
- [ ] Tested browser and screen-reader pairs are listed with the date.

## 8. Issues, conduct, security
- **Issue labels:** `bug`, `a11y`, `feature`, `docs`, `upstream`, plus `needs-repro`.
- **Triage:** a11y and security bugs are triaged first.
- **Conduct:** [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- **Security:** report privately as described in [SECURITY.md](SECURITY.md), never in public issues.
