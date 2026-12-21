from pathlib import Path

from PIL import Image


root = Path(__file__).resolve().parents[1]
portrait = Image.open(root / "public/images/siddiq-cutout.png").convert("RGBA")
for name, color in (("dark", (10, 13, 18, 255)), ("light", (246, 248, 251, 255))):
    background = Image.new("RGBA", portrait.size, color)
    background.alpha_composite(portrait)
    background.convert("RGB").save(root / f"tmp/cutout-{name}.png")
