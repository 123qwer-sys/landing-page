/**
 * Admin Console Bootstrap — Auth Gate, Router & Shell Wiring
 */
(function () {
  var Store = window.AdminStore;
  var UI = window.AdminUI;

  var ROUTES = {
    dashboard: { title: 'Overview', render: window.AdminViewsCore.dashboard },
    enquiries: { title: 'Enquiries Inbox', render: window.AdminViewsCore.enquiries },
    products: { title: 'Products & Specializations', render: window.AdminViewsCatalog.products },
    partners: { title: 'Brand Partners', render: window.AdminViewsCatalog.partners },
    growth: { title: 'Growth & Revenue', render: window.AdminViewsSite.growth },
    offices: { title: 'Offices & Compliance', render: window.AdminViewsSite.offices },
    content: { title: 'Website Copy & Layout', render: window.AdminViewsContent.content },
    settings: { title: 'Site & Settings', render: window.AdminViewsSite.settings }
  };

  var currentRoute = 'dashboard';
  var authEl = document.getElementById('admin-auth');
  var shellEl = document.getElementById('admin-shell');
  var contentEl = document.getElementById('admin-content');
  var headingEl = document.getElementById('page-heading');
  var userPillEl = document.getElementById('admin-user-pill');
  var badgeEl = document.getElementById('nav-unread-badge');
  var sidebarEl = document.getElementById('admin-sidebar');
  var backdropEl = document.getElementById('sidebar-backdrop');

  function updateUnreadBadge() {
    var count = Store.load().enquiries.filter(function (e) { return e.status === 'new'; }).length;
    if (!badgeEl) return;
    badgeEl.textContent = String(count);
    if (count > 0) badgeEl.classList.remove('hidden');
    else badgeEl.classList.add('hidden');
  }

  function setSidebarOpen(open) {
    if (sidebarEl) sidebarEl.setAttribute('data-open', open ? 'true' : 'false');
    if (backdropEl) {
      if (open) backdropEl.removeAttribute('hidden');
      else backdropEl.setAttribute('hidden', '');
    }
  }

  function navigate(routeKey) {
    if (!ROUTES[routeKey]) routeKey = 'dashboard';
    currentRoute = routeKey;
    var route = ROUTES[routeKey];
    headingEl.textContent = route.title;
    document.querySelectorAll('[data-route]').forEach(function (btn) {
      if (btn.getAttribute('data-route') === routeKey) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    updateUnreadBadge();
    route.render(contentEl, Store.load(), routeKey === 'dashboard' ? navigate : function () {
      updateUnreadBadge();
      if (currentRoute === 'dashboard') navigate('dashboard');
    });
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function showShell(session) {
    authEl.setAttribute('hidden', '');
    shellEl.removeAttribute('hidden');
    if (userPillEl) userPillEl.textContent = session.email;
    var badge = document.querySelector('#admin-shell header span.rounded-sm');
    if (badge && Store.getMode && Store.getMode() === 'cloud') {
      badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-medical-teal"></span>Live MongoDB';
    }
    navigate(window.location.hash.replace('#', '') || 'dashboard');
  }

  function showAuth() {
    shellEl.setAttribute('hidden', '');
    authEl.removeAttribute('hidden');
  }

  // Auth events
  document.getElementById('admin-login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var email = document.getElementById('login-email').value.trim();
    var pass = document.getElementById('login-password').value;
    if (!email || pass.length < 6) {
      UI.toast('Enter a valid email and 6+ character password.', 'error');
      return;
    }
    Store.login(email, pass)
      .then(function (sess) {
        return Store.syncFromCloud().then(function () {
          showShell(sess);
          UI.toast(sess.mode === 'cloud' ? 'Signed in to MongoDB Atlas' : 'Signed in (local preview mode)');
        });
      })
      .catch(function (err) {
        UI.toast(err.message || 'Sign in failed', 'error');
      });
  });

  document.getElementById('btn-logout').addEventListener('click', function () {
    Store.logout().then(function () {
      showAuth();
      UI.toast('Signed out');
    });
  });

  document.getElementById('btn-export-json').addEventListener('click', function () {
    Store.exportJson();
    UI.toast('JSON backup downloaded');
  });

  // Navigation & mobile sidebar events
  document.querySelectorAll('[data-route]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var r = btn.getAttribute('data-route');
      window.location.hash = r;
      navigate(r);
    });
  });

  document.getElementById('sidebar-open').addEventListener('click', function () { setSidebarOpen(true); });
  document.getElementById('sidebar-close').addEventListener('click', function () { setSidebarOpen(false); });
  backdropEl.addEventListener('click', function () { setSidebarOpen(false); });

  // Modal close bindings
  document.getElementById('admin-modal-close').addEventListener('click', UI.closeModal);
  document.getElementById('admin-modal-backdrop').addEventListener('click', UI.closeModal);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') UI.closeModal();
  });

  // Boot: check server auth first (uses real cookie auth on Vercel, local preview on localhost)
  Store.checkServerAuth().then(function (info) {
    if (info && info.configured) {
      var notice = document.querySelector('#admin-auth .bg-soft-mint');
      if (notice) notice.innerHTML = '<strong>MongoDB Atlas Live Mode:</strong> Sign in with your <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code>.';
      var pw = document.getElementById('login-password');
      if (pw) {
        pw.value = '';
        pw.placeholder = 'Enter your admin password';
        var pwLabel = pw.parentElement && pw.parentElement.querySelector('span');
        if (pwLabel) pwLabel.textContent = 'Admin Password';
      }
      if (info.authenticated) {
        Store.syncFromCloud().then(function () {
          showShell(Store.setSession(info.email, 'cloud'));
        });
      } else {
        showAuth();
      }
      return;
    }
    var existing = Store.getSession();
    if (existing && existing.email) showShell(existing);
    else showAuth();
  });
})();
