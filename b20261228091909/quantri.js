// Trang quản trị: sửa chữ, công cụ, hướng dẫn, bài học, thêm trang, duyệt thành viên
import { S, $, ve, bao, hoi, layBai, doMau, moiBai, napAnh, ic, mucMenu, CO_SAN, laLink, chu, chuGoc, veDau, tenMuc } from './app.js';
import { md, esc } from './md.js';
import { kho, hienTk, Mang, Cam, Lech } from './kho.js';
import { batKeo, ten as tenDong } from './keo.js';

const TAB = [['chung', 'Trang web'], ['menu', 'Menu đầu trang'], ['cong-cu', 'Công cụ'], ['huong-dan', 'Hướng dẫn'], ['dao-tao', 'Đào tạo'], ['trang', 'Trang thêm'], ['thanh-vien', 'Thành viên'], ['tien-do', 'Tiến độ học']];
const VAI = { cho: 'Chờ duyệt', hoc: 'Người học', sua: 'Người soạn', quantri: 'Quản trị' };
const ma = (t) => (t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'muc') + '-' + Math.random().toString(36).slice(2, 6);
const o = (ten, k, v, gc = '', kieu = 'text') => `<label class="o"><span>${ten}</span>${kieu === 'dai' ? `<textarea name="${k}" rows="5">${esc(v)}</textarea>` : `<input name="${k}" type="${kieu}" value="${esc(v)}">`}${gc ? `<small>${gc}</small>` : ''}</label>`;
const tick = (ten, k, v) => `<label class="chon"><input type="checkbox" name="${k}"${v ? ' checked' : ''}>${ten}</label>`;
const soan = (k, v) => `<div class="o"><span id="l-${k}" style="font-weight:600">Nội dung</span><div class="soan"><div class="thanh">${[['dam', 'Đậm'], ['de', 'Tiêu đề'], ['cham', 'Gạch đầu dòng'], ['so', 'Các bước'], ['link', 'Link'], ['khung', 'Khung nhắc'], ['anh', 'Thêm ảnh'], ['xem', 'Xem trước']].map(([a, t]) => `<button type="button" data-a="s-${a}">${t}</button>`).join('')}<input type="file" accept="image/*" hidden></div><textarea name="${k}" aria-labelledby="l-${k}" spellcheck="false">${esc(v)}</textarea><div class="xem than" hidden></div></div><small class="mut">Dán link YouTube đứng riêng một dòng thì thành khung video.</small></div>`;
const luu = (viec, them = '') => `<div class="luu hang"><button type="button" class="nut" data-a="luu" data-viec="${viec}">Lưu</button>${them}</div>`;
const nho = (a, t, d = '', c = '') => `<button type="button" class="nut be vien ${c}" data-a="${a}" ${d}>${t}</button>`;
const NAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01"/></svg>', GAP = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const nam = (t) => `<button type="button" class="nam" aria-expanded="false" aria-label="Đổi chỗ ${esc(t)}" title="Kéo để đổi chỗ, hoặc bấm để chọn">${NAM}</button><span class="stt" aria-hidden="true"></span>`;
// danh sách kéo thả được; href là chỗ sửa từng mục
const xep = (loai, ds, href, phu = () => '', t = '') => `<ol class="sx" data-sx="${loai}" data-t="${t}">${ds.map((x) => `<li class="kd${x.an ? ' dang-an' : ''}" data-id="${esc(x.id)}" data-ten="${esc(x.ten)}">${nam(x.ten)}<a class="ten" draggable="false" href="${href}${x.id}">${esc(x.ten)}</a>${phu(x)}<a class="nut be vien" href="${href}${x.id}" aria-label="Sửa ${esc(x.ten)}">Sửa</a></li>`).join('')}</ol>`;
const coMenu = (m) => { m.menu ||= structuredClone(mucMenu(m)); return m.menu; }, trenMenu = (id) => mucMenu().some((x) => x.den === 'trang/' + id && !x.an);
const noi = (d) => { if (laLink(d)) return 'Link ngoài'; const [a, b] = d.split('/'); if (!d) return 'Trang chủ'; if (!b) return 'Trang ' + (CO_SAN[a] || a); const x = (a === 'trang' ? S.site.trang : S.site.tools).find((y) => y.id === b); return x ? (a === 'trang' ? 'Trang tự viết' : 'Công cụ ' + x.ten) + (x.noibo ? ', nội bộ' : '') : 'Trang đã bị xóa'; };
const nhom = (t, ds) => ds.length ? `<optgroup label="${t}">${ds.join('')}</optgroup>` : '';
const chonDen = (v, moi) => { const op = (k, t) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(t)}</option>`, lk1 = v !== null && laLink(v); return `<label class="o"><span>Bấm vào thì mở</span><select name="den">${moi ? op('+', 'Trang mới, tôi sẽ tự viết') : ''}${nhom('Trang có sẵn', [op('', 'Trang chủ'), ...Object.entries(CO_SAN).map(([k, t]) => op(k, t))])}${nhom('Trang tự viết', S.site.trang.map((x) => op('trang/' + x.id, x.ten)))}${nhom('Công cụ', S.site.tools.map((x) => op('cong-cu/' + x.id, x.ten)))}<option value="link"${lk1 ? ' selected' : ''}>Link ngoài</option></select></label><div data-link${lk1 ? '' : ' hidden'}>${o('Địa chỉ link', 'link', lk1 ? v : '', 'Ví dụ link Google Drive, nhóm Zalo, kênh YouTube. Mở ở tab mới.')}</div>`; };
const layDen = (f) => { if (f.den !== 'link') return f.den; const l = f.link.trim(); if (!laLink(l)) throw new Error('Link phải bắt đầu bằng https://'); return l; };
const GOI = '<p class="mut goi-y">Nắm biểu tượng sáu chấm rồi kéo để đổi thứ tự. Thả ra là lưu luôn.</p>', KHOA = () => `<span class="mut nho hang" style="gap:6px">${ic('khoa')}Nội bộ</span>`;
const themMo = (nhan, ...a) => `<details class="them-mo"><summary>+ ${nhan}</summary>${them(...a)}</details>`;
const them = (a, ph, d = '') => `<div class="them"><input aria-label="${ph}" placeholder="${ph}"><button type="button" class="nut" data-a="${a}" ${d}>Thêm</button></div>`;
const ve1 = (h) => `<a class="tiep" href="#/quan-tri/${h}">Quay lại danh sách</a>`;
let G = {}, capXong = null; // phần đang sửa; tài khoản vừa cấp, chỉ hiện một lần
const mkMoi = () => { const c = 'abcdefghjkmnpqrstuvwxyz23456789', n = crypto.getRandomValues(new Uint32Array(10)); return [...n].map((x) => c[x % c.length]).join(''); };

export async function quantri(tab = 'chung', id) {
  let r = ''; const s = S.site, qt = S.toi.vai === 'quantri'; G = {};
  if (tab === 'chung') r = `<h2>Trang web</h2><form style="margin-top:20px">${o('Tên web', 'ten', s.ten)}${o('Màu chính', 'mau', s.mau, 'Chữ trên nền này tự đổi đen hoặc trắng cho dễ đọc.', 'color')}${o('Câu lớn ở trang chủ', 'tieude', s.tieude)}${o('Câu nhỏ bên dưới', 'phu', s.phu)}${o('Hình ở trang chủ', 'anh', s.anh || '', 'Link ảnh https, hoặc bấm nút dưới để tải ảnh lên.')}<p style="margin:-8px 0 18px">${nho('anh-tool', 'Tải ảnh lên')}<input type="file" accept="image/*" hidden></p>${o('Dòng ở chân trang', 'chan', s.chan)}<h3 style="margin:34px 0 4px">Các phần ở trang chủ</h3><p class="mut goi-y">Để trống ô nào thì phần đó không hiện nữa.</p>${o('Nút thứ nhất, mở Công cụ', 'nha:nut1', chu('nha:nut1'))}${o('Nút thứ hai, mở Đào tạo', 'nha:nut2', chu('nha:nut2'))}${o('Tên phần công cụ', 'nha:tool', chu('nha:tool'))}${o('Tên phần bài học', 'nha:hoc', chu('nha:hoc'))}${luu('chung')}</form>`;
  else if (tab === 'menu') {
    const x = id && mucMenu().find((y) => y.id === id);
    if (x) { G = { id }; const cs = Object.hasOwn(CO_SAN, x.den); r = `${ve1('menu')}<h2>${esc(x.ten)}</h2><form style="margin-top:20px">${o('Tên trên menu', 'ten', x.ten)}${chonDen(x.den)}${tick('Ẩn khỏi menu', 'an', x.an)}${cs ? `<h3 style="margin:30px 0 14px">Đầu trang này</h3>${o('Câu lớn', 'h1', chu(x.den + ':h1'))}${o('Câu nhỏ bên dưới', 'phu', chu(x.den + ':phu'), 'Để trống thì không hiện.')}` : ''}${luu('menu', (x.den.startsWith('trang/') ? `<a class="nut be vien" href="#/quan-tri/${x.den}">Sửa nội dung trang</a>` : cs && x.den !== 'moi' ? `<a class="nut be vien" href="#/quan-tri/${x.den}">Sửa nội dung bên trong</a>` : '') + nho('xoa-menu', 'Xóa khỏi menu', '', 'do'))}</form>`; }
    else r = `<h2>Menu đầu trang</h2>${GOI}${xep('menu', mucMenu(), '#/quan-tri/menu/', (y) => `<span class="mut nho noi">${esc(noi(y.den))}</span>${nho('an-menu', y.an ? 'Hiện' : 'Ẩn', `data-id="${esc(y.id)}" aria-label="${y.an ? 'Hiện' : 'Ẩn'} ${esc(y.ten)}"`)}`)}<details class="them-mo"><summary>+ Thêm mục vào menu</summary><form data-them-menu class="khung-them">${o('Tên trên menu', 'ten', '')}${chonDen(null, true)}<button type="button" class="nut" data-a="them-menu">Thêm vào menu</button></form></details><p class="mut nho" style="margin-top:20px">Tab Quản trị và nút tài khoản luôn có sẵn, chỉ người soạn và quản trị mới thấy tab Quản trị. ${s.menu ? nho('menu-goc', 'Dùng lại menu ban đầu') : ''}</p>`;
  }
  else if (tab === 'cong-cu') {
    const t = s.tools.find((x) => x.id === id);
    if (t) { G = { id }; r = `${ve1('cong-cu')}<h2>${esc(t.ten)}</h2><form style="margin-top:20px">${o('Tên', 'ten', t.ten)}${o('Mô tả ngắn', 'mo', t.mo)}${o('Yêu cầu máy', 'can', t.can)}${o('Kho GitHub', 'kho', t.kho, 'Dạng tài-khoản/tên-kho. Số bản và thay đổi tự lấy từ đây.')}${o('Tên file tải', 'file', t.file, 'Tên file đính kèm ở mỗi bản trên GitHub.')}${o('Hình', 'anh', t.anh, 'Link ảnh https, hoặc bấm nút dưới để tải ảnh lên.')}<p style="margin:-8px 0 18px">${nho('anh-tool', 'Tải ảnh lên')}<input type="file" accept="image/*" hidden></p>${o('Làm được gì', 'nang', t.nang, 'Mỗi dòng bắt đầu bằng dấu gạch. Chữ giữa hai cặp ** là chữ đậm.', 'dai')}${o('Cài cho máy chưa có', 'moi', t.moi, '', 'dai')}${o('Cập nhật cho máy đã có', 'cu', t.cu, '', 'dai')}${luu('tool', nho('xoa', 'Xóa công cụ', `data-k="tools" data-id="${id}"`, 'do'))}</form>`; }
    else r = `<h2>${esc(tenMuc('cong-cu'))}</h2>${GOI}${xep('tools', s.tools, '#/quan-tri/cong-cu/')}${themMo('Thêm công cụ', 'them-tool', 'Tên công cụ mới')}`;
  } else if (tab === 'huong-dan') {
    const p = location.hash.split('/'), t = s.tools.find((x) => x.id === id) || s.tools[0], h = t && (S.hd[t.id] || { v: 0, muc: [] }), m = h && h.muc.find((x) => x.id === p[4]);
    if (!t) r = '<h2>Hướng dẫn</h2><p>Thêm công cụ trước đã.</p>';
    else if (m) { G = { tool: t.id, id: m.id }; r = `${ve1('huong-dan/' + t.id)}<h2>${esc(m.ten)}</h2><form style="margin-top:20px">${o('Tên mục', 'ten', m.ten)}${soan('than', m.than)}${luu('muc', nho('xoa-muc', 'Xóa mục này', '', 'do'))}</form>`; }
    else r = `<h2>${esc(tenMuc('huong-dan'))}</h2><div class="hang" style="margin:16px 0">${s.tools.map((x) => `<a class="nut be ${x === t ? '' : 'vien'}" href="#/quan-tri/huong-dan/${x.id}">${esc(x.ten)}</a>`).join('')}</div>${GOI}${xep('hd', h.muc, `#/quan-tri/huong-dan/${t.id}/`, undefined, t.id)}${themMo('Thêm mục', 'them-muc', 'Tên mục mới', `data-t="${t.id}"`)}${h.v && S.hdGoc[t.id] ? `<p style="margin-top:28px" class="mut nho">Hướng dẫn này đã được sửa trên web, nên bản đi kèm app mới không tự thay vào. ${nho('ve-goc', 'Dùng lại bản gốc', `data-t="${t.id}"`)}</p>` : ''}`;
  } else if (tab === 'dao-tao' || tab === 'trang') {
    const bai = tab === 'dao-tao', b = id && (bai ? moiBai() : s.trang).find((x) => x.id === id);
    if (b) { const k = bai ? id : 'trang-' + id, d = await layBai(k, true); G = { id, k, bai, v: d.v || 0 }; r = `${ve1(tab)}<h2>${esc(b.ten)}</h2><form style="margin-top:20px">${o(bai ? 'Tên bài' : 'Tên trang', 'ten', b.ten)}${tick('Nội bộ, phải đăng nhập và được duyệt mới xem được', 'noibo', b.noibo)}${bai ? o('Video YouTube', 'video', d.video, 'Dán link. Để trống nếu chưa có. Video để chế độ Không công khai thì ai có link vẫn mở được trên YouTube.') : tick('Hiện trên menu', 'menu', trenMenu(id))}${soan('than', d.than)}${bai ? o('Tự kiểm tra', 'kiem', (d.kiem || []).join('\n'), 'Mỗi dòng là một ô tích.', 'dai') : ''}${luu('bai', `<a class="nut be vien" href="#/${bai ? 'bai' : 'trang'}/${id}">Xem trang</a>` + nho('xoa', bai ? 'Xóa bài' : 'Xóa trang', `data-k="${tab}" data-id="${id}"`, 'do'))}</form>`; }
    else if (bai) r = `<h2>${esc(tenMuc('dao-tao'))}</h2><p class="mut goi-y">Nắm biểu tượng sáu chấm rồi kéo để đổi thứ tự, kéo được cả bài sang vai trò khác. Thả ra là lưu luôn.</p><ol class="sx cac-vai" data-sx="vaitro">${s.vaitro.map((v) => `<li class="khung-vai" data-id="${v.id}" data-ten="${esc(v.ten)}"><div class="dau-the">${nam(v.ten)}<div class="ten"><h3>${esc(v.ten)}</h3>${v.mo ? `<p class="mut nho">${esc(v.mo)}</p>` : ''}</div><button type="button" class="nut be vien" data-doiten aria-expanded="false" aria-label="Đổi tên ${esc(v.ten)}">Đổi tên</button><button type="button" class="gap-nut" data-gap aria-expanded="true" aria-label="Thu gọn hoặc mở ${esc(v.ten)}">${GAP}</button></div><form data-vai="${v.id}" hidden>${o('Tên vai trò', 'ten', v.ten)}${o('Mô tả', 'mo', v.mo)}<div class="hang"><button type="button" class="nut be" data-a="luu-vai" data-id="${v.id}">Lưu tên</button>${nho('xoa', 'Xóa vai trò', `data-k="vaitro" data-id="${v.id}"`, 'do')}</div></form><div class="than-the">${xep('bai', v.bai, '#/quan-tri/dao-tao/', (x) => x.noibo ? KHOA() : '', v.id)}${themMo('Thêm bài', 'them-bai', 'Tên bài mới', `data-t="${v.id}"`)}</div></li>`).join('')}</ol>${themMo('Thêm vai trò', 'them-vai', 'Ví dụ: Người làm thumbnail')}`;
    else r = `<h2>Trang thêm</h2><p class="mut" style="margin:8px 0 16px">Trang tự viết, ví dụ nội quy hay liên hệ. Chọn được có hiện trên menu không.</p>${s.trang.length > 1 ? GOI : ''}${xep('trang', s.trang, '#/quan-tri/trang/', (x) => `<span class="mut nho">${[trenMenu(x.id) ? 'Trên menu' : '', x.noibo ? 'Nội bộ' : ''].filter(Boolean).join(', ')}</span>`)}${themMo('Thêm trang', 'them-trang', 'Tên trang mới')}`;
  } else if (!qt) r = '<h2>Chỉ quản trị xem được phần này</h2>';
  else if (tab === 'thanh-vien') { const ds = (await kho.ds('nguoi')).sort((a, b) => (b.vai === 'cho') - (a.vai === 'cho') || a.ten.localeCompare(b.ten)); r = `<h2>Thành viên</h2><p class="mut" style="margin:8px 0 16px">Người mới đăng nhập sẽ hiện ở đầu danh sách. Đổi vai là có hiệu lực ngay.</p>${capXong ? `<div class="ghi vua-cap"><div><b>Đã cấp tài khoản cho ${esc(capXong.ten)}</b><pre>${esc(capXong.chu)}</pre><p class="nho mut">Mật khẩu chỉ hiện lần này, copy gửi cho người đó ngay.</p>${nho('copy-tk', 'Copy để gửi')}</div></div>` : ''}<details class="cap"${capXong ? '' : ds.length < 2 ? ' open' : ''}><summary>Cấp tài khoản mới</summary><form data-cap><div class="cap-o">${o('Tên người dùng', 'ten', '', 'Tên thật để dễ nhận ra.')}${o('Tài khoản', 'tk', '', 'Ví dụ: tuan.dung. Dùng email thật thì người đó tự lấy lại được mật khẩu.')}${o('Mật khẩu', 'mk', mkMoi(), 'Đã tạo sẵn, sửa được. Ít nhất 8 ký tự.')}<label class="o"><span>Vai</span><select name="vai">${['hoc', 'sua', 'quantri'].map((k) => `<option value="${k}">${VAI[k]}</option>`).join('')}</select></label></div><button type="button" class="nut" data-a="cap-tk">Cấp tài khoản</button></form></details>${ds.map((x) => `<div class="dong"><div>${esc(x.ten)}<p class="mut nho" style="font-weight:400">${esc(hienTk(x.email))}${x.cap ? '. Tài khoản được cấp' : x.xm === false ? '. <b>Email chưa xác minh</b>, hỏi lại người đó trước khi duyệt' : ''}</p></div>${x.id === S.toi.uid ? `<span class="mut">${VAI[x.vai]}, là bạn</span>` : `<select data-nguoi="${esc(x.id)}" data-cu="${x.vai}" aria-label="Vai của ${esc(x.ten)}" style="width:170px">${Object.entries(VAI).map(([k, t]) => `<option value="${k}"${k === x.vai ? ' selected' : ''}>${t}</option>`).join('')}</select>${nho('xoa-nguoi', 'Xóa', `data-id="${esc(x.id)}"`, 'do')}`}</div>`).join('')}`; }
  else if (tab === 'tien-do') { const [ng, td] = await Promise.all([kho.ds('nguoi'), kho.ds('tiendo')]), bs = moiBai(); r = `<h2>Tiến độ học</h2><p class="mut" style="margin:8px 0 16px">Một bài tính là xong khi đã tích hết phần tự kiểm tra.</p><div class="cuon"><table><thead><tr><th>Người học</th><th>Xong</th><th>Bài gần nhất chưa xong</th></tr></thead><tbody>${ng.filter((x) => x.vai !== 'cho').map((x) => { const t = (td.find((y) => y.id === x.id) || {}).bai || {}, xong = (b) => t[b.id]?.length && t[b.id].every(Boolean), con = bs.find((b) => !xong(b)); return `<tr><td>${esc(x.ten)}</td><td>${bs.filter(xong).length} / ${bs.length}</td><td>${con ? esc(con.ten) : 'Đã xong hết'}</td></tr>`; }).join('')}</tbody></table></div>`; }
  return ['Quản trị', `<section class="bang gon"><div class="qt"><nav class="muc-luc" aria-label="Quản trị">${TAB.filter(([k]) => qt || !['thanh-vien', 'tien-do'].includes(k)).map(([k, t]) => `<a href="#/quan-tri/${k}"${k === tab ? ' aria-current="page"' : ''}>${esc(CO_SAN[k] ? tenMuc(k) : t)}</a>`).join('')}</nav><div>${r}</div></div></section>`];
}

// lưu lần lượt: kéo liên tiếp mấy cái thì cái sau chờ cái trước, không tự báo trùng
let hangDoi = Promise.resolve();
const xepHang = (f) => { const r = hangDoi.then(f); hangDoi = r.catch(() => { }); return r; };
const luuSite = (doi) => xepHang(async () => { const m = structuredClone(S.site); const r = doi(m); m.v = await kho.luuCoSo('noidung/site', { v: S.site.v || 0, nd: JSON.stringify(m) }); S.site = m; doMau(); return r; });
const luuHd = (t, doi) => xepHang(async () => { const h = S.hd[t] || { v: 0, muc: [] }, muc = structuredClone(h.muc); doi(muc); S.hd[t] = { v: await kho.luuCoSo('noidung/hd-' + t, { v: h.v, nd: JSON.stringify(muc) }), muc }; });
const timBai = (m, id) => m.vaitro.flatMap((v) => v.bai).find((x) => x.id === id);
const theo = (a, ids) => a.sort((x, y) => (ids.indexOf(x.id) + 1 || 1e9) - (ids.indexOf(y.id) + 1 || 1e9));
batKeo(async (ol, li) => {
  const loai = ol.dataset.sx, ids = (o) => [...o.children].map((x) => x.dataset.id), ds = ids(ol), hash = location.hash;
  const vai = loai === 'bai' && [...document.querySelectorAll('.qt [data-sx=bai]')].map((x) => [x.dataset.t, ids(x)]);
  try {
    if (loai === 'hd') await luuHd(ol.dataset.t, (m) => { theo(m, ds); });
    else await luuSite((m) => {
      if (loai === 'menu') coMenu(m); if (!vai) return void theo(m[loai], ds);
      const o = Object.fromEntries(vai.flatMap(([v, b]) => b.map((x) => [x, v]))), het = m.vaitro.flatMap((v) => v.bai.map((x) => [o[x.id] || v.id, x]));
      m.vaitro.forEach((v) => { v.bai = theo(het.filter(([t]) => t === v.id).map(([, x]) => x), (vai.find(([t]) => t === v.id) || [0, []])[1]); });
    });
    bao(`Đã lưu thứ tự. “${tenDong(li)}” ở vị trí ${ds.indexOf(li.dataset.id) + 1}.`);
    if (loai === 'menu') veDau();
  } catch (e) { bao(e.message, 1); if (location.hash === hash) ve('lai'); }
});

export async function taiAnh(file, noibo) { // thu nhỏ ngay trong trình duyệt rồi mới lưu, mỗi ảnh dưới 900 KB
  const b = await createImageBitmap(file).catch(() => { throw new Error('File này không phải ảnh mở được.'); }); let canh = 1400, d;
  for (let q = .85; ; q -= .12) { const k = Math.min(1, canh / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); d = c.toDataURL('image/webp', q); if (d.length < 9e5) break; if (q < .4) { q = .85; canh *= .7; } }
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); await kho.luu('anh/' + id, { noibo: !!noibo, d }); return 'anh:' + id;
}
const chonAnh = (inp) => new Promise((r) => { inp.onchange = () => { r(inp.files[0]); inp.value = ''; }; inp.click(); });
function chen(t, dau, cuoi, mau, dong) { const a = t.selectionStart, b = t.selectionEnd, chu = t.value.slice(a, b) || mau; let s = dong ? chu.split('\n').map((x, i) => (typeof dau === 'function' ? dau(i) : dau) + x).join('\n') : dau + chu + cuoi; if (dong && a && t.value[a - 1] !== '\n') s = '\n\n' + s; t.setRangeText(s, a, b, 'select'); t.focus(); S.sua = true; }

const datChu = (m, k, v) => { v = v.trim(); m.chu ||= {}; if (v === chuGoc(k)) delete m.chu[k]; else m.chu[k] = v; };
const LUU = {
  chung: (f) => luuSite((m) => { if (!f.ten.trim()) throw new Error('Tên web đang trống.'); for (const k in f) if (k.includes(':')) datChu(m, k, f[k]); else m[k] = f[k]; }),
  menu: async (f) => { if (!f.ten.trim()) throw new Error('Tên trên menu đang trống.'); const den = layDen(f), cu = mucMenu().find((x) => x.id === G.id).den; await luuSite((m) => { Object.assign(coMenu(m).find((x) => x.id === G.id), { ten: f.ten.trim(), den, an: !!f.an }); if ('h1' in f) ['h1', 'phu'].forEach((k) => datChu(m, cu + ':' + k, f[k])); }); veDau(); },
  tool: (f) => luuSite((m) => { if (!f.ten.trim()) throw new Error('Tên công cụ đang trống.'); if (f.kho && !/^[\w.-]+\/[\w.-]+$/.test(f.kho)) throw new Error('Kho GitHub phải có dạng tài-khoản/tên-kho.'); Object.assign(m.tools.find((x) => x.id === G.id), f); }),
  muc: (f) => luuHd(G.tool, (m) => Object.assign(m.find((x) => x.id === G.id), f)),
  bai: async (f) => {
    if (!f.ten.trim()) throw new Error('Tên đang trống.'); const nb = !!f.noibo, g = G;
    const anh = [...f.than.matchAll(/\(anh:([\w-]+)\)/g)].map((x) => x[1]); for (const a of anh) await kho.sua('anh/' + a, { noibo: nb }).catch(() => { });
    // chuyển sang nội bộ thì khóa nội dung trước, đổi nhãn sau
    g.v = await kho.luuCoSo('bai/' + g.k, { v: g.v, noibo: nb, video: (f.video || '').trim(), than: f.than, kiem: (f.kiem || '').split('\n').map((x) => x.trim()).filter(Boolean) });
    const cu = g.bai ? timBai(S.site, g.id) : S.site.trang.find((x) => x.id === g.id);
    if (cu.ten !== f.ten || !!cu.noibo !== nb || (!g.bai && trenMenu(g.id) !== !!f.menu)) await luuSite((m) => {
      if (!g.bai) { const mn = coMenu(m), den = 'trang/' + g.id, x = mn.find((y) => y.den === den); if (x) { x.an = !f.menu; if (x.ten === cu.ten) x.ten = f.ten; } else if (f.menu) mn.push({ id: 'trang-' + g.id, ten: f.ten, den }); }
      Object.assign(g.bai ? timBai(m, g.id) : m.trang.find((x) => x.id === g.id), { ten: f.ten, noibo: nb });
    });
    if (!g.bai) veDau();
  }
};
// Bài viết dở: giữ trong trình duyệt tới khi lưu được, hoặc người viết tự bỏ
let henNhap = 0; const NHAP = 'nhap:', chinh = () => $('[data-a=luu]')?.closest('form');
export function boNhap(h) { clearTimeout(henNhap); if (h) return localStorage.removeItem(NHAP + h); Object.keys(localStorage).filter((k) => k.startsWith(NHAP)).forEach((k) => localStorage.removeItem(k)); }
const giuNhap = (f, h = location.hash) => { clearTimeout(henNhap); try { localStorage.setItem(NHAP + h, JSON.stringify({ uid: S.toi.uid, luc: Date.now(), d: Object.fromEntries(new FormData(f)) })); return true; } catch (e) { return false; } };
const docNhap = () => { try { const n = JSON.parse(localStorage.getItem(NHAP + location.hash)); return n && n.uid === S.toi.uid ? n : null; } catch (e) { return null; } };
export function moNhap() {
  const f = chinh(), n = f && docNhap(); if (!n) return;
  const nay = Object.fromEntries(new FormData(f)), nl = (o) => JSON.stringify(Object.entries(o).map(([k, v]) => [k, String(v).replace(/\r\n/g, '\n')]).sort()); if (nl(nay) === nl(n.d)) return boNhap(location.hash);
  f.insertAdjacentHTML('beforebegin', `<div class="ghi viet-do" role="status"><div><b>Có phần viết dở chưa lưu</b><p>Viết lúc ${esc(new Date(n.luc).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }))}. Bên dưới đang là bản đã lưu trên web.</p><div class="hang"><button type="button" class="nut be" data-a="nhap-dung">Dùng phần viết dở</button>${nho('nhap-bo', 'Bỏ đi')}</div></div></div>`);
  setTimeout(() => { const v = $('.viet-do'), r = v && v.getBoundingClientRect(); if (r && (r.top < 70 || r.bottom > innerHeight)) v.scrollIntoView({ block: 'center' }); }, 60);
}
const chepForm = async (f) => { const t = [...f.elements].filter((x) => x.name && !['checkbox', 'color'].includes(x.type) && x.value.trim()).map((x) => `${x.name === 'than' ? 'Nội dung' : $('span', x.closest('.o'))?.textContent || x.name}:\n${x.value}`).join('\n\n'); try { await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } };
async function luuHong(f, e) {
  const con = giuNhap(f); S.sua = true; $('#tb').replaceChildren();
  if (e instanceof Lech) {
    if (!await hoi('Nếu lưu bây giờ thì phần của họ sẽ mất. Chép phần của bạn ra trước, mở bản mới nhất rồi dán vào.', { h: 'Người khác vừa sửa phần này', co: 'Chép rồi mở bản mới', khong: 'Quay lại' })) return;
    if (!await chepForm(f) && !con) return bao('Trình duyệt không cho chép. Bôi đen phần bạn viết rồi bấm Ctrl+C trước khi tải lại trang.', 1);
    S.sua = false; location.reload(); return;
  }
  const mang = e instanceof Mang; if (!mang && !(e instanceof Cam) && !e.code && !(e instanceof TypeError)) throw e; // lỗi điền thiếu thì chỉ nhắc nhẹ
  const h = mang ? (navigator.onLine ? 'Chưa lưu được, mạng quá chậm' : 'Chưa lưu được, máy đang mất mạng') : e instanceof Cam ? 'Chưa lưu được, tài khoản không còn quyền sửa' : 'Chưa lưu được, web gặp lỗi';
  $('.luu', f).insertAdjacentHTML('beforebegin', `<div class="hop-loi" role="alert"${mang ? ' data-mang' : ''}><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v5M12 17v.5M12 3l9.500 17h-19z"/></svg><div><h3>${h}</h3><p>${con ? 'Phần vừa viết vẫn còn nguyên trên máy này, tắt trang mở lại cũng không mất.' : 'Đừng đóng trang này. Bấm Chép nội dung rồi dán tạm ra chỗ khác.'}${mang || e instanceof Cam ? '' : ` Mã lỗi: ${esc(String(e.code || e.message).slice(0, 120))}`}</p><div class="hang"><button type="button" class="nut" data-a="luu-lai">Lưu lại</button><button type="button" class="nut vien" data-a="chep-nd">Chép nội dung</button></div></div></div>`);
  $('.hop-loi', f).scrollIntoView({ block: 'center' });
}
export async function suKienQt(b) {
  const a = b.dataset.a, d = b.dataset;
  if (a.startsWith('s-')) {
    const k = b.closest('.soan'), t = $('textarea', k), x = $('.xem', k);
    if (a === 's-xem') { x.hidden = !x.hidden; t.hidden = !x.hidden; b.setAttribute('aria-pressed', !x.hidden); if (!x.hidden) { x.innerHTML = md(t.value); napAnh(x); } return; }
    if (t.hidden) return bao('Tắt Xem trước rồi mới sửa được.');
    if (a === 's-dam') chen(t, '**', '**', 'chữ đậm'); if (a === 's-de') chen(t, '### ', '', 'Tiêu đề', 1); if (a === 's-cham') chen(t, '- ', '', 'Ý thứ nhất', 1); if (a === 's-so') chen(t, (i) => i + 1 + '. ', '', 'Bước thứ nhất', 1); if (a === 's-link') chen(t, '[', '](https://)', 'chữ hiện ra'); if (a === 's-khung') chen(t, '> ', '', 'Điều cần nhắc', 1);
    if (a === 's-anh') { const f = await chonAnh($('input[type=file]', k)); if (!f) return; b.disabled = true; try { const u = await taiAnh(f, b.closest('form').elements.noibo?.checked); t.selectionStart = t.selectionEnd; chen(t, '\n\n![', `](${u})\n\n`, f.name.replace(/\.\w+$/, '').replace(/[[\]()]/g, '')); } finally { b.disabled = false; } } return;
  }
  if (a === 'anh-tool') { const f = await chonAnh($('input[type=file]', b.parentNode)); if (f) { b.closest('form').elements.anh.value = await taiAnh(f, false); S.sua = true; bao('Đã tải ảnh, bấm Lưu để dùng.'); } return; }
  if (a === 'luu') { const f = b.closest('form'), h = location.hash; $('.hop-loi', f)?.remove(); b.disabled = true; b.textContent = 'Đang lưu';
    try { await LUU[d.viec](Object.fromEntries(new FormData(f))); if (location.hash === h) { S.sua = false; $('.viet-do')?.remove(); } boNhap(h); bao('Đã lưu.'); if (d.viec === 'chung') ve(true); } catch (e) { if (f.isConnected) await luuHong(f, e); else throw e; } finally { b.disabled = false; b.textContent = 'Lưu'; } return; }
  if (a === 'luu-lai') { $('[data-a=luu]', b.closest('form')).click(); return; }
  if (a === 'chep-nd') { if (!await chepForm(b.closest('form'))) throw new Error('Trình duyệt không cho chép. Bôi đen nội dung rồi bấm Ctrl+C.'); bao('Đã chép nội dung.'); return; }
  if (a === 'nhap-bo') { boNhap(location.hash); b.closest('.viet-do').remove(); return; }
  if (a === 'nhap-dung') { const f = chinh(), n = docNhap(); if (n) for (const x of f.elements) if (x.name) { if (x.type === 'checkbox') x.checked = x.name in n.d; else if (x.name in n.d) x.value = n.d[x.name]; } f.elements.den?.dispatchEvent(new Event('change', { bubbles: true })); S.sua = true; b.closest('.viet-do').remove(); bao('Đã đưa phần viết dở vào. Xem lại rồi bấm Lưu.'); return; }
  if (a === 'cap-tk') { const f = Object.fromEntries(new FormData(b.closest('form'))); if (!f.ten.trim() || !f.tk.trim()) throw new Error('Điền tên người dùng và tài khoản đã.'); b.disabled = true; try { await kho.capTk(f.tk, f.ten.trim(), f.mk, f.vai); } finally { b.disabled = false; } capXong = { ten: f.ten.trim(), chu: `Web: ${location.href.split(/[?#]/)[0]}\nTài khoản: ${f.tk.trim().toLowerCase()}\nMật khẩu: ${f.mk}` }; await ve(true); capXong = null; return; }
  if (a === 'copy-tk') { await navigator.clipboard.writeText($('pre', b.parentNode).textContent); bao('Đã copy.'); return; }
  const dongY = async (t) => { if (!await hoi(t)) throw null; };
  const ten = () => { const i = $('input', b.parentNode), v = i.value.trim(); if (!v) { i.focus(); throw new Error('Gõ tên trước đã.'); } return v; };
  try {
    if (a === 'them-menu') {
      const f = Object.fromEntries(new FormData(b.closest('form'))), t = f.ten.trim(); if (!t) { b.closest('form').elements.ten.focus(); throw new Error('Gõ tên trên menu trước đã.'); }
      const id = ma(t), trang = f.den === '+', den = trang ? 'trang/' + id : layDen(f); if (trang) await kho.luu('bai/trang-' + id, { noibo: false, than: '' });
      await luuSite((m) => { if (trang) m.trang.push({ id, ten: t, noibo: false }); coMenu(m).push({ id: trang ? 'trang-' + id : id, ten: t, den }); }); if (trang) { location.hash = '#/quan-tri/trang/' + id; bao('Đã thêm vào menu. Giờ viết nội dung cho trang này.'); return; } bao('Đã thêm vào menu.');
    }
    else if (a === 'an-menu') await luuSite((m) => { const x = coMenu(m).find((y) => y.id === d.id); x.an = !x.an; });
    else if (a === 'xoa-menu') { await dongY('Xóa mục này khỏi menu? Nội dung bên trong vẫn còn, sau thêm lại được.'); await luuSite((m) => { coMenu(m); m.menu = m.menu.filter((x) => x.id !== G.id); }); S.sua = false; location.hash = '#/quan-tri/menu'; return; }
    else if (a === 'menu-goc') { await dongY('Bỏ các thay đổi và dùng lại menu ban đầu? Trang tự viết vẫn còn trong mục Trang thêm.'); await luuSite((m) => { delete m.menu; }); }
    else if (a === 'them-tool') { const t = ten(), id = ma(t); await luuSite((m) => { m.tools.push({ id, ten: t, mo: '', can: '', kho: '', file: '', anh: '', nang: '', moi: '', cu: '', du: [] }); }); location.hash = '#/quan-tri/cong-cu/' + id; return; }
    else if (a === 'them-muc') { const t = ten(), id = ma(t); await luuHd(d.t, (m) => { m.push({ id, ten: t, than: '' }); }); location.hash = `#/quan-tri/huong-dan/${d.t}/${id}`; return; }
    else if (a === 'them-bai') { const t = ten(), id = ma(t); await kho.luu('bai/' + id, { noibo: true, video: '', than: '', kiem: [] }); await luuSite((m) => { m.vaitro.find((v) => v.id === d.t).bai.push({ id, ten: t, noibo: true }); }); location.hash = '#/quan-tri/dao-tao/' + id; return; }
    else if (a === 'them-vai') { const t = ten(); await luuSite((m) => { m.vaitro.push({ id: ma(t), ten: t, mo: '', bai: [] }); }); }
    else if (a === 'them-trang') { const t = ten(), id = ma(t); await kho.luu('bai/trang-' + id, { noibo: true, than: '' }); await luuSite((m) => { m.trang.push({ id, ten: t, menu: false, noibo: true }); }); location.hash = '#/quan-tri/trang/' + id; return; }
    else if (a === 'luu-vai') { const f = Object.fromEntries(new FormData(b.closest('form'))); if (!f.ten.trim()) throw new Error('Tên vai trò đang trống.'); await luuSite((m) => { Object.assign(m.vaitro.find((v) => v.id === d.id), f); }); bao('Đã lưu.'); }
    else if (a === 've-goc') { await dongY('Bỏ mọi phần đã sửa trong hướng dẫn này và dùng lại bản gốc?'); await kho.xoa('noidung/hd-' + d.t); S.hd[d.t] = { v: 0, muc: S.hdGoc[d.t] }; }
    else if (a === 'xoa-muc') { await dongY('Xóa mục này? Không lấy lại được.'); await luuHd(G.tool, (m) => { m.splice(m.findIndex((x) => x.id === G.id), 1); }); S.sua = false; location.hash = '#/quan-tri/huong-dan/' + G.tool; return; }
    else if (a === 'xoa') {
      if (d.k === 'vaitro' && S.site.vaitro.find((v) => v.id === d.id).bai.length) throw new Error('Vai trò này còn bài. Xóa hết bài trước đã.');
      await dongY('Xóa hẳn? Không lấy lại được.'); await luuSite((m) => { if (d.k === 'dao-tao') m.vaitro.forEach((v) => { v.bai = v.bai.filter((x) => x.id !== d.id); }); else { if (d.k === 'tools') m.boTool = [...new Set([...(m.boTool || []), d.id])]; m[d.k] = m[d.k].filter((x) => x.id !== d.id); if (m.menu) m.menu = m.menu.filter((x) => x.den !== { trang: 'trang/', tools: 'cong-cu/' }[d.k] + d.id); } });
      if (d.k === 'dao-tao') await kho.xoa('bai/' + d.id); if (d.k === 'trang') await kho.xoa('bai/trang-' + d.id); S.sua = false; if (d.k !== 'vaitro') { location.hash = '#/quan-tri/' + (d.k === 'tools' ? 'cong-cu' : d.k); return; }
    } else if (a === 'xoa-nguoi') { await dongY('Xóa người này khỏi danh sách? Họ đăng nhập lại thì phải chờ duyệt.'); await kho.xoa('nguoi/' + d.id); }
    ve(true);
  } catch (e) { if (e) throw e; }
}
document.addEventListener('input', (e) => { if (e.target.closest('.qt form') && !e.target.closest('[data-vai], [data-cap], [data-them-menu]')) { S.sua = true; const f = chinh(), h = location.hash; clearTimeout(henNhap); if (f) henNhap = setTimeout(() => { if (f.isConnected && S.sua) giuNhap(f, h); }, 400); } });
document.addEventListener('submit', (e) => { e.preventDefault(); const b = $('[data-a=luu],[data-a=luu-vai],[data-a=cap-tk],[data-a=them-menu]', e.target); if (b) b.click(); });
document.addEventListener('change', async (e) => { const s = e.target; if (s.name === 'den' && s.closest('.qt')) { $('[data-link]', s.form).hidden = s.value !== 'link'; return; } if (!s.dataset || !s.dataset.nguoi) return; try { await kho.sua('nguoi/' + s.dataset.nguoi, { vai: s.value }); s.dataset.cu = s.value; bao('Đã đổi vai.'); } catch (x) { s.value = s.dataset.cu; bao(x.message, 1); } });
