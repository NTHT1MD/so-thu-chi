// Thêm mục "Khôi phục khoản đã xóa" vào tab Sao lưu & gộp
(() => {
  const box = document.createElement('div');
  box.className = 'card';
  box.innerHTML = '<h2>Khôi phục khoản đã xóa</h2><div id="trash"></div>';
  document.getElementById('sync').prepend(box);

  // bản gần nhất chưa bị xóa trong lịch sử
  const before = head => {
    const queue = [...head.parents];
    while (queue.length) {
      const id = queue.shift();
      const e = events.find(x => x.id === id);
      if (!e) continue;
      if (!e.deleted) return e;
      queue.push(...e.parents);
    }
  };
  const list = () => heads()
    .filter(x => x.type === 'entry' && x.heads.length === 1 && x.heads[0].deleted)
    .map(x => ({ id: x.id, old: before(x.heads[0]), at: events.indexOf(x.heads[0]) }))
    .filter(x => x.old)
    .sort((a, b) => b.at - a.at);

  const draw = () => {
    document.getElementById('trash').innerHTML = list().map(({ id, old }) => {
      const d = old.data;
      return `<div class="row"><div>${esc(catName(d.category))} · ${esc(d.date)} · ${esc(memberName(d.member))}
        <div class="muted">${esc(d.note || '')}</div></div>
        <div><span class="num ${esc(d.kind)}">${d.kind === 'income' ? '+' : '−'}${money(d.amount)}</span>
        <button data-restore="${esc(id)}">Khôi phục</button></div></div>`;
    }).join('') || '<p class="muted">Chưa có khoản nào bị xóa.</p>';
  };

  box.addEventListener('click', e => {
    const id = e.target.dataset.restore;
    const item = id && list().find(x => x.id === id);
    if (item) { change('entry', id, item.old.data); render(); }
  });

  const original = render;
  render = () => { original(); draw(); };
  draw();
})();
