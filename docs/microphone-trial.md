# Trial: does the microphone hear both hands?

2026-12-28. **Yes, with two limits.** The trial used mixed recordings of single piano notes, not a real piano in a room.

## Setup
One note per hand, 17 pairs from Ode and Kanon, low and higher noise. Played were: the right notes, a wrong right-hand note, a wrong
left-hand note, only the right hand, only the left hand. The question: do both expected notes sound?

## Result
| Method | Judgement correct |
|---|---|
| `@spotify/basic-pitch` (Apache-2.0), neural network | 81 of 85 cases in a sample |
| own search for overtones, simple version (threshold 0.3) | 434 of 510 |

- **Octaves mislead.** In all four errors of the network the left hand played C or G alone, and it also heard the octave above.
- **Extra notes are uncertain.** The network named exactly the sounding notes in only 38 of 85 cases.
- **Speed is open.** One pass took about three seconds here without a graphics card. Nothing was measured on real devices.

## Consequences
- With the microphone the app only asks whether the expected notes sound. It never names a wrong key.
- If both hands play an octave, the upper note is not judged.
- Waiting comes first. Playing in time needs an exact time stamp, not a fast answer: the judgement may appear a little later.
- The microphone is the critical path. It is built first, in the trial below.

## Trial 2: the acoustic test in the app
The first increment of the app. It shows keys on a keyboard, someone plays them on a real piano, and the app says what it heard.
It needs no piano skills: single keys and chords, one at a time, without a beat.

| Part | Shown | What it tells |
|---|---|---|
| 1 Silence | nothing, three seconds | noise of the room |
| 2 Single keys | eight keys from low C to upper G | does the microphone hear the range of the first pieces? |
| 3 Two hands | eight pairs from Ode and Kanon | does it hear both hands at once? |
| 4 Chords | C, F and G major, then each with a melody note above | how many notes at once? |
| 5 Octaves | low and middle C together, then the low C alone | the known weakness |
| 6 Hold and tap | hold the low C, play three keys above it | does a ringing note disturb? |

- **Flow:** the app shows the keys, waits for the attack, listens briefly and moves on. It moves on whether or not it recognised the notes.
  "Vorige Aufgabe wiederholen" repeats a moment.
- **Wrong notes need no wrong playing:** for each moment the app also asks itself whether other notes, which were not shown, sound.
  A yes is a false confirmation.
- **Result:** per part how many moments were confirmed, how many false confirmations, the time from attack to answer, and the device.
- **Recording:** audio stays in the browser. On request the app saves it with the shown notes as a file. With such files methods can be
  compared later without playing again.
- The browser's echo and noise suppression is switched off, because it is made for speech and may distort music.

**Methods to compare on the saved files:** `basic-pitch`; a search for the expected notes that compares the spectrum before and after each
attack; the same, calibrated with the single keys of part 2.

**Passed if** at least 95 of 100 shown moments are confirmed, at most 5 of 100 questions for other notes are answered with yes (octaves counted
apart), half of all answers arrive within 300 ms, and the analysis keeps up with the sound. One run has about 30 moments, so it takes
several runs on phone, tablet and laptop.

### First check, without a real piano
2026-12-28, mixed recordings of piano notes. This says nothing yet about a real piano in a room.

| Check | Shown moments confirmed | Other notes wrongly confirmed | Octaves wrongly confirmed |
|---|---|---|---|
| 336 mixed moments, two noise levels | 324 (96 %) | 147 of 4692 (3 %) | 248 of 1032 |
| one whole run in Chromium, sound file as microphone | 28 of 28 | 13 of 385 (3 %) | 21 of 92 |

- The method compares the spectrum before and after each attack and explains the increase by notes with their overtones.
- The threshold 0.2 was chosen with the same recordings, so real results will probably be worse.
- Weakest are chords with a melody note above: 11 of 36 were missed among the mixed moments.
- Half of the answers arrived within 220 ms of the attack. The delay of the microphone itself is not included.

**Later use:** the test can stay in the app as the page that sets up the microphone for the learner's own piano.

**Not covered:** playing in time and the app's own sound from the speaker. Both are tried once there is sound and a metronome.

## If it fails
The operator decides. Options: hear only the melody hand while the other plays silently along; ask for a MIDI keyboard for two hands;
or offer the microphone as a rough check without judging single notes.
