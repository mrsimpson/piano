# Piano Buddy

Eine interaktive App, mit der Anfänger jeden Alters Klavier lernen: kostenlos, ohne Konto, im Browser.

Den Anfang macht ein Akustik-Test: Die App zeigt Tasten, du drückst sie auf deinem Klavier, und sie sagt, was das Mikrofon gehört
hat.

Die App entsteht gerade. Später zieht sie nach [Piano Buddy](https://github.com/mrsimpson/pianobuddy) um und behält dessen bunten
Einstieg für kleine Kinder als Modus. Der Stand der Planung liegt in `.vibe/`.

## Mitbauen

- `npm ci`, dann `npm run dev`
- `npx --no -- lernapps check` prüft alles, was auch GitHub Actions prüft.
- Architektur: [gebaut](docs/arc42), [geplant](docs/target-architecture). Inhalte: `.agents/skills/app-content/SKILL.md`.
