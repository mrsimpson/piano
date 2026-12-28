# Versuch: Hört das Mikrofon beide Hände?

28. Dezember 2026. **Ja, mit zwei Einschränkungen.** Der Versuch lief mit gemischten Klavieraufnahmen, nicht mit einem echten Klavier im Zimmer.

## Aufbau
Je ein Ton links und rechts, 17 Paare aus Ode und Kanon, leises und stärkeres Rauschen. Gespielt wurde richtig, rechts daneben,
links daneben, nur rechts oder nur links. Die Frage an das Verfahren: Sind beide erwarteten Töne zu hören?

## Ergebnis
| Verfahren | Urteil stimmt |
|---|---|
| `@spotify/basic-pitch` (Apache-2.0), neuronales Netz | 81 von 85 Fällen einer Stichprobe |
| eigene Suche nach Obertönen, einfache Fassung (Schwelle 0,3) | 434 von 510 |

- **Oktaven täuschen.** Alle vier Fehler des Netzes: Links erklang C oder G allein, und es hörte die Oktave darüber mit.
- **Zusätzliche Töne sind unsicher.** Alle erklungenen Töne und keine anderen erkannte das Netz nur in 38 von 85 Fällen.
- **Tempo offen.** Hier brauchte ein Durchlauf ohne Grafikkarte rund drei Sekunden. Auf echten Geräten ist nichts gemessen.

## Folgen für den Entwurf
- Die App fragt beim Mikrofon nur: „Klingen die erwarteten Töne?“ Sie behauptet nicht, welche falsche Taste gedrückt wurde.
- Spielen beide Hände eine Oktave, wertet sie die obere Note nicht.
- MIDI und Bildschirmtasten melden dagegen jede Taste genau.
- „Warten“ geht mit Mikrofon zuerst. „Im Takt“ folgt nur, wenn die Verzögerung auf echten Geräten klein genug ist.
- Vor dem Bau der Mikrofon-Eingabe: Versuch mit echtem Klavier, Tablet und Handy.
