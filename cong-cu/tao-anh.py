"""Tạo ảnh mẫu (WebP nền trong suốt, cắt sát mép) vào nguon/anh/. Chỉ cần chạy lại khi sửa ve-thu-bong.js.
Dùng: python3 cong-cu/tao-anh.py [ten-hinh ...]   (cần: pip install playwright pillow)"""
import base64, io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright
goc = pathlib.Path(__file__).resolve().parent
ra = goc.parent / "nguon" / "anh"; ra.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); t = b.new_page(); t.set_content("<canvas id=c></canvas>")
    t.add_script_tag(path=str(goc / "ve-thu-bong.js"))
    for ten in sys.argv[1:] or t.evaluate("Object.keys(HINH)"):
        d = t.evaluate("n=>{const c=document.getElementById('c');veHinh(n,c);return c.toDataURL('image/png')}", ten)
        im = Image.open(io.BytesIO(base64.b64decode(d.split(",")[1]))).convert("RGBA")
        im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
        im.thumbnail((720, 800)); im.save(ra / f"{ten}.webp", quality=84, method=6); print(ten, im.size)
    b.close()

# Ảnh xem trước khi chia sẻ link lên Facebook/Zalo (1200x630), làm cho MỌI ảnh kể cả ảnh thật
import json
MAU = {"bo": "#ffe38a", "bacha": "#cdefe0", "hong": "#ffdbe2", "troi": "#cfe8fa", "tim": "#e6dcf8"}
og = goc.parent / "nguon" / "og"; og.mkdir(exist_ok=True)
for sp in json.loads((goc.parent / "du-lieu" / "san-pham.json").read_text(encoding="utf-8")):
    im = Image.open(ra / sp["anh"]).convert("RGBA"); im.thumbnail((1000, 560))
    nen = Image.new("RGB", (1200, 630), MAU[sp["nen"]]); nen.paste(im, ((1200 - im.width) // 2, (630 - im.height) // 2), im)
    nen.save(og / f"{sp['slug']}.jpg", quality=82)
