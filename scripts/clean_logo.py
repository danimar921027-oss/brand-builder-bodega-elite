"""Tapa la marca de agua de Gemini (esquina inferior derecha) y guarda como public/logo.png."""
from PIL import Image, ImageDraw
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "Gemini_Generated_Image_wprnvawprnvawprn.png"
OUT = ROOT / "public" / "logo.png"

img = Image.open(SRC).convert("RGBA")
W, H = img.size
print(f"size: {W}x{H}")

# Muestreo del fondo en la esquina superior izquierda (sabemos que es negro)
bg = img.getpixel((2, 2))
print(f"bg sample: {bg}")

# Rectángulo que cubre la marca de agua — esquina inferior derecha
# El badge dorado no llega a esa zona, así que es seguro
pad_x = int(W * 0.14)
pad_y = int(H * 0.12)
x0, y0 = W - pad_x, H - pad_y
x1, y1 = W, H

draw = ImageDraw.Draw(img)
draw.rectangle([x0, y0, x1, y1], fill=bg)

OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT, "PNG", optimize=True)
print(f"saved: {OUT}")
print(f"cleaned area: ({x0},{y0}) -> ({x1},{y1})")
