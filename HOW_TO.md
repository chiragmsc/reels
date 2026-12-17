# Making a reel: code-drawn animation (no outside tools)

**1. Write the show** in `studio/shows/epNN.json` (copy `ep01.json`).
- `cast`: who is on screen, and where (`x`, `y` = feet position on the branch, `scale`).
- `lines`: `t` = start second, `say` = Hindi text spoken (Devanagari), `sub` = subtitle.
- `events`:
  - `{"t":1.0,"char":"pittu","face":"happy"}`. Faces: neutral, happy, tired, sad, shocked, angry, sleepy, asleep, smug
  - `{"t":1.0,"char":"pittu","do":"wave","dur":1.2}`. Moves: wave, waveL, flap, jump, hop, yawn, nod, shake, tilt, lookLeft, lookRight, shiver, dance, laugh
  - `{"t":2.0,"cam":{"zoom":1.3,"y":-300}}`: camera zoom (y < 0 looks higher)
  - `{"t":3.7,"sky":"dawn","dur":3.5}`: sunrise
- `duration`: total seconds.

**2. Make the voices**:

    /usr/bin/python3 tools/make_voices.py ep02

**3. Start the studio** (leave this running), then open http://localhost:8765/studio/anim.html:

    /usr/bin/python3 tools/server.py

**4. Press ▶ Preview, then ⬇ Export MP4**. The file goes to `out/epNN.mp4` (1080×1920, 30fps).

Characters (colours, accessories, voice speed and pitch) are in `studio/cast.json`. The drawing and moves are in `studio/rig.js`.
Use `/usr/bin/python3`: the `python3` in `/usr/local/bin` is an Intel build and won't run on this Mac.
