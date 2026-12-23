// 앱 화면(index.html)과 Firebase를 잇는다: AI 사진 읽기, 구글 로그인, 내 점자 저장
import { getApp, V, initFirebase, login, logout, saveMine, loadMine } from "./firebase.js";
import { recaptchaSiteKey } from "./firebase-config.js";

const MODELS = ["gemini-4-hydrogen", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
let ready;
const setup = () => (ready ??= Promise.all([getApp(), import(V + "firebase-app-check.js"), import(V + "firebase-ai.js")])
  .then(([app, C, G]) => {
    C.initializeAppCheck(app, { provider: new C.ReCaptchaEnterpriseProvider(recaptchaSiteKey), isTokenAutoRefreshEnabled: true });
    return { G, ai: G.getAI(app, { backend: new G.GoogleAIBackend() }) };
  })
  .catch((e) => { ready = null; throw e; }));

const base64 = (blob) => new Promise((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(r.result.split(",")[1]);
  r.onerror = no;
  r.readAsDataURL(blob);
});

// 글과 사진을 보내고 JSON 답을 받는다.
async function ask(text, { images = [] } = {}) {
  const { G, ai } = await setup();
  const pics = await Promise.all(images.map(async (b) => ({ inlineData: { data: await base64(b), mimeType: "image/jpeg" } })));
  let last;
  for (const model of MODELS) {
    try {
      const m = G.getGenerativeModel(ai, { model, generationConfig: { responseMimeType: "application/json", thinkingConfig: { thinkingLevel: G.ThinkingLevel.LOW } } }, { timeout: 12000 });
      const s = (await m.generateContent([text, ...pics])).response.text();
      return JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1));
    } catch (e) {
      console.error("AI 오류", model, e);
      last = e;
      if (/app.?check|recaptcha/i.test(`${e.code} ${e.message}`)) break;
    }
  }
  throw last;
}

let user = null;
const api = { ask, login, logout, user: () => user, save: (json) => saveMine("app", { json }), load: async () => (await loadMine("app"))?.json || null };
setup().catch(() => {});
initFirebase((u) => { user = u; window.ttUser?.(u); })
  .then(() => { api.canLogin = true; })
  .catch((e) => console.error("로그인 준비 실패", e))
  .finally(() => window.ttOn(api));
