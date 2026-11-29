# ADR 0028: Squash-Merge im PR statt lokalem Rebase-Flow

Datum: 2026-11-29 · Status: Akzeptiert (ersetzt ADR 0016)

## Kontext

ADR 0016 hat PRs lokal per Rebase gemergt, weil der Button „Rebase and
merge" die Commits unsigniert neu schreibt und Squash die Einzel-Commits
verwirft.

Seit Agenten über `samisbot` veröffentlichen (Nachtrag in ADR 0012), ist
das Bild ein anderes:

- Auf GitHub entsteht pro Push ein einzelner API-Commit der GitHub-App,
  den GitHub signiert. Die lokalen Einzel-Commits eines Branches überleben
  dort ohnehin nicht.
- Die Rulesets auf `main` verlangen einen PR, ein Approval, den an die App
  gebundenen Check `samisbot/gate`, signierte Commits und lassen als
  Merge-Methode nur Squash zu.
- Der lokale Flow pusht `main` direkt und rebased den Branch (neue SHAs,
  das Gate hängt am alten). Er funktioniert nur über den Admin-Bypass.

## Entscheidung

Der User merged im PR per **Squash**. GitHub signiert den Squash-Commit.
Titel und Body des PRs werden zur Commit-Message und sind deshalb
eigenständiger Text ohne Ticket-Bezug.

Das Script für den lokalen Rebase-Flow entfällt. Ein Rebase oder
Force-Push des Branches ist nicht nötig.

## Konsequenzen

- Ein Commit pro PR auf `main`: lineare History, jeder Commit „Verified".
- Die Einzel-Commits eines Branches verschwinden auf `main`. Ob ein Branch
  inhaltlich schon auf `main` ist, zeigen `git branch --merged` und
  `git cherry` nicht mehr; dafür dienen der PR-Status und ein Vergleich des
  Merge-Trees mit `main`.
- Offen, am ersten gemergten PR zu prüfen: wer Autor des Squash-Commits
  wird, wenn die App den PR angelegt hat.
- Eigene Änderungen und Dependabot-PRs tragen das Gate nicht. Dafür bleibt
  der Admin-Bypass nötig, bis `samisbot` einen Owner-Modus hat.

## Nachtrag 2026-11-29: Autor des Squash-Commits geprüft

PR #368 war der erste Squash-Merge nach diesem Flow (Commit `eb2f6565`).
Autor ist `samisdat <bastian@pertz.eu>`, Committer `GitHub`, die Signatur
ist von GitHub und gilt als verifiziert, es gibt genau einen Parent und
keine Trailer. Titel und Body des PRs wurden zur Commit-Message. Der PR
war allerdings vom User angelegt, nicht von der App. Der Fall „App legt den
PR an" (Draft mit Label `agent`) ist damit weiter ungeprüft und am ersten
`samisbot push` zu prüfen.
