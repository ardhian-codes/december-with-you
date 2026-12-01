import { requireRole, signOut } from "../auth.js";
import { $, $$, loading, errorBox } from "../components/ui.js";
import { player } from "./player.js";
import home from "./pages/home.js";
import beginning from "./pages/beginning.js";
import letter from "./pages/letter.js";
import memories from "./pages/memories.js";
import playlist from "./pages/playlist.js";
import reasons from "./pages/reasons.js";
import secret from "./pages/secret.js";
import capsule from "./pages/capsule.js";
import sendLetter from "./pages/sendLetter.js";

const ROUTES = [
  ["home", "Home", home], ["beginning", "Our Beginning", beginning], ["letter", "A Letter to You", letter],
  ["memories", "Little Memories", memories], ["playlist", "Our Playlist", playlist], ["reasons", "Ten Reasons", reasons],
  ["secret", "Secret Corner", secret], ["capsule", "Until December Ends", capsule], ["send", "A Letter Back", sendLetter]
];

const profile = await requireRole(["aza", "ian"]); // Ian boleh preview; RLS tetap membatasi data per role
const ctx = { profile, go: (id) => (location.hash = id) };
const view = $("#view"); let cleanup = null, token = 0;

$("#nav").innerHTML = ROUTES.map(([id, label]) => `<a href="#${id}" data-id="${id}">${label}</a>`).join("");
$("#leave").onclick = () => signOut();

async function route() {
  const id = (location.hash.slice(1) || "home"); const r = ROUTES.find((x) => x[0] === id) || ROUTES[0];
  const my = ++token; cleanup?.(); cleanup = null;
  $$("#nav a").forEach((a) => { const on = a.dataset.id === r[0]; a.classList.toggle("on", on); if (on) { a.setAttribute("aria-current", "page"); a.scrollIntoView({ inline: "center", block: "nearest" }); } else a.removeAttribute("aria-current"); });
  document.title = `${r[1]} · December, With You.`;
  loading(view); scrollTo(0, 0);
  try {
    const out = await r[2](view, ctx);
    if (my !== token) { out?.(); return; }
    cleanup = out; view.focus({ preventScroll: true });
  } catch (e) { if (my === token) errorBox(view, e, route); }
}
addEventListener("hashchange", route); route();
player.bindMini($("#mini"), $("#miniBtn"), $("#miniTitle"), $("#miniVinyl"));
