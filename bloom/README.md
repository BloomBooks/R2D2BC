# Bloom's ePUB previewer

Bloom (BloomDesktop) previews an ePUB with this fork of R2D2BC. The `bloom` branch holds
Bloom's changes to R2D2BC, and this folder holds the files that make up Bloom's previewer
around the built reader:

- `index.html`: the page that Bloom opens. It started as the fork's own edited copy of
  `viewer/index_minimal.html` (commit 3072e3c), with its styles moved into
  `bloom-readium.css`; the `viewer/index_minimal.html` here now is upstream's.
- `indexRtl.html`: the same page for a right-to-left book, with the previous-page and
  next-page buttons swapped and class `rtlBook` on the body.
- `bloom-readium.css`: the styles of the page and its buttons.
- `glyphicons-halflings-regular.woff`: the font of the buttons' glyphs.

`node bloom/assemble.js <folder>`, after `npm run build`, puts these files and the build's
`reader.js` and `reader.css` in `<folder>/dist`, which is what Bloom serves as
`output/browser/Readium`, and writes beside it the `package.json` that BloomDesktop installs.
It fails when one of those files is missing or a page no longer loads it from `dist`.

## Releasing a new version for Bloom

1. Change the code or these files in a pull request to `bloom`, and raise `version` in
   `package.json` (`2.3.3-bloom.1` becomes `2.3.3-bloom.2`).
2. When the pull request merges, `.github/workflows/bloom-release.yml` builds the reader,
   assembles the folder and publishes it as the tag `dist-v<version>`, with a GitHub
   Release.
3. In BloomDesktop's `src/BloomBrowserUI/package.json`, point `@d-i-t-a/reader` at the new
   tag: `"@d-i-t-a/reader": "github:BloomBooks/R2D2BC#dist-v2.3.3-bloom.2"`.

## Working on the previewer

It is easiest to work in this repository:

- Put the ePUBs that you want to try in `examples/epubs`.
- Run `npm run build && npm run examples`, open a browser on `localhost:4444`, choose the
  ePUB, and choose the reader "Bloom" (or "Bloom (right-to-left)").
- The example server serves this folder as `/bloom`, with the build's `reader.js` and
  `reader.css` beside it, so the reader "Bloom" shows this folder's `index.html` as Bloom
  does. This folder is the only copy of Bloom's previewer files: a change to them shows in
  the example server and in the next release alike.

Test new behavior carefully: media overlays (reading aloud with highlighting) needed many
fixes to work with Bloom's ePUBs.
