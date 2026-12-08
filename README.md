# Amanda’s Internet Corner

A personal blog for Amanda Diep: part diary, part indie magazine, part retro desktop.

## Open the blog

Open [index.html](./index.html) in a modern browser. No install, server, or build step is required. The site uses local assets and hash links, so the pages work when opened directly.

## Update the site

- Edit [content.js](./content.js) to change the masthead, issue date, about page, diary entries, favorites, photo gallery, and Internet Finds.
- Add new photos to [assets/](./assets/), then set `image`, `alt`, and the caption or title in the corresponding content entry. The homepage and About Me share Amanda’s headshot.
- Give each new post a unique kebab-case `id`, use an ISO date such as `2026-05-24`, and add each paragraph as a string in `body`. The site sorts entries by date and updates reading times, search, and archive filters automatically.
- Update `favoritesEdition` and the `favorites` list for each new edition. Use transparent PNGs to keep the cutout effect.

Diary entries and other scrapbook imagery are starter material. The headshot is Amanda’s own photo.

## Pick up on another device

Open the same OneDrive-synced blog folder. Tell your AI: “Read [AGENTS.md](./AGENTS.md) and [AI-NOTES.md](./AI-NOTES.md), then pick up where we left off.” The notes carry project context, not entire chat histories. If you use a separate Git checkout instead, the notes travel with the branch after the changes are committed, pushed, and pulled.

## Preview and hosting

After a change, reload the site and check the affected pages. For static hosting, publish only the site files (`index.html`, `content.js`, `app.js`, `styles.css`, `fonts.css`, and `assets/`). Don’t include project notes or Git metadata in the deployed folder.
