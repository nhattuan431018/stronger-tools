// Chạy trước mọi thứ khác: nạp chữ mà không chặn màn chờ, và lo trường hợp web không tải nổi
(() => {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap'; document.head.append(l);
  const m = document.querySelector('.mo-web'); let hong = false;
  try { const ten = localStorage.getItem('ten-web'); if (ten) { m.querySelector('h1').textContent = ten; document.title = ten; } } catch (e) { /* trình duyệt chặn bộ nhớ */ } // tên quản trị đặt, nhớ từ lần mở trước
  addEventListener('click', (e) => { if (e.target.closest('[data-tai]')) location.reload(); });
  addEventListener('error', (e) => {
    if (!m.isConnected || !((e.target && e.target.tagName === 'SCRIPT') || (e.filename || '').startsWith(location.origin))) return; // thiếu file, hoặc file lệch bộ
    hong = true; m.classList.add('hong');
    m.querySelector('.cham b').textContent = 'Chưa tải được trang.'; m.querySelector('.cham span').textContent = 'Kiểm tra mạng rồi bấm tải lại.';
  }, true);
  addEventListener('online', () => { if (hong) location.reload(); });
})();
