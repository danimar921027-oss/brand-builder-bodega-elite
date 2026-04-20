"""Genera favicon, apple-icon y OG image desde public/logo.png."""
from PIL import Image
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOGO = ROOT / "public" / "logo.png"
APP = ROOT / "src" / "app"

src = Image.open(LOGO).convert("RGBA")

# 1) icon.png — 512x512 (Next.js lo optimiza a favicon)
icon = src.copy()
icon.thumbnail((512, 512), Image.LANCZOS)
canvas = Image.new("RGBA", (512, 512), (10, 11, 16, 255))
x = (512 - icon.width) // 2
y = (512 - icon.height) // 2
canvas.paste(icon, (x, y), icon)
canvas.save(APP / "icon.png", "PNG", optimize=True)
print("wrote icon.png (512x512)")

# 2) apple-icon.png — 180x180
apple = src.copy()
apple.thumbnail((180, 180), Image.LANCZOS)
canvas = Image.new("RGBA", (180, 180), (10, 11, 16, 255))
x = (180 - apple.width) // 2
y = (180 - apple.height) // 2
canvas.paste(apple, (x, y), apple)
canvas.save(APP / "apple-icon.png", "PNG", optimize=True)
print("wrote apple-icon.png (180x180)")

# 3) opengraph-image.png — 1200x630, logo centrado sobre fondo negro
og = Image.new("RGBA", (1200, 630), (10, 10, 10, 255))
og_logo = src.copy()
og_logo.thumbnail((500, 500), Image.LANCZOS)
x = (1200 - og_logo.width) // 2
y = (630 - og_logo.height) // 2
og.paste(og_logo, (x, y), og_logo)
og.save(APP / "opengraph-image.png", "PNG", optimize=True)
print("wrote opengraph-image.png (1200x630)")

# 4) twitter-image.png — alias del OG para Twitter
og.save(APP / "twitter-image.png", "PNG", optimize=True)
print("wrote twitter-image.png (1200x630)")
