import { requireRole, signOut } from "../auth.js";
import { db } from "../services/db.js";
import { $, $$, loading, errorBox, toast } from "../components/ui.js";
import overview from "./pages/overview.js";
import letters from "./pages/letters.js";
import memories from "./pages/memories.js";
import music from "./pages/music.js";
import reasons from "./pages/reasons.js";
import secrets from "./pages/secrets.js";
import inbox from "./pages/inbox.js";
import capsule from "./pages/capsule.js";
import settings from "./pages/settings.js";

const ROUTES = [["overview", "Overview", overview], ["letters", "Manage Letters", letters], ["memories", "Manage Memories", memories], ["music", "Music Room", music], ["reasons", "Ten Reasons", reasons], ["secrets", "Secret Messages", secrets], ["inbox", "Aza's Inbox", inbox], ["capsule", "Time Capsule", capsule], ["settings", "Account Settings", settings]];

const profile = await requireRole(["ian"]); // Aza otomatis dilempar keluar; RLS tetap jadi benteng utama
const ctx = { profile, refreshBadge };
const view = $("#view"); let cleanup = null, token = 0;
$("#nav").innerHTML = ROUTES.map(([id, l]) => `<a href="#${id}" data-id="${id}">${l}<em class="badge hidden" data-badge="${id}"></em></a>`).join("");
$("#leave").onclick = () => signOut();
$("#menuBtn").onclick = () => { const o = $("#side").classList.toggle("open"); $("#menuBtn").setAttribute("aria-expanded", o); };

async function refreshBadge() {
  try { const n = await db.unreadCount(); const b = $('[data-badge="inbox"]'); b.textContent = n; b.classList.toggle("hidden", !n); document.title = (n ? `(${n}) ` : "") + "Creator's Archive · December, With You."; return n; } catch { return 0; }
}
async function route() {
  const id = location.hash.slice(1) || "overview"; const r = ROUTES.find((x) => x[0] === id) || ROUTES[0];
  const my = ++token; cleanup?.(); cleanup = null; $("#side").classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded", "false");
  $$("#nav a").forEach((a) => a.classList.toggle("on", a.dataset.id === r[0])); loading(view); scrollTo(0, 0);
  try { const out = await r[2](view, ctx); if (my !== token) { out?.(); return; } cleanup = out; } catch (e) { if (my === token) errorBox(view, e, route); }
}
addEventListener("hashchange", route); route(); refreshBadge();
db.onNewLetter((l) => { toast("Surat baru dari Aza ♡"); refreshBadge(); if (location.hash === "#inbox" || location.hash === "" || location.hash === "#overview") route(); });
