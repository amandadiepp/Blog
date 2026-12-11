# AI handoff notes

## Where things stand

- The photographic junk drawer uses retouched mid-open and overhead frames with no objects. The original closed photograph and animation timing are unchanged. The new belongings configuration is empty; tested lift, return, focus restoration, decoration, and reduced motion with temporary browser fixtures. Source and built preview both use the new drawer assets.

- The main navigation stays visible across the top and wraps on narrow screens. The previewed dieply online design is now the canonical source; the Node 24 production build compiles the post feeds and 44 visible kitchen photographs into `dist/`. The two retired kitchen numbers are still reserved, with their files kept locally.

- Published entries now live in [blog-posts/published/](./blog-posts/published/); see the [publishing guide](./blog-posts/README.md). Run `npm run build` or use `npm run dev` to watch for additions. The build emits only published HTML and referenced images, and the index preserves slugs, numbers, and import dates. Tested all five input formats, draft exclusion, stable numbering, and unsupported MDX errors with temporary fixtures.
- Navigation now includes the good list and the rabbit hole in place of the retired sections. The old list is preserved in [unpublished-archive/](./unpublished-archive/). The good list is still empty. The first rabbit-hole entry lives in [001-marvel/](./rabbit-holes/entries/001-marvel/) with its supplied cover. New rabbit-hole folders can hold one post plus images. Verified the production index, article, natural cover proportions, inline rankings, date, and reading time.
- Amanda’s headshot replaced the placeholder on the homepage and About Me; both locations were verified.
- Amanda’s first post is now Markdown with its original URL, number, date, and text. Verified the production homepage, diary, article, search, and archive after the migration. Other scrapbook imagery was left in place.

## Decisions to carry forward

- Keep the mix of personal diary, indie magazine, scrapbook, and early-2000s desktop. Avoid turning it into a professional portfolio or generic blog template.
- Keep editable site content in [content.js](./content.js) and site images and fonts local.

## Open work

Check the latest deployment in the hosting dashboard after pushing production changes.
