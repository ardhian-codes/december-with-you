import { db } from "../../services/db.js";
import { esc, empty, fmtDate } from "../../components/ui.js";
import { guard, confirmBox } from "../form.js";

export default async function letters(root) {
  const reload = () => letters(root);
  const list = await db.listLetters();
  root.innerHTML = `<h2>Manage Letters</h2><p class="sub">Surat yang dibaca Aza di halaman "A Letter to You". Hanya yang <b>published</b> yang muncul.</p>
  <form class="panel" id="f"><input type="hidden" id="id"><label for="t">Judul</label><input id="t" maxlength="120" required>
  <label for="b">Isi surat</label><textarea id="b" rows="12" maxlength="20000" required placeholder="hai, my honey bunny sweetie Aza!…"></textarea>
  <label class="chk"><input type="checkbox" id="p" style="width:auto"> Publish (tampil untuk Aza)</label>
  <div class="row"><button class="btn" id="save">Simpan surat</button><button class="btn ghost hidden" type="button" id="cancel">Batal edit</button></div></form>
  <h3>Daftar surat</h3>${list.length ? list.map((l) => `<article class="item"><div><b>${esc(l.title)}</b><small>${l.is_published ? "✓ published" : "draft"} · ${fmtDate(l.created_at)}</small><p>${esc(l.body.slice(0, 120))}…</p></div><div class="row"><button class="btn small" data-edit="${l.id}">Edit</button><button class="btn small ghost" data-pub="${l.id}">${l.is_published ? "Unpublish" : "Publish"}</button><button class="btn small danger" data-del="${l.id}">Hapus</button></div></article>`).join("") : empty("Belum ada surat.")}`;
  const $ = (s) => root.querySelector(s), by = (id) => list.find((x) => x.id === id);
  $("#f").onsubmit = (e) => { e.preventDefault(); guard($("#save"), () => db.saveLetter({ id: $("#id").value || undefined, title: $("#t").value.trim(), body: $("#b").value.trim(), is_published: $("#p").checked }), "Surat tersimpan ♡").then(reload); };
  root.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => { const l = by(b.dataset.edit); $("#id").value = l.id; $("#t").value = l.title; $("#b").value = l.body; $("#p").checked = l.is_published; $("#cancel").classList.remove("hidden"); scrollTo({ top: 0, behavior: "smooth" }); }));
  $("#cancel").onclick = reload;
  root.querySelectorAll("[data-pub]").forEach((b) => (b.onclick = () => { const l = by(b.dataset.pub); guard(b, () => db.saveLetter({ ...l, is_published: !l.is_published }), l.is_published ? "Di-unpublish" : "Dipublish ♡").then(reload); }));
  root.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => { if (await confirmBox("Hapus surat ini?")) guard(b, () => db.deleteLetter(b.dataset.del), "Terhapus").then(reload); }));
}
