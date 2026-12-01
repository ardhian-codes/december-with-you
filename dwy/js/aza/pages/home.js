import { db } from "../../services/db.js";
import { esc } from "../../components/ui.js";
import { CONFIG } from "../../config.js";
import { syncClock, countdown } from "../clock.js";

export default async function home(root, ctx) {
  const [mem] = await Promise.all([db.listMemories().catch(() => []), syncClock()]);
  const hero = mem[0];
  root.innerHTML = `
  <section class="hero">
    <div class="heart-frame">${hero ? `<img src="${esc(hero.image_url)}" alt="${esc(hero.caption || "Ian dan Aza")}" fetchpriority="high">` : `<div class="ph"><span>foto Ian &amp; Aza<br>menyusul ♡</span></div>`}</div>
    <p class="eyebrow">1 Desember 2026 · a new chapter</p>
    <h1>December,<br><i>With You.</i></h1>
    <p class="hand sub">A Little World Made by Ian, Dedicated to Aza.</p>
  </section>
  <blockquote class="quote">“December may be a new chapter, but you're still my favorite part of every story.”</blockquote>
  <section class="paper note tilt-l">
    <p class="hand big">hai, my honey bunny sweetie Aza!</p>
    <p>selamat datang di Desember, sayang. aku bikin tempat kecil ini biar bulan barunya kerasa spesial. nggak banyak yang aku janjiin, cuma satu: semua yang ada di sini aku bikin buat kamu.</p>
    <p class="hand sign">— Ian ♡</p>
  </section>
  <section class="cd"><p class="eyebrow">menuju 31 Desember 2026</p><div class="cd-grid" id="cd" aria-live="off"></div><p class="hand">pelan-pelan aja, kita jalanin bareng ya.</p></section>
  <section class="tiles">${[["beginning", "✦", "Our Beginning"], ["letter", "♡", "A Letter to You"], ["memories", "▧", "Little Memories"], ["playlist", "♫", "Our Playlist"], ["reasons", "✿", "Ten Reasons"], ["secret", "✧", "Secret Corner"]].map(([id, i, t]) => `<a class="tile" href="#${id}"><span>${i}</span><b>${t}</b></a>`).join("")}</section>`;
  return countdown(root.querySelector("#cd"), CONFIG.COUNTDOWN_TARGET, () => { root.querySelector("#cd").innerHTML = `<p class="hand big">31 Desember udah sampai ♡</p>`; });
}
