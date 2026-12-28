# Wie wir Stücke, Lektionen und den Weg ablegen

Vorschlag vom 28. Dezember 2026, noch zu bestätigen.

## Der Gedanke
Vier Dinge ändern sich aus verschiedenen Gründen. Darum liegen sie getrennt, und jedes steht nur an einer Stelle.

| Was | Frage | Ort | Ändert sich, wenn |
|---|---|---|---|
| Satz | Welche Töne? | `src/data/stuecke/<id>.abc` oder `<id>.musicxml` | jemand den Satz bearbeitet |
| Lektion | Was ist daran neu, worauf achten? | `src/data/stuecke/<id>.yaml` | wir besser erklären |
| Weg | In welcher Reihenfolge? | `src/app.yaml` | wir Stücke umstellen oder ergänzen |
| Lernstand | Was kann ich schon? | nur im Browser | jemand übt |

Dazu kommen zwei Dateien, die es nur einmal gibt: `src/data/ablauf.yaml` mit den acht Schritten, die jedes Stück durchläuft, und
`src/data/koennen.yaml` mit der Liste dessen, was man lernen kann.

**Ein neues Stück kostet zwei kleine Dateien und einen Eintrag im Weg, keinen Code.**

## Der Satz: eigenes Modell, Formate über Adapter
Die App kennt nur ihr eigenes Modell, den **Satz**. ABC, MusicXML und das Notenbild hängen als Adapter außen daran.

```
ABC-Datei ──────► Adapter ─┐                      ┌─► Balken
MusicXML-Datei ─► Adapter ─┼─► Prüfung ─► SATZ ───┼─► Notenbild (Adapter zu abcjs)
später MIDI ────► Adapter ─┘                      ├─► Ton
                                                  └─► Vergleich mit dem Gespielten
        beim Bauen                  im Browser
```

- **Das Modell** sagt je Ton: wann er beginnt, wie lang er dauert, wie er heißt (Fis ist nicht Ges), welche Hand, welcher Finger,
  welche Silbe. Dazu Takt, Tonart, Tempo. Zeiten stehen als Bruch einer Viertel, damit Triolen genau bleiben.
- **Eingang:** Je Format ein Adapter mit derselben Aufgabe, `lies(text) → Satz`. Die Endung der Datei wählt ihn. Er läuft beim Bauen;
  der Browser lädt fertige Sätze.
- **Ausgang:** Auch das Notenbild ist ein Adapter, `zeichne(satz)`. `abcjs` lässt sich so ersetzen, ohne ein Stück anzufassen.
- **Lektion, Weg und Lernstand** nennen nur Takte und die `id`. Vom Format wissen sie nichts.

| Vorteil | Preis |
|---|---|
| Jeder schreibt, womit er mag: ABC als Text oder MuseScore. | Was das Modell nicht kennt, geht verloren. Der Adapter meldet es, statt es zu verschlucken. |
| Alle Prüfungen gelten für jedes Format. | Zum Zeichnen schreiben wir den Satz in ABC zurück, ein Schritt mehr. |
| Eigene Dateien der Lernenden werden später möglich. | Der Eingangs-Adapter müsste dann auch im Browser laufen. |

**Zuerst bauen wir einen Eingang (ABC) und einen Ausgang (`abcjs`).** MusicXML folgt, sobald das erste Stück so vorliegt. Bögen,
Lautstärke und Pedal kommen ins Modell, wenn ein Stück sie braucht.

### Warum wir unsere Stücke in ABC schreiben
ABC ist Text. Eine Datei enthält beide Hände, Fingersatz, Liedtext und Komponist.

```
X:1
T:Ode an die Freude
C:Ludwig van Beethoven
M:4/4
L:1/4
Q:1/4=80
K:C
%%score {R L}
V:R clef=treble
V:L clef=bass
[V:R] !3!E E F G | G F E D | C C D E | E D D2 | E E F G | G F E D | C C D E | D C C2 |]
[V:L] !5!C,4 | !1!G,4 | C,4 | G,4 | C,4 | G,4 | C,4 | G,2 C,2 |]
```

| Format | Dafür | Dagegen |
|---|---|---|
| **ABC** | kurz, im Diff lesbar, von Hand und von Assistenten schreibbar; `abcjs` (MIT) liest und zeichnet es | für viele neu; sehr dichte Klaviersätze werden unübersichtlich |
| MusicXML | jedes Notenprogramm exportiert es | „Morgen kommt der Weihnachtsmann“ braucht in `pianobuddy` 29 kB, im Diff nicht prüfbar |
| MIDI | überall abspielbar | binär, kein Fingersatz, keine Notenschreibweise |
| eigenes JSON | passt genau | Notenbild und Werkzeuge müssten wir selbst bauen |

Für jeden Satz liegt genau eine Quelldatei im Repo. Liegen zwei da, bricht der Build ab.

## Die Lektion: nur, was nicht in den Noten steht
```yaml
# src/data/stuecke/ode-1.yaml
stueck: ode                       # verbindet alle Sätze desselben Stücks
quelle: "Beethoven, 9. Sinfonie, 4. Satz; Satz: Piano Buddy, CC BY 4.0"
neu: [fuenf-toene]
abschnitte: [1-2, 3-4, 5-6, 7-8]  # Takte, die man als Häppchen lernt
hinweise:
  hand: Leg den Daumen auf das C. Jeder Finger hat jetzt seine Taste.
  3-4: Zum Schluss bleibst du auf dem D stehen.
auch-richtig:                     # die Punktierung des Originals, Ton und Dauer in Vierteln
  4: { rechts: [E4 3/2, D4 1/2, D4 2] }
  8: { rechts: [D4 3/2, C4 1/2, C4 2] }
```

Die acht Schritte stehen nicht in jeder Lektion. Die App bildet sie aus Satz, Abschnitten und `ablauf.yaml`. Braucht ein Stück
etwas anderes, nennt seine Lektion nur die Abweichung, etwa `ablauf: { ohne: [mitsingen] }`.

## Der Weg: Gruppen und Routen in `app.yaml`
Die Plattform verlangt diese Datei ohnehin. Sie kennt Gruppen und Routen, also Etappen und Stücke. Eine eigene Datei für den Weg
würde dasselbe zweimal sagen.

```yaml
groups:
  - { id: etappe-1, title: Fünf Töne }
  - { id: etappe-2, title: Die Hand wird weiter }
routes:
  - { id: ode-1, title: Ode an die Freude, group: etappe-1 }
  - { id: haenschen-1, title: Hänschen klein, group: etappe-1 }
  - { id: kanon-1, title: "Kanon, Kern", group: etappe-2 }
navigation: none                  # die App zeigt ihren Weg selbst
```

Jeder Satz hat so eine feste Adresse, zum Beispiel `app/#ode-1`. Eine Lehrkraft kann sie verschicken.
Dasselbe Stück kommt schwerer gesetzt wieder: `kanon-1` in Etappe 2, `kanon-2` in Etappe 6.

## Die Progression: Etappen, die man selbst öffnet
Die Etappe sagt nur, wo ein Stück liegt. Warum es dort liegt, sagt das Können.

```yaml
# src/data/koennen.yaml
fuenf-toene:   { name: Fünf Töne in einer Lage, probe: { satz: ode-1, takte: 5-8 } }
sprung-links:  { name: Links springt die Hand, braucht: [fuenf-toene], probe: { satz: kanon-1, takte: 1-4 } }
```

Etappe 1 ist offen, die übrigen sind zu, aber sichtbar. Drei Wege öffnen eine Etappe:

| Weg | Was man tut | Gilt das Können als gezeigt? |
|---|---|---|
| **Gespielt** | zwei Stücke der Etappe davor beidhändig im Takt spielen | ja, das der gespielten Stücke |
| **Selbsttest** | „Das kann ich schon“: kurze Proben spielen | ja, das geprobte und alles, worauf es aufbaut |
| **Selbst geöffnet** | „Trotzdem öffnen“ antippen | nein, die App schlägt weiter vor, was vorher hilft |

Auch wer die Bedingung erfüllt, öffnet die Etappe mit einem eigenen Tippen. So bleibt der Moment sichtbar und gehört dem Lernenden.

### Der Selbsttest
- Er fragt nur, was die Etappe voraussetzt und noch nicht gezeigt ist. Er beginnt mit dem schwersten Können: Wer es zeigt,
  überspringt die Proben für alles darunter.
- Eine Probe ist ein kurzer Abschnitt aus einem vorhandenen Stück. Es entsteht kein eigener Inhalt für Tests.
- Man darf die Probe vorher anhören, die Ansicht wählen und sie beliebig oft wiederholen.
- Klappt es nicht, sagt die App: „Das hilft dir dabei“ und nennt das passende Stück. Es gibt kein „durchgefallen“ und keine Note.
- Mit dem Mikrofon prüft der Test vorerst nur die Töne, nicht den Takt (`mikrofon-versuch.md`).

Ein Link auf ein Stück öffnet dieses Stück immer, auch in einer geschlossenen Etappe. Sonst liefe der Link einer Lehrkraft ins Leere.

Der Vorschlag für das nächste Stück ist das erste ungespielte in einer offenen Etappe, dessen Voraussetzungen gezeigt sind.
Gibt es keines, schlägt die App das Stück vor, das die fehlende Voraussetzung bringt.

Der Build prüft den Weg, damit er beim Wachsen nicht zerfällt:
1. Jeder Satz bringt höchstens ein neues großes Können.
2. Was ein Können braucht, bringt ein Stück davor.
3. Beide Hände sind in jedem Takt gleich lang.
4. Was sich aus den Noten messen lässt, muss zur Lektion passen: Tastenumfang je Hand, größter Sprung, Notenlängen, schwarze Tasten.
5. Jeder Satz nennt seine Quelle.
6. Jedes Können hat eine Probe, und deren Takte gibt es.

## Der Lernstand: auf dem Gerät
```json
{ "v": 1, "ansicht": "noten",
  "etappen": { "etappe-2": "probe" }, "gezeigt": ["fuenf-toene"],
  "saetze": { "ode-1": { "zuletzt": "2026-12-28", "abschnitte": { "1-2": { "r": 80, "l": 60, "b": 0 } } } } }
```

- Je Abschnitt steht das höchste sichere Tempo für rechts, links und beide Hände. Das Können aus gespielten Stücken
  berechnet die App daraus. Gespeichert wird nur, was der Selbsttest gezeigt hat und wie eine Etappe geöffnet wurde.
- Die Ansicht gilt für alle Stücke. Sie steht nicht in der Lektion.
- Kein Konto: Wer das Gerät wechselt, beginnt neu. Ein Export als Datei kann folgen.
- Eine veröffentlichte `id` bleibt für immer. Ändern sich die Takte eines Abschnitts, verfällt nur dessen Stand.

## Was geprüft ist und was nicht
- Geprüft: `abcjs` 6.7.3 liest Ode und Kanon ohne Browser ein. Beide Hände ergeben gleich viele Schläge, Finger und Liedtext kommen an.
- Geprüft: Umfang, Sprünge und Notenlängen lassen sich messen. Die Messung fand gleich einen Fehler im ersten Satz des Kanons.
- Geprüft: Das Schema `interactive.v1` kennt `groups`, `routes` und `navigation: none`.
- Geprüft mit einem Probe-Adapter: Ode und Kanon überstehen ABC → Satz → ABC → Satz unverändert. Ein MusicXML-Lied aus
  `pianobuddy` („Morgen kommt der Weihnachtsmann“, eine Stimme) wird zum selben Modell und kommt über ABC unverändert zurück.
- Nicht geprüft: Triolen, Vorzeichen, Akkorde, Haltebögen, Wiederholungen, zweistimmiges MusicXML.
- Offen: ob `abcjs` Noten bei 360 px gut lesbar setzt.
