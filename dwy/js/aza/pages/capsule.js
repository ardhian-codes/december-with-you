import { db } from "../../services/db.js";
import { esc, paras, empty, fmtDate } from "../../components/ui.js";
import { syncClock, countdown } from "../clock.js";

export default async function capsule(root) {
  const head = `<header class="ph-head"><p class="eyebrow">open on 31 december 2026</p><h2>Until December Ends.</h2><p class="hand">satu surat, nunggu ujung bulan.</p></header>`;
  await syncClock(); const c = await db.getCapsule();
  if (!c) { root.innerHTML = head + empty("Time capsule-nya belum disiapkan Ian ♡"); return; }
  if (c.is_open && c.body) {
    root.innerHTML = head + `<article class="letter"><p class="hand big">Dear Aza,</p><h3>${esc(c.title)}</h3><div class="body">${paras(c.body)}</div><p class="hand sign">— Ian ♡</p><small>dibuka ${fmtDate(c.opens_at)}</small></article>`; return;
  }
  root.innerHTML = head + `<section class="sealed"><div class="env-closed"><span>♡</span></div><p class="hand big">masih disegel</p><p class="eyebrow">terbuka dalam</p><div class="cd-grid" id="cd"></div><p>suratnya udah ditulis Ian. tinggal nunggu waktunya.</p></section>`;
  // waktu dibandingkan terhadap jam server; kalau sudah lewat, ambil ulang dari server (body tidak pernah dikirim sebelum waktunya)
  return countdown(root.querySelector("#cd"), c.opens_at, () => capsule(root));
}
