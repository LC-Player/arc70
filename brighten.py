"""Exposure booster: lift exposure by 20+ stops (linear gain 2^20) for I~VI folders."""
import os
import glob
from PIL import Image

FOLDERS = ["I", "II", "III", "IV", "V", "VI"]
BASE = os.path.dirname(os.path.abspath(__file__))

# Photoshop Exposure +20 stops == linear light * 2^20, values clipped at white.
STOPS = 20.0
GAIN = 2.0 ** STOPS

# sRGB <-> linear LUTs for physically-correct exposure (same as PS).
def build_luts():
    to_linear = [round(((v / 255.0) ** 2.2) * 65535) for v in range(256)]
    from_linear = [0] * 65536
    for v in range(65536):
        s = (v / 65535.0) ** (1.0 / 2.2)
        from_linear[v] = min(255, round(s * 255))
    return to_linear, from_linear


TO_LINEAR, FROM_LINEAR = build_luts()


def boost(img: Image.Image) -> Image.Image:
    img = img.convert("RGB")
    # Split channels, apply gain per channel in linear space.
    chans = img.split()
    out = []
    for ch in chans:
        lut = [FROM_LINEAR[min(65535, TO_LINEAR[v] * GAIN if TO_LINEAR[v] else 0)] for v in range(256)]
        out.append(ch.point(lut))
    return Image.merge("RGB", out)


def main():
    for folder in FOLDERS:
        folder_path = os.path.join(BASE, folder)
        for src in glob.glob(os.path.join(folder_path, "*.png")):
            name, _ = os.path.splitext(os.path.basename(src))
            dst = os.path.join(folder_path, f"{name}_bright.png")
            boost(Image.open(src)).save(dst)
            print(f"OK  {src} -> {dst}")


if __name__ == "__main__":
    main()
