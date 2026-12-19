# Neem Wali Gali: AI cartoon reels channel

The project makes short AI cartoon reels for Instagram Reels, YouTube Shorts and Facebook Reels.
- **Current series:** "Ullu Parivaar" (Series B), an Indian owl family.
- **Language with the user:** they write in Gujarati or Gujlish (Gujarati in Latin script). Reply in Gujlish.
- **Audience: family comedy** that kids and parents both enjoy. On YouTube choose "Not made for kids". The stories stay fully kid-safe.
- **Division of work (user's decision, 19 Dec 2026):** Claude focuses on **storylines, scripts and video prompts**. The user makes and edits the videos themselves with other tools (Muse etc.). Don't offer video editing in code unless the user asks. `tools/recut.swift` and `tools/sfx.py` remain for reference only.
- **Reel language: Hindi only** (user's decision, 19 Dec 2026). No Gujarati words in dialogue.
- **Two Macs:** this project is shared between 2 Macs with **git**.
  - Before starting work: `git pull`. When done: commit and `git push`.
  - Video clips (`clips/**/*.mp4`) are not in git. Share them through iCloud Drive or AirDrop.
  - Don't put this folder in iCloud Drive as well, because git and iCloud together cause conflicts.

## Characters (images in `chars/`)
| File | Character | Personality | Catchphrase |
|---|---|---|---|
| pittu.jpg | Pittu (daughter, baby owl) | Innocent, naughty | "पर क्यों?" (*Par kyun?*) |
| chandni.jpg | Mummy Chandni | Sweet but strict, always has chai | "बेटा, अब सो जाओ!" (*Beta, ab so jao!*) |
| uday.jpg | Papa Uday | Tired, deadpan, works the night shift | "चलो... ऑफ़िस।" (*Chalo... office.*) |
| dada.jpg | Ghoobad Dada | Old stories, falls asleep mid-sentence | "हमारे ज़माने में..." (*Hamare zamane mein...*) |
| kabootar.jpg | Kabootar Kaka (pigeon neighbour) | Gossip, a day bird | "पता है क्या हुआ?" (*Pata hai kya hua?*) |

The original WhatsApp images are in the root folder. `chars/` has the renamed copies.

## Decisions so far
- **Rejected by the user:** the code-drawn rig and the image-warp animation (`studio/`). The motion and expressions weren't good enough.
- **Local open-source video, tested 16–17 Dec 2026:** Wan 2.2 TI2V-5B via mlx-video on an M1 with 16 GB.
  - A 2-second 480p clip took about 55 minutes and had flashes and glitches. The user rejected it.
  - The model was deleted. The setup is in `localvideo.nosync/` (ignored by git) for reference only.
- **Final choice:** **Kling / Higgsfield** (Kling 3.0, image-to-video, 9:16, 5 s, audio on).
  - Test on Kling's free credits first.
  - Higgsfield Plus is cheaper in the long run.
- **Strategy:** owl channels already exist, but their content is random. We stand out with:
  - fixed characters and catchphrases;
  - the "flipped time" joke: in the owl world night is day, and the ending is Pittu saying "Good night!" at sunrise;
  - desi family humour and the Neem Wali Gali mohalla setting.

## Files
| File / folder | What it is |
|---|---|
| `episodes/epNN-*.md` | **One complete episode per file**: story, beats, Hindi dialogue, repeat-watch hook/loop, Muse prompts, editing notes. The user wants to finish **one episode at a time** before starting the next |
| `PROMPTS_MONTH1.md` | **Video prompts** for the 8 reels (Muse Video / Kling / Higgsfield), key images K1–K5, Style+Lock block, voices |
| `CONTENT_PLAN_MONTH1.md` | **Current plan.** Month 1: 8 kid-friendly reels (stories, format, calendar, kids-content rules) |
| `PILOT_REELS.md` | Earlier 3-pilot doc. Series rules, 3 pilot scripts with Kling prompts, captions, hashtags, posting plan |
| `FLOW_PROMPTS.md` | Style block and Character blocks. Paste them word for word in every prompt |
| `RESEARCH_INSTAGRAM.md` | Study of competitor reels and the tools people use |
| `PRODUCTION_PLAN.md` | The first plan (older) |
| `clips/epNN/` | Put clips downloaded from Kling/Higgsfield here |
| `tools/recut.swift` + `edits/*.json` | Re-cut a Muse/Kling reel from an edit list (segments) and mix in a sound-effects track. Build: `swiftc -O tools/recut.swift -o tools/.bin/recut`. Run: `tools/.bin/recut edits/X.json sfx.wav .` |
| `tools/sfx.py` | Synthesises cartoon sound effects (boing, poof, whoosh, ting) at the times in the edit list. Needs numpy (not in `/usr/bin/python3`) |
| `tools/encode.swift` | AVFoundation encoder: JPEG frames (f00000.jpg…) plus an optional audio.wav become a 1080×1920 MP4 |
| `tools/server.py`, `tools/make_voices.py`, `studio/` | Old code-animation studio (macOS `say` voices, canvas export) |

## Mac notes
- Use `/usr/bin/python3`. The binaries in `/usr/local/bin` (ffmpeg, python3, uv) are Intel builds and fail with "bad CPU type".
- If the encoder binary is missing or won't run on a Mac, rebuild it:
  `swiftc -O tools/encode.swift -o tools/.bin/encode`

## Next steps
1. Stories were finalised first (19 Dec 2026). Videos can now be made.
2. Stories approved and decided: Hindi, family comedy. Prompts written in `PROMPTS_MONTH1.md`. The user may use **Meta Muse Video** (they say it makes good videos); Kling and Higgsfield work as backup.
3. The user makes the key images K1–K5 (`chars/keys/`), then the shots (`clips/epNN/`). The user does the editing.
