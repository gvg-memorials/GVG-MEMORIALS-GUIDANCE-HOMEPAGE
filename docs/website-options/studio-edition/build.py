#!/usr/bin/env python3
"""Build the Studio Edition from its source and the repository's public media."""
import argparse
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copyfile
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "src"
REPO = HERE.parents[2]
EXTRA_CARD = re.compile(r'<figure class="completed-card recent-work">.*?</figure>', re.S)
STUDIES = re.compile(r"const stories=\[.*?\]\.map\(\(\[id,(?:x,y,)?title,caption\]\)", re.S)
MEDIA = re.compile(r"\bassets/[\w./-]+\.(?:webp|wav|woff2|svg|png|jpg)\b")
LICENSES = ("Alegreya", "Alegreya-SC", "Pinyon-Script")
# Use fonts already in this repository for the standalone build.
WEB_FONTS = {
    "cormorant-garamond-latin-wght-normal.woff2": "cormorant-garamond-latin-variable.woff2",
    "cormorant-garamond-latin-wght-italic.woff2": "CormorantGaramond-500-italic-latin.woff2",
    "dm-sans-latin-wght-normal.woff2": "inter-latin-variable.woff2",
}


def add_gallery(pages, gallery):
    """Read matching photo cards and close-ups from a trusted full edition."""
    source = (gallery / "index.html").read_text(encoding="utf-8")
    files = []
    for language in ("en", "es"):
        template = re.search(r'<template id="content-' + language + r'">(.*?)</template>', source, re.S)
        cards = EXTRA_CARD.findall(template[1]) if template else []
        photos = re.findall(r'<img src="(assets/recent/[\w-]+\.webp)"', "".join(cards))
        if len(cards) != 15 or len(set(photos)) != 15 or (files and files != photos):
            raise ValueError("Expected a matching bilingual Studio Edition gallery")
        files = photos
        slot = "<!-- gallery-" + language + " -->"
        pages["index.html"] = pages["index.html"].replace(slot, "\n            ".join(cards))
    details = STUDIES.search((gallery / "editorial.js").read_text(encoding="utf-8"))
    if not details:
        raise ValueError("Could not identify the three detail studies")
    # Older local archives included two coordinates after each photo ID.
    stories = details[0].replace("[id,x,y,title,caption]", "[id,title,caption]")
    stories = re.sub(r"\[(\d+),\.\d+,\.\d+,tx\(", r"[\1,tx(", stories)
    pages["editorial.js"] = STUDIES.sub(lambda _: stories, pages["editorial.js"], count=1)
    return set(files)


def assemble(dest, gallery=None):
    pages = {file.name: file.read_text(encoding="utf-8") for file in SOURCE.iterdir()
             if file.suffix in (".html", ".css", ".js")}
    extras = add_gallery(pages, gallery) if gallery else set()
    count = 19 + len(extras)
    if gallery:
        licenses = LICENSES + ("cormorant-garamond", "dm-sans")
        extras.add("assets/garden.wav")
        extras.update("assets/fonts/" + face for face in WEB_FONTS)
        extras.update("assets/fonts/OFL-" + face + ".txt" for face in ("cormorant-garamond", "dm-sans"))
    else:
        licenses = LICENSES + ("Cormorant-Garamond", "Inter")
        for original, public in WEB_FONTS.items():
            pages["motion.css"] = pages["motion.css"].replace(original, public)
        # Only the full local edition includes the optional ambient track.
        pages["studio.js"] = re.sub(
            r"  // A quiet, opt-in natural ambience.*?(?=  // The gallery and the viewer)",
            "", pages["studio.js"], flags=re.S, count=1)
        pages["studio.js"] = re.sub(
            r' *<button class="listen".*?</button>\n', "", pages["studio.js"], count=1)
    for language in ("en", "es"):
        template = re.search(r'<template id="content-' + language + r'">(.*?)</template>', pages["index.html"], re.S)
        if not template or template[1].count('<figure class="completed-card') != count:
            raise ValueError("Unexpected photo count in " + language)
    if len(set(re.findall(r"assets/folder/granite/[\w-]+\.webp", pages["stone.js"]))) != 17:
        raise ValueError("Expected 17 granite swatches")
    media = set(MEDIA.findall("\n".join(pages.values())))
    media.update("assets/fonts/OFL-" + name + ".txt" for name in licenses)
    paths = {}
    for name in sorted(media):
        if ".." in Path(name).parts or (name.startswith("assets/recent/") and name not in extras):
            raise ValueError("Unrecognized asset path")
        root = gallery if name in extras else SOURCE if (SOURCE / name).is_file() else REPO
        path = root / name
        if not path.is_file():
            raise FileNotFoundError(path)
        paths[name] = path
    dest.mkdir(exist_ok=True, parents=True)
    for name, path in paths.items():
        target = dest / name
        target.parent.mkdir(exist_ok=True, parents=True)
        copyfile(path, target)
    for name, text in pages.items():
        (dest / name).write_text(text, encoding="utf-8")
    print(f"Checked both languages, {count} memorials, 17 colors and {len(paths)} asset files.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group()
    action.add_argument("--serve", action="store_true", help="Preview on this computer")
    action.add_argument("--check", action="store_true", help="Validate with a temporary build")
    parser.add_argument("--gallery", type=Path, help="Trusted full edition directory for a local preview")
    parser.add_argument("--port", type=int, default=4183)
    args = parser.parse_args()
    if not (args.serve or args.check):
        if args.gallery:
            parser.error("--gallery requires --serve or --check")
        assemble(HERE / "dist")
        print("Built", HERE / "dist")
        return
    # Extra photos never enter the public source or the persistent build.
    with TemporaryDirectory(prefix="studio-edition-") as temporary:
        assemble(Path(temporary), args.gallery)
        if args.serve:
            handler = partial(SimpleHTTPRequestHandler, directory=temporary)
            with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
                print(f"http://127.0.0.1:{args.port}/", flush=True)
                try:
                    server.serve_forever()
                except KeyboardInterrupt:
                    pass


if __name__ == "__main__":
    main()
