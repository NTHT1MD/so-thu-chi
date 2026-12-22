// Ghi chú "Khả năng trùng": cùng ngày, loại, số tiền VÀ cùng danh mục hoặc cùng ghi chú
(() => {
  const STORE = KEY + '-khongtrung';
  let ignored = new Set();
  try { ignored = new Set(JSON.parse(localStorage.getItem(STORE)) || []); } catch {}
  const pair = (a, b) => [a.id, b.id].sort().join('|');
  const text = e => (e.note || '').trim().toLocaleLowerCase('vi');

  const groups = () => {
    const map = new Map();
    for (const e of items('entry')) {
      const k = [e.date, e.kind, e.amount].join('|');
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(e);
    }
    return [...map.values()].map(g => g.filter(a => g.some(b => a !== b && !ignored.has(pair(a, b))
      && (a.category === b.category || (text(a) && text(a) === text(b))))))
      .filter(g => g.length > 1)
      .sort((a, b) => b[0].date.localeCompare(a[0].date));
  };

  const notice = document.createElement('div');
  document.getElementById('conflictNotice').after(notice);
  const box = document.createElement('div');
  box.className = 'card';
  box.innerHTML = '<h2>Khả năng trùng</h2><p class="muted">Cả hai khoản vẫn được cộng vào thống kê. Nếu đúng là trùng, chỉ một người xóa một khoản.</p><div id="dups"></div>';
  document.getElementById('sync').prepend(box);

  const draw = () => {
    const list = groups();
    notice.innerHTML = list.length ? `<div class="card warn">Có <b>${list.length}</b> nhóm khoản khả năng trùng. Xem ở <b>Sao lưu &amp; gộp</b>.</div>` : '';
    document.getElementById('dups').innerHTML = list.map(g => '<div class="card warn">' + g.map(e =>
      `<div class="row"><div><b>${esc(catName(e.category))}</b> · ${esc(e.date)} · ${esc(memberName(e.member))}<div class="muted">${esc(e.note || '')}</div></div>
       <div><span class="num ${esc(e.kind)}">${money(e.amount)}</span> <button class="danger" data-delete="${esc(e.id)}">Xóa khoản này</button></div></div>`).join('')
      + `<button class="secondary" data-notdup="${esc(g.map(e => e.id).join(' '))}">Không trùng, ẩn ghi chú</button></div>`).join('')
      || '<p class="muted">Không có khoản nào đáng ngờ.</p>';
    const flagged = new Set(list.flat().map(e => e.id));
    for (const b of document.querySelectorAll('#entries [data-edit]')) {
      if (flagged.has(b.dataset.edit)) b.closest('.row').firstElementChild
        .insertAdjacentHTML('beforeend', '<div class="num expense">⚠ Khả năng trùng</div>');
    }
  };

  box.addEventListener('click', e => {
    const ids = e.target.dataset.notdup?.split(' ');
    if (!ids) return;
    for (const a of ids) for (const b of ids) if (a !== b) ignored.add(pair({ id: a }, { id: b }));
    try { localStorage.setItem(STORE, JSON.stringify([...ignored])); } catch {}
    render();
  });

  // bản đồng bộ tự động: sửa câu hướng dẫn cũ ở tab Thành viên
  const old = document.querySelector('#members p.warn');
  if (old && document.getElementById('syncStatus')) old.textContent = 'Tạo thành viên trên một máy, đợi các máy khác nhận được rồi mới ghi. Tạo cùng một người ở nhiều máy sẽ thành nhiều thành viên.';

  const original = render;
  render = () => { original(); draw(); };
  render();
})();
