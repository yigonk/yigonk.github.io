#!/usr/bin/env python3
"""
Local Instagram -> Portfolio Gallery Sync Tool

Usage:
  1) From an Instagram JSON Data Export folder (Settings -> Download your information -> JSON):
       npm run sync:gallery -- ~/Downloads/instagram-export-YYYY-MM-DD

  2) Or from any plain folder of images:
       npm run sync:gallery -- ~/Desktop/my-gallery-photos

What it does:
  - Imports photos & multi-photo carousels (skips video-only reels/mp4s)
  - Fixes Instagram's UTF-8/Latin-1 Mojibake text encoding on captions & locations
  - Keeps ONLY the first line of each caption
  - Extracts location metadata (from IG export metadata or a '📍 Location' line in caption)
    and preserves any manual location edits already in src/data/gallery.json
  - Resizes large images safely (falling back cleanly for iPhone HDR/P3 photos so they never turn black)
  - Strips camera/GPS EXIF metadata for privacy
  - Copies processed photos into public/gallery/ and writes src/data/gallery.json
"""

import glob
import hashlib
import json
import os
import re
import shutil
import struct
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PUBLIC_GALLERY = os.path.join(ROOT, "public", "gallery")
GALLERY_JSON = os.path.join(ROOT, "src", "data", "gallery.json")

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def fix_ig_mojibake(text: str) -> str:
    if not text:
        return ""
    try:
        return text.encode("latin1").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        return text


def parse_caption_and_pin(raw_caption: str):
    cleaned = fix_ig_mojibake(raw_caption or "").strip()
    if not cleaned:
        return "", ""

    lines = [ln.strip() for ln in cleaned.splitlines() if ln.strip()]
    pin_location = ""
    content_lines = []
    for ln in lines:
        if ln.startswith("📍"):
            pin_location = ln.lstrip("📍").strip()
        else:
            content_lines.append(ln)

    first_line = content_lines[0] if content_lines else ""
    first_line = re.sub(r"(?:\s+#[\w.]+)+\s*$", "", first_line).strip()
    return first_line, pin_location


def orientation_app1(orientation: int) -> bytes:
    tiff = (
        b"MM\x00\x2a"
        + struct.pack(">I", 8)
        + struct.pack(">H", 1)
        + struct.pack(">HHI", 0x0112, 3, 1)
        + struct.pack(">HH", orientation, 0)
        + struct.pack(">I", 0)
    )
    payload = b"Exif\x00\x00" + tiff
    return b"\xff\xe1" + struct.pack(">H", len(payload) + 2) + payload


def get_jpeg_orientation(path: str) -> int:
    out = subprocess.run(
        ["sips", "-g", "all", path], capture_output=True, text=True
    ).stdout
    mapping = {
        "upper-left": 1,
        "upper-right": 2,
        "lower-right": 3,
        "lower-left": 4,
        "left-upper": 5,
        "right-upper": 6,
        "right-lower": 7,
        "left-lower": 8,
    }
    for line in out.splitlines():
        if "orientation:" in line:
            val = line.split(":", 1)[1].strip()
            return mapping.get(val, 1)
    return 1


def strip_jpeg_exif(path: str, keep_orientation: int = 1):
    with open(path, "rb") as fp:
        data = fp.read()
    if not data.startswith(b"\xff\xd8"):
        return
    out = bytearray(b"\xff\xd8")
    i, n, inserted = 2, len(data), False
    while i < n:
        if data[i] != 0xFF:
            out.extend(data[i:])
            break
        while i < n and data[i] == 0xFF:
            i += 1
        if i >= n:
            break
        marker = data[i]
        i += 1
        if marker == 0xDA:
            out.extend(b"\xff\xda")
            out.extend(data[i:])
            break
        if marker in (0xD8, 0xD9) or (0xD0 <= marker <= 0xD7):
            out.extend(bytes([0xFF, marker]))
            continue
        seg_len = struct.unpack(">H", data[i : i + 2])[0]
        seg = data[i : i + seg_len]
        i += seg_len
        if marker == 0xE0 and not inserted:
            out.extend(b"\xff\xe0" + seg)
            if keep_orientation != 1:
                out.extend(orientation_app1(keep_orientation))
            inserted = True
            continue
        if marker in (0xE1, 0xED, 0xFE):
            continue
        out.extend(bytes([0xFF, marker]) + seg)
    with open(path, "wb") as fp:
        fp.write(out)


def is_rendered_black(path: str) -> bool:
    tmp_bmp = path + ".chk.bmp"
    try:
        subprocess.run(
            ["sips", "-s", "format", "bmp", "-z", "16", "16", path, "--out", tmp_bmp],
            capture_output=True,
        )
        if not os.path.exists(tmp_bmp):
            return True
        d = open(tmp_bmp, "rb").read()
        off = struct.unpack("<I", d[10:14])[0]
        step = max(3, struct.unpack("<H", d[28:30])[0] // 8)
        px = d[off:]
        vals = [sum(px[i : i + 3]) / 3 for i in range(0, len(px) - step, step)]
        return (sum(vals) / max(1, len(vals))) < 1.0
    finally:
        if os.path.exists(tmp_bmp):
            os.remove(tmp_bmp)


def process_image(src_path: str, dest_path: str):
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    ext = os.path.splitext(src_path)[1].lower()
    if ext in {".jpg", ".jpeg"}:
        orig_orient = get_jpeg_orientation(src_path)
        subprocess.run(
            [
                "sips",
                "-s",
                "format",
                "jpeg",
                "-s",
                "formatOptions",
                "84",
                "-Z",
                "1600",
                src_path,
                "--out",
                dest_path,
            ],
            capture_output=True,
        )
        if not os.path.exists(dest_path) or is_rendered_black(dest_path):
            # Safe fallback for iPhone HDR / Gain-Map JPEGs so they never turn black
            shutil.copy2(src_path, dest_path)
            strip_jpeg_exif(dest_path, keep_orientation=orig_orient)
        else:
            strip_jpeg_exif(dest_path, keep_orientation=1)
    else:
        shutil.copy2(src_path, dest_path)


def extract_ig_location(post_obj: dict, media_items: list) -> str:
    for item in [post_obj, *media_items]:
        if not isinstance(item, dict):
            continue
        if isinstance(item.get("place"), dict) and item["place"].get("name"):
            return fix_ig_mojibake(item["place"]["name"])
        if isinstance(item.get("location"), str) and item["location"].strip():
            return fix_ig_mojibake(item["location"].strip())
        meta = (
            item.get("media_metadata", {})
            .get("photo_metadata", {})
            .get("exif_data", [])
        )
        for entry in meta:
            if isinstance(entry, dict) and entry.get("location_name"):
                return fix_ig_mojibake(entry["location_name"])
    return ""


def load_existing_overrides() -> dict:
    if not os.path.exists(GALLERY_JSON):
        return {}
    try:
        existing = json.load(open(GALLERY_JSON, "r", encoding="utf-8"))
        return {
            it["id"]: it
            for it in existing
            if isinstance(it, dict) and it.get("id")
        }
    except Exception:
        return {}


def sync_from_ig_export(export_dir: str, post_json_files: list):
    existing = load_existing_overrides()
    raw_posts = []
    for jf in sorted(post_json_files):
        data = json.load(open(jf, "r", encoding="utf-8"))
        if isinstance(data, list):
            raw_posts.extend(data)
        elif isinstance(data, dict):
            for v in data.values():
                if isinstance(v, list):
                    raw_posts.extend(v)

    results = []
    os.makedirs(PUBLIC_GALLERY, exist_ok=True)

    for post in raw_posts:
        media_list = post.get("media", [post]) if isinstance(post, dict) else []
        photo_uris = []
        raw_caption = post.get("title", "") if isinstance(post, dict) else ""
        ts = post.get("creation_timestamp", 0) if isinstance(post, dict) else 0

        for m in media_list:
            if not isinstance(m, dict):
                continue
            uri = m.get("uri", "")
            ext = os.path.splitext(uri)[1].lower()
            if ext in IMAGE_EXTS:
                full = os.path.join(export_dir, uri)
                if os.path.exists(full):
                    photo_uris.append(full)
            if not raw_caption and m.get("title"):
                raw_caption = m["title"]
            if not ts and m.get("creation_timestamp"):
                ts = m["creation_timestamp"]

        if not photo_uris:
            continue

        post_hash = hashlib.sha1(
            f"{ts}-{os.path.basename(photo_uris[0])}".encode("utf-8")
        ).hexdigest()[:10]
        post_id = f"ig-{post_hash}"

        saved_urls = []
        for idx, src_img in enumerate(photo_uris, start=1):
            ext = ".jpg" if os.path.splitext(src_img)[1].lower() in {".jpg", ".jpeg"} else os.path.splitext(src_img)[1].lower()
            fname = f"{post_id}-{idx:02d}{ext}"
            dest = os.path.join(PUBLIC_GALLERY, fname)
            process_image(src_img, dest)
            saved_urls.append(f"/gallery/{fname}")

        first_line, pin_loc = parse_caption_and_pin(raw_caption)
        ig_loc = extract_ig_location(post, media_list)
        prev_loc = existing.get(post_id, {}).get("location", "")
        location = prev_loc or ig_loc or pin_loc

        results.append(
            {
                "id": post_id,
                "timestamp": ts,
                "images": saved_urls,
                "caption": first_line,
                "location": location,
            }
        )

    results.sort(key=lambda x: x.get("timestamp", 0), reverse=True)
    for item in results:
        item.pop("timestamp", None)
    with open(GALLERY_JSON, "w", encoding="utf-8") as fp:
        json.dump(results, fp, indent=2, ensure_ascii=False)
        fp.write("\n")
    print(f"Synced {len(results)} gallery posts into {GALLERY_JSON}")


def sync_from_plain_folder(folder: str):
    existing = load_existing_overrides()
    os.makedirs(PUBLIC_GALLERY, exist_ok=True)
    imgs = sorted(
        f
        for f in glob.glob(os.path.join(folder, "*"))
        if os.path.splitext(f)[1].lower() in IMAGE_EXTS
    )
    results = []
    for src_img in imgs:
        stem = re.sub(r"[^a-zA-Z0-9_-]+", "-", os.path.splitext(os.path.basename(src_img))[0]).strip("-").lower()
        post_id = f"photo-{stem}"
        ext = ".jpg" if os.path.splitext(src_img)[1].lower() in {".jpg", ".jpeg"} else os.path.splitext(src_img)[1].lower()
        fname = f"{post_id}{ext}"
        process_image(src_img, os.path.join(PUBLIC_GALLERY, fname))
        prev = existing.get(post_id, {})
        results.append(
            {
                "id": post_id,
                "images": [f"/gallery/{fname}"],
                "caption": prev.get("caption", ""),
                "location": prev.get("location", ""),
            }
        )
    with open(GALLERY_JSON, "w", encoding="utf-8") as fp:
        json.dump(results, fp, indent=2, ensure_ascii=False)
        fp.write("\n")
    print(f"Synced {len(results)} photos from {folder} into {GALLERY_JSON}")


def main():
    if len(sys.argv) < 2:
        print(
            "Usage:\n"
            "  npm run sync:gallery -- /path/to/instagram-export-folder\n"
            "  npm run sync:gallery -- /path/to/photo-folder"
        )
        sys.exit(1)

    src_dir = os.path.expanduser(sys.argv[1])
    if not os.path.isdir(src_dir):
        print(f"Error: directory not found: {src_dir}")
        sys.exit(1)

    post_jsons = glob.glob(
        os.path.join(src_dir, "**", "posts_*.json"), recursive=True
    )
    if post_jsons:
        sync_from_ig_export(src_dir, post_jsons)
    else:
        sync_from_plain_folder(src_dir)


if __name__ == "__main__":
    main()
