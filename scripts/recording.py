"""Turn a terminal recording (GIF) into the animated WebP the site plays.

Every raster image on the site is WebP; this keeps the recordings in line. The
conversion is lossless: each frame's pixels and delay are exactly as recorded.

With --retint, the recording's background is first moved onto the site's night
colour by rewriting the GIF's colour tables only (colours near the old
background move with it; text colours stay where they are). Use it once, on a
fresh recording; the ones already in public/media have been through it.

usage: recording.py [--retint] IN.gif OUT.webp
"""
import io
import sys

from PIL import Image, ImageSequence

OLD = (39, 40, 34)   # a fresh recording's background
NEW = (10, 17, 36)   # 'midnight' void in src/palette.ts
REACH = 70.0         # how far from the background a colour still moves with it


def shift(c):
    d = sum((a - b) ** 2 for a, b in zip(c, OLD)) ** 0.5
    w = max(0.0, 1 - d / REACH)
    return tuple(max(0, min(255, round(a + w * (n - o)))) for a, o, n in zip(c, OLD, NEW))


def tables(b):
    """yield (offset, entries) for the global and every local colour table"""
    assert b[:6] in (b"GIF87a", b"GIF89a"), "not a GIF"
    flags = b[10]
    i = 13
    if flags & 0x80:
        n = 2 << (flags & 7)
        yield i, n
        i += 3 * n
    while i < len(b):
        kind = b[i]
        if kind == 0x3B:
            return
        if kind == 0x21:  # extension: label, then sub-blocks
            i += 2
        elif kind == 0x2C:  # image: descriptor, optional local table, LZW code size, sub-blocks
            f = b[i + 9]
            i += 10
            if f & 0x80:
                n = 2 << (f & 7)
                yield i, n
                i += 3 * n
            i += 1
        else:
            raise ValueError(f"unexpected block {kind:#x} at {i}")
        while b[i]:
            i += b[i] + 1
        i += 1


def retint(b):
    for off, n in list(tables(b)):
        for k in range(n):
            c = tuple(b[off + 3 * k: off + 3 * k + 3])
            b[off + 3 * k: off + 3 * k + 3] = bytes(shift(c))


args = [a for a in sys.argv[1:] if a != "--retint"]
src, out = args
data = bytearray(open(src, "rb").read())
if "--retint" in sys.argv:
    retint(data)
frames, delays = [], []
for f in ImageSequence.Iterator(Image.open(io.BytesIO(data))):
    frames.append(f.convert("RGB"))
    delays.append(f.info.get("duration", 100))
frames[0].save(out, "WEBP", save_all=True, append_images=frames[1:], duration=delays, loop=0, lossless=True, quality=100, method=6, minimize_size=True)
print(out, len(frames), "frames", sum(delays), "ms", len(data), "->", len(open(out, "rb").read()), "bytes")
