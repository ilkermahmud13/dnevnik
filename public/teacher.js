async function init() {
  const teacher = JSON.parse(localStorage.getItem('teacher'));
  if (!teacher) {
    location.href = 'login.html';
    return;
  }
  document.getElementById('teacherName').textContent = teacher.name + ' (' + teacher.username + ')';

  const res = await fetch('/entries');
  const data = await res.json();
  renderEntries(data.entries, teacher.username);
  document.getElementById('count').textContent = data.entries.length;
}

function renderEntries(entries, currentTeacher) {
  const area = document.getElementById('entriesArea');
  if (!entries || entries.length === 0) {
    area.innerHTML = '<p class="text-muted">Няма записи</p>';
    return;
  }
  area.innerHTML = '';
  entries.forEach(e => {
    const card = document.createElement('div');
    card.className = 'card mb-2';
    card.innerHTML = `
      <div class="card-body">
        <div class="d-flex justify-content-between">
          <div><strong>${e.teacher === 'ilker' ? 'Илкер Махмуд' : 'Крум Славов'}</strong> · <small class="text-muted">${new Date(e.createdAt).toLocaleString()}</small></div>
          <div style="font-size:20px">${e.type === '+' ? '<span class="text-success">+</span>' : '<span class="text-danger">–</span>'}</div>
        </div>
        ${e.note ? `<p class="mt-2"><strong>Забележка:</strong> ${escapeHtml(e.note)}</p>` : ''}
        <div id="reply-${e.id}">
          ${e.reply ? `<p class="mt-2"><strong>Отговор от ${e.reply.teacher === 'ilker' ? 'Илкер Махмуд' : 'Крум Славов'}:</strong> ${escapeHtml(e.reply.text)}</p>` : ''}
        </div>
        <div class="mt-2">
          <textarea id="replyInput-${e.id}" class="form-control mb-2" rows="2" placeholder="Напиши отговор (ще се вижда от ученика)"></textarea>
          <button class="btn btn-sm btn-outline-primary" onclick="sendReply('${e.id}')">Изпрати отговор</button>
        </div>
      </div>
    `;
    area.appendChild(card);
  });
}

function escapeHtml(text) {
  if (!text) return '';
  return text.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

document.getElementById('plusBtn').addEventListener('click', () => {
  document.getElementById('note').dataset.type = '+';
  document.getElementById('plusBtn').classList.add('active');
  document.getElementById('minusBtn').classList.remove('active');
});
document.getElementById('minusBtn').addEventListener('click', () => {
  document.getElementById('note').dataset.type = '-';
  document.getElementById('minusBtn').classList.add('active');
  document.getElementById('plusBtn').classList.remove('active');
});

document.getElementById('addEntry').addEventListener('click', async () => {
  const teacher = JSON.parse(localStorage.getItem('teacher'));
  const type = document.getElementById('note').dataset.type || '+';
  const note = document.getElementById('note').value.trim();
  const res = await fetch('/entries', {
    method: 'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ teacher: teacher.username, type, note })
  });
  const data = await res.json();
  if (data.success) {
    document.getElementById('addMsg').textContent = 'Записът е добавен';
    setTimeout(()=>document.getElementById('addMsg').textContent = '', 2000);
    // пре-зареждаме списъка
    const all = await (await fetch('/entries')).json();
    renderEntries(all.entries, teacher.username);
    document.getElementById('count').textContent = all.entries.length;
    document.getElementById('note').value = '';
  }
});

async function sendReply(entryId) {
  const teacher = JSON.parse(localStorage.getItem('teacher'));
  const txt = document.getElementById('replyInput-' + entryId).value.trim();
  if (!txt) return;
  await fetch('/reply', {
    method: 'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ teacher: teacher.username, entryId, reply: txt })
  });
  const all = await (await fetch('/entries')).json();
  renderEntries(all.entries, teacher.username);
}

document.getElementById('logout').addEventListener('click', () => {
  localStorage.removeItem('teacher');
  location.href = 'login.html';
});

init();

async function deleteEntry(entryId) {
  if (!confirm('Сигурни ли сте, че искате да изтриете този запис?')) return;

  const res = await fetch('/entries/' + entryId, { method: 'DELETE' });
  if (res.ok) {
    const teacher = JSON.parse(localStorage.getItem('teacher'));
    const all = await (await fetch('/entries')).json();
    renderEntries(all.entries, teacher.username);
    document.getElementById('count').textContent = all.entries.length;
  } else {
    alert('Грешка при изтриването на записа');
  }
}
