# assets-src/*.png -> public/assets/*.webp ; characters get white background removed + trimmed.
import sys, os, glob
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
ROOT = os.path.join(os.path.dirname(__file__), '..')
SRC, OUT = os.path.join(ROOT, 'assets-src'), os.path.join(ROOT, 'public', 'assets')
force = '--force' in sys.argv
for src in glob.glob(os.path.join(SRC, '**', '*.png'), recursive=True):
    rel = os.path.relpath(src, SRC)[:-4]
    out = os.path.join(OUT, rel + '.webp')
    if not force and os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(src): continue
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im = Image.open(src).convert('RGB')
    if rel.startswith('backgrounds/'):
        im.thumbnail((1600, 1600), Image.LANCZOS); im.save(out, 'WEBP', quality=80); print('bg', rel); continue
    a = np.asarray(im).astype(int)
    white = (a.min(axis=2) > 232) & ((a.max(axis=2) - a.min(axis=2)) < 22)
    # background = white pixels connected to the image border (iterative masked dilation)
    bgm = np.zeros_like(white)
    bgm[0, :] = white[0, :]; bgm[-1, :] = white[-1, :]; bgm[:, 0] = white[:, 0]; bgm[:, -1] = white[:, -1]
    for _ in range(4000):
        g = bgm.copy()
        g[1:, :] |= bgm[:-1, :]; g[:-1, :] |= bgm[1:, :]; g[:, 1:] |= bgm[:, :-1]; g[:, :-1] |= bgm[:, 1:]
        g &= white
        if (g == bgm).all(): break
        bgm = g
    alpha = Image.fromarray(np.where(bgm, 0, 255).astype('uint8'), 'L').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    rgba = im.convert('RGBA'); rgba.putalpha(alpha)
    bbox = alpha.point(lambda v: 255 if v > 20 else 0).getbbox()
    if bbox: rgba = rgba.crop(bbox)
    rgba.thumbnail((560, 560), Image.LANCZOS)
    s = max(rgba.size); pad = int(s * 0.04)
    canvas = Image.new('RGBA', (s + 2 * pad, s + 2 * pad), (0, 0, 0, 0))
    canvas.paste(rgba, ((canvas.width - rgba.width) // 2, (canvas.height - rgba.height) // 2), rgba)
    canvas.save(out, 'WEBP', quality=86); print('char', rel)
