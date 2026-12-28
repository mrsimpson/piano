# Content format

How pieces, lessons, path and progress are stored. Confirmed on 2026-12-28. The blocks behind it: [architecture](target-architecture/05-building-blocks.md).
File names and keys are English, texts for learners German.

| What | Question | Place | Changes when |
|---|---|---|---|
| Score | Which notes? | `src/data/pieces/<id>.abc`, later also `.musicxml` | someone edits the arrangement |
| Lesson | What is new, what to watch? | `src/data/pieces/<id>.yaml` | we explain better |
| Path | In which order? | `src/app.yaml` | we reorder or add pieces |
| Skills | What does it build on? | `src/data/skills.yaml` | we change the didactics |
| Steps | How is every piece learned? | `src/data/steps.yaml` | we change the eight steps |
| Progress | What can I do? | the browser only | someone practises |

**A new piece costs two small files and one entry in the path, no code.** Each score has exactly one source file.

## Score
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

The import turns it into the score model. Per note: start, length, name (F sharp is not G flat), hand, finger, syllable. Also metre, key
and tempo. Times are fractions of a quarter note, so triplets stay exact. Slurs, loudness and pedal join the model when a piece needs them.

## Lesson: only what the notes do not say
```yaml
# src/data/pieces/ode-1.yaml
piece: ode                        # connects all scores of one piece
source: "Beethoven, 9. Sinfonie, 4. Satz; Satz: Piano Buddy, CC BY 4.0"
teaches: [five-finger-position]
sections: [1-2, 3-4, 5-6, 7-8]    # bars practised as one portion
hints:
  hand: Leg den Daumen auf das C. Jeder Finger hat jetzt seine Taste.
  3-4: Zum Schluss bleibst du auf dem D stehen.
alsoRight:                        # the dotted rhythm of the original, note and length in quarters
  4: { right: [E4 3/2, D4 1/2, D4 2] }
  8: { right: [D4 3/2, C4 1/2, C4 2] }
```

A lesson names a step only where it differs, such as `steps: { without: [sing] }`.

## Path: groups and routes
```yaml
groups:
  - { id: stage-1, title: Fünf Töne }
  - { id: stage-2, title: Die Hand wird weiter }
routes:
  - { id: ode-1, title: Ode an die Freude, group: stage-1 }
  - { id: haenschen-1, title: Hänschen klein, group: stage-1 }
  - { id: kanon-1, title: "Kanon, Kern", group: stage-2 }
navigation: none                  # the app shows its own path
```

The id is the address, `app/#ode-1`, and stays for good. A piece can return in a harder score: `kanon-1`, later `kanon-2`.

## Skills and the self-test
```yaml
# src/data/skills.yaml
five-finger-position: { statement: "Ich spiele fünf Töne, ohne die Hand zu bewegen." }
left-hand-leap: { statement: "Meine linke Hand springt und trifft.", needs: [five-finger-position] }
```

Stage 1 is open; the others are closed but visible. Tapping a closed stage shows one page:

> **Das kam bisher dran**
> - Ich spiele fünf Töne, ohne die Hand zu bewegen. ✓ *gespielt*
> - Ich halte lange Töne aus.
> - Meine linke Hand springt und trifft.
>
> **[ Ja, kann ich alles ]**  [ Noch nicht ]

- "Ja, kann ich alles" opens the stage and all before it. Nothing is checked; the skills count as shown.
- "Noch nicht" leads to the piece that practises the first open skill.
- After two pieces of a stage the app offers the page by itself. There is no other way to unlock.
- A link to a piece always opens it, even in a closed stage.
- The next suggestion is the first unplayed piece in an open stage whose needed skills are shown.

## What the import checks
1. Both hands have the same length in every bar.
2. A score teaches at most one big new skill.
3. A needed skill is taught by an earlier piece.
4. Measured range, leaps, note lengths and black keys match the lesson.
5. Every score names its source.
6. Every skill has a statement, and at least one piece teaches it.

## Progress
```json
{ "v": 1, "aids": { "bars": false, "colours": false, "noteNames": true, "fingers": true },
  "openUntil": "stage-2", "confirmed": ["five-finger-position"],
  "scores": { "ode-1": { "last": "2026-12-28", "sections": { "1-2": { "right": 80, "left": 60, "both": 0 } } } } }
```

Per section it holds the highest safe tempo per hand. Skills from played pieces are derived. If the bars of a section change, only that
section starts again.

## Tried so far
- `abcjs` 6.7.3 reads Ode and Kanon without a browser; both hands have equal length, fingers and syllables arrive.
- Ode and Kanon survive ABC → score → ABC → score unchanged. A one-voice MusicXML song from `pianobuddy` gives the same model.
- Not tried: triplets, accidentals, chords, ties, repeats, two-voice MusicXML; staves at 360 px.
