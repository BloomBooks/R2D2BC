// Assembles what the release workflow (.github/workflows/bloom-release.yml) publishes as
// the dist tag that BloomDesktop installs, from a finished `npm run build`.
//
// Usage: node bloom/assemble.js <output folder>
//
// The output folder gets dist/, which is the folder that Bloom serves as its ePUB preview
// (BloomDesktop's output/browser/Readium), and a package.json with no scripts and no
// dependencies, so that BloomDesktop's install runs no build. The script fails when a file
// that Bloom needs is missing or when a page does not load its files from dist/ itself.

const fs = require("fs");
const path = require("path");

const out = process.argv[2];
if (!out) {
  console.error("Usage: node bloom/assemble.js <output folder>");
  process.exit(1);
}

const root = path.join(__dirname, "..");

// Every file of dist/, and where it comes from.
const shipped = {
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

// What each text file must load from its own folder.
const mustLoad = {
  "index.html": ["bloom-readium.css", "reader.css", "reader.js"],
  "indexRtl.html": ["bloom-readium.css", "reader.css", "reader.js"],
  "bloom-readium.css": ["glyphicons-halflings-regular.woff"],
};

// The files that a page's <script src> and <link href>, or a stylesheet's url(), name,
// leaving out those on another site.
function localReferences(name, text) {
  const pattern = name.endsWith(".css")
    ? /url\(\s*["']?([^"')]+?)["']?\s*\)/g
    : /<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  return [...text.matchAll(pattern)]
    .map((m) => m[1])
    .filter((ref) => !/^(?:[a-z]+:|\/\/)/i.test(ref));
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

const dist = path.join(out, "dist");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const [name, source] of Object.entries(shipped)) {
  if (!fs.existsSync(source)) {
    fail(`${source} is missing${source.includes("dist") ? ": run npm run build first" : ""}.`);
  }
  fs.copyFileSync(source, path.join(dist, name));
}

for (const [name, refs] of Object.entries(mustLoad)) {
  const loaded = localReferences(name, fs.readFileSync(path.join(dist, name), "utf8"));
  for (const ref of loaded) {
    if (!(ref in shipped)) fail(`${name} loads ${ref}, which is not beside it in dist.`);
  }
  for (const ref of refs) {
    if (!loaded.includes(ref)) fail(`${name} does not load ${ref}.`);
  }
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const published = {
  name: pkg.name,
  version: pkg.version,
  description: "The ePUB previewer that Bloom serves from output/browser/Readium.",
  repository: "https://github.com/BloomBooks/R2D2BC",
  license: pkg.license,
  files: ["dist"],
};
fs.writeFileSync(
  path.join(out, "package.json"),
  JSON.stringify(published, null, 2) + "\n"
);
for (const name of ["LICENSE", "NOTICE"]) {
  fs.copyFileSync(path.join(root, name), path.join(out, name));
}

console.log(`Assembled ${pkg.name}@${pkg.version} for Bloom in ${out}:`);
for (const name of Object.keys(shipped).sort()) console.log(`  dist/${name}`);
