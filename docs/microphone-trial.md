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
- Waiting comes first; playing in time follows only if the delay on real devices is small enough.
- Before building it: a trial with a real piano, a tablet and a phone.
