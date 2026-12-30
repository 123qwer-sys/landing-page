/**
 * Reusable Admin UI Helpers — Modal, Toast, Escaping & Badges
 */
(function () {
  var modalEl = null;
  var modalTitleEl = null;
  var modalBodyEl = null;

  function ensureRefs() {
    if (!modalEl) {
      modalEl = document.getElementById('admin-modal');
      modalTitleEl = document.getElementById('admin-modal-title');
      modalBodyEl = document.getElementById('admin-modal-body');
    }
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return iso;
    }
  }

  function statusBadge(status) {
    var s = (status || 'new').toLowerCase();
    var cls = 'status-new';
    if (s === 'contacted') cls = 'status-contacted';
    else if (s === 'resolved') cls = 'status-resolved';
    else if (s === 'archived') cls = 'status-archived';
    return '<span class="status-pill ' + cls + '">' + esc(s) + '</span>';
  }

  function toast(message, type) {
    var root = document.getElementById('admin-toast-root');
    if (!root) return;
    var el = document.createElement('div');
    var bg = type === 'error' ? 'bg-red-700' : 'bg-deep-midnight-navy';
    el.className = 'admin-toast px-4 py-3 rounded-sm text-pure-white shadow-lg flex items-center gap-2.5 text-body-sm border-l-4 ' +
      (type === 'error' ? 'border-red-300 ' : 'border-medical-teal ') + bg;
    el.setAttribute('role', 'status');
    el.innerHTML =
      '<span class="material-symbols-outlined text-title-md text-soft-aqua" aria-hidden="true">' +
      (type === 'error' ? 'error' : 'check_circle') + '</span>' +
      '<span>' + esc(message) + '</span>';
    root.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3200);
  }

  function openModal(title, htmlContent, onMount) {
    ensureRefs();
    if (!modalEl) return;
    modalTitleEl.textContent = title;
    modalBodyEl.innerHTML = htmlContent;
    modalEl.removeAttribute('hidden');
    document.body.classList.add('overflow-hidden');
    if (typeof onMount === 'function') onMount(modalBodyEl);
  }

  function closeModal() {
    ensureRefs();
    if (!modalEl) return;
    modalEl.setAttribute('hidden', '');
    modalBodyEl.innerHTML = '';
    document.body.classList.remove('overflow-hidden');
  }

  function confirmAction(title, message, confirmLabel, onConfirm) {
    openModal(
      title,
      '<div class="flex flex-col gap-5">' +
        '<p class="font-body text-body-md text-deep-charcoal">' + esc(message) + '</p>' +
        '<div class="flex items-center justify-end gap-3 pt-2 border-t border-light-outline-variant">' +
          '<button type="button" data-cancel class="px-4 py-2 rounded-sm border border-light-outline-variant text-deep-midnight-navy font-label text-label-sm">Cancel</button>' +
          '<button type="button" data-confirm class="px-4 py-2 rounded-sm bg-red-700 text-pure-white font-label text-label-sm hover:bg-red-800">' + esc(confirmLabel || 'Confirm') + '</button>' +
        '</div>' +
      '</div>',
      function (body) {
        body.querySelector('[data-cancel]').addEventListener('click', closeModal);
        body.querySelector('[data-confirm]').addEventListener('click', function () {
          closeModal();
          onConfirm();
        });
      }
    );
  }

  // Tactile press & ripple JS feedback for all admin buttons
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function triggerRipple(btn, clientX, clientY) {
    if (!btn || btn.disabled) return;
    btn.classList.add('is-pressed');
    window.clearTimeout(btn._pressTimer);
    btn._pressTimer = window.setTimeout(function () { btn.classList.remove('is-pressed'); }, 150);
    if (prefersReduced) return;
    var rect = btn.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var size = Math.max(rect.width, rect.height) * 0.85;
    var x = (typeof clientX === 'number' ? clientX - rect.left : rect.width / 2) - size / 2;
    var y = (typeof clientY === 'number' ? clientY - rect.top : rect.height / 2) - size / 2;
    var cls = btn.className || '';
    var isDark = cls.indexOf('bg-medical-teal') !== -1 || cls.indexOf('bg-deep-midnight-navy') !== -1 || cls.indexOf('bg-red-700') !== -1 || cls.indexOf('admin-nav-btn') !== -1;
    var r = document.createElement('span');
    r.className = isDark ? 'btn-ripple' : 'btn-ripple btn-ripple--dark';
    r.setAttribute('aria-hidden', 'true');
    r.style.width = size + 'px';
    r.style.height = size + 'px';
    r.style.left = x + 'px';
    r.style.top = y + 'px';
    btn.appendChild(r);
    window.setTimeout(function () { if (r.parentNode) r.parentNode.removeChild(r); }, 480);
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    var btn = e.target.closest ? e.target.closest('button') : null;
    if (btn) triggerRipple(btn, e.clientX, e.clientY);
  }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var btn = e.target.closest ? e.target.closest('button') : null;
    if (btn) triggerRipple(btn);
  });

  window.AdminUI = {
    esc: esc,
    formatDate: formatDate,
    statusBadge: statusBadge,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirmAction: confirmAction
  };
})();
