# Verteilungssicht

Die App besteht aus statischen Dateien. Einen Server mit Logik gibt es nicht. Entwickelt wird in `mrsimpson/piano`, später zieht alles nach `mrsimpson/pianobuddy` um.

## GitHub Actions

Baut, prüft und testet jeden Stand.

```arc42
:::deployment-node
id: dn-actions
title: GitHub Actions
type: environment
hosts: bb-pruefung, bb-abc-leser
:::
```

## GitHub Pages

Liefert die Dateien aus. Der Katalog hält später eine geprüfte Kopie.

```arc42
:::deployment-node
id: dn-pages
title: GitHub Pages
type: server
hosts: bb-archetype-runtime, bb-interactive-data
:::
```

## Browser

Hier läuft die App, auf Handy, Tablet oder Computer.

```arc42
:::deployment-node
id: dn-browser
title: Browser der Lernenden
type: device
hosts: bb-satz, bb-uebung, bb-lernweg, bb-ansicht, bb-notenbild, bb-klang, bb-lernstand, bb-tasten, bb-midi, bb-mikrofon
:::
```
