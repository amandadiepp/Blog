"use strict";

window.mountJunkDrawer = function mountJunkDrawer(stage, items, renderDetails) {
  const find = selector => stage.querySelector(selector);
  const view = find(".drawer-view");
  const overhead = find(".drawer-overhead");
  const hotspots = find(".drawer-hotspots");
  const controls = find(".drawer-controls");
  const toggle = find(".drawer-toggle");
  const knob = find(".drawer-knob");
  const reduced = find(".drawer-reduced");
  const status = find(".drawer-status");
  const inspection = find(".drawer-inspection");
  const lifted = find(".drawer-lifted");
  const note = find(".drawer-find");
  const putBack = find(".drawer-return");
  const index = stage.nextElementSibling;
  const events = new AbortController();
  const { signal } = events;
  const byId = new Map();
  let pulled = null;
  let selected = null;
  let returning = false;
  let open = false;

  for (const item of items) {
    const object = document.createElement(item.interactive ? "button" : "div");
    object.className = "drawer-object";
    Object.assign(object.style, {
      left: item.x + "%", top: item.y + "%", width: item.size + "%",
      zIndex: item.layer ?? 0, rotate: (item.rotation ?? 0) + "deg"
    });
    const image = Object.assign(new Image(), { alt: "", src: item.asset, decoding: "async" });
    object.append(image);
    if (item.interactive) {
      object.type = "button";
      object.setAttribute("aria-label", "Inspect " + (item.title || item.id));
      object.addEventListener("click", () => examine(item, object, object), { signal });
      byId.set(item.id, { item, object });
    } else {
      object.setAttribute("aria-hidden", "true");
    }
    hotspots.append(object);
  }

  function setMotion() {
    stage.toggleAttribute("data-reduced", reduced.checked);
  }
  reduced.checked = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setMotion();
  reduced.addEventListener("change", setMotion, { signal });

  function setOpen(next, moveFocus = true) {
    if (selected) return;
    open = next;
    stage.toggleAttribute("data-open", open);
    stage.removeAttribute("data-pulling");
    stage.style.removeProperty("--drag");
    overhead.inert = !open;
    knob.hidden = open;
    toggle.textContent = open ? "close drawer" : "open drawer";
    toggle.setAttribute("aria-expanded", String(open));
    if (moveFocus) toggle.focus({ preventScroll: true });
  }

  function objectTransform(object, rotation) {
    const origin = object.getBoundingClientRect();
    const target = lifted.getBoundingClientRect();
    const x = origin.left + origin.width / 2 - (target.left + target.width / 2);
    const y = origin.top + origin.height / 2 - (target.top + target.height / 2);
    return `translate(${x}px, ${y}px) rotate(${rotation ?? 0}deg) scale(${object.offsetWidth / Math.max(1, target.width)})`;
  }

  async function examine(item, object, trigger) {
    if (!open || selected) return;
    selected = { item, object, trigger };
    lifted.src = item.asset;
    lifted.alt = item.title || item.id;
    note.innerHTML = renderDetails(item);
    note.hidden = !note.innerHTML;
    inspection.toggleAttribute("data-image-only", note.hidden);
    overhead.inert = true;
    toggle.disabled = true;
    await lifted.decode().catch(() => {});
    if (signal.aborted || selected?.object !== object) return;
    object.setAttribute("data-lifted", "");
    inspection.hidden = false;
    if (!reduced.checked && typeof lifted.animate === "function") {
      lifted.animate([{ transform: objectTransform(object, item.rotation) }, { transform: "none" }], {
        duration: 360, easing: "cubic-bezier(.19,.7,.25,1)"
      });
    }
    putBack.focus({ preventScroll: true });
  }

  function returnObject() {
    if (!selected || returning) return;
    const { trigger, object, item } = selected;
    const tidy = () => {
      if (signal.aborted) return;
      selected = null;
      returning = false;
      inspection.hidden = true;
      object.removeAttribute("data-lifted");
      overhead.inert = false;
      toggle.disabled = false;
      trigger.focus({ preventScroll: true });
    };
    if (inspection.hidden || reduced.checked || typeof lifted.animate !== "function") {
      tidy();
      return;
    }
    returning = true;
    lifted.getAnimations().forEach(animation => animation.cancel());
    const animation = lifted.animate([{ transform: "none" }, { transform: objectTransform(object, item.rotation) }], {
      duration: 290, easing: "ease", fill: "both"
    });
    animation.finished.then(tidy, tidy).finally(() => animation.cancel());
  }

  toggle.addEventListener("click", () => setOpen(!open), { signal });
  knob.addEventListener("click", () => { if (!pulled && !open) setOpen(true); }, { signal });
  knob.addEventListener("pointerdown", event => {
    if (open || event.button !== 0) return;
    pulled = { id: event.pointerId, x: event.clientX, y: event.clientY, distance: 0 };
    knob.setPointerCapture(event.pointerId);
  }, { signal });
  knob.addEventListener("pointermove", event => {
    if (event.pointerId !== pulled?.id) return;
    pulled.distance = Math.max(0, event.clientY - pulled.y, Math.abs(event.clientX - pulled.x) * .55);
    if (!reduced.checked && pulled.distance > 3) {
      stage.setAttribute("data-pulling", "");
      stage.style.setProperty("--drag", Math.min(68, pulled.distance) + "px");
    }
  }, { signal });
  knob.addEventListener("pointerup", event => {
    if (event.pointerId !== pulled?.id) return;
    pulled = null;
    setOpen(true);
  }, { signal });
  knob.addEventListener("pointercancel", () => { pulled = null; setOpen(false, false); }, { signal });
  putBack.addEventListener("click", returnObject, { signal });
  inspection.addEventListener("click", event => { if (event.target === inspection) returnObject(); }, { signal });
  stage.addEventListener("keydown", event => {
    if (event.key !== "Escape" || (!selected && !open)) return;
    event.preventDefault();
    if (selected) returnObject();
    else setOpen(false);
  }, { signal });
  index?.addEventListener("click", event => {
    const button = event.target.closest("[data-drawer-item]");
    if (!button || !open || selected) return;
    const entry = byId.get(button.dataset.drawerItem);
    if (!entry) return;
    event.stopPropagation();
    examine(entry.item, entry.object, button);
  }, { signal });

  Promise.all([...view.querySelectorAll(".drawer-front, .drawer-mid, .drawer-overhead > img")].map(image => image.decode()))
    .then(() => {
      if (signal.aborted) return;
      controls.hidden = knob.hidden = false;
      status.hidden = true;
    })
    .catch(() => {
      if (signal.aborted) return;
      stage.classList.add("drawer-unavailable");
      status.textContent = "The drawer photographs couldn’t load.";
      if (index) index.open = true;
    });

  return () => events.abort();
};
