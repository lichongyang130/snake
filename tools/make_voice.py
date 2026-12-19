#!/usr/bin/env python3
"""Generate the cute English voiceover clips in assets/audio/voice/.

Sources of truth:
  - tools/voice-lines.json  -> scene lines (home, guide and intro)
  - js/powerups.js          -> one line per AdventureCatalog item: "<name>. <desc>"

Pipeline per line: Piper TTS (en_US-lessac-medium, a warm female voice)
  -> trim silence, pitch up ~16% for a cuter tone, 12ms fades, normalize
  -> assets/audio/voice/{id}.ogg + {id}.mp3 + manifest.json (both formats,
     matching the music convention so AudioSys can probe either).

Voice model: put en_US-lessac-medium.onnx and en_US-lessac-medium.onnx.json
in PIPER_VOICE_DIR (default: ~/piper-voices). Sources: HuggingFace
rhasspy/piper-voices, or the GitHub mirror
gaurav082507-lang/AI_Voice_Assistant (raw files on github.com).

Requires: pip install piper-tts numpy scipy soundfile lameenc
Run:       python3 tools/make_voice.py
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import lameenc

try:
    from piper_tts import PiperVoice, SynthesisConfig
except ImportError:  # older releases exported the package as `piper`
    from piper import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'audio' / 'voice'
VOICE_DIR = Path.home() / 'piper-voices'
VOICE_NAME = 'en_US-lessac-medium'
LENGTH_SCALE = 1.12   # slightly relaxed phrasing...
PITCH_UP = 1.16       # ...then pitch-shift up to a cuter register
PEAK = 0.95


def scene_lines():
    data = json.loads((ROOT / 'tools' / 'voice-lines.json').read_text())
    return [(line['id'], line['text']) for line in data['sceneLines']]


def catalog_lines():
    """Derive item lines from js/powerups.js so names/descs never drift."""
    src = (ROOT / 'js' / 'powerups.js').read_text()
    pattern = re.compile(r"\{ id: '([a-z0-9-]+)', name: '([^']+)',.*?desc: '([^']+)' \}")
    return [(f'item_{item_id}', f'{name}. {desc}')
            for item_id, name, desc in pattern.findall(src)]


def synthesize(voice, text):
    chunks = list(voice.synthesize(text, SynthesisConfig(length_scale=LENGTH_SCALE)))
    audio = np.concatenate([chunk.audio_float_array for chunk in chunks]).astype(np.float64)
    sr = voice.config.sample_rate

    # Trim silence, keeping short pads so the line does not clip in.
    envelope = np.abs(audio)
    threshold = max(envelope.max(), 1e-6) * 0.02
    hit = np.where(envelope > threshold)[0]
    if len(hit):
        pad_a, pad_b = int(sr * 0.03), int(sr * 0.05)
        audio = audio[max(0, hit[0] - pad_a):min(len(audio), hit[-1] + pad_b)]

    # Pitch up via linear resampling (duration shrinks by the same factor,
    # which is why synthesis runs slightly long with LENGTH_SCALE > 1).
    n_new = max(2, int(len(audio) / PITCH_UP))
    audio = np.interp(np.arange(n_new) * PITCH_UP, np.arange(len(audio)), audio)

    fade = min(int(sr * 0.012), len(audio) // 4)
    if fade > 1:
        ramp = np.linspace(0.0, 1.0, fade)
        audio[:fade] *= ramp
        audio[-fade:] *= ramp[::-1]
    peak = np.max(np.abs(audio))
    if peak > 0:
        audio = audio / peak * PEAK
    return audio, sr


def export(line_id, audio, sr):
    ogg_path = OUT / f'{line_id}.ogg'
    sf.write(str(ogg_path), audio, sr, format='OGG', subtype='VORBIS')

    pcm = (np.clip(audio, -1.0, 1.0) * 32767).astype('<i2').tobytes()
    enc = lameenc.Encoder()
    enc.set_bit_rate(96)
    enc.set_in_sample_rate(sr)
    enc.set_channels(1)
    enc.set_quality(2)
    mp3_path = OUT / f'{line_id}.mp3'
    mp3_path.write_bytes(bytes(enc.encode(pcm) + enc.flush()))
    return ogg_path, mp3_path


def main():
    model = VOICE_DIR / f'{VOICE_NAME}.onnx'
    config = VOICE_DIR / f'{VOICE_NAME}.onnx.json'
    if not model.exists():
        sys.exit(f'Missing voice model: {model}\n'
                 f'Place {VOICE_NAME}.onnx (+ .onnx.json) in {VOICE_DIR} '
                 f'(HuggingFace rhasspy/piper-voices or github.com/gaurav082507-lang/AI_Voice_Assistant).')
    OUT.mkdir(parents=True, exist_ok=True)

    lines = scene_lines() + catalog_lines()
    if not lines:
        sys.exit('No voice lines found.')
    voice = PiperVoice.load(model, config if config.exists() else None)

    total = 0
    for line_id, text in lines:
        audio, sr = synthesize(voice, text)
        ogg_path, mp3_path = export(line_id, audio, sr)
        size = ogg_path.stat().st_size + mp3_path.stat().st_size
        total += size
        print(f'{line_id}: {len(audio) / sr:.2f}s  ogg={ogg_path.stat().st_size // 1024}KB  '
              f'mp3={mp3_path.stat().st_size // 1024}KB')

    manifest = {'voice': VOICE_NAME,
                'lines': [{'id': line_id, 'text': text} for line_id, text in lines]}
    (OUT / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print(f'{len(lines)} lines, {total // 1024}KB total -> {OUT}')


if __name__ == '__main__':
    main()
