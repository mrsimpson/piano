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
- The microphone is the critical path. It is built first, in the two trials below.

## Trial 2: real recordings
Compare methods on recordings of a real piano, without a device in between.

- **Material:** single hands, both hands, octaves, deliberate mistakes, soft and loud, ringing notes. What was played is known per recording.
- **Methods:** `basic-pitch`; a search for the expected notes that compares the spectrum before and after each attack; the same,
  calibrated once with a few notes of the learner's own piano.
- **Passed if** at least 95 of 100 right moments are confirmed and at most 5 of 100 wrong ones, octaves counted apart.

## Trial 3: real devices
A page guides through the same notes on phone, tablet and laptop next to the piano.

- **Passed if**, in addition to trial 2, half of all answers arrive within 300 ms and the analysis keeps up with the sound.
- **Also measured:** spread of the time stamps (playing in time needs at most 50 ms), and whether the app's own sound disturbs it.
- The browser's echo and noise suppression is switched off, because it is made for speech and may distort music.
- Audio stays on the device. The page saves a recording only when asked to, as a file for the person who recorded it.

## If a trial fails
The operator decides. Options: hear only the melody hand while the other plays silently along; ask for a MIDI keyboard for two hands;
or offer the microphone as a rough check without judging single notes.
