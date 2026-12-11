"use strict";

const main = document.querySelector("#main");
const nav = document.querySelector("#site-nav");
const dialog = document.querySelector("#site-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogBody = document.querySelector("#dialog-body");
const kitchenDialog = document.querySelector("#kitchen-lightbox");
const kitchenArchive = window.kitchenArchive ?? [];
const kitchenCategories = [...new Set(kitchenArchive.flatMap(entry => entry.categories))].sort((a, b) => a.localeCompare(b));
let kitchenVisible = kitchenArchive;
let kitchenPhotoIndex = 0;
let kitchenSwipeStart = null;
const posts = [...(window.blogPosts ?? [])].sort((a, b) => b.date.localeCompare(a.date));
const featuredPost = posts[0];
const goodEntries = window.goodList ?? [];
const rabbitEntries = window.rabbitHoles ?? [];
const labels = {
  home: "home", about: "the person behind the screen", diary: "the diary",
  kitchen: "in the kitchen", "consumption-diary": "consumption diary", "good-list": "the good list",
  "rabbit-hole": "the rabbit hole", "junk-drawer": "the junk drawer", photos: "life in pictures", archives: "the archives"
};
const sections = [
  { route: "diary", icon: "notebook", description: "some things i've been thinking about." },
  { route: "kitchen", icon: "strawberry", description: "from the counter, the market, and the good bowl." },
  { route: "consumption-diary", icon: "headphones", description: "things i've been reading, listening to, and reaching for." },
  { route: "good-list", icon: "notes-flower", description: "an ongoing exercise in paying attention." },
  { route: "rabbit-hole", icon: "notes-search", description: "one thing led to another." },
  { route: "junk-drawer", icon: "envelope", description: "have a rummage." }
];
const legacyRoutes = { creative: "rabbit-hole", "work-in-progress": "rabbit-hole", "unfinished-list": "good-list", favorites: "consumption-diary", guestbook: "junk-drawer" };
const folders = [
  { title: "camera roll", route: "photos" },
  { title: "the rabbit hole", route: "rabbit-hole" },
  { title: "current obsessions", route: "consumption-diary" },
  { title: "brain dump", route: "diary" },
  { title: "internet finds" }
];
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
let activePhoto = null;

function safe(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function file(name) {
  return "assets/" + encodeURIComponent(name);
}

function photo(item, eager = false) {
  return `<img src="${file(item.image)}" alt="${safe(item.alt ?? "")}" width="512" height="512" ${eager ? "" : 'loading="lazy"'}>`;
}

function masthead() {
  return `${safe(blog.masthead[0])} <em>${safe(blog.masthead[1])}</em>`;
}

function doodle(name, extraClass = "") {
  return `<svg class="ink-doodle ${extraClass}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="#ink-${name}"></use></svg>`;
}

function readTime(post) {
  return post.readingMinutes + " min read";
}

function postCover(post, eager = false) {
  return `<img src="${safe(post.cover)}" alt="${safe(post.alt)}" ${eager ? "" : 'loading="lazy"'} decoding="async">`;
}

function day(post) {
  return `<time datetime="${safe(post.date)}">${dateFormat.format(new Date(post.date + "T00:00:00Z"))}</time>`;
}

function postUrl(post) {
  return "#post/" + encodeURIComponent(post.id);
}

function paragraphs(items) {
  return items.map(item => `<p>${safe(item)}</p>`).join("");
}

function hero() {
  return `<section class="hero paper">
    <div class="wrap hero-inner">
      <div class="hero-folio"><span>${safe(blog.wordmarkCaption)}</span><span>vol. ${safe(blog.issue.number)} <span aria-hidden="true">/</span> ${safe(blog.issue.season)}</span></div>
      ${doodle("flower", "cover-flower")}
      <h1>${masthead()}<span class="hero-period">.</span></h1>
      <div class="hero-spread">
        <div class="hero-copy">
          <p class="hero-tagline">${safe(blog.tagline)}</p>
          <p class="hero-description">${safe(blog.introduction)}</p>
          <div class="cover-links"><a class="text-link" href="#diary">read the diary</a><a class="text-link" href="#about">about me</a></div>
        </div>
        <figure class="cover-portrait">
          <div class="portrait-frame">${photo(blog.homePortrait ?? blog.portrait, true)}</div>
          <figcaption class="hero-note">${doodle("arrow")} that's me, by the way.</figcaption>
        </figure>
      </div>
    </div></section>
  <div class="publication-strip"><span>an ongoing collection of miscellaneous things</span>${doodle("asterisk")}<span>always a work in progress</span></div>`;
}

function postCard(post, appearance = "") {
  return `<article class="post-card ${appearance}${post.cover ? "" : " post-card--text"}">
    ${post.cover ? `<a href="${postUrl(post)}" class="post-image" tabindex="-1" aria-hidden="true">${postCover(post)}</a>` : ""}
    <div class="post-copy">
      <div class="post-meta"><span class="category">${safe(post.category)}</span><span>entry ${safe(post.number)}</span>${day(post)}</div>
      <h3><a href="${postUrl(post)}">${safe(post.title)}</a></h3>
      <p>${safe(post.summary)}</p><span class="read-time">${readTime(post)}</span>
    </div>
  </article>`;
}

function latest() {
  const lead = featuredPost ?? posts[0];
  const sidebar = posts.filter(post => post !== lead).slice(0, 2);
  return `<section class="latest wrap" aria-labelledby="latest-title">
    <div class="section-head">
      <h2 id="latest-title">recently <em>written</em></h2>
      <a class="text-link" href="#diary">all diary entries</a>
    </div>
    <div class="editorial-grid${sidebar.length ? "" : " editorial-grid--single"}">
      ${lead ? postCard(lead, "lead-post") : "<p>No diary entries yet.</p>"}
      ${sidebar.length ? `<div class="editorial-sidebar">${sidebar.map(post => postCard(post, "side-post")).join("")}</div>` : ""}
    </div>
  </section>`;
}

function favorites() {
  return sectionHeading("consumption-diary") + `<section class="favorites paper" aria-labelledby="favorites-title">
    <div class="wrap favorites-inner">
      <div class="favorites-heading">
        <p class="eyebrow">as of lately / ${safe(blog.favoritesEdition)}</p>
        <h2 id="favorites-title">things <em>i'm into</em></h2>
      </div>
      <div class="favorites-grid">
        ${blog.favorites.map((item, index) => `<article class="favorite">
          <div class="favorite-art">
            <span class="favorite-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}.</span>
            ${photo(item)}
            <span class="favorite-note">${safe(item.note)}</span>
          </div>
          <p class="eyebrow">${safe(item.category)}</p><h3>${safe(item.title)}</h3><p>${safe(item.review)}</p>
        </article>`).join("")}
      </div>
    </div>
  </section>`;
}

function contents() {
  return `<section class="contents paper" aria-labelledby="contents-title"><div class="wrap">
    <div class="section-head"><h2 id="contents-title">between <em>the pages</em></h2>${doodle("squiggle", "contents-flourish")}</div>
    <div class="contents-grid">
      ${sections.map(section => `<a class="contents-link" href="#${section.route}">
        ${doodle(section.icon)}<div><h3>${safe(labels[section.route])}</h3><p>${safe(section.description)}</p></div>
      </a>`).join("")}
    </div>
  </div></section>`;
}

function directory() {
  return `<section class="directory-section paper">
    <div class="wrap">
      <div class="section-head"><h2>back <em>pages</em></h2>${doodle("books", "contents-flourish")}</div>
      <div class="directory-grid">
        ${folders.map((folder, index) => `<button type="button" class="folder-button" data-folder="${index}" aria-haspopup="dialog">
          <span class="index-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span><span>${safe(folder.title)}</span>
        </button>`).join("")}
      </div>
    </div>
  </section>`;
}

function pageHeading(title, description, icon = "star") {
  return `<header class="page-heading paper heading-${icon}"><div class="wrap">
    <div class="page-heading-copy"><h1>${safe(title)}</h1><p>${safe(description)}</p></div>
    <div class="heading-illustration">${doodle(icon)}</div>
  </div></header>`;
}

function sectionHeading(route) {
  const section = sections.find(item => item.route === route);
  return pageHeading(labels[route], section.description, section.icon);
}

function diary() {
  const entries = featuredPost ? [featuredPost, ...posts.filter(post => post !== featuredPost)] : posts;
  return sectionHeading("diary") +
    `<div class="wrap page-content diary-grid">${entries.map(post => postCard(post, post === featuredPost ? "lead-post" : "")).join("") || "<p>No diary entries yet.</p>"}</div>`;
}

function about() {
  return pageHeading(labels.about, blog.wordmarkCaption, "flower") +
    `<div class="wrap page-content about-layout">
      <figure class="polaroid">${photo(blog.portrait)}<figcaption>${safe(blog.portrait.caption)}</figcaption></figure>
      <div class="letter">${paragraphs(blog.about)}<p class="signature">Amanda</p></div>
    </div>`;
}

function kitchen() {
  const entries = posts.filter(post => post.section === "kitchen");
  return `<header class="kitchen-cover paper"><div class="wrap">
    <div class="kitchen-letter">
      <div><p class="eyebrow">dieply online / the kitchen archives</p><h1>in the <em>kitchen</em>.</h1>
      <p class="kitchen-subtitle">photographic evidence that i cook.</p></div>
      <div class="kitchen-cover-ink" aria-hidden="true">${doodle("tomato")}${doodle("spoon")}${doodle("bowl")}${doodle("strawberry")}${doodle("utensils")}</div>
    </div>
  </div></header>
  <section class="wrap kitchen-sheet" aria-labelledby="contact-title">
    <div class="contact-heading"><div><h2 id="contact-title">the contact <em>sheet</em>.</h2>
      <p>an ongoing collection of homemade things.</p></div>
      <p class="contact-count">${kitchenArchive.length} ${kitchenArchive.length === 1 ? "photograph" : "photographs"} / an ongoing archive</p>
    </div>
    ${kitchenCategories.length ? `<label class="contact-filter">Category
      <select id="kitchen-category"><option value="">Everything</option>
      ${kitchenCategories.map(category => `<option>${safe(category)}</option>`).join("")}</select></label>` : ""}
    <div id="kitchen-sheet-grid">${kitchenPrints(kitchenArchive)}</div>
    <p class="contact-ending">${doodle("strawberry")}<span>to be continued, whenever i get hungry again.</span></p>
  </section>
  ${entries.length ? `<section class="wrap kitchen-written" aria-labelledby="kitchen-written-title">
    <h2 id="kitchen-written-title">from the kitchen notebook</h2>
    <ul>${entries.map(post => `<li><a href="${postUrl(post)}">${safe(post.title)}</a> ${day(post)}</li>`).join("")}</ul>
  </section>` : ""}`;
}

const kitchenCollections = [
  { id: "white-plate", title: "the white plate collection", icon: "plate-fork", numbers: [6, 38, 17, 42, 46, 39, 37] },
  { id: "green", title: "something green", icon: "sprig", numbers: [11, 19, 22, 15, 18, 27, 45] },
  { id: "sweeter", title: "the sweeter things", icon: "strawberry", numbers: [9, 14, 28, 29, 30, 32, 23, 33, 36] },
  { id: "steak", title: "steak night", icon: "steak", numbers: [43, 5, 2, 8, 20, 1, 44, 25, 4, 35] },
  { id: "other", title: "everything else", icon: "spoon", numbers: [3, 7, 12, 16, 13, 21, 24, 26, 40, 41, 10, 31, 34] }
];

function archiveNumber(entry) {
  return String(entry.number).padStart(3, "0");
}

function kitchenPrints(entries) {
  const remaining = new Map(entries.map(entry => [entry.number, entry]));
  const groups = kitchenCollections.map(collection => {
    const photos = [];
    for (const number of collection.numbers) {
      if (remaining.has(number)) {
        photos.push(remaining.get(number));
        remaining.delete(number);
      }
    }
    return { ...collection, photos };
  });
  groups.at(-1).photos.push(...remaining.values());
  const visibleGroups = groups.filter(group => group.photos.length);
  kitchenVisible = visibleGroups.flatMap(group => group.photos);
  if (!entries.length) return '<p class="contact-empty">The contact sheet is waiting for its first photographs.</p>';
  let index = 0;
  return `<nav class="contact-collections" aria-label="Kitchen collections">
    ${visibleGroups.map(group => `<button type="button" data-collection-jump="collection-${group.id}">${group.title}</button>`).join("")}
  </nav>${visibleGroups.map(group => `<section class="contact-collection" aria-labelledby="collection-${group.id}">
    <h3 id="collection-${group.id}" tabindex="-1">${doodle(group.icon)} ${group.title}</h3>
    <div class="contact-grid">${group.photos.map(entry => kitchenPrint(entry, index++)).join("")}</div>
  </section>`).join("")}`;
}

function kitchenPrint(entry, index) {
    const thumb = entry.thumbnails[0];
    const srcset = entry.thumbnails.map(image => `${image.src} ${image.width}w`).join(", ");
    const number = archiveNumber(entry);
    const label = entry.title || entry.alt;
    return `<figure class="contact-print">
      <button type="button" class="contact-image" data-kitchen-photo="${index}" aria-haspopup="dialog"
        aria-label="Open photograph ${number}${label ? `: ${safe(label)}` : ""}">
        <img src="${thumb.src}" srcset="${srcset}" sizes="(max-width: 540px) 46vw, (max-width: 900px) 30vw, (max-width: 1232px) 23vw, 270px"
          width="${thumb.width}" height="${thumb.height}" alt="${safe(entry.alt ?? entry.title ?? "")}" decoding="async" ${index < 4 ? "" : 'loading="lazy"'}>
      </button>
      <figcaption class="contact-caption"><span class="contact-number">${number}</span>
        ${entry.title ? `<span class="contact-title">${safe(entry.title)}</span>` : ""}
        ${entry.caption ? `<span class="contact-note">${safe(entry.caption)}</span>` : ""}
        ${entry.date ? `<time>${safe(entry.date)}</time>` : ""}
      </figcaption>
    </figure>`;
}

function kitchenRecipeLink(url) {
  if (!url || !/^(#post\/[\w%-]+|https?:\/\/[^\s]+)$/i.test(url)) return "";
  return `<a class="text-link" href="${safe(url)}">read the recipe</a>`;
}

function showKitchenPhoto(index) {
  const entry = kitchenVisible[index];
  if (!entry) return;
  kitchenPhotoIndex = index;
  const number = archiveNumber(entry);
  kitchenDialog.querySelector("#kitchen-lightbox-title").textContent = entry.title ? `${number} / ${entry.title}` : number;
  const recipe = kitchenRecipeLink(entry.recipe);
  const notes = entry.notes || entry.caption;
  kitchenDialog.querySelector("#kitchen-enlargement").innerHTML = `<figure>
    <img src="${safe(entry.src)}" width="${entry.width}" height="${entry.height}"
      alt="${safe(entry.alt ?? entry.title ?? "Kitchen photograph " + number)}" decoding="async" draggable="false">
    ${notes || entry.date || recipe ? `<figcaption>
      ${notes ? `<p>${safe(notes)}</p>` : ""}
      ${entry.date ? `<time>${safe(entry.date)}</time>` : ""}
      ${recipe}
    </figcaption>` : ""}
  </figure>`;
  for (const button of kitchenDialog.querySelectorAll("[data-kitchen-step]")) button.disabled = kitchenVisible.length < 2;
  kitchenDialog.scrollTop = 0;
  if (!kitchenDialog.open) kitchenDialog.showModal();
}

function stepKitchenPhoto(direction) {
  if (kitchenVisible.length > 1) showKitchenPhoto((kitchenPhotoIndex + direction + kitchenVisible.length) % kitchenVisible.length);
}

function goodListPreview() {
  return `<section class="wrap note-preview">
    <div class="note-preview-heading"><h2>the good list.</h2><a class="text-link" href="#good-list">read the good list</a></div>
    ${goodEntries.length ? `<ul>${goodEntries.slice(0, 3).map(entry => `<li><span>${safe(entry.number)}</span> ${safe(entry.title)}</li>`).join("")}</ul>` :
      "<p>Nothing on the list just yet.</p>"}
  </section>`;
}

function goodListPage() {
  const entries = goodEntries.length ? `<ul class="good-entries">${goodEntries.map(entry => `<li>
    <span class="eyebrow">${safe(entry.number)}</span><div><h2>${safe(entry.title)}</h2>
    ${entry.date ? day(entry) : ""}${entry.cover ? `<figure>${postCover(entry)}</figure>` : ""}
    ${entry.html ? `<div class="good-note">${entry.html}</div>` : ""}</div></li>`).join("")}</ul>` :
    '<p class="note-empty">Nothing on the list just yet.</p>';
  return `<section class="wrap notes-page"><div class="good-stationery">
    <header>${doodle("notes-flower")}<h1>the good list.</h1><p>an ongoing exercise in paying attention.</p></header>
    ${entries}<p class="good-ending">${doodle("notes-star")} there is always more to add.</p>
  </div></section>`;
}

function rabbitUrl(entry) {
  return "#rabbit-hole/" + encodeURIComponent(entry.id);
}

function rabbitHolePage() {
  return `<section class="wrap notes-page"><header class="rabbit-masthead">
    <div><h1>the rabbit hole.</h1><p>one thing led to another.</p></div>
    <div class="rabbit-doodles">${doodle("notes-search")}${doodle("notes-question")}${doodle("notes-pencil")}</div>
  </header>
  ${rabbitEntries.length ? `<ol class="rabbit-index">${rabbitEntries.map(entry => `<li>
    <div class="rabbit-folio"><span>down the rabbit hole, no. ${safe(entry.number)}.</span>${day(entry)}</div>
    <div class="rabbit-cutting"><h2><a href="${rabbitUrl(entry)}">${safe(entry.title)} ${doodle("notes-arrow")}</a></h2>
    ${entry.summary ? `<p>${safe(entry.summary)}</p>` : ""}
    ${entry.cover ? `<figure>${postCover(entry)}</figure>` : ""}</div>
  </li>`).join("")}</ol>` : '<p class="rabbit-empty">Nothing filed here yet.</p>'}</section>`;
}

function rabbitEntry(entry) {
  return `<article class="wrap single-post rabbit-entry">
    <header class="rabbit-masthead"><div><p class="eyebrow">down the rabbit hole, no. ${safe(entry.number)}.</p>
    <h1>${safe(entry.title)}</h1>${entry.subtitle ? `<p>${safe(entry.subtitle)}</p>` : ""}
    <div class="post-meta rabbit-byline"><span>by ${safe(entry.author)}</span>${day(entry)}<span>${readTime(entry)}</span></div>
    </div>${doodle("notes-book")}</header>
    ${entry.cover ? `<figure>${postCover(entry, true)}</figure>` : ""}
    <div class="post-prose">${entry.html}</div>
    ${entry.tags.length ? `<p class="rabbit-related">related subjects: ${entry.tags.map(safe).join(", ")}</p>` : ""}
    <p class="rabbit-return"><a class="text-link" href="#rabbit-hole">back up the rabbit hole</a></p>
  </article>`;
}

function junkDrawer() {
  return `<section class="wrap junk-drawer">
    <header><h1>the junk <em>drawer</em>.</h1><p>have a rummage.</p></header>
    <div class="drawer-stage" aria-label="Interactive photographed desk drawer">
      <div class="drawer-view">
        <img class="drawer-front" src="assets/junk-drawer/views/closed.webp" alt="" width="1086" height="722">
        <img class="drawer-fascia" src="assets/junk-drawer/layers/fascia.webp" alt="" width="974" height="455">
        <img class="drawer-mid" src="assets/junk-drawer/views/partly-open-empty.webp" alt="" width="1086" height="723">
        <div class="drawer-overhead" inert>
          <img src="assets/junk-drawer/views/overhead-empty.webp" alt="An empty wooden drawer lined with red and cream gingham." width="1448" height="1086">
          <div class="drawer-hotspots"></div>
        </div>
        <button type="button" class="drawer-knob" aria-label="Pull drawer open" hidden></button>
        <div class="drawer-inspection" role="region" aria-label="Object close-up" hidden>
          <img class="drawer-lifted" alt=""><div class="drawer-find"></div>
          <button type="button" class="button drawer-return">put it back</button>
        </div>
      </div>
      <p class="drawer-status" role="status">loading the drawer…</p>
      <div class="drawer-controls" hidden>
        <button class="button drawer-toggle" type="button" aria-expanded="false">open drawer</button>
        <label><input class="drawer-reduced" type="checkbox"> reduced motion</label>
      </div>
    </div>
    ${drawerItems.some(item => item.interactive) ? `<details class="drawer-index">
      <summary>browse the objects as text</summary>
      <ul>${drawerItems.filter(item => item.interactive).map(item => `<li><button type="button" data-drawer-item="${safe(item.id)}">${safe(item.title || item.id)}</button></li>`).join("")}</ul>
    </details>` : ""}
  </section>`;
}

const drawerItems = window.drawerContents ?? [];
let drawerBundle;
let unmountDrawer;

function drawerDetails(item) {
  const pictures = (item.images ?? []).map(src => `<img src="${safe(src)}" alt="${safe(item.title || item.id)}" loading="lazy">`).join("");
  const links = (item.links ?? []).filter(link => /^https?:\/\//i.test(link.url)).map(link =>
    `<a href="${safe(link.url)}">${safe(link.label)}</a>`).join(" ");
  const title = item.title ? `<h2>${safe(item.title)}</h2>` : "";
  const description = item.description ? `<p>${safe(item.description)}</p>` : "";
  return title || description || pictures || links ? `<div class="drawer-reading">${title}${description}${pictures}${links}</div>` : "";
}

async function loadDrawer(stage) {
  try {
    drawerBundle ??= new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "assets/junk-drawer/interaction.js";
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    await drawerBundle;
    if (stage.isConnected) unmountDrawer = window.mountJunkDrawer(stage, drawerItems, drawerDetails);
  } catch {
    if (!stage.isConnected) return;
    stage.classList.add("drawer-unavailable");
    stage.querySelector(".drawer-status").textContent = "The interactive drawer couldn’t load. Its contents are listed below.";
    const index = stage.nextElementSibling;
    if (index) index.open = true;
  }
}

function gallery() {
  return pageHeading(labels.photos, "a few frames that didn’t need a whole story.", "pencil") +
    `<div class="wrap page-content gallery-grid">${blog.photos.map((item, index) => `<button type="button" class="polaroid" data-photo="${index}" aria-haspopup="dialog">${photo(item)}<span>${safe(item.title)}</span></button>`).join("") || "<p>No photos yet.</p>"}</div>`;
}

function archiveList(entries) {
  return entries.length ? `<ul class="archive-list">${entries.map(post => `<li>${day(post)}<a href="${postUrl(post)}">${safe(post.title)}</a><span class="category">${safe(post.category)}</span></li>`).join("")}</ul>` :
    '<p class="empty-state">No entries match these filters.</p>';
}

function archives() {
  const years = [...new Set(posts.map(post => post.date.slice(0, 4)))];
  const categories = [...new Set(posts.map(post => post.category))].sort();
  return pageHeading(labels.archives, "past entries, by year and category.", "books") +
    `<div class="wrap page-content archive-page">
      <form class="archive-filters" id="archive-filters">
        <label>Year <select name="year"><option value="">All years</option>${years.map(year => `<option>${safe(year)}</option>`).join("")}</select></label>
        <label>Category <select name="category"><option value="">All categories</option>${categories.map(category => `<option>${safe(category)}</option>`).join("")}</select></label>
        <button class="button button-light" type="reset">Reset filters</button>
      </form>
      <div id="archive-results" aria-live="polite">${archiveList(posts)}</div>
    </div>`;
}

function article(post) {
  return `<article class="wrap single-post">
    <a class="text-link" href="#diary">back to the diary</a>
    <header class="entry-heading"><div class="post-meta"><span class="category">${safe(post.category)}</span><span>entry ${safe(post.number)}</span></div>
    <h1>${safe(post.title)}</h1>
    ${post.subtitle ? `<p class="standfirst">${safe(post.subtitle)}</p>` : ""}
    <div class="post-meta"><span>by ${safe(post.author)}</span>${day(post)}<span class="read-time">${readTime(post)}</span></div></header>
    ${post.cover ? `<figure>${postCover(post, true)}</figure>` : ""}
    <div class="post-prose">${post.html}</div>
    <div class="entry-end" aria-hidden="true">${doodle("asterisk")}</div>
  </article>`;
}

function notFound() {
  return pageHeading("page not found", "nothing filed here.") +
    '<div class="wrap page-content"><a class="button button-dark" href="#home">Back to home</a></div>';
}

const routes = {
  home: () => hero() + latest() + goodListPreview() + contents() + directory(),
  about, diary, kitchen, "consumption-diary": favorites, "good-list": goodListPage,
  "rabbit-hole": rabbitHolePage, "junk-drawer": junkDrawer, photos: gallery, archives
};

function renderRoute() {
  unmountDrawer?.();
  unmountDrawer = undefined;
  const [requestedRoute, encodedId] = (location.hash.slice(1) || "home").split("/");
  const route = Object.hasOwn(legacyRoutes, requestedRoute) ? legacyRoutes[requestedRoute] : requestedRoute;
  const post = route === "post" ? posts.find(entry => encodeURIComponent(entry.id) === encodedId) : undefined;
  const research = route === "rabbit-hole" && encodedId ? rabbitEntries.find(entry => encodeURIComponent(entry.id) === encodedId) : undefined;
  const page = !encodedId && Object.hasOwn(routes, route) ? routes[route] : null;
  main.innerHTML = post ? article(post) : research ? rabbitEntry(research) : page ? page() : notFound();
  if (page && route === "junk-drawer") loadDrawer(main.querySelector(".drawer-stage"));
  const title = post?.title || research?.title || (page ? labels[route] : "Page not found");
  document.title = route === "home" ? blog.name : title + " · " + blog.name;
  const activeSection = post ? sections.find(item => item.route === post.section)?.route || "diary" : route;
  for (const link of nav.querySelectorAll("a")) {
    if (link.hash === "#" + activeSection) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

function showDialog(title, content) {
  dialogTitle.textContent = title;
  dialogBody.innerHTML = content;
  if (!dialog.open) dialog.showModal();
}

const searchablePages = [
  { title: labels.about, link: "#about", detail: blog.author + " · About this blog", keywords: blog.about.join(" ") },
  ...sections.map(section => ({
    title: labels[section.route], link: "#" + section.route, detail: section.description,
    keywords: section.route === "consumption-diary" ? "current favorites " + blog.favorites.map(item => item.title + " " + item.review).join(" ") : ""
  })),
  { title: labels.photos, link: "#photos", detail: "Photo dump · The camera roll", keywords: blog.photos.map(item => item.title).join(" ") },
  { title: labels.archives, link: "#archives", detail: "Past entries by date and category" }
];

function updateSearch() {
  const matches = document.querySelector("#search-results");
  const terms = document.querySelector("#search-input").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const entries = posts.map(post => ({ title: post.title, link: postUrl(post), detail: post.category, keywords: [post.summary, post.subtitle, post.bodyText, ...post.tags].join(" ") }));
  const research = rabbitEntries.map(entry => ({ title: entry.title, link: rabbitUrl(entry), detail: labels["rabbit-hole"], keywords: [entry.summary, entry.bodyText, ...entry.tags].join(" ") }));
  const results = terms.length ? [...entries, ...research, ...searchablePages].filter(item => {
    const haystack = [item.title, item.detail, item.keywords].join(" ").toLowerCase();
    return terms.every(term => haystack.includes(term));
  }) : entries.slice(0, 3);
  const status = terms.length ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "Recent entries";
  matches.innerHTML = `<p class="search-status">${status}</p>` +
    (results.length ? `<ul class="file-list">${results.map(item => `<li><a href="${safe(item.link)}">${safe(item.title)}</a><small>${safe(item.detail)}</small></li>`).join("")}</ul>` :
      '<p>Nothing matched. Try a different search.</p>');
}

function openSearch() {
  showDialog("Search the site", `<label for="search-input">Search posts and pages</label>
    <input id="search-input" type="search" placeholder="Try ‘matcha’ or ‘photos’" autocomplete="off">
    <div id="search-results" aria-live="polite"></div>`);
  const input = document.querySelector("#search-input");
  input.addEventListener("input", updateSearch);
  input.focus();
  updateSearch();
}

function showPhoto(index) {
  const item = blog.photos[index];
  if (!item) return;
  const focusWasInsideContent = dialogBody.contains(document.activeElement);
  activePhoto = index;
  showDialog(item.title, `<figure class="lightbox-photo">${photo(item, true)}</figure>
    <div class="lightbox-controls"><button type="button" class="button button-light" data-photo-step="-1">Previous</button>
    <span aria-live="polite">${index + 1} / ${blog.photos.length}</span>
    <button type="button" class="button button-light" data-photo-step="1">Next</button></div>`);
  if (focusWasInsideContent) dialog.querySelector(".window-close").focus();
}

function stepPhoto(direction, moveFocus = false) {
  showPhoto((activePhoto + direction + blog.photos.length) % blog.photos.length);
  if (moveFocus) dialogBody.querySelector(`[data-photo-step="${direction}"]`).focus();
}

function openFolder(index) {
  const folder = folders[index];
  let items;
  if (folder.route === "photos") {
    items = `<div class="folder-thumbnails">${blog.photos.slice(0, 3).map((item, i) => `<button type="button" data-photo="${i}" aria-label="View ${safe(item.title)}">${photo(item)}</button>`).join("")}</div>`;
  } else if (folder.route === "consumption-diary") {
    items = `<ul class="file-list">${blog.favorites.map(item => `<li><strong>${safe(item.title)}</strong><small>${safe(item.review)}</small></li>`).join("")}</ul>`;
  } else if (folder.route) {
    const research = folder.route === "rabbit-hole";
    const entries = research ? rabbitEntries : posts;
    items = entries.length ? `<ul class="file-list">${entries.slice(0, 3).map(post => `<li><a href="${research ? rabbitUrl(post) : postUrl(post)}">${safe(post.title)}</a><small>${day(post)}</small></li>`).join("")}</ul>` : "<p>Nothing filed here yet.</p>";
  } else {
    items = `<ul class="file-list">${blog.finds.map(item => `<li><a href="${safe(item.url)}" target="_blank" rel="noopener noreferrer">${safe(item.title)}</a><small>${safe(item.note)}</small></li>`).join("")}</ul>`;
  }
  showDialog(folder.title, items + (folder.route ? `<a class="button button-dark folder-link" href="#${folder.route}">Open ${safe(labels[folder.route])}</a>` : ""));
}

function updateArchive(form) {
  const { year, category } = Object.fromEntries(new FormData(form));
  const entries = posts.filter(post => (!year || post.date.startsWith(year)) && (!category || post.category === category));
  document.querySelector("#archive-results").innerHTML = archiveList(entries);
}

document.querySelector(".search-toggle").addEventListener("click", openSearch);
document.querySelector(".skip-link").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
document.addEventListener("click", event => {
  const drawerItem = event.target.closest("[data-drawer-item]");
  if (drawerItem) {
    const item = drawerItems.find(item => item.id === drawerItem.dataset.drawerItem);
    if (item) showDialog(item.title || item.id, drawerDetails(item));
  }
  const jump = event.target.closest("[data-collection-jump]");
  if (jump) {
    const heading = document.getElementById(jump.dataset.collectionJump);
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
  }
  const print = event.target.closest("[data-kitchen-photo]");
  if (print) showKitchenPhoto(Number(print.dataset.kitchenPhoto));
  const folder = event.target.closest("[data-folder]");
  const thumbnail = event.target.closest("[data-photo]");
  const step = event.target.closest("[data-photo-step]");
  if (folder) openFolder(Number(folder.dataset.folder));
  if (thumbnail) showPhoto(Number(thumbnail.dataset.photo));
  if (step) stepPhoto(Number(step.dataset.photoStep), true);
  if (dialog.open && event.target.closest('#site-dialog a[href^="#"]')) dialog.close();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (dialog.open) {
      event.preventDefault();
      dialog.close();
    }
  }
  if (dialog.open && activePhoto !== null && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
    stepPhoto(event.key === "ArrowLeft" ? -1 : 1, dialogBody.contains(document.activeElement));
  }
});
dialog.addEventListener("close", () => { activePhoto = null; });
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
main.addEventListener("change", event => {
  if (event.target.form?.id === "archive-filters") updateArchive(event.target.form);
  if (event.target.id === "kitchen-category") {
    const category = event.target.value;
    const entries = category ? kitchenArchive.filter(entry => entry.categories.includes(category)) : kitchenArchive;
    document.querySelector("#kitchen-sheet-grid").innerHTML = kitchenPrints(entries);
  }
});
main.addEventListener("reset", event => {
  if (event.target.id === "archive-filters") requestAnimationFrame(() => updateArchive(event.target));
});
kitchenDialog.addEventListener("click", event => {
  if (event.target === kitchenDialog || event.target.closest('a[href^="#post/"]')) kitchenDialog.close();
  const step = event.target.closest("[data-kitchen-step]");
  if (step) stepKitchenPhoto(Number(step.dataset.kitchenStep));
});
kitchenDialog.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    event.preventDefault();
    kitchenDialog.close();
  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    stepKitchenPhoto(event.key === "ArrowLeft" ? -1 : 1);
  }
});
kitchenDialog.addEventListener("pointerdown", event => {
  if (event.pointerType === "touch" && event.target.matches("#kitchen-enlargement img")) {
    kitchenSwipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }
});
kitchenDialog.addEventListener("pointercancel", () => { kitchenSwipeStart = null; });
kitchenDialog.addEventListener("close", () => { kitchenSwipeStart = null; });
kitchenDialog.addEventListener("pointerup", event => {
  if (event.pointerId !== kitchenSwipeStart?.id) return;
  const x = event.clientX - kitchenSwipeStart.x;
  const y = event.clientY - kitchenSwipeStart.y;
  kitchenSwipeStart = null;
  if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.4) stepKitchenPhoto(x < 0 ? 1 : -1);
});
window.addEventListener("hashchange", () => {
  if (dialog.open) dialog.close();
  if (kitchenDialog.open) kitchenDialog.close();
  renderRoute();
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
document.querySelector("[data-brand-mark]").innerHTML = masthead();
document.querySelector("[data-brand-tag]").textContent = blog.wordmarkCaption;
document.querySelector(".wordmark").setAttribute("aria-label", blog.name + ", home");
document.querySelector("[data-site-name]").textContent = blog.name;
document.querySelector("[data-author]").textContent = blog.author;
document.querySelector("#footer-year").textContent = new Date().getFullYear();
renderRoute();
