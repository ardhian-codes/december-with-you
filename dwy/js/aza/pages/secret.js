import { db } from "../../services/db.js";
import { esc } from "../../components/ui.js";

export default async function secret(root) {
  const notes = await db.listSurprises();
  const pick = () => notes.length ? notes[Math.floor(Math.random() * notes.length)].body : "Ian belum nulis catatan rahasia. Tunggu ya ♡";
  root.innerHTML = `
  <header class="ph-head"><p class="eyebrow">pssst.</p><h2>Secret Corner.</h2><p class="hand">ada yang ngumpet di sini.</p></header>
  <section class="paper center"><p class="hand big">love note acak</p><p id="note" class="note-text">tekan tombolnya, Ian nitip sesuatu.</p><button class="btn wine" id="draw">Ambil satu ♡</button></section>
  <section class="game"><h3>Tangkap hati-hatinya</h3><p class="hand">tap 10 hati biar pesan rahasianya kebuka.</p>
    <div class="arena" id="arena" aria-label="Area permainan"><span class="score" id="score">0 / 10</span></div><button class="btn ghost small" id="again">main lagi</button></section>
  <section class="hidden-stars"><p class="hand">kalau kamu teliti, ada bintang-bintang kecil di sini ✦</p><div class="stars">${["✦", "✧", "★", "✦", "✧"].map((s, i) => `<button class="star" data-i="${i}" aria-label="bintang rahasia ${i + 1}">${s}</button>`).join("")}</div><p id="starmsg" class="note-text" aria-live="polite"></p></section>
  <div id="boom" class="boom hidden" aria-hidden="true"></div>`;
  const $ = (s) => root.querySelector(s);
  $("#draw").onclick = () => { const n = $("#note"); n.classList.remove("pop"); void n.offsetWidth; n.textContent = pick(); n.classList.add("pop"); };

  const starLines = ["bintang 1: kamu tuh lucu banget, serius.", "bintang 2: makasih udah perhatian, aku notice kok.", "bintang 3: biru bakal selalu ngingetin aku sama kamu.", "bintang 4: nggak harus sempurna. kamu udah cukup.", "bintang 5: sampai ketemu di halaman berikutnya ♡"];
  const found = new Set();
  root.querySelectorAll(".star").forEach((b) => (b.onclick = () => { b.classList.add("lit"); found.add(b.dataset.i); $("#starmsg").textContent = starLines[b.dataset.i] + (found.size === 5 ? "  — semua bintang ketemu! ✨" : ""); if (found.size === 5) confetti(); }));

  let score = 0, timer, over = false; const arena = $("#arena");
  const spawn = () => {
    if (over) return; const h = document.createElement("button"); h.className = "heart"; h.textContent = "♡"; h.setAttribute("aria-label", "hati");
    h.style.left = Math.random() * 78 + "%"; h.style.animationDuration = 3 + Math.random() * 2 + "s";
    h.onclick = () => { h.remove(); score++; $("#score").textContent = `${score} / 10`; if (score >= 10) win(); };
    h.addEventListener("animationend", () => h.remove()); arena.append(h);
  };
  const win = () => { over = true; clearInterval(timer); arena.querySelectorAll(".heart").forEach((h) => h.remove()); const m = document.createElement("div"); m.className = "win"; m.innerHTML = `<p class="hand big">10 hati, kekumpul semua!</p><p>pesan rahasia dari Ian:</p><p class="note-text">${esc(pick())}</p>`; arena.append(m); confetti(); };
  const start = () => { over = false; score = 0; $("#score").textContent = "0 / 10"; arena.querySelectorAll(".win,.heart").forEach((n) => n.remove()); clearInterval(timer); timer = setInterval(spawn, 750); spawn(); };
  $("#again").onclick = start; start();

  function confetti() {
    const b = $("#boom"); b.classList.remove("hidden"); b.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .4}s;color:${["#803846", "#426B9B", "#C5D8F0"][i % 3]}">${["♡", "✦", "★"][i % 3]}</i>`).join("");
    setTimeout(() => b.classList.add("hidden"), 2400);
  }
  return () => clearInterval(timer);
}
