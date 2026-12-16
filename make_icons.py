"""生成 PWA 图标（纯标准库，无需安装依赖）。
运行：python scripts/make_icons.py
"""

import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICON_DIR = os.path.join(ROOT, "icons")

# 柔和护眼的青绿色渐变
C_TOP = (126, 181, 171)
C_BOTTOM = (78, 136, 128)
C_SHADOW = (58, 106, 100)
C_WHITE = (250, 253, 251)
C_DOT = (240, 169, 124)

GLYPH = [
    "1111110",
    "1000001",
    "1000001",
    "1000001",
    "1000001",
    "1000001",
    "1111110",
]


def lerp(a, b, t):
    return int(round(a + (b - a) * t))


def background(x, y, size):
    t = (x + y) / (2 * (size - 1))
    return tuple(lerp(C_TOP[i], C_BOTTOM[i], t) for i in range(3))


def in_glyph(x, y, size, offset_x=0, offset_y=0):
    block = max(3, int(round(size * 0.072)))
    gx = (size - 7 * block) // 2 + offset_x
    gy = (size - 7 * block) // 2 + offset_y
    col = (x - gx) // block
    row = (y - gy) // block
    if 0 <= row < 7 and 0 <= col < 7 and gx <= x < gx + 7 * block and gy <= y < gy + 7 * block:
        return GLYPH[row][col] == "1"
    return False


def in_dot(x, y, size, offset_x=0, offset_y=0):
    cx = int(size * 0.79) + offset_x
    cy = int(size * 0.21) + offset_y
    r = max(4, int(size * 0.045))
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def pixel(x, y, size):
    r, g, b = background(x, y, size)
    off = max(1, int(size * 0.012))
    if in_glyph(x, y, size, off, off) or in_dot(x, y, size, off, off):
        return C_SHADOW + (255,)
    if in_glyph(x, y, size):
        return C_WHITE + (255,)
    if in_dot(x, y, size):
        return C_DOT + (255,)
    return (r, g, b, 255)


def png_chunk(tag, data):
    return (
        struct.pack(">I", len(data))
        + tag
        + data
        + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    )


def write_png(path, size):
    raw = bytearray()
    for y in range(size):
        raw.append(0)  # filter: none
        for x in range(size):
            raw.extend(pixel(x, y, size))
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    data = (
        b"\x89PNG\r\n\x1a\n"
        + png_chunk(b"IHDR", ihdr)
        + png_chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + png_chunk(b"IEND", b"")
    )
    with open(path, "wb") as f:
        f.write(data)
    print("wrote", path, size)


if __name__ == "__main__":
    os.makedirs(ICON_DIR, exist_ok=True)
    for s in (192, 512):
        write_png(os.path.join(ICON_DIR, f"icon-{s}.png"), s)
    write_png(os.path.join(ICON_DIR, "apple-touch-icon.png"), 180)
