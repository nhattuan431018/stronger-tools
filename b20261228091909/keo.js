// Kéo thả để sắp xếp trong trang quản trị. Dùng được bằng chuột, ngón tay và bàn phím.
// Danh sách là <ol data-sx="loại">, mỗi dòng <li data-id> có một nút .nam để nắm.
import { coDong } from './dong.js';

const KHONG = 'a:not(.kd > .ten),button,input,textarea,select,summary,form,label';
let k = null, vuaKeo = false, luuLai = () => { };
const cungLoai = (ol) => [...document.querySelectorAll(`.qt [data-sx="${ol.dataset.sx}"]`)];
const thuTu = (ol) => cungLoai(ol).map((o) => (o.dataset.t || '') + ':' + [...o.children].map((x) => x.dataset.id)).join('|');
export const ten = (li) => li.dataset.ten || '';

function chuyen(li, ol, truoc) { // đổi chỗ, các dòng khác trượt sang chứ không nhảy
  if (li.parentNode === ol && li.nextElementSibling === truoc) return;
  const ds = [...new Set([...li.parentNode.children, ...ol.children])].filter((x) => x !== li), cu = ds.map((x) => x.getBoundingClientRect().top);
  ol.insertBefore(li, truoc);
  if (coDong()) ds.forEach((x, i) => { const d = cu[i] - x.getBoundingClientRect().top; if (d) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); });
}

function batDau() {
  const { li } = k, r = li.getBoundingClientRect(); k.dang = true; k.dx = k.x0 - r.left; k.dy = k.y0 - r.top; k.goc = [li.parentNode, li.nextElementSibling]; k.truoc = thuTu(li.parentNode); dongMenu();
  const b = k.bong = li.cloneNode(true); b.querySelector('.than-the')?.remove(); b.classList.add('bay'); b.setAttribute('aria-hidden', 'true'); b.style.width = r.width + 'px'; document.body.append(b);
  li.classList.add('cho-tha'); document.documentElement.classList.add('dang-keo');
  if (li.parentNode.dataset.sx === 'vaitro') gonTam(true);
  const lap = () => { if (!k) return; datCho(); k.khung = requestAnimationFrame(lap); }; lap();
}
// Kéo cả vai trò thì tạm gập các bài lại cho danh sách ngắn, và giữ khung đang nắm nằm yên dưới con trỏ
function gonTam(co) {
  const ol = document.querySelector('[data-sx=vaitro]'), t = k.li.getBoundingClientRect().top;
  if (co) ol.style.minHeight = ol.offsetHeight + 'px'; else ol.style.minHeight = ol.style.marginTop = '';
  ol.classList.toggle('gap-het', co); scrollBy(0, k.li.getBoundingClientRect().top - t);
  const con = t - k.li.getBoundingClientRect().top; if (co && con > 1) ol.style.marginTop = con + 'px';
}
function datCho() {
  const { li, x, y, bong } = k; bong.style.transform = `translate(${x - k.dx}px,${y - k.dy}px)`;
  const len = 110 - y, xuong = y - (innerHeight - 80); if (len > 0) scrollBy(0, -Math.min(18, len / 4)); else if (xuong > 0) scrollBy(0, Math.min(18, xuong / 4));
  let ol = null, gan = 1e9; for (const o of cungLoai(li.parentNode)) { const r = (o.closest('.khung-vai') || o).getBoundingClientRect(), d = Math.max(r.top - y, y - r.bottom, 0); if (d < gan) { gan = d; ol = o; } }
  if (!ol.offsetParent) { chuyen(li, ol, null); ol.closest('.khung-vai').classList.remove('gap'); return; }
  const t = ol.getBoundingClientRect().top; // offsetTop không tính phần đang trượt nên chỗ thả không bị rung
  chuyen(li, ol, [...ol.children].find((s) => s !== li && y < t + s.offsetTop + s.offsetHeight / 2) || null);
}
function ketThuc(bo) {
  const c = k; if (!c) return;
  if (c.dang) {
    cancelAnimationFrame(c.khung); if (bo) c.goc[0].insertBefore(c.li, c.goc[1]);
    if (c.li.parentNode.dataset.sx === 'vaitro') gonTam(false);
    c.bong.remove(); c.li.classList.remove('cho-tha'); document.documentElement.classList.remove('dang-keo'); vuaKeo = true; setTimeout(() => { vuaKeo = false; });
  }
  k = null; if (c.dang && !bo) xong(c.li, c.truoc);
}
function xong(li, truoc) {
  if (thuTu(li.parentNode) === truoc) return; if (coDong()) li.animate([{ background: 'var(--mau)' }, {}], { duration: 700 });
  luuLai(li.parentNode, li);
}

// Bấm vào chỗ nắm mà không kéo thì hiện bảng chọn, ai không quen kéo vẫn làm được
let mn = null;
function dongMenu() { if (!mn) return; mn.nut.setAttribute('aria-expanded', 'false'); mn.el.remove(); mn = null; }
function moMenu(nut) {
  const cu = mn && mn.nut === nut; dongMenu(); if (cu) return; const li = nut.closest('li'), ol = li.parentNode, el = document.createElement('div'); el.className = 'bang-chon';
  const dau = li === ol.firstElementChild, cuoi = li === ol.lastElementChild, viec = [];
  if (!dau) viec.push(['Lên đầu', () => [ol, ol.firstElementChild]], ['Lên một bậc', () => [ol, li.previousElementSibling]]);
  if (!cuoi) viec.push(['Xuống một bậc', () => [ol, li.nextElementSibling.nextElementSibling]], ['Xuống cuối', () => [ol, null]]);
  cungLoai(ol).filter((o) => o !== ol).forEach((o) => viec.push(['Chuyển sang ' + ten(o.closest('.khung-vai')), () => [o, null]]));
  if (!viec.length) viec.push(['Chưa có gì để đổi chỗ', null]);
  viec.forEach(([t, lam]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.disabled = !lam; b.onclick = () => { const tr = thuTu(ol), [o, s] = lam(); dongMenu(); o.closest('.khung-vai')?.classList.remove('gap'); chuyen(li, o, s); xong(li, tr); nut.focus(); li.scrollIntoView({ block: 'nearest' }); }; el.append(b); });
  nut.after(el); nut.setAttribute('aria-expanded', 'true'); mn = { el, nut }; const r = el.getBoundingClientRect(); if (r.bottom > innerHeight - 8 && r.top - r.height > 80) el.classList.add('len-tren'); el.querySelector('button').focus();
}

export function batKeo(luu) {
  luuLai = luu;
  document.addEventListener('pointerdown', (e) => {
    if (mn && !e.target.closest('.bang-chon') && e.target.closest('.nam') !== mn.nut) dongMenu();
    if (e.button || k) return; const nam = e.target.closest('.nam'), nen = !nam && e.pointerType === 'mouse' && !e.target.closest(KHONG + ',.bang-chon') && e.target.closest('.kd,.dau-the'), li = (nam || nen || null)?.closest('.qt [data-sx] > li'); if (!li) return;
    if (nen) e.preventDefault(); k = { li, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, dang: false };
  });
  document.addEventListener('pointermove', (e) => { if (!k || e.pointerId !== k.id) return; k.x = e.clientX; k.y = e.clientY; if (!k.dang && Math.hypot(k.x - k.x0, k.y - k.y0) > 5) batDau(); });
  document.addEventListener('pointerup', (e) => { if (k && e.pointerId === k.id) { if (k.dang) datCho(); ketThuc(false); } });
  document.addEventListener('pointercancel', () => ketThuc(true)); addEventListener('blur', () => ketThuc(true)); addEventListener('hashchange', () => { ketThuc(true); dongMenu(); });
  document.addEventListener('click', (e) => {
    if (vuaKeo) { e.preventDefault(); e.stopPropagation(); return; }
    const n = e.target.closest('.nam'); if (n) return moMenu(n);
    const g = e.target.closest('[data-gap]'); if (g) { const t = g.closest('.khung-vai'), dong = t.classList.toggle('gap'); g.setAttribute('aria-expanded', String(!dong)); }
    const s = e.target.closest('[data-doiten]'); if (s) { const f = s.closest('.khung-vai').querySelector('[data-vai]'); f.hidden = !f.hidden; s.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) f.elements.ten.select(); }
  }, true);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (k?.dang) ketThuc(true); else if (mn) { const n = mn.nut; dongMenu(); n.focus(); } return; }
    const len = e.key === 'ArrowUp', xuong = e.key === 'ArrowDown'; if (!len && !xuong) return;
    if (mn && e.target.closest('.bang-chon')) { e.preventDefault(); (len ? e.target.previousElementSibling : e.target.nextElementSibling)?.focus(); return; }
    const n = e.target.closest?.('.nam'); if (!n || k) return; e.preventDefault(); const li = n.closest('li'), ol = li.parentNode, tr = thuTu(ol), s = len ? li.previousElementSibling : li.nextElementSibling; if (!s) return;
    chuyen(li, ol, len ? s : s.nextElementSibling); n.focus(); xong(li, tr);
  });
  document.addEventListener('toggle', (e) => { if (e.target.matches?.('.them-mo[open]')) e.target.querySelector('input').focus(); }, true);
}
