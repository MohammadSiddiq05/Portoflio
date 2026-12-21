from pathlib import Path

import cv2
import numpy as np
from PIL import Image


root = Path(__file__).resolve().parents[1]
source = root / "public" / "images" / "siddiq-original.png"
output = root / "public" / "images" / "siddiq-cutout.png"
webp = root / "public" / "images" / "siddiq-cutout.webp"

image = cv2.imread(str(source), cv2.IMREAD_COLOR)
height, width = image.shape[:2]
mask = np.zeros((height, width), np.uint8)
background = np.zeros((1, 65), np.float64)
foreground = np.zeros((1, 65), np.float64)

# Leave a narrow margin around the centered subject so GrabCut can learn the
# flat grey background from all four edges without touching the person.
rectangle = (max(8, int(width * 0.18)), 8, int(width * 0.64), height - 8)
cv2.grabCut(image, mask, rectangle, background, foreground, 8, cv2.GC_INIT_WITH_RECT)
alpha = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

# Keep only the largest connected foreground region and soften a one-pixel edge
# to avoid a harsh matte while preserving the original subject appearance.
components, labels, stats, _ = cv2.connectedComponentsWithStats(alpha, 8)
if components > 1:
    largest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    alpha = np.where(labels == largest, 255, 0).astype(np.uint8)
alpha = cv2.medianBlur(alpha, 3)
alpha = cv2.GaussianBlur(alpha, (3, 3), 0)

rgba = cv2.cvtColor(image, cv2.COLOR_BGR2RGBA)
rgba[:, :, 3] = alpha
Image.fromarray(rgba).save(output, optimize=True)
Image.fromarray(rgba).save(webp, "WEBP", lossless=True, method=6)
print(f"wrote {output} and {webp}; alpha range={int(alpha.min())}-{int(alpha.max())}")
