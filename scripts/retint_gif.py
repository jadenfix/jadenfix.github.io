"""Move a terminal recording's background onto the site's night colour.

Rewrites only the GIF's colour tables, in place: every frame, delay and pixel
index is left exactly as recorded. Colours near the old background move with
it; text colours stay where they are.

usage: retint_gif.py FILE.gif [FILE.gif ...]
"""
import sys

OLD = (39, 40, 34)   # the recording's background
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


for path in sys.argv[1:]:
    b = bytearray(open(path, "rb").read())
    moved = 0
    for off, n in list(tables(b)):
        for k in range(n):
            c = tuple(b[off + 3 * k: off + 3 * k + 3])
            s = shift(c)
            if s != c:
                b[off + 3 * k: off + 3 * k + 3] = bytes(s)
                moved += 1
    open(path, "wb").write(b)
    print(path, "colour entries moved:", moved)
