# Instagram research: how AI cartoon reel creators make their reels

Date: 16 Dec 2026. Done with iPhone Mirroring with the sound off, so all notes come from visuals, captions and comments.

## Accounts studied

| Account | What they make | Numbers | Tool / method (as seen) |
|---|---|---|---|
| **tungtung.again** (Korean) | Realistic fluffy **cat family** (husband, wife, kittens) doing human things: cooking, vacuuming, hiding money | 70 posts, **381K followers**. Reels 49.3M, 25.6M, 23M, 16.4M views. One reel: ~1M likes, **683K shares** | Bio says "Higgsfield Creative Partner": Higgsfield AI video platform (it gives access to Kling, Veo, Seedance etc.). Marked "AI content" |
| **villageai2026** (Vijay Nag) | **Hindi husband–wife comedy**, Pixar-like 3D Indian characters **Nitesh & Kamli** (fixed faces) | 199 posts, **63.6K followers**. Reels 21.5M, 11.3M, 2.3M, 1.9M, but many get only ~28K | Image-to-video AI, cinematic multi-shot (wide shot plus close-ups). Earns through YouTube, a WhatsApp channel, IG Subscriptions and an "Exclusive" highlight |
| **tmagicalworldx** | **Indian owl family** (mom with bindi, glasses, shawl; son in a hoodie), "Owl's mom vs owl's son", #UlluKiMaa | 115 posts, **only 1,892 followers**, though one owl reel got **1M views** | 3D AI video. **Random topics** (cat, girl, parents, owls): no fixed series |
| **techh.doom** (Desi Doom) | Tutorial: "AI cartoon series, 30 days, 52 lakh views, ₹0" | Shows proof from @yourtrainerarc (34K followers, "Day 23" zombie series, chibi 3D) | **Claude Code + Remotion Agent Skills** (`npx skills add remotion-dev/skills`). Claude writes the story, draws characters **in code** (SVG), adds camera moves and captions, renders MP4. Their demo output looks simple flat 2D ("Chaiwala time travel PART 1"). Sells a "Series skill" for ₹1,499 |
| **thecoachbraydon** | "Claude now makes cartoon videos" (356K views) | – | GitHub `arcads-claude-code` skill → **Seedance 2.0** via the paid Arcads API. Top comment (209 likes): "needs API key with paid account" |
| **techkarobaar**, **chitranshasthana.ai** | Hindi tutorials: "Copy-paste this prompt", "AI cat couple videos" | 26.5K comments (comment-to-get-prompt funnel) | ChatGPT writes the story and image/video prompts → a Google AI video tool (Flow/Veo) / image-to-video |

## What the winners do

1. **Same characters every time.** tungtung (381K) and villageai (63K) reuse the same faces and names. tmagicalworldx went viral with owls but posts random topics, so it has only 1.9K followers. Viral views alone don't build a channel; the same characters do.
2. **A realistic, premium 3D look.** Every big account uses Pixar-like or near-realistic 3D AI video with real body movement. Nobody successful uses simple flat 2D or code-drawn cartoons. Code-drawn cartoons (Remotion/SVG) appear mostly as tutorials *about* the method, not as the content that wins.
3. **Relatable husband–wife and mom–kid jokes.** "When your wife finds your secret money", "Mom's anger and the owl's excuse", the wife dumping a lunchbox on her husband. People share these with their spouse or mom, which is why that cat reel got 683K shares.
4. **Little or no dialogue.** tungtung tells the whole story with actions and background sound, so it works in every language. villageai uses Hindi, but the joke is visual (physical comedy).
5. **Short, multi-shot and cinematic.** Several camera angles (wide shot, close-up), one clear punchline at the end, and a big facial reaction.
6. **Captions.** A Hindi one-line story recap with emojis, then a long list of hashtags (#HindiComedy #DesiComedy #PatiPatniComedy #AICartoon #3DCartoon). An on-screen title like "Owl's mom vs owl's son 🦉". The author pins a POV comment and hearts viewers' comments.
7. **"AI content" label** on all of them.
8. **How they earn:** brand partnership with the AI tool (Higgsfield), business email in the bio, YouTube, WhatsApp channel, IG Subscriptions, selling prompts/skills.

## Meaning for our plan (to discuss)

- Our owl-family idea is proven: an owl reel got 1M views. But someone (tmagicalworldx) already uses "ullu" jokes, just without consistency. **Our edge = fixed owl characters + a regular series.**
- The viewer comment "Mai to owls hu, night mai mobile chalana, din mai sona" shows the **night/day joke works**.
- To match the look of the winners, we need **AI image-to-video** (Higgsfield / Kling / Veo in Flow / Seedance). Our code-drawn studio can still handle subtitles, the logo, end cards and putting clips together.
- The "Claude makes cartoons for ₹0" method (Remotion skill) gives simple 2D output. It suits explainer or tutorial content, not premium character comedy.
