# Characters — Phase 0 regenerated cast

Replaces the 2015 `images/faces.png` sprite sheet. Each character has a still head and a moving (talking) head for the dialog box.

| Character | Still | Moving | Source / notes |
|---|---|---|---|
| You (protagonist) | `you-head.webp` | `you-talking.webm` (transparent, VP9 alpha) | Transparent still (RGBA). Generated from Joey's own headshots (Google Drive: Joey Headshots, Dec 2018). Thoughtful, slightly skeptical expression. |
| Amelia (little sister) | `amelia-head.webp` | `amelia-talking.webm` (transparent, VP9 alpha) | Transparent still (RGBA). Generated from Muse's avatar A-Duo as a family-resemblance reference: younger sister version, cheerful. |
| John Titor | `john-titor-head.webp` | `john-titor-talking.webm` (transparent, VP9 alpha, silent — voice is the separate GW150914 audio) | Hooded silhouette; face replaced by two colliding black holes — his dual microsingularities. No human face, by design: the real Titor was never identified. Supersedes the earlier plain-silhouette version. |

## John Titor voice

- `voices/john-titor-blackhole-voice.mp3` — 10-second voice texture for John's dialog: the GW150914 chirp, slowed, pitch-lowered, light echo.
- `voices/gw150914-ligo-chirp-original.wav` — the unprocessed sample it was made from.

Credit: GW150914 gravitational-wave audio from the LIGO Open Science Center (GWOSC), via OrbitLab. Credit: LIGO/Caltech/MIT, CC BY 4.0.
Source: https://orbitlab.ae/assets/audio/ligo_gw150914.wav

Design rule: John gets no normal voice. Play the black-hole voice texture under his dialog lines while the two black holes in his face spiral; You and Amelia use normal dialog treatment.
