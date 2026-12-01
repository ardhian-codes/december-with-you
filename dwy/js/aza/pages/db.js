import { sb } from "../supabase.js";

const must = ({ data, error }) => { if (error) throw error; return data; };
const bySort = (q) => q.order("sort_order", { ascending: true }).order("created_at", { ascending: true });

export const db = {
  // letters
  listLetters: (publishedOnly = false) => { let q = sb.from("letters").select("*").order("created_at", { ascending: false }); if (publishedOnly) q = q.eq("is_published", true); return q.then(must); },
  saveLetter: (l) => (l.id ? sb.from("letters").update({ title: l.title, body: l.body, is_published: l.is_published }).eq("id", l.id) : sb.from("letters").insert({ title: l.title, body: l.body, is_published: l.is_published })).then(must),
  deleteLetter: (id) => sb.from("letters").delete().eq("id", id).then(must),

  // memories
  listMemories: () => bySort(sb.from("memories").select("*")).then(must),
  addMemory: (m) => sb.from("memories").insert(m).then(must),
  updateMemory: (id, patch) => sb.from("memories").update(patch).eq("id", id).then(must),
  deleteMemory: (id) => sb.from("memories").delete().eq("id", id).then(must),

  // songs
  listSongs: () => bySort(sb.from("songs").select("*")).then(must),
  addSong: (s) => sb.from("songs").insert(s).then(must),
  updateSong: (id, patch) => sb.from("songs").update(patch).eq("id", id).then(must),
  deleteSong: (id) => sb.from("songs").delete().eq("id", id).then(must),

  // reasons
  listReasons: () => bySort(sb.from("reasons").select("*")).then(must),
  saveReason: (r) => (r.id ? sb.from("reasons").update({ title: r.title, detail: r.detail }).eq("id", r.id) : sb.from("reasons").insert(r)).then(must),
  deleteReason: (id) => sb.from("reasons").delete().eq("id", id).then(must),

  // surprises
  listSurprises: () => sb.from("surprises").select("*").order("created_at", { ascending: true }).then(must),
  saveSurprise: (s) => (s.id ? sb.from("surprises").update({ body: s.body, is_active: s.is_active }).eq("id", s.id) : sb.from("surprises").insert(s)).then(must),
  deleteSurprise: (id) => sb.from("surprises").delete().eq("id", id).then(must),

  // sort helper: swap sort_order of two rows
  async reorder(table, rows, index, dir) {
    const j = index + dir; if (j < 0 || j >= rows.length) return;
    const list = rows.slice(); [list[index], list[j]] = [list[j], list[index]];
    await Promise.all(list.map((r, i) => sb.from(table).update({ sort_order: i }).eq("id", r.id).then(must)));
  },

  // incoming letters
  sendLetter: (sender_id, subject, body) => sb.from("incoming_letters").insert({ sender_id, subject, body }).then(must), // tanpa .select(): Aza memang tidak boleh membaca balik
  listInbox: () => sb.from("incoming_letters").select("*").order("created_at", { ascending: false }).then(must),
  markRead: (id, is_read = true) => sb.from("incoming_letters").update({ is_read }).eq("id", id).then(must),
  deleteInbox: (id) => sb.from("incoming_letters").delete().eq("id", id).then(must),
  async unreadCount() { const { count, error } = await sb.from("incoming_letters").select("id", { count: "exact", head: true }).eq("is_read", false); if (error) throw error; return count || 0; },
  onNewLetter(cb) { return sb.channel("inbox").on("postgres_changes", { event: "INSERT", schema: "public", table: "incoming_letters" }, (p) => cb(p.new)).subscribe(); },

  // time capsule (server-validated)
  getCapsule: () => sb.rpc("get_time_capsule").then(must).then((r) => r?.[0] || null),
  listCapsules: () => sb.from("time_capsules").select("*").order("opens_at", { ascending: false }).then(must),
  saveCapsule: (c) => (c.id ? sb.from("time_capsules").update({ title: c.title, body: c.body, opens_at: c.opens_at }).eq("id", c.id) : sb.from("time_capsules").insert(c)).then(must),
  deleteCapsule: (id) => sb.from("time_capsules").delete().eq("id", id).then(must),
  async serverNow() { const t0 = Date.now(); const d = await sb.rpc("server_now").then(must); return new Date(d).getTime() - (Date.now() - t0) / 2; }
};
