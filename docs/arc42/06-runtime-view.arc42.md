# Laufzeitsicht

## Im Takt spielen

Die Ansicht liest die Audio-Zeit und reicht sie dem Kern. Jeder Ton trägt seinen eigenen Stempel, darum schadet ein spätes Bild dem Urteil nicht.

```arc42
:::runtime-scenario
id: rs-im-takt
title: Ein Ton im Takt
trigger: Die lernende Person drückt eine Taste
involves: bb-midi, bb-tasten, bb-mikrofon, bb-klang, bb-ansicht, bb-notenbild, bb-lernstand, bb-archetype-runtime, bb-interactive-core, bb-uebung, bb-satz, bb-interactive-ui
:::
```

```arc42
:::diagram
id: ablauf-im-takt
view: sequence
notation: mermaid-sequence
scenario: rs-im-takt
aliases: midi=bb-midi, klang=bb-klang, ansicht=bb-ansicht, laufzeit=bb-archetype-runtime, uebung=bb-uebung, lernstand=bb-lernstand
:::
```

```mermaid
sequenceDiagram
    participant midi
    participant klang
    participant ansicht
    participant laufzeit
    participant uebung
    participant lernstand
    ansicht->>klang: Metronom und Begleitung planen
    midi->>klang: Zeit ablesen
    midi->>ansicht: Ton E4, Zeit 12,34 s
    ansicht->>laufzeit: Aktion Ton
    laufzeit->>uebung: step(Zustand, Ton)
    uebung-->>laufzeit: getroffen, zu früh oder zu spät
    laufzeit-->>ansicht: neuer Zustand
    ansicht->>lernstand: Abschnitt sitzt, Tempo sichern
```

## Etappe freischalten

Die Seite listet, was bisher dran kam. „Ja, kann ich alles“ öffnet die Etappe ohne Prüfung und wird gespeichert. „Noch nicht“ führt zum Stück mit dem ersten offenen Punkt.

```arc42
:::runtime-scenario
id: rs-freischalten
title: Etappe freischalten
trigger: Tippen auf eine geschlossene Etappe
involves: bb-ansicht, bb-interactive-ui, bb-interactive-core, bb-lernweg, bb-satz, bb-lernstand
:::
```

## Stück ergänzen

Autorin oder Autor legt zwei Dateien und einen Eintrag im Weg an und ruft den Befehl auf. Bei einem Fehler nennt er Datei und Takt, und es entsteht kein neuer Satz.

```arc42
:::runtime-scenario
id: rs-ergaenzen
title: Stück ergänzen
trigger: Neue Datei in src/data/stuecke
involves: bb-satz-werkzeug, bb-pruefung, bb-abc-leser, bb-interactive-data, bb-interactive-core
:::
```
