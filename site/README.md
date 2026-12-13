# Portfolio

GitHub Pages publishes the generated files at the root of `master`. Keep the older standalone applications and project directories intact.

- Edit `home.ru.html` and `home.en.html` for introductory copy. Shared templates live in `build.py` and the small vector icons in `icons.py`.
- Edit `projects.json` for project data and long descriptions. The six featured entries use separate layouts. Their introductions and media are in `exhibits.py`. The archive and the main selection share the same filters.
- Update `experience.json` for work history. The PDFs use the first four roles and selected projects.
- `style.css` and `portfolio.js` handle the layout, audio, themes and filters. `scene.js` paints the moving pixel details using coordinates in the two original illustrations. Recheck these anchors if either image changes.
- Keep the Russian and English templates structurally identical. The build pairs translatable text and attributes via `languages.py`, and `languages.js` applies them in place. Direct links and ordinary navigation still work without scripts.
- `workshop.js` and the terrain fragments belong to the Kharos demo. `demos.js` handles the instrument, map galleries, animation controls and the smaller examples. `horizon.js` draws the skyline in the contact section.
- `assets/work/beacon.pixprite` is the original Midnight beacon sample from Pixprite. Its five layers contain linked cels, with eight frames of light and reflections. Keep the timing and offsets when changing the preview.
- `city.js` draws a small orthographic model using `assets/work/vespera.json`. This is a reduced export of City Labs’ `city/data/vespera.vspb` centred on [979.5, −233.4] metres. Each block contains a local centre and a list of parts [base, height, footprint]. Roads are simplified centre lines. The preview has its own shading.
- The other files under `assets/work` are screenshots and artwork from the corresponding projects. Keep the larger screenshots linked so they open without JavaScript.
- The web fonts Inter and Tiny5 are self-hosted under the SIL OFL. Licences are included in assets.

## Build and check

Run the following from the repository root with Python 3.10 or later. Commit both source files and generated pages.

```sh
python3 -B site/build.py
python3 -B site/check.py
```

To regenerate the two one-page PDFs, install ReportLab and run `python3 site/resume.py`. Arial is used on macOS. Other systems can set `CV_REGULAR` and `CV_BOLD` to paths to TrueType fonts with Cyrillic support. Review the rendered pages when changing fonts or copy.
