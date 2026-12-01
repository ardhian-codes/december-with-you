import { db } from "../../services/db.js";
import { esc, empty } from "../../components/ui.js";
import { player } from "../player.js";

export default async function playlist(root) {
  const songs = await db.listSongs(); player.setList(songs);
  const head = `<header class="ph-head"><p class="eyebrow">a soundtrack for us</p><h2>Our Playlist.</h2><p class="hand">musiknya baru bunyi kalau kamu tekan play.</p></header>`;
  if (!songs.length) { root.innerHTML = head + empty("Belum ada lagu. Ian lagi milih yang paling pas ♡"); return; }
  root.innerHTML = head + `
  <section class="deck">
    <div class="vinyl" id="vinyl"><i id="cover"></i></div>
    <h3 id="t">—</h3><p id="a" class="hand">pilih lagu dulu ya</p>
    <input type="range" id="bar" min="0" max="1000" value="0" aria-label="Posisi lagu"><div class="times"><span id="cur">0:00</span><span id="dur">0:00</span></div>
    <div class="ctrl"><button id="prev" aria-label="Sebelumnya">⏮</button><button id="pp" class="big" aria-label="Play atau pause">▶</button><button id="next" aria-label="Berikutnya">⏭</button></div>
    <p class="err-msg" id="perr" role="alert"></p>
  </section>
  <ul class="tracks">${songs.map((s, i) => `<li><button data-i="${i}">${s.cover_url ? `<img src="${esc(s.cover_url)}" alt="" loading="lazy">` : `<span class="dot">♪</span>`}<span><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span></button></li>`).join("")}</ul>`;
  const $ = (s) => root.querySelector(s); let seeking = false;
  const paint = () => {
    const s = player.song, a = player.audio;
    $("#t").textContent = s ? s.title : "—"; $("#a").textContent = s ? s.artist || "a song for us" : "pilih lagu dulu ya";
    $("#pp").textContent = player.playing ? "❚❚" : "▶"; $("#vinyl").classList.toggle("playing", player.playing);
    $("#cover").style.backgroundImage = s?.cover_url ? `url("${s.cover_url.replace(/"/g, "%22")}")` : "";
    $("#cur").textContent = player.fmtTime(a.currentTime); $("#dur").textContent = player.fmtTime(a.duration);
    if (!seeking && isFinite(a.duration) && a.duration > 0) $("#bar").value = Math.round((a.currentTime / a.duration) * 1000);
    $("#perr").textContent = player.error || "";
    root.querySelectorAll(".tracks button").forEach((b) => b.classList.toggle("on", +b.dataset.i === player.index));
  };
  $("#pp").onclick = () => player.toggle(); $("#next").onclick = () => player.next(); $("#prev").onclick = () => player.prev();
  $("#bar").oninput = () => { seeking = true; }; $("#bar").onchange = (e) => { player.seek(e.target.value / 1000); seeking = false; };
  root.querySelectorAll(".tracks button").forEach((b) => (b.onclick = () => player.load(+b.dataset.i)));
  const off = player.subscribe(paint); paint(); return off;
}
