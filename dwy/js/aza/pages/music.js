import { db } from "../../services/db.js";
import { upload, remove, compressImage } from "../../services/storage.js";
import { esc, empty } from "../../components/ui.js";
import { guard, confirmBox, orderBtns, wireOrder } from "../form.js";

export default async function music(root) {
  const reload = () => music(root); const list = await db.listSongs();
  root.innerHTML = `<h2>Music Room</h2><p class="sub">Upload MP3/M4A (maks 30 MB). Pakai lagu yang kamu punya izin/lisensinya.</p>
  <form class="panel" id="f"><label for="ti">Judul</label><input id="ti" maxlength="120" required><label for="ar">Artis</label><input id="ar" maxlength="120">
  <label for="au">File audio</label><input id="au" type="file" accept="audio/mpeg,audio/mp4,audio/ogg,audio/wav" required>
  <label for="cv">Cover (opsional)</label><input id="cv" type="file" accept="image/jpeg,image/png,image/webp"><button class="btn" id="add">Tambah ke playlist</button></form>
  <h3>${list.length} lagu</h3>${list.length ? list.map((s, i) => `<article class="item"><div class="thumb ph">${s.cover_url ? `<img src="${esc(s.cover_url)}" alt="" loading="lazy">` : "♪"}</div><div><b>${esc(s.title)}</b><small>${esc(s.artist)}</small><audio controls preload="none" src="${esc(s.audio_url)}"></audio></div><div class="row">${orderBtns(i, list.length)}<button class="btn small danger" data-del="${s.id}">Hapus</button></div></article>`).join("") : empty("Belum ada lagu.")}`;
  const $ = (s) => root.querySelector(s);
  $("#f").onsubmit = (e) => { e.preventDefault(); const a = $("#au").files[0], c = $("#cv").files[0]; if (!a) return;
    guard($("#add"), async () => { const up = []; try { const au = await upload("music", a, "audio"); up.push(au.path); let cv = null; if (c) { cv = await upload("music", await compressImage(c, 600), "cover"); up.push(cv.path); }
      await db.addSong({ title: $("#ti").value.trim(), artist: $("#ar").value.trim(), audio_url: au.url, audio_path: au.path, cover_url: cv?.url || null, cover_path: cv?.path || null, sort_order: list.length }); } catch (x) { await Promise.all(up.map((p) => remove("music", p).catch(() => {}))); throw x; } }, "Lagu ditambahkan ♫").then(reload); };
  root.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => { if (!(await confirmBox("Hapus lagu ini?"))) return; const s = list.find((x) => x.id === b.dataset.del); guard(b, async () => { await db.deleteSong(s.id); await remove("music", s.audio_path).catch(() => {}); await remove("music", s.cover_path).catch(() => {}); }, "Terhapus").then(reload); }));
  wireOrder(root, list, "songs", reload, db);
}
