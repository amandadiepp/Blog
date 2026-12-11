# Publishing on dieply online

1. Write anywhere and save your article as Markdown, MDX, plain text, Word, or a text-based PDF. Keep private work in [drafts/](./drafts/).
2. Drop the finished file into [published/](./published/). The [Markdown template](./templates/post.md) is a starting point; fill it in and save under a new, unique filename.
3. Run `npm ci` once, then `npm run build` after changes. Open `../dist/index.html#diary` and check the result. Or run `npm run dev` to watch for changes; refresh the browser after it reports a successful build. The watch command does not start a server.

## Titles and metadata

- For Markdown and MDX, use a first-level heading (`# My title`) or a `title` in the YAML block. Without either, the filename supplies the title. MDX accepts Markdown content, not JavaScript, imports, or JSX components.
- For plain text, put the title on the first line, then leave a blank line before the body, or set the title in metadata. Save text files as UTF-8. For Word, use the Title style or Heading 1. For a PDF, use selectable text and a single-column layout; a clearly larger first heading can supply the title. Add explicit metadata when the document title is ambiguous.
- Markdown, MDX, and text accept a leading YAML block between lines containing `---`. For any format, including Word and PDF, you can put a JSON sidecar next to the article: `my-post.docx` → `my-post.meta.json`. Sidecar fields override inline fields.

```json
{
  "title": "My post title",
  "date": "2026-12-10",
  "category": "Personal",
  "tags": ["journaling", "internet"],
  "subtitle": "An optional subtitle",
  "cover": "cover.jpg",
  "coverAlt": "A description of the cover",
  "featured": true
}
```

All of these fields are optional. You can also set `slug`, `author`, `number`, `excerpt`, `section`, and `status`. The default author is Amanda Diep; the default category is Uncategorized. The newest date leads the homepage; `featured` breaks ties on the same date. If no excerpt is provided, the site uses up to 28 words from the first paragraph. Without a date, the first successful import date in UTC is recorded; it is not inferred from the writing.

Keep the original filename after publishing. Keep [the index](./.index.json) with the project: it preserves slugs, import dates, and entry numbers even if you remove an entry. For duplicate titles, give the new post a unique `slug`; two documents cannot use the same base filename. Invalid or unsupported files stop the build and name the problem, leaving the last successful preview in place.

## Images

Create a folder inside [images/](./images/) named for the post’s URL slug. Put JPG, PNG, WebP, or AVIF photographs there. Set `cover` to a filename in that folder, or include an inline photo in Markdown/MDX:

```md
![Describe the photograph](behind-the-scenes.jpg)
```

Word imports can also retain embedded JPG, PNG, and WebP images. PDFs import text only; use Markdown or Word if you want inline photographs. Export scanned, multi-column, or unusual PDFs as Markdown or Word if the text order is unreliable. Review converted layouts before deployment.

Only published content and the images it references are included in the generated site. Publish `dist/`, **not** this source folder. The importer never scans `drafts/`; entries marked `status: draft` in `published/` are also excluded, but keep private drafts in the ignored drafts folder rather than committing them.
