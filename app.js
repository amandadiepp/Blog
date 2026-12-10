"use strict";

const main = document.querySelector("#main");
const nav = document.querySelector("#site-nav");
const menu = document.querySelector(".menu-toggle");
const dialog = document.querySelector("#site-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogBody = document.querySelector("#dialog-body");
const posts = [...blog.posts].sort((a, b) => b.date.localeCompare(a.date));
const labels = {
  home: "home", about: "the person behind the screen", diary: "the diary",
  kitchen: "in the kitchen", "work-in-progress": "work in progress", "consumption-diary": "consumption diary",
  "unfinished-list": "the unfinished list", guestbook: "the guestbook", photos: "life in pictures", archives: "the archives"
};
const sections = [
  { route: "diary", icon: "notebook", description: "some things i've been thinking about." },
  { route: "kitchen", icon: "strawberry", description: "from the counter, the market, and the good bowl." },
  { route: "work-in-progress", icon: "thread", description: "things i've made and things i'm still making." },
  { route: "consumption-diary", icon: "headphones", description: "things i've been reading, listening to, and reaching for." },
  { route: "unfinished-list", icon: "checklist", description: "a working list, not a deadline." },
  { route: "guestbook", icon: "envelope", description: "a small space to leave a note." }
];
const legacyRoutes = { creative: "work-in-progress", favorites: "consumption-diary" };
const guestbookKey = "dieply-online:guestbook";
const folders = [
  { title: "camera roll", route: "photos" },
  { title: "things i've made", route: "work-in-progress" },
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
  return Math.max(1, Math.ceil(post.body.join(" ").trim().split(/\s+/).length / 220)) + " min read";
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
          <div class="portrait-frame">${photo(blog.portrait, true)}</div>
          <figcaption class="hero-note">${doodle("arrow")} that's me, by the way.</figcaption>
        </figure>
      </div>
    </div></section>
  <div class="publication-strip"><span>an ongoing collection of miscellaneous things</span>${doodle("asterisk")}<span>always a work in progress</span></div>`;
}

function postCard(post, appearance = "") {
  return `<article class="post-card ${appearance}">
    <a href="${postUrl(post)}" class="post-image" tabindex="-1" aria-hidden="true">${photo(post)}</a>
    <div class="post-copy">
      <div class="post-meta"><span class="category">${safe(post.category)}</span>${day(post)}</div>
      <h3><a href="${postUrl(post)}">${safe(post.title)}</a></h3>
      <p>${safe(post.summary)}</p><span class="read-time">${readTime(post)}</span>
    </div>
  </article>`;
}

function latest() {
  const [lead, ...sidebar] = posts.slice(0, 3);
  return `<section class="latest wrap" aria-labelledby="latest-title">
    <div class="section-head">
      <h2 id="latest-title">recently <em>written</em></h2>
      <a class="text-link" href="#diary">all diary entries</a>
    </div>
    <div class="editorial-grid">
      ${lead ? postCard(lead, "lead-post") : "<p>No diary entries yet.</p>"}
      <div class="editorial-sidebar">${sidebar.map(post => postCard(post, "side-post")).join("")}</div>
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
  return sectionHeading("diary") +
    `<div class="wrap page-content diary-grid">${posts.map(post => postCard(post)).join("") || "<p>No diary entries yet.</p>"}</div>`;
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
  return sectionHeading("kitchen") +
    `<div class="wrap page-content project-list kitchen-list">${entries.map(post => postCard(post)).join("") || "<p>No kitchen entries yet.</p>"}</div>`;
}

function creative() {
  const projects = posts.filter(post => post.section === "work-in-progress" || post.category === "Making Things");
  return sectionHeading("work-in-progress") +
    `<div class="wrap page-content project-list">${projects.map(post => postCard(post)).join("") || "<p>No projects yet.</p>"}</div>`;
}

function unfinished() {
  return sectionHeading("unfinished-list") + `<div class="wrap page-content">
    <ul class="unfinished-paper">${blog.unfinished.map(item => `<li><span class="list-box" aria-hidden="true"></span><div>
      <h2>${safe(item.title)}</h2><p>${safe(item.note)}</p></div></li>`).join("")}</ul>
  </div>`;
}

function readGuestbook() {
  const entries = JSON.parse(localStorage.getItem(guestbookKey) || "[]");
  return Array.isArray(entries) ? entries.filter(note => typeof note?.name === "string" && typeof note.message === "string") : [];
}

function guestbookEntries(entries) {
  if (!entries.length) return "<p>No notes saved here yet.</p>";
  return `<ol class="guestbook-notes">${entries.map(note => `<li><h3>${safe(note.name)}</h3><p>${safe(note.message)}</p></li>`).join("")}</ol>`;
}

function guestbook() {
  let entries = [];
  try {
    entries = readGuestbook();
  } catch {
    // The form will report if browser storage is unavailable.
  }
  return sectionHeading("guestbook") + `<div class="wrap page-content guestbook-layout">
    <form class="guestbook-form" id="guestbook-form" aria-describedby="guestbook-help">
      <h2>leave a note</h2>
      <p id="guestbook-help">Notes stay in this browser. They aren’t public or sent to Amanda.</p>
      <label>Your name <input name="name" required maxlength="60" autocomplete="nickname"></label>
      <label>Your note <textarea name="message" required maxlength="500" rows="4"></textarea></label>
      <button class="button" type="submit">save note</button>
      <p class="guestbook-status" id="guestbook-status" role="status"></p>
    </form>
    <section class="guestbook-page-notes" aria-labelledby="guestbook-notes-title">
      <h2 id="guestbook-notes-title">notes in this browser</h2><div id="guestbook-entries">${guestbookEntries(entries)}</div>
    </section>
  </div>`;
}

function saveGuestbook(form) {
  const status = document.querySelector("#guestbook-status");
  const data = new FormData(form);
  const name = data.get("name").trim();
  const message = data.get("message").trim();
  if (!name || !message) {
    status.textContent = "Enter a name and a note before saving.";
    return;
  }
  let updated;
  try {
    updated = [{ name, message }, ...readGuestbook()];
    localStorage.setItem(guestbookKey, JSON.stringify(updated));
  } catch {
    status.textContent = "This browser couldn’t save your note. Nothing was published.";
    return;
  }
  form.reset();
  document.querySelector("#guestbook-entries").innerHTML = guestbookEntries(updated);
  status.textContent = "Note saved in this browser.";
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
  const other = posts.find(item => item.id !== post.id);
  const section = sections.find(item => item.route === post.section) || sections[0];
  return `<article class="wrap single-post">
    <a class="text-link" href="#${section.route}">${safe(labels[section.route])}</a>
    <header><div class="post-meta"><span class="category">${safe(post.category)}</span>${day(post)}<span class="read-time">${readTime(post)}</span></div>
    <h1>${safe(post.title)}</h1><p class="standfirst">${safe(post.summary)}</p><p class="sample-label">Sample entry</p></header>
    <figure>${photo(post, true)}</figure>
    <div class="post-prose">${paragraphs(post.body)}</div>
    ${other ? `<aside class="next-post"><p class="eyebrow">Keep reading</p><a href="${postUrl(other)}">${safe(other.title)}</a></aside>` : ""}
  </article>`;
}

function notFound() {
  return pageHeading("page not found", "nothing filed here.") +
    '<div class="wrap page-content"><a class="button button-dark" href="#home">Back to home</a></div>';
}

const routes = {
  home: () => hero() + latest() + contents() + directory(),
  about, diary, kitchen, "work-in-progress": creative, "consumption-diary": favorites,
  "unfinished-list": unfinished, guestbook, photos: gallery, archives
};

function renderRoute() {
  const [requestedRoute, encodedId] = (location.hash.slice(1) || "home").split("/");
  const route = Object.hasOwn(legacyRoutes, requestedRoute) ? legacyRoutes[requestedRoute] : requestedRoute;
  const post = route === "post" ? posts.find(entry => encodeURIComponent(entry.id) === encodedId) : undefined;
  const page = Object.hasOwn(routes, route) ? routes[route] : null;
  main.innerHTML = post ? article(post) : page ? page() : notFound();
  const title = post?.title || (page ? labels[route] : "Page not found");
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
  const entries = posts.map(post => ({ title: post.title, link: postUrl(post), detail: post.category, keywords: [post.summary, ...post.body].join(" ") }));
  const results = terms.length ? [...entries, ...searchablePages].filter(item => {
    const haystack = [item.title, item.detail, item.keywords].join(" ").toLowerCase();
    return terms.every(term => haystack.includes(term));
  }) : entries.slice(0, 3);
  const status = terms.length ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "Recent entries";
  matches.innerHTML = `<p class="search-status">${status}</p>` +
    (results.length ? `<ul class="file-list">${results.map(item => `<li><a href="${safe(item.link)}">${safe(item.title)}</a><small>${safe(item.detail)}</small></li>`).join("")}</ul>` :
      '<p>Nothing matched. Try a different search.</p>');
}

function openSearch() {
  closeMenu();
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
    const entries = folder.route === "work-in-progress"
      ? posts.filter(post => post.section === "work-in-progress" || post.category === "Making Things") : posts;
    items = `<ul class="file-list">${entries.slice(0, 3).map(post => `<li><a href="${postUrl(post)}">${safe(post.title)}</a><small>${day(post)}</small></li>`).join("")}</ul>`;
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

function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
  nav.classList.remove("nav-open");
}

menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("nav-open", open);
});
nav.addEventListener("click", event => {
  if (event.target.closest("a")?.hash === location.hash && menu.getAttribute("aria-expanded") === "true") menu.focus();
  if (event.target.closest("a")) closeMenu();
});
document.querySelector(".search-toggle").addEventListener("click", openSearch);
document.querySelector(".skip-link").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
document.addEventListener("click", event => {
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
    } else if (menu.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menu.focus();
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
});
main.addEventListener("reset", event => {
  if (event.target.id === "archive-filters") requestAnimationFrame(() => updateArchive(event.target));
});
main.addEventListener("submit", event => {
  if (event.target.id === "guestbook-form") {
    event.preventDefault();
    saveGuestbook(event.target);
  }
});
window.addEventListener("hashchange", () => {
  if (dialog.open) dialog.close();
  closeMenu();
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
