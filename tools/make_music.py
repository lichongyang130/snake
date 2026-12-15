#!/usr/bin/env python3
"""Music renderer for SNAKE: Evolution Zone.

Synthesizes three seamless-loop music tracks (menu / game / boss) with a
small subtractive-synthesis engine (supersaw pads, plucks, bass, drums),
adds delay + Schroeder reverb + sidechain pump, wraps the reverb tail into
the loop head for gapless playback, and exports OGG (primary) and MP3
(fallback for browsers without Vorbis).

Usage:  python3 tools/make_music.py
Output: assets/audio/{menu,game,boss}.{ogg,mp3}
"""
import numpy as np
import soundfile as sf
import lameenc
from pathlib import Path

SR = 44100
OUT = Path(__file__).resolve().parent.parent / 'assets' / 'audio'
OUT.mkdir(parents=True, exist_ok=True)

rng = np.random.default_rng(20261214)


# ----------------------------------------------------------------- helpers
def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def t_arr(n):
    return np.arange(n) / SR


def adsr(n, a=0.005, d=0.08, s=0.7, r=0.1):
    a_n, d_n, r_n = (max(1, int(x * SR)) for x in (a, d, r))
    s_n = max(0, n - a_n - d_n - r_n)
    env = np.concatenate([
        np.linspace(0, 1, a_n, endpoint=False),
        np.linspace(1, s, d_n, endpoint=False),
        np.full(s_n, s),
        np.linspace(s, 0, r_n),
    ])
    return env[:n] if len(env) >= n else np.pad(env, (0, n - len(env)))


def saw(freq, n, phase=0.0):
    return 2.0 * ((t_arr(n) * freq + phase) % 1.0) - 1.0


def square(freq, n, duty=0.5, phase=0.0):
    return np.where(((t_arr(n) * freq + phase) % 1.0) < duty, 1.0, -1.0)


def sine(freq, n, phase=0.0):
    return np.sin(2 * np.pi * (t_arr(n) * freq + phase))


def supersaw(freq, n, voices=5, spread=0.012):
    out = np.zeros(n)
    for v in range(voices):
        det = 1.0 + spread * (v - voices // 2)
        out += saw(freq * det, n, phase=rng.random())
    return out / voices


def noise(n):
    return rng.standard_normal(n)


def lp(x, cutoff, order=2):
    from scipy.signal import butter, lfilter
    b, a = butter(order, min(0.99, cutoff / (SR / 2)), btype='low')
    return lfilter(b, a, x)


def hp(x, cutoff, order=2):
    from scipy.signal import butter, lfilter
    b, a = butter(order, min(0.99, cutoff / (SR / 2)), btype='high')
    return lfilter(b, a, x)


def bp(x, lo, hi, order=2):
    from scipy.signal import butter, lfilter
    b, a = butter(order, [lo / (SR / 2), min(0.99, hi / (SR / 2))], btype='band')
    return lfilter(b, a, x)


def delay_fx(x, time_s, fb=0.35, mix=0.28):
    """Feedback delay as an IIR comb (applied per channel later)."""
    from scipy.signal import lfilter
    D = max(2, int(time_s * SR))
    a = np.zeros(D + 1)
    a[0] = 1.0
    a[D] = -fb
    wet = lfilter([1.0], a, x)
    return x * (1 - mix) + wet * mix


def reverb(x, mix=0.22, decay=0.72):
    """Schroeder reverb: 4 parallel combs + 2 series allpass."""
    from scipy.signal import lfilter

    def comb(sig, delay_s, g):
        D = max(2, int(delay_s * SR))
        a = np.zeros(D + 1)
        a[0] = 1.0
        a[D] = -g
        return lfilter([1.0], a, sig)

    def allpass(sig, delay_s, g):
        D = max(2, int(delay_s * SR))
        b = np.zeros(D + 1)
        b[0] = -g
        b[D] = 1.0
        a = np.zeros(D + 1)
        a[0] = 1.0
        a[D] = -g
        return lfilter(b, a, sig)

    wet = np.zeros_like(x)
    for d in (0.0297, 0.0371, 0.0411, 0.0437):
        wet += comb(x, d, decay * (0.9 + 0.1 * rng.random()))
    wet /= 4.0
    wet = allpass(wet, 0.005, 0.7)
    wet = allpass(wet, 0.0017, 0.7)
    wet = lp(wet, 6800)
    return x * (1 - mix) + wet * mix


def place(buf, sig, start):
    end = min(len(buf), start + len(sig))
    if end > start:
        buf[start:end] += sig[:end - start]


# ----------------------------------------------------------------- drums
def kick(vel=1.0, length=0.30):
    n = int(length * SR)
    t = t_arr(n)
    f = 150 * np.exp(-t * 22) + 46
    body = np.sin(2 * np.pi * np.cumsum(f) / SR)
    click = hp(noise(n), 1800) * np.exp(-t * 320) * 0.35
    env = np.exp(-t * 9.0)
    return np.tanh((body * env + click) * 1.6) * vel


def snare(vel=1.0, length=0.20):
    n = int(length * SR)
    t = t_arr(n)
    body = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 28) * 0.5
    rattle = bp(noise(n), 1400, 7800) * np.exp(-t * 17)
    return np.tanh((body + rattle * 0.9) * 1.3) * vel


def clap(vel=1.0):
    n = int(0.24 * SR)
    out = np.zeros(n)
    for i, off in enumerate((0.0, 0.010, 0.019)):
        s = int(off * SR)
        burst = bp(noise(n - s), 1100, 5200) * np.exp(-t_arr(n - s) * 60)
        out[s:] += burst * (1.0 - i * 0.18)
    tail = bp(noise(n), 1100, 4600) * np.exp(-t_arr(n) * 12) * 0.35
    return (out + tail) * 0.8 * vel


def hat(vel=0.5, open_=False):
    length = 0.19 if open_ else 0.05
    n = int(length * SR)
    t = t_arr(n)
    sig = hp(noise(n), 7200) * np.exp(-t * (9 if open_ else 85))
    return sig * 0.5 * vel


def tom(pitch=180, vel=0.9):
    n = int(0.22 * SR)
    t = t_arr(n)
    f = pitch * np.exp(-t * 6) + pitch * 0.55
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 13) * vel


def ride(vel=0.5):
    n = int(0.5 * SR)
    t = t_arr(n)
    sig = hp(noise(n), 5200) * np.exp(-t * 7) * 0.3
    sig += np.sin(2 * np.pi * 620 * t) * np.exp(-t * 9) * 0.08
    return sig * vel


# ----------------------------------------------------------------- notes
def tone_pluck(freq, dur, vel=1.0, cutoff=2600, wave='saw'):
    n = int(dur * SR)
    osc = saw(freq, n) if wave == 'saw' else square(freq, n, 0.42)
    env = adsr(n, 0.003, 0.09, 0.25, min(0.18, dur * 0.5))
    return lp(osc * env, cutoff) * vel


def tone_pad(freqs, dur, vel=1.0, cutoff=1500):
    n = int(dur * SR)
    sig = np.zeros(n)
    for f in freqs:
        sig += supersaw(f, n, voices=4, spread=0.010)
    sig /= len(freqs)
    env = adsr(n, 0.35, 0.4, 0.85, 0.6)
    return lp(sig * env, cutoff) * vel


def tone_bass(freq, dur, vel=1.0, drive=1.0, cutoff=700):
    n = int(dur * SR)
    sig = saw(freq, n) * 0.6 + sine(freq / 2, n) * 0.55
    env = adsr(n, 0.004, 0.05, 0.9, 0.06)
    sig = lp(sig * env, cutoff)
    return np.tanh(sig * (1 + drive)) * 0.7 * vel


def tone_bell(freq, dur, vel=1.0):
    n = int(dur * SR)
    t = t_arr(n)
    sig = (np.sin(2 * np.pi * freq * t) * 0.6 +
           np.sin(2 * np.pi * freq * 2 * t) * 0.25 * np.exp(-t * 8) +
           np.sin(2 * np.pi * freq * 3.01 * t) * 0.12 * np.exp(-t * 12))
    return sig * np.exp(-t * 3.2) * vel


# ----------------------------------------------------------------- mixer
class Track:
    def __init__(self, bars, bpm):
        self.bpm = bpm
        self.beat = 60.0 / bpm
        self.bar = self.beat * 4
        self.loop = int(bars * self.bar * SR)
        self.tail = int(2.5 * SR)
        self.n = self.loop + self.tail
        self.buses = {k: np.zeros(self.n) for k in
                      ('drums', 'bass', 'pad', 'arp', 'lead', 'fx')}

    def add(self, bus, sig, at_beat):
        place(self.buses[bus], sig, int(at_beat * self.beat * SR))

    def kick_times(self, beat_list):
        return [b * self.beat for b in beat_list]

    def sidechain(self, bus_name, kick_beats, depth=0.5, rel=0.16):
        env = np.ones(self.n)
        t = np.arange(self.n) / SR
        for kb in kick_beats:
            i0 = int(kb * self.beat * SR)
            if i0 >= self.n:
                continue
            seg = t[i0:self.n] - kb * self.beat
            duck = depth * np.exp(-seg / rel)
            env[i0:self.n] = np.minimum(env[i0:self.n], 1 - duck)
        self.buses[bus_name] *= env

    def render(self, bus_gains, reverb_mix=0.2, rev_bus=('pad', 'arp', 'lead'),
               delay_cfg=None, master=1.0):
        mix = np.zeros(self.n)
        for name, sig in self.buses.items():
            g = bus_gains.get(name, 0.0)
            if g:
                mix += sig * g
        if delay_cfg:
            mix = delay_fx(mix, delay_cfg['time'], delay_cfg.get('fb', 0.32),
                           delay_cfg.get('mix', 0.25))
        mix = reverb(mix, mix=reverb_mix)
        # Wrap the tail into the loop head for a seamless loop
        out = mix[:self.loop].copy()
        out[:self.tail] += mix[self.loop:self.loop + self.tail]
        out = np.tanh(out * master * 1.05) * 0.92
        peak = np.max(np.abs(out)) + 1e-9
        out = out / peak * 0.89
        return out


def stereoize(mono, width=0.12):
    """Very light stereo: delayed/filted side copy."""
    from scipy.signal import lfilter
    D = int(0.011 * SR)
    side = np.concatenate([np.zeros(D), mono[:-D]]) * width
    left = mono + side
    right = mono - side
    return np.stack([left, right], axis=1)


# =================================================================== TRACKS
def make_menu():
    """Chill synthwave menu theme — 96 BPM, Am F C G, 16 bars (~40 s)."""
    T = Track(bars=16, bpm=96)
    chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]  # Am F C G
    roots = (45, 41, 48, 43)
    kick_beats = []
    for bar in range(16):
        b0 = bar * 4
        ch = chords[bar % 4]
        root = roots[bar % 4]
        # Pad
        T.add('pad', tone_pad([midi(m) for m in ch], T.bar * 0.98, 0.5, 1350), b0)
        # Bass: root on 1, root on 3.5 pickup
        T.add('bass', tone_bass(midi(root - 12), T.beat * 1.9, 0.9), b0)
        T.add('bass', tone_bass(midi(root - 12), T.beat * 0.9, 0.75), b0 + 2.5)
        # Half-time drums
        T.add('drums', kick(0.95), b0)
        kick_beats.append(b0)
        T.add('drums', kick(0.7), b0 + 2)
        kick_beats.append(b0 + 2)
        T.add('drums', clap(0.65), b0 + 2)
        for e in range(8):
            v = 0.32 if e % 2 == 0 else 0.2
            T.add('drums', hat(v, open_=(e == 7)), b0 + e * 0.5)
        # 16th pluck arp cycling chord tones
        arp_notes = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12]
        for s in range(16):
            m = arp_notes[s % 4] + (12 if s % 8 >= 4 else 0)
            T.add('arp', tone_pluck(midi(m), T.beat * 0.24, 0.30, 3200), b0 + s * 0.25)
    # Bell melody, one 4-bar phrase per 4 bars (fits Am F C G)
    phrase = [
        (76, 0, 1.0), (81, 1, 1.0), (79, 2, 2.0),
        (77, 4, 1.5), (76, 5.5, 0.5), (72, 6, 2.0),
        (76, 8, 1.0), (79, 9, 1.0), (81, 10, 2.0),
        (83, 12, 1.5), (81, 13.5, 0.5), (79, 14, 2.0),
    ]
    for rep in range(4):
        for m, at, dur in phrase:
            T.add('lead', tone_bell(midi(m), dur * T.beat * 0.95, 0.34), rep * 16 + at)

    T.sidechain('pad', kick_beats, depth=0.32, rel=0.22)
    T.sidechain('bass', kick_beats, depth=0.25, rel=0.12)
    mono = T.render({'drums': 0.62, 'bass': 0.85, 'pad': 0.55, 'arp': 0.5, 'lead': 0.6},
                    reverb_mix=0.3, delay_cfg={'time': T.beat * 0.75, 'fb': 0.34, 'mix': 0.26},
                    master=1.15)
    return mono, T.loop


def make_game():
    """Driving in-game theme — 128 BPM, Am F C G, 16 bars (30 s)."""
    T = Track(bars=16, bpm=128)
    chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]
    roots = (45, 41, 48, 43)
    kick_beats = []
    for bar in range(16):
        b0 = bar * 4
        ch = chords[bar % 4]
        root = roots[bar % 4]
        # Driving 8th bass with octave lifts
        for e in range(8):
            m = root - 12 + (12 if e in (3, 6, 7) else 0)
            T.add('bass', tone_bass(midi(m), T.beat * 0.48, 0.95 if e % 2 == 0 else 0.7,
                                   drive=1.6, cutoff=850), b0 + e * 0.5)
        # Supersaw stabs on offbeats
        for e in (1, 3, 5, 7):
            T.add('pad', tone_pad([midi(m) for m in ch], T.beat * 0.42, 0.55, 2600), b0 + e * 0.5)
        # 16th arp (the main hook)
        arp = [ch[0] + 12, ch[2] + 12, ch[1] + 12, ch[2] + 12,
               ch[0] + 24, ch[2] + 12, ch[1] + 12, ch[2] + 12]
        for s in range(16):
            m = arp[s % 8]
            T.add('arp', tone_pluck(midi(m), T.beat * 0.22, 0.42, 3800), b0 + s * 0.25)
        # Drums: 4-on-floor + claps + offbeat opens
        for e in range(4):
            T.add('drums', kick(1.0), b0 + e)
            kick_beats.append(b0 + e)
        T.add('drums', clap(0.9), b0 + 1)
        T.add('drums', clap(0.9), b0 + 3)
        for e in range(8):
            if e % 2 == 1:
                T.add('drums', hat(0.55, open_=True), b0 + e * 0.5)
            else:
                T.add('drums', hat(0.28), b0 + e * 0.5)
        # Ride shimmer in second half
        if bar >= 8:
            T.add('drums', ride(0.3), b0)
    # Lead counter-melody over the last 8 bars
    lead = [
        (69, 0, 1.0), (72, 1, 0.5), (76, 1.5, 2.5),
        (77, 4, 1.0), (76, 5, 1.0), (72, 6, 2.0),
        (74, 8, 1.0), (76, 9, 1.0), (79, 10, 2.0),
        (81, 12, 1.5), (79, 13.5, 0.5), (76, 14, 2.0),
    ]
    for rep in (0, 1):
        for m, at, dur in lead:
            T.add('lead', tone_pluck(midi(m), dur * T.beat * 0.9, 0.5, 3400, wave='square'),
                  rep * 16 + at)

    T.sidechain('pad', kick_beats, depth=0.45, rel=0.10)
    T.sidechain('bass', kick_beats, depth=0.38, rel=0.08)
    T.sidechain('arp', kick_beats, depth=0.22, rel=0.08)
    mono = T.render({'drums': 0.85, 'bass': 0.95, 'pad': 0.6, 'arp': 0.62, 'lead': 0.6},
                    reverb_mix=0.18, delay_cfg={'time': T.beat * 0.5, 'fb': 0.3, 'mix': 0.22},
                    master=1.2)
    return mono, T.loop


def make_boss():
    """Intense boss battle theme — 140 BPM, Dm-Bb-Gm-A, 16 bars (~27 s)."""
    T = Track(bars=16, bpm=140)
    chords = [(50, 53, 57), (46, 50, 53), (43, 46, 50), (45, 49, 52)]  # Dm Bb Gm A
    roots = (38, 34, 31, 33)
    kick_beats = []
    for bar in range(16):
        b0 = bar * 4
        ch = chords[bar % 4]
        root = roots[bar % 4]
        # Distorted 8th bass
        for e in range(8):
            m = root + (12 if e in (2, 5, 7) else 0)
            T.add('bass', tone_bass(midi(m), T.beat * 0.46, 1.0, drive=3.2, cutoff=1000),
                  b0 + e * 0.5)
        # Dark sustained pad
        T.add('pad', tone_pad([midi(m) for m in ch], T.bar * 0.96, 0.42, 1100), b0)
        # Drums: double-kick feel + snare on 2/4 + tom fills
        for e in (0, 0.75, 1.5, 2, 2.75, 3.5):
            T.add('drums', kick(1.0 if e in (0, 2) else 0.72), b0 + e)
            kick_beats.append(b0 + e)
        T.add('drums', snare(1.0), b0 + 1)
        T.add('drums', snare(1.0), b0 + 3)
        for s in range(8):
            T.add('drums', hat(0.4 if s % 2 == 0 else 0.55, open_=(s == 7)), b0 + s * 0.5)
        if bar % 4 == 3:
            T.add('drums', tom(190, 0.95), b0 + 3)
            T.add('drums', tom(155, 0.95), b0 + 3.5)
            T.add('drums', tom(125, 1.0), b0 + 3.75)
        # Aggressive lead motif (D harmonic-minor flavour)
        motif = [(62, 0, 0.5), (65, 0.5, 0.5), (62, 1, 0.5), (61, 1.5, 0.5),
                 (62, 2, 1.0), (69, 3, 1.0)]
        for m, at, dur in motif:
            T.add('lead', tone_pluck(midi(m + 12), dur * T.beat * 0.92, 0.55, 3600, wave='square'),
                  b0 + at)
        # Noise riser into every 8th bar
        if bar % 8 == 7:
            n = int(T.beat * 4 * SR)
            t = t_arr(n)
            k = (t / t[-1]) ** 2
            sweep_f = 300 + 900 * (t / t[-1])
            riser = np.sin(2 * np.pi * np.cumsum(sweep_f) / SR) * k * 0.16
            riser += hp(noise(n), 2200) * k * 0.20
            T.add('fx', riser, b0)

    T.sidechain('pad', kick_beats, depth=0.5, rel=0.09)
    T.sidechain('bass', kick_beats, depth=0.42, rel=0.07)
    mono = T.render({'drums': 0.9, 'bass': 1.0, 'pad': 0.5, 'arp': 0.0, 'lead': 0.62, 'fx': 0.6},
                    reverb_mix=0.16, delay_cfg={'time': T.beat * 0.75, 'fb': 0.26, 'mix': 0.18},
                    master=1.22)
    return mono, T.loop


# =================================================================== export
def export(name, mono):
    stereo = stereoize(mono, width=0.10)
    stereo = np.clip(stereo, -1.0, 1.0)

    ogg_path = OUT / f'{name}.ogg'
    sf.write(str(ogg_path), stereo, SR, format='OGG', subtype='VORBIS')

    pcm = (stereo * 32767).astype('<i2').tobytes()
    enc = lameenc.Encoder()
    enc.set_bit_rate(160)
    enc.set_in_sample_rate(SR)
    enc.set_channels(2)
    enc.set_quality(2)
    mp3_data = enc.encode(pcm) + enc.flush()
    (OUT / f'{name}.mp3').write_bytes(bytes(mp3_data))

    dur = len(stereo) / SR
    rms = float(np.sqrt(np.mean(mono ** 2)))
    print(f'{name}: {dur:.1f}s  rms={rms:.3f}  '
          f'ogg={ogg_path.stat().st_size // 1024}KB  mp3={(OUT / (name + ".mp3")).stat().st_size // 1024}KB')


if __name__ == '__main__':
    print('Rendering music tracks...')
    for name, fn in (('menu', make_menu), ('game', make_game), ('boss', make_boss)):
        mono, _loop = fn()
        export(name, mono)
    print('Done ->', OUT)
