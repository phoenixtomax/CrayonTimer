#!/usr/bin/env python3
"""Generate 60 pre-rendered timer wedge PNG frames with crayon texture.

Each frame shows a pie wedge from 12 o'clock growing clockwise.
Frame N = N minutes (N * 6 degrees).
Two color sets: normal (#F4A68C) and urgent (#E8785A).
Output: assets/wedge_normal_01..60.png, assets/wedge_urgent_01..60.png
Size: 300x300px with transparency.
"""

import math
import os
import random
from PIL import Image, ImageDraw, ImageFilter

OUTDIR = os.path.join(os.path.dirname(__file__), '..', 'assets')
SIZE = 300
CENTER = SIZE // 2
RADIUS = 140  # slightly smaller than half to leave margin

# Colors (RGBA)
COLOR_NORMAL = (244, 166, 140, 180)   # --color-wedge with alpha
COLOR_URGENT = (232, 120, 90, 180)    # --color-wedge-urgent with alpha


def draw_wedge(draw: ImageDraw.ImageDraw, minutes: int, color: tuple):
    """Draw a pie wedge from 12 o'clock, clockwise, for `minutes` (1-60)."""
    if minutes >= 60:
        # Full circle
        draw.ellipse(
            [CENTER - RADIUS, CENTER - RADIUS, CENTER + RADIUS, CENTER + RADIUS],
            fill=color
        )
        return

    # PIL pieslice uses angles where 0=3 o'clock, going clockwise
    # 12 o'clock = -90 degrees in PIL coords
    start_angle = -90
    end_angle = -90 + minutes * 6
    draw.pieslice(
        [CENTER - RADIUS, CENTER - RADIUS, CENTER + RADIUS, CENTER + RADIUS],
        start=start_angle,
        end=end_angle,
        fill=color
    )


def add_crayon_texture(img: Image.Image, color: tuple, minutes: int) -> Image.Image:
    """Add crayon-like texture: random speckles and slight edge roughness."""
    pixels = img.load()
    w, h = img.size
    rng = random.Random(42 + minutes)  # deterministic per frame

    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            if a > 0:
                # Random brightness variation (crayon grain)
                noise = rng.randint(-15, 15)
                nr = max(0, min(255, r + noise))
                ng = max(0, min(255, g + noise))
                nb = max(0, min(255, b + noise))
                # Random alpha variation (crayon coverage)
                na = max(0, min(255, a + rng.randint(-30, 10)))
                pixels[x, y] = (nr, ng, nb, na)

    # Slight blur for soft crayon edges
    return img.filter(ImageFilter.GaussianBlur(radius=0.8))


def add_stroke_lines(draw: ImageDraw.ImageDraw, minutes: int, color: tuple):
    """Add visible crayon stroke lines radiating from center."""
    rng = random.Random(100 + minutes)
    # Draw thin radial strokes within the wedge area
    start_deg = -90
    end_deg = -90 + minutes * 6

    for _ in range(minutes * 3):  # more strokes for bigger wedges
        angle_deg = rng.uniform(start_deg + 2, end_deg - 2)
        angle_rad = math.radians(angle_deg)
        r1 = rng.uniform(10, RADIUS * 0.3)
        r2 = rng.uniform(RADIUS * 0.5, RADIUS - 5)
        x1 = CENTER + r1 * math.cos(angle_rad)
        y1 = CENTER + r1 * math.sin(angle_rad)
        x2 = CENTER + r2 * math.cos(angle_rad)
        y2 = CENTER + r2 * math.sin(angle_rad)
        stroke_color = (color[0], color[1], color[2], rng.randint(30, 80))
        draw.line([(x1, y1), (x2, y2)], fill=stroke_color, width=1)


def generate_frame(minutes: int, color: tuple, prefix: str):
    """Generate a single wedge frame."""
    img = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    draw_wedge(draw, minutes, color)
    add_stroke_lines(draw, minutes, color)
    img = add_crayon_texture(img, color, minutes)

    fname = f'{prefix}_{minutes:02d}.png'
    path = os.path.join(OUTDIR, fname)
    img.save(path, 'PNG', optimize=True)
    return path


def main():
    os.makedirs(OUTDIR, exist_ok=True)
    total = 0
    for m in range(1, 61):
        generate_frame(m, COLOR_NORMAL, 'wedge_normal')
        generate_frame(m, COLOR_URGENT, 'wedge_urgent')
        total += 2
        if m % 10 == 0:
            print(f'  Generated {m}/60...')

    print(f'Done! Generated {total} wedge PNGs in {OUTDIR}')


if __name__ == '__main__':
    main()
