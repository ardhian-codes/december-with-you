import { db } from "../../services/db.js";
import { toast } from "../../components/ui.js";

export default async function sendLetter(root, ctx) {
  const isAza = ctx.profile.role === "aza";
  root.innerHTML = `<header class="ph-head"><p class="eyebrow">from aza, with love</p><h2>A Letter Back to Ian.</h2><p class="hand">tulis apa aja. cuma Ian yang bisa baca.</p></header>
  <div class="mail" id="mail"><form class="letter" id="f">
    <label for="s">Subject</label><input id="s" maxlength="120" required placeholder="something on my mind…">
    <label for="b">Isi surat</label><textarea id="b" rows="9" maxlength="10000" required placeholder="Dear Ian,&#10;&#10;…"></textarea>
    <small id="cnt" class="muted">0 / 10000</small>
    ${isAza ? "" : `<p class="muted">Kamu login sebagai Ian: pengiriman dimatikan di mode preview.</p>`}
    <button class="btn wine" id="send" ${isAza ? "" : "disabled"}>Send to Ian ✉</button><p class="err-msg" id="err" role="alert"></p></form>
  <div class="flyer hidden" id="done"><div class="env-closed"><span>♡</span></div><p class="hand big">suratnya udah terkirim!</p><p>Ian bakal dapet notifikasinya. makasih udah nulis ♡</p><button class="btn ghost" id="more">tulis lagi</button></div></div>`;
  const $ = (s) => root.querySelector(s);
  $("#b").oninput = () => ($("#cnt").textContent = `${$("#b").value.length} / 10000`);
  $("#more").onclick = () => { $("#f").reset(); $("#f").classList.remove("hidden", "fold"); $("#done").classList.add("hidden"); $("#send").disabled = false; };
  $("#f").onsubmit = async (e) => {
    e.preventDefault(); if (!isAza) return; const btn = $("#send"); $("#err").textContent = ""; btn.disabled = true; btn.textContent = "memasukkan ke amplop…";
    try {
      await db.sendLetter(ctx.profile.id, $("#s").value.trim(), $("#b").value.trim());
      $("#f").classList.add("fold"); setTimeout(() => { $("#f").classList.add("hidden"); $("#done").classList.remove("hidden"); }, 650); toast("Surat terkirim ♡");
    } catch (x) { console.error(x); $("#err").textContent = "Suratnya belum kekirim. Tulisanmu masih aman di sini, coba lagi ya."; btn.disabled = false; btn.textContent = "Send to Ian ✉"; }
  };
}
