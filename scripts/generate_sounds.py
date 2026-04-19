#!/usr/bin/env python3
"""Generate 4 crayon scratch sound effects as WAV files.

Each sound simulates a short scratch/stroke:
- pencil: higher pitch, thin texture
- crayon: medium pitch, waxy texture
- chalk: lower pitch, gritty texture
- charcoal: lowest pitch, deep gritty texture

Output: public/sounds/scratch_pencil.wav, etc.
Duration: ~150ms each (short snap for per-minute tick)
"""

import math
import os
import random
import struct
import wave

OUTDIR = os.path.join(os.path.dirname(__file__), '..', 'public', 'sounds')
SAMPLE_RATE = 44100
DURATION = 0.15  # seconds

# Sound profiles: (base_freq, noise_ratio, decay_rate, filter_cutoff_approx)
PROFILES = {
    'pencil':   {'freq': 3200, 'noise': 0.7, 'decay': 25, 'brightness': 0.9},
    'crayon':   {'freq': 1800, 'noise': 0.8, 'decay': 18, 'brightness': 0.6},
    'chalk':    {'freq': 1200, 'noise': 0.85, 'decay': 15, 'brightness': 0.4},
    'charcoal': {'freq': 800,  'noise': 0.9, 'decay': 12, 'brightness': 0.3},
}


def generate_scratch(name: str, profile: dict) -> str:
    """Generate a scratch sound as WAV."""
    num_samples = int(SAMPLE_RATE * DURATION)
    rng = random.Random(hash(name))
    samples = []

    freq = profile['freq']
    noise_ratio = profile['noise']
    decay = profile['decay']
    brightness = profile['brightness']

    # Simple low-pass state
    prev_sample = 0.0

    for i in range(num_samples):
        t = i / SAMPLE_RATE
        # Envelope: quick attack, exponential decay
        envelope = math.exp(-decay * t) * min(1.0, t * 200)  # 5ms attack

        # Tonal component (scratchy oscillation)
        tone = math.sin(2 * math.pi * freq * t + rng.uniform(-0.5, 0.5))
        # Add harmonics for texture
        tone += 0.3 * math.sin(2 * math.pi * freq * 2.1 * t)
        tone += 0.15 * math.sin(2 * math.pi * freq * 3.7 * t)

        # Noise component
        noise = rng.uniform(-1, 1)

        # Mix
        sample = (1 - noise_ratio) * tone + noise_ratio * noise
        sample *= envelope

        # Simple one-pole low-pass (brightness controls cutoff)
        alpha = brightness
        sample = alpha * sample + (1 - alpha) * prev_sample
        prev_sample = sample

        # Clamp and convert to 16-bit
        sample = max(-1.0, min(1.0, sample * 0.8))
        samples.append(int(sample * 32767))

    # Write WAV
    os.makedirs(OUTDIR, exist_ok=True)
    path = os.path.join(OUTDIR, f'scratch_{name}.wav')
    with wave.open(path, 'w') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        for s in samples:
            wf.writeframes(struct.pack('<h', s))

    return path


def main():
    for name, profile in PROFILES.items():
        path = generate_scratch(name, profile)
        size = os.path.getsize(path)
        print(f'  {name}: {path} ({size} bytes)')
    print('Done!')


if __name__ == '__main__':
    main()
