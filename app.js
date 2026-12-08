"use strict";

const main = document.querySelector("#main");
const nav = document.querySelector("#site-nav");
const menu = document.querySelector(".menu-toggle");
const dialog = document.querySelector("#site-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogBody = document.querySelector("#dialog-body");
const posts = [...blog.posts].sort((a, b) => b.date.localeCompare(a.date));
const labels = {
  home: "Home", about: "About Me", diary: "The Diary", favorites: "Current Favorites",
  creative: "Creative Corner", photos: "Photo Dump", archives: "Archives"
};
const folders = [
  { title: "My Camera Roll", route: "photos", tone: "yellow" },
  { title: "Things I’ve Made", route: "creative", tone: "pink" },
  { title: "Current Obsessions", route: "favorites", tone: "sage" },
  { title: "Brain Dump", route: "diary", tone: "cream" },
  { title: "Internet Finds", tone: "lilac" }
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
  return `<img src="${file(item.image)}" alt="${safe(item.alt)}" width="512" height="512" ${eager ? "" : 'loading="lazy"'}>`;
}

function sticker(name, className, eager = false) {
  return `<img class="${className}" src="${file(name + ".png")}" alt="" width="330" height="330" ${eager ? "" : 'loading="lazy"'}>`;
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
      <div class="hero-copy">
        <p class="eyebrow hero-kicker"><span aria-hidden="true">✷</span> THE PERSONAL WEBSITE OF ${safe(blog.author)}</p>
        <h1><span class="hero-script">Welcome to</span><span>my corner of</span><span>the internet<span class="hero-period">.</span></span></h1>
        <p class="hero-description">A digital diary, a scrapbook, and a little bit of everything.</p>
        <a class="button button-dark" href="#diary">Read the diary <span aria-hidden="true">✳</span></a>
      </div>
      <div class="hero-collage">
        <div class="collage-paper" aria-hidden="true"></div>
        ${sticker("disc", "sticker hero-disc", true)}
        <span class="hero-sparkle sparkle-one" aria-hidden="true">✦</span>
        <span class="hero-sparkle sparkle-two" aria-hidden="true">✧</span>
        <span class="hero-sparkle sparkle-three" aria-hidden="true">✷</span>
        <span class="hero-heart" aria-hidden="true">♡</span>
        <figure class="profile-window">
          <div class="profile-bar" aria-hidden="true"><span>▣ &nbsp; amanda.jpg</span><span class="profile-controls">– &nbsp; □ &nbsp; ×</span></div>
          ${photo(blog.portrait, true)}
          <figcaption>${safe(blog.portrait.caption)}</figcaption>
        </figure>
        ${sticker("bow", "sticker hero-bow", true)}
        ${sticker("phone", "sticker hero-phone", true)}
        <span class="pointer-sticker" aria-hidden="true"></span>
        <span class="hero-note"><span aria-hidden="true">↖</span> oh hey, that's me.</span>
      </div>
    </div>
  </section>
  <div class="ticker">
    <span class="visually-hidden">${safe(blog.ticker)}</span><div class="ticker-track" aria-hidden="true">
    ${Array.from({ length: 4 }, () => `<span>${safe(blog.ticker)} &nbsp; ✳ &nbsp;</span>`).join("")}
  </div><button class="ticker-control" type="button" aria-label="Pause welcome banner" aria-pressed="false"><span aria-hidden="true">Ⅱ</span></button></div>`;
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
      <div><p class="eyebrow"><span aria-hidden="true">✷</span> VOL. ${safe(blog.issue.number)} &nbsp; / &nbsp; ${safe(blog.issue.season)}</p><h2 id="latest-title">The latest <em>issue</em></h2></div>
      <a class="text-link" href="#diary">All diary entries <span aria-hidden="true">✦</span></a>
    </div>
    <div class="editorial-grid">
      ${lead ? postCard(lead, "lead-post") : "<p>No diary entries yet.</p>"}
      <div class="editorial-sidebar">${sidebar.map(post => postCard(post, "side-post")).join("")}</div>
    </div>
  </section>`;
}

function favorites(home = false) {
  const heading = home ? "h2" : "h1";
  return `<section class="favorites paper" aria-labelledby="favorites-title">
    <div class="wrap favorites-inner">
      <div class="favorites-heading">
        <p class="eyebrow">THE FAVORITES FILE &nbsp; / &nbsp; ${safe(blog.favoritesEdition)}</p>
        <${heading} id="favorites-title">Currently <em>obsessed with</em></${heading}>
      </div>
      <div class="favorites-grid">
        ${blog.favorites.map((item, index) => `<article class="favorite">
          <div class="favorite-art">
            <span class="favorite-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}.</span>
            <img src="${file(item.image)}" alt="" width="330" height="330" loading="lazy">
            <span class="favorite-note"><span aria-hidden="true">↖</span> ${safe(item.note)}</span><span class="favorite-spark" aria-hidden="true">✧</span>
          </div>
          <p class="eyebrow">${safe(item.category)}</p><h3>${safe(item.title)}</h3><p>${safe(item.review)}</p>
        </article>`).join("")}
      </div>
    </div>
  </section>`;
}

function desktop() {
  return `<section class="desktop-section paper">
    <div class="wrap">
      <div class="section-head desktop-heading">
        <div><h2>My little <em>digital desktop</em></h2><p>Open a folder and have a look around.</p></div>
        <span class="desktop-doodle" aria-hidden="true">✴</span>
      </div>
      <div class="desktop-window">
        <div class="desktop-bar"><span>▣ &nbsp; amanda’s desktop</span><span aria-hidden="true">– &nbsp; □ &nbsp; ×</span></div>
        <div class="desktop-wallpaper">
          ${folders.map((folder, index) => `<button type="button" class="folder-button" data-folder="${index}" aria-haspopup="dialog">
            <span class="folder-icon ${folder.tone}" aria-hidden="true"></span><span>${safe(folder.title)}</span>
          </button>`).join("")}
        </div>
        <div class="desktop-taskbar"><span>✿ &nbsp; ${folders.length} folders</span><time id="desktop-time"></time></div>
      </div>
    </div>
  </section>`;
}

function pageHeading(title, description, tone) {
  return `<header class="page-heading paper ${tone}"><div class="wrap">
    <h1>${safe(title)}<span aria-hidden="true"> ✦</span></h1><p>${safe(description)}</p>
  </div></header>`;
}

function diary() {
  return pageHeading("The Diary", "A digital archive of being a person.", "pink") +
    `<div class="wrap page-content diary-grid">${posts.map(post => postCard(post)).join("") || "<p>No diary entries yet.</p>"}</div>`;
}

function about() {
  return pageHeading("About Me", "A little bit of everything.", "pink") +
    `<div class="wrap page-content about-layout">
      <figure class="polaroid">${photo(blog.portrait)}<figcaption>${safe(blog.portrait.caption)}</figcaption></figure>
      <div class="letter"><h2>Hi, I’m Amanda.</h2>${paragraphs(blog.about)}<p class="signature">With love, Amanda</p></div>
    </div>`;
}

function creative() {
  const projects = posts.filter(post => post.category === "Making Things");
  return pageHeading("Creative Corner", "Things I make with my hands, usually on the kitchen table.", "sage") +
    `<div class="wrap page-content diary-grid">${projects.map(post => postCard(post)).join("") || "<p>No projects yet.</p>"}</div>`;
}

function gallery() {
  return pageHeading("Photo Dump", "A few frames that didn’t need a whole story.", "blue") +
    `<div class="wrap page-content gallery-grid">${blog.photos.map((item, index) => `<button type="button" class="polaroid" data-photo="${index}" aria-haspopup="dialog">${photo(item)}<span>${safe(item.title)}</span></button>`).join("") || "<p>No photos yet.</p>"}</div>`;
}

function archiveList(entries) {
  return entries.length ? `<ul class="archive-list">${entries.map(post => `<li>${day(post)}<a href="${postUrl(post)}">${safe(post.title)}</a><span class="category">${safe(post.category)}</span></li>`).join("")}</ul>` :
    '<p class="empty-state">No entries match these filters.</p>';
}

function archives() {
  const years = [...new Set(posts.map(post => post.date.slice(0, 4)))];
  const categories = [...new Set(posts.map(post => post.category))].sort();
  return pageHeading("Archives", "The old issues are all here.", "yellow") +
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
  return `<article class="wrap single-post">
    <a class="text-link" href="#diary">The Diary</a>
    <header><div class="post-meta"><span class="category">${safe(post.category)}</span>${day(post)}<span class="read-time">${readTime(post)}</span></div>
    <h1>${safe(post.title)}</h1><p class="standfirst">${safe(post.summary)}</p><p class="sample-label">Sample entry</p></header>
    <figure>${photo(post, true)}</figure>
    <div class="post-prose">${paragraphs(post.body)}</div>
    ${other ? `<aside class="next-post"><p class="eyebrow">Keep reading</p><a href="${postUrl(other)}">${safe(other.title)}</a></aside>` : ""}
  </article>`;
}

function notFound() {
  return pageHeading("Page not found", "This corner of the internet is empty.", "pink") +
    '<div class="wrap page-content"><a class="button button-dark" href="#home">Back to home</a></div>';
}

const routes = {
  home: () => hero() + latest() + favorites(true) + desktop(),
  about, diary, favorites, creative, photos: gallery, archives
};

function renderRoute() {
  const [route, encodedId] = (location.hash.slice(1) || "home").split("/");
  const post = route === "post" ? posts.find(entry => encodeURIComponent(entry.id) === encodedId) : undefined;
  const page = Object.hasOwn(routes, route) ? routes[route] : null;
  main.innerHTML = post ? article(post) : page ? page() : notFound();
  const title = post?.title || (page ? labels[route] : "Page not found");
  document.title = route === "home" ? blog.name : title + " · " + blog.name;
  for (const link of nav.querySelectorAll("a")) {
    if (link.hash === "#" + (post ? "diary" : route)) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  const time = document.querySelector("#desktop-time");
  if (time) time.textContent = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date());
}

function showDialog(title, content) {
  dialogTitle.textContent = title;
  dialogBody.innerHTML = content;
  if (!dialog.open) dialog.showModal();
}

const searchablePages = [
  { title: "About Me", link: "#about", detail: blog.author + " · About this blog", keywords: blog.about.join(" ") },
  { title: "The Diary", link: "#diary", detail: "All diary entries" },
  { title: "Current Favorites", link: "#favorites", detail: "The favorites file", keywords: blog.favorites.map(item => item.title + " " + item.review).join(" ") },
  { title: "Creative Corner", link: "#creative", detail: "Projects and things I make" },
  { title: "Photo Dump", link: "#photos", detail: "The camera roll", keywords: blog.photos.map(item => item.title).join(" ") },
  { title: "Archives", link: "#archives", detail: "Past entries by date and category" }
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
  } else if (folder.route === "favorites") {
    items = `<ul class="file-list">${blog.favorites.map(item => `<li><strong>${safe(item.title)}</strong><small>${safe(item.review)}</small></li>`).join("")}</ul>`;
  } else if (folder.route) {
    const entries = folder.route === "creative" ? posts.filter(post => post.category === "Making Things") : posts;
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
  const tickerControl = event.target.closest(".ticker-control");
  if (folder) openFolder(Number(folder.dataset.folder));
  if (thumbnail) showPhoto(Number(thumbnail.dataset.photo));
  if (step) stepPhoto(Number(step.dataset.photoStep), true);
  if (tickerControl) {
    const paused = tickerControl.getAttribute("aria-pressed") !== "true";
    tickerControl.setAttribute("aria-pressed", String(paused));
    tickerControl.firstElementChild.textContent = paused ? "▶" : "Ⅱ";
    tickerControl.closest(".ticker").classList.toggle("ticker-paused", paused);
  }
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
window.addEventListener("hashchange", () => {
  if (dialog.open) dialog.close();
  closeMenu();
  renderRoute();
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
document.querySelector("[data-brand-mark]").textContent = blog.wordmark;
document.querySelector("[data-brand-tag]").textContent = blog.wordmarkCaption;
document.querySelector(".wordmark").setAttribute("aria-label", blog.name + ", home");
document.querySelector("[data-site-name]").textContent = blog.name;
document.querySelector("[data-author]").textContent = blog.author;
document.querySelector("#footer-year").textContent = new Date().getFullYear();
renderRoute();
