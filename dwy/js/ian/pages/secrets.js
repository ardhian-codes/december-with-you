import { db } from "../../services/db.js";
import { esc, empty } from "../../components/ui.js";
import { guard, confirmBox } from "../form.js";

export default async function secrets(root) {
  const reload = () => secrets(root); const list = await db.listSurprises();
  root.innerHTML = `<h2>Secret Messages</h2><p class="sub">Dipakai di "Secret Corner": love note acak dan hadiah mini game.</p>
  <form class="panel" id="f"><input type="hidden" id="id"><label for="b">Pesan</label><textarea id="b" rows="3" maxlength="1000" required></textarea><label class="chk"><input type="checkbox" id="a" checked style="width:auto"> Aktif</label>
  <div class="row"><button class="btn" id="save">Simpan</button><button type="button" class="btn ghost hidden" id="cancel">Batal</button></div></form>
  ${list.length ? list.map((s) => `<article class="item"><div><small>${s.is_active ? "aktif" : "nonaktif"}</small><p>${esc(s.body)}</p></div><div class="row"><button class="btn small" data-edit="${s.id}">Edit</button><button class="btn small danger" data-del="${s.id}">Hapus</button></div></article>`).join("") : empty("Belum ada pesan rahasia.")}`;
  const $ = (s) => root.querySelector(s);
  $("#f").onsubmit = (e) => { e.preventDefault(); guard($("#save"), () => db.saveSurprise({ id: $("#id").value || undefined, body: $("#b").value.trim(), is_active: $("#a").checked }), "Tersimpan").then(reload); };
  root.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => { const s = list.find((x) => x.id === b.dataset.edit); $("#id").value = s.id; $("#b").value = s.body; $("#a").checked = s.is_active; $("#cancel").classList.remove("hidden"); scrollTo({ top: 0, behavior: "smooth" }); }));
  $("#cancel").onclick = reload;
  root.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => { if (await confirmBox("Hapus pesan ini?")) guard(b, () => db.deleteSurprise(b.dataset.del), "Terhapus").then(reload); }));
}
