# Systemabgrenzung und Kontext

Die App läuft vollständig im Browser. Außen stehen Menschen, das Instrument und der Katalog von lernapps.net.

## Überblick

```arc42
:::diagram
id: system-context
view: context
notation: mermaid
:::
```

```mermaid
flowchart LR
    actor-lernende["Lernende"]
    actor-autor["Autorin oder Autor"]
    actor-instrument["Instrument (E-Piano oder Klavier)"]
    actor-katalog["Katalog lernapps.net"]
    subgraph system["Piano Buddy"]
        bb-interactive-ui["Oberfläche"]
        bb-satz-werkzeug["Satz-Werkzeug"]
        bb-archetype-runtime["Laufzeit der Plattform"]
    end
    actor-lernende -->|"if-bedienung: übt und wählt"| system
    actor-instrument -->|"if-geraete: MIDI oder Schall"| system
    actor-autor -->|"if-satz-befehl: prüft und wandelt Stücke"| system
    actor-katalog -->|"if-seiten: verlinkt App und Stücke"| system
```

## Lernende

Kinder und Erwachsene ohne Vorkenntnisse. Sie üben ohne Konto, auf dem Handy mit einer Hand, am Tablet oder Instrument mit beiden.

```arc42
:::actor
id: actor-lernende
title: Lernende
type: person
requires: if-bedienung
:::
```

## Autorin oder Autor

Ein Mensch, auch mit Assistent, der Sätze und Lektionen schreibt.

```arc42
:::actor
id: actor-autor
title: Autorin oder Autor
type: person
requires: if-satz-befehl
:::
```

## Instrument

Ein E-Piano sendet MIDI. Ein echtes Klavier erreicht die App nur als Schall über das Mikrofon.

```arc42
:::actor
id: actor-instrument
title: Instrument
type: system
requires: if-geraete
:::
```

## Katalog

Er verlinkt die App und einzelne Stücke über ihre Adresse `app/#<id>`.

```arc42
:::actor
id: actor-katalog
title: Katalog lernapps.net
type: system
requires: if-seiten
:::
```
