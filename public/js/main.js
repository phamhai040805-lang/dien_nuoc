/* ═══════════════════════════════════════════════════
   MAIN.JS – Client-side JS dùng chung
   ĐiệnNước Pro Express
═══════════════════════════════════════════════════ */

/* ── TOAST ── */
function showToast(msg, type='') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.className = 'toast' + (type ? ' ' + type : '');
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 3000);
}

/* ── SEARCH OVERLAY ── */
function toggleSearch() {
  const o = document.getElementById('search-overlay');
  if (!o) return;
  o.classList.toggle('open');
  if (o.classList.contains('open')) {
    setTimeout(() => document.getElementById('search-input')?.focus(), 100);
  }
}
function closeSearch(e) {
  const o = document.getElementById('search-overlay');
  if (o && (!e || e.target === o)) o.classList.remove('open');
}
function quickSearch(q) {
  const inp = document.getElementById('search-input');
  if (inp) { inp.value = q; doSearch(q); }
}

let searchDebounce;
function doSearch(q) {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(async () => {
    const res = document.getElementById('search-results');
    if (!res) return;
    if (!q.trim()) { res.innerHTML = ''; return; }
    try {
      const r    = await fetch(`/search?q=${encodeURIComponent(q)}`);
      const data = await r.json();
      if (!data.length) {
        res.innerHTML = `<p style="color:var(--g400);font-size:13px;padding:.5rem 0">Không tìm thấy kết quả cho "<strong>${q}</strong>"</p>`;
        return;
      }
      res.innerHTML = `<p style="font-size:11px;color:var(--g400);margin-bottom:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.5px">${data.length} kết quả</p>` +
        data.map(p => `
          <a href="/products/${p._id}" onclick="closeSearch()" style="display:flex;align-items:center;gap:12px;padding:.6rem 0;border-bottom:1px solid var(--g200);text-decoration:none">
            <span style="font-size:1.5rem;width:32px;text-align:center;flex-shrink:0">
              ${p.image ? `<img src="${p.image}" style="width:32px;height:32px;object-fit:cover;border-radius:6px">` : p.icon || '📦'}
            </span>
            <div style="flex:1">
              <div style="font-size:13px;font-weight:600;color:var(--g800)">${p.name}</div>
              <div style="font-size:11px;color:var(--g400)">${p.brand} · ${p.category}</div>
            </div>
            <div style="font-size:14px;font-weight:700;color:var(--green);flex-shrink:0">${p.price.toLocaleString('vi-VN')} đ</div>
          </a>`).join('');
    } catch { res.innerHTML = ''; }
  }, 300);
}

/* ── ADD TO CART (AJAX) ── */
function addToCart(btn) {
  const id   = btn.dataset.id;
  const name = btn.dataset.name;
  fetch('/cart/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: id, qty: 1 })
  })
  .then(r => r.json())
  .then(d => {
    if (d.ok) {
      showToast(`🛒 Đã thêm "${name}" vào giỏ hàng!`);
      const badge = document.getElementById('cart-count');
      if (badge) badge.textContent = d.count;
    } else {
      showToast(d.message, 'error');
    }
  })
  .catch(() => showToast('Có lỗi xảy ra, thử lại!', 'error'));
}

/* ── TOGGLE FAVORITE (AJAX) ── */
function toggleFav(btn) {
  const id = btn.dataset.id;
  fetch('/user/favorites/toggle', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: id })
  })
  .then(r => r.json())
  .then(d => {
    if (d.ok) {
      btn.textContent = d.isFav ? '❤️' : '🤍';
      showToast(d.isFav ? '❤️ Đã thêm vào yêu thích!' : 'Đã bỏ yêu thích');
    } else {
      // Not logged in → redirect
      showToast('Vui lòng đăng nhập để thêm yêu thích!', 'error');
      setTimeout(() => location.href = '/auth/login', 1200);
    }
  })
  .catch(() => showToast('Có lỗi xảy ra!', 'error'));
}

/* ── ADMIN SIDEBAR TREE ── */
function toggleSideTree(key) {
  const ch  = document.getElementById(`ch-${key}`);
  const arr = document.getElementById(`arr-${key}`);
  if (ch) ch.classList.toggle('open');
  if (arr) arr.style.transform = ch?.classList.contains('open') ? 'rotate(90deg)' : '';
}

/* ── CLOSE SEARCH on ESC ── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSearch();
});

/* ── AUTO HIDE ALERTS ── */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.alert-success, .alert-error').forEach(el => {
    setTimeout(() => { el.style.opacity='0'; el.style.transition='opacity .5s'; }, 4000);
    setTimeout(() => el.remove(), 4500);
  });
});
