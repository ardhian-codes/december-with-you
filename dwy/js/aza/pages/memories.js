import { db } from "../../services/db.js";
import { esc, fmtDate, openLightbox } from "../../components/ui.js";

export default async function memories(root) {
  const list = await db.listMemories();
  const head = `<header class="ph-head"><p class="eyebrow">a little photo archive</p><h2>Our Little Memories.</h2><p class="hand">tap foto buat liat ceritanya.</p></header>`;
  if (!list.length) {
    root.innerHTML = head + `<div class="polaroids">${[0, 1, 2, 3].map((i) => `<div class="pol ph-pol" style="--t:${i % 2 ? 2 : -2}deg"><div class="ph"><span>foto menyusul</span></div><p class="hand">segera ya ♡</p></div>`).join("")}</div><p class="center hand">Ian lagi nyiapin foto-foto kita.</p>`;
    return;
  }
  root.innerHTML = head + `<div class="polaroids">${list.map((m, i) => `<button class="pol" data-i="${i}" style="--t:${[-2, 1.5, -1, 2.5][i % 4]}deg" aria-label="Buka foto: ${esc(m.caption)}"><img src="${esc(m.image_url)}" alt="${esc(m.caption || "kenangan")}" loading="lazy" decoding="async"><p class="hand">${esc(m.caption || "")}</p>${m.memory_date ? `<small>${fmtDate(m.memory_date, { day: "numeric", month: "short", year: "numeric" })}</small>` : ""}</button>`).join("")}</div>`;
  root.querySelectorAll(".pol[data-i]").forEach((b) => (b.onclick = () => openLightbox(list, +b.dataset.i)));
}
