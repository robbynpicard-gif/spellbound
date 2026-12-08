#!/usr/bin/env python3
"""Build the D-144 game audio from the owner's two "Magic Mechanical typ" clips.

Reproducible: reads the untouched originals in assets-src/audio/AUD-TYP-001/
and writes game-ready files to public/assets/typel/audio/. Never edits the
originals. Needs numpy and scipy.

  python3 tools/audio/build_clip_merge.py

Outputs (48 kHz, 16-bit, mono WAV):
  typing/AUD-TYP-001_click_v01_{a..p}.wav  16 single strikes (clip 3: 8, clip 4: 8)
  score/AUD-SCR-003_milestone-ring_v01.wav the bell from clip 3, isolated

Strikes are high-passed (the game's synthesized thump supplies the low body),
trimmed to 120 ms, peak-matched to each other, and faded. The ring is rebuilt
from the bell's own narrow partials (3.23, 3.88, 7.2, 8.84, 11.4 kHz) so the
typebar strike that lands on it at 4.2 s and the mechanism noise drop out.
"""
from __future__ import annotations

import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'assets-src/audio/AUD-TYP-001'
OUT = ROOT / 'public/assets/typel/audio'
CLIP3 = SRC / 'Magic_Mechanical_typ_3-1795326252198.wav'
CLIP4 = SRC / 'Magic_Mechanical_typ_4-1795326252199.wav'
SR = 48000


def load(p: Path) -> np.ndarray:
    with wave.open(str(p)) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2
        x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768
        return x.reshape(-1, w.getnchannels()).mean(1)


def save(p: Path, y: np.ndarray) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(p), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(y, -1, 1) * 32767).round().astype('<i2').tobytes())


def onsets(m: np.ndarray, until: float) -> list[int]:
    hop = SR // 1000
    env = np.array([np.abs(m[i:i + hop]).max() for i in range(0, len(m) - hop, hop)])
    found: list[int] = []
    i = 6
    while i < len(env) and i * hop < until * SR:
        base = np.median(env[max(0, i - 30):i - 5]) + 1e-4
        if env[i] > 0.12 and env[i] > 3 * base:
            # back up to the first millisecond above 10 % of this strike's peak
            peak = env[i:i + 5].max()
            j = i
            while j > i - 4 and env[j - 1] > 0.1 * peak:
                j -= 1
            found.append(j * hop)
            i += 90
        else:
            i += 1
    return found


def strikes(m: np.ndarray, until: float, count: int) -> list[np.ndarray]:
    on = onsets(m, until)
    hp = butter(2, 250, 'highpass', fs=SR, output='sos')
    filtered = sosfilt(hp, m)
    length = int(0.120 * SR)
    cands = []
    for k, o in enumerate(on):
        nxt = on[k + 1] if k + 1 < len(on) else len(m)
        if nxt - o < length + int(0.01 * SR):
            continue  # the next strike would bleed in
        seg = filtered[o:o + length].copy()
        pre = m[o - int(0.03 * SR):o - int(0.003 * SR)]
        bed = np.sqrt((pre ** 2).mean()) / np.abs(seg).max()
        cands.append((bed, o, seg))
    cands.sort(key=lambda c: c[0])
    picked = sorted(cands[:count], key=lambda c: c[1])
    out = []
    for _, _, seg in picked:
        seg *= 0.5 / np.abs(seg).max()  # all variations at the same peak (−6 dBFS)
        fade = int(0.045 * SR)
        seg[-fade:] *= np.linspace(1, 0, fade) ** 2
        seg[:24] *= np.linspace(0, 1, 24)
        out.append(seg)
    assert len(out) == count, f'only {len(out)} clean strikes'
    return out


def ring(m: np.ndarray) -> np.ndarray:
    start, end = 3.874, 4.90
    seg = m[int(start * SR):int(end * SR)]
    bands = [(3120, 3340, 1.0), (3840, 3910, 0.8), (7040, 7290, 0.9), (8780, 8920, 0.9), (11300, 11520, 0.7)]
    tone = np.zeros_like(seg)
    for lo, hi, g in bands:
        tone += g * sosfiltfilt(butter(4, [lo, hi], 'bandpass', fs=SR, output='sos'), seg)
    # Keep the original strike for the first 45 ms (the "ding"), then cross into the pure partials.
    hp = sosfiltfilt(butter(2, 1500, 'highpass', fs=SR, output='sos'), seg)
    n_attack, n_x = int(0.045 * SR), int(0.030 * SR)
    mix = np.ones_like(seg)
    mix[n_attack:n_attack + n_x] = np.linspace(1, 0, n_x)
    mix[n_attack + n_x:] = 0
    # The sustained ring is what the owner liked: lift it ~10 dB against the opening strike.
    y = hp * mix + 3.2 * tone * (1 - mix) + 0.6 * tone * mix
    y[:24] *= np.linspace(0, 1, 24)
    fade = int(0.25 * SR)
    y[-fade:] *= np.linspace(1, 0, fade) ** 2
    return y * (0.7 / np.abs(y).max())


def main() -> None:
    c3, c4 = load(CLIP3), load(CLIP4)
    clicks = strikes(c3, 3.85, 8) + strikes(c4, 4.30, 8)
    for i, s in enumerate(clicks):
        save(OUT / f'typing/AUD-TYP-001_click_v01_{"abcdefghijklmnop"[i]}.wav', s)
    save(OUT / 'score/AUD-SCR-003_milestone-ring_v01.wav', ring(c3))
    print(f'wrote {len(clicks)} clicks and 1 ring to {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
