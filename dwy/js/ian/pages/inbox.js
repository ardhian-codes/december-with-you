import { db } from "../../services/db.js";
import { esc, empty, fmtDateTime, paras } from "../../components/ui.js";
import { guard, confirmBox } from "../form.js";

export default async function inbox(root, ctx) {
  const reload = async () => { await inbox(root, ctx); ctx.refreshBadge(); };
  const list = await db.listInbox(); const n = list.filter((x) => !x.is_read).length;
  root.innerHTML = `<h2>Aza's Inbox</h2><p class="sub">${n ? `${n} belum dibaca` : "semua sudah dibaca"} · hanya kamu yang bisa membaca ini.</p>
  ${list.length ? list.map((l) => `<details class="mail ${l.is_read ? "" : "unread"}" data-id="${l.id}"><summary><span class="dot"></span><b>${esc(l.subject)}</b><time>${fmtDateTime(l.created_at)}</time></summary><div class="body">${paras(l.body)}</div><div class="row"><button class="btn small ghost" data-toggle="${l.id}">${l.is_read ? "Tandai belum dibaca" : "Tandai sudah dibaca"}</button><button class="btn small danger" data-del="${l.id}">Hapus</button></div></details>`).join("") : empty("Belum ada surat dari Aza. Kalau ada, bakal muncul di sini ♡")}`;
  root.querySelectorAll("details.mail").forEach((d) => d.addEventListener("toggle", () => { const l = list.find((x) => x.id === d.dataset.id); if (d.open && !l.is_read) { l.is_read = true; d.classList.remove("unread"); db.markRead(l.id).then(() => ctx.refreshBadge()).catch(() => {}); } }));
  root.querySelectorAll("[data-toggle]").forEach((b) => (b.onclick = () => { const l = list.find((x) => x.id === b.dataset.toggle); guard(b, () => db.markRead(l.id, !l.is_read)).then(reload); }));
  root.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => { if (await confirmBox("Hapus surat ini permanen?")) guard(b, () => db.deleteInbox(b.dataset.del), "Terhapus").then(reload); }));
}
