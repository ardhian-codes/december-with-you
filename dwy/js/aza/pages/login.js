import { signIn, getProfile } from "./auth.js";
import { isConfigured } from "./supabase.js";
import { $ } from "./components/ui.js";

const env = $("#env"), form = $("#loginForm"), err = $("#err"), go = $("#go");
const dest = (role) => (role === "ian" ? "pages/ian.html" : "pages/aza.html");

env.addEventListener("click", () => {
  env.classList.add("open"); env.setAttribute("aria-expanded", "true");
  $("#hint").classList.add("hidden");
  setTimeout(() => { form.classList.remove("hidden"); $("#u").focus({ preventScroll: false }); }, 650);
}, { once: true });

if (!isConfigured) err.textContent = "Supabase belum dikonfigurasi. Isi js/config.js dulu (lihat README).";

// sudah login? langsung masuk
getProfile().then((p) => { if (p) location.replace(dest(p.role)); });

form.addEventListener("submit", async (e) => {
  e.preventDefault(); err.textContent = ""; go.disabled = true; go.textContent = "membuka amplop…";
  try {
    const p = await signIn($("#u").value, $("#p").value);
    const w = document.createElement("div"); w.className = "welcome";
    w.innerHTML = p.role === "aza" ? `<div>hai, my honey bunny<br>sweetie Aza ♡<small>WELCOME TO DECEMBER</small></div>` : `<div>welcome back, Ian ♡<small>CREATOR'S ARCHIVE</small></div>`;
    document.body.append(w); setTimeout(() => location.replace(dest(p.role)), 1500);
  } catch (x) {
    err.textContent = x.message === "BAD_LOGIN" ? "Username atau password-nya belum cocok. Coba lagi ya." : x.message === "NO_PROFILE" ? "Akun ini belum punya profil. Cek langkah SQL 004 di README." : x.message === "NOT_CONFIGURED" ? "Supabase belum dikonfigurasi (js/config.js)." : "Gagal masuk. Cek koneksi kamu.";
    go.disabled = false; go.textContent = "Buka dunia kecil kita ↗";
  }
});
