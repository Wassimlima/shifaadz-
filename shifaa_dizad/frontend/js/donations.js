// ── Donations page ─────────────────────────────────────────────────────────────
const condLabel = { new:'جديد', good:'جيد', fair:'مقبول' };
const condBadge = { new:'badge-secondary cond-badge', good:'badge-primary cond-badge', fair:'badge-orange cond-badge' };
const catEmoji  = { medicine:'💊', device:'🩺', special_needs:'♿', parapharmacy:'🧴', other:'🎁' };

async function loadDonations(wilaya = '') {
  const grid = document.getElementById('donations-grid');
  const countEl = document.getElementById('donations-count');
  grid.innerHTML = '<div class="spinner" style="margin:2rem auto"></div>';
  try {
    const data = await api.get('/donations/index.php', wilaya ? { wilaya } : {});
    countEl.textContent = `${formatNum(data.total)} تبرع`;
    if (!data.donations.length) {
      grid.innerHTML = '<div class="empty-state"><div class="empty-icon">🎁</div><p>لا توجد تبرعات حالياً</p></div>';
      return;
    }
    grid.innerHTML = data.donations.map((d, i) => `
      <div class="donation-full-card animate-up anim-delay-${(i%4)+1}">
        <div class="donation-emoji">${catEmoji[d.category] || '🎁'}</div>
        <div class="donation-body">
          <h3>${d.item_name_ar}</h3>
          ${d.description ? `<p>${d.description}</p>` : ''}
          <div class="donation-tags">
            <span class="badge ${condBadge[d.condition] || 'badge-muted'}">${condLabel[d.condition] || d.condition}</span>
            <span class="badge badge-muted">📍 ${d.city}، ${d.wilaya}</span>
          </div>
          <div class="donation-footer">
            <span class="donation-donor">👤 ${d.donor_name}</span>
            <span style="font-size:0.75rem;color:var(--muted)">${formatDate(d.created_at)}</span>
          </div>
        </div>
      </div>`).join('');
  } catch {
    grid.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--muted)">تعذر التحميل</p>';
  }
}

async function submitDonation(e) {
  e.preventDefault();
  const btn = e.target.querySelector('[type=submit]');
  btn.disabled = true; btn.textContent = 'جارٍ الإضافة...';
  try {
    await api.post('/donations/create.php', {
      item_name:    document.getElementById('d-name-en').value,
      item_name_ar: document.getElementById('d-name-ar').value,
      description:  document.getElementById('d-desc').value,
      wilaya:       document.getElementById('d-wilaya').value,
      city:         document.getElementById('d-city').value,
      donor_name:   document.getElementById('d-donor').value,
      condition:    document.getElementById('d-condition').value,
      category:     document.getElementById('d-category').value,
    });
    closeModal('donation-modal');
    showToast('تم إضافة التبرع بنجاح', 'success');
    e.target.reset();
    loadDonations(document.getElementById('wilaya-filter-d')?.value || '');
  } catch {
    showToast('حدث خطأ', 'error');
  } finally {
    btn.disabled = false; btn.textContent = 'إضافة التبرع';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const wSel = document.getElementById('wilaya-filter-d');
  const wSelForm = document.getElementById('d-wilaya');
  [wSel, wSelForm].forEach(s => {
    if (!s) return;
    WILAYAS.forEach(w => { const o = document.createElement('option'); o.value = w; o.textContent = w; s.appendChild(o); });
  });
  if (wSel) wSel.addEventListener('change', () => loadDonations(wSel.value));
  document.getElementById('donation-form')?.addEventListener('submit', submitDonation);
  loadDonations();
});
