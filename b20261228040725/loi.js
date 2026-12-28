// Màn báo lỗi và màn chờ, vẽ bằng một timeline như trong Premiere
import { esc } from './md.js';
import { Mang } from './kho.js';

const KHOA = '<svg class="i" viewBox="0 0 24 24"><path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg>';
// mỗi rãnh là danh sách khối [trái %, rộng %, kiểu, chữ]; dau là chỗ vạch phát dừng
const tl = (dau, ...ranh) => `<div class="tl" aria-hidden="true">${ranh.map((ds, i) => `<div class="tl-r"><span>${['V1', 'A1'][i]}</span><div>${ds.map(([l, w, k, t = '']) => `<i class="${k}" style="left:${l}%;width:${w}%">${k === 'khoa' ? KHOA : ''}<b>${t}</b></i>`).join('')}</div></div>`).join('')}${dau === null ? '' : `<div class="tl-d"><i style="left:${dau}%"></i></div>`}</div>`;
const HINH = {
  trong: () => tl(33.4, [[0, 33, 'xam', 'Đào tạo'], [34, 32, 'trong', 'Thiếu đoạn này'], [67, 33, 'xam', 'Hướng dẫn']], [[0, 33, 'mo'], [67, 33, 'mo']]),
  mang: () => tl(45.3, [[0, 24, 'cam', 'Đã tải'], [25, 20, 'cam', 'Đã tải'], [46, 54, 'trong', 'Chờ có mạng']], [[0, 45, 'xam']]),
  khoa: () => tl(null, [[0, 22, 'cam', 'Bài công khai'], [23, 54, 'khoa', 'Bài nội bộ'], [78, 22, 'cam', 'Bài công khai']], [[0, 22, 'xam'], [23, 54, 'mo'], [78, 22, 'xam']]),
  hong: () => tl(41.9, [[0, 40, 'xam'], [44, 17, 'trong', 'Lỗi'], [65, 35, 'xam']], [[0, 48, 'mo'], [56, 44, 'mo']])
};
const nut = (t, a, vien) => a.startsWith('#') ? `<a class="nut${vien ? ' vien' : ''}" href="${a}">${t}</a>` : `<button type="button" class="nut${vien ? ' vien' : ''}" data-a="${a}">${t}</button>`;
const man = (hinh, h1, phu, nuts, them = '') => [h1, `<section class="bang v loi-trang" data-loi="${hinh}"><div><h1>${h1}</h1><p class="phu">${phu}</p><div class="hang">${nuts}</div>${them}</div>${HINH[hinh]()}</section>`];

export const khongCo = () => man('trong', 'Không có trang này', 'Link có thể gõ thiếu, hoặc trang đã bị xóa hay đổi tên.', nut('Về trang chủ', '#/') + nut('Tìm trong hướng dẫn', '#/huong-dan', 1));
export const canVao = (h1 = 'Bài này chỉ dành cho nhóm', phu = 'Đăng nhập bằng tài khoản đã được duyệt để xem. Đăng nhập xong là vào thẳng bài này.') => man('khoa', h1, phu, '<a class="nut" href="#/tai-khoan" data-ve>Đăng nhập</a>' + nut('Xem bài công khai', '#/dao-tao', 1));
export const choDuyet = () => man('khoa', 'Tài khoản đang chờ duyệt', 'Nhắn quản trị là bạn đã đăng nhập. Được duyệt xong thì bấm kiểm tra lại, không phải đăng nhập lần nữa.', nut('Kiểm tra lại', 'kiem-lai') + nut('Xem bài công khai', '#/dao-tao', 1));
export const khongQuyen = () => man('khoa', 'Tài khoản này không có quyền quản trị', 'Cần sửa nội dung web thì nhắn quản trị đổi vai cho bạn.', nut('Về trang chủ', '#/'));
export const laMang = (e) => e instanceof Mang || !navigator.onLine || /failed to fetch|networkerror|load failed|error loading dynamically/i.test(e.message || '');
export function manLoi(e, noi) {
  if (laMang(e)) return navigator.onLine
    ? man('mang', 'Chưa nối được với máy chủ', 'Mạng chập chờn hoặc đang chặn web này. Đợi chút rồi thử lại.', nut('Thử lại', 'thu-lai'))
    : man('mang', 'Mất mạng rồi', 'Kiểm tra lại Wi-Fi hoặc dây mạng. Có mạng lại là trang tự mở tiếp.', nut('Thử lại', 'thu-lai'));
  const ma = `${noi || 'trang-chu'}, ${new Date().toLocaleString('vi-VN')}, ${String(e.code || e.message || e).slice(0, 160)}`;
  return man('hong', 'Trang này chưa mở được', 'Lỗi từ phía web, không phải do máy bạn. Thử tải lại, vẫn không được thì chép mã lỗi gửi quản trị.', nut('Tải lại', 'tai-lai') + nut('Chép mã lỗi', 'chep-loi', 1), `<p class="nho ma-loi">Mã lỗi: <span>${esc(ma)}</span></p>`);
}

// Khung xám trong lúc chờ nội dung
const o = (w, h = 20) => `<i class="cho-o" style="width:${w};height:${h}px"></i>`, dong = `<div class="cho-d">${o('20px')}${o('46%')}</div>`.repeat(4);
export const khungCho = (ten, qt) => `<div class="vach"><i></i></div><p class="an-chu" role="status">Đang mở ${esc(ten)}</p>` + (qt
  ? `<section class="bang gon"><div class="qt"><nav class="cho-cot">${o('70%').repeat(5)}</nav><div class="cho-cot">${o('38%', 32)}${o('100%', 48)}${o('100%', 48)}${o('100%', 220)}</div></div></section>`
  : `<section class="bang v"><h1>${esc(ten)}</h1><div class="cho-cot" style="margin-top:20px">${o('52%')}${o('38%')}</div></section><section class="bang"><div class="phan"><div class="cho-cot">${o('60%', 30)}${o('80%', 18)}</div><div>${dong}</div></div></section>`);
