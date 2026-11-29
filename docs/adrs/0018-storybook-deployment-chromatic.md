# ADR 0018: Storybook-Deployment via Chromatic

Datum: 2026-07-13 · Status: Akzeptiert (umgesetzt in PR #21)

## Kontext

Storybook ist die einzige Komponenten-Dokumentation und das visuelle
Testwerkzeug des Repos (ADR 0008). Es wurde im CI-Gate zwar gebaut, das
Artefakt aber nirgends deployed — die Doku war nur lokal erreichbar.
Optionen waren ein statisches Hosting des Builds (z.B. zweites
Vercel-Projekt) oder Chromatic, dessen Addon bereits installiert war.

## Entscheidung

Storybook wird über **Chromatic** deployed
(`.github/workflows/chromatic.yml`):

- Jeder PR bekommt Visual-Regression-Tests plus Preview-Link.
- Pushes auf `main` deployen automatisch; Änderungen gelten dort als
  akzeptierte Baseline (`autoAcceptChanges: main`).
- Details: `docs/deployment.md`.

Damit gibt es Hosting **und** visuelle Regression in einem Dienst, statt
nur statisches Hosting.

## Konsequenzen

- Benötigt `CHROMATIC_PROJECT_TOKEN` als Actions-Secret.
  **Dependabot-getriggerte Läufe bekommen keine Actions-Secrets** — der
  Job wird für `github.actor == 'dependabot[bot]'` übersprungen
  (Bumps brauchen keine visuelle Regression).
- Chromatic-Freigaben (Baseline-Änderungen auf PRs) sind ein manueller
  Review-Schritt des Users.
- Kostenlos im Free-Tier; bei Limit-Themen wäre der Fallback ein
  statisches Hosting des `build-storybook`-Artefakts.

## Nachtrag 2026-11-29: nur manuelle Läufe

Das Snapshot-Budget des Free-Tiers ist knapp. Der Workflow läuft deshalb
nur noch manuell (`workflow_dispatch`), nicht mehr bei Push oder PR:

- Auf einem Feature-Branch gestartet, liefert er die visuelle Regression
  vor dem Merge.
- Auf `main` gestartet, deployed er die Doku und schreibt die Baseline fort
  (`autoAcceptChanges: main`).
- Die gehosteten Stories sind so aktuell wie der letzte manuelle Lauf.
- Die Dependabot-Ausnahme im Job entfällt, weil Dependabot den Workflow
  nicht manuell starten kann.
