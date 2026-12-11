"use strict";

const fs = require("node:fs/promises");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { parseDocument, DomUtils } = require("htmlparser2");
const sanitize = require("sanitize-html");
const { readPost, readGoodList, extensions } = require("./read-post.cjs");

const root = path.resolve(__dirname, "..");
const collections = [
  { directory: "blog-posts", folder: "published", name: "blogPosts" },
  { directory: "good-list", folder: "entries", name: "goodList", list: true },
  { directory: "rabbit-holes", folder: "entries", name: "rabbitHoles", folders: true }
].map(collection => ({
  ...collection, library: path.join(root, collection.directory),
  published: path.join(root, collection.directory, collection.folder)
}));
const dist = path.join(root, "dist");
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const imagePattern = /\.(?:jpe?g|png|webp|avif)$/i;
const publicImagePath = "assets/post-images/";

async function readJSON(file, fallback) {
  try {
    const result = JSON.parse(await fs.readFile(file, "utf8"));
    if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("Expected a JSON object.");
    return result;
  } catch (error) {
    if (error.code === "ENOENT") return fallback;
    throw error;
  }
}

function slugFor(text) {
  return text.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase().replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function dateFor(value) {
  const date = value instanceof Date ? value.toISOString().slice(0, 10) : value;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
    throw new Error("Use a real publication date in YYYY-MM-DD format.");
  }
  return date;
}

function optional(data, key) {
  if (data[key] == null) return "";
  if (typeof data[key] !== "string") throw new Error(`Metadata "${key}" must be text.`);
  return data[key].trim();
}

function excerptFor(text) {
  const words = text.trim().replace(/\s+/g, " ").split(" ");
  return words.length > 28 ? words.slice(0, 28).join(" ") + "…" : words.join(" ");
}

async function prepare(file, ledger, today, { library, published, list }, listEntry) {
  const extension = path.extname(file).toLowerCase();
  if (!extensions.has(extension)) throw new Error("Unsupported format. Use .md, .mdx, .txt, .docx, or .pdf.");
  const stem = file.slice(0, -extension.length);
  const bundled = path.dirname(file) !== ".";
  const listId = listEntry ? listEntry.data.slug || slugFor(listEntry.data.title) : "";
  const key = file.toLowerCase() + (listEntry ? "#" + listId : "");
  const images = new Map();
  const register = (buffer, ext) => {
    const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 32);
    const url = publicImagePath + hash + ext.toLowerCase();
    images.set(url, buffer);
    return url;
  };
  const sidecar = listEntry ? {} : await readJSON(path.join(published, stem + ".meta.json"), {});
  if (sidecar.status === "draft") return null;
  const parsed = listEntry ?? await readPost(path.join(published, file), extension, register);
  const data = { ...parsed.data, ...sidecar };
  if (data.status === "draft") return null;
  if (data.status != null && data.status !== "published") throw new Error('Status must be "published" or "draft".');
  const document = parseDocument(parsed.html);
  const nodes = document.children.filter(node => node.name);
  const first = nodes[0];
  const firstText = first ? DomUtils.textContent(first).trim() : "";
  const explicit = optional(data, "title");
  const isTitle = first?.name === "h1" ||
    (parsed.documentTitle && first?.name === "p" && nodes.length > 1 && firstText.length <= 130 && !/[.!?]$/.test(firstText));
  const title = explicit || (isTitle ? firstText : stem.replace(/[-_]+/g, " ").trim());
  if (!title) throw new Error("Add a title in metadata or as the first heading.");
  if (isTitle && (!explicit || firstText === explicit)) DomUtils.removeElement(first);

  const prior = Object.hasOwn(ledger, key) ? ledger[key] : undefined;
  const requestedSlug = optional(data, "slug");
  const id = requestedSlug || prior?.id || slugFor(title);
  if (!slugPattern.test(id)) throw new Error("Set an explicit lowercase URL slug using letters, numbers, and hyphens.");
  if (prior && prior.id !== id) throw new Error(`This file already owns URL "${prior.id}". Keep that slug to avoid breaking links.`);
  const date = data.date == null ? (list ? null : prior?.importDate ?? today) : dateFor(data.date);
  const number = data.number == null ? prior?.number : String(data.number).padStart(3, "0");
  if (number && !/^\d{3,}$/.test(number)) throw new Error("Entry number must contain only digits.");
  if (prior && number !== prior.number) throw new Error(`This entry already has number ${prior.number}.`);
  const tags = data.tags ?? [];
  if (!Array.isArray(tags) || tags.some(tag => typeof tag !== "string")) throw new Error("Tags must be a list of text values.");
  if (data.featured != null && typeof data.featured !== "boolean") throw new Error("Featured must be true or false.");

  const imageRefs = DomUtils.findAll(node => node.name === "img", document.children);
  const imageUrls = new Map();
  async function resolveImage(input) {
    if (images.has(input)) return input;
    let name;
    try { name = decodeURIComponent(input); } catch { throw new Error("An image filename is not valid."); }
    if (!imagePattern.test(name) || name !== path.basename(name) || /[\\/:]/.test(name)) {
      throw new Error(`Image "${input}" must be a JPG, PNG, WebP, or AVIF filename in images/${id}/.`);
    }
    const imageRoot = bundled ? published : path.join(library, "images");
    const folder = path.join(imageRoot, bundled ? path.dirname(file) : id);
    const candidate = path.join(folder, name);
    try {
      const [realImage, realFolder, realRoot] = await Promise.all([
        fs.realpath(candidate), fs.realpath(folder), fs.realpath(imageRoot)
      ]);
      if (path.dirname(realImage) !== realFolder || path.dirname(realFolder) !== realRoot) throw new Error("Image is outside its post folder.");
      return register(await fs.readFile(realImage), path.extname(name));
    } catch (error) {
      throw new Error(`Could not read ${path.relative(library, candidate)}: ${error.message}`);
    }
  }
  for (const image of imageRefs) {
    const src = image.attribs.src;
    if (!src) throw new Error("An inline image is missing its filename.");
    imageUrls.set(src, await resolveImage(src));
  }
  const coverName = optional(data, "cover") || optional(data, "image");
  const cover = coverName ? await resolveImage(coverName) : undefined;
  const serialized = DomUtils.getOuterHTML(document.children);
  const html = sanitize(serialized, {
    allowedTags: [...sanitize.defaults.allowedTags, "img", "del"],
    allowedAttributes: { a: ["href", "title"], img: ["src", "alt", "title", "loading", "decoding"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      img: (tagName, attrs) => {
        if (!imageUrls.has(attrs.src)) throw new Error("An image could not be imported.");
        return { tagName, attribs: { ...attrs, src: imageUrls.get(attrs.src), loading: "lazy", decoding: "async" } };
      }
    }
  });
  const articleNodes = parseDocument(html).children;
  const paragraphs = articleNodes.map(node => DomUtils.textContent(node).trim()).filter(Boolean);
  const bodyText = paragraphs.join("\n\n");
  if (!bodyText && !list && !cover && !imageRefs.length) throw new Error("No readable article body was found.");
  const opening = DomUtils.findOne(node => node.name === "p", articleNodes);
  const openingText = opening ? DomUtils.textContent(opening) : paragraphs[0] ?? "";
  return { key, images, importDate: prior?.importDate ?? today, post: {
    id, title, author: optional(data, "author") || "Amanda Diep",
    date, number, status: "published", category: optional(data, "category") || "Uncategorized",
    featured: data.featured ?? false, subtitle: optional(data, "subtitle"),
    section: optional(data, "section"), tags: tags.map(tag => tag.trim()).filter(Boolean),
    summary: optional(data, "excerpt") || optional(data, "summary") || excerptFor(openingText),
    html, bodyText, readingMinutes: Math.max(1, Math.ceil(bodyText.split(/\s+/).length / 220)),
    cover, alt: optional(data, "coverAlt") || optional(data, "alt")
  }};
}

function isContentFile(entry) {
  return entry.isFile() && !entry.name.startsWith(".") && !entry.name.startsWith("~$") && !entry.name.endsWith(".meta.json");
}

async function discoverEntries(published, folders) {
  const entries = await fs.readdir(published, { withFileTypes: true });
  const files = entries.filter(isContentFile).map(entry => entry.name);
  if (folders) {
    for (const directory of entries.filter(entry => entry.isDirectory() && !entry.name.startsWith("."))) {
      const items = await fs.readdir(path.join(published, directory.name), { withFileTypes: true });
      const documents = items.filter(item => isContentFile(item) && !imagePattern.test(item.name));
      if (documents.length !== 1) throw new Error(`${directory.name}: Expected one post file alongside its images.`);
      files.push(directory.name + "/" + documents[0].name);
    }
  }
  return files.sort((a, b) => a.localeCompare(b, "en"));
}

async function compileCollection(collection, today) {
  const { library, published, list } = collection;
  const ledgerPath = path.join(library, ".index.json");
  const ledger = await readJSON(ledgerPath, {});
  const files = await discoverEntries(published, collection.folders);
  const prepared = [];
  const stems = new Set();
  for (const file of files) {
    try {
      const stem = file.slice(0, -path.extname(file).length).toLowerCase();
      if (stems.has(stem)) throw new Error("Another file has the same base filename; keep one article per base filename.");
      stems.add(stem);
      if (list && !/\.(md|txt)$/i.test(file)) throw new Error("Use Markdown or text for the good list.");
      const entries = list ? await readGoodList(path.join(published, file)) : [undefined];
      for (const entry of entries) {
        const result = await prepare(file, ledger, today, collection, entry);
        if (result) prepared.push(result);
      }
    } catch (error) {
      throw new Error(`${file}: ${error.message}`, { cause: error });
    }
  }
  const slugs = new Map(Object.entries(ledger).map(([key, entry]) => [entry.id, key]));
  const numbers = new Map(Object.entries(ledger).map(([key, entry]) => [entry.number, key]));
  const claimed = new Set();
  for (const { key, post } of prepared) {
    if (slugs.has(post.id) && (slugs.get(post.id) !== key || claimed.has(key))) throw new Error(`${key}: Entry ID "${post.id}" is already in use. Set a unique slug or good-list ID.`);
    claimed.add(key);
    slugs.set(post.id, key);
    if (post.number) {
      if (numbers.has(post.number) && numbers.get(post.number) !== key) throw new Error(`${key}: entry number ${post.number} is already reserved.`);
      numbers.set(post.number, key);
    }
  }
  let next = Math.max(0, ...Array.from(numbers.keys(), Number));
  const assets = new Map();
  for (const { key, post, importDate, images } of prepared) {
    post.number ??= String(++next).padStart(3, "0");
    ledger[key] = { id: post.id, number: post.number, importDate };
    for (const [url, buffer] of images) assets.set(url, buffer);
  }
  const posts = prepared.map(item => item.post).sort((a, b) =>
    (list ? 0 : b.date.localeCompare(a.date) || Number(b.featured) - Number(a.featured)) || Number(b.number) - Number(a.number));
  return { name: collection.name, posts, ledgerPath, ledger, assets };
}

async function build() {
  const today = new Date().toISOString().slice(0, 10);
  const compiled = [];
  for (const collection of collections) compiled.push(await compileCollection(collection, today));
  const assets = new Map(compiled.flatMap(collection => [...collection.assets]));
  const feed = "// Generated by scripts/build-posts.cjs.\n" +
    compiled.map(({ name, posts }) => `window.${name} = ${JSON.stringify(posts, null, 2)};\n`).join("");
  try { await fs.access(path.join(dist, "index.html")); } catch {
    await fs.mkdir(dist, { recursive: true });
    for (const file of ["index.html", "app.js", "content.js", "styles.css", "fonts.css", "assets"]) {
      await fs.cp(path.join(root, file), path.join(dist, file), { recursive: true });
    }
  }
  for (const output of [root, dist]) {
    const folder = path.join(output, publicImagePath);
    await fs.mkdir(folder, { recursive: true });
    for (const [url, buffer] of assets) await fs.writeFile(path.join(output, url), buffer);
    await fs.writeFile(path.join(output, "assets", "posts.js"), feed);
    for (const entry of await fs.readdir(folder)) {
      if (/^[a-f0-9]{32}\.(jpe?g|png|webp|avif)$/.test(entry) && !assets.has(publicImagePath + entry)) {
        await fs.unlink(path.join(folder, entry));
      }
    }
  }
  for (const { ledgerPath, ledger } of compiled) await fs.writeFile(ledgerPath, JSON.stringify(ledger, null, 2) + "\n");
  console.log("Built " + compiled.map(({ name, posts }) => `${posts.length} ${name}`).join(", ") + ".");
}

async function run() {
  if (!process.argv.includes("--watch")) return build();
  const { watch } = await import("chokidar");
  let timer;
  let current = Promise.resolve();
  const refresh = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      current = current.then(build).catch(error => console.error(error.message));
    }, 150);
  };
  watch(collections.flatMap(({ library, published }) => [published, path.join(library, "images")]), {
    ignoreInitial: true, awaitWriteFinish: true
  }).on("all", refresh);
  refresh();
  console.log("Watching diary, good list, and rabbit hole content. Refresh after each successful build.");
}

run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
