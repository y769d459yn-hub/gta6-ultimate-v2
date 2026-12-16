"""Contrôle du paquet Android destiné à Google Play (sans signature) :
taille du .aab et de l'APK, et compatibilité avec les pages mémoire de 16 Ko
(obligatoire pour les mises à jour sur Google Play à partir du 01/02/2027) :
chaque bibliothèque native (.so) doit avoir des segments LOAD alignés sur 16 Ko (p_align >= 16384)."""
import struct, sys, zipfile

def aligne_16k(data):
    if data[:4] != b'\x7fELF': return None
    cls = data[4]; e = '<' if data[5] == 1 else '>'
    if cls == 2:
        phoff, = struct.unpack_from(e + 'Q', data, 0x20); phentsize, phnum = struct.unpack_from(e + 'HH', data, 0x36)
    else:
        phoff, = struct.unpack_from(e + 'I', data, 0x1C); phentsize, phnum = struct.unpack_from(e + 'HH', data, 0x2A)
    al = []
    for i in range(phnum):
        o = phoff + i * phentsize
        typ, = struct.unpack_from(e + 'I', data, o)
        if typ != 1: continue
        al.append(struct.unpack_from(e + 'Q', data, o + 0x30)[0] if cls == 2 else struct.unpack_from(e + 'I', data, o + 0x1C)[0])
    return min(al) if al else None

ko = 0
for chemin in sys.argv[1:]:
    import os
    print(f'{chemin} : {os.path.getsize(chemin) / 1e6:.1f} Mo')
    with zipfile.ZipFile(chemin) as z:
        libs = [n for n in z.namelist() if n.endswith('.so')]
        print(f'  bibliothèques natives : {len(libs)}')
        for n in libs:
            a = aligne_16k(z.read(n))
            ok = a is not None and a >= 16384
            if not ok and ('arm64' in n or 'x86_64' in n): ko += 1
            print(f"  {'✓' if ok else '✗'} {n} (alignement {a})")
print('16 Ko : ' + ('conforme' if ko == 0 else f'{ko} bibliothèque(s) 64 bits non conforme(s)'))
sys.exit(1 if ko else 0)
