async function load() {
  const res = await fetch('/entries');
  const data = await res.json();
  const entries = data.entries;
  const area = document.getElementById('entries');
  if (!entries || entries.length === 0) {
    area.innerHTML = '<p class="text-muted">Няма записи</p>';
    return;
  }
  area.innerHTML = '';
  entries.forEach(e => {
    const div = document.createElement('div');
    div.className = 'mb-3';
    div.innerHTML = `
      <div class="p-3 border rounded bg-white">
        <div class="d-flex justify-content-between">
          <div><strong>${e.teacher === 'ilker' ? 'Илкер Махмуд' : 'Крум Славов'}</strong> · <small class="text-muted">${new Date(e.createdAt).toLocaleString()}</small></div>
          <div style="font-size:20px">${e.type === '+' ? '<span class="text-success">+</span>' : '<span class="text-danger">–</span>'}</div>
        </div>
        ${e.note ? `<p class="mt-2"><strong>Забележка:</strong> ${escapeHtml(e.note)}</p>` : ''}
        ${e.reply ? `<p class="mt-2"><strong>Отговор:</strong> ${escapeHtml(e.reply.text)} <small class="text-muted">— ${e.reply.teacher === 'ilker' ? 'Илкер' : 'Крум'}</small></p>` : ''}
      </div>
    `;
    area.appendChild(div);
  });
}
function escapeHtml(text) {
  if (!text) return '';
  return text.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
load();
