"use strict";
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const money = (x) =>
  x === null
    ? "Consultar"
    : new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0,
      }).format(x);
const thumb = (apart, index = 0) =>
  "assets/fotos/" + apart.id + "-" + apart.photos[index] + ".webp";
const booking = $("#booking-form"),
  quick = $("#quick-form"),
  modalForm = $("#modal-form"),
  dialog = $("#apart-dialog");
const filters = $$(".filter");
// The same header changes size in place so the document never jumps on scroll.
const siteHeader = $("#header");
function updateHeader() {
  const scrolled = window.scrollY > 0;
  siteHeader.classList.toggle("is-home", !scrolled);
  siteHeader.classList.toggle("is-scrolled", scrolled);
}
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });
window.addEventListener("pageshow", updateHeader);
// Home slideshow: one timer, accessible manual selection and pause, no motion by default for reduced-motion users.
function setupHeroSlideshow() {
  const slides = $$(".hero-slide"),
    controls = $(".hero-slider-controls");
  if (slides.length < 2 || !controls) return;
  const dots = $$(".hero-dot", controls),
    toggle = $(".hero-toggle", controls),
    symbol = $(".hero-toggle-symbol", toggle);
  const title = $("#hero-photo-title"),
    subtitle = $("#hero-photo-subtitle");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const interval = 6000;
  let current = 0,
    paused = reduced.matches,
    visible = true,
    timer = null;
  function stopTimer() {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  }
  function updateToggle() {
    const label = paused ? "Reproducir presentación" : "Pausar presentación";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    symbol.textContent = paused ? "▶" : "Ⅱ";
  }
  function schedule() {
    stopTimer();
    if (!paused && visible && !document.hidden)
      timer = window.setTimeout(() => {
        show(current + 1);
        schedule();
      }, interval);
  }
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) =>
      slide.classList.toggle("is-active", i === current),
    );
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === current);
      dot.setAttribute("aria-pressed", String(i === current));
    });
    title.textContent = slides[current].dataset.title;
    subtitle.textContent = slides[current].dataset.subtitle;
  }
  controls.hidden = false;
  dots.forEach((dot, i) =>
    dot.addEventListener("click", () => {
      show(i);
      schedule();
    }),
  );
  toggle.addEventListener("click", () => {
    paused = !paused;
    updateToggle();
    schedule();
  });
  controls.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      show(current + (e.key === "ArrowRight" ? 1 : -1));
      dots[current].focus();
      schedule();
    }
  });
  document.addEventListener("visibilitychange", schedule);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        schedule();
      },
      { threshold: 0.1 },
    );
    observer.observe($("#home"));
  }
  if (reduced.addEventListener)
    reduced.addEventListener("change", () => {
      if (reduced.matches) {
        paused = true;
        updateToggle();
        schedule();
      }
    });
  updateToggle();
  show(0);
  schedule();
}
setupHeroSlideshow();
const icon = (name) =>
  `<img class="site-icon" src="assets/icons8/${name}.png" alt="" aria-hidden="true" width="100" height="100">`;
let activeFilter = "all",
  apartIndex = 0,
  photoIndex = 0,
  lastFocused = null;
const today = new Date();
const dateString = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const nextDate = (s) => {
  const d = new Date(s + "T12:00:00");
  d.setDate(d.getDate() + 1);
  return dateString(d);
};
const getApart = (id) => APARTS.find((a) => a.id === id);
function renderCards() {
  const shown = APARTS.filter(
    (a) =>
      activeFilter === "all" ||
      (activeFilter === "accessible"
        ? a.accessible
        : a.capacity === Number(activeFilter)),
  );
  $("#apart-grid").innerHTML = shown
    .map(
      (a) => `<article class="apart-card">
 <div class="apart-photo"><img src="${thumb(a)}" alt="${a.name}, Costa del Faro" loading="lazy"><span class="apart-view">${a.view}</span></div>
 <div class="apart-card-content"><h3>${a.name}</h3><div class="apart-meta"><span>${icon("conference")}Hasta ${a.capacity} huéspedes</span><span>${icon("bed")}${a.rooms}</span><span>${icon("wifi")}Wi-Fi</span><span>${icon("kitchen")}Kitchenette</span></div><p>${a.description}</p>
 <div class="apart-card-bottom"><div class="apart-price"><small>Por noche</small><strong>${money(a.price)}</strong></div><button class="details-button" type="button" data-details="${a.id}">Ver detalles y reservar <span aria-hidden="true">›</span></button></div></div></article>`,
    )
    .join("");
}
filters.forEach((b) =>
  b.addEventListener("click", () => {
    activeFilter = b.dataset.filter;
    filters.forEach((x) => {
      x.classList.toggle("selected", x === b);
      x.setAttribute("aria-pressed", String(x === b));
    });
    renderCards();
  }),
);
filters.forEach((x) =>
  x.setAttribute("aria-pressed", String(x.classList.contains("selected"))),
);
renderCards();
$("#rate-list").innerHTML = APARTS.map(
  (a) =>
    `<div class="rate-row"><div><strong>${a.name}</strong><small>Hasta ${a.capacity} personas · ${a.view}</small></div><button type="button" data-book="${a.id}" aria-label="Consultar tarifa de ${a.name}">${money(a.price)}</button></div>`,
).join("");
const apartSelect = $(".apart-select");
function updateApartOptions() {
  const count = Number(booking.elements.huespedes.value);
  const current = apartSelect.value;
  apartSelect.innerHTML =
    '<option value="Sin preferencia">Sin preferencia</option>' +
    APARTS.filter((a) => a.capacity >= count)
      .map(
        (a) =>
          `<option value="${a.id}">${a.name} · hasta ${a.capacity}</option>`,
      )
      .join("");
  if ([...apartSelect.options].some((x) => x.value === current))
    apartSelect.value = current;
  updateSummary(booking);
}
function configureDates(form) {
  const start = form.elements.entrada,
    end = form.elements.salida;
  if (!start || !end) return;
  start.min = dateString(today);
  end.min = nextDate(dateString(today));
  function update() {
    end.min = start.value ? nextDate(start.value) : nextDate(dateString(today));
    if (end.value && end.value < end.min) end.value = "";
    end.setCustomValidity(
      start.value && end.value && end.value <= start.value
        ? "La salida debe ser posterior a la llegada."
        : "",
    );
    if (form.classList.contains("reservation")) updateSummary(form);
  }
  start.addEventListener("input", update);
  end.addEventListener("input", update);
  update();
}
function updateSummary(form) {
  const el = $(".booking-summary", form);
  if (!el) return;
  const { entrada, salida, apart } = form.elements;
  if (!entrada.value || !salida.value) {
    el.textContent = "Elegí las fechas para calcular las noches.";
    return;
  }
  const nights = Math.round(
    (Date.parse(salida.value) - Date.parse(entrada.value)) / 86400000,
  );
  if (nights <= 0) {
    el.textContent = "La salida debe ser posterior a la llegada.";
    return;
  }
  const a = getApart(apart.value);
  el.textContent =
    nights +
    (nights === 1 ? " noche" : " noches") +
    (a && a.price !== null
      ? " · Estimación " + money(a.price * nights)
      : " · Tarifa a confirmar");
}
[booking, quick, modalForm].forEach(configureDates);
booking.elements.huespedes.addEventListener("change", updateApartOptions);
apartSelect.addEventListener("change", () => updateSummary(booking));
updateApartOptions();
function setBooking(apart, dates) {
  if (apart) {
    booking.elements.huespedes.value = String(apart.capacity);
    updateApartOptions();
    apartSelect.value = apart.id;
  }
  if (dates) {
    booking.elements.huespedes.value = dates.huespedes;
    updateApartOptions();
    booking.elements.entrada.value = dates.entrada;
    booking.elements.entrada.dispatchEvent(new Event("input"));
    booking.elements.salida.value = dates.salida;
    booking.elements.salida.dispatchEvent(new Event("input"));
  }
  updateSummary(booking);
  $("#reservas").scrollIntoView({ behavior: "auto", block: "start" });
}
quick.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!quick.reportValidity()) return;
  setBooking(null, Object.fromEntries(new FormData(quick)));
});
$("#rate-list").addEventListener("click", (e) => {
  const b = e.target.closest("[data-book]");
  if (b) setBooking(getApart(b.dataset.book));
});
function showPhoto() {
  const a = APARTS[apartIndex],
    img = $("#modal-image");
  img.src = thumb(a, photoIndex);
  img.alt = `${a.name}, foto ${photoIndex + 1}`;
  $("#photo-count").textContent = `${photoIndex + 1} / ${a.photos.length}`;
  $$("#thumbnails button").forEach((b, i) => {
    b.classList.toggle("selected", i === photoIndex);
    b.setAttribute("aria-pressed", String(i === photoIndex));
  });
}
function renderModal(resetForm = false) {
  const a = APARTS[apartIndex];
  photoIndex = 0;
  $("#modal-count").textContent = `${apartIndex + 1} de ${APARTS.length}`;
  $("#modal-type").textContent = a.view;
  $("#modal-title").textContent = a.name;
  $("#modal-description").textContent = a.description;
  $("#modal-specs").innerHTML = [
    `Hasta ${a.capacity} huéspedes`,
    a.rooms,
    a.floor,
    a.accessible ? "Adaptado" : "",
  ]
    .filter(Boolean)
    .map(
      (s, i) =>
        `<span>${i === 0 ? icon("conference") : i === 1 ? icon("bed") : ""}${s}</span>`,
    )
    .join("");
  $("#modal-features").innerHTML = [...a.extra, ...COMMON_FEATURES]
    .map((s) => `<li>${s}</li>`)
    .join("");
  $("#modal-rate").textContent = money(a.price);
  $("#thumbnails").innerHTML = a.photos
    .map(
      (p, i) =>
        `<button type="button" data-photo="${i}" aria-label="Ver foto ${i + 1}" aria-pressed="false"><img src="${thumb(a, i)}" alt="" loading="lazy"></button>`,
    )
    .join("");
  if (resetForm) {
    $("#modal-reservation").hidden = true;
    $("#modal-book").setAttribute("aria-expanded", "false");
    $(".form-status", modalForm).textContent = "";
  }
  $("#modal-apart").value = a.id;
  $("#modal-apart-label").textContent = a.name;
  const oldCount = Number(modalForm.elements.huespedes.value) || a.capacity;
  modalForm.elements.huespedes.innerHTML = Array.from(
    { length: a.capacity },
    (_, i) =>
      `<option value="${i + 1}">${i + 1} ${i === 0 ? "persona" : "personas"}</option>`,
  ).join("");
  modalForm.elements.huespedes.value = String(Math.min(oldCount, a.capacity));
  updateSummary(modalForm);
  showPhoto();
}
function openModal(id) {
  apartIndex = APARTS.findIndex((a) => a.id === id);
  if (apartIndex < 0) return;
  lastFocused = document.activeElement;
  renderModal(true);
  // Carry dates entered in the general reservation rather than forcing visitors to re-enter them.
  if (booking.elements.entrada.value) {
    modalForm.elements.entrada.value = booking.elements.entrada.value;
    modalForm.elements.entrada.dispatchEvent(new Event("input"));
  }
  if (booking.elements.salida.value) {
    modalForm.elements.salida.value = booking.elements.salida.value;
    modalForm.elements.salida.dispatchEvent(new Event("input"));
  }
  dialog.showModal();
  document.body.style.overflow = "hidden";
  dialog.scrollTop = 0;
  $("#modal-close").focus();
}
function changeApart(delta) {
  apartIndex = (apartIndex + delta + APARTS.length) % APARTS.length;
  renderModal(true);
  dialog.scrollTop = 0;
}
function changePhoto(delta) {
  const a = APARTS[apartIndex];
  photoIndex = (photoIndex + delta + a.photos.length) % a.photos.length;
  showPhoto();
  const selected = $("#thumbnails .selected");
  if (selected) {
    const box = $("#thumbnails");
    if (
      selected.offsetLeft < box.scrollLeft ||
      selected.offsetLeft + selected.offsetWidth >
        box.scrollLeft + box.clientWidth
    )
      box.scrollLeft = selected.offsetLeft - 40;
  }
}
$("#apart-grid").addEventListener("click", (e) => {
  const button = e.target.closest("[data-details]");
  if (button) openModal(button.dataset.details);
});
$("#modal-close").addEventListener("click", () => dialog.close());
$("#prev-apart").addEventListener("click", () => changeApart(-1));
$("#next-apart").addEventListener("click", () => changeApart(1));
$("#prev-photo").addEventListener("click", () => changePhoto(-1));
$("#next-photo").addEventListener("click", () => changePhoto(1));
$("#thumbnails").addEventListener("click", (e) => {
  const button = e.target.closest("[data-photo]");
  if (button) {
    photoIndex = Number(button.dataset.photo);
    showPhoto();
  }
});
dialog.addEventListener("close", () => {
  document.body.style.overflow = "";
  lastFocused?.focus();
});
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }
});
dialog.addEventListener("keydown", (e) => {
  if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    changePhoto(-1);
  }
  if (e.key === "ArrowRight") {
    e.preventDefault();
    changePhoto(1);
  }
});
$("#modal-book").setAttribute("aria-controls", "modal-reservation");
$("#modal-book").setAttribute("aria-expanded", "false");
$("#modal-book").addEventListener("click", () => {
  const target = $("#modal-reservation");
  target.hidden = false;
  $("#modal-book").setAttribute("aria-expanded", "true");
  target.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(
    () => modalForm.elements.entrada.focus({ preventScroll: true }),
    250,
  );
});
modalForm.elements.huespedes.addEventListener("change", () =>
  updateSummary(modalForm),
);
/* Netlify removes data-netlify during form detection. In a static preview, never pretend to save personal data. */
$$(".submission").forEach((form) =>
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $(".form-status", form),
      button = $("button[type=submit]", form),
      old = button.textContent;
    if (!form.reportValidity()) return;
    if (form.hasAttribute("data-netlify")) {
      status.classList.add("error");
      status.textContent =
        "Vista previa: esta solicitud aún no se envía. En Netlify, activá la detección de formularios y volvé a publicar el sitio.";
      return;
    }
    status.textContent = "";
    status.classList.remove("error");
    button.disabled = true;
    button.textContent = "Enviando…";
    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!response.ok) throw Error("HTTP " + response.status);
      status.textContent = form.classList.contains("reservation")
        ? "Solicitud recibida. Nos pondremos en contacto para confirmar la disponibilidad."
        : "Gracias por tu mensaje. Te responderemos a la brevedad.";
      form.reset();
      if (form === booking) updateApartOptions();
      if (form === modalForm) {
        $("#modal-apart").value = APARTS[apartIndex].id;
      }
      if (form.classList.contains("reservation")) {
        form.elements.entrada.dispatchEvent(new Event("input"));
        updateSummary(form);
      }
    } catch (error) {
      status.classList.add("error");
      status.textContent =
        "No pudimos enviar la solicitud. Revisá tu conexión o contactanos por teléfono o WhatsApp.";
    } finally {
      button.disabled = false;
      button.textContent = old;
    }
  }),
);
// The reference's side menu opens from the right on tablet and mobile.
const menu = $(".menu-toggle"),
  nav = $("#navigation"),
  scrim = $(".menu-scrim"),
  drawerClose = $(".drawer-close");
const drawerMedia = matchMedia("(max-width: 1280px)");
function setMenu(open, restoreFocus = false) {
  open = Boolean(open && drawerMedia.matches);
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  scrim.hidden = !open;
  document.body.classList.toggle("drawer-open", open);
  if (open) {
    drawerClose.focus({ preventScroll: true });
  } else if (restoreFocus && drawerMedia.matches) {
    menu.focus({ preventScroll: true });
  }
}
menu.addEventListener("click", () =>
  setMenu(!nav.classList.contains("open"), true),
);
drawerClose.addEventListener("click", () => setMenu(false, true));
scrim.addEventListener("click", () => setMenu(false, true));
$$("#navigation a").forEach((a) =>
  a.addEventListener("click", () => setMenu(false, false)),
);
document.addEventListener("keydown", (e) => {
  if (!nav.classList.contains("open")) return;
  if (e.key === "Escape") {
    e.preventDefault();
    setMenu(false, true);
    return;
  }
  if (e.key === "Tab") {
    const items = [drawerClose, ...$$("#navigation a")],
      first = items[0],
      last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    }
    if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});
drawerMedia.addEventListener("change", () => setMenu(false));
if ("IntersectionObserver" in window) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) {
    document.body.classList.add("js-ready");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    $$(".reveal").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add("on-scroll");
        observer.observe(el);
      }
    });
  }
}
// Native anchor navigation: skip the decorative wave and section padding.
// Measurements use the real responsive layout, never a fixed pixel estimate of an SVG.
const sections = $$("main section[id]"),
  links = $$("#navigation a");
const anchorOffsets = new Map();
function updateAnchorOffsets() {
  for (const section of sections) {
    const content = $("[data-scroll-content]", section);
    const offset = content
      ? Math.max(
          0,
          content.getBoundingClientRect().top -
            section.getBoundingClientRect().top +
            parseFloat(getComputedStyle(content).paddingTop || "0"),
        )
      : 0;
    anchorOffsets.set(section, offset);
    section.style.setProperty("--anchor-offset", offset + "px");
  }
  trackSection();
}
function trackSection() {
  const style = getComputedStyle(document.documentElement);
  const header = parseFloat(style.getPropertyValue("--header")) || 0;
  const gap = parseFloat(style.getPropertyValue("--anchor-gap")) || 0;
  const position = scrollY + header + gap + 12;
  let selected = sections[0];
  for (const section of sections) {
    const contentTop =
      scrollY +
      section.getBoundingClientRect().top +
      (anchorOffsets.get(section) || 0);
    if (contentTop <= position) selected = section;
  }
  links.forEach((a) => {
    const active = a.hash === "#" + selected.id;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
updateAnchorOffsets();
window.addEventListener("resize", updateAnchorOffsets, { passive: true });
window.addEventListener("load", updateAnchorOffsets);
window.addEventListener("scroll", trackSection, { passive: true });
if ("ResizeObserver" in window) {
  const observer = new ResizeObserver(updateAnchorOffsets);
  for (const section of sections) observer.observe(section);
}
if (document.fonts) document.fonts.ready.then(updateAnchorOffsets);
$("#year").textContent = new Date().getFullYear();
