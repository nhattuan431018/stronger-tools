// Nơi lưu nội dung và tài khoản. Có cấu hình Firebase thì dùng Firebase; chạy trên máy mà chưa có thì dùng bản thử lưu trong trình duyệt.
import { FIREBASE } from './cauhinh.js';
const V = 'https://www.gstatic.com/firebasejs/12.7.0/';
// bản thử chỉ mở được trên máy, bằng cách thêm ?thu vào địa chỉ
const maythu = ['localhost', '127.0.0.1'].includes(location.hostname) && (!FIREBASE || new URLSearchParams(location.search).has('thu'));
export const kho = { co: !!FIREBASE || maythu, thu: maythu };
export class Cam extends Error { }
export class Lech extends Error { }

async function firebase(bao) {
  const [A, U, F] = await Promise.all(['app', 'auth', 'firestore'].map((m) => import(`${V}firebase-${m}.js`)));
  const app = A.initializeApp(FIREBASE), au = U.getAuth(app), db = F.getFirestore(app), o = (p) => F.doc(db, p);
  const thu = async (viec) => { try { return await viec(); } catch (e) { if (e.code === 'permission-denied') throw new Cam('Tài khoản này không có quyền làm việc đó.'); throw e; } };
  Object.assign(kho, {
    vao: () => U.signInWithPopup(au, new U.GoogleAuthProvider()).catch((e) => { if (!/popup-closed|cancelled-popup/.test(e.code)) throw e; }),
    ra: () => U.signOut(au),
    doc: (p) => thu(async () => { const s = await F.getDoc(o(p)); return s.exists() ? s.data() : null; }),
    luu: (p, d) => thu(() => F.setDoc(o(p), d)),
    sua: (p, d) => thu(() => F.updateDoc(o(p), d)),
    xoa: (p) => thu(() => F.deleteDoc(o(p))),
    ds: (c) => thu(async () => (await F.getDocs(F.collection(db, c))).docs.map((x) => ({ id: x.id, ...x.data() }))),
    // hai người cùng sửa thì người lưu sau được báo, không đè mất phần của người trước
    luuCoSo: (p, d) => thu(() => F.runTransaction(db, async (t) => { const s = await t.get(o(p)); if (s.exists() && s.data().v !== d.v) throw new Lech('Người khác vừa sửa phần này. Tải lại trang rồi sửa tiếp.'); t.set(o(p), { ...d, v: d.v + 1 }); return d.v + 1; }))
  });
  U.onAuthStateChanged(au, async (u) => {
    if (!u) return bao(null);
    const p = 'nguoi/' + u.uid, moi = { email: u.email, ten: u.displayName || u.email, luc: new Date().toISOString() }; let d = null;
    try {
      d = await kho.doc(p);
      if (!d) { // chủ web được tự nhận quyền quản trị, người khác vào danh sách chờ duyệt
        try { d = { ...moi, vai: 'quantri' }; await kho.luu(p, d); } catch (e) { d = { ...moi, vai: 'cho' }; await kho.luu(p, d); }
      }
    } catch (e) { d = { ...moi, vai: 'cho', loi: e.message }; }
    bao({ uid: u.uid, ...d });
  });
}

function banThu(bao) {
  const K = 'thu:', doc = (p) => JSON.parse(localStorage.getItem(K + p) || 'null'); let toi = JSON.parse(sessionStorage.getItem('toi') || 'null');
  const tv = () => toi && ['hoc', 'sua', 'quantri'].includes(toi.vai), sua = () => toi && ['sua', 'quantri'].includes(toi.vai), qt = () => toi && toi.vai === 'quantri';
  // cùng luật với file luat-phan-quyen.txt
  const duoc = (p, ghi) => { const [c, id] = p.split('/'); if (c === 'noidung') return !ghi || sua(); if (c === 'bai' || c === 'anh') return ghi ? sua() : tv() || !doc(p) || doc(p).noibo === false; if (c === 'nguoi') return qt() || (!ghi && toi && toi.uid === id); return ghi ? tv() && toi.uid === id : qt() || (toi && toi.uid === id); };
  const can = (p, g) => { if (!duoc(p, g)) throw new Cam('Tài khoản này không có quyền làm việc đó.'); };
  if (!doc('nguoi/hoc')) [['hoc', 'Bạn Học'], ['sua', 'Bạn Soạn'], ['cho', 'Người mới'], ['quantri', 'Chủ web']].forEach(([v, t]) => localStorage.setItem(K + 'nguoi/' + v, JSON.stringify({ email: v + '@example.com', ten: t, vai: v, luc: '2026-12-26T00:00:00Z' })));
  Object.assign(kho, {
    vaoThu: (v) => { toi = { uid: v, ...doc('nguoi/' + v) }; sessionStorage.setItem('toi', JSON.stringify(toi)); bao(toi); },
    vao: async () => { }, ra: async () => { toi = null; sessionStorage.removeItem('toi'); bao(null); },
    doc: async (p) => { can(p); return doc(p); },
    luu: async (p, d) => { can(p, 1); localStorage.setItem(K + p, JSON.stringify(d)); },
    sua: async (p, d) => { can(p, 1); localStorage.setItem(K + p, JSON.stringify({ ...doc(p), ...d })); },
    xoa: async (p) => { can(p, 1); localStorage.removeItem(K + p); },
    ds: async (c) => { if (!(c === 'nguoi' || c === 'tiendo' ? qt() : tv())) throw new Cam('Không có quyền xem.'); return Object.keys(localStorage).filter((k) => k.startsWith(K + c + '/')).map((k) => ({ id: k.split('/')[1], ...JSON.parse(localStorage[k]) })); },
    luuCoSo: async (p, d) => { can(p, 1); const c = doc(p); if (c && c.v !== d.v) throw new Lech('Người khác vừa sửa phần này. Tải lại trang rồi sửa tiếp.'); localStorage.setItem(K + p, JSON.stringify({ ...d, v: d.v + 1 })); return d.v + 1; }
  });
  bao(toi);
}
export async function moKho(bao) { if (maythu) banThu(bao); else if (FIREBASE) await firebase(bao); else bao(null); }
