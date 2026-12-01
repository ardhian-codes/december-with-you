import { changePassword, signOut } from "../../auth.js";
import { esc, toast } from "../../components/ui.js";
import { guard } from "../form.js";

export default async function settings(root, ctx) {
  root.innerHTML = `<h2>Account Settings</h2><p class="sub">Login sebagai <b>${esc(ctx.profile.username)}</b> (${esc(ctx.profile.display_name)}).</p>
  <form class="panel" id="f"><label for="p1">Password baru (min. 10 karakter, disarankan)</label><input id="p1" type="password" minlength="8" autocomplete="new-password" required>
  <label for="p2">Ulangi password</label><input id="p2" type="password" autocomplete="new-password" required><p class="err" id="err" role="alert"></p><button class="btn" id="save">Ganti password</button></form>
  <div class="panel"><b>Keluar dari semua perangkat?</b><p class="sub">Logout di perangkat ini saja.</p><button class="btn ghost" id="out">Keluar</button></div>`;
  const $ = (s) => root.querySelector(s);
  $("#out").onclick = () => signOut();
  $("#f").onsubmit = (e) => { e.preventDefault(); if ($("#p1").value !== $("#p2").value) { $("#err").textContent = "Password nggak sama."; return; } $("#err").textContent = "";
    guard($("#save"), () => changePassword($("#p1").value), "Password diganti").then(() => $("#f").reset()).catch(() => {}); };
}
