import { db } from "../../services/db.js";
import { esc, paras, typeInto, empty, fmtDate } from "../../components/ui.js";

export default async function letter(root) {
  const letters = await db.listLetters(true);
  if (!letters.length) { root.innerHTML = `<header class="ph-head"><p class="eyebrow">sealed with love</p><h2>A Letter to You.</h2></header>${empty("Suratnya masih Ian tulis. Sabar ya, sayang ♡")}`; return; }
  let cur = 0, typer = null;
  const draw = () => {
    typer?.skip(); const l = letters[cur];
    root.innerHTML = `<header class="ph-head"><p class="eyebrow">sealed with love</p><h2>A Letter to You.</h2></header>
    ${letters.length > 1 ? `<div class="seg">${letters.map((x, i) => `<button class="${i === cur ? "on" : ""}" data-i="${i}">${esc(x.title)}</button>`).join("")}</div>` : ""}
    <div class="envelope-open" id="stage"><button class="btn wine" id="open">Buka suratnya ♡</button></div>
    <article class="letter hidden" id="paper"><p class="hand big">Dear, my honey bunny sweetie Aza</p><h3>${esc(l.title)}</h3><div id="txt" class="body"></div><p class="hand sign hidden" id="sign">— Ian ♡</p><small>${fmtDate(l.created_at)}</small></article>
    <button class="btn ghost small hidden" id="skip">lewati animasi</button>`;
    root.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { cur = +b.dataset.i; draw(); }));
    root.querySelector("#open").onclick = () => {
      root.querySelector("#stage").classList.add("hidden"); root.querySelector("#paper").classList.remove("hidden"); root.querySelector("#skip").classList.remove("hidden");
      typer = typeInto(root.querySelector("#txt"), l.body, { onDone: () => { root.querySelector("#sign").classList.remove("hidden"); root.querySelector("#skip").classList.add("hidden"); } });
      root.querySelector("#skip").onclick = () => typer.skip();
    };
  };
  draw(); return () => typer?.skip();
}
