# Risiken und technische Schulden

## Mikrofon im echten Zimmer

Geprüft ist es nur mit gemischten Aufnahmen. Hall, Verstimmung und Handymikrofone fehlen. Ein Durchlauf brauchte ohne Grafikkarte rund drei Sekunden. Oktaven täuschen das Verfahren.

```arc42
:::risk
id: risk-mikrofon
title: Mikrofon auf echten Geräten ungeprüft
severity: high
mitigation: Versuch mit Klavier, Tablet und Handy vor dem Bau; erste Version zuerst mit Bildschirm und MIDI
:::
```

## Didaktik ungeprüft

Reihenfolge der Stücke, Toleranzen und Hilfen beruhen auf Überlegung und Literatur, nicht auf Versuchen mit Lernenden.

```arc42
:::risk
id: risk-didaktik
title: Weg nicht mit Lernenden erprobt
severity: high
mitigation: Die Ode früh mit je einem Kind und einem Erwachsenen ausprobieren
:::
```

## Noten auf dem Handy

Zwei Systeme bei 360 px können zu klein werden. Ungeprüft.

```arc42
:::risk
id: risk-noten-klein
title: Notenbild bei 360 px
severity: medium
mitigation: Beim ersten Stück prüfen; zwei Takte je Zeile zeigen
:::
```

## Berechneter Klang

Er könnte auf Dauer dünn klingen und die Freude mindern.

```arc42
:::risk
id: risk-klang
title: Klang nicht schön genug
severity: medium
mitigation: Beim Ausprobieren fragen; Schnittstelle erlaubt Aufnahmen
:::
```
