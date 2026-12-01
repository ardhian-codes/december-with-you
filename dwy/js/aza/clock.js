// Jam server: dipakai untuk countdown supaya tidak bergantung jam HP.
import { db } from "../services/db.js";
let offset = 0, ready = null;
export const syncClock = () => (ready ??= db.serverNow().then((t) => { offset = t - Date.now(); }).catch(() => {}));
export const now = () => Date.now() + offset;
export function countdown(el, target, onZero) {
  const t = new Date(target).getTime(); let h;
  const tick = () => {
    const d = Math.max(0, t - now()); const s = Math.floor(d / 1000);
    const parts = [["hari", Math.floor(s / 86400)], ["jam", Math.floor(s / 3600) % 24], ["menit", Math.floor(s / 60) % 60], ["detik", s % 60]];
    el.innerHTML = parts.map(([l, v]) => `<div><b>${String(v).padStart(2, "0")}</b><span>${l}</span></div>`).join("");
    if (d === 0) { clearInterval(h); onZero && onZero(); }
  };
  tick(); h = setInterval(tick, 1000); return () => clearInterval(h);
}
