from pathlib import Path

from PIL import Image


root = Path(__file__).resolve().parents[1]
source = Image.open(root / "public/images/siddiq-cutout.png").convert("RGBA")
alpha = source.getchannel("A")
bbox = alpha.point(lambda value: 255 if value > 8 else 0).getbbox()
left, top, right, bottom = bbox
subject_width = right - left
side_margin = round(subject_width * 0.04)
top_margin = round((bottom - top) * 0.06)
crop = source.crop((max(0, left - side_margin), max(0, top - top_margin), min(source.width, right + side_margin), source.height))
crop.save(root / "public/images/siddiq-hero.png", optimize=True)
crop.save(root / "public/images/siddiq-hero.webp", "WEBP", lossless=True, method=6)
print({"source_size": source.size, "alpha_bbox": bbox, "crop_size": crop.size, "side_margin": side_margin, "top_margin": top_margin})
