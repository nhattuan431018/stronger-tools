// Hiệu ứng chuyển động. Máy nào bật "giảm chuyển động" thì tắt hết.
const tat = matchMedia('(prefers-reduced-motion: reduce)');
export const coDong = () => !tat.matches;
const THU = ['', 'cong-cu', 'huong-dan', 'dao-tao', 'bai', 'moi', 'trang', 'tai-khoan', 'quan-tri'];
const hang = (h) => { const p = h.replace(/^#\//, '').split('/').filter(Boolean); return Math.max(0, THU.indexOf(p[0] || '')) * 10 + p.length; };

// Đổi trang: trang mới trượt vào theo hướng của menu, hình công cụ bay từ danh sách sang trang chi tiết
export async function chuyen(tu, den, thay) {
  if (!coDong() || !document.startViewTransition || document.hidden) return thay();
  const a = tu.split('/')[1], cung = a === den.split('/')[1] && ['huong-dan', 'quan-tri', 'tai-khoan'].includes(a);
  document.documentElement.dataset.huong = cung ? 'nhe' : hang(den) >= hang(tu) ? 'toi' : 'lui';
  const v = document.startViewTransition(thay); v.ready.catch(() => { }); v.finished.catch(() => { }); await v.updateCallbackDone;
}

// Phần nằm dưới màn hình hiện dần khi cuộn tới. Phần đang thấy thì không bao giờ bị ẩn.
const xem = new IntersectionObserver((ds) => { let i = 0; ds.forEach((d) => { if (!d.isIntersecting) return; d.target.style.setProperty('--tre', i++ * 70 + 'ms'); d.target.classList.add('ra'); xem.unobserve(d.target); }); }, { rootMargin: '0px 0px -6% 0px' });
export function hienDan(g) {
  xem.disconnect(); if (!coDong()) return;
  g.querySelectorAll('.tool, .nang li, .vai > div, .phan, .ghi').forEach((e) => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('an'); xem.observe(e); } });
}

// Hình ở đầu trang nghiêng nhẹ theo chuột
if (matchMedia('(hover: hover)').matches) document.addEventListener('pointermove', (e) => {
  const s = e.target.closest?.('.bang.v'), i = s && s.querySelector('.anh-tool'); if (!i || !coDong()) return;
  const r = s.getBoundingClientRect(); i.style.setProperty('--x', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(2)); i.style.setProperty('--y', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(2));
}, { passive: true });

// Học xong một bài thì tung giấy màu
export function phao(tu) {
  if (!coDong()) return; const r = tu.getBoundingClientRect(), x = r.left + 13, y = r.top + r.height / 2, mau = getComputedStyle(document.documentElement).getPropertyValue('--mau');
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('i'), g = -Math.PI / 2 + (Math.random() - .5) * 2.4, l = 90 + Math.random() * 150, dx = Math.cos(g) * l, dy = Math.sin(g) * l;
    p.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:9px;height:14px;z-index:30;pointer-events:none;background:${i % 3 ? mau : '#17181b'}`; document.body.append(p);
    p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${Math.random() * 400}deg)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${dx * 1.3}px,${dy + 260}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 400, easing: 'cubic-bezier(.15,.8,.4,1)' }).onfinish = () => p.remove();
  }
}
