// Trang quản trị: sửa chữ, công cụ, hướng dẫn, bài học, thêm trang, duyệt thành viên
import { S, $, ve, bao, hoi, layBai, doMau, moiBai, napAnh, ic } from './app.js';
import { md, esc } from './md.js';
import { kho, hienTk } from './kho.js';

const TAB = [['chung', 'Trang web'], ['cong-cu', 'Công cụ'], ['huong-dan', 'Hướng dẫn'], ['dao-tao', 'Đào tạo'], ['trang', 'Trang thêm'], ['thanh-vien', 'Thành viên'], ['tien-do', 'Tiến độ học']];
const VAI = { cho: 'Chờ duyệt', hoc: 'Người học', sua: 'Người soạn', quantri: 'Quản trị' };
const ma = (t) => (t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'muc') + '-' + Math.random().toString(36).slice(2, 6);
const o = (ten, k, v, gc = '', kieu = 'text') => `<label class="o"><span>${ten}</span>${kieu === 'dai' ? `<textarea name="${k}" rows="5">${esc(v)}</textarea>` : `<input name="${k}" type="${kieu}" value="${esc(v)}">`}${gc ? `<small>${gc}</small>` : ''}</label>`;
const tick = (ten, k, v) => `<label class="chon"><input type="checkbox" name="${k}"${v ? ' checked' : ''}>${ten}</label>`;
const soan = (k, v) => `<div class="o"><span id="l-${k}" style="font-weight:600">Nội dung</span><div class="soan"><div class="thanh">${[['dam', 'Đậm'], ['de', 'Tiêu đề'], ['cham', 'Gạch đầu dòng'], ['so', 'Các bước'], ['link', 'Link'], ['khung', 'Khung nhắc'], ['anh', 'Thêm ảnh'], ['xem', 'Xem trước']].map(([a, t]) => `<button type="button" data-a="s-${a}">${t}</button>`).join('')}<input type="file" accept="image/*" hidden></div><textarea name="${k}" aria-labelledby="l-${k}" spellcheck="false">${esc(v)}</textarea><div class="xem than" hidden></div></div><small class="mut">Dán link YouTube đứng riêng một dòng thì thành khung video.</small></div>`;
const luu = (viec, them = '') => `<div class="luu hang"><button type="button" class="nut" data-a="luu" data-viec="${viec}">Lưu</button>${them}</div>`;
const nho = (a, t, d = '', c = '') => `<button type="button" class="nut be vien ${c}" data-a="${a}" ${d}>${t}</button>`;
const lenxuong = (kieu, i, n, them = '') => (i ? nho('doicho', 'Lên', `data-k="${kieu}" data-i="${i}" data-j="${i - 1}" ${them}`) : '') + (i < n - 1 ? nho('doicho', 'Xuống', `data-k="${kieu}" data-i="${i}" data-j="${i + 1}" ${them}`) : '');
const them = (a, ph, d = '') => `<div class="them"><input aria-label="${ph}" placeholder="${ph}"><button type="button" class="nut" data-a="${a}" ${d}>Thêm</button></div>`;
const ve1 = (h) => `<a class="tiep" href="#/quan-tri/${h}">Quay lại danh sách</a>`;
let G = {}, capXong = null; // phần đang sửa; tài khoản vừa cấp, chỉ hiện một lần
const mkMoi = () => { const c = 'abcdefghjkmnpqrstuvwxyz23456789', n = crypto.getRandomValues(new Uint32Array(10)); return [...n].map((x) => c[x % c.length]).join(''); };

export async function quantri(tab = 'chung', id) {
  let r = ''; const s = S.site, qt = S.toi.vai === 'quantri'; G = {};
  if (tab === 'chung') r = `<h2>Trang web</h2><form style="margin-top:20px">${o('Tên web', 'ten', s.ten)}${o('Màu chính', 'mau', s.mau, 'Chữ trên nền này tự đổi đen hoặc trắng cho dễ đọc.', 'color')}${o('Câu lớn ở trang chủ', 'tieude', s.tieude)}${o('Câu nhỏ bên dưới', 'phu', s.phu)}${o('Hình ở trang chủ', 'anh', s.anh || '', 'Link ảnh https, hoặc bấm nút dưới để tải ảnh lên.')}<p style="margin:-8px 0 18px">${nho('anh-tool', 'Tải ảnh lên')}<input type="file" accept="image/*" hidden></p>${o('Dòng ở chân trang', 'chan', s.chan)}${luu('chung')}</form>`;
  else if (tab === 'cong-cu') {
    const t = s.tools.find((x) => x.id === id);
    if (t) { G = { id }; r = `${ve1('cong-cu')}<h2>${esc(t.ten)}</h2><form style="margin-top:20px">${o('Tên', 'ten', t.ten)}${o('Mô tả ngắn', 'mo', t.mo)}${o('Yêu cầu máy', 'can', t.can)}${o('Kho GitHub', 'kho', t.kho, 'Dạng tài-khoản/tên-kho. Số bản và thay đổi tự lấy từ đây.')}${o('Tên file tải', 'file', t.file, 'Tên file đính kèm ở mỗi bản trên GitHub.')}${o('Hình', 'anh', t.anh, 'Link ảnh https, hoặc bấm nút dưới để tải ảnh lên.')}<p style="margin:-8px 0 18px">${nho('anh-tool', 'Tải ảnh lên')}<input type="file" accept="image/*" hidden></p>${o('Làm được gì', 'nang', t.nang, 'Mỗi dòng bắt đầu bằng dấu gạch. Chữ giữa hai cặp ** là chữ đậm.', 'dai')}${o('Cài cho máy chưa có', 'moi', t.moi, '', 'dai')}${o('Cập nhật cho máy đã có', 'cu', t.cu, '', 'dai')}${luu('tool', nho('xoa', 'Xóa công cụ', `data-k="tools" data-id="${id}"`, 'do'))}</form>`; }
    else r = `<h2>Công cụ</h2><div style="margin-top:16px">${s.tools.map((x, i) => `<div class="dong"><a href="#/quan-tri/cong-cu/${x.id}">${esc(x.ten)}</a>${lenxuong('tools', i, s.tools.length)}</div>`).join('')}</div>${them('them-tool', 'Tên công cụ mới')}`;
  } else if (tab === 'huong-dan') {
    const p = location.hash.split('/'), t = s.tools.find((x) => x.id === id) || s.tools[0], h = t && (S.hd[t.id] || { v: 0, muc: [] }), m = h && h.muc.find((x) => x.id === p[4]);
    if (!t) r = '<h2>Hướng dẫn</h2><p>Thêm công cụ trước đã.</p>';
    else if (m) { G = { tool: t.id, id: m.id }; r = `${ve1('huong-dan/' + t.id)}<h2>${esc(m.ten)}</h2><form style="margin-top:20px">${o('Tên mục', 'ten', m.ten)}${soan('than', m.than)}${luu('muc', nho('xoa-muc', 'Xóa mục này', '', 'do'))}</form>`; }
    else r = `<h2>Hướng dẫn</h2><div class="hang" style="margin:16px 0">${s.tools.map((x) => `<a class="nut be ${x === t ? '' : 'vien'}" href="#/quan-tri/huong-dan/${x.id}">${esc(x.ten)}</a>`).join('')}</div>${h.muc.map((x, i) => `<div class="dong"><a href="#/quan-tri/huong-dan/${t.id}/${x.id}">${esc(x.ten)}</a>${lenxuong('hd', i, h.muc.length, `data-t="${t.id}"`)}</div>`).join('')}${them('them-muc', 'Tên mục mới', `data-t="${t.id}"`)}${h.v && S.hdGoc[t.id] ? `<p style="margin-top:28px" class="mut nho">Hướng dẫn này đã được sửa trên web, nên bản đi kèm app mới không tự thay vào. ${nho('ve-goc', 'Dùng lại bản gốc', `data-t="${t.id}"`)}</p>` : ''}`;
  } else if (tab === 'dao-tao' || tab === 'trang') {
    const bai = tab === 'dao-tao', b = id && (bai ? moiBai() : s.trang).find((x) => x.id === id);
    if (b) { const k = bai ? id : 'trang-' + id, d = await layBai(k); G = { id, k, bai }; r = `${ve1(tab)}<h2>${esc(b.ten)}</h2><form style="margin-top:20px">${o(bai ? 'Tên bài' : 'Tên trang', 'ten', b.ten)}${tick('Nội bộ, phải đăng nhập và được duyệt mới xem được', 'noibo', b.noibo)}${bai ? o('Video YouTube', 'video', d.video, 'Dán link. Để trống nếu chưa có. Video để chế độ Không công khai thì ai có link vẫn mở được trên YouTube.') : tick('Hiện trên menu', 'menu', b.menu)}${soan('than', d.than)}${bai ? o('Tự kiểm tra', 'kiem', (d.kiem || []).join('\n'), 'Mỗi dòng là một ô tích.', 'dai') : ''}${luu('bai', `<a class="nut be vien" href="#/${bai ? 'bai' : 'trang'}/${id}">Xem trang</a>` + nho('xoa', bai ? 'Xóa bài' : 'Xóa trang', `data-k="${tab}" data-id="${id}"`, 'do'))}</form>`; }
    else if (bai) r = `<h2>Đào tạo</h2>${s.vaitro.map((v, i) => `<div class="khoi" style="margin-top:28px"><form class="hang" data-vai="${v.id}"><input name="ten" aria-label="Tên vai trò" value="${esc(v.ten)}" style="flex:1 1 180px;font-weight:700"><input name="mo" aria-label="Mô tả" value="${esc(v.mo)}" style="flex:2 1 240px">${nho('luu-vai', 'Lưu tên', `data-id="${v.id}"`)}${lenxuong('vaitro', i, s.vaitro.length)}${nho('xoa', 'Xóa', `data-k="vaitro" data-id="${v.id}"`, 'do')}</form><div style="margin-top:10px">${v.bai.map((x, j) => `<div class="dong"><a href="#/quan-tri/dao-tao/${x.id}">${esc(x.ten)}</a>${x.noibo ? `<span class="mut nho hang" style="gap:6px">${ic('khoa')}Nội bộ</span>` : ''}${lenxuong('bai', j, v.bai.length, `data-t="${v.id}"`)}</div>`).join('')}</div>${them('them-bai', 'Tên bài mới', `data-t="${v.id}"`)}</div>`).join('')}<h3>Thêm vai trò</h3>${them('them-vai', 'Ví dụ: Người làm thumbnail')}`;
    else r = `<h2>Trang thêm</h2><p class="mut" style="margin:8px 0 16px">Trang tự viết, ví dụ nội quy hay liên hệ. Chọn được có hiện trên menu không.</p>${s.trang.map((x, i) => `<div class="dong"><a href="#/quan-tri/trang/${x.id}">${esc(x.ten)}</a><span class="mut nho">${[x.menu ? 'Trên menu' : '', x.noibo ? 'Nội bộ' : ''].filter(Boolean).join(', ')}</span>${lenxuong('trang', i, s.trang.length)}</div>`).join('')}${them('them-trang', 'Tên trang mới')}`;
  } else if (!qt) r = '<h2>Chỉ quản trị xem được phần này</h2>';
  else if (tab === 'thanh-vien') { const ds = (await kho.ds('nguoi')).sort((a, b) => (b.vai === 'cho') - (a.vai === 'cho') || a.ten.localeCompare(b.ten)); r = `<h2>Thành viên</h2><p class="mut" style="margin:8px 0 16px">Người mới đăng nhập sẽ hiện ở đầu danh sách. Đổi vai là có hiệu lực ngay.</p>${capXong ? `<div class="ghi vua-cap"><div><b>Đã cấp tài khoản cho ${esc(capXong.ten)}</b><pre>${esc(capXong.chu)}</pre><p class="nho mut">Mật khẩu chỉ hiện lần này, copy gửi cho người đó ngay.</p>${nho('copy-tk', 'Copy để gửi')}</div></div>` : ''}<details class="cap"${capXong ? '' : ds.length < 2 ? ' open' : ''}><summary>Cấp tài khoản mới</summary><form data-cap><div class="cap-o">${o('Tên người dùng', 'ten', '', 'Tên thật để dễ nhận ra.')}${o('Tài khoản', 'tk', '', 'Ví dụ: tuan.dung. Dùng email thật thì người đó tự lấy lại được mật khẩu.')}${o('Mật khẩu', 'mk', mkMoi(), 'Đã tạo sẵn, sửa được. Ít nhất 8 ký tự.')}<label class="o"><span>Vai</span><select name="vai">${['hoc', 'sua', 'quantri'].map((k) => `<option value="${k}">${VAI[k]}</option>`).join('')}</select></label></div><button type="button" class="nut" data-a="cap-tk">Cấp tài khoản</button></form></details>${ds.map((x) => `<div class="dong"><div>${esc(x.ten)}<p class="mut nho" style="font-weight:400">${esc(hienTk(x.email))}${x.cap ? '. Tài khoản được cấp' : x.xm === false ? '. <b>Email chưa xác minh</b>, hỏi lại người đó trước khi duyệt' : ''}</p></div>${x.id === S.toi.uid ? `<span class="mut">${VAI[x.vai]}, là bạn</span>` : `<select data-nguoi="${esc(x.id)}" data-cu="${x.vai}" aria-label="Vai của ${esc(x.ten)}" style="width:170px">${Object.entries(VAI).map(([k, t]) => `<option value="${k}"${k === x.vai ? ' selected' : ''}>${t}</option>`).join('')}</select>${nho('xoa-nguoi', 'Xóa', `data-id="${esc(x.id)}"`, 'do')}`}</div>`).join('')}`; }
  else if (tab === 'tien-do') { const [ng, td] = await Promise.all([kho.ds('nguoi'), kho.ds('tiendo')]), bs = moiBai(); r = `<h2>Tiến độ học</h2><p class="mut" style="margin:8px 0 16px">Một bài tính là xong khi đã tích hết phần tự kiểm tra.</p><div class="cuon"><table><thead><tr><th>Người học</th><th>Xong</th><th>Bài gần nhất chưa xong</th></tr></thead><tbody>${ng.filter((x) => x.vai !== 'cho').map((x) => { const t = (td.find((y) => y.id === x.id) || {}).bai || {}, xong = (b) => t[b.id]?.length && t[b.id].every(Boolean), con = bs.find((b) => !xong(b)); return `<tr><td>${esc(x.ten)}</td><td>${bs.filter(xong).length} / ${bs.length}</td><td>${con ? esc(con.ten) : 'Đã xong hết'}</td></tr>`; }).join('')}</tbody></table></div>`; }
  return ['Quản trị', `<section class="bang gon"><div class="qt"><nav class="muc-luc" aria-label="Quản trị">${TAB.filter(([k]) => qt || !['thanh-vien', 'tien-do'].includes(k)).map(([k, t]) => `<a href="#/quan-tri/${k}"${k === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav><div>${r}</div></div></section>`];
}

async function luuSite(doi) { const m = structuredClone(S.site); const r = doi(m); m.v = await kho.luuCoSo('noidung/site', { v: S.site.v || 0, nd: JSON.stringify(m) }); S.site = m; doMau(); return r; }
async function luuHd(t, doi) { const h = S.hd[t] || { v: 0, muc: [] }, muc = structuredClone(h.muc); doi(muc); S.hd[t] = { v: await kho.luuCoSo('noidung/hd-' + t, { v: h.v, nd: JSON.stringify(muc) }), muc }; }
const timBai = (m, id) => m.vaitro.flatMap((v) => v.bai).find((x) => x.id === id);
const doi = (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; };

export async function taiAnh(file, noibo) { // thu nhỏ ngay trong trình duyệt rồi mới lưu, mỗi ảnh dưới 900 KB
  const b = await createImageBitmap(file).catch(() => { throw new Error('File này không phải ảnh mở được.'); }); let canh = 1400, d;
  for (let q = .85; ; q -= .12) { const k = Math.min(1, canh / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); d = c.toDataURL('image/webp', q); if (d.length < 9e5) break; if (q < .4) { q = .85; canh *= .7; } }
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); await kho.luu('anh/' + id, { noibo: !!noibo, d }); return 'anh:' + id;
}
const chonAnh = (inp) => new Promise((r) => { inp.onchange = () => { r(inp.files[0]); inp.value = ''; }; inp.click(); });
function chen(t, dau, cuoi, mau, dong) { const a = t.selectionStart, b = t.selectionEnd, chu = t.value.slice(a, b) || mau; let s = dong ? chu.split('\n').map((x, i) => (typeof dau === 'function' ? dau(i) : dau) + x).join('\n') : dau + chu + cuoi; if (dong && a && t.value[a - 1] !== '\n') s = '\n\n' + s; t.setRangeText(s, a, b, 'select'); t.focus(); S.sua = true; }

const LUU = {
  chung: (f) => luuSite((m) => { if (!f.ten.trim()) throw new Error('Tên web đang trống.'); Object.assign(m, f); }),
  tool: (f) => luuSite((m) => { if (!f.ten.trim()) throw new Error('Tên công cụ đang trống.'); if (f.kho && !/^[\w.-]+\/[\w.-]+$/.test(f.kho)) throw new Error('Kho GitHub phải có dạng tài-khoản/tên-kho.'); Object.assign(m.tools.find((x) => x.id === G.id), f); }),
  muc: (f) => luuHd(G.tool, (m) => Object.assign(m.find((x) => x.id === G.id), f)),
  bai: async (f) => {
    if (!f.ten.trim()) throw new Error('Tên đang trống.'); const nb = !!f.noibo;
    const anh = [...f.than.matchAll(/\(anh:([\w-]+)\)/g)].map((x) => x[1]); for (const a of anh) await kho.sua('anh/' + a, { noibo: nb }).catch(() => { });
    // chuyển sang nội bộ thì khóa nội dung trước, đổi nhãn sau
    await kho.luu('bai/' + G.k, { noibo: nb, video: (f.video || '').trim(), than: f.than, kiem: (f.kiem || '').split('\n').map((x) => x.trim()).filter(Boolean) });
    const cu = G.bai ? timBai(S.site, G.id) : S.site.trang.find((x) => x.id === G.id);
    if (cu.ten !== f.ten || !!cu.noibo !== nb || (!G.bai && !!cu.menu !== !!f.menu)) await luuSite((m) => Object.assign(G.bai ? timBai(m, G.id) : m.trang.find((x) => x.id === G.id), { ten: f.ten, noibo: nb }, G.bai ? {} : { menu: !!f.menu }));
  }
};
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
  if (a === 'luu') { const f = b.closest('form'); b.disabled = true; b.textContent = 'Đang lưu'; try { await LUU[d.viec](Object.fromEntries(new FormData(f))); S.sua = false; bao('Đã lưu.'); if (d.viec === 'chung') ve(true); } finally { b.disabled = false; b.textContent = 'Lưu'; } return; }
  if (a === 'cap-tk') { const f = Object.fromEntries(new FormData(b.closest('form'))); if (!f.ten.trim() || !f.tk.trim()) throw new Error('Điền tên người dùng và tài khoản đã.'); b.disabled = true; try { await kho.capTk(f.tk, f.ten.trim(), f.mk, f.vai); } finally { b.disabled = false; } capXong = { ten: f.ten.trim(), chu: `Web: ${location.href.split(/[?#]/)[0]}\nTài khoản: ${f.tk.trim().toLowerCase()}\nMật khẩu: ${f.mk}` }; await ve(true); capXong = null; return; }
  if (a === 'copy-tk') { await navigator.clipboard.writeText($('pre', b.parentNode).textContent); bao('Đã copy.'); return; }
  const dongY = async (t) => { if (!await hoi(t)) throw null; };
  const ten = () => { const i = $('input', b.parentNode), v = i.value.trim(); if (!v) { i.focus(); throw new Error('Gõ tên trước đã.'); } return v; };
  try {
    if (a === 'doicho') { const i = +d.i, j = +d.j; if (d.k === 'hd') await luuHd(d.t, (m) => doi(m, i, j)); else await luuSite((m) => doi(d.k === 'bai' ? m.vaitro.find((v) => v.id === d.t).bai : m[d.k], i, j)); }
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
      await dongY('Xóa hẳn? Không lấy lại được.'); await luuSite((m) => { if (d.k === 'dao-tao') m.vaitro.forEach((v) => { v.bai = v.bai.filter((x) => x.id !== d.id); }); else m[d.k] = m[d.k].filter((x) => x.id !== d.id); });
      if (d.k === 'dao-tao') await kho.xoa('bai/' + d.id); if (d.k === 'trang') await kho.xoa('bai/trang-' + d.id); S.sua = false; if (d.k !== 'vaitro') { location.hash = '#/quan-tri/' + (d.k === 'tools' ? 'cong-cu' : d.k); return; }
    } else if (a === 'xoa-nguoi') { await dongY('Xóa người này khỏi danh sách? Họ đăng nhập lại thì phải chờ duyệt.'); await kho.xoa('nguoi/' + d.id); }
    ve(true);
  } catch (e) { if (e) throw e; }
}
document.addEventListener('input', (e) => { if (e.target.closest('.qt form') && !e.target.closest('[data-vai], [data-cap]')) S.sua = true; });
document.addEventListener('submit', (e) => { e.preventDefault(); const b = $('[data-a=luu],[data-a=luu-vai],[data-a=cap-tk]', e.target); if (b) b.click(); });
document.addEventListener('change', async (e) => { const s = e.target; if (!s.dataset || !s.dataset.nguoi) return; try { await kho.sua('nguoi/' + s.dataset.nguoi, { vai: s.value }); s.dataset.cu = s.value; bao('Đã đổi vai.'); } catch (x) { s.value = s.dataset.cu; bao(x.message, 1); } });
