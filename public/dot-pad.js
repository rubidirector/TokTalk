// 사진에서 못 읽었을 때 쓰는 "직접 점 찍기". 보이는 점을 누르면 점자 규정 코드가 한글로 바꾼다.
// 사용법: import { dotPad } from "./dot-pad.js";
//        dotPad(넣을_요소, ({ cells, text }) => { ... });   // 점을 누를 때마다 불린다
import { dec, uni } from "./korean-braille.js";

const CSS = `.dp{display:flex;flex-wrap:wrap;gap:18px 14px;justify-content:center}
.dp-c{display:grid;grid-template-columns:44px 44px;border-radius:14px;background:#fffdf7;padding:4px}
.dp button{all:unset;box-sizing:border-box;width:44px;height:44px;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
.dp button::before{content:"";width:10px;height:10px;border-radius:50%;background:#d9d5ca}
.dp button[aria-pressed=true]::before{width:26px;height:26px;background:radial-gradient(circle at 35% 30%,#fff,#dcd8ce 70%);box-shadow:2px 3px 5px #0004}
.dp button:focus-visible{outline:2px solid #3b3a37;border-radius:10px}
.dp .dp-add{width:96px;height:140px;border:2px dashed #b9b4a6;border-radius:14px;font-size:28px;color:#777}
.dp .dp-add::before{display:none}`;

export function dotPad(box, onChange) {
  if (!document.getElementById("dp-css")) document.head.append(Object.assign(document.createElement("style"), { id: "dp-css", textContent: CSS }));
  const cells = [0, 0, 0];
  const pad = Object.assign(document.createElement("div"), { className: "dp" });
  const add = Object.assign(document.createElement("button"), { className: "dp-add", textContent: "+", type: "button" });
  add.setAttribute("aria-label", "칸 더하기");
  const tell = () => {
    const a = [...cells];
    while (a.length && !a.at(-1)) a.pop();
    const text = a.length ? dec(a) : "";
    onChange({ cells: uni(a), text: text.includes("?") ? "" : text });
  };
  const draw = (i) => {
    const c = Object.assign(document.createElement("div"), { className: "dp-c" });
    for (const d of [1, 4, 2, 5, 3, 6]) {
      const b = Object.assign(document.createElement("button"), { type: "button" });
      b.setAttribute("aria-label", `${i + 1}번째 칸 ${d}점`);
      b.setAttribute("aria-pressed", "false");
      b.onclick = () => { cells[i] ^= 1 << (d - 1); b.setAttribute("aria-pressed", String(Boolean((cells[i] >> (d - 1)) & 1))); tell(); };
      c.append(b);
    }
    pad.insertBefore(c, add);
  };
  pad.append(add);
  cells.forEach((_, i) => draw(i));
  add.onclick = () => { cells.push(0); draw(cells.length - 1); };
  box.replaceChildren(pad);
}
