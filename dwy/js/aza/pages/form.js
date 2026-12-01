// helper kecil untuk dashboard
import { esc, toast, confirmBox } from "../components/ui.js";
export const guard = async (btn, fn, okMsg) => { const t = btn?.textContent; if (btn) { btn.disabled = true; btn.textContent = "menyimpan…"; } try { const r = await fn(); if (okMsg) toast(okMsg); return r; } catch (e) { console.error(e); toast(e.message || "Gagal. Coba lagi.", "err"); throw e; } finally { if (btn) { btn.disabled = false; btn.textContent = t; } } };
export const orderBtns = (i, n) => `<button class="btn small ghost" data-up="${i}" ${i === 0 ? "disabled" : ""} aria-label="Naik">↑</button><button class="btn small ghost" data-down="${i}" ${i === n - 1 ? "disabled" : ""} aria-label="Turun">↓</button>`;
export const wireOrder = (root, rows, table, reload, db) => {
  root.querySelectorAll("[data-up]").forEach((b) => (b.onclick = () => guard(b, () => db.reorder(table, rows, +b.dataset.up, -1)).then(reload)));
  root.querySelectorAll("[data-down]").forEach((b) => (b.onclick = () => guard(b, () => db.reorder(table, rows, +b.dataset.down, 1)).then(reload)));
};
export { esc, confirmBox };
