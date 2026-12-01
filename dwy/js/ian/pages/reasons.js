import { db } from "../../services/db.js";
import { esc, empty } from "../../components/ui.js";
import { guard, confirmBox, orderBtns, wireOrder } from "../form.js";

export default async function reasons(root) {
  const reload = () => reasons(root); const list = await db.listReasons();
  root.innerHTML = `<h2>Ten Reasons</h2><p class="sub">${list.length}/10 alasan. Setiap kartu bisa dibuka Aza.</p>
  <form class="panel" id="f"><input type="hidden" id="id"><label for="t">Judul alasan</label><input id="t" maxlength="120" required><label for="d">Detail pesan</label><textarea id="d" rows="4" maxlength="3000" required></textarea>
  <div class="row"><button class="btn" id="save">Simpan alasan</button><button type="button" class="btn ghost hidden" id="cancel">Batal</button></div></form>
  ${list.length ? list.map((r, i) => `<article class="item"><div><small>#${i + 1}</small><b>${esc(r.title)}</b><p>${esc(r.detail)}</p></div><div class="row">${orderBtns(i, list.length)}<button class="btn small" data-edit="${r.id}">Edit</button><button class="btn small danger" data-del="${r.id}">Hapus</button></div></article>`).join("") : empty("Belum ada alasan.")}`;
  const $ = (s) => root.querySelector(s);
  $("#f").onsubmit = (e) => { e.preventDefault(); guard($("#save"), () => db.saveReason({ id: $("#id").value || undefined, title: $("#t").value.trim(), detail: $("#d").value.trim(), ...( $("#id").value ? {} : { sort_order: list.length }) }), "Tersimpan ♡").then(reload); };
  root.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => { const r = list.find((x) => x.id === b.dataset.edit); $("#id").value = r.id; $("#t").value = r.title; $("#d").value = r.detail; $("#cancel").classList.remove("hidden"); scrollTo({ top: 0, behavior: "smooth" }); }));
  $("#cancel").onclick = reload;
  root.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => { if (await confirmBox("Hapus alasan ini?")) guard(b, () => db.deleteReason(b.dataset.del), "Terhapus").then(reload); }));
  wireOrder(root, list, "reasons", reload, db);
    }
