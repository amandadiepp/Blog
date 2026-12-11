# dieply online

A personal blog for Amanda Diep: part diary, part indie magazine, part retro desktop.

## Open the blog

Run `npm ci` with Node.js 24, then `npm run build`. Open `dist/index.html` in a modern browser. The build compiles the written collections and kitchen archive; the built site does not need a server.

## Update the site

- Edit [content.js](./content.js) to change the masthead, issue date, about page, favorites, photo gallery, and Internet Finds.
- Add new photos to [assets/](./assets/), then set `image`, `alt`, and the caption or title in the corresponding content entry. The homepage and About Me share Amanda’s headshot.
- Update `favoritesEdition` and the `favorites` list for each new edition. Use transparent PNGs to keep the cutout effect.

Some scrapbook imagery is starter material. The headshot is Amanda’s own photo.

## Publish a diary entry

Drop a finished article into [blog-posts/published/](./blog-posts/published/). Keep private work in [blog-posts/drafts/](./blog-posts/drafts/). See the [publishing guide](./blog-posts/README.md) for the supported formats, optional metadata, images, and templates.

Run `npm ci` once, then `npm run build` to generate the site feed. For ongoing work, `npm run dev` watches the published folder and images; refresh your browser after a successful rebuild.

## Add to the good list

Drop UTF-8 Markdown or text files in [good-list/entries/](./good-list/entries/). Use one `##` heading per thought; you can append as many entries as you like to one file.

```md
## Write your entry here {#my-entry}
Date: YYYY-MM-DD
Photo: your-photo.jpg
Alt: Describe the photo

An optional longer note goes here.
```

Only the heading is required. Put optional metadata directly below it, then leave a blank line before the note. Put the optional photograph in `good-list/images/my-entry/` (one subfolder per entry ID). An explicit ID like `{#my-entry}` lets you edit the heading without changing its number. Without one, the heading supplies the ID, so keep it unchanged. Keep [the good-list index](./good-list/.index.json) to preserve numbering across devices. The homepage shows up to three of the most recently added entries; dates are optional and are never filled in automatically.

## Add a rabbit hole

Create one folder per subject in [rabbit-holes/entries/](./rabbit-holes/entries/). Use [001-marvel/](./rabbit-holes/entries/001-marvel/) as the model: put one Markdown, MDX, TXT, Word, or text-based PDF post alongside its images, and reference images by filename. An optional matching metadata sidecar can go in the same folder. Older flat entries still work with images in `rabbit-holes/images/<slug>/`. Use the [diary metadata conventions](./blog-posts/README.md) and `tags` for related subjects. Keep the folder and post filenames stable, and keep [the rabbit-hole index](./rabbit-holes/.index.json) to preserve links and numbers. If no date is supplied, the first successful import date is used.

Run `npm run build` after adding either kind of entry, or leave `npm run dev` watching and refresh the preview. The retired list is preserved in [unpublished-archive/](./unpublished-archive/), which is not scanned or copied by the build.

## Add belongings to the junk drawer

1. Photograph the object from overhead, remove its background, and save it as a transparent PNG or WebP in [assets/junk-drawer/belongings/](./assets/junk-drawer/belongings/). Crop closely around the object so its position and size are easy to judge.
2. Add an entry to the empty list in [objects.js](./assets/junk-drawer/objects.js). For example:

   ```js
   {
     id: "keepsake",
     asset: "assets/junk-drawer/belongings/keepsake.webp",
     x: 38, y: 62, size: 23,
     rotation: -8, layer: 2,
     interactive: true,
     title: "A small keepsake",
     description: "A note about where I found it.",
     images: ["assets/junk-drawer/belongings/keepsake-detail.webp"],
     links: [{ label: "More about it", url: "https://example.com/" }]
   }
   ```

   - `x` and `y` set the center as percentages of the lined interior, from left and top. `size` is a percentage of the interior width; height follows the photo’s proportions.
   - `rotation` is in degrees. Use a higher `layer` to put one object above another; both default to 0.
   - Set `interactive: true` for a clickable close-up. Decorative objects are not clickable. The title, description, associated images, and links are optional; give each object its own `id`.
3. Reload the junk drawer to preview. If using the existing built preview, copy the updated configuration and new belongings into the matching asset locations under `dist/`.

## Pick up on another device

Open the same OneDrive-synced blog folder. Tell your AI: “Read [AGENTS.md](./AGENTS.md) and [AI-NOTES.md](./AI-NOTES.md), then pick up where we left off.” The notes carry project context, not entire chat histories. If you use a separate Git checkout instead, the notes travel with the branch after the changes are committed, pushed, and pulled.

## Preview and hosting

Run `npm run build` before publishing and host only `dist/`. Vercel uses [vercel.json](./vercel.json) to run the build. The production build regenerates the preview from the source and compiles the post and photograph feeds. Do not commit build output, dependencies, or private drafts.
