import { db } from "../../services/db.js";
import { esc, empty, fmtDateTime } from "../../components/ui.js";
import { guard, confirmBox } from "../form.js";

const toLocal = (iso) => { const d = new Date(iso); const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

export default async function capsule(root) {
  const reload = () => capsule(root); const list = await db.listCapsules();
  root.innerHTML = `<h2>Time Capsule</h2><p class="sub">Aza hanya bisa membaca isi surat setelah waktu bukanya lewat, dicek pakai jam <b>server</b>. Aza memakai capsule dengan tanggal buka paling akhir.</p>
  <form class="panel" id="f"><input type="hidden" id="id"><label for="t">Judul</label><input id="t" maxlength="120" required value="Until December Ends">
  <label for="o">Dibuka pada (waktu perangkatmu)</label><input id="o" type="datetime-local" required value="2026-12-31T00:00"><label for="b">Isi surat</label><textarea id="b" rows="12" maxlength="20000" required></textarea>
  <div class="row"><button class="btn" id="save">Simpan capsule</button><button type="button" class="btn ghost hidden" id="cancel">Batal</button></div></form>
  ${list.length ? list.map((c) => `<article class="item"><div><b>${esc(c.title)}</b><small>terbuka ${fmtDateTime(c.opens_at)} ${new Date(c.opens_at) <= new Date() ? "· sudah terbuka" : "· masih disegel"}</small><p>${esc(c.body.slice(0, 140))}…</p></div><div class="row"><button class="btn small" data-edit="${c.id}">Edit</button><button class="btn small danger" data-del="${c.id}">Hapus</button></div></article>`).join("") : empty("Belum ada capsule.")}`;
  const $ = (s) => root.querySelector(s);
  $("#f").onsubmit = (e) => { e.preventDefault(); guard($("#save"), () => db.saveCapsule({ id: $("#id").value || undefined, title: $("#t").value.trim(), body: $("#b").value.trim(), opens_at: new Date($("#o").value).toISOString() }), "Capsule tersimpan ⌛").then(reload); };
  root.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => { const c = list.find((x) => x.id === b.dataset.edit); $("#id").value = c.id; $("#t").value = c.title; $("#b").value = c.body; $("#o").value = toLocal(c.opens_at); $("#cancel").classList.remove("hidden"); scrollTo({ top: 0, behavior: "smooth" }); }));
  $("#cancel").onclick = reload;
  root.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => { if (await confirmBox("Hapus capsule ini?")) guard(b, () => db.deleteCapsule(b.dataset.del), "Terhapus").then(reload); }));
    }
