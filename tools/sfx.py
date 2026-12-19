"""Synthesize cartoon sound effects onto a silent timeline wav (48 kHz stereo).
Usage: sfx.py <edit.json> <out.wav>   (needs numpy)"""
import json, sys, wave
import numpy as np
SR = 48000
def env(n, a=0.005, r=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / a)
    return e * (np.exp(-t / r) if r else 1)
def noise(n, seed=1): return np.random.default_rng(seed).standard_normal(n)
def lowpass(x, k):  # simple moving average
    return np.convolve(x, np.ones(k) / k, mode="same")
def boing(d=0.55):
    n = int(SR * d); t = np.arange(n) / SR
    f = 180 + 140 * np.exp(-t * 6) + 40 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.18)
def poof(d=0.45):
    n = int(SR * d); x = lowpass(noise(n, 2), 12) * 3
    return x * env(n, 0.01, 0.09)
def whoosh(d=0.5):
    n = int(SR * d); t = np.arange(n) / SR
    x = noise(n, 3); k = (6 + 30 * (t / d)).astype(int)
    y = np.array([x[max(0, i - k[i]):i + 1].mean() for i in range(n)]) * 4
    return y * np.sin(np.pi * t / d) ** 2
def ting(d=0.9):
    n = int(SR * d); t = np.arange(n) / SR
    return (np.sin(2*np.pi*1760*t) + 0.5*np.sin(2*np.pi*2640*t) + 0.25*np.sin(2*np.pi*3520*t)) / 1.75 * env(n, 0.002, 0.25)
GEN = {"boing": boing, "poof": poof, "whoosh": whoosh, "ting": ting}
e = json.load(open(sys.argv[1]))
total = sum(s["to"] - s["from"] for s in e["segments"])
out = np.zeros(int(SR * total) + SR)
for s in e.get("sfx", []):
    x = GEN[s["type"]]() * s.get("gain", 0.5); i = int(s["at"] * SR)
    out[i:i + len(x)] += x[: len(out) - i]
out = out[: int(SR * total)]
pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
st = np.repeat(pcm[:, None], 2, axis=1)
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
print("sfx timeline", round(total, 2), "s")
