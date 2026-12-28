# Eingabe und Taktmessung

Bestätigt am 28. Dezember 2026. Gesamtbild: `arc42/`.

## Drei Eingänge, eine Sprache
Auch die Eingabe hängt über Adapter an der App. Jeder meldet dasselbe: welcher Ton, wann, gedrückt oder losgelassen.

```
Bildschirmtasten ─► Adapter ─┐
MIDI ─────────────► Adapter ─┼─► { ton, an, zeit } ─► Vergleich mit dem Satz ─► Rückmeldung
Mikrofon ─────────► Adapter ─┘
```

Jeder Adapter sagt, was er kann. Die App verspricht nie mehr:

| | Bildschirm | MIDI | Mikrofon |
|---|---|---|---|
| richtiger Ton | ja | ja | ja, Oktaven unsicher |
| welche falsche Taste | ja | ja | nein |
| Spielweise „Warten“ | ja | ja | ja |
| Spielweise „Im Takt“ | ja | ja | erst nach Versuch auf echten Geräten |
| beide Hände | braucht ein Tablet | ja | ja |
| iPhone und iPad | ja | nein, Safari kann es nicht | ja, noch zu prüfen |

Welche Hand spielte, meldet kein Eingang. Die App schließt es aus dem Ton, den der Satz dort erwartet.

## Zwei Spielweisen
- **Warten:** Die App wartet, bis alle Töne der Stelle erklungen sind, egal in welcher Reihenfolge. Die Zeit zählt nicht.
- **Im Takt:** Ein Metronom zählt vor und läuft mit. Jeder Ton ist getroffen, zu früh, zu spät oder ausgelassen.

Übt man eine Hand, spielt die App auf Wunsch die andere. Das Loslassen werten wir in der ersten Version nicht.

## Woher die Zeit kommt
- **Eine Uhr für alles:** die Audio-Uhr des Browsers. Metronom, Begleitung und Vergleich richten sich nach ihr.
- **Die Zeit reist mit dem Ton.** Der Adapter stempelt den Ton, sobald er eintrifft. Der Kern rechnet nur mit diesem Stempel.
- **Den `tick` der Plattform nutzen wir nicht.** Er kommt alle 20 ms über `setInterval` und zählt Aufrufe, nicht die echte Zeit; bei Last
  liefe er der Musik nach. Stattdessen meldet die Oberfläche dem Kern die Audio-Zeit als Eingabe.
- **Das bleibt prüfbar:** Ein Durchspiel der Plattform kann Töne mit festen Zeiten enthalten und ergibt immer dasselbe Ergebnis.

## Verzögerung
Lautsprecher, Bluetooth und Mikrofon kommen zu spät. Vor dem ersten Spiel „Im Takt“ tippt man acht Schläge mit. Die App merkt sich
den mittleren Abstand je Eingang auf dem Gerät und zieht ihn ab.

## Was als getroffen gilt
Startwerte, geschätzt und mit Lernenden zu prüfen:
- Im Takt: bis 150 ms daneben ist getroffen, bei kurzen Tönen höchstens ein Viertel ihrer Länge, aber nie unter 60 ms.
- Ein Abschnitt sitzt, wenn 9 von 10 Tönen getroffen sind, zweimal hintereinander.
