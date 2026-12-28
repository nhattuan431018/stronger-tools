// Đổi chữ dạng Markdown gọn sang HTML. Mọi ký tự đều được khử trước nên người soạn không chèn được mã lạ.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const linkOk = (u) => /^(https?:\/\/|mailto:|#)/i.test(u);
export const anhOk = (u) => /^(https:\/\/|anh\/[\w.-]+$|anh:[\w-]+$)/i.test(u);
export function youtube(u) { const m = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(u || ''); return m && m[1]; }
export function khungVideo(u, ten) { const id = youtube(u); return id ? `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${esc(ten || 'Video')}" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : ''; }
// ảnh tải lên web có dạng anh:<mã>, được nạp sau khi vẽ trang
export function theAnh(u, alt) { if (!anhOk(u)) return ''; return u.startsWith('anh:') ? `<img data-anh="${esc(u.slice(4))}" alt="${esc(alt)}">` : `<img src="${esc(u)}" alt="${esc(alt)}" loading="lazy">`; }

function trong(s) {
  const giu = []; const cat = (h) => { giu.push(h); return `\u0001${giu.length - 1}\u0001`; };
  s = String(s).replace(/\u0001/g, '').replace(/`([^`]+)`/g, (_, c) => cat(`<code>${esc(c)}</code>`));
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, a, u) => cat(theAnh(u, a)));
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (g, t, u) => linkOk(u) ? cat(`<a href="${esc(u)}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener"'}>`) + t + cat('</a>') : t);
  s = esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>');
  return s.replace(/\u0001(\d+)\u0001/g, (_, i) => giu[i]);
}
export function md(s) {
  const d = String(s || '').replace(/\r/g, '').split('\n'); let o = '', i = 0;
  while (i < d.length) {
    const x = d[i];
    if (!x.trim()) { i++; continue; }
    if (x.startsWith('```')) { const g = []; i++; while (i < d.length && !d[i].startsWith('```')) g.push(d[i++]); i++; o += `<pre>${esc(g.join('\n'))}</pre>`; continue; }
    const h = /^(#{1,4})\s+(.*)/.exec(x); if (h) { const n = Math.max(3, Math.min(4, h[1].length)); o += `<h${n}>${trong(h[2])}</h${n}>`; i++; continue; }
    if (x[0] === '>') { const g = []; while (i < d.length && (d[i][0] === '>' || (!d[i].trim() && (d[i + 1] || '')[0] === '>'))) g.push(d[i++].replace(/^>\s?/, '')); o += `<blockquote>${md(g.join('\n'))}</blockquote>`; continue; }
    if (/^\|.*\|\s*$/.test(x) && /^\|[\s:|-]+\|\s*$/.test(d[i + 1] || '')) {
      const o1 = (r) => r.trim().slice(1, -1).split('|').map((c) => c.trim()); const dau = o1(x); i += 2; let b = '';
      while (i < d.length && /^\|.*\|\s*$/.test(d[i])) b += '<tr>' + o1(d[i++]).map((c) => `<td>${trong(c)}</td>`).join('') + '</tr>';
      o += `<div class="cuon"><table><thead><tr>${dau.map((c) => `<th>${trong(c)}</th>`).join('')}</tr></thead><tbody>${b}</tbody></table></div>`; continue;
    }
    const l = /^(\d+\.|-)\s+/.exec(x);
    if (l) { const so = l[1] !== '-', re = so ? /^\d+\.\s+/ : /^-\s+/; let b = ''; while (i < d.length && re.test(d[i])) b += `<li>${trong(d[i++].replace(re, ''))}</li>`; o += so ? `<ol>${b}</ol>` : `<ul>${b}</ul>`; continue; }
    if (youtube(x) && /^https?:\/\/\S+$/.test(x.trim())) { o += khungVideo(x); i++; continue; }
    const g = [x]; i++; while (i < d.length && d[i].trim() && !/^(#{1,4}\s|>|```|\||\d+\.\s|-\s)/.test(d[i])) g.push(d[i++]);
    const t = g.map(trong).join('<br>'); o += /^<img[^>]*>$/.test(t) ? `<figure>${t}</figure>` : `<p>${t}</p>`;
  }
  return o;
}
