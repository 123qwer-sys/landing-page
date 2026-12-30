/**
 * Catalog Admin Views — Products (01–09 + Sub-parts) & Brand Partners
 */
(function () {
  var UI = window.AdminUI;
  var Store = window.AdminStore;

  function partnerInitials(name) {
    var words = String(name || 'PR').replace(/[^a-zA-Z0-9\s]/g, '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return 'PR';
    if (words[0].length <= 3 && words[0] === words[0].toUpperCase()) return words[0].slice(0, 2);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  function partnerShortTitle(name) {
    return String(name || 'Partner').split('—')[0].replace(/Pvt\.\s*Ltd\.?/i, '').trim().toUpperCase();
  }

  function openProductModal(item, onSaved) {
    var isNew = !item;
    var p = item || { id: '', num: '', title: '', description: '', subParts: [], tags: [], active: true };
    UI.openModal(
      isNew ? 'Add Product Category' : 'Edit Product ' + p.num,
      '<form id="product-form" class="flex flex-col gap-3.5">' +
        '<div class="grid grid-cols-1 sm:grid-cols-4 gap-3">' +
          '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Number</span><input name="num" required value="' + UI.esc(p.num) + '" placeholder="10" class="admin-input tabular-nums"></label>' +
          '<label class="flex flex-col gap-1 sm:col-span-3"><span class="text-xs font-semibold uppercase text-muted-slate">Title</span><input name="title" required value="' + UI.esc(p.title) + '" class="admin-input"></label>' +
        '</div>' +
        '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Description</span><textarea name="description" rows="2" required class="admin-input">' + UI.esc(p.description) + '</textarea></label>' +
        '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Sub-Categories (one per line, optional)</span><textarea name="subParts" rows="4" placeholder="Cardiac Surgical Instruments&#10;Orthopaedics Instruments" class="admin-input">' + UI.esc((p.subParts || []).join('\n')) + '</textarea></label>' +
        '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Popup Tags (comma separated)</span><input name="tags" value="' + UI.esc((p.tags || []).join(', ')) + '" class="admin-input"></label>' +
        '<label class="inline-flex items-center gap-2 text-body-sm"><input type="checkbox" name="active"' + (p.active !== false ? ' checked' : '') + ' class="rounded-sm text-medical-teal focus:ring-medical-teal"><span>Visible on live website</span></label>' +
        '<div class="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">' +
          '<button type="submit" class="px-4 py-2.5 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm">' + (isNew ? 'Add Product' : 'Save Changes') + '</button>' +
        '</div>' +
      '</form>',
      function (body) {
        body.querySelector('#product-form').addEventListener('submit', function (ev) {
          ev.preventDefault();
          var fd = new FormData(ev.target);
          var next = {
            id: isNew ? Store.uid('prod') : p.id,
            num: String(fd.get('num')).trim(),
            title: String(fd.get('title')).trim(),
            description: String(fd.get('description')).trim(),
            subParts: String(fd.get('subParts') || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean),
            tags: String(fd.get('tags') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
            active: ev.target.active.checked
          };
          Store.updateSection('products', function (arr) {
            if (isNew) arr.push(next);
            else arr = arr.map(function (x) { return x.id === p.id ? next : x; });
            return arr.sort(function (a, b) { return a.num.localeCompare(b.num, undefined, { numeric: true }); });
          });
          UI.closeModal();
          UI.toast(isNew ? 'Product added' : 'Product updated');
          onSaved();
        });
      }
    );
  }

  function renderProducts(root, _data, refresh) {
    function draw() {
      var products = Store.load().products;
      var rows = products.map(function (p) {
        var subNote = p.subParts && p.subParts.length
          ? '<span class="inline-flex items-center px-2 py-0.5 rounded-sm bg-soft-mint text-teal-action text-xs font-medium mt-1">' + p.subParts.length + ' sub-categories</span>'
          : '';
        return (
          '<tr>' +
            '<td class="font-display font-semibold text-medical-teal tabular-nums w-14">' + UI.esc(p.num) + '</td>' +
            '<td><div class="font-medium text-deep-midnight-navy">' + UI.esc(p.title) + '</div><div class="text-xs text-muted-slate max-w-md">' + UI.esc(p.description) + '</div>' + subNote + '</td>' +
            '<td>' + (p.active !== false ? '<span class="status-pill status-resolved">Active</span>' : '<span class="status-pill status-archived">Hidden</span>') + '</td>' +
            '<td class="text-right whitespace-nowrap">' +
              '<button type="button" data-edit-prod="' + UI.esc(p.id) + '" class="px-2.5 py-1.5 rounded-sm border border-light-outline-variant text-xs font-medium text-deep-midnight-navy hover:border-medical-teal mr-1.5">Edit</button>' +
              '<button type="button" data-del-prod="' + UI.esc(p.id) + '" class="px-2.5 py-1.5 rounded-sm border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50">Delete</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('');

      root.innerHTML =
        '<div class="flex flex-col gap-4">' +
          '<div class="admin-card p-4 flex flex-wrap items-center justify-between gap-3">' +
            '<p class="font-body text-body-sm text-muted-slate">Manage product categories, modal tags, and numbered sub-parts (e.g. Surgical Instruments 1–5).</p>' +
            '<button id="btn-add-prod" type="button" class="px-4 py-2.5 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm hover:bg-teal-action">+ Add Product</button>' +
          '</div>' +
          '<div class="admin-card overflow-hidden"><div class="admin-table-wrap"><table class="admin-table">' +
            '<thead><tr><th>No.</th><th>Product Category</th><th>Status</th><th class="text-right">Actions</th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table></div></div>' +
        '</div>';

      root.querySelector('#btn-add-prod').addEventListener('click', function () {
        openProductModal(null, function () { refresh(); draw(); });
      });
      root.querySelectorAll('[data-edit-prod]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var item = Store.load().products.find(function (x) { return x.id === btn.getAttribute('data-edit-prod'); });
          openProductModal(item, function () { refresh(); draw(); });
        });
      });
      root.querySelectorAll('[data-del-prod]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-del-prod');
          UI.confirmAction('Delete Product', 'Remove this product category from the catalog?', 'Delete', function () {
            Store.updateSection('products', function (arr) { return arr.filter(function (x) { return x.id !== id; }); });
            UI.toast('Product removed');
            refresh();
            draw();
          });
        });
      });
    }
    draw();
  }

  function openPartnerModal(item, onSaved) {
    var isNew = !item;
    var p = item || { id: '', category: '', name: '', summary: '', logo: '', active: true };
    var currentLogo = p.logo || '';

    function previewHtml(src, name) {
      if (src) {
        return '<img src="' + UI.esc(src) + '" alt="Logo preview" class="max-h-14 max-w-[180px] object-contain">';
      }
      return (
        '<div class="flex items-center gap-2">' +
          '<span class="w-8 h-8 rounded-sm bg-pure-white border border-light-outline-variant inline-flex items-center justify-center font-headline text-xs font-bold text-deep-midnight-navy">' + UI.esc(partnerInitials(name)) + '</span>' +
          '<span class="font-headline text-body-sm font-semibold text-deep-midnight-navy">' + UI.esc(partnerShortTitle(name || 'New Partner')) + '</span>' +
        '</div>'
      );
    }

    UI.openModal(
      isNew ? 'Add Partner Brand' : 'Edit Partner',
      '<form id="partner-form" class="flex flex-col gap-3.5">' +
        '<div class="flex flex-col gap-2">' +
          '<span class="text-xs font-semibold uppercase text-muted-slate">Logo Preview &amp; Upload</span>' +
          '<div id="partner-logo-preview" class="h-20 bg-cool-grey border border-light-outline-variant rounded-sm flex items-center justify-center px-4">' + previewHtml(currentLogo, p.name) + '</div>' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<label class="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-deep-midnight-navy text-pure-white font-label text-label-sm hover:bg-medical-teal">' +
              '<span class="material-symbols-outlined text-title-sm" aria-hidden="true">upload</span>' +
              '<span>Upload Logo File</span>' +
              '<input id="partner-logo-file" type="file" accept="image/svg+xml,image/png,image/webp,image/jpeg" class="hidden">' +
            '</label>' +
            '<button type="button" id="partner-logo-clear" class="px-3 py-2 rounded-sm border border-light-outline-variant text-xs font-medium text-deep-midnight-navy hover:border-red-300">Clear Logo</button>' +
            '<span class="text-[11px] text-muted-slate">SVG, PNG, WebP, JPG (max 500 KB)</span>' +
          '</div>' +
        '</div>' +
        '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Or Logo Path / URL</span><input id="partner-logo-url" name="logo" value="' + UI.esc(currentLogo.indexOf('data:') === 0 ? '' : currentLogo) + '" placeholder="../assets/images/partners/logo.svg" class="admin-input"></label>' +
        '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Category Badge</span><input name="category" required value="' + UI.esc(p.category) + '" placeholder="e.g. Structural Heart" class="admin-input"></label>' +
        '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Partner Name</span><input id="partner-name-input" name="name" required value="' + UI.esc(p.name) + '" class="admin-input"></label>' +
        '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Short Description</span><textarea name="summary" rows="2" required class="admin-input">' + UI.esc(p.summary) + '</textarea></label>' +
        '<label class="inline-flex items-center gap-2 text-body-sm"><input type="checkbox" name="active"' + (p.active !== false ? ' checked' : '') + ' class="rounded-sm text-medical-teal focus:ring-medical-teal"><span>Visible on live website</span></label>' +
        '<div class="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">' +
          '<button type="submit" class="px-4 py-2.5 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm">' + (isNew ? 'Add Partner' : 'Save Changes') + '</button>' +
        '</div>' +
      '</form>',
      function (body) {
        var previewEl = body.querySelector('#partner-logo-preview');
        var fileInput = body.querySelector('#partner-logo-file');
        var urlInput = body.querySelector('#partner-logo-url');
        var nameInput = body.querySelector('#partner-name-input');
        var clearBtn = body.querySelector('#partner-logo-clear');

        function refreshPreview() {
          previewEl.innerHTML = previewHtml(currentLogo, nameInput.value);
        }

        fileInput.addEventListener('change', function () {
          var file = fileInput.files && fileInput.files[0];
          if (!file) return;
          if (file.size > 512000) {
            UI.toast('Logo file must be under 500 KB for local storage.', 'error');
            fileInput.value = '';
            return;
          }
          var reader = new FileReader();
          reader.onload = function () {
            currentLogo = String(reader.result);
            urlInput.value = '';
            refreshPreview();
            UI.toast('Logo loaded: ' + file.name);
          };
          reader.readAsDataURL(file);
        });

        urlInput.addEventListener('input', function () {
          currentLogo = urlInput.value.trim();
          refreshPreview();
        });
        nameInput.addEventListener('input', function () {
          if (!currentLogo) refreshPreview();
        });
        clearBtn.addEventListener('click', function () {
          currentLogo = '';
          urlInput.value = '';
          fileInput.value = '';
          refreshPreview();
        });

        body.querySelector('#partner-form').addEventListener('submit', function (ev) {
          ev.preventDefault();
          var fd = new FormData(ev.target);
          var next = {
            id: isNew ? Store.uid('part') : p.id,
            category: String(fd.get('category')).trim(),
            name: String(fd.get('name')).trim(),
            summary: String(fd.get('summary')).trim(),
            logo: currentLogo,
            active: ev.target.active.checked
          };
          Store.updateSection('partners', function (arr) {
            return isNew ? arr.concat([next]) : arr.map(function (x) { return x.id === p.id ? next : x; });
          });
          UI.closeModal();
          UI.toast(isNew ? 'Partner added' : 'Partner updated');
          onSaved();
        });
      }
    );
  }

  function renderPartners(root, _data, refresh) {
    function draw() {
      var partners = Store.load().partners;
      var cards = partners.map(function (p) {
        var logoPreview = p.logo
          ? '<img src="' + UI.esc(p.logo) + '" alt="' + UI.esc(p.name) + '" class="max-h-12 max-w-[160px] object-contain">'
          : '<div class="flex items-center gap-2.5"><span class="w-9 h-9 rounded-sm bg-pure-white border border-light-outline-variant inline-flex items-center justify-center font-headline text-xs font-bold text-deep-midnight-navy">' + UI.esc(partnerInitials(p.name)) + '</span><span class="font-headline font-semibold text-deep-midnight-navy text-body-md">' + UI.esc(partnerShortTitle(p.name)) + '</span></div>';
        var isActive = p.active !== false;
        return (
          '<article class="admin-card p-5 flex flex-col gap-3' + (isActive ? '' : ' opacity-70') + '">' +
            '<div class="h-16 bg-cool-grey border border-light-outline-variant rounded-sm flex items-center justify-center px-3">' + logoPreview + '</div>' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="font-label text-[11px] uppercase text-teal-action">' + UI.esc(p.category) + '</span>' +
              (isActive ? '<span class="status-pill status-resolved">Active</span>' : '<span class="status-pill status-archived">Hidden</span>') +
            '</div>' +
            '<h4 class="font-title text-title-md text-deep-midnight-navy font-semibold">' + UI.esc(p.name) + '</h4>' +
            '<p class="font-body text-body-sm text-muted-slate flex-1">' + UI.esc(p.summary) + '</p>' +
            '<div class="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">' +
              '<button type="button" data-toggle-part="' + UI.esc(p.id) + '" class="px-3 py-1.5 rounded-sm border border-light-outline-variant text-xs font-medium text-deep-midnight-navy hover:border-medical-teal mr-auto">' + (isActive ? 'Hide' : 'Show') + '</button>' +
              '<button type="button" data-edit-part="' + UI.esc(p.id) + '" class="px-3 py-1.5 rounded-sm border border-light-outline-variant text-xs font-medium text-deep-midnight-navy hover:border-medical-teal">Edit</button>' +
              '<button type="button" data-del-part="' + UI.esc(p.id) + '" class="px-3 py-1.5 rounded-sm border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50">Delete</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      root.innerHTML =
        '<div class="flex flex-col gap-4">' +
          '<div class="admin-card p-4 flex flex-wrap items-center justify-between gap-3">' +
            '<p class="font-body text-body-sm text-muted-slate">Add, hide/show, edit, delete partners, and upload official logo files directly.</p>' +
            '<button id="btn-add-part" type="button" class="px-4 py-2.5 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm hover:bg-teal-action">+ Add Partner</button>' +
          '</div>' +
          '<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">' + cards + '</div>' +
        '</div>';

      root.querySelector('#btn-add-part').addEventListener('click', function () {
        openPartnerModal(null, function () { refresh(); draw(); });
      });
      root.querySelectorAll('[data-toggle-part]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-toggle-part');
          var nextState = true;
          Store.updateSection('partners', function (arr) {
            return arr.map(function (x) {
              if (x.id === id) {
                nextState = x.active === false;
                x.active = nextState;
              }
              return x;
            });
          });
          UI.toast(nextState ? 'Partner is now visible' : 'Partner hidden');
          refresh();
          draw();
        });
      });
      root.querySelectorAll('[data-edit-part]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var item = Store.load().partners.find(function (x) { return x.id === btn.getAttribute('data-edit-part'); });
          openPartnerModal(item, function () { refresh(); draw(); });
        });
      });
      root.querySelectorAll('[data-del-part]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-del-part');
          UI.confirmAction('Delete Partner', 'Remove this partner affiliation from the site?', 'Delete', function () {
            Store.updateSection('partners', function (arr) { return arr.filter(function (x) { return x.id !== id; }); });
            UI.toast('Partner removed');
            refresh();
            draw();
          });
        });
      });
    }
    draw();
  }

  window.AdminViewsCatalog = {
    products: renderProducts,
    partners: renderPartners
  };
})();
