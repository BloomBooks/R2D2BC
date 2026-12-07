// The files of the folder that Bloom serves as its ePUB preview (BloomDesktop's
// output/browser/Readium), and where each comes from. bloom/assemble.js copies these into
// the release, and the example server (examples/server.ts) serves these and nothing else
// as /bloom, so the example server shows what Bloom will.

const path = require("path");

const root = path.join(__dirname, "..");

module.exports = {
  "reader.js": path.join(root, "dist", "reader.js"),
  "reader.css": path.join(root, "dist", "reader.css"),
  // The page that Bloom opens, and the same page for a right-to-left book.
  "index.html": path.join(__dirname, "index.html"),
  "indexRtl.html": path.join(__dirname, "indexRtl.html"),
  "bloom-readium.css": path.join(__dirname, "bloom-readium.css"),
  "glyphicons-halflings-regular.woff": path.join(
    __dirname,
    "glyphicons-halflings-regular.woff"
  ),
};
