// Player tunggal: musik tetap jalan waktu Aza pindah halaman. Tidak pernah autoplay.
import { fmtTime } from "../components/ui.js";
const audio = new Audio(); audio.preload = "none";
let list = [], idx = -1; const subs = new Set();
const emit = () => subs.forEach((f) => f());
audio.addEventListener("play", emit); audio.addEventListener("pause", emit); audio.addEventListener("timeupdate", emit);
audio.addEventListener("loadedmetadata", emit); audio.addEventListener("ended", () => player.next(true));
audio.addEventListener("error", () => { player.error = "Lagu ini belum bisa diputar."; emit(); });

export const player = {
  error: "",
  audio, fmtTime,
  get list() { return list; }, get index() { return idx; }, get song() { return list[idx]; },
  get playing() { return !audio.paused; },
  setList(l) { list = l; if (idx >= list.length) idx = -1; },
  subscribe(f) { subs.add(f); return () => subs.delete(f); },
  async load(i, autoplay = true) {
    if (!list[i]) return; player.error = "";
    if (i !== idx) { idx = i; audio.src = list[i].audio_url; }
    emit(); if (autoplay) { try { await audio.play(); } catch { player.error = "Browser menahan pemutaran, tekan play lagi."; emit(); } }
  },
  toggle() { if (idx < 0) return player.load(0); return audio.paused ? audio.play().catch(() => {}) : audio.pause(); },
  next(auto) { if (!list.length) return; const n = idx + 1; if (n >= list.length && auto) { audio.pause(); audio.currentTime = 0; emit(); return; } player.load(n % list.length); },
  prev() { if (!list.length) return; if (audio.currentTime > 3) { audio.currentTime = 0; return; } player.load((idx - 1 + list.length) % list.length); },
  seek(p) { if (isFinite(audio.duration)) audio.currentTime = p * audio.duration; },
  bindMini(box, btn, title, vinyl) {
    btn.onclick = () => player.toggle();
    subscribeUI(() => { box.classList.toggle("hidden", idx < 0); title.textContent = list[idx] ? list[idx].title : ""; btn.textContent = audio.paused ? "▶" : "❚❚"; vinyl.classList.toggle("playing", !audio.paused); });
  }
};
function subscribeUI(f) { player.subscribe(f); f(); }
