# GVG Memorials · Studio Edition

This bilingual website option lives apart from the production pages. The 19 memorials and 17 granite samples come from the existing public collection. The contact form saves a draft on the visitor’s device. Direct links for calls, texts, appointments and maps still open their usual destinations.

## Preview

Use Python 3.9 or newer from a full repository checkout. No packages or network downloads are required. From the repository root run

```sh
cd docs/website-options/studio-edition
python3 build.py --serve
```

Open [the homepage](http://127.0.0.1:4183/), [Design studio](http://127.0.0.1:4183/#stone), [Our process](http://127.0.0.1:4183/#steps) or [the Spanish version](http://127.0.0.1:4183/?lang=es). Review [the sunset](http://127.0.0.1:4183/?slide=2) and [the bronze](http://127.0.0.1:4183/?slide=3) with the slideshow paused. Choose Play to resume. Press Control-C to stop the server.

- `python3 build.py --check` validates the two galleries, granite samples and media references in a temporary build.
- `python3 build.py` writes a standalone public preview to the ignored `dist/` folder here. The repository root and Netlify settings stay unchanged.
- `python3 build.py --serve --gallery /path/to/full-edition/dist` adds the extra photography and all paired English and Spanish captions from a trusted local copy of this edition. Keep that source outside this repository. The server builds in a temporary directory on this computer.

## Where to edit

| Feature | Source |
| --- | --- |
| English and Spanish page templates | `src/index.html` |
| Homepage slideshow, gallery and draft handoff | `src/studio.js` |
| Gallery framing, detail views and zoom | `src/framing.js`, `src/editorial.js`, `src/gallery-viewer.js`, `src/explore.js` |
| Design studio and saved illustrations | `src/stone.js`, `src/stone.css`, `src/family.css` |
| Granite comparison | `src/granite-compare.js` |
| Five process chapters | `src/process.js`, `src/process.css` |
| Edition styling | `src/edition.css` |
| Contact and appointment area | `src/closing.js`, `src/closing.css`, `src/contact-form.js` |
| Page layout and typography | `src/motion.css`, `src/preview.css`, `src/features.css` |

The public build uses the repository’s own Cormorant Garamond and Inter files and leaves the sound switch off the page. The local full edition includes its own Cormorant Garamond and DM Sans files, both font licenses and optional ambience. No additional media files are tracked in this option.

After changing the studio, compare two stone colors, change the lettering and save a sample. Step through all five chapters and repeat in Spanish. Under [In detail](http://127.0.0.1:4183/#details), swipe in both directions. Check that the title, caption, counter and selected thumbnail follow the photograph. Try the arrows, keyboard and scrolling thumbnails. [Open the second public photo](http://127.0.0.1:4183/?detail=3#details) and switch languages. The detail parameter uses the gallery photo ID so links survive changes to the reading order. Confirm that a tap opens the matching full view, a swipe leaves the viewer closed and vertical scrolling keeps the same selection.

See [design choices and review checklist](DESIGN.md).
