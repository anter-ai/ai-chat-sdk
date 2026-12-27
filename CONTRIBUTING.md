# Contributing to `@anter-ai/ai-chat-sdk`

Thank you for your interest in contributing. This document covers everything you need to get started — from setting up a local development environment to opening a pull request.

---

## Table of contents

- [The agnostic contract](#the-agnostic-contract)
- [Ways to contribute](#ways-to-contribute)
- [Development setup](#development-setup)
- [Project structure](#project-structure)
- [Making changes](#making-changes)
- [Testing](#testing)
- [Code style](#code-style)
- [Commit messages](#commit-messages)
- [Opening a pull request](#opening-a-pull-request)
- [Cutting a `dist` snapshot](#cutting-a-dist-snapshot)
- [Reporting bugs](#reporting-bugs)
- [Requesting features](#requesting-features)

---

## The agnostic contract

**This is the most important rule in this codebase.** The SDK is 100% industry-agnostic by design — it works equally for legal, finance, healthcare, customer support, GRC, or any other vertical. The core (`src/`) must never contain domain-specific concepts.

Before writing any code, ask yourself:

- Does my change introduce a term that only makes sense in one industry (e.g. `frameworkId`, `rfpMode`, `compliance`, `audit`, `vendor`)?
- Does any new UI string address the user as if they work in a specific domain?
- Would a developer building a legal tech product be confused about why this exists?
- Does any new config option only make sense for one vertical?

If any answer is "yes", redesign the change. If you're unsure, open an issue first and describe the use case — we're happy to help find a generic solution.

The only file allowed to contain domain-specific logic is `src/adapters/Anter-adapter.ts`. Everything else must be generic.

---

## Ways to contribute

- **Bug fixes** — If you found a bug and can reproduce it reliably, a fix is always welcome. Open an issue first for anything non-trivial so we can align on the approach.
- **New plugin slots** — If you need a new injection point in the SDK's surfaces, open a feature request. Slots must be position-descriptive and domain-agnostic (e.g. `headerActions`, `emptyStateFooter`).
- **New extension points** — If your use case cannot be served by the current `ChatAdapter` interface, slash command registry, artifact registry, or plugin slots, propose a new generic extension point.
- **Documentation improvements** — Fixes to README examples, typos, or missing documentation are always welcome without opening an issue first.
- **Tests** — Untested code paths are fair game. New tests for existing behavior that aren't covered are a great first contribution.

If you're planning a large change, open an issue first. A quick alignment check before you write code saves everyone time.

---

## Development setup

### Prerequisites

- **Node.js** 22.18 or later (required by the `tsup` build)
- **pnpm** 9 or later (the build scripts use `pnpm`)

```bash
npm install -g pnpm
```

### Fork and clone

```bash
# Fork on GitHub, then:
git clone https://github.com/YOUR_USERNAME/ai-chat-sdk.git
cd ai-chat-sdk
```

### Install dependencies

```bash
pnpm install
```

### Build

```bash
pnpm build       # Production build (clean → tsup → type declarations → copy CSS)
pnpm dev         # Watch mode — recompiles on every save
```

### Verify everything works

```bash
pnpm check-all   # Runs format check → lint → type check → build in sequence
```

All four steps must pass before opening a PR.

---

## Project structure

```
src/
  headless/
    context/     # ChatProvider and ChatStateProvider context
    hooks/       # useChat, useArtifacts, useSources, useChatContext, …
    types/       # All TypeScript interfaces and types
    utils/       # Pure utility functions
  ui/
    composer/    # Message input area
    messages/    # Message list and individual message bubbles
    shell/       # ChatShell — full-page layout with sidebar and panels
    widget/      # ChatWidget — floating popover
    artifact-panel/
    sources-panel/
    command-palette/
    empty-state/
    …
  adapters/      # AnterAdapter (domain-specific; isolated here on purpose)
  styles/        # Pre-built CSS (ais-* prefix throughout)
  extensions/    # Slash command and command palette registries
  index.ts       # Main barrel export
```

The layered entry points map directly to source directories:

| Entry point                      | Source                        |
| -------------------------------- | ----------------------------- |
| `@anter-ai/ai-chat-sdk`          | `src/index.ts`                |
| `@anter-ai/ai-chat-sdk/headless` | `src/headless/index.ts`       |
| `@anter-ai/ai-chat-sdk/adapters` | `src/adapters/index.ts`       |
| `@anter-ai/ai-chat-sdk/types`    | `src/headless/types/index.ts` |

---

## Making changes

### Adding a new feature

1. **Types first** — define interfaces in `src/headless/types/`
2. **Logic** — implement state and side-effects in a hook under `src/headless/hooks/`
3. **UI** — build the component in `src/ui/<feature>/`
4. **Exports** — add to `src/index.ts` (UI) and/or `src/headless/index.ts` (hooks/types)
5. **Tests** — add a `*.spec.ts` / `*.spec.tsx` file adjacent to the source

### Adding a new plugin slot

New slots go in `src/headless/types/plugins.ts`. Slot names must describe **position**, not purpose:

```typescript
// Good — describes where
composerActions?: React.ReactNode;
headerActions?: React.ReactNode;
emptyStateFooter?: React.ReactNode;

// Bad — describes domain intent (violates agnostic contract)
rfpControls?: React.ReactNode;
complianceActions?: React.ReactNode;
```

Then render the slot in the appropriate UI component and document it in `README.md`.

### Modifying the `ChatAdapter` interface

The `ChatAdapter` interface is a public API that all consumers implement. Any breaking change requires a major version bump. Adding optional methods is non-breaking.

### Modifying styles

All styles use the `ais-` prefix. `ChatProvider` renders a `[data-chat-provider]` wrapper — all SDK selectors should be scoped to it. Do not introduce new runtime style dependencies (no Tailwind runtime, no CSS-in-JS).

This applies to component markup too: never lay a component out with Tailwind utility classes (`flex`, `w-full`, `text-left`, `pl-6`, `space-y-*`). The SDK ships static CSS, so those classes match nothing in a host that does not compile Tailwind over `node_modules` — which Tailwind v4 does not do by default, since `node_modules` is normally gitignored. The element then falls back to UA defaults (a `<button>` centers its text, indentation disappears). Add an `ais-` class and a rule in `src/styles/styles-no-base.css` instead; `src/ui/messages/reasoning-block.spec.tsx` shows how to assert this in a test.

---

## Testing

```bash
pnpm test          # Run all tests once
pnpm test:watch    # Watch mode
```

Tests live in `*.spec.ts` / `*.spec.tsx` files adjacent to their source. The test setup uses Jest with `ts-jest`.

All new code paths need tests. At minimum: a success case and at least one error/edge case.

---

## Code style

- **TypeScript** — explicit types preferred; avoid `any`
- **Imports** — use `import type { … }` for type-only imports
- **Formatting** — single quotes, 2-space indent, trailing commas (enforced by Prettier)
- **Comments** — only when the **why** is non-obvious; don't explain what the code does

Prettier and ESLint handle enforcement automatically:

```bash
pnpm format    # Auto-fix formatting
pnpm lint      # Check linting
pnpm type-check
```

---

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add emptyStateFooter plugin slot
fix: prevent duplicate slash command registration on hot reload
docs: add ChatWidget fullChatUrl example to README
test: cover context_required SSE event parsing
refactor: extract useScrollPin into useStickyBottom
```

Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `build`, `ci`.

Keep the subject line under 72 characters. Add a body if the motivation isn't obvious from the diff.

---

## Opening a pull request

1. Fork the repo and create a branch from `main`:
   ```bash
   git checkout -b feat/my-feature
   ```
2. Make your changes and add tests.
3. Run `pnpm check-all` — all steps must pass.
4. Push your branch and open a PR against `main`.
5. Fill out the PR template checklist, especially the agnostic contract section.

PRs that touch the public API (`ChatAdapter`, `ChatConfig`, `ChatStrings`, `ChatPlugins`) must update `README.md` in the same PR.

---

## npm release preparation

The package is prepared for its first public release as `@anter-ai/ai-chat-sdk`.
The existing Git `dist` snapshots may still contain the old `@anter/ai-chat-sdk`
package name until a new snapshot is published. Existing consumers should migrate
only after the new npm package or a matching Git snapshot is available.

Before publishing, verify npm scope access and configure the repository `NPM_TOKEN`
secret with permission to publish this package. Merge the release changes, confirm
`pnpm check-all` and both SDK and adapter tests pass, and create a GitHub release
whose tag is `v` followed by the exact `package.json` version (for example `v0.1.0`).
The npm workflow validates the tag, runs checks and tests, installs the packed SDK
in an isolated consumer, and publishes with provenance. GitHub prereleases are not
published to npm by this workflow; stable releases must use a stable package version.
Publishing a stable release triggers a public npm publish; package versions cannot be overwritten. The adapter is a separate workspace package
and is not included in this release.

## Cutting a `dist` snapshot

Consumers can install a published Git snapshot through a plain git
dependency, with no build step:

```json
"@anter-ai/ai-chat-sdk": "git+https://github.com/anter-ai/ai-chat-sdk.git#dist"
```

This works against a dedicated orphan branch (`dist`) that holds nothing but a prebuilt
snapshot — `dist/` (JS, `.d.ts`, and the stylesheets), `LICENSE`, `README.md`, and a
`package.json` with `devDependencies` **and `scripts`** stripped out. Dropping `scripts` is
what makes the branch installable at all: the source manifest carries a `prepare` hook that
rebuilds from `src/`, and pnpm runs `prepare` on every git dependency — on a branch with no
`src/` and no devDependencies, that hook would fail every consumer's install.

### Publish from GitHub Actions (preferred)

[`.github/workflows/publish-dist.yml`](.github/workflows/publish-dist.yml) is **manual only**
(`workflow_dispatch`). It does not run on push. From the Actions tab, run **Publish dist**,
pick the branch/ref to build from (usually `main`), and choose a channel:

| Channel     | Updates            | Consumer install ref |
| ----------- | ------------------ | -------------------- |
| `dist`      | `origin/dist`      | `#dist`              |
| `dist-beta` | `origin/dist-beta` | `#dist-beta`         |

`dist-beta` never updates `origin/dist`. Promote to production by running the workflow again
with channel `dist` from the same source revision (or locally with `pnpm publish:dist`).

### Publish locally

To cut a production snapshot after a change:

```bash
pnpm publish:dist
```

This runs (in order): `check-all` (format → lint → type-check → build), `test`,
`prepare:git-dist` (stages `.git-dist/`), `deploy:git-dist` (imports the clean orphan commit as
the local `dist` branch), then `git push -u origin dist --force-with-lease`. Any gate failure
stops the chain before anything is staged or pushed. Equivalent to running by hand:

```bash
pnpm check-all
pnpm test
pnpm prepare:git-dist   # stages .git-dist/
pnpm deploy:git-dist    # imports the clean orphan commit

git push -u origin dist --force-with-lease
```

### Beta snapshots

A second orphan branch, `dist-beta`, provides a trial channel before promotion:

```json
"@anter-ai/ai-chat-sdk": "git+https://github.com/anter-ai/ai-chat-sdk.git#dist-beta"
```

```bash
pnpm publish:dist-beta
```

Same gate and build chain as `publish:dist`, then deploys to local `dist-beta` and pushes it
via `scripts/push-git-dist.mjs`. **`publish:dist-beta` never updates `origin/dist`.**

Pin an immutable beta SHA with `git rev-parse dist-beta` when you need a frozen trial install.

`prepare:git-dist` refuses to stage anything unless every path reachable from the `exports` map
exists on disk. The stylesheets are the ones that realistically go missing — they are copied by
a trailing `cp` in the build script rather than emitted by tsup, so a partial build leaves the
JS in place and the CSS absent.

Consumers pin the branch head through their own lockfile; on the `agent-builder` side that is
`pnpm bump:ai-chat-sdk`. Once this package is published to npm, prefer a real
`"@anter-ai/ai-chat-sdk": "^x.y.z"` dependency instead — the git branches are an early-access
convenience, not a long-term distribution channel.

---

## Reporting bugs

Use the [Bug report](.github/ISSUE_TEMPLATE/bug_report.yml) issue template. Include:

- SDK version (`npm ls @anter-ai/ai-chat-sdk`)
- React version
- A minimal reproduction (a codesandbox or a short code snippet is ideal)
- What you expected vs. what you got

---

## Requesting features

Use the [Feature request](.github/ISSUE_TEMPLATE/feature_request.yml) issue template. Describe the **use case** first — not the implementation. A clear problem statement makes it much easier to design a generic solution that works for many consumers, not just one domain.

---

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
