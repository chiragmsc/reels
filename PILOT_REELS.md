# Ullu Parivaar: 3 pilot reels (Kling / Higgsfield)

## The core idea
In the owl world, **night is day.** The family wakes at night: Pittu goes to school at night and Papa works the night shift. When the sun comes up, everyone says "Good night!" Every episode is one ordinary desi family moment with this flipped-time twist at the end.

## Series rules (same in every episode)
- **Length:** 15 seconds, 3 shots × 5 s. The first second must grab attention.
- **Opening:** the first frame of shot 1 is always the neem branch with the moon and lantern, plus an on-screen title: "Ullu Parivaar 🦉 Ep 1".
- **Dialogue:** at most one short line per shot (under 8 words). The joke has to work visually too, so people in every language get it.
- **Ending:** a punchline, then Pittu waves at the camera with "Good night!". This is the signature ending.
- **Labels:** turn on the "AI-generated" label on every platform.

## Characters: personality and catchphrase
| Character | Personality | Catchphrase (Hindi) |
|---|---|---|
| Pittu | Innocent but naughty, asks questions | "पर क्यों?" (*Par kyun?*, "But why?") |
| Mummy Chandni | Sweet but strict, always holding chai | "दीकरी, हवे सूई जा!" (*Dikri, have sui ja!*, "Daughter, go to sleep now!") |
| Papa Uday | Tired, deadpan, night shift | "चलो... ऑफ़िस।" (*Chalo... office.*, "Well... off to the office.") |
| Ghoobad Dada | Old stories, half asleep | "हमारे ज़माने में..." (*Hamare zamane mein...*, "Back in our day...") |
| Kabootar Kaka | Gossipy neighbour, a day bird | "पता है क्या हुआ?" (*Pata hai kya hua?*, "Do you know what happened?") |

> Use the Style block and Character blocks from FLOW_PROMPTS.md word for word in every prompt.

---

## How to make it in Kling (test first with the free credits)
1. Open klingai.com and choose **Image to Video**. Pick the latest model (Kling 3.0) and **turn Audio ON** (native audio, so the dialogue is spoken).
2. Settings: **9:16**, **5 s**, 720p for testing (1080p for the final version).
3. **Start frame:** upload the image for that shot from the `chars/` folder.
   - Shots with two characters: use the **Elements / multi-image reference** option and upload both images.
4. **Prompt:** Style block + Character block(s) + shot prompt (below).
5. Generate 2 versions per shot and keep the best one.
6. Download the 3 clips into the `clips/ep01/` folder. I'll join them, add the title card, subtitles and music in code.

**Higgsfield:** the same prompts work there too. Choose the Kling 3.0 model, Image-to-Video, 9:16, 5 s.

**Cost per reel (3 shots × 2 tries = 6 generations):**
- Kling: about 6 × 45 = 270 credits with audio. The free 66 credits/day are enough for about 1 shot per day. On the paid plan, 660 credits ≈ 2 reels.
- Higgsfield: about 6 × 7–10 ≈ 50 credits, so the Plus plan covers roughly 20+ reels.

---

## Pilot 1: "Good Night!" 🌅 (introduces Pittu, the flipped-time idea)

**Shot 1** (start frame: pittu.jpg)
```
Pittu sits on the neem branch at night beside an open school book, studying with tired eyes. She yawns hugely, droops, then slams the book shut and says in Hindi, whiny: "उफ़्फ़... पूरी रात पढ़ाई!" (Uff... poori raat padhai!). Static camera, slow push-in. Sound: crickets, soft music-box melody.
```

**Shot 2** (elements: chandni.jpg + pittu.jpg)
```
Mummy Chandni lands beside Pittu holding a steaming kulhad of chai, raises one eyebrow, pats Pittu's head with her wing and says lovingly but strictly in Gujarati-accented Hindi: "दीकरी, हवे सूई जा!" (Dikri, have sui ja!). Pittu pouts and nods. Two-shot, warm lantern light. Sound: crickets, chai sip.
```

**Shot 3** (start frame: pittu.jpg)
```
The sky turns from deep blue to warm orange as the sun rises behind the neem tree, birds start chirping. Pittu stretches her wings with a big yawn, waves at the camera and says sweetly: "गुड नाइट!" (Good night!), then snuggles into her scarf and falls asleep with a tiny snore. Gentle pull-back. Sound: morning birds, rooster far away, soft snore.
```

**On-screen title:** "जब बाकी दुनिया उठती है... 🦉" ("When the rest of the world wakes up...")
**Caption:** "Pittu ki subah = sabki raat 😴🦉 #UlluParivaar #NeemWaliGali"

---

## Pilot 2: "Papa ki Night Shift" 💼 (introduces Papa and Kabootar Kaka)

**Shot 1** (start frame: uday.jpg)
```
At sunset Papa Uday sits on the branch with heavy sleepy eyes, adjusting his navy tie and clipping on his office ID card. He sighs deeply and says flatly in Hindi: "चलो... ऑफ़िस।" (Chalo... office.). Medium shot, static camera. Sound: evening crickets starting, a long tired sigh.
```

**Shot 2** (elements: chandni.jpg + uday.jpg)
```
Mummy Chandni hands Papa Uday a steel tiffin box and his old leather office bag, straightens his tie with her wing and smiles. Papa Uday nods tiredly and flies off into the dark night sky. Two-shot, lantern light. Sound: crickets, flapping wings.
```

**Shot 3** (elements: kabootar.jpg + uday.jpg)
```
Morning light. Papa Uday lands back on the neem branch exhausted, eyes half closed. Kabootar Kaka, fresh and energetic with a cup of tea, leans in and says loudly in Hindi, judging: "पूरा दिन सोते रहते हो, उदय भाई?" (Poora din sote rehte ho, Uday bhai?). Papa Uday stares at the camera, deadpan and speechless. Sound: morning birds, comedic sting.
```

**On-screen title:** "Night shift waalon ka dard 💀"
**Caption:** "Raat bhar kaam, din mein taane 😭 Tag your night-shift friend #UlluParivaar"

---

## Pilot 3: "Kabootar Kaka ki Khabar" 📰 (introduces Kaka and Dada)

**Shot 1** (start frame: kabootar.jpg)
```
Kabootar Kaka leans toward the camera, looks left and right suspiciously, raises his wing to his beak and whispers dramatically in Hindi: "पता है क्या हुआ?" (Pata hai kya hua?). Eyes wide with excitement. Close-up. Sound: dramatic comedic sting.
```

**Shot 2** (elements: kabootar.jpg + dada.jpg)
```
Kabootar Kaka excitedly tells Ghoobad Dada the gossip, flapping his wings dramatically. Ghoobad Dada, holding his old storybook, slowly lowers his gold glasses, gives a long blank look and says slowly in Hindi: "हमारे ज़माने में..." (Hamare zamane mein...). Two-shot, night, diya flickering. Sound: crickets, a slow comedic pause.
```

**Shot 3** (start frame: dada.jpg)
```
Ghoobad Dada starts telling a long story to the camera with his finger raised, then his eyes slowly close mid-sentence and he falls fast asleep sitting up, snoring loudly, his glasses slipping down his beak. The sun begins to rise behind him. Static camera. Sound: loud snore, morning birds.
```

**On-screen title:** "Har mohalle mein ek Kabootar Kaka hota hai 🕊️"
**Caption:** "Gossip sunne aaye the, kahani sunke so gaye 😂 #UlluParivaar #NeemWaliGali"

---

## Hashtags (every post)
`#UlluParivaar #NeemWaliGali #AICartoon #3DCartoon #HindiComedy #DesiComedy #FamilyComedy #CartoonReels #AIAnimation`

## Posting plan
- **Order:** Pilot 1 first, then Pilot 2 two days later, then Pilot 3.
- **Where:** post the same video on Instagram Reels, YouTube Shorts and Facebook Reels.
- **Pinned comment:** "Kaunsa character sabse pasand aaya? 👇" ("Which character did you like most?") Reply to comments too.
- **After 3 posts:** whichever character gets the most comments becomes the lead of the next episodes.
