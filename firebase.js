// 구글 로그인과 내 데이터 저장
import { firebaseConfig } from "./firebase-config.js";

const V = "https://www.gstatic.com/firebasejs/12.19.0/";
export const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let auth, db, A, F;

// 화면이 열릴 때 한 번 부른다. onUser(user 또는 null)
export async function initFirebase(onUser) {
  if (!isConfigured) return false;
  const [app, a, f] = await Promise.all([
    import(V + "firebase-app.js"),
    import(V + "firebase-auth.js"),
    import(V + "firebase-firestore.js"),
  ]);
  A = a; F = f;
  const fb = app.initializeApp(firebaseConfig);
  auth = A.getAuth(fb);
  auth.languageCode = "ko";
  db = F.getFirestore(fb);
  A.onAuthStateChanged(auth, onUser);
  return true;
}

// 버튼을 누르는 즉시 불러야 아이폰에서 팝업이 막히지 않는다.
export const login = () => A.signInWithPopup(auth, new A.GoogleAuthProvider());
export const logout = () => A.signOut(auth);
export const getToken = async () => (auth?.currentUser ? auth.currentUser.getIdToken() : null);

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
