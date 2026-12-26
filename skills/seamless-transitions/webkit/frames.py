# Contact sheet of video frames, numbered, to read a move frame by frame.
# usage: ffmpeg -i rec.webm -vf "fps=25,scale=156:-1" f/%03d.png, then python3 frames.py f <first> <last> out.png [columns, 15]
import sys, glob
from PIL import Image, ImageDraw
d, a, z, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
cols = int(sys.argv[5]) if len(sys.argv) > 5 else 15
fs = sorted(glob.glob(d + '/*.png'))[a - 1:z]
w, h = Image.open(fs[0]).size
rows = (len(fs) + cols - 1) // cols
s = Image.new('RGB', (cols * w, rows * (h + 14)), 'white'); dr = ImageDraw.Draw(s)
for i, f in enumerate(fs):
    x, y = (i % cols) * w, (i // cols) * (h + 14)
    s.paste(Image.open(f), (x, y + 14)); dr.text((x + 2, y), f.split('/')[-1][:3], fill='black')
s.save(out); print(s.size)
