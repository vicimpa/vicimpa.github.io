# Portfolio

GitHub Pages publishes the generated files at the root of `master`. Keep the older standalone applications and project directories intact.

- Edit `home.ru.html` and `home.en.html` for introductory copy. Shared templates live in `build.py` and the small vector icons in `icons.py`.
- Edit `projects.json` for cards and detail pages. The first six entries appear as cards. The remaining projects form a searchable-by-category archive.
- Update `experience.json` for work history. The PDFs use the first four roles and selected projects.
- `style.css` and `portfolio.js` handle the layout, audio, themes and filters. `scene.js` paints the moving pixel details using coordinates in the two original illustrations. Recheck these anchors if either image changes.
- Keep the Russian and English templates structurally identical. The build pairs translatable text and attributes via `languages.py`, and `languages.js` applies them in place. Direct links and ordinary navigation still work without scripts.
- `workshop.js` and the terrain fragments belong to the Kharos demo.
- The web fonts Inter and Tiny5 are self-hosted under the SIL OFL. Licences are included in assets.

## Build and check

Run the following from the repository root with Python 3.10 or later. Commit both source files and generated pages.

```sh
python3 -B site/build.py
python3 -B site/check.py
```

To regenerate the two one-page PDFs, install ReportLab and run `python3 site/resume.py`. Arial is used on macOS. Other systems can set `CV_REGULAR` and `CV_BOLD` to paths to TrueType fonts with Cyrillic support. Review the rendered pages when changing fonts or copy.
