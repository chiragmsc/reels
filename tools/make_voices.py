#!/usr/bin/env python3
"""Make character voice files with the Mac's built-in Hindi voice (Lekha).

Usage:  /usr/bin/python3 tools/make_voices.py ep01

If studio/shows/<ep>.json exists (code-drawn animation), writes audio/<ep>_L<n>.wav
using voices from studio/cast.json. Otherwise uses the older studio/episodes/<ep>.json
format and writes audio/<ep>_<scene>_<line>.wav. Pitch is applied later in the studio.
"""
import json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = "Lekha"


def speak(text, rate, wav):
    with tempfile.TemporaryDirectory() as tmp:
        aiff = os.path.join(tmp, "v.aiff")
        subprocess.run(["say", "-v", VOICE, "-r", str(rate), "-o", aiff, text], check=True)
        subprocess.run(["afconvert", "-f", "WAVE", "-d", "LEI16@44100", aiff, wav], check=True)


def main():
    ep_id = sys.argv[1] if len(sys.argv) > 1 else "ep01"
    out_dir = os.path.join(ROOT, "audio")
    os.makedirs(out_dir, exist_ok=True)
    show_path = os.path.join(ROOT, "studio", "shows", ep_id + ".json")
    if os.path.exists(show_path):
        cast = json.load(open(os.path.join(ROOT, "studio", "cast.json"), encoding="utf-8"))
        show = json.load(open(show_path, encoding="utf-8"))
        for i, line in enumerate(show["lines"]):
            name = f"{ep_id}_L{i}"
            speak(line["say"], cast[line["char"]]["voice"]["rate"], os.path.join(out_dir, name + ".wav"))
            print(f"{name}.wav  [{line['char']}]  {line['say']}")
        return
    chars = json.load(open(os.path.join(ROOT, "studio", "chars.json"), encoding="utf-8"))
    ep = json.load(open(os.path.join(ROOT, "studio", "episodes", ep_id + ".json"), encoding="utf-8"))
    for si, scene in enumerate(ep["scenes"]):
        for li, line in enumerate(scene.get("lines", [])):
            who = line.get("char", scene["char"])
            name = f"{ep_id}_{si}_{li}"
            speak(line["say"], chars[who]["voice"]["rate"], os.path.join(out_dir, name + ".wav"))
            print(f"{name}.wav  [{who}]  {line['say']}")


if __name__ == "__main__":
    main()
