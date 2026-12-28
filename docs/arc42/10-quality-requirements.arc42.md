# Qualitätsanforderungen

## Ehrliche Rückmeldung

Wer richtig spielt und „falsch“ hört, verliert das Vertrauen. Im Zweifel schweigt die App.

```arc42
:::quality-goal
id: qg-ehrlich
title: Ehrliche Rückmeldung
priority: high
:::
```

## Genaues Timing

Das Urteil über früh und spät stimmt, auch wenn das Gerät beschäftigt ist.

```arc42
:::quality-goal
id: qg-timing
title: Genaues Timing
priority: high
:::
```

## Günstig wachsendes Repertoire

Vielfalt entsteht nur, wenn ein neues Stück wenig kostet.

```arc42
:::quality-goal
id: qg-wachsen
title: Günstig wachsendes Repertoire
priority: high
:::
```

## Verständlicher Code

Ein anderer Mensch oder Assistent findet sich schnell zurecht.

```arc42
:::quality-goal
id: qg-verstehen
title: Verständlicher Code
priority: medium
:::
```

## Richtig gespielt mit Mikrofon

Zielwert, auf echten Geräten noch zu messen.

```arc42
:::quality-scenario
id: qs-mikrofon
title: Richtiges wird erkannt
quality: qg-ehrlich
stimulus: Beide Hände spielen die erwarteten Töne auf einem echten Klavier
response: Die App bestätigt sie
metric: mindestens 95 von 100 richtigen Stellen bestätigt
:::
```

## Bild kommt zu spät

Der Test hält die Oberfläche künstlich an.

```arc42
:::quality-scenario
id: qs-last
title: Urteil unter Last
quality: qg-timing
stimulus: Die Oberfläche steht 200 ms still, während ein MIDI-Ton eintrifft
response: Das Urteil richtet sich nach dem Zeitstempel des Tons
metric: Abweichung höchstens 10 ms
:::
```

## Neues Stück

Änderungsszenario.

```arc42
:::quality-scenario
id: qs-neues-stueck
title: Stück ohne Code
quality: qg-wachsen
stimulus: Ein gemeinfreies Stück kommt dazu
response: Es erscheint im Weg, spielbar in allen Ansichten
metric: zwei neue Dateien, ein Eintrag, null Zeilen Code
:::
```

## Neues Format

Änderungsszenario.

```arc42
:::quality-scenario
id: qs-neues-format
title: MusicXML ergänzen
quality: qg-verstehen
stimulus: Ein Leser für MusicXML kommt dazu
response: Alle Prüfungen gelten auch für ihn
metric: keine Änderung in Kern und Oberfläche
:::
```
