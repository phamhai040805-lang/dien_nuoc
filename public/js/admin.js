/* ── ADMIN.JS ── */

/* Toggle sidebar category tree */
function toggleSideTree(key) {
  const ch  = document.getElementById(`ch-${key}`);
  const arr = document.getElementById(`arr-${key}`);
  if (ch) ch.classList.toggle('open');
  if (arr) arr.style.transform = ch?.classList.contains('open') ? 'rotate(90deg)' : '';
}

/* Confirm delete */
document.addEventListener('DOMContentLoaded', () => {
  // Auto-submit status change selects
  document.querySelectorAll('select[data-autosubmit]').forEach(sel => {
    sel.addEventListener('change', () => sel.closest('form')?.submit());
  });
});
