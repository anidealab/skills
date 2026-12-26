# lay out step.cjs frames: python3 sheet.py <dir> <out.jpg> [width per frame, 180] [columns, 14]
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 180
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 14
fs = sorted(glob.glob(d + '/*.png'))
ims = [Image.open(f).convert('RGB') for f in fs]
h = max(round(im.size[1] * w / im.size[0]) for im in ims)
rows = (len(ims) + cols - 1) // cols
s = Image.new('RGB', (cols * w, rows * (h + 16)), (255, 255, 255)); dr = ImageDraw.Draw(s)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = (i % cols) * w, (i // cols) * (h + 16)
    im = im.resize((w, round(im.size[1] * w / im.size[0])))
    s.paste(im, (x, y + 16)); dr.text((x + 2, y + 2), os.path.basename(f)[:-4], fill='black')
s.save(out, quality=88); print(s.size)
