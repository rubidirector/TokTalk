// 사진에서 못 읽었을 때 쓰는 "직접 점 찍기". 보이는 점을 누르면 점자 규정 코드가 한글로 바꾼다.
// 사용법: import { dotPad } from "./dot-pad.js";
//        dotPad(넣을_요소, ({ cells, text, guess }) => { ... }, 사진주소);   // 점을 누를 때마다 불린다
// 사진과 결과는 화면 위에 붙어 있고, 사진은 두 손가락(PC는 휠)으로 확대한다.
import { dec, uni } from "./korean-braille.js";
import { decode } from "./braille.js";

const CSS = `.dp{display:flex;flex-wrap:wrap;gap:18px 14px;justify-content:center}
.dp-c{display:grid;grid-template-columns:44px 44px;border-radius:14px;background:#fffdf7;padding:4px}
.dp button{all:unset;box-sizing:border-box;width:44px;height:44px;display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
.dp button::before{content:"";width:10px;height:10px;border-radius:50%;background:#d9d5ca}
.dp button[aria-pressed=true]::before{width:26px;height:26px;background:radial-gradient(circle at 35% 30%,#fff,#dcd8ce 70%);box-shadow:2px 3px 5px #0004}
.dp button:focus-visible{outline:2px solid #3b3a37;border-radius:10px}
.dp .dp-add{width:96px;height:140px;border:2px dashed #b9b4a6;border-radius:14px;font-size:28px;color:#777}
.dp .dp-add::before{display:none}
.dp-top{position:sticky;top:0;z-index:2;background:#f4f2ec;padding:8px 0 12px;margin-bottom:16px}
.dp-view{height:30vh;min-height:170px;overflow:hidden;border-radius:14px;background:#222;touch-action:none;cursor:grab}
.dp-view img{width:100%;height:100%;object-fit:contain;transform-origin:0 0;user-select:none;-webkit-user-drag:none}
.dp-say{min-height:76px;margin-top:8px;text-align:center;font-size:26px;line-height:1.4}
.dp-say small{display:block;margin:0;font-size:15px;opacity:.75}`;

// 사진 확대와 이동
function zoom(view, img) {
  let k = 1, x = 0, y = 0;
  const P = new Map();
  const put = () => {
    const w = view.clientWidth, h = view.clientHeight;
    x = Math.min(0, Math.max(w - w * k, x)); y = Math.min(0, Math.max(h - h * k, y));
    img.style.transform = `translate(${x}px,${y}px) scale(${k})`;
  };
  const at = (cx, cy, n) => {
    const r = view.getBoundingClientRect(), px = cx - r.left, py = cy - r.top, m = Math.min(6, Math.max(1, n));
    x = px - ((px - x) * m) / k; y = py - ((py - y) * m) / k; k = m; put();
  };
  view.onpointerdown = (e) => { P.set(e.pointerId, [e.clientX, e.clientY]); try { view.setPointerCapture(e.pointerId); } catch {} };
  view.onpointermove = (e) => {
    const o = P.get(e.pointerId);
    if (!o) return;
    const other = [...P].find(([id]) => id !== e.pointerId)?.[1], n = [e.clientX, e.clientY];
    P.set(e.pointerId, n);
    if (other) {
      const d = (a) => Math.hypot(a[0] - other[0], a[1] - other[1]) || 1;
      at((n[0] + other[0]) / 2, (n[1] + other[1]) / 2, (k * d(n)) / d(o));
    } else { x += n[0] - o[0]; y += n[1] - o[1]; put(); }
  };
  view.onpointerup = view.onpointercancel = (e) => P.delete(e.pointerId);
  view.onwheel = (e) => { e.preventDefault(); at(e.clientX, e.clientY, k * (e.deltaY < 0 ? 1.2 : 1 / 1.2)); };
}

export function dotPad(box, onChange = () => {}, photo = "") {
  if (!document.getElementById("dp-css")) document.head.append(Object.assign(document.createElement("style"), { id: "dp-css", textContent: CSS }));
  const cells = [0, 0, 0];
  const top = Object.assign(document.createElement("div"), { className: "dp-top" });
  const out = Object.assign(document.createElement("div"), { className: "dp-say" });
  out.setAttribute("role", "status");
  if (photo) {
    const view = Object.assign(document.createElement("div"), { className: "dp-view" });
    const img = Object.assign(document.createElement("img"), { src: photo, alt: "찍은 점자 사진", draggable: false });
    view.append(img); top.append(view); zoom(view, img);
  }
  top.append(out);
  const pad = Object.assign(document.createElement("div"), { className: "dp" });
  const add = Object.assign(document.createElement("button"), { className: "dp-add", textContent: "+", type: "button" });
  add.setAttribute("aria-label", "칸 더하기");
  const tell = () => {
    const a = [...cells];
    while (a.length && !a.at(-1)) a.pop();
    const t = a.length ? dec(a) : "", text = t.includes("?") ? "" : t;
    const near = !text && a.length > 2 ? decode(a, undefined, 0.3).text : "";
    out.replaceChildren(uni(a), document.createElement("br"));
    const note = document.createElement("small");
    if (text) out.append(text);
    else if (near) { out.append(near + "?"); note.textContent = "비슷한 단어예요. 점을 한 번 더 확인해 주세요."; out.append(note); }
    else { note.textContent = a.length ? "아직 글자가 되지 않아요. 점의 위치나 칸을 다시 확인해 주세요." : "사진에 보이는 점을 그대로 눌러 주세요."; out.append(note); }
    onChange({ cells: uni(a), text, guess: near });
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
  box.replaceChildren(top, pad);
  tell();
}
