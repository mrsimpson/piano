# Architekturentscheidungen

## Stück und Notation getrennt

Die App kennt nur den Satz. Verworfen: ABC überall im Code, weil dann jedes Stück an einem Format und einer Bibliothek hinge. Preis: Was das Modell nicht kennt, geht verloren; der Leser meldet es.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-satz-modell
title: Eigenes Satz-Modell mit Adaptern
addresses: qg-wachsen, qg-verstehen
:::
```

## ABC zuerst

Unsere Sätze schreiben wir in ABC: kurz, im Vergleich zweier Stände lesbar, von `abcjs` (MIT) gelesen und gezeichnet. Verworfen als erstes Format: MusicXML, zu lang zum Prüfen; MIDI, ohne Fingersatz und Notenschreibweise.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-abc
title: ABC als erstes Format
addresses: qg-wachsen, con-lizenz
:::
```

## Sätze vor dem Bauen erzeugen

Die Laufzeit lädt den Kern ohne die Plugins der App. Darum schreibt ein Befehl die Sätze als JSON, und die Prüfung in GitHub Actions schlägt an, wenn sie veraltet sind. Verworfen: ein eigenes Vite-Plugin, weil der Kern beim Prüfen seine Daten nicht fände.

```arc42
:::decision
status: proposed
date: 2026-12-28
id: dec-vorab
title: Fertige Sätze als erzeugtes JSON
addresses: con-plattform
:::
```

## Weg in app.yaml

Etappen sind Gruppen, Sätze sind Routen. Die Plattform verlangt die Datei ohnehin. Verworfen: eine zweite Datei für den Weg, weil sie dasselbe noch einmal sagte.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-weg
title: Etappen und Reihenfolge in src/app.yaml
addresses: qg-wachsen, con-plattform
:::
```

## Freischalten durch Bestätigen

Etappen öffnet man über eine Seite mit dem bisher Gelernten und „Ja, kann ich alles“. Die App prüft nichts nach. Verworfen: alles offen, weil das Freischalten fehlte; Proben zum Vorspielen, zu viel für die erste Version. Links öffnen ein Stück immer.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-selbsttest
title: Selbsttest als eine Seite
addresses: qg-wachsen
:::
```

## Audio-Uhr statt tick

Der `tick` kommt über `setInterval` und zählt Aufrufe. Bei Last liefe er der Musik nach. Darum kommt die Zeit als Eingabe. Durchspiele der Plattform bleiben möglich, weil sie Eingaben mit Werten kennen.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-uhr
title: Zeit kommt von der Audio-Uhr
addresses: qg-timing
:::
```

## Mikrofon bestätigt nur

Im [Versuch](../mikrofon-versuch.md) stimmte das Urteil über erwartete Töne in 81 von 85 Fällen, die genaue Liste aller Töne nur in 38. Darum sagt die App mit Mikrofon nie, welche falsche Taste es war. „Im Takt“ folgt erst nach einem Versuch auf echten Geräten.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-mikrofon
title: Mikrofon prüft nur erwartete Töne
addresses: qg-ehrlich, risk-mikrofon
:::
```

## Klang zuerst aus Obertönen

Das Verfahren aus `lernapps/musik` braucht keine Dateien und kein `fetch`. Aufnahmen klängen echter, wiegen aber rund 200 kB je Ton. Der Klang liegt hinter einer Schnittstelle und lässt sich tauschen, wenn er Lernende stört.

```arc42
:::decision
status: proposed
date: 2026-12-28
id: dec-klang
title: Berechneter Klavierklang in der ersten Version
addresses: con-datenschutz, risk-klang
:::
```

## Drei Eingänge, gebaut nacheinander

Bildschirm und MIDI melden jede Taste genau, darum kommen sie zuerst. Auf iPhone und iPad bleibt ohne MIDI nur Bildschirm oder Mikrofon. Das Mikrofon folgt nach dem Versuch auf echten Geräten. Verworfen: alle drei auf einmal, weil das größte Risiko dann das erste Stück aufhielte.

```arc42
:::decision
status: proposed
date: 2026-12-28
id: dec-reihenfolge
title: Erst Bildschirm und MIDI, dann Mikrofon
addresses: con-browser, risk-mikrofon
:::
```

## Lernstand nur im Browser

Gespeichert wird je Abschnitt das sichere Tempo, dazu Bestätigtes und Einstellungen. Alles Weitere berechnet die App. Preis: Wer das Gerät wechselt, beginnt neu.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-lernstand
title: Kleiner Lernstand auf dem Gerät
addresses: con-speicher, con-datenschutz
:::
```

## Hilfen einzeln schaltbar

Wer Noten kennt, beginnt mit Noten; wer sie nicht kennt, mit Balken. Farbe steht nie allein. Verworfen: getrennte Modi für Kinder und Erwachsene, weil dann alles doppelt entstünde.

```arc42
:::decision
status: accepted
date: 2026-12-28
id: dec-hilfen
title: Ansicht frei wählbar statt getrennter Modi
addresses: con-zugang
:::
```
