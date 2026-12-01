export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const paras = (t) => esc(t).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
export const fmtDate = (d, o = { day: "numeric", month: "long", year: "numeric" }) => d ? new Date(d).toLocaleDateString("id-ID", o) : "";
export const fmtDateTime = (d) => new Date(d).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const fmtTime = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

export function toast(msg, type = "ok") {
  let box = $("#toasts"); if (!box) { box = document.createElement("div"); box.id = "toasts"; box.setAttribute("aria-live", "polite"); document.body.append(box); }
  const t = document.createElement("div"); t.className = `toast ${type}`; t.textContent = msg; box.append(t);
  setTimeout(() => t.classList.add("out"), 3200); setTimeout(() => t.remove(), 3700);
}
export const loading = (root, text = "sebentar ya…") => { root.innerHTML = `<div class="state"><span class="spinner" aria-hidden="true"></span><p>${esc(text)}</p></div>`; };
export const empty = (text) => `<div class="state empty"><p>${text}</p></div>`;
export const errorBox = (root, err, retry) => {
  console.error(err);
  root.innerHTML = `<div class="state error"><p>Aduh, ada yang nggak beres: ${esc(err.message || err)}</p>${retry ? '<button class="btn" data-retry>Coba lagi</button>' : ""}</div>`;
  if (retry) $("[data-retry]", root).onclick = retry;
};
export function confirmBox(msg) { return Promise.resolve(window.confirm(msg)); }

/** Lightbox sederhana, bisa digeser/ditutup, fokus-aman. */
export function openLightbox(items, start = 0) {
  let i = start;
  const el = document.createElement("div"); el.className = "lightbox"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  const draw = () => {
    const m = items[i];
    el.innerHTML = `<button class="lb-close" aria-label="Tutup">×</button>
      <button class="lb-nav prev" aria-label="Sebelumnya">‹</button>
      <figure><img src="${esc(m.image_url)}" alt="${esc(m.caption || "foto")}">
      <figcaption><b class="hand">${esc(m.caption || "")}</b>${m.memory_date ? `<small>${fmtDate(m.memory_date)}</small>` : ""}${m.description ? `<p>${esc(m.description)}</p>` : ""}</figcaption></figure>
      <button class="lb-nav next" aria-label="Berikutnya">›</button>`;
    el.querySelector(".lb-close").onclick = close;
    el.querySelector(".prev").onclick = () => { i = (i - 1 + items.length) % items.length; draw(); };
    el.querySelector(".next").onclick = () => { i = (i + 1) % items.length; draw(); };
  };
  const key = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowLeft") el.querySelector(".prev")?.click(); if (e.key === "ArrowRight") el.querySelector(".next")?.click(); };
  const close = () => { el.remove(); document.removeEventListener("keydown", key); document.body.classList.remove("noscroll"); };
  el.addEventListener("click", (e) => { if (e.target === el) close(); });
  let x0 = null; el.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  el.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) el.querySelector(dx > 0 ? ".prev" : ".next")?.click(); x0 = null; });
  document.addEventListener("keydown", key); document.body.classList.add("noscroll"); draw(); document.body.append(el); el.querySelector(".lb-close").focus();
}

/** Efek mengetik yang bisa dilewati. */
export function typeInto(el, text, { speed = 22, onDone } = {}) {
  let n = 0, done = false, timer;
  const finish = () => { if (done) return; done = true; clearInterval(timer); el.innerHTML = paras(text); onDone && onDone(); };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return { skip: finish }; }
  el.textContent = "";
  timer = setInterval(() => { n += 2; el.textContent = text.slice(0, n); if (n >= text.length) finish(); }, speed);
  return { skip: finish };
}
