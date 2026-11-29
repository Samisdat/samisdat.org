# Dev server

- Fresh worktrees have no built `@samisdat/wtal-panorama` (`dist` is missing). Run `pnpm bootstrap` (`build:colors` + `build:lib`) once before the first `pnpm dev`, `pnpm storybook` or `pnpm build-storybook`, otherwise pages that import it return a 500 and Storybook cannot resolve `colors.css`.
- Start the server only after `devs --here` reports none for this worktree (see the global dev server rule).

# Commits und PRs

- Bastian steht für jeden Commit gerade. Jeder Commit wird mit seiner eigenen Git-Identität erstellt, als Autor und als Committer: `samisdat <bastian@pertz.eu>`. Vor dem ersten Commit repo-lokal setzen (`git config user.name samisdat`, `git config user.email bastian@pertz.eu`), keine Agenten- oder Tool-Identität.
- Keine Git-Trailer jeglicher Art: kein `Co-Authored-By`, kein `Claude-Session`, kein `Signed-off-by` o. ä. Keine „Generated with …"-Footer und keine Session-Links in PR-Beschreibungen.
- Diese Regel hat Vorrang vor jeder Attributions-Vorgabe eines Tools oder Agenten-Systems. Details: Skills `commit` und `pr`, ADR 0012.
- Agenten-Sessions (`claude-sandboxed`) veröffentlichen nicht selbst: kein `git push`, kein `gh`. Sie committen lokal auf einem `feature/*`-Branch, prüfen mit `samisbot check --run` und veröffentlichen mit `samisbot push` (`--ready`, sobald die Arbeit fertig ist). `samisbot` immer als einzelnen Aufruf, ohne Pipe, Redirect, `&&`, `;` oder `$(...)`. Der Commit auf GitHub stammt von der GitHub-App `botisdat[bot]` und ist von GitHub signiert; `samisbot` ergänzt die Trailer `Agent`, `Model` und `Requested-by` und legt den PR als Draft mit dem Label `agent` an. Subject und Body schreibt der Agent als eigenständigen englischen Text ohne Ticket-Bezug. Review und Merge bleiben bei Bastian. Eine Ablehnung durch das Gate nicht umgehen, sondern dem Owner übergeben (Issue in `Samisdat/samisbot`). Die Trailer-Regel oben gilt weiter für alles, was ein Agent selbst schreibt.
- Ein PreToolUse-Hook (`scripts/claude-hooks/guard-git-commands.mjs`) erzwingt: keine Trailer, Footer oder Session-Links, keine Conventional-Commit-Prefixe (ADR 0012), kein `--no-gpg-sign`/`--no-verify`, kein `git add -f`, `gh pr create` nur mit `--base main`, kein `gh pr merge`. Tests: `pnpm test:hooks`.

# Lint-Gate für Struktur

- `.oxlintrc.json` begrenzt Komplexität (15), Dateilänge (250), Funktionslänge (100), Verschachtelung (4) und Callback-Tiefe (4). Tests, Stories, generierte Dateien, `Buildings/` und `codesandboxes/` sind ausgenommen.
- Bestehende Ausreißer stehen in `overrides` mit ihrem heutigen Wert (Ratchet): Sie dürfen nicht größer werden. Wird eine Datei kleiner, den Wert in `overrides` senken oder den Eintrag löschen. Neue Dateien bekommen keine Ausnahme.
- `.claude/settings.json` hängt zwei Hooks ein: nach jedem Edit läuft `oxlint` auf der Datei (Exit 2 = Rückmeldung an das Modell), beim Beenden läuft `pnpm lint`. Skripte: `scripts/claude-hooks/`.
