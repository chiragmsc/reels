# Neem Wali Gali — Production Plan (Audio + Video)

Continues the "AI-generated short reels income plan". This plan starts with **Series B: Ullu Parivaar** (raat ni comedy) because those characters already exist.

---

## 1. Character images we have

| Character | File | Notes |
|---|---|---|
| Pittu (dikri) | `WhatsApp Image 2026-12-13 at 14.41.25.jpeg` | Flower + bindi + torch. **Use this one as the final Pittu.** |
| Pittu (alt: topi + chai) | `WhatsApp Image 2026-12-12 at 12.54.55.jpeg` | Good as a "winter episode" outfit |
| Pittu (alt: specs + torch) | `WhatsApp Image 2026-12-12 at 12.54.56.jpeg` | Looks like a boy. Could be a cousin character |
| Pittu (alt: pagdi + bell) | `WhatsApp Image 2026-12-12 at 12.57.26.jpeg` | Festival / Navratri episode outfit |
| Ghoobad Dada | `WhatsApp Image 2026-12-13 at 14.45.34.jpeg` | Old owl, book, shawl, diya |
| Mummy Chandni | `WhatsApp Image 2026-12-13 at 15.02.58.jpeg` | Purple, saree, chai kulhad (final) |
| Mummy Chandni (no saree) | `WhatsApp Image 2026-12-13 at 14.59.48.jpeg` | Older draft. Don't use |
| Papa Uday | `WhatsApp Image 2026-12-13 at 15.01.24.jpeg` | Office tie, ID card, bag, grumpy eyes |
| Kabootar Kaka | `WhatsApp Image 2026-12-13 at 15.07.04.jpeg` | Pigeon, baniyan + lungi, watch, specs on head |

**Two problems to fix before making episodes:**
1. **The style doesn't match.** The Dec 12 Pittu images are soft and fluffy, close to a 3D movie look. The Dec 13 family images look more like painted 2D. In one reel they will look like different shows. Pick **one** style. Then regenerate the odd ones out in Gemini, giving it the chosen image as a style reference.
2. **Make a scene with the whole family.** Put everyone on the same neem branch in one wide shot. Video tools need this for 2-character scenes.

Image size is 720×1280. Reels need 1080×1920, so upscale them (Gemini can regenerate at higher resolution, or use Upscayl, which is free).

Rename the files so scripts can find them easily: `chars/pittu.jpg`, `chars/dada.jpg`, `chars/chandni.jpg`, `chars/uday.jpg`, `chars/kabootar.jpg`.

---

## 2. Audio: how we'll make the voices

Each character needs a **fixed voice** that sounds the same in every episode. This matters as much as the fixed look.

| Option | Cost | Hindi quality | Best for |
|---|---|---|---|
| **A. Veo 3 (in Gemini) makes voice + video together** | Inside Gemini subscription | Good, but the voice can change between clips | Quickest start, 1-character clips |
| **B. ElevenLabs** (Voice Design + Hindi v3 model) | ~$5–22/month | Very good, expressive | **Recommended.** Same voice every time |
| **C. ElevenLabs Voice Changer** (you record → it converts to the character's voice) | Same plan | Best comedy timing, because *your* acting is kept | Punchlines, Gujarati words, "Hmph!" |
| D. Sarvam AI (Bulbul) | Cheap / free tier | Natural Indian accents, Hindi + Gujarati | Gujarati-touch lines |
| E. Record yourself + pitch shift with code | Free | Depends on your acting | Testing ideas only |

**Suggested voice casting** (save each voice ID in `voices.json`):
- **Pittu**: young, fast, excited girl voice. Pitch high.
- **Ghoobad Dada**: slow, old, shaky, "beta…" storyteller voice. Used for "Kahani Ki Raat".
- **Mummy Chandni**: sweet but strict. Taunts in Gujarati ("Chhaanu-maanu besi ja!").
- **Papa Uday**: tired office-man voice, sighs a lot, deadpan.
- **Kabootar Kaka**: loud gossip, "guturr-goo" laugh, nosy neighbour.

**Other audio:**
- Background music: YouTube Audio Library or Pixabay Music (free, no copyright). Pick **one signature night tune** and use it in every episode for branding.
- Sound effects (crickets, owl hoot, chai sip, bell): Pixabay SFX / Freesound.
- Final mix: voice at full level, music at ~15%, crickets very low. A script does this.

---

## 3. Video: code or tool?

**Short answer: use an AI tool for movement and code for putting it together.**

Code (ffmpeg/Python) **cannot** make the owl's beak talk or wings move realistically. AI image-to-video tools can. Code is very good at the repetitive work: joining clips, subtitles, music, logo, end card and exporting at the right size.

### Step A: make motion clips (AI tool)
| Tool | Why | Clip length |
|---|---|---|
| **Google Veo 3 / 3.1 (Gemini, Flow)** | Image → video **with speech and lip-sync in one go**. You're already using Gemini | 8 s |
| **Kling AI** (image-to-video + Lip Sync) | Very good character consistency, cheap credits, built-in lip-sync to your audio file | 5–10 s |
| **Hedra (Character-3)** | Upload image + audio → talking character. Best for dialogue made with ElevenLabs | Any length |
| Hailuo / Runway | Alternatives if the above don't work out | 5–10 s |

**Recommended pipeline:** ElevenLabs line (fixed voice) → **Hedra or Kling Lip Sync** (image + audio = talking clip) → code assembles the reel.
**Quickest start:** Veo 3 in Gemini, prompt it with the image plus the dialogue in quotes. Change to the pipeline above once you notice the voices changing between clips.

For a **3-second clip** (hook / "Good night!" ending): one image-to-video shot is enough. Prompt example:
> "The owl on the branch blinks slowly, yawns, waves and says in Hindi 'Good night!' in a sleepy cute voice. Fireflies drift, lantern flickers. Static camera, 3D animated movie style."

### Step B: assemble with code (we'll build this)
A script `make_reel.py` that takes an episode file like:

```yaml
episode: 01
title: "Pittu ka exam"
scenes:
  - clip: clips/ep01_s1.mp4      # from Kling/Hedra/Veo
    subtitle: "Mummy, kal exam hai…"
  - image: chars/uday.jpg        # still image is fine for reaction shots
    zoom: in                     # slow Ken-Burns zoom
    audio: audio/ep01_uday.mp3
    subtitle: "Toh aaj raat ko yaad aaya?"
  - ending: goodnight            # fixed signature ending clip
music: music/night_theme.mp3
```

…and outputs `out/ep01.mp4` (1080×1920, 30fps, Hindi subtitles burned in, music mixed, logo and end card added). Running one command per episode is how this scales to 2+ episodes a week.

---

## 4. Episode format (Series B)

- **Length**: 15–30 s for growth (Reels/Shorts favour short videos with high completion rates). Some 3–8 s "micro" clips are good for testing.
- **Structure**: Hook (0–2 s) → setup → punchline → signature ending ("Good night!" from the owls, or "Good morning!" from Bapuji crossing over).
- **Subtitles always on.** Most people scroll with sound off.
- Mark it as **AI content** ("AI info" label) on Instagram, YouTube and Facebook.

### First 5 episode ideas
1. **"Good Night!"** (3–5 s): Pittu yawns and says "Good night!" while the sun rises behind her. Tests the format.
2. **Papa ki night shift**: Papa Uday leaves for "office" at sunset. Neighbour Bapuji (Series A) leaves for his morning walk. They nod at each other.
3. **Kabootar Kaka ki gossip**: "Pata hai, Dholakia ke ghar mein aaj…" Mummy Chandni pretends she's not listening and sips chai.
4. **Kahani Ki Raat #1**: Dada starts a scary story and falls asleep halfway. Pittu: "Dada! Phir kya hua?"
5. **Pittu ka homework**: She has to write "My Daily Routine": "Main subah so jaati hoon…". The teacher is confused.

---

## 5. To-do order

- [ ] 1. Fix the style: choose one look and regenerate the images that don't match (Gemini)
- [ ] 2. Make the whole family's group image on the branch
- [ ] 3. Set up voices: make 5 character voices in ElevenLabs and save the IDs
- [ ] 4. Make Episode 1 ("Good Night!", 3–5 s) by hand in Veo 3 / Kling to learn the tools
- [ ] 5. Set up the Mac: install an Apple-Silicon (arm64) ffmpeg. The current `/usr/local/bin/ffmpeg` is an Intel build and won't run
- [ ] 6. Build `make_reel.py` (assembly script) + `episodes/*.yaml`
- [ ] 7. Make Episodes 2–5 with the pipeline, then post on Saturdays
- [ ] 8. After 4 weeks: check which characters get the most views and make more episodes with them
