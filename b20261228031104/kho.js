// Nơi lưu nội dung và tài khoản. Có cấu hình Firebase thì dùng Firebase; chạy trên máy mà chưa có thì dùng bản thử lưu trong trình duyệt.
import { FIREBASE } from './cauhinh.js';
const V = 'https://www.gstatic.com/firebasejs/12.7.0/';
// bản thử chỉ mở được trên máy, bằng cách thêm ?thu vào địa chỉ
const maythu = ['localhost', '127.0.0.1'].includes(location.hostname) && (!FIREBASE || new URLSearchParams(location.search).has('thu'));
export const kho = { co: !!FIREBASE || maythu, thu: maythu };
// Tài khoản được cấp chỉ có tên, không có email. Firebase cần dạng email nên ghép thêm đuôi này, người dùng không bao giờ thấy.
const DUOI = '@tk.stronger-education.firebaseapp.com';
export const hienTk = (e) => String(e || '').endsWith(DUOI) ? e.slice(0, -DUOI.length) : e;
const raEmail = (t) => { t = t.trim().toLowerCase(); if (t.includes('@')) return t; if (!/^[a-z0-9][a-z0-9._-]{2,29}$/.test(t)) throw new Error('Tên tài khoản dài 3 đến 30 ký tự, chỉ gồm chữ không dấu, số, dấu chấm, gạch.'); return t + DUOI; };
const canMk = (m) => { if (m.length < 8) throw new Error('Mật khẩu cần ít nhất 8 ký tự.'); };
const LOI = { 'invalid-credential': 'Sai tài khoản hoặc mật khẩu.', 'wrong-password': 'Sai tài khoản hoặc mật khẩu.', 'user-not-found': 'Sai tài khoản hoặc mật khẩu.', 'invalid-email': 'Email này chưa đúng.', 'email-already-in-use': 'Tài khoản này đã có người dùng.', 'weak-password': 'Mật khẩu này dễ đoán quá, đặt cái khác dài hơn.', 'password-does-not-meet-requirements': 'Mật khẩu này chưa đủ mạnh, đặt cái khác dài hơn.', 'too-many-requests': 'Thử sai nhiều lần quá. Đợi vài phút rồi thử lại.', 'user-disabled': 'Tài khoản này đã bị khóa.', 'operation-not-allowed': 'Web chưa bật đăng nhập bằng mật khẩu. Báo quản trị giúp.', 'network-request-failed': 'Không có mạng. Kiểm tra lại rồi thử tiếp.', 'popup-blocked': 'Trình duyệt chặn cửa sổ Google. Cho phép cửa sổ bật lên rồi bấm lại.' };
const dich = async (v) => { try { return await v(); } catch (e) { const m = LOI[String(e.code || '').replace('auth/', '')]; throw m ? new Error(m) : e; } };
export class Cam extends Error { }
export class Lech extends Error { }
export class Mang extends Error { constructor(t = 'Máy đang mất mạng.') { super(t); } }
// Firebase lúc mất mạng thì treo chứ không báo, nên tự báo sau một lúc
const coHan = (p, ms) => { let h; return Promise.race([p, new Promise((_, r) => { h = setTimeout(() => r(new Mang('Mạng quá chậm, chưa làm được.')), ms); })]).finally(() => clearTimeout(h)); };

async function firebase(bao) {
  const [A, U, F] = await Promise.all(['app', 'auth', 'firestore'].map((m) => import(`${V}firebase-${m}.js`)));
  const app = A.initializeApp(FIREBASE), au = U.getAuth(app), db = F.getFirestore(app), o = (p) => F.doc(db, p); let tenMoi = ''; au.languageCode = 'vi';
  const thu = async (viec, ms = 45000) => { if (!navigator.onLine) throw new Mang(); try { return await coHan(viec(), ms); } catch (e) { if (['unavailable', 'deadline-exceeded'].includes(e.code)) throw new Mang(); if (e.code === 'permission-denied') throw new Cam('Tài khoản này không có quyền làm việc đó.'); throw e; } };
  Object.assign(kho, {
    vao: () => U.signInWithPopup(au, new U.GoogleAuthProvider()).catch((e) => { if (!/popup-closed|cancelled-popup/.test(e.code)) return dich(() => { throw e; }); }),
    vaoMk: (t, m) => dich(() => U.signInWithEmailAndPassword(au, raEmail(t), m)),
    tao: (ten, e, m) => dich(async () => { canMk(m); tenMoi = ten; try { await U.createUserWithEmailAndPassword(au, e.trim(), m); } catch (x) { tenMoi = ''; throw x; } }),
    quen: (e) => dich(() => U.sendPasswordResetEmail(au, e.trim())),
    doiMk: (cu, moi) => dich(async () => { canMk(moi); const u = au.currentUser; await U.reauthenticateWithCredential(u, U.EmailAuthProvider.credential(u.email, cu)); await U.updatePassword(u, moi); }),
    // tạo bằng một phiên riêng để quản trị không bị đăng xuất
    capTk: (t, ten, m, vai) => dich(async () => {
      canMk(m); const email = raEmail(t), a2 = A.initializeApp(FIREBASE, 'cap' + Date.now());
      try { const u2 = U.initializeAuth(a2, { persistence: U.inMemoryPersistence }), { user } = await U.createUserWithEmailAndPassword(u2, email, m); await kho.luu('nguoi/' + user.uid, { email, ten, vai, cap: true, luc: new Date().toISOString() }); } finally { await A.deleteApp(a2); }
    }),
    ra: () => U.signOut(au),
    doc: (p) => thu(async () => { const s = await F.getDoc(o(p)); return s.exists() ? s.data() : null; }, 15000),
    luu: (p, d) => thu(() => F.setDoc(o(p), d)),
    sua: (p, d) => thu(() => F.updateDoc(o(p), d)),
    xoa: (p) => thu(() => F.deleteDoc(o(p))),
    ds: (c) => thu(async () => (await F.getDocs(F.collection(db, c))).docs.map((x) => ({ id: x.id, ...x.data() })), 15000),
    // hai người cùng sửa thì người lưu sau được báo, không đè mất phần của người trước
    luuCoSo: (p, d) => thu(() => F.runTransaction(db, async (t) => { const s = await t.get(o(p)); if (s.exists() && (s.data().v || 0) !== d.v) throw new Lech('Người khác vừa sửa phần này. Tải lại trang rồi sửa tiếp.'); t.set(o(p), { ...d, v: d.v + 1 }); return d.v + 1; })),
    xemLai: () => vao(au.currentUser)
  });
  const vao = async (u) => {
    if (!u) return bao(null);
    const p = 'nguoi/' + u.uid, moi = { email: u.email, ten: tenMoi || u.displayName || hienTk(u.email), luc: new Date().toISOString(), ...(u.emailVerified ? {} : { xm: false }) }; let d = null; tenMoi = '';
    try {
      d = await kho.doc(p);
      if (!d) { // chủ web được tự nhận quyền quản trị, người khác vào danh sách chờ duyệt
        try { d = { ...moi, vai: 'quantri' }; await kho.luu(p, d); } catch (e) { d = { ...moi, vai: 'cho' }; await kho.luu(p, d); }
      }
    } catch (e) { d = { ...moi, vai: 'cho', loi: e.message, mang: e instanceof Mang }; }
    await bao({ uid: u.uid, mk: u.providerData.some((x) => x.providerId === 'password'), ...d });
  };
  U.onAuthStateChanged(au, vao);
}

function banThu(bao) {
  const K = 'thu:', doc = (p) => JSON.parse(localStorage.getItem(K + p) || 'null'); let toi = JSON.parse(sessionStorage.getItem('toi') || 'null');
  const tv = () => toi && ['hoc', 'sua', 'quantri'].includes(toi.vai), sua = () => toi && ['sua', 'quantri'].includes(toi.vai), qt = () => toi && toi.vai === 'quantri';
  // cùng luật với file luat-phan-quyen.txt
  const duoc = (p, ghi) => { const [c, id] = p.split('/'); if (c === 'noidung') return !ghi || sua(); if (c === 'bai' || c === 'anh') return ghi ? sua() : tv() || !doc(p) || doc(p).noibo === false; if (c === 'nguoi') return qt() || (!ghi && toi && toi.uid === id); return ghi ? tv() && toi.uid === id : qt() || (toi && toi.uid === id); };
  const can = (p, g) => { if (!navigator.onLine) throw new Mang(); if (!duoc(p, g)) throw new Cam('Tài khoản này không có quyền làm việc đó.'); };
  if (!doc('nguoi/hoc')) [['hoc', 'Bạn Học'], ['sua', 'Bạn Soạn'], ['cho', 'Người mới'], ['quantri', 'Chủ web']].forEach(([v, t]) => localStorage.setItem(K + 'nguoi/' + v, JSON.stringify({ email: v + '@example.com', ten: t, vai: v, luc: '2026-12-26T00:00:00Z' })));
  Object.assign(kho, {
    vaoThu: (v) => { toi = { uid: v, ...doc('nguoi/' + v) }; sessionStorage.setItem('toi', JSON.stringify(toi)); bao(toi); },
    vao: async () => { },
    xemLai: async () => { can('nguoi/' + toi.uid); toi = { ...toi, ...doc('nguoi/' + toi.uid) }; sessionStorage.setItem('toi', JSON.stringify(toi)); await bao(toi); },
    vaoMk: async (t, m) => { const e = raEmail(t), x = doc('mk/' + e); if (!x || x.m !== m) throw new Error(LOI['invalid-credential']); toi = { uid: x.uid, mk: true, ...doc('nguoi/' + x.uid) }; sessionStorage.setItem('toi', JSON.stringify(toi)); bao(toi); },
    tao: async (ten, e, m) => { canMk(m); e = e.trim(); if (doc('mk/' + e)) throw new Error(LOI['email-already-in-use']); const uid = 'u' + Date.now(); localStorage.setItem(K + 'mk/' + e, JSON.stringify({ uid, m })); localStorage.setItem(K + 'nguoi/' + uid, JSON.stringify({ email: e, ten, vai: 'cho', xm: false, luc: new Date().toISOString() })); await kho.vaoMk(e, m); },
    quen: async () => { },
    doiMk: async (cu, moi) => { canMk(moi); const k = 'mk/' + toi.email, x = doc(k); if (x.m !== cu) throw new Error(LOI['invalid-credential']); localStorage.setItem(K + k, JSON.stringify({ ...x, m: moi })); },
    capTk: async (t, ten, m, vai) => { canMk(m); const email = raEmail(t); if (doc('mk/' + email)) throw new Error(LOI['email-already-in-use']); const uid = 'u' + Date.now(); await kho.luu('nguoi/' + uid, { email, ten, vai, cap: true, luc: new Date().toISOString() }); localStorage.setItem(K + 'mk/' + email, JSON.stringify({ uid, m })); },
    ra: async () => { toi = null; sessionStorage.removeItem('toi'); bao(null); },
    doc: async (p) => { can(p); return doc(p); },
    luu: async (p, d) => { can(p, 1); localStorage.setItem(K + p, JSON.stringify(d)); },
    sua: async (p, d) => { can(p, 1); localStorage.setItem(K + p, JSON.stringify({ ...doc(p), ...d })); },
    xoa: async (p) => { can(p, 1); localStorage.removeItem(K + p); },
    ds: async (c) => { if (!(c === 'nguoi' || c === 'tiendo' ? qt() : tv())) throw new Cam('Không có quyền xem.'); return Object.keys(localStorage).filter((k) => k.startsWith(K + c + '/')).map((k) => ({ id: k.split('/')[1], ...JSON.parse(localStorage[k]) })); },
    luuCoSo: async (p, d) => { can(p, 1); const c = doc(p); if (c && (c.v || 0) !== d.v) throw new Lech('Người khác vừa sửa phần này. Tải lại trang rồi sửa tiếp.'); localStorage.setItem(K + p, JSON.stringify({ ...d, v: d.v + 1 })); return d.v + 1; }
  });
  bao(toi);
}
export async function moKho(bao) { if (maythu) banThu(bao); else if (FIREBASE) await firebase(bao); else bao(null); }
