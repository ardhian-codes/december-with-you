import { db } from "../../services/db.js";
import { esc, fmtDateTime } from "../../components/ui.js";

export default async function overview(root, ctx) {
  const [mem, songs, inbox, letters, reasons, cap] = await Promise.all([db.listMemories(), db.listSongs(), db.listInbox(), db.listLetters(), db.listReasons(), db.listCapsules()]);
  const unread = inbox.filter((x) => !x.is_read);
  const activity = [
    ...inbox.map((x) => ({ at: x.created_at, t: `Surat dari Aza: ${x.subject}` })),
    ...mem.map((x) => ({ at: x.created_at, t: `Foto ditambahkan: ${x.caption || "(tanpa caption)"}` })),
    ...songs.map((x) => ({ at: x.created_at, t: `Lagu ditambahkan: ${x.title}` })),
    ...letters.map((x) => ({ at: x.created_at, t: `Surat dibuat: ${x.title}` }))
  ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 6);
  root.innerHTML = `<h2>Welcome back, <i>Ian.</i></h2><p class="sub">semua yang kamu siapin buat Aza, dalam satu tempat.</p>
  ${unread.length ? `<a class="alert" href="#inbox">✉ ${unread.length} surat baru dari Aza belum dibaca →</a>` : ""}
  <div class="stats">${[["▧", mem.length, "foto"], ["♫", songs.length, "lagu"], ["✉", inbox.length, "surat masuk"], ["✿", `${reasons.length}/10`, "alasan"], ["❀", letters.filter((l) => l.is_published).length + "/" + letters.length, "surat terbit"], ["⌛", cap.length, "time capsule"]].map(([i, v, l]) => `<div class="stat"><span>${i}</span><b>${v}</b><small>${l}</small></div>`).join("")}</div>
  <h3>Aktivitas terakhir</h3>${activity.length ? `<ul class="log">${activity.map((a) => `<li><time>${fmtDateTime(a.at)}</time>${esc(a.t)}</li>`).join("")}</ul>` : `<div class="state empty"><p>Belum ada aktivitas. Mulai dari Manage Letters ya.</p></div>`}`;
}
