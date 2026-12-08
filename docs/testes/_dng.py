"""DNG de teste (Bayer RGGB 16 bits sem compressão): metade esquerda vermelha, direita azul-esverdeada; W×H."""
import struct, sys
def dng(path, W=640, H=480, embed=None):
    px = bytearray(W * H * 2)
    for y in range(H):
        for x in range(W):
            r, g, b = (52000, 9000, 6000) if x < W // 2 else (6000, 30000, 48000)
            v = r if (y % 2 == 0 and x % 2 == 0) else b if (y % 2 == 1 and x % 2 == 1) else g
            struct.pack_into("<H", px, (y * W + x) * 2, v)
    tags = []
    def t(tag, typ, cnt, val): tags.append((tag, typ, cnt, val))
    t(254, 4, 1, 0); t(256, 4, 1, W); t(257, 4, 1, H); t(258, 3, 1, 16); t(259, 3, 1, 1); t(262, 3, 1, 32803)
    t(271, 2, 0, b"BW Teste\0"); t(272, 2, 0, b"BW Cam\0"); t(273, 4, 1, None); t(274, 3, 1, 1); t(277, 3, 1, 1); t(278, 4, 1, H); t(279, 4, 1, len(px)); t(284, 3, 1, 1)
    t(33421, 3, 2, struct.pack("<HH", 2, 2)); t(33422, 1, 4, bytes([0, 1, 1, 2]))
    t(50706, 1, 4, bytes([1, 4, 0, 0])); t(50708, 2, 0, b"BW Cam\0"); t(50714, 3, 1, 0); t(50717, 4, 1, 65535)
    cm = [1, 0, 0, 0, 1, 0, 0, 0, 1]; t(50721, 10, 9, b"".join(struct.pack("<ii", int(v * 10000), 10000) for v in cm))
    t(50728, 5, 3, b"".join(struct.pack("<II", 1, 1) for _ in range(3))); t(50778, 3, 1, 21)
    tags.sort(key=lambda q: q[0]); n = len(tags); ifd_off = 8; data_off = ifd_off + 2 + n * 12 + 4; extra = bytearray(); ent = bytearray()
    sizes = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 10: 8}
    pend = []
    for tag, typ, cnt, val in tags:
        if isinstance(val, (bytes, bytearray)):
            if typ == 2: cnt = len(val)
            if len(val) <= 4: ent += struct.pack("<HHI", tag, typ, cnt) + bytes(val).ljust(4, b"\0")
            else:
                off = data_off + len(extra); extra += val
                if len(extra) % 2: extra += b"\0"
                ent += struct.pack("<HHI", tag, typ, cnt) + struct.pack("<I", off)
        elif val is None: pend.append(len(ent)); ent += struct.pack("<HHI", tag, typ, cnt) + b"\0\0\0\0"
        else: ent += struct.pack("<HHI", tag, typ, cnt) + (struct.pack("<H", val) + b"\0\0" if typ == 3 else struct.pack("<I", val))
    img_off = data_off + len(extra)
    for p in pend: struct.pack_into("<I", ent, p + 8, img_off)
    open(path, "wb").write(b"II*\0" + struct.pack("<I", ifd_off) + struct.pack("<H", n) + bytes(ent) + b"\0\0\0\0" + bytes(extra) + bytes(px))
if __name__ == "__main__": dng(sys.argv[1])
