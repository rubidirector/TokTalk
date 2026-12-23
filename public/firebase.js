// 구글 로그인과 내 데이터 저장
import { firebaseConfig } from "./firebase-config.js";

export const V = "https://www.gstatic.com/firebasejs/12.19.0/";
export const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let auth, db, A, F, appReady;

// 로그인과 AI가 같은 앱을 쓰도록 한 번만 만든다.
export const getApp = () => (appReady ??= import(V + "firebase-app.js").then((m) => m.initializeApp(firebaseConfig)));

// 화면이 열릴 때 한 번 부른다. onUser(user 또는 null)
export async function initFirebase(onUser) {
  if (!isConfigured) return false;
  const [app, a, f] = await Promise.all([getApp(), import(V + "firebase-auth.js"), import(V + "firebase-firestore.js")]);
  A = a; F = f;
  auth = A.getAuth(app);
  auth.languageCode = "ko";
  db = F.getFirestore(app);
  A.onAuthStateChanged(auth, onUser);
  return true;
}

// 버튼을 누르는 즉시 불러야 아이폰에서 팝업이 막히지 않는다.
export const login = () => A.signInWithPopup(auth, new A.GoogleAuthProvider());
export const logout = () => A.signOut(auth);

const mine = (name) => {
  if (!auth?.currentUser) throw new Error("로그인이 필요해요.");
  return F.doc(db, "users", auth.currentUser.uid, "data", name);
};
// 예: await saveMine("collection", { words: ["탄산"] })
export const saveMine = (name, data) => F.setDoc(mine(name), { ...data, updatedAt: F.serverTimestamp() });
export const loadMine = async (name) => {
  const s = await F.getDoc(mine(name));
  return s.exists() ? s.data() : null;
};
