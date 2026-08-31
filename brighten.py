import os
import glob
from PIL import Image, ImageEnhance

FOLDERS = ["I", "II", "III", "IV", "V", "VI"]
BASE = os.path.dirname(os.path.abspath(__file__))


def process(image_path, save_path):
    # 打开图片
    img = Image.open(image_path)

    # 创建亮度增强器
    enhancer = ImageEnhance.Brightness(img)

    # 调整曝光度（1.0 为原始，>1.0 变亮，<1.0 变暗）
    brightness_factor = 100
    img_enhanced = enhancer.enhance(brightness_factor)

    # 保存
    img_enhanced.save(save_path)


def main():
    for folder in FOLDERS:
        folder_path = os.path.join(BASE, folder)
        for src in glob.glob(os.path.join(folder_path, "*.png")):
            name, _ = os.path.splitext(os.path.basename(src))
            dst = os.path.join(folder_path, f"{name}_bright.png")
            process(src, dst)


if __name__ == "__main__":
    main()