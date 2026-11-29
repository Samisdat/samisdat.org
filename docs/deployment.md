# Deployment Setup

Dieses Dokument beschreibt die Deployment-Konfiguration für das Blog-Monorepo.

---

## Storybook (Chromatic)

Die Storybook-Dokumentation wird via **Chromatic** deployed, und zwar nur
manuell (der Free-Plan hat ein monatliches Snapshot-Budget):

- **Auf einem Feature-Branch**: Visual Regression Tests + Preview-Link, um
  Änderungen vor dem Merge zu prüfen
- **Auf `main`**: Deployment der Doku, Änderungen werden auto-akzeptiert

### Einrichtung (einmalig)

1. **Chromatic-Account anlegen**:
    - Gehe zu [chromatic.com](https://www.chromatic.com)
    - Sign in with GitHub

2. **Projekt erstellen**:
    - "Add Project" → Repository auswählen
    - Notiere das **Project Token** (beginnt mit `chpt_...`)

3. **GitHub Secret hinzufügen**:
    - In diesem Repo: Settings → Secrets and variables → Actions
    - New repository secret:
        - Name: `CHROMATIC_PROJECT_TOKEN`
        - Value: Das Token von Chromatic (Format `chpt_<project-token>`)
    - ⚠️ **Wichtig**: Token NICHT in Code committen!

### Workflow

Nach dem Setup startest du den Workflow selbst: GitHub → Actions →
„Chromatic Deployment" → „Run workflow", dort den Branch wählen.

- Auf `main` wird die Doku deployed und die Baseline fortgeschrieben.
- Auf einem Feature-Branch erscheint der Chromatic-Check am Commit:
    - ✅ Keine visuellen Änderungen → auto-pass
    - ⚠️ Änderungen erkannt → Review auf Chromatic-Dashboard
- Es gibt keine automatischen Läufe bei Push oder PR. Die gehosteten Stories
  sind deshalb so aktuell wie der letzte manuelle Lauf auf `main`.

### Konfiguration

- **Workflow**: `.github/workflows/chromatic.yml`
- **Config**: `packages/storybook/chromatic.config.json`

**Wichtige Config-Optionen**:

- `autoAcceptChanges: "main"` — Änderungen auf main werden automatisch akzeptiert
- `onlyChanged: true` — Nur Stories bauen, die sich geändert haben (schneller)
- `exitZeroOnChanges: true` — CI schlägt nicht fehl bei visuellen Änderungen

### Links

- [Chromatic Docs](https://www.chromatic.com/docs/)
- [Chromatic GitHub Action](https://github.com/chromaui/action)

---

## Website (Vercel)

Die Website (`packages/website`) wird via Vercel deployed:

- Root `package.json` enthält:
    - `deploy:preview` — Preview-Deployment
    - `deploy:prod` — Production-Deployment

Details siehe Vercel-Dashboard.

---

## Library (npm)

Das `panorama`-Package wird via GitHub Actions zu npm published:

- Workflow: `.github/workflows/npm-publish.yml`
- Trigger: Git-Tag mit Pattern `v*` (z.B. `v1.0.0`)

Details siehe [npm-publish.yml](.github/workflows/npm-publish.yml).
