import { db } from "../../services/db.js";
import { upload, remove, compressImage } from "../../services/storage.js";
import { esc, empty } from "../../components/ui.js";
import { guard, confirmBox, orderBtns, wireOrder } from "../form.js";

export default async function memories(root) {
  const reload = () => memories(root); const list = await db.listMemories();
  root.innerHTML = `<h2>Manage Memories</h2><p class="sub">Foto dikompres otomatis (maks 1600px) sebelum diunggah. Urutan: pakai tombol ↑ ↓.</p>
  <form class="panel" id="f"><label for="file">Foto (JPG/PNG/WebP)</label><input id="file" type="file" accept="image/jpeg,image/png,image/webp" required>
  <label for="cap">Caption</label><input id="cap" maxlength="200" placeholder="first selfie…">
  <label for="dt">Tanggal foto</label><input id="dt" type="date"><label for="ds">Deskripsi kenangan</label><textarea id="ds" rows="3" maxlength="2000"></textarea>
  <button class="btn" id="add">Upload foto</button></form>
  <h3>${list.length} foto</h3>${list.length ? list.map((m, i) => `<article class="item"><img src="${esc(m.image_url)}" alt="" loading="lazy" class="thumb"><div><label>Caption</label><input data-cap="${m.id}" value="${esc(m.caption)}" maxlength="200"><label>Tanggal</label><input type="date" data-dt="${m.id}" value="${m.memory_date || ""}"><label>Deskripsi</label><textarea data-ds="${m.id}" rows="2">${esc(m.description)}</textarea></div><div class="row">${orderBtns(i, list.length)}<button class="btn small" data-save="${m.id}">Simpan</button><button class="btn small danger" data-del="${m.id}">Hapus</button></div></article>`).join("") : empty("Belum ada foto. Placeholder tampil di sisi Aza sampai kamu upload.")}`;
  const $ = (s) => root.querySelector(s);
  $("#f").onsubmit = (e) => { e.preventDefault(); const f = $("#file").files[0]; if (!f) return;
    guard($("#add"), async () => { const blob = await compressImage(f); const { path, url } = await upload("memories", blob); try { await db.addMemory({ image_url: url, storage_path: path, caption: $("#cap").value.trim(), description: $("#ds").value.trim(), memory_date: $("#dt").value || null, sort_order: list.length }); } catch (x) { await remove("memories", path).catch(() => {}); throw x; } }, "Foto ditambahkan ♡").then(reload); };
  root.querySelectorAll("[data-save]").forEach((b) => (b.onclick = () => { const id = b.dataset.save; guard(b, () => db.updateMemory(id, { caption: $(`[data-cap="${id}"]`).value.trim(), memory_date: $(`[data-dt="${id}"]`).value || null, description: $(`[data-ds="${id}"]`).value.trim() }), "Tersimpan"); }));
  root.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => { if (!(await confirmBox("Hapus foto ini?"))) return; const m = list.find((x) => x.id === b.dataset.del); guard(b, async () => { await db.deleteMemory(m.id); await remove("memories", m.storage_path).catch(() => {}); }, "Terhapus").then(reload); }));
  wireOrder(root, list, "memories", reload, db);
}
