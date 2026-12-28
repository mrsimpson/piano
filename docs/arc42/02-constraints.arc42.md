# Randbedingungen

## Laufzeit der Plattform bleibt unverändert

Die App nutzt den Archetyp `interactive` von `@lernapps/app-templates`. Er gibt den Kern mit `start`, `step` und `tick`, die Startseite und die Routen vor.
Er lädt den Kern beim Bauen ohne die Plugins der App.

```arc42
:::constraint
id: con-plattform
title: Archetyp interactive, Laufzeit unverändert
category: technical
source: lernapps.net
:::
```

## Nichts verlässt das Gerät

Kein Konto, kein Tracking, keine Anfrage an fremde Server. Eigener Code darf kein `fetch` nutzen, darum liegt alles im Paket.
Das Mikrofon wird im Browser ausgewertet; nichts wird aufgenommen oder gesendet.

```arc42
:::constraint
id: con-datenschutz
title: Kein Konto, kein Tracking, keine Netzanfrage
category: organizational
source: lernapps.net
:::
```

## Wenig Speicher

Je App erlaubt die Plattform 100 kB im Browser, nur über `createStorage`.

```arc42
:::constraint
id: con-speicher
title: Höchstens 100 kB Lernstand
category: technical
source: @lernapps/tooling
:::
```

## Bedienbar für alle

WCAG 2.1 AA und eine Breite von 360 px. Farbe ist nie der einzige Hinweis.

```arc42
:::constraint
id: con-zugang
title: WCAG 2.1 AA und 360 px
category: organizational
source: lernapps.net
:::
```

## Grenzen der Browser

Safari auf iPhone und iPad kennt kein Web MIDI. Ton und Mikrofon starten erst nach einem Tippen.

```arc42
:::constraint
id: con-browser
title: Kein Web MIDI auf iPhone und iPad
category: technical
source: caniuse.com/midi, geprüft 2026-12-28
:::
```

## Freie Inhalte

Nur gemeinfreie Werke in eigenen Sätzen, nur Pakete mit offener Lizenz. Jeder Satz nennt seine Quelle.

```arc42
:::constraint
id: con-lizenz
title: Gemeinfreie Werke, offene Lizenzen
category: organizational
source: lernapps.net
:::
```
