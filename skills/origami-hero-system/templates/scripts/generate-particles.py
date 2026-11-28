"""Generate the particle cloud, silhouette mask and occluder for the hero.

This is the asset generator behind `templates/app/components/origami-hero.tsx`.
It turns one supplied piece of artwork into three aligned files:

  1. <name>-particles.bin  - 8 bytes/particle: uint16 x, uint16 y, uint8 r,g,b, uint8 spare
     Coordinates are normalised to the square WebGL stage (NDC -1..1).
  2. <name>-mask.bin       - 512x512 R8 silhouette, uploaded as a WebGL texture.
     The vertex shader uses it to protect the figure during cursor interaction.
  3. <name>-occluder.png   - white, alpha-masked silhouette placed between the
     vector mandala and the particle canvas so mandala lines never show through
     the gaps between dots.

Pipeline
--------
1. Isolate the subject's colour and remove pale background line work by density.
2. Small morphological close, then keep the largest connected component.
3. Extend a coherent, grounded base with a distance-based probability so no
   detached cluster or rectangular boundary appears.
4. Weight thin anatomical regions so they read as part of the same object.
5. Remap shading into one controlled palette using smoothed luminance.
6. Stratified-sample the silhouette (2 guaranteed particles per pixel + extras),
   jitter inside each pixel cell, and emit the binary above.
7. Emit mask + occluder from the same NDC mapping so everything stays aligned.

Requires: numpy, Pillow, scipy.  Run from the project root: `python scripts/generate-particles.py`
"""

from __future__ import annotations

import struct
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import (
    binary_closing,
    binary_dilation,
    distance_transform_edt,
    gaussian_filter,
    label,
    map_coordinates,
    uniform_filter,
)

ROOT = Path(__file__).resolve().parents[1]

# ---------------------------------------------------------------------------
# EDIT THIS BLOCK for each new visual. Everything below is generic.
# ---------------------------------------------------------------------------
SOURCE = ROOT / "image.png"                 # supplied artwork
NAME = "origami-buddha"                      # output prefix; matches the template fetch URLs
OUTPUT = ROOT / "public" / f"{NAME}-particles.bin"
MASK_BIN = ROOT / "public" / f"{NAME}-mask.bin"
OCCLUDER = ROOT / "public" / f"{NAME}-occluder.png"
PREVIEW = ROOT / "scripts" / f"{NAME}-particles-preview.png"

# Crop around the subject (left, top, right, bottom). Use (0, 0, w, h) for all.
REGION = (590, 235, 1065, 645)
# The point in the SOURCE image that aligns with the centre of the stage.
CHAKRA_CX = 826.0
CHAKRA_CY = 360.0
# Source pixels -> NDC. Larger = subject appears smaller on the stage.
PX_TO_NDC = 0.00382

TARGET_PARTICLES = 105_000
SEED = 0x4E495256  # any stable seed; deterministic output
MASK_SIZE = 512

# Subject isolate. Defaults match a crimson figure on pale line work.
# (r > R_MIN) & (g < G_MAX) & (b < B_MAX) & ((r - max(g,b)) > DOMINANCE)
R_MIN, G_MAX, B_MAX, DOMINANCE = 108, 118, 118, 52

# One material. Middle stops carry most of the range so the primary dominates.
# Stops are (0..1 luminance, (r,g,b)).
PALETTE = (
    (0.00, (134, 23, 28)),
    (0.18, (184, 32, 37)),
    (0.80, (198, 43, 48)),
    (1.00, (217, 74, 77)),
)

# Pose-specific density boosts (crop-local pixel coords). Remove or replace for
# a different subject: each entry is (cx, cy, spread_x, spread_y, strength).
ANATOMY_BLOBS = (
    (118, 250, 62, 78, 0.95),   # palm
    (205, 302, 92, 46, 0.75),   # forearm
)

# Grounding band: crop-local y range where the base is extended downward.
GROUND_TOP, GROUND_BOTTOM, GROUND_RADIUS = 336, 390, 9
GROUND_DENSITY = 0.99
# ---------------------------------------------------------------------------


def _disk(radius: int) -> np.ndarray:
    yy, xx = np.mgrid[-radius:radius + 1, -radius:radius + 1]
    return (xx * xx + yy * yy) <= radius * radius


def build_field(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Return (sampling weights, spatially coherent shading, silhouette)."""
    r, g, b = (rgb[:, :, i].astype(np.int16) for i in range(3))
    subject = (
        (r > R_MIN) & (g < G_MAX) & (b < B_MAX) &
        ((r - np.maximum(g, b)) > DOMINANCE)
    )

    density = uniform_filter(subject.astype(np.float32), size=5)
    clean = subject & (density >= 0.14)

    # A *small* close reconnects pixels split by anti-aliasing without welding
    # fine slits shut. The largest component is the whole continuous subject.
    body = binary_closing(clean, structure=_disk(1))
    regions, _ = label(body)
    sizes = np.bincount(regions.ravel())
    sizes[0] = 0
    main = regions == np.argmax(sizes)

    height, width = subject.shape
    yy, xx = np.indices(subject.shape)

    # Coherent base: every grounded dot sits within GROUND_RADIUS of the
    # silhouette and the probability fades to zero before any edge appears.
    dist = distance_transform_edt(~main)
    ground_band = (
        (dist <= GROUND_RADIUS) &
        (yy >= GROUND_TOP) & (yy <= GROUND_BOTTOM)
    )
    near = np.clip((GROUND_RADIUS - dist) / GROUND_RADIUS, 0, 1) ** 0.8
    descend = np.clip((yy - GROUND_TOP) / 10, 0, 1)
    ground_p = GROUND_DENSITY * near * descend
    ground = ground_band & (
        np.random.default_rng(SEED).random(subject.shape) < ground_p
    )

    silhouette = main | ground

    # Thin regions need more dots than the broad body to read as one object.
    weight = np.where(silhouette, 1.0, 0.0)
    for cx, cy, sx, sy, strength in ANATOMY_BLOBS:
        weight += np.where(
            silhouette,
            strength * np.exp(-(((xx - cx) / sx) ** 2 + ((yy - cy) / sy) ** 2)),
            0.0,
        )
    weight[ground] *= 1.3

    # Spatially coherent shading: smooth luminance over the silhouette.
    lum = (0.299 * r + 0.587 * g + 0.114 * b).astype(np.float32)
    cover = gaussian_filter(silhouette.astype(np.float32), sigma=2.2)
    smooth = gaussian_filter(lum * silhouette, sigma=3.2) / np.maximum(cover, 1e-5)
    return weight, smooth, silhouette


def palette_lookup(t: np.ndarray) -> np.ndarray:
    stops = np.array([s for s, _ in PALETTE], dtype=np.float32)
    colours = np.array([c for _, c in PALETTE], dtype=np.float32)
    return np.stack([np.interp(t, stops, colours[:, i]) for i in range(3)], axis=-1)


def map_to_mask(
    field: np.ndarray, x0: int, y0: int, crop_h: int, crop_w: int,
) -> np.ndarray:
    """Resample a crop-resolution silhouette onto the 512x512 stage grid.

    Row 0 of the result is the top of the stage, matching the WebGL texture
    upload (UNPACK_FLIP_Y_WEBGL = true) used by the shader.
    """
    axis = (np.arange(MASK_SIZE) + 0.5) / MASK_SIZE
    u, v = np.meshgrid(axis, axis)
    nx = u * 2 - 1
    ny = 1 - v * 2
    jx = nx / PX_TO_NDC + CHAKRA_CX - x0
    jy = (CHAKRA_CY - y0) - ny / PX_TO_NDC
    sample = map_coordinates(
        field.astype(np.float32), [jy, jx], order=1, mode="constant", cval=0.0,
    )
    sample = gaussian_filter(sample, sigma=1.1)
    return np.clip(sample / max(sample.max(), 1e-5), 0, 1)


def main() -> None:
    image = Image.open(SOURCE).convert("RGB")
    x0, y0, x1, y1 = REGION
    crop = np.asarray(image.crop((x0, y0, x1, y1)))
    crop_h, crop_w = crop.shape[:2]

    weight, smooth, silhouette = build_field(crop)
    coords = np.argwhere(silhouette)
    print(f"subject candidates: {len(coords)}")

    rng = np.random.default_rng(SEED ^ 0x5EED)

    # Stratified sampling: every silhouette pixel gets a guaranteed pair of
    # particles, plus extras where the weight map calls for more. This avoids
    # both clusters and gaps while keeping the field evenly dense.
    sv = weight[silhouette]
    extra_float = np.maximum(sv - 1.0, 0.0) * 2.0
    extra = np.floor(extra_float).astype(np.int32)
    extra += (rng.random(len(coords)) < (extra_float - extra)).astype(np.int32)
    repeats = 2 + extra
    all_coords = np.repeat(coords, repeats, axis=0)

    if len(all_coords) >= TARGET_PARTICLES:
        chosen = rng.choice(len(all_coords), size=TARGET_PARTICLES, replace=False)
        sampled = all_coords[chosen]
    else:
        pad = rng.choice(len(all_coords), size=TARGET_PARTICLES - len(all_coords))
        sampled = np.concatenate([all_coords, all_coords[pad]])
    rng.shuffle(sampled)

    ly, lx = sampled[:, 0], sampled[:, 1]
    # Nearly half-pixel jitter spreads each pair across its own cell so the
    # result reads as fine dots instead of a regular grid.
    jx = lx + rng.uniform(-0.48, 0.48, TARGET_PARTICLES)
    jy = ly + rng.uniform(-0.48, 0.48, TARGET_PARTICLES)

    nx = (x0 + jx - CHAKRA_CX) * PX_TO_NDC
    ny = (CHAKRA_CY - y0 - jy) * PX_TO_NDC

    samples = smooth[ly, lx]
    lo, hi = np.percentile(samples, [6, 94])
    t = np.clip((samples - lo) / max(hi - lo, 1e-5), 0, 1)
    t = np.clip(t * 0.9 + 0.05, 0, 1)  # reserve extremes for shade/highlight
    colour = palette_lookup(t)
    colour *= (0.99 + rng.uniform(0, 0.02, (TARGET_PARTICLES, 1)))
    colour = np.clip(colour, 0, 255)

    ux = np.clip(np.rint((nx + 1.0) * 32767.5), 0, 65535).astype(np.uint16)
    uy = np.clip(np.rint((1.0 - ny) * 32767.5), 0, 65535).astype(np.uint16)
    packed = bytearray()
    for i in range(TARGET_PARTICLES):
        packed.extend(struct.pack(
            "<HHBBBB", int(ux[i]), int(uy[i]),
            int(colour[i, 0]), int(colour[i, 1]), int(colour[i, 2]),
            int(rng.integers(0, 256)),
        ))
    OUTPUT.write_bytes(packed)
    print(f"wrote {OUTPUT.name}: {len(packed)} bytes, {TARGET_PARTICLES} particles")

    # Aligned mask for the shader and the vector-art occluder.
    dense = binary_dilation(silhouette, structure=_disk(2))
    mask = map_to_mask(dense, x0, y0, crop_h, crop_w)
    MASK_BIN.write_bytes((np.rint(mask * 255).astype(np.uint8)).tobytes())
    alpha = np.rint(mask * 255).astype(np.uint8)
    occluder = np.zeros((MASK_SIZE, MASK_SIZE, 4), dtype=np.uint8)
    occluder[:, :, :3] = 255
    occluder[:, :, 3] = alpha
    Image.fromarray(occluder).save(OCCLUDER)
    print(f"wrote {MASK_BIN.name} and {OCCLUDER.name}")

    # Visual check: plot the generated NDC positions on white.
    size = 700
    canvas = np.full((size, size, 3), 255, dtype=np.uint8)
    px = np.clip(((nx + 1) * 0.5 * size).astype(int), 0, size - 1)
    py = np.clip(((1 - ny) * 0.5 * size).astype(int), 0, size - 1)
    canvas[py, px] = colour.astype(np.uint8)
    Image.fromarray(canvas).save(PREVIEW)
    print(f"wrote {PREVIEW.name}")


if __name__ == "__main__":
    main()
