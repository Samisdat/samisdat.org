# ADR 0031: Animationen in Demos folgen dem Viewport

Datum: 2026-12-12 · Status: Vorgeschlagen

## Kontext

Posts enthalten Demos, die sich von selbst bewegen: SMIL- und CSS-Animationen,
Canvas- und WebGL-Schleifen, eine Kurbel, drehende Farbkörper. Ein Teil davon
läuft über `DemoAnimation`, das per `IntersectionObserver` startet, sobald die
Demo zu 10 % sichtbar ist, und pausiert, wenn sie den Viewport verlässt. Bei
`prefers-reduced-motion` startet es nichts von selbst.

Das Verhalten ist nirgends festgehalten, und die Demos weichen voneinander ab:

- Manche Animationen laufen ohne `DemoAnimation` endlos, auch außerhalb des
  Viewports, und haben keine Pause.
- Manche starten nur auf Klick und laufen dann weiter, wenn man wegscrollt.
- `DemoAnimation` startet eine Demo beim Wiedereintritt erneut, auch wenn der
  Leser sie vorher ausdrücklich pausiert hat.

Bewegung, die man nicht sieht, kostet Akku und Rechenzeit. Bewegung, die man
nicht anhalten kann, lenkt beim Lesen ab und verstößt gegen WCAG 2.2.2
(Pause, Stop, Hide), sobald sie länger als fünf Sekunden läuft.

## Entscheidung

1. **Start im Viewport, Pause beim Verlassen.** Eine Demo-Animation startet,
   wenn die Demo in den Viewport kommt, und pausiert, wenn sie ihn verlässt.
   Kommt sie zurück, läuft sie weiter.
2. **Die Pause des Lesers gilt.** Hat der Leser pausiert, startet die Demo beim
   Wiedereintritt nicht von selbst. Nur Play setzt sie fort.
3. **Reduced Motion: nur der Leser.** Bei `prefers-reduced-motion: reduce`
   startet und stoppt eine Animation nur auf Interaktion: kein Autostart, keine
   automatische Pause. Animationen ohne Steuerung bleiben stehen.
4. **Jede Animation ist steuerbar.** Eine Animation, die von selbst startet, hat
   Play und Pause. Der Weg dahin ist `DemoAnimation`. Wer es nicht nutzen kann,
   bildet dasselbe Verhalten nach.
5. **Unsichtbar wird nicht gezeichnet.** Unabhängig vom Zustand rechnet eine
   Render-Schleife nur, solange ihre Fläche sichtbar ist.

`playOnce` bleibt als Variante für Interaktions-Demos (Ghost): Sie zeigen die
Geste einmal beim ersten Sichtbarwerden und starten danach nur auf Play.

## Konsequenzen

- Endlos laufende Animationen ohne Steuerung, etwa `DemoAnimationsMorphCoffee`
  und `DemoAnimationsMorphThumb`, kommen in `DemoAnimation` oder werden
  pausierbar.
- `DemoAnimation` merkt sich eine Pause des Lesers und überspringt danach den
  Autostart.
- `InkWheel` startet bisher nur auf Klick und läuft beim Wegscrollen weiter.
  Es folgt künftig den Regeln 1 und 2.
- Neue Demos werden gegen diese Regeln geprüft, Storybook-Tests decken
  Autostart und Reduced Motion ab.
