"use strict";

const fs = require("node:fs/promises");
const Markdown = require("markdown-it");
const matter = require("gray-matter");
const mammoth = require("mammoth");

const markdown = new Markdown({ html: false });
const escape = markdown.utils.escapeHtml;
const extensions = new Set([".md", ".mdx", ".txt", ".docx", ".pdf"]);

function frontMatter(input) {
  const text = new TextDecoder("utf-8", { fatal: true }).decode(input);
  if (!/^---(?:\r?\n|$)/.test(text)) return { content: text, data: {} };
  if (!/^---\r?\n[\s\S]*?^---[ \t]*(?:\r?\n|$)/m.test(text)) {
    throw new Error("Close the YAML metadata with a second line containing only ---.");
  }
  return matter(text, { language: "yaml" });
}

async function checkMdx(source) {
  const [{ unified }, { default: remarkParse }, { default: remarkMdx }] = await Promise.all([
    import("unified"), import("remark-parse"), import("remark-mdx")
  ]);
  const tree = unified().use(remarkParse).use(remarkMdx).parse(source);
  const pending = [tree];
  while (pending.length) {
    const node = pending.pop();
    if (node.type.startsWith("mdx")) {
      throw new Error(`MDX code or JSX at line ${node.position.start.line} is not publishable. Use Markdown headings, links, and images instead.`);
    }
    if (node.children) pending.push(...node.children);
  }
}

function textHtml(text) {
  const lines = text.trim().split(/\r?\n/);
  const title = lines.shift()?.trim() || "";
  const body = lines.join("\n").trim().split(/\n[ \t]*\n+/);
  return "<h1>" + escape(title) + "</h1>" + body.map(paragraph => "<p>" + escape(paragraph) + "</p>").join("");
}

async function pdfHtml(buffer) {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = getDocument({ data: new Uint8Array(buffer), stopAtErrors: true, isEvalSupported: false, useSystemFonts: true });
  try {
    const pdf = await task.promise;
    const pages = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      if (page.rotate !== 0) throw new Error(`PDF page ${n} is rotated; export a straight, single-column text PDF.`);
      const { items } = await page.getTextContent();
      const lines = [];
      let previous;
      let gaps = 0;
      for (const item of items.filter(item => item.str?.trim())) {
        const [a, b, c, d, x, y] = item.transform;
        const size = Math.hypot(c, d) || item.height;
        if (Math.abs(b) > .2 || Math.abs(c) > .2 || !a || item.str.includes("\ufffd")) {
          throw new Error(`PDF page ${n} contains rotated or unreadable text. Export as Word or Markdown instead.`);
        }
        const last = lines.at(-1);
        if (last && Math.abs(last.y - y) < size * .4 && x >= previous.x) {
          const gap = x - previous.right;
          if (gap > (page.view[2] - page.view[0]) * .16) gaps++;
          last.text += (gap > size * .12 && !/\s$/.test(last.text) ? " " : "") + item.str;
          last.size = Math.max(last.size, size);
        } else {
          if (last && y > last.y + size * .4) throw new Error(`PDF page ${n} has ambiguous reading order; use a single-column export.`);
          lines.push({ text: item.str, x, y, size });
        }
        previous = { x, right: x + item.width };
      }
      if (!lines.some(line => /\p{L}/u.test(line.text)) || gaps > 1) {
        throw new Error(`PDF page ${n} has no reliable single-column text. Scanned pages need a text export or OCR first.`);
      }
      pages.push(lines);
    }
    const sizes = pages.flat().map(line => line.size).sort((a, b) => a - b);
    const normal = sizes[Math.floor(sizes.length / 2)];
    return pages.map((lines, page) => {
      const blocks = [];
      for (const [i, line] of lines.entries()) {
        const prev = lines[i - 1];
        const heading = line.size > normal * 1.18 && line.text.trim().length < 150;
        const tag = heading ? (page === 0 && i === 0 ? "h1" : "h2") : "p";
        if (prev && tag === "p" && blocks.at(-1).tag === "p" &&
            prev.y - line.y < normal * 1.65 && line.x <= prev.x + normal * .8) {
          blocks.at(-1).text += " " + line.text.trim();
        } else blocks.push({ tag, text: line.text.trim() });
      }
      return blocks.map(({ tag, text }) => `<${tag}>${escape(text)}</${tag}>`).join("");
    }).join("");
  } finally {
    await task.destroy();
  }
}

async function readPost(filename, extension, registerImage) {
  const buffer = await fs.readFile(filename);
  if (extension === ".pdf") return { html: await pdfHtml(buffer), data: {}, documentTitle: true };
  if (extension === ".docx") {
    const result = await mammoth.convertToHtml({ buffer }, {
      styleMap: ["p[style-name='Title'] => h1:fresh"],
      convertImage: mammoth.images.imgElement(async image => {
        const ext = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" }[image.contentType];
        if (!ext) throw new Error("A Word image has an unsupported format; save it separately as JPG, PNG, or WebP.");
        return { src: registerImage(await image.readAsBuffer(), ext) };
      })
    });
    if (result.messages.length) throw new Error(result.messages.map(message => message.message).join(" "));
    return { html: result.value, data: {}, documentTitle: true };
  }
  const { content, data } = frontMatter(buffer);
  if (extension === ".mdx") await checkMdx(content);
  if (extension !== ".txt") return { html: markdown.render(content), data };
  if (!data.title && !/\r?\n[ \t]*\r?\n/.test(content.trim())) {
    throw new Error("Put the title on its own line, then leave a blank line before the article.");
  }
  return { html: data.title ? content.trim().split(/\r?\n[ \t]*\r?\n/).map(text => `<p>${escape(text)}</p>`).join("") : textHtml(content), data };
}

async function readGoodList(filename) {
  const text = new TextDecoder("utf-8", { fatal: true }).decode(await fs.readFile(filename)).trim();
  if (!text) return [];
  const chunks = text.split(/^##[ \t]+/m);
  if (chunks.shift()?.trim()) throw new Error("Start each good-list entry with ## followed by its text.");
  return chunks.map(chunk => {
    const [heading, ...lines] = chunk.split(/\r?\n/);
    const [, title, slug] = heading.trim().match(/^(.*?)(?:\s+\{#([a-z0-9-]+)\})?$/);
    const data = { title, slug };
    if (!title.trim()) throw new Error("A good-list entry is missing its text.");
    while (lines.length) {
      const match = lines[0].match(/^(Date|Photo|Alt):\s+(.+)$/i);
      if (!match) break;
      const keys = { date: "date", photo: "cover", alt: "coverAlt" };
      data[keys[match[1].toLowerCase()]] = match[2].trim();
      lines.shift();
    }
    return { data, html: markdown.render(lines.join("\n")) };
  });
}

module.exports = { readPost, readGoodList, extensions };
