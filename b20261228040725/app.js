import { md, esc, khungVideo, youtube, anhOk } from './md.js';
import { kho, moKho, Cam, Mang, hienTk } from './kho.js';
import { quantri, suKienQt, moNhap, boNhap } from './quantri.js';
import { khongCo, canVao, choDuyet, khongQuyen, manLoi, khungCho } from './loi.js';
import { chuyen, hienDan, phao } from './dong.js';

export const $ = (s, g = document) => g.querySelector(s);
const IC = { tai: 'M12 4v11m0 0l-5-5m5 5l5-5M4 20h16', phai: 'M5 12h14m0 0l-6-6m6 6l-6 6', khoa: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', ok: 'M5 13l5 5L20 7', menu: 'M4 7h16M4 12h16M4 17h16' };
export const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
export const S = { site: null, hd: null, baiGoc: null, toi: null, td: {}, ban: {}, nho: {}, sua: false };
export const laTv = () => !!S.toi && ['hoc', 'sua', 'quantri'].includes(S.toi.vai);
export const laSoan = () => !!S.toi && ['sua', 'quantri'].includes(S.toi.vai);
export const moiBai = () => S.site.vaitro.flatMap((v) => v.bai.map((b) => ({ ...b, vai: v })));
export function bao(t, loi) { const p = document.createElement('p'); p.textContent = t; if (loi) p.className = 'loi'; $('#tb').replaceChildren(); $('#tb').append(p); setTimeout(() => p.remove(), loi ? 9000 : 4500); }
export function hoi(t, { h = '', co = 'Đồng ý', khong = 'Thôi' } = {}) { const d = $('#hoi'), [b1, b2] = d.querySelectorAll('button'); $('h2', d).textContent = h; $('h2', d).hidden = !h; b1.textContent = co; b2.textContent = khong; $('p', d).textContent = t; d.returnValue = '0'; d.showModal(); return new Promise((r) => { d.onclose = () => r(d.returnValue === '1'); }); }
$('#hoi').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) $('#hoi').close(b.value); });
const ngay = (s) => !s ? '' : new Date(s).toLocaleDateString('vi-VN'), dung = (n) => n > 1e6 ? Math.round(n / 1048576) + ' MB' : Math.round(n / 1024) + ' KB';
const lk = (t, h) => `<a class="tiep" href="${h}">${t}${ic('phai')}</a>`;
export const linkTai = (t, ban) => /^[\w.-]+\/[\w.-]+$/.test(t.kho || '') ? `https://github.com/${t.kho}/releases/${ban ? 'download/v' + encodeURIComponent(ban) : 'latest/download'}/${encodeURIComponent(t.file)}` : '';

// Số bản và thay đổi lấy thẳng từ GitHub, đăng bản mới là web tự có
const hon = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 4; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
async function banDuPhong(t, nho) { // lấy bản mới nhất trong những gì đang có, rồi hỏi thêm file update.json của kho, file này không bị giới hạn lượt
  const goc = (S.toolGoc || []).find((x) => x.kho === t.kho); let ds = [nho, t.du, goc && goc.du].filter((x) => x && x.length).sort((a, b) => hon(b[0].ban, a[0].ban) ? 1 : hon(a[0].ban, b[0].ban) ? -1 : b.length - a.length)[0] || [];
  try { const r = await fetch(`https://raw.githubusercontent.com/${t.kho}/HEAD/update.json`); if (!r.ok) throw 0; const u = await r.json(); if (/^\d+(\.\d+)+$/.test(u.version) && (!ds.length || hon(u.version, ds[0].ban))) ds = [{ ban: u.version, ngay: u.ngay || '', co: u.co || 0, moi: Array.isArray(u.moi) ? u.moi.map(String) : [String(u.notes || '')].filter(Boolean) }, ...ds]; } catch (e) { /* kho không có file này */ }
  return ds;
}
async function layBan(t) {
  if (!/^[\w.-]+\/[\w.-]+$/.test(t.kho || '')) return t.du || [];
  const k = 'ban:' + t.kho; let c = null; try { c = JSON.parse(localStorage.getItem(k)); if (c && Date.now() - c.luc < 6e5) return c.ds; } catch (e) { /* bỏ */ }
  try {
    const r = await fetch(`https://api.github.com/repos/${t.kho}/releases?per_page=20`); if (!r.ok) throw 0;
    const ds = (await r.json()).filter((x) => !x.draft && !x.prerelease).map((x) => {
      const b = String(x.body || '').replace(/\r/g, ''), m = /##\s*Có gì[^\n]*\n([\s\S]*?)(?=\n## |$)/.exec(b), a = x.assets.find((y) => y.name === t.file);
      return { ban: x.tag_name.replace(/^v/, ''), ngay: x.published_at, co: a ? a.size : 0, moi: ((m ? m[1] : b).match(/^- .*$/gm) || []).map((s) => s.slice(2)) };
    });
    if (!ds.length) throw 0; localStorage.setItem(k, JSON.stringify({ luc: Date.now(), ds })); return ds;
  } catch (e) { return banDuPhong(t, c && c.ds); } // GitHub giới hạn 60 lượt một giờ mỗi mạng
}
const ban = (t) => (S.ban[t.id] || t.du || [])[0];
const moi = (b) => md(b.moi.map((x) => '- ' + x).join('\n'));

// Menu đầu trang: quản trị tự sửa, chưa sửa lần nào thì dùng bộ có sẵn. den: '' là trang chủ, 'dao-tao', 'trang/ma', 'cong-cu/ma' hoặc link https
export const CO_SAN = { 'cong-cu': 'Công cụ', 'huong-dan': 'Hướng dẫn', 'dao-tao': 'Đào tạo', moi: 'Có gì mới' };
export const mucMenu = (s = S.site) => s.menu || Object.entries(CO_SAN).map(([k, ten]) => ({ id: k, ten, den: k })).concat(s.trang.filter((t) => t.menu).map((t) => ({ id: 'trang-' + t.id, ten: t.ten, den: 'trang/' + t.id })));
export const laLink = (d) => /^https?:\/\//i.test(d);
export const tenMuc = (k) => (mucMenu().find((x) => x.den === k) || { ten: CO_SAN[k] }).ten;
// Câu đầu của các trang có sẵn, sửa được trong Quản trị
export const chuGoc = (k) => ({ 'cong-cu:h1': tenMuc('cong-cu'), 'cong-cu:phu': '', 'huong-dan:h1': tenMuc('huong-dan'), 'huong-dan:phu': '', 'dao-tao:h1': 'Người mới học theo thứ tự này', 'dao-tao:phu': 'Xong phần đầu thì học tiếp phần đúng việc của mình. Mỗi bài có các bước làm và phần tự kiểm tra.', 'moi:h1': tenMuc('moi'), 'moi:phu': 'Mọi thay đổi của các công cụ, bản mới nhất ở trên.', 'nha:nut1': 'Xem công cụ', 'nha:nut2': 'Người mới bắt đầu ở đây', 'nha:tool': 'Công cụ', 'nha:hoc': 'Học việc theo vai trò' })[k] || '';
export const chu = (k) => { const c = (S.site.chu || {})[k]; return c === undefined || (c === '' && k.endsWith(':h1')) ? chuGoc(k) : c; };
const phuDe = (k) => chu(k) ? `<p class="phu" style="margin-top:8px">${esc(chu(k))}</p>` : '';
export function veDau() {
  const s = S.site, h = location.hash.slice(2), g = h.split('/')[0], hien = (x) => { if (x.an) return false; const [a, b] = x.den.split('/'); if (laLink(x.den) || !b) return true; if (a === 'trang') { const t = s.trang.find((y) => y.id === b); return !!t && (!t.noibo || laTv()); } return a !== 'cong-cu' || s.tools.some((y) => y.id === b); };
  const muc = mucMenu().filter(hien), day = muc.find((x) => x.den === h) || muc.find((x) => x.den === (g === 'bai' ? 'dao-tao' : g));
  const a = (x) => `<a href="${laLink(x.den) ? esc(x.den) + '" target="_blank" rel="noopener' : '#/' + esc(x.den)}"${x === day ? ' aria-current="page"' : ''}>${esc(x.ten)}</a>`;
  $('#dau').innerHTML = `<a class="ten" href="#/">${esc(s.ten)}</a><button class="nut be vien" id="mo-menu" aria-label="Menu" aria-expanded="false" aria-controls="menu">${ic('menu')}<span>Menu</span></button><nav id="menu" aria-label="Menu chính">${muc.map(a).join('')}${laSoan() ? `<a href="#/quan-tri"${g === 'quan-tri' ? ' aria-current="page"' : ''}>Quản trị</a>` : ''}</nav>${kho.co ? (S.toi ? `<a class="nut be vien" href="#/tai-khoan">${esc(S.toi.ten)}</a>` : '<a class="nut be" href="#/tai-khoan">Đăng nhập</a>') : ''}`;
  $('#chan').innerHTML = `<div><p style="font-weight:800;font-size:20px">${esc(s.ten)}</p><p>${esc(s.chan)}</p></div><div class="hang" style="gap:0 24px">${muc.map((x) => a(x).replace(' aria-current="page"', '')).join('')}</div>`;
}
export function doMau() {
  if (S.site.v) try { localStorage.setItem('ten-web', S.site.ten); } catch (e) { /* bỏ */ } // màn chờ lần sau dùng
  const m = /^#[0-9a-f]{6}$/i.test(S.site.mau) ? S.site.mau : '#f7c948', [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(m.slice(i, i + 2), 16) / 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  document.documentElement.style.setProperty('--mau', m); document.documentElement.style.setProperty('--tren', .2126 * r + .7152 * g + .0722 * b > .2 ? '#17181b' : '#ffffff');
}
const anhTool = (t) => anhOk(t.anh || '') ? (t.anh.startsWith('anh:') ? `<img class="anh-tool"${tenBay(t)} data-anh="${esc(t.anh.slice(4))}" alt="Hình ${esc(t.ten)}">` : `<img class="anh-tool"${tenBay(t)} src="${esc(t.anh)}" alt="Hình ${esc(t.ten)}">`) : '';
const tenBay = (t) => /^[\w-]+$/.test(t.id || '') ? ` style="view-transition-name:t-${t.id}"` : '';
const nutTai = (t, chu) => { const b = ban(t), l = linkTai(t); return l ? `<a class="nut" href="${esc(l)}">${ic('tai')}${chu || 'Tải' + (b && b.co ? ', ' + dung(b.co) : '')}</a>` : ''; };
const tool = (t) => `<article class="tool hai"><div><div class="hang"><h3 style="font-size:26px;font-weight:800">${esc(t.ten)}</h3>${ban(t) ? `<span class="the">Bản ${esc(ban(t).ban)}</span>` : ''}</div><p class="mut">${esc(t.mo)}</p><div class="hang" style="gap:8px 20px">${nutTai(t)}${lk('Xem chi tiết', '#/cong-cu/' + t.id)}</div></div><div>${anhTool(t)}</div></article>`;
const xongBai = (id) => { const t = S.td[id]; return !!t && t.length > 0 && t.every(Boolean); };
const dsBai = (ds, dang, tu = 0) => `<ol class="ds-bai">${ds.map((b, i) => `<li><a href="#/bai/${b.id}"${b.id === dang ? ' aria-current="page"' : ''}><span class="so">${tu + i + 1}</span><span>${esc(b.ten)}</span>${xongBai(b.id) ? `<span class="khoa">${ic('ok')}Xong</span>` : b.noibo && !laTv() ? `<span class="khoa">${ic('khoa')}Nội bộ</span>` : ic('phai')}</a></li>`).join('')}</ol>`;
const suaNut = (h) => laSoan() ? `<a class="nut be vien" href="#/quan-tri/${h}">Sửa trang này</a>` : '';
const trong = (t, them = '') => `<section class="bang"><h1 style="font-size:32px">${t}</h1><div style="margin-top:18px">${them || lk('Về trang chủ', '#/')}</div></section>`;
// chưa nối được tài khoản thì báo mạng, đừng bảo người ta đăng nhập lại
const canKho = () => { if (kho.co && (!S.daNap || S.toi?.mang)) throw S.khoLoi || new Mang(); };
const KHOA = () => { canKho(); return S.toi ? choDuyet() : kho.co ? canVao() : ['', trong('Bài này chỉ dành cho nhóm', '<p class="mut">Phần đăng nhập chưa mở.</p>')]; };

// sua: mở để sửa thì phải đọc được bản mới nhất, không thì ô trống bị lưu đè lên bài thật
export async function layBai(id, sua) {
  let d = null; if (kho.co) {
    if (!sua && !navigator.onLine && S.nho[id]) return S.nho[id];
    try { if (!kho.doc) throw S.khoLoi || new Mang(); d = await kho.doc('bai/' + id); if (d) S.nho[id] = d; } catch (e) { if (e instanceof Cam || sua || !navigator.onLine || !S.baiGoc[id]) throw e; console.warn(e); }
  }
  return d || S.baiGoc[id] || { noibo: false, video: '', than: '', kiem: [] };
}
const GG = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
const oNhap = (ten, k, kieu, ac, them = '') => `<label class="o"><span>${ten}</span>${kieu === 'password' ? `<span class="o-mk"><input name="${k}" type="password" autocomplete="${ac}" required ${them}><button type="button" data-a="hienmk" aria-label="Hiện mật khẩu">Hiện</button></span>` : `<input name="${k}" type="${kieu}" autocomplete="${ac}" required ${them}>`}</label>`;
const LOIVAO = '<p class="loi loi-vao" role="alert" hidden></p>';
function dangNhap(kieu) {
  const nb = moiBai().filter((b) => b.noibo), gg = kho.thu
    ? `<div class="vai-thu">${[['cho', 'Chờ duyệt'], ['hoc', 'Người học'], ['sua', 'Người soạn'], ['quantri', 'Quản trị']].map(([v, t]) => `<button type="button" class="nut vien" data-a="vaothu" data-v="${v}">${t}</button>`).join('')}</div>`
    : `<button type="button" class="nut-gg" data-a="vao">${GG}<span>Tiếp tục với Google</span></button>`, hoac = `<p class="hoac"><span>${kho.thu ? 'hoặc thử nhanh một vai' : 'hoặc'}</span></p>${gg}`;
  const [ten, h1, phu, form] = kieu === 'tao' ? ['Tạo tài khoản', 'Tạo tài khoản', 'Tạo xong, quản trị duyệt là bạn xem được bài nội bộ.', `<form data-dn="tao">${oNhap('Tên của bạn', 'ten', 'text', 'name', 'maxlength="60"')}${oNhap('Email', 'tk', 'email', 'username')}${oNhap('Mật khẩu, ít nhất 8 ký tự', 'mk', 'password', 'new-password', 'minlength="8"')}${LOIVAO}<button class="nut rong"><span>Tạo tài khoản</span></button></form>${hoac}<p class="vao-cuoi">Đã có tài khoản? <a href="#/tai-khoan">Đăng nhập</a></p>`]
    : kieu === 'quen' ? ['Quên mật khẩu', 'Đặt lại mật khẩu', 'Nhập email đã đăng ký, bạn sẽ nhận được link đặt mật khẩu mới.', `<form data-dn="quen">${oNhap('Email', 'tk', 'email', 'username')}${LOIVAO}<button class="nut rong"><span>Gửi link</span></button></form><p class="mut nho">Tài khoản do quản trị cấp, chỉ có tên mà không có email, thì nhắn quản trị cấp lại.</p><p class="vao-cuoi"><a href="#/tai-khoan">Quay lại đăng nhập</a></p>`]
    : ['Đăng nhập', 'Vào học tiếp nào', 'Đăng nhập để mở bài nội bộ và lưu bài đã học trên mọi máy.', `<form data-dn="vao">${oNhap('Tài khoản hoặc email', 'tk', 'text', 'username', 'autocapitalize="none" spellcheck="false"')}${oNhap('Mật khẩu', 'mk', 'password', 'current-password')}${LOIVAO}<button class="nut rong"><span>Đăng nhập</span></button><p class="quen"><a href="#/tai-khoan/quen">Quên mật khẩu?</a></p></form>${hoac}<p class="vao-cuoi">Chưa có tài khoản? <a href="#/tai-khoan/tao">Tạo tài khoản</a></p>`];
  return [ten, `<section class="vao"><div class="vao-form"><div><h1>${h1}</h1><p class="phu">${phu}</p>${form}</div></div>
    <div class="vao-hinh"><div class="tu-bai"><div class="tu-dau"><b>${esc(S.site.ten)}</b><span>${nb.length} bài đang khóa</span></div><ul>${nb.slice(0, 5).map((b) => `<li>${ic('khoa')}<div><b>${esc(b.ten)}</b><span>${esc(b.vai.ten)}</span></div></li>`).join('')}</ul></div></div></section>`];
}
function taiKhoan() {
  const t = S.toi, tv = laTv(), bs = moiBai(), x = bs.filter((b) => xongBai(b.id)).length, ke = bs.find((b) => !xongBai(b.id)), chuCai = (t.ten || '?').trim().split(/\s+/).pop()[0].toUpperCase();
  const than = tv ? `<div class="dau-muc"><h2>Bài đã học</h2><span class="mut">${x} trên ${bs.length} bài</span></div><div class="td-ds">${S.site.vaitro.filter((v) => v.bai.length).map((v) => { const n = v.bai.filter((b) => xongBai(b.id)).length; return `<div class="td"><div><b>${esc(v.ten)}</b><span class="mut">${n} / ${v.bai.length}</span></div><div class="td-thanh" role="progressbar" aria-label="${esc(v.ten)}" aria-valuemin="0" aria-valuemax="${v.bai.length}" aria-valuenow="${n}"><i style="width:${n / v.bai.length * 100}%"></i></div></div>`; }).join('')}</div>${ke ? `<a class="ke" href="#/bai/${ke.id}"><span>${x ? 'Học tiếp' : 'Bắt đầu với'}</span><b>${esc(ke.ten)}</b>${ic('phai')}</a>` : '<p style="margin-top:24px"><b>Xong hết các bài rồi.</b></p>'}`
    : `<h2>Còn một bước nữa</h2><ol class="buoc"><li class="roi">${ic('ok')}<div><b>Đăng nhập</b><span>Xong</span></div></li><li class="dang"><i></i><div><b>Chờ quản trị duyệt</b><span>Nhắn quản trị là bạn đã đăng nhập bằng ${esc(hienTk(t.email))}</span></div></li><li><i></i><div><b>Xem bài nội bộ</b><span>Duyệt xong thì tải lại trang này</span></div></li></ol><p style="margin-top:20px">Trong lúc chờ, bạn học được ngay các bài công khai.</p>${lk('Mở phần đào tạo', '#/dao-tao')}`;
  return ['Tài khoản', `<section class="bang v gon"><div class="ho-so"><span class="chu-cai" aria-hidden="true">${esc(chuCai)}</span><div><h1>${esc(t.ten)}</h1><p>${esc(hienTk(t.email))}</p></div><div class="hang">${laSoan() ? '<a class="nut" href="#/quan-tri">Vào quản trị</a>' : ''}<button class="nut vien" data-a="ra">Đăng xuất</button></div></div></section><section class="bang"><div style="max-width:820px">${t.loi ? `<p class="loi" style="margin-bottom:20px">${esc(t.loi)}</p>` : ''}${than}${tv ? `<p class="mut" style="margin-top:28px">Vai của bạn: ${{ hoc: 'người học, xem được mọi bài nội bộ', sua: 'người soạn, sửa được nội dung web', quantri: 'quản trị, có toàn quyền' }[t.vai]}.</p>` : ''}${t.mk ? `<details class="doi-mk"><summary>Đổi mật khẩu</summary><form data-dn="doi"><input type="text" autocomplete="username" value="${esc(hienTk(t.email))}" hidden>${oNhap('Mật khẩu đang dùng', 'cu', 'password', 'current-password')}${oNhap('Mật khẩu mới, ít nhất 8 ký tự', 'mk', 'password', 'new-password', 'minlength="8"')}${LOIVAO}<button class="nut"><span>Đổi mật khẩu</span></button></form></details>` : ''}</div></section>`];
}
const TRANG = {
  '': () => ['', `<section class="bang v hai" style="padding-block:56px 72px"><div><h1>${esc(S.site.tieude)}</h1><p class="phu">${esc(S.site.phu)}</p><div class="hang" style="margin-top:28px">${chu('nha:nut1') ? `<a class="nut" href="#/cong-cu">${esc(chu('nha:nut1'))}</a>` : ''}${chu('nha:nut2') ? `<a class="nut vien" href="#/dao-tao">${esc(chu('nha:nut2'))}</a>` : ''}</div></div><div>${anhTool({ anh: S.site.anh, ten: S.site.ten })}</div></section>
    ${chu('nha:tool') ? `<section class="bang"><div class="dau-muc"><h2>${esc(chu('nha:tool'))}</h2></div>${S.site.tools.map(tool).join('')}</section>` : ''}
    ${chu('nha:hoc') ? `<section class="bang x"><div class="dau-muc"><h2>${esc(chu('nha:hoc'))}</h2>${lk('Xem tất cả bài', '#/dao-tao')}</div><div class="vai">${S.site.vaitro.map((v) => `<div><h3>${esc(v.ten)}</h3><p class="mut">${esc(v.mo)}</p>${dsBai(v.bai.slice(0, 3))}</div>`).join('')}</div></section>` : ''}`],
  'cong-cu': (id) => {
    if (!id) return [tenMuc('cong-cu'), `<section class="bang v gon"><h1>${esc(chu('cong-cu:h1'))}</h1>${phuDe('cong-cu:phu')}</section><section class="bang">${S.site.tools.map(tool).join('')}</section>`];
    const t = S.site.tools.find((x) => x.id === id); if (!t) return khongCo(); const b = ban(t);
    return [t.ten, `<section class="bang v hai"><div><h1>${esc(t.ten)}</h1><p class="phu" style="margin-bottom:22px">${esc(t.mo)}</p><div class="hang">${nutTai(t, b ? 'Tải bản ' + esc(b.ban) : 'Tải về')}${suaNut('cong-cu/' + t.id)}</div><p class="nho" style="margin-top:14px">${b && b.co ? `File zip ${dung(b.co)}, đăng ngày ${ngay(b.ngay)}. ` : ''}${esc(t.can)}</p></div><div>${anhTool(t)}</div></section>
      <section class="bang nang"><div class="dau-muc"><h2>Làm được gì</h2></div>${md(t.nang)}</section>
      <section class="bang x"><div class="dau-muc"><h2>Cài đặt</h2></div><div class="vai"><div><h3>Máy chưa có</h3><div class="than" style="margin-top:10px">${md(t.moi)}</div></div><div><h3>Máy đã có</h3><div class="than" style="margin-top:10px">${md(t.cu)}</div></div></div>${S.hd[t.id] ? `<p style="margin-top:24px">${lk('Đọc hướng dẫn đầy đủ', '#/huong-dan/' + t.id)}</p>` : ''}</section>
      ${b ? `<section class="bang"><div class="dau-muc"><h2>Mới trong bản ${esc(b.ban)}</h2>${lk('Xem các bản trước', '#/moi')}</div><div class="than">${moi(b)}</div></section>` : ''}`];
  },
  'huong-dan': (tid, mid) => {
    const co = S.site.tools.filter((t) => (S.hd[t.id] || {}).muc?.length), t = co.find((x) => x.id === tid) || co[0]; if (!t) return ['Hướng dẫn', trong('Chưa có hướng dẫn nào')];
    const ds = S.hd[t.id].muc, i = Math.max(0, ds.findIndex((x) => x.id === mid)), m = ds[i], ml = ds.map((x) => `<a href="#/huong-dan/${t.id}/${x.id}"${x === m ? ' aria-current="page"' : ''}>${esc(x.ten)}</a>`).join(''), nd = (x, c) => x ? `<a class="tiep" href="#/huong-dan/${t.id}/${x.id}">${c}: ${esc(x.ten)}</a>` : '<span></span>';
    return [m.ten, `<section class="bang v gon hai"><div><h1 style="font-size:40px">${esc(chu('huong-dan:h1'))}</h1>${phuDe('huong-dan:phu')}</div><div><label for="tim">Tìm trong hướng dẫn</label><input id="tim" type="search" placeholder="Ví dụ: YouTube đòi đăng nhập" autocomplete="off" style="margin-top:6px"></div></section>
      <section class="bang" id="ket-qua" hidden></section><section class="bang" id="hd"><div class="doc"><nav class="muc-luc" aria-label="Mục lục"><label class="o"><span>Công cụ</span><select id="chon-tool">${co.map((x) => `<option value="${x.id}"${x === t ? ' selected' : ''}>${esc(x.ten)}</option>`).join('')}</select></label>${ml}<details><summary>${esc(m.ten)}<span class="mut">Đổi mục</span></summary>${ml}</details></nav>
      <article><div class="dau-muc" style="margin-bottom:20px"><h2>${esc(m.ten)}</h2>${suaNut('huong-dan/' + t.id + '/' + m.id)}</div><div class="than">${md(m.than)}</div><div class="truoc-sau">${nd(ds[i - 1], 'Trước')}${nd(ds[i + 1], 'Tiếp')}</div></article></div></section>`];
  },
  'dao-tao': () => { let n = 0; const dau1 = moiBai().find((b) => !xongBai(b.id) && (!b.noibo || laTv())) || moiBai()[0]; return [tenMuc('dao-tao'), `<section class="bang v"><h1>${esc(chu('dao-tao:h1'))}</h1>${phuDe('dao-tao:phu')}<div class="hang" style="margin-top:26px">${dau1 ? `<a class="nut" href="#/bai/${dau1.id}">${Object.keys(S.td).length ? 'Học tiếp' : 'Vào bài đầu tiên'}</a>` : ''}${suaNut('dao-tao')}</div></section>
    <section class="bang">${S.site.vaitro.map((v) => { const h = `<section class="phan"><div><h2 style="font-size:28px">${esc(v.ten)}</h2><p class="mut" style="margin-top:6px">${esc(v.mo)}</p></div>${dsBai(v.bai, '', n)}</section>`; n += v.bai.length; return h; }).join('')}${laTv() ? '' : `<div class="ghi">${ic('khoa')}<p><b>Bài nội bộ phải đăng nhập mới xem được.</b> Tài khoản mới cần quản trị duyệt trước.</p></div>`}</section>`]; },
  bai: async (id) => {
    const b = moiBai().find((x) => x.id === id); if (!b) return khongCo(); if (b.noibo && !laTv()) return KHOA();
    let d; try { d = await layBai(id); } catch (e) { if (e instanceof Cam) return KHOA(); throw e; }
    const tich = S.td[id] || [], k = d.kiem || [];
    return [b.ten, `<section class="bang v gon"><a class="tiep" href="#/dao-tao">${esc(tenMuc('dao-tao'))} / ${esc(b.vai.ten)}</a><h1 style="font-size:clamp(28px,4vw,40px)">${esc(b.ten)}</h1></section><section class="bang"><div class="doc"><article>${khungVideo(d.video, b.ten)}<div class="than" style="margin-top:${youtube(d.video) ? 32 : 0}px">${d.than ? md(d.than) : '<p class="mut">Bài này chưa có nội dung.</p>'}</div>
      ${k.length ? `<h3 style="margin:36px 0 10px;font-size:24px">Tự kiểm tra</h3><div data-kiem="${id}" data-n="${k.length}">${k.map((x, i) => `<label class="tich"><input type="checkbox" value="${i}"${tich[i] ? ' checked' : ''}>${esc(x)}</label>`).join('')}</div><p class="mut nho" style="margin-top:12px">${S.toi && laTv() ? 'Dấu tích lưu theo tài khoản của bạn.' : 'Dấu tích chỉ lưu trên trình duyệt này.'}</p>` : ''}</article>
      <aside><div style="margin-bottom:16px">${suaNut('dao-tao/' + id)}</div><h3>${esc(b.vai.ten)}</h3>${dsBai(b.vai.bai, id)}</aside></div></section>`];
  },
  moi: () => { const ds = S.site.tools.flatMap((t) => (S.ban[t.id] || t.du || []).map((b) => ({ t, b }))).sort((x, y) => (y.b.ngay ? new Date(y.b.ngay) : Infinity) - (x.b.ngay ? new Date(x.b.ngay) : Infinity) || 0); return [tenMuc('moi'), `<section class="bang v gon"><h1 style="font-size:40px">${esc(chu('moi:h1'))}</h1>${phuDe('moi:phu')}</section><section class="bang gon">${ds.map(({ t, b }) => `<article class="phan" style="border-top:1px solid var(--line)"><div><h2 style="font-size:22px">${esc(t.ten)} ${esc(b.ban)}</h2><p class="mut">${ngay(b.ngay)}</p></div><div class="than">${moi(b)}${b.co ? `<p><a href="${esc(linkTai(t, b.ban))}">Tải bản này</a></p>` : ''}</div></article>`).join('')}</section>`]; },
  trang: async (id) => { const t = S.site.trang.find((x) => x.id === id); if (!t) return khongCo(); if (t.noibo && !laTv()) return KHOA(); let d; try { d = await layBai('trang-' + id); } catch (e) { if (e instanceof Cam) return KHOA(); throw e; } return [t.ten, `<section class="bang v gon"><div class="dau-muc" style="margin:0"><h1 style="font-size:40px">${esc(t.ten)}</h1>${suaNut('trang/' + id)}</div></section><section class="bang"><div class="than">${md(d.than) || '<p class="mut">Trang này chưa có nội dung.</p>'}</div></section>`]; },
  'tai-khoan': (kieu) => !kho.co ? ['', trong('Phần đăng nhập chưa mở')] : canKho() || S.toi ? taiKhoan() : dangNhap(kieu),
  'quan-tri': (a, b) => canKho() || (laSoan() ? quantri(a, b) : S.toi ? khongQuyen() : canVao('Đăng nhập để vào quản trị', 'Dùng tài khoản có quyền sửa web. Đăng nhập xong là vào thẳng phần này.'))
};

let luot = 0, truoc = '', htmlCu = '', daVe = false, khoXong; const choKho = new Promise((r) => { khoXong = r; });
const tenTrang = ([a, b]) => (a === 'bai' ? moiBai().find((x) => x.id === b) : a === 'trang' ? S.site.trang.find((x) => x.id === b) : null)?.ten || (a === 'quan-tri' ? 'Quản trị' : a === 'tai-khoan' ? 'Tài khoản' : tenMuc(a)) || S.site.ten;
export async function ve(giu) {
  if (!S.site) return location.reload();
  const n = ++luot, p = (location.hash.startsWith('#/') ? location.hash.slice(2) : '').split('/').map(decodeURIComponent), f = Object.hasOwn(TRANG, p[0]) ? TRANG[p[0]] : null;
  const m = $('#noi-dung'); let r, khung = false;
  const hen = giu || !daVe ? 0 : setTimeout(() => { if (n !== luot) return; khung = true; htmlCu = ''; veDau(); m.classList.remove('moi'); m.setAttribute('aria-busy', 'true'); m.innerHTML = khungCho(tenTrang(p), p[0] === 'quan-tri'); scrollTo(0, 0); }, 180);
  try {
    if (kho.co && !S.daNap && ['bai', 'trang', 'tai-khoan', 'quan-tri'].includes(p[0])) await Promise.race([choKho, new Promise((x) => setTimeout(x, 12000))]); // chờ biết ai đang đăng nhập
    if (n !== luot) return; r = f ? await f(p[1], p[2]) : khongCo();
  } catch (e) { console.warn(e); r = manLoi(e, p.join('/')); } finally { clearTimeout(hen); }
  const thay = () => {
    if (n !== luot) return; S.sua = false; m.removeAttribute('aria-busy'); veDau(); document.title = (r[0] ? r[0] + ' | ' : '') + S.site.ten;
    if (giu && giu !== 'lai' && r[1] === htmlCu) return; // chữ không đổi thì không vẽ lại, hiệu ứng đang chạy không bị cắt
    htmlCu = r[1]; m.classList.toggle('moi', !giu); m.innerHTML = r[1]; napAnh(m); if (p[0] === 'quan-tri') moNhap();
    if (!giu && truoc !== location.hash) { scrollTo(0, 0); if (truoc) m.focus({ preventScroll: true }); } truoc = location.hash; hienDan(m);
  };
  if (n !== luot) return; if (giu || !daVe || khung) { daVe = true; thay(); } else await chuyen(truoc, location.hash, thay);
}
export function napAnh(g) { g.querySelectorAll('img[data-anh]').forEach(async (i) => { try { const d = await kho.doc('anh/' + i.dataset.anh); if (d && /^data:image\/(webp|png|jpeg);base64,/.test(d.d)) i.src = d.d; else throw 0; } catch (e) { i.replaceWith(Object.assign(document.createElement('p'), { className: 'mut', textContent: 'Không mở được ảnh: ' + i.alt })); } }); }

function tim(q) {
  const k = $('#ket-qua'), h = $('#hd'), bd = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), tu = bd(q).split(/\s+/).filter(Boolean); k.hidden = !tu.length; h.hidden = !!tu.length; if (!tu.length) return;
  const ds = S.site.tools.flatMap((t) => ((S.hd[t.id] || {}).muc || []).map((m) => { const ten = bd(m.ten), than = bd(m.than); return { t, m, d: tu.every((x) => ten.includes(x) || than.includes(x)) ? tu.reduce((a, x) => a + (ten.includes(x) ? 5 : 1), 0) + (than.includes(tu.join(' ')) ? 4 : 0) : 0 }; })).filter((x) => x.d).sort((a, b) => b.d - a.d);
  k.innerHTML = `<h2 style="margin-bottom:16px">${ds.length ? ds.length + ' mục có “' + esc(q) + '”' : 'Không thấy mục nào có “' + esc(q) + '”'}</h2>${ds.map(({ t, m }) => { const s = m.than.replace(/!\[[^\]]*\]\([^)]*\)|\]\([^)]*\)|[*`#>|[\]]/g, '').replace(/\s+/g, ' '), i = Math.max(0, bd(s).indexOf(tu[0]) - 50); return `<div class="dong"><div><a href="#/huong-dan/${t.id}/${m.id}">${esc(m.ten)}</a><p class="mut nho" style="font-weight:400">${esc(t.ten)}. ${i ? '...' : ''}${esc(s.slice(i, i + 150))}...</p></div></div>`; }).join('')}`;
}
async function napTd() { S.td = {}; try { S.td = JSON.parse(localStorage.getItem('tich') || '{}'); } catch (e) { /* bỏ */ } if (laTv()) try { S.td = ((await kho.doc('tiendo/' + S.toi.uid)) || {}).bai || {}; } catch (e) { console.warn(e); } }

document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'mo-menu') { const m = $('#menu').classList.toggle('mo'); b.setAttribute('aria-expanded', m); return; }
  if (b.dataset.a === 'hienmk') { const i = b.previousElementSibling, an = i.type === 'password'; i.type = an ? 'text' : 'password'; b.textContent = an ? 'Ẩn' : 'Hiện'; b.setAttribute('aria-label', an ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'); return; }
  const viec = b.dataset.a;
  if (viec === 'tai-lai') return location.reload();
  if (viec === 'thu-lai') { b.disabled = true; b.textContent = 'Đang thử'; await thuLai(); if (!navigator.onLine) bao('Vẫn chưa có mạng.', 1); return; }
  if (viec === 'chep-loi') { try { await navigator.clipboard.writeText($('.ma-loi span').textContent); bao('Đã chép mã lỗi.'); } catch (x) { getSelection().selectAllChildren($('.ma-loi span')); bao('Trình duyệt không cho chép. Mã lỗi đã được bôi đen, bấm Ctrl+C.', 1); } return; }
  if (viec === 'kiem-lai') { b.disabled = true; b.textContent = 'Đang kiểm tra'; try { await kho.xemLai(); if (S.toi?.mang) throw new Mang(); bao(laTv() ? 'Đã được duyệt.' : 'Vẫn đang chờ duyệt.'); } catch (x) { bao(x.message, 1); } b.disabled = false; b.textContent = 'Kiểm tra lại'; return; }
  try { if (viec === 'vao') { const s = b.querySelector('span'), c = s.textContent; b.disabled = true; s.textContent = 'Đang chờ Google'; try { await kho.vao(); } finally { b.disabled = false; s.textContent = c; } } else if (b.dataset.a === 'vaothu') kho.vaoThu(b.dataset.v); else if (b.dataset.a === 'ra') { boNhap(); S.nho = {}; await kho.ra(); } else if (b.dataset.a) await suKienQt(b); } catch (x) { b.disabled = false; bao(x.message, 1); }
});
document.addEventListener('submit', async (e) => {
  const f = e.target, k = f.dataset.dn; if (!k) return; e.preventDefault();
  const b = $('button.nut', f), s = $('span', b), c = s.textContent, l = $('.loi-vao', f), v = Object.fromEntries(new FormData(f)); l.hidden = true; b.disabled = true; s.textContent = 'Đợi chút';
  try {
    if (k === 'vao') await kho.vaoMk(v.tk, v.mk);
    if (k === 'tao') { if (!v.ten.trim()) throw new Error('Tên đang trống.'); await kho.tao(v.ten.trim(), v.tk, v.mk); }
    if (k === 'quen') { await kho.quen(v.tk); f.reset(); bao('Nếu email này có tài khoản, link đặt lại mật khẩu đã được gửi. Nhớ xem cả mục thư rác.'); }
    if (k === 'doi') { await kho.doiMk(v.cu, v.mk); f.reset(); f.closest('details').open = false; bao('Đã đổi mật khẩu.'); }
  } catch (x) { l.textContent = x.message; l.hidden = false; } finally { b.disabled = false; s.textContent = c; }
});
document.addEventListener('input', (e) => { if (e.target.id === 'tim') tim(e.target.value); });
document.addEventListener('change', async (e) => {
  if (e.target.id === 'chon-tool') { location.hash = '#/huong-dan/' + e.target.value; return; }
  const k = e.target.closest('[data-kiem]'); if (!k) return;
  S.td[k.dataset.kiem] = [...k.querySelectorAll('input')].map((x) => x.checked);
  try { if (laTv()) await luuTd(); else localStorage.setItem('tich', JSON.stringify(S.td)); if (e.target.checked && xongBai(k.dataset.kiem)) { bao('Xong bài này.'); phao(e.target); } } catch (x) { if (x instanceof Mang) { S.tdCho = true; bao('Đang mất mạng. Có mạng lại thì dấu tích tự lưu, đừng đóng trang.', 1); } else bao('Chưa lưu được dấu tích: ' + x.message, 1); }
});
const luuTd = () => kho.luu('tiendo/' + S.toi.uid, { ten: S.toi.ten, bai: S.td, luc: new Date().toISOString() });
const thuLai = async () => { if (!S.site || (navigator.onLine && kho.co && (!S.daNap || S.napLoi || S.toi?.mang))) return location.reload(); await ve('lai'); };
addEventListener('online', async () => {
  if (S.tdCho && laTv()) try { await luuTd(); S.tdCho = false; bao('Có mạng lại, đã lưu dấu tích.'); } catch (e) { console.warn(e); }
  if ($('.loi-trang[data-loi=mang]')) return thuLai();
  const h = $('.hop-loi[data-mang] h3'); if (h) h.textContent = 'Có mạng lại rồi, bấm Lưu lại';
});
// đăng nhập từ một trang bị khóa thì xong việc quay về đúng trang đó
document.addEventListener('click', (e) => { if (e.target.closest('[data-ve]')) sessionStorage.setItem('ve', location.hash); });
const veCho = () => { const h = sessionStorage.getItem('ve'); if (!h || !S.toi || !location.hash.startsWith('#/tai-khoan')) return false; sessionStorage.removeItem('ve'); location.hash = h; return true; };
let quayLai = false;
addEventListener('hashchange', async () => { if (!location.hash.startsWith('#/') && location.hash) return; if (quayLai) { quayLai = false; return; } if (S.sua && location.hash !== truoc) { const moi1 = location.hash; quayLai = true; history.replaceState(null, '', truoc); quayLai = false; if (!await hoi('Phần đang sửa chưa lưu. Bỏ các thay đổi?')) return; boNhap(truoc); S.sua = false; location.hash = moi1; return; } if (!location.hash.startsWith('#/tai-khoan')) sessionStorage.removeItem('ve'); ve(); });
addEventListener('beforeunload', (e) => { if (S.sua) e.preventDefault(); });

async function napKho() { // nội dung sửa trên web thay cho bản gốc đi kèm
  if (!kho.doc) return; const s = await kho.doc('noidung/site'); if (s) {
    S.site = JSON.parse(s.nd); S.site.v = s.v;
    // công cụ mới đi kèm web mà danh sách đã sửa trong Quản trị chưa có thì thêm vào cuối; đã xóa trong Quản trị thì thôi
    const bo = S.site.boTool || []; (S.toolGoc || []).forEach((t) => { if (t.them && !bo.includes(t.id) && !S.site.tools.some((x) => x.id === t.id || x.kho === t.kho)) S.site.tools.push(structuredClone(t)); });
  }
  await Promise.all(S.site.tools.map(async (t) => { const d = await kho.doc('noidung/hd-' + t.id); if (d) S.hd[t.id] = { v: d.v, muc: JSON.parse(d.nd) }; }));
}
(async () => {
  let site, hd, bai; try { [site, hd, bai] = await Promise.all(['site', 'huongdan', 'bai'].map((f) => fetch(`dulieu/${f}.json`, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(`${f}.json ${r.status}`); return r.json(); }))); }
  catch (e) { console.warn(e); $('#dau').innerHTML = `<a class="ten" href="#/">${esc($('.mo-web h1').textContent)}</a>`; [document.title, $('#noi-dung').innerHTML] = manLoi(e, 'du-lieu'); return; }
  S.site = site; S.toolGoc = site.tools; S.baiGoc = bai; S.hd = Object.fromEntries(Object.entries(hd).map(([k, muc]) => [k, { v: 0, muc }])); S.hdGoc = hd; S.site.tools.forEach((t) => { try { S.ban[t.id] = JSON.parse(localStorage.getItem('ban:' + t.kho)).ds; } catch (e) { /* chưa có */ } }); doMau(); if (!kho.co) await napTd();
  let xong = false; const lan1 = () => { if (!xong) { xong = true; ve(); } };
  if (kho.co) { setTimeout(lan1, 2500); moKho(async (u) => { S.toi = u; await napTd(); try { if (!S.daNap) { S.daNap = true; await napKho(); doMau(); } } catch (e) { S.napLoi = true; console.warn('Không đọc được kho', e); } khoXong(); if (veCho()) return; if (xong) { if (!S.sua) await ve(true); } else lan1(); }).catch((e) => { console.warn(e); S.khoLoi = e; khoXong(); bao('Chưa nối được phần đăng nhập.', 1); lan1(); }); } else lan1();
  await Promise.all(S.site.tools.map(async (t) => { S.ban[t.id] = await layBan(t); })); if (!S.sua && ['', 'cong-cu', 'moi'].includes(location.hash.slice(2).split('/')[0])) { xong = true; ve(true); }
})();
