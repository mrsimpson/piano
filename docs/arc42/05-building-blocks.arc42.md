# Bausteinsicht

Die Namen Laufzeit, Kern, Oberfläche und Daten folgen dem Archetyp `interactive`. Beim Anlegen der App ziehen die Teile darunter in dessen Vorlage um.

## Ebene 1

```arc42
:::diagram
id: bausteine-ebene-1
view: building-block
notation: mermaid
:::
```

```mermaid
flowchart TB
    bb-archetype-runtime["Laufzeit der Plattform"]
    bb-interactive-ui["Oberfläche"]
    subgraph bb-interactive-core["Kern"]
        bb-satz["Satz"]
    end
    bb-interactive-data["Daten"]
    bb-satz-werkzeug["Satz-Werkzeug"]
    bb-archetype-runtime -->|"if-kern"| bb-interactive-core
    bb-archetype-runtime -->|"if-wurzel"| bb-interactive-ui
    bb-interactive-core -->|"if-inhalte"| bb-interactive-data
    bb-satz-werkzeug -->|"if-quellen"| bb-interactive-data
    bb-interactive-ui -->|"if-satz"| bb-satz
    bb-interactive-ui -->|"if-lernweg"| bb-interactive-core
```

## Laufzeit der Plattform

Fremder Baustein. Er baut die Seiten, hält den Zustand des Kerns und reicht Eingaben weiter.

```arc42
:::building-block
id: bb-archetype-runtime
title: Laufzeit der Plattform
technology: @lernapps/app-templates, Vue
requires: if-kern, if-wurzel
:::
```

### Seiten

Startseite, App-Seite und je Satz eine feste Adresse.

```arc42
:::interface
id: if-seiten
title: Seiten und Adressen
provider: bb-archetype-runtime
protocol: HTTPS, statische Dateien
:::
```

## Daten

Alles, was man ergänzt, ohne Code zu schreiben: Quelldateien der Sätze, Lektionen, Weg, Können, Ablauf. Dazu die erzeugten Sätze. Aufbau: [Ablage](../ablage.md).

```arc42
:::building-block
id: bb-interactive-data
title: Daten
technology: ABC, YAML, JSON
implements: concept-koennen
:::
```

### Quellen

ABC oder MusicXML je Satz, YAML je Lektion, Etappen und Reihenfolge in `src/app.yaml`.

```arc42
:::interface
id: if-quellen
title: Quelldateien
provider: bb-interactive-data
protocol: Dateien
:::
```

### Inhalte

Geprüfte Sätze, Lektionen, Können und Weg als JSON.

```arc42
:::interface
id: if-inhalte
title: Fertige Inhalte
provider: bb-interactive-data
protocol: JSON-Import
:::
```

## Satz-Werkzeug

Läuft vor dem Bauen, nie im Browser. Es liest die Quellen, prüft sie und schreibt die fertigen Inhalte.
Es lehnt ab, was das Modell nicht kennt, statt es zu verschlucken.

```arc42
:::building-block
id: bb-satz-werkzeug
title: Satz-Werkzeug
technology: TypeScript, Node
requires: if-quellen
implements: concept-adapter
:::
```

```arc42
:::diagram
id: bausteine-werkzeug
view: building-block
notation: mermaid
roots: bb-satz-werkzeug
:::
```

```mermaid
flowchart TB
    subgraph bb-satz-werkzeug["Satz-Werkzeug"]
        bb-pruefung["Prüfung"]
        bb-abc-leser["ABC-Leser"]
    end
    bb-abc-leser -.->|"if-leser"| bb-pruefung
```

### Befehl

Prüft und wandelt alle Stücke. Je Fehler eine Zeile mit Datei und Takt.

```arc42
:::interface
id: if-satz-befehl
title: Befehl zum Prüfen und Wandeln
provider: bb-satz-werkzeug
protocol: Kommandozeile
:::
```

### Prüfung

Gleich lange Hände je Takt, Umfang und Sprünge passend zur Lektion, höchstens ein neues Können, Voraussetzungen vorher, Quelle genannt.

```arc42
:::building-block
id: bb-pruefung
title: Prüfung
technology: TypeScript
parent: bb-satz-werkzeug
:::
```

#### Leser

`lies(text)` ergibt einen Satz und eine Liste dessen, was nicht verstanden wurde.

```arc42
:::interface
id: if-leser
title: Leser für ein Notenformat
provider: bb-pruefung
protocol: TypeScript
:::
```

### ABC-Leser

Erster Adapter, gebaut auf `abcjs`. Ein Leser für MusicXML folgt mit dem ersten Stück, das so vorliegt.

```arc42
:::building-block
id: bb-abc-leser
title: ABC-Leser
technology: abcjs
parent: bb-satz-werkzeug
realizes: if-leser
:::
```

## Kern

Reine Logik ohne Browser. Er kennt Satz, Übung und Lernweg, aber weder ABC noch MIDI.

```arc42
:::building-block
id: bb-interactive-core
title: Kern
technology: TypeScript
requires: if-inhalte
implements: concept-uhr, concept-koennen
:::
```

```arc42
:::diagram
id: bausteine-kern
view: building-block
notation: mermaid
roots: bb-interactive-core
:::
```

```mermaid
flowchart TB
    subgraph bb-interactive-core["Kern"]
        bb-satz["Satz"]
        bb-uebung["Übung"]
        bb-lernweg["Lernweg"]
    end
    bb-uebung -->|"if-satz"| bb-satz
    bb-lernweg -->|"if-satz"| bb-satz
```

### Kernvertrag

`start` und `step` der Plattform. Töne und Audio-Zeit kommen als Aktionen mit Wert.

```arc42
:::interface
id: if-kern
title: Kernvertrag
provider: bb-interactive-core
protocol: start, step
:::
```

### Lernweg abfragen

Offene Etappen, nächster Vorschlag, Liste für den Selbsttest.

```arc42
:::interface
id: if-lernweg
title: Lernweg abfragen
provider: bb-interactive-core
protocol: TypeScript
:::
```

### Satz

Das Modell der Musik. Zeiten sind Brüche einer Viertel.

```arc42
:::building-block
id: bb-satz
title: Satz
technology: TypeScript
parent: bb-interactive-core
:::
```

#### Satz lesen

Töne mit Beginn, Dauer, Name, Hand, Finger und Silbe; Abschnitte nach Takten.

```arc42
:::interface
id: if-satz
title: Satz lesen
provider: bb-satz
protocol: TypeScript
:::
```

### Übung

Führt durch die acht Schritte, vergleicht Gespieltes mit dem Satz und kennt „Warten“ und „Im Takt“.

```arc42
:::building-block
id: bb-uebung
title: Übung
technology: TypeScript
parent: bb-interactive-core
requires: if-satz
realizes: if-kern
:::
```

### Lernweg

Leitet aus Lernstand und Können ab, was offen ist und was als Nächstes passt.

```arc42
:::building-block
id: bb-lernweg
title: Lernweg
technology: TypeScript
parent: bb-interactive-core
requires: if-satz
realizes: if-lernweg
:::
```

## Oberfläche

Vue-Komponenten. Sie zeigen den Zustand und übersetzen Geräte in Eingaben für den Kern. Browser-Schnittstellen gibt es nur hier.

```arc42
:::building-block
id: bb-interactive-ui
title: Oberfläche
technology: Vue, Web Audio, Web MIDI
requires: if-satz, if-lernweg
implements: concept-adapter, concept-hilfen
:::
```

```arc42
:::diagram
id: bausteine-oberflaeche
view: building-block
notation: mermaid
roots: bb-interactive-ui
:::
```

```mermaid
flowchart TB
    subgraph bb-interactive-ui["Oberfläche"]
        bb-ansicht["Ansicht"]
        bb-notenbild["Notenbild"]
        bb-klang["Klang und Uhr"]
        bb-lernstand["Lernstand"]
        bb-tasten["Bildschirmtasten"]
        bb-midi["MIDI"]
        bb-mikrofon["Mikrofon"]
    end
    bb-ansicht -->|"if-notenbild"| bb-notenbild
    bb-tasten -.->|"if-tonereignis"| bb-ansicht
    bb-midi -.->|"if-tonereignis"| bb-ansicht
    bb-mikrofon -.->|"if-tonereignis"| bb-ansicht
    bb-ansicht -->|"if-klang"| bb-klang
    bb-ansicht -->|"if-lernstand"| bb-lernstand
    bb-tasten -->|"if-klang"| bb-klang
    bb-midi -->|"if-klang"| bb-klang
    bb-mikrofon -->|"if-klang"| bb-klang
```

### Bedienung

Weg, Selbsttest, Stück, Einstellungen für Balken, Farben, Tonnamen und Finger.

```arc42
:::interface
id: if-bedienung
title: Bedienung
provider: bb-interactive-ui
protocol: Browser
:::
```

### Wurzelkomponente

Die Komponente, die die Laufzeit startet. Sie zeigt den Zustand und sendet Eingaben.

```arc42
:::interface
id: if-wurzel
title: Wurzelkomponente
provider: bb-interactive-ui
protocol: Vue
:::
```

### Geräte

MIDI-Nachrichten oder Schall.

```arc42
:::interface
id: if-geraete
title: Instrument anschließen
provider: bb-interactive-ui
protocol: Web MIDI, Mikrofon
:::
```

### Ansicht

Zeigt Weg, Selbsttest und Stück, zeichnet die Balken selbst und schaltet Hilfen einzeln.

```arc42
:::building-block
id: bb-ansicht
title: Ansicht
technology: Vue
parent: bb-interactive-ui
requires: if-notenbild, if-klang, if-lernstand
realizes: if-bedienung, if-wurzel
:::
```

#### Tonereignis

Ton, gedrückt oder losgelassen, Zeit der Audio-Uhr. Dazu, was der Eingang erkennen kann. Tabelle: [Eingabe](../eingabe.md).

```arc42
:::interface
id: if-tonereignis
title: Tonereignis
provider: bb-ansicht
protocol: TypeScript
:::
```

### Notenbild

Adapter: zeichnet einen Satz mit `abcjs` als Noten.

```arc42
:::building-block
id: bb-notenbild
title: Notenbild
technology: abcjs
parent: bb-interactive-ui
:::
```

#### Noten zeichnen

`zeichne(satz, ausschnitt)`; markiert Töne nach ihrer Nummer.

```arc42
:::interface
id: if-notenbild
title: Noten zeichnen
provider: bb-notenbild
protocol: TypeScript
:::
```

### Klang und Uhr

Spielt Töne, Begleitung und Metronom und liefert die einzige Uhr. Der Klavierklang entsteht zuerst aus Obertönen, wie in `lernapps/musik`.

```arc42
:::building-block
id: bb-klang
title: Klang und Uhr
technology: Web Audio
parent: bb-interactive-ui
:::
```

#### Klang

Ton zu einer Zeit spielen, Zeit ablesen.

```arc42
:::interface
id: if-klang
title: Klang und Zeit
provider: bb-klang
protocol: TypeScript
:::
```

### Lernstand

Liest und schreibt den Lernstand über den Speicher der Plattform. Ohne Speicher läuft die App weiter und merkt sich nichts.

```arc42
:::building-block
id: bb-lernstand
title: Lernstand
technology: @lernapps/tooling/storage
parent: bb-interactive-ui
:::
```

#### Lernstand laden und sichern

Tempo je Abschnitt und Hand, offene Etappe, Bestätigtes, Ansicht, Verzögerung je Eingang.

```arc42
:::interface
id: if-lernstand
title: Lernstand laden und sichern
provider: bb-lernstand
protocol: localStorage
:::
```

### Bildschirmtasten

Tasten zum Tippen und für die Computertastatur.

```arc42
:::building-block
id: bb-tasten
title: Bildschirmtasten
technology: Vue
parent: bb-interactive-ui
requires: if-klang
realizes: if-tonereignis
:::
```

### MIDI

Meldet jede Taste genau. Auf iPhone und iPad fehlt er.

```arc42
:::building-block
id: bb-midi
title: MIDI
technology: Web MIDI
parent: bb-interactive-ui
requires: if-klang
realizes: if-tonereignis, if-geraete
:::
```

### Mikrofon

Bestätigt nur erwartete Töne. Gebaut wird er nach dem Versuch auf echten Geräten.

```arc42
:::building-block
id: bb-mikrofon
title: Mikrofon
technology: offen, Kandidat @spotify/basic-pitch
parent: bb-interactive-ui
requires: if-klang
realizes: if-tonereignis, if-geraete
:::
```
