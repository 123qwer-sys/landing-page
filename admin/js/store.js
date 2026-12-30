/**
 * Hybrid Data Store Adapter — MongoDB Atlas (Live Vercel) + localStorage (Local Preview)
 * Automatically uses `/api/*` when deployed on Vercel with MONGODB_URI & admin auth env vars.
 */
(function () {
  var STORAGE_KEY = 'pura_admin_state_v1';
  var AUTH_KEY = 'pura_admin_session_v1';
  var serverMode = { authConfigured: false, dbConfigured: false, mode: 'demo' };

  function clone(obj) {
    if (obj === undefined || obj === null) return obj;
    return JSON.parse(JSON.stringify(obj));
  }

  function mergeMissingDefaults(parsed) {
    var seed = window.PURA_ADMIN_SEED || {};
    Object.keys(seed).forEach(function (k) {
      if (parsed[k] === undefined || parsed[k] === null) parsed[k] = clone(seed[k]);
    });
    if (parsed.settings && seed.settings) {
      Object.keys(seed.settings).forEach(function (k) {
        if (parsed.settings[k] === undefined) parsed.settings[k] = clone(seed.settings[k]);
      });
    }
    return parsed;
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.partners)) {
          return mergeMissingDefaults(parsed);
        }
      }
    } catch (err) {
      console.warn('[admin-store] Falling back to seed data:', err);
    }
    var seeded = clone(window.PURA_ADMIN_SEED);
    save(seeded);
    return seeded;
  }

  function save(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
    catch (err) { console.error('[admin-store] Failed to persist state:', err); }
  }

  function getSession() {
    try {
      var raw = sessionStorage.getItem(AUTH_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function setSession(email, mode) {
    var sess = { email: email, mode: mode || serverMode.mode, loggedInAt: new Date().toISOString() };
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(sess));
    return sess;
  }

  function clearSession() {
    sessionStorage.removeItem(AUTH_KEY);
  }

  function pushSectionToServer(sectionKey, value) {
    if (serverMode.mode !== 'cloud') return;
    if (sectionKey === 'enquiries') return; // Handled granularly via /api/admin/enquiries
    fetch('/api/admin/state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ section: sectionKey, value: value })
    }).then(function (r) {
      if (!r.ok && window.AdminUI) window.AdminUI.toast('Cloud sync warning (HTTP ' + r.status + ')', 'error');
    }).catch(function () {
      if (window.AdminUI) window.AdminUI.toast('Could not reach MongoDB API', 'error');
    });
  }

  function updateSection(sectionKey, updater) {
    var data = load();
    var current = data[sectionKey] !== undefined ? clone(data[sectionKey]) : clone((window.PURA_ADMIN_SEED || {})[sectionKey]);
    var next = updater(current);
    // Sync enquiry add/patch/delete when cloud mode is active
    if (serverMode.mode === 'cloud' && sectionKey === 'enquiries' && Array.isArray(current) && Array.isArray(next)) {
      if (next.length > current.length) {
        fetch('/api/admin/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(next[0]) });
      } else if (next.length < current.length) {
        var ids = next.map(function (x) { return x.id; });
        current.filter(function (x) { return ids.indexOf(x.id) === -1; }).forEach(function (rm) {
          fetch('/api/admin/enquiries?id=' + encodeURIComponent(rm.id), { method: 'DELETE', credentials: 'same-origin' });
        });
      } else {
        next.forEach(function (item, idx) {
          var prev = current.find(function (c) { return c.id === item.id; });
          if (prev && prev.status !== item.status) {
            fetch('/api/admin/enquiries', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ id: item.id, status: item.status }) });
          }
        });
      }
    }
    data[sectionKey] = next;
    save(data);
    pushSectionToServer(sectionKey, next);
    return data;
  }

  function checkServerAuth() {
    if (window.location.protocol === 'file:') return Promise.resolve({ configured: false, authenticated: false });
    return fetch('/api/auth', { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('No API');
        return r.json();
      })
      .then(function (info) {
        serverMode.authConfigured = Boolean(info.configured);
        serverMode.mode = info.configured ? 'cloud' : 'demo';
        return info;
      })
      .catch(function () {
        serverMode.mode = 'demo';
        return { configured: false, authenticated: false };
      });
  }

  function login(email, password) {
    if (!serverMode.authConfigured) {
      return Promise.resolve(setSession(email, 'demo'));
    }
    return fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ action: 'login', email: email, password: password })
    }).then(function (r) {
      return r.json().then(function (data) {
        if (!r.ok) throw new Error(data.error || 'Login failed');
        serverMode.mode = 'cloud';
        return setSession(data.email || email, 'cloud');
      });
    });
  }

  function logout() {
    clearSession();
    if (serverMode.authConfigured) {
      return fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'logout' })
      }).catch(function () {});
    }
    return Promise.resolve();
  }

  function syncFromCloud() {
    if (serverMode.mode !== 'cloud') return Promise.resolve(load());
    return fetch('/api/admin/state', { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('Cloud fetch failed');
        return r.json();
      })
      .then(function (res) {
        if (res && res.state) {
          var merged = mergeMissingDefaults(res.state);
          save(merged);
          serverMode.dbConfigured = true;
          return merged;
        }
        return load();
      })
      .catch(function () { return load(); });
  }

  function uid(prefix) { return prefix + '-' + Math.random().toString(36).slice(2, 8); }

  function exportJson() {
    var blob = new Blob([JSON.stringify(load(), null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'pura-lifesciences-admin-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function importJson(fileText) {
    var parsed = JSON.parse(fileText);
    var required = ['enquiries', 'products', 'partners', 'growth', 'offices', 'compliance', 'settings'];
    for (var i = 0; i < required.length; i++) {
      if (!(required[i] in parsed)) throw new Error('Missing section: ' + required[i]);
    }
    save(parsed);
    if (serverMode.mode === 'cloud') {
      fetch('/api/admin/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ state: parsed })
      });
    }
    return parsed;
  }

  function reset() {
    var fresh = clone(window.PURA_ADMIN_SEED);
    save(fresh);
    if (serverMode.mode === 'cloud') {
      fetch('/api/admin/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ state: fresh })
      });
    }
    return fresh;
  }

  window.AdminStore = {
    load: load,
    save: save,
    updateSection: updateSection,
    getSession: getSession,
    setSession: setSession,
    clearSession: clearSession,
    checkServerAuth: checkServerAuth,
    login: login,
    logout: logout,
    syncFromCloud: syncFromCloud,
    getMode: function () { return serverMode.mode; },
    uid: uid,
    exportJson: exportJson,
    importJson: importJson,
    reset: reset
  };
})();
