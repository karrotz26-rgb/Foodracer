"""Turn a finished song into an endless one for a district.

    python3 tools/loop_song.py song.mp4 barranco

Finds two places in the song that sound the same, blends one into the other, evens out the
volume and writes skins/music/<district>.mp3. Prints the line for G.SONGS in js/music.js.
Needs ffmpeg and numpy.
"""
import os, subprocess, sys, tempfile, wave
import numpy as np
src, name = sys.argv[1:3]; SR = 44100; root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
tmp = tempfile.mkdtemp(); raw = os.path.join(tmp, 'a.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vn', '-ar', str(SR), '-ac', '2', '-af', 'highpass=f=32', raw], check=True)
w = wave.open(raw); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float32) / 32768; m = x.mean(1)
# what the song sounds like every 10 ms: 48 bands from low to high
N, H = 2048, SR // 100; S = np.concatenate([np.abs(np.fft.rfft(np.stack([m[j * H:j * H + N] for j in range(i, min(i + 2000, (len(m) - N) // H))]) * np.hanning(N), axis=1)).astype(np.float32) for i in range(0, (len(m) - N) // H, 2000)])
fr = np.fft.rfftfreq(N, 1 / SR); e = np.geomspace(40, 14000, 49); L = np.log1p(20 * np.stack([S[:, (fr >= a) & (fr < max(b, a + 22))].sum(1) for a, b in zip(e[:-1], e[1:])], 1)); Ln = (L - L.mean(0)) / (L.std(0) + 1e-6)
sec = np.array([np.sqrt((m[i:i + SR] ** 2).mean()) for i in range(0, len(m) - SR, SR // 4)]); on = max(0, np.argmax(np.abs(m) > .05) / SR - .02); loud = np.where(sec > np.median(sec) * .8)[0]; end = loud[-1] / 4  # before any fade-out
best = (-1,); W = 600  # compare six seconds at a time
for lag in range(4500, int(end * 100) - int(on * 100) - W, 2):
    a = np.arange(int(on * 100), int(end * 100) - lag - W, 10)
    c = np.concatenate([[0], np.cumsum((Ln[:len(Ln) - lag] * Ln[lag:]).sum(1))]); p = np.concatenate([[0], np.cumsum((Ln ** 2).sum(1))])
    s = (c[a + W] - c[a]) / np.sqrt((p[a + W] - p[a]) * (p[a + lag + W] - p[a + lag]) + 1e-6); i = int(np.argmax(s)); q = s[i] + .0006 * lag / 100  # a longer loop is worth a little
    if q > best[0]: best = (q, float(s[i]), a[i] + W // 2, lag)
_, score, a, lag = best; a = int(a * H); b = a + lag * H
# line the two places up to the sample
k = SR // 5; r = m[a - k:a + k]; d = max(range(-900, 901), key=lambda d: float((r * m[b - k + d:b + k + d]).sum())); b += d; q = m[b - k:b + k]; wave_match = float((r * q).sum() / np.sqrt((r * r).sum() * (q * q).sum()))
F = int(.09 * SR); t = np.linspace(0, np.pi / 2, F)[:, None]; s0 = int(on * SR); out = x[s0:b].copy()
fade = (np.sin(t) ** 2, np.cos(t) ** 2) if wave_match > .5 else (np.sin(t), np.cos(t)); out[-F:] = x[b - F:b] * fade[1] + x[a - F:a] * fade[0]
out = np.concatenate([out, x[a:a + SR]])  # a second more, so players that start a few ms late still find music there
o = os.path.join(tmp, 'b.wav'); v = wave.open(o, 'wb'); v.setnchannels(2); v.setsampwidth(2); v.setframerate(SR); v.writeframes((out.clip(-1, 1) * 32767).astype(np.int16).tobytes()); v.close()
info = subprocess.run(['ffmpeg', '-hide_banner', '-i', o, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; lufs = float([l for l in info.split('\n') if 'I:' in l][-1].split()[1])
os.makedirs(os.path.join(root, 'skins/music'), exist_ok=True); mp3 = os.path.join(root, 'skins/music', name + '.mp3')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', o, '-af', f'volume={-14 - lufs:.2f}dB,alimiter=limit=0.9:level=false', '-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', mp3], check=True)
print(f'match {score:.2f}, waveform {wave_match:.2f}, song {len(x) / SR:.0f} s, was {lufs:.1f} LUFS, {os.path.getsize(mp3) / 1e6:.1f} MB'); print(f"    {name}: [{(a - s0) / SR:.4f}, {(b - s0) / SR:.4f}],")
