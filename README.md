# Blog Monorepo

This project is a pnpm workspace with 5 packages:

- `packages/panorama` — npm library (built with tsup, publishable to npm)
- `packages/website` — Next.js blog
- `packages/ui-components` — UI components (React/Linaria)
- `packages/storybook` — Storybook (stories, tests, Chromatic)
- `packages/tools` — shared utilities (React hooks, helpers)

---

## Structure

```
.
├── packages/
│   ├── panorama/        (library, publishable to npm)
│   ├── website/         (Next.js app, blog)
│   ├── ui-components/   (UI components)
│   ├── storybook/       (Storybook)
│   └── tools/           (shared utilities)
├── pnpm-workspace.yaml
├── package.json         (root, scripts)
└── README.md            (this file)
```

---

## Setup

```bash
# Install dependencies
pnpm install

# Build the panorama library and its colors (required before the first dev/storybook run, once per worktree)
pnpm bootstrap
```

**Deployment**: see [docs/deployment.md](./docs/deployment.md) for Chromatic (Storybook), Vercel (website) and npm (library).

---

## Root scripts

```bash
# Build the panorama library
pnpm build:lib

# Website dev (with Turbopack)
pnpm dev

# Build everything: panorama → website
pnpm build

# Storybook dev
pnpm storybook

# Build Storybook
pnpm build-storybook

# Both in parallel: library + website
pnpm dev:all
```

---

## npm vs pnpm command reference

| Task                       | npm                              | pnpm                                |
| -------------------------- | -------------------------------- | ----------------------------------- |
| **Install**                | `npm install`                    | `pnpm install`                      |
|                            | `npm ci`                         | `pnpm install --frozen-lockfile`    |
| **Add packages**           | `npm install lodash`             | `pnpm add lodash`                   |
|                            | `npm install -D vitest`          | `pnpm add -D vitest`                |
|                            | `npm install -P react` (peer)    | `pnpm add -P react`                 |
| **Remove packages**        | `npm uninstall lodash`           | `pnpm remove lodash`                |
| **Update**                 | `npm update`                     | `pnpm update`                       |
|                            | `npm update lodash --latest`     | `pnpm update lodash --latest`       |
| **One-off commands**       | `npx storybook@latest upgrade`   | `pnpm dlx storybook@latest upgrade` |
| **Audit**                  | `npm audit`                      | `pnpm audit`                        |
|                            | `npm audit fix`                  | `pnpm audit --fix`                  |
| **Run scripts**            | `npm run build`                  | `pnpm build`                        |
| **Monorepo: one package**  | `npm run build -w packages/blog` | `pnpm --filter blog build`          |
| **Monorepo: all packages** | `npm run build --workspaces`     | `pnpm -r build`                     |
| **List/info**              | `npm list lodash`                | `pnpm list lodash`                  |
|                            | `npm view lodash`                | `pnpm info lodash`                  |
| **Clear cache**            | `npm cache clean --force`        | `pnpm store prune`                  |
| **Global install**         | `npm install -g typescript`      | `pnpm add -g typescript`            |

---

## Common workflows

### Add a dependency to a package

```bash
# Add a dependency in packages/website
cd packages/website
pnpm add lodash

# Or from the root with --filter
pnpm --filter blog add lodash

# Then install from the root (optional, but recommended)
pnpm install
```

### Upgrade a package (e.g. Storybook)

```bash
# Option A: Storybook's own upgrade script
cd packages/storybook
pnpm dlx storybook@latest upgrade

# Option B: update manually
pnpm update @storybook/* --latest
pnpm install

# Then test
pnpm build-storybook
```

### Audit a package

```bash
# Inside the package
cd packages/ui-components
pnpm audit
pnpm audit --fix

# Or with --filter
pnpm --filter @samisdat/ui-components audit --fix
pnpm install  # from the root after changes
```

### Build all packages

```bash
pnpm build        # panorama + website (default)
pnpm -r build     # all packages with a build script
```

### Build a single package

```bash
pnpm --filter blog build
pnpm --filter @samisdat/wtal-panorama build:lib
```

---

## pnpm dlx — what is it?

`dlx` = **d**ownload and e**x**ecute (pnpm's equivalent of `npx`)

It downloads a package, runs a command, and then removes the package again. Useful for:

- **One-off commands**
- **Tools that should not stay installed**
- **Always using the latest version without updating**

```bash
# Upgrade Storybook (uses Storybook's upgrade logic)
pnpm dlx storybook@latest upgrade

# Run TypeScript without installing it
pnpm dlx typescript --version

# Create a new Next.js app
pnpm dlx create-next-app@latest
```

---

## Dependency ranges

In `package.json`:

| Syntax   | Meaning                                  | pnpm               |
| -------- | ---------------------------------------- | ------------------ |
| `^1.2.3` | `>=1.2.3 <2.0.0` (minor + patch updates) | Default            |
| `~1.2.3` | `>=1.2.3 <1.3.0` (patch updates only)    | Strict             |
| `1.2.3`  | Exact version                            | No updates         |
| `*`      | Any version                              | Not recommended    |
| `latest` | Latest version                           | with `pnpm update` |

pnpm uses a **lockfile** (`pnpm-lock.yaml`):

- All versions are **pinned**
- `pnpm install` is **deterministic** (same versions every time)
- `pnpm install --frozen-lockfile` fails if the lockfile is out of date (good for CI)

---

## Troubleshooting

### `pnpm install` fails

```bash
# Clear the local pnpm cache
pnpm store prune

# Regenerate the lockfile
rm pnpm-lock.yaml
pnpm install
```

### A package uses the wrong Node version

```bash
# Check the Node version
node --version

# pnpm uses the system Node, so update Node or use nvm
nvm use 20  # or your version
pnpm install
```

### Dependency conflict between packages

```bash
# Check the lockfile (there should be no duplicates)
pnpm ls lodash

# If needed, agree on a common version in the root package.json
# or use overrides in pnpm-workspace.yaml
```

---

## Links

- [pnpm docs](https://pnpm.io)
- [pnpm workspaces](https://pnpm.io/workspaces)
- [Storybook upgrade guide](https://storybook.js.org/docs/releases/upgrading)
- [Next.js docs](https://nextjs.org/docs)
