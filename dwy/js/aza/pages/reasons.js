import { db } from "../../services/db.js";
import { esc, empty } from "../../components/ui.js";

export default async function reasons(root) {
  const list = await db.listReasons();
  const head = `<header class="ph-head"><p class="eyebrow">ten little things</p><h2>Ten Little Reasons.</h2><p class="hand">tap kartunya satu-satu.</p></header>`;
  if (!list.length) { root.innerHTML = head + empty("Alasan-alasannya masih Ian tulis ♡"); return; }
  root.innerHTML = head + `<div class="cards">${list.map((r, i) => `<button class="rcard" style="--t:${[-1.5, 1, -.5, 1.8][i % 4]}deg" aria-expanded="false"><span class="num hand">${String(i + 1).padStart(2, "0")}</span><b>${esc(r.title)}</b><span class="det">${esc(r.detail)}</span><i class="pin" aria-hidden="true">✦</i></button>`).join("")}</div>`;
  root.querySelectorAll(".rcard").forEach((c) => (c.onclick = () => { const o = c.classList.toggle("open"); c.setAttribute("aria-expanded", o); }));
}
