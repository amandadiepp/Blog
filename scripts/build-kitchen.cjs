"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");

const root = path.resolve(__dirname, "..");
const source = path.join(root, "public", "images", "kitchen");
const indexFile = path.join(root, "kitchen-index.json");
const supported = /\.(jpe?g|png|webp|avif)$/i;
const thumbnailWidths = [240, 480, 720];

async function readJSON(file) {
  return JSON.parse(await fs.readFile(file, "utf8"));
}

async function readMetadata() {
  try {
    const metadata = await readJSON(path.join(root, "kitchen-metadata.json"));
    if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
      throw new Error("kitchen-metadata.json must be an object keyed by exact filenames.");
    }
    return metadata;
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
}

function details(meta = {}) {
  const result = {};
  for (const key of ["title", "caption", "notes", "date", "alt", "recipe"]) {
    if (typeof meta?.[key] === "string" && meta[key].trim()) result[key] = meta[key].trim();
  }
  const categories = Array.isArray(meta?.categories) ? meta.categories : [meta?.category];
  result.categories = [...new Set(categories.filter(value => typeof value === "string" && value.trim()).map(value => value.trim()))];
  return result;
}

async function compilePhoto(name, number, metadata, gallery) {
  const input = path.join(source, name);
  const engine = sharp(input);
  try {
    const { autoOrient: { width, height } } = await engine.metadata();
    const thumbnails = new Map();
    for (const target of thumbnailWidths) {
      const { data, info } = await engine.clone().autoOrient()
        .resize(target, Math.round(target * 0.75), { fit: "cover", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
      if (thumbnails.has(info.width)) break;
      const filename = `${number}-${info.width}.webp`;
      await fs.writeFile(path.join(gallery, "thumbs", filename), data);
      thumbnails.set(info.width, { src: `images/kitchen/thumbs/${filename}`, width: info.width, height: info.height });
    }
    await fs.copyFile(input, path.join(gallery, "originals", name));
    return {
      number, src: "images/kitchen/originals/" + encodeURIComponent(name), width, height,
      thumbnails: [...thumbnails.values()], ...details(metadata)
    };
  } catch (cause) {
    throw new Error(`Could not prepare "${name}": ${cause.message}`, { cause });
  }
}

async function build() {
  const names = (await fs.readdir(source, { withFileTypes: true }))
    .filter(entry => entry.isFile() && !entry.name.startsWith(".") && supported.test(entry.name))
    .map(entry => entry.name).sort((a, b) => a.localeCompare(b, "en", { numeric: true }) || (a > b) - (a < b));
  const index = await readJSON(indexFile);
  if (!Array.isArray(index) || !index.every(name => typeof name === "string") || index.length !== new Set(index).size) {
    throw new Error("kitchen-index.json must contain a list of unique filenames.");
  }
  const metadata = await readMetadata();
  const known = new Map(index.map((name, position) => [name, position + 1]));
  const newNames = names.filter(name => !known.has(name));
  for (const name of newNames) {
    index.push(name);
    known.set(name, index.length);
  }
  names.sort((a, b) => known.get(a) - known.get(b));

  const staging = await fs.mkdtemp(path.join(root, ".dist-stage-"));
  try {
    for (const filename of ["index.html", "app.js", "content.js", "styles.css", "fonts.css", "assets"]) {
      await fs.cp(path.join(root, filename), path.join(staging, filename), { recursive: true });
    }
    const gallery = path.join(staging, "images", "kitchen");
    await fs.mkdir(path.join(gallery, "thumbs"), { recursive: true });
    await fs.mkdir(path.join(gallery, "originals"));
    const photos = [];
    for (const name of names) {
      const entry = Object.hasOwn(metadata, name) ? metadata[name] : undefined;
      if (entry?.hidden === true) continue;
      photos.push(await compilePhoto(name, known.get(name), entry, gallery));
    }
    await fs.writeFile(path.join(staging, "assets", "kitchen-data.js"), `window.kitchenArchive = ${JSON.stringify(photos)};\n`);
    if (newNames.length) {
      await fs.writeFile(indexFile + ".tmp", JSON.stringify(index, null, 2) + "\n");
      await fs.rename(indexFile + ".tmp", indexFile);
    }
    const output = path.join(root, "dist");
    await fs.rm(output, { recursive: true, force: true });
    try {
      await fs.rename(staging, output);
    } catch (error) {
      if (!["EPERM", "EBUSY", "EACCES"].includes(error.code)) throw error;
      await fs.cp(staging, output, { recursive: true });
    }
    console.log(`Built dist/ with ${photos.length} kitchen photographs.`);
  } finally {
    await fs.rm(staging, { recursive: true, force: true });
  }
}

build().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
