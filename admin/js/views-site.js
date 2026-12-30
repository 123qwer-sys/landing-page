/**
 * Site Management Views — Growth Revenue, Offices & Compliance, Global Settings
 */
(function () {
  var UI = window.AdminUI;
  var Store = window.AdminStore;

  function renderGrowth(root, _data, refresh) {
    function draw() {
      var rows = Store.load().growth;
      var inputs = rows.map(function (g, i) {
        return (
          '<div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 rounded-sm bg-cool-grey border border-light-outline-variant">' +
            '<label class="sm:col-span-3 flex flex-col gap-1"><span class="text-[11px] uppercase text-muted-slate">Financial Year</span><input name="year_' + i + '" value="' + UI.esc(g.year) + '" class="admin-input"></label>' +
            '<label class="sm:col-span-4 flex flex-col gap-1"><span class="text-[11px] uppercase text-muted-slate">Display Label</span><input name="label_' + i + '" value="' + UI.esc(g.label) + '" class="admin-input font-semibold"></label>' +
            '<label class="sm:col-span-4 flex flex-col gap-1"><span class="text-[11px] uppercase text-muted-slate">Graph Value (₹ Cr)</span><input name="val_' + i + '" type="number" step="0.1" min="0" value="' + UI.esc(g.valueCr) + '" class="admin-input tabular-nums"></label>' +
            '<div class="sm:col-span-1 text-right pt-4"><button type="button" data-del-yr="' + i + '" class="px-2.5 py-2 rounded-sm border border-red-200 text-red-700 text-xs hover:bg-red-50">×</button></div>' +
          '</div>'
        );
      }).join('');

      root.innerHTML =
        '<form id="growth-form" class="admin-card p-6 flex flex-col gap-4">' +
          '<div class="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-4">' +
            '<div><h3 class="font-headline text-title-md font-semibold text-deep-midnight-navy">Five-Year Revenue Wave Graph Data</h3><p class="text-body-sm text-muted-slate">Keep rounded labels like ₹10Cr+ for public display.</p></div>' +
            '<button type="button" id="btn-add-yr" class="px-3.5 py-2 rounded-sm border border-light-outline-variant text-deep-midnight-navy font-label text-label-sm hover:border-medical-teal">+ Add Year</button>' +
          '</div>' +
          '<div class="flex flex-col gap-3">' + inputs + '</div>' +
          '<div class="flex justify-end pt-3 border-t border-light-outline-variant">' +
            '<button type="submit" class="px-5 py-2.5 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm hover:bg-teal-action">Save Revenue Data</button>' +
          '</div>' +
        '</form>';

      root.querySelector('#btn-add-yr').addEventListener('click', function () {
        Store.updateSection('growth', function (arr) {
          arr.push({ year: '2026–27', label: '₹12Cr+', valueCr: 12.0 });
          return arr;
        });
        UI.toast('New financial year row added');
        draw();
      });
      root.querySelectorAll('[data-del-yr]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = Number(btn.getAttribute('data-del-yr'));
          Store.updateSection('growth', function (arr) { return arr.filter(function (_, i) { return i !== idx; }); });
          UI.toast('Year removed');
          draw();
        });
      });
      root.querySelector('#growth-form').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var fd = new FormData(ev.target);
        Store.updateSection('growth', function (arr) {
          return arr.map(function (_, i) {
            return {
              year: String(fd.get('year_' + i) || '').trim(),
              label: String(fd.get('label_' + i) || '').trim(),
              valueCr: Number(fd.get('val_' + i) || 0)
            };
          });
        });
        UI.toast('Growth revenue data saved');
        refresh();
      });
    }
    draw();
  }

  function renderOffices(root, _data, refresh) {
    function snapshotOfficesForm(formEl) {
      var fd = new FormData(formEl);
      Store.updateSection('offices', function (arr) {
        return arr.map(function (o, i) {
          return {
            id: o.id,
            type: String(fd.get('otype_' + i) || o.type).trim(),
            city: String(fd.get('ocity_' + i) || o.city).trim(),
            address: String(fd.get('oaddr_' + i) || o.address).trim(),
            mapQuery: String(fd.get('omap_' + i) || o.mapQuery).trim()
          };
        });
      });
      Store.updateSection('compliance', function (arr) {
        return arr.map(function (c, i) {
          return {
            id: c.id,
            title: String(fd.get('ctitle_' + i) || c.title).trim(),
            value: String(fd.get('cval_' + i) || c.value).trim()
          };
        });
      });
    }

    function draw() {
      var d = Store.load();
      var officeFields = d.offices.map(function (o, i) {
        return (
          '<div class="p-4 rounded-sm bg-cool-grey border border-light-outline-variant flex flex-col gap-3">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="font-label text-[11px] uppercase text-teal-action font-semibold">Office #' + (i + 1) + '</span>' +
              '<button type="button" data-del-office="' + UI.esc(o.id) + '" class="px-2.5 py-1 rounded-sm border border-red-200 text-red-700 text-xs hover:bg-red-50">Delete Office</button>' +
            '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
              '<label class="flex flex-col gap-1"><span class="text-[11px] uppercase text-muted-slate">Office Type</span><input name="otype_' + i + '" value="' + UI.esc(o.type) + '" class="admin-input"></label>' +
              '<label class="flex flex-col gap-1"><span class="text-[11px] uppercase text-muted-slate">City</span><input name="ocity_' + i + '" value="' + UI.esc(o.city) + '" class="admin-input"></label>' +
            '</div>' +
            '<label class="flex flex-col gap-1"><span class="text-[11px] uppercase text-muted-slate">Full Address</span><textarea name="oaddr_' + i + '" rows="2" class="admin-input">' + UI.esc(o.address) + '</textarea></label>' +
            '<label class="flex flex-col gap-1"><span class="text-[11px] uppercase text-muted-slate">Google Maps Query</span><input name="omap_' + i + '" value="' + UI.esc(o.mapQuery) + '" class="admin-input"></label>' +
          '</div>'
        );
      }).join('') || '<p class="text-body-sm text-muted-slate">No offices added yet. Click "+ Add Office" to create one.</p>';

      var licFields = d.compliance.map(function (c, i) {
        return (
          '<div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end p-3.5 rounded-sm bg-cool-grey border border-light-outline-variant">' +
            '<label class="sm:col-span-5 flex flex-col gap-1"><span class="text-[11px] uppercase text-muted-slate">Licence Label</span><input name="ctitle_' + i + '" value="' + UI.esc(c.title) + '" class="admin-input"></label>' +
            '<label class="sm:col-span-5 flex flex-col gap-1"><span class="text-[11px] uppercase text-muted-slate">Licence / Registration No.</span><input name="cval_' + i + '" value="' + UI.esc(c.value) + '" class="admin-input font-semibold"></label>' +
            '<div class="sm:col-span-2 sm:text-right"><button type="button" data-del-lic="' + UI.esc(c.id) + '" class="w-full sm:w-auto px-3 py-2 rounded-sm border border-red-200 text-red-700 text-xs hover:bg-red-50">Delete</button></div>' +
          '</div>'
        );
      }).join('') || '<p class="text-body-sm text-muted-slate">No licence rows yet. Click "+ Add Licence" to create one.</p>';

      root.innerHTML =
        '<form id="offices-form" class="flex flex-col gap-6">' +
          '<section class="admin-card p-6 flex flex-col gap-4">' +
            '<div class="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">' +
              '<h3 class="font-headline text-title-md font-semibold text-deep-midnight-navy">Regional Offices &amp; Map Coordinates</h3>' +
              '<button type="button" id="btn-add-office" class="px-3.5 py-2 rounded-sm border border-light-outline-variant text-deep-midnight-navy font-label text-label-sm hover:border-medical-teal">+ Add Office</button>' +
            '</div>' +
            officeFields +
          '</section>' +
          '<section class="admin-card p-6 flex flex-col gap-4">' +
            '<div class="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">' +
              '<h3 class="font-headline text-title-md font-semibold text-deep-midnight-navy">Drug Licences &amp; GST Registration</h3>' +
              '<button type="button" id="btn-add-lic" class="px-3.5 py-2 rounded-sm border border-light-outline-variant text-deep-midnight-navy font-label text-label-sm hover:border-medical-teal">+ Add Licence</button>' +
            '</div>' +
            licFields +
            '<div class="flex justify-end pt-3 border-t border-light-outline-variant">' +
              '<button type="submit" class="px-5 py-2.5 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm hover:bg-teal-action">Save Offices &amp; Compliance</button>' +
            '</div>' +
          '</section>' +
        '</form>';

      var formEl = root.querySelector('#offices-form');

      root.querySelector('#btn-add-office').addEventListener('click', function () {
        snapshotOfficesForm(formEl);
        Store.updateSection('offices', function (arr) {
          arr.push({ id: Store.uid('office'), type: 'Branch Office', city: 'New City', address: '', mapQuery: '' });
          return arr;
        });
        UI.toast('New office card added');
        draw();
      });

      root.querySelectorAll('[data-del-office]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-del-office');
          snapshotOfficesForm(formEl);
          UI.confirmAction('Delete Office', 'Remove this office location?', 'Delete', function () {
            Store.updateSection('offices', function (arr) { return arr.filter(function (x) { return x.id !== id; }); });
            UI.toast('Office deleted');
            refresh();
            draw();
          });
        });
      });

      root.querySelector('#btn-add-lic').addEventListener('click', function () {
        snapshotOfficesForm(formEl);
        Store.updateSection('compliance', function (arr) {
          arr.push({ id: Store.uid('lic'), title: 'New Licence / Registration', value: '' });
          return arr;
        });
        UI.toast('New licence row added');
        draw();
      });

      root.querySelectorAll('[data-del-lic]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-del-lic');
          snapshotOfficesForm(formEl);
          UI.confirmAction('Delete Licence', 'Remove this compliance/licence row?', 'Delete', function () {
            Store.updateSection('compliance', function (arr) { return arr.filter(function (x) { return x.id !== id; }); });
            UI.toast('Licence row deleted');
            refresh();
            draw();
          });
        });
      });

      formEl.addEventListener('submit', function (ev) {
        ev.preventDefault();
        snapshotOfficesForm(formEl);
        UI.toast('Offices and compliance details saved');
        refresh();
      });
    }
    draw();
  }

  function renderSettings(root, _data, refresh) {
    var s = Store.load().settings;
    var uploadedPdfName = s.brochureFileName || '';

    root.innerHTML =
      '<div class="flex flex-col gap-6">' +
        '<form id="settings-form" class="admin-card p-6 flex flex-col gap-4">' +
          '<h3 class="font-headline text-title-md font-semibold text-deep-midnight-navy border-b border-light-outline-variant pb-3">Site, Contact, WhatsApp &amp; SEO Settings</h3>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Company Name</span><input name="companyName" value="' + UI.esc(s.companyName) + '" class="admin-input"></label>' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Canonical Domain</span><input name="canonicalDomain" value="' + UI.esc(s.canonicalDomain) + '" class="admin-input"></label>' +
            '<label class="flex flex-col gap-1 sm:col-span-2"><span class="text-xs font-semibold uppercase text-muted-slate">Tagline</span><input name="tagline" value="' + UI.esc(s.tagline) + '" class="admin-input"></label>' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Enquiry Recipient Email</span><input name="email" type="email" value="' + UI.esc(s.email) + '" class="admin-input"></label>' +
            '<div class="flex flex-col gap-1.5">' +
              '<span class="text-xs font-semibold uppercase text-muted-slate">Portfolio Brochure (PDF)</span>' +
              '<input id="brochure-url-input" name="brochureUrl" value="' + UI.esc(s.brochureUrl) + '" class="admin-input">' +
              '<div class="flex flex-wrap items-center gap-2">' +
                '<label class="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-deep-midnight-navy text-pure-white font-label text-xs hover:bg-medical-teal">' +
                  '<span class="material-symbols-outlined text-title-sm" aria-hidden="true">upload_file</span>' +
                  '<span>Upload PDF</span>' +
                  '<input id="brochure-pdf-file" type="file" accept="application/pdf" class="hidden">' +
                '</label>' +
                '<span id="brochure-file-status" class="text-[11px] text-muted-slate">' + (uploadedPdfName ? 'Uploaded: ' + UI.esc(uploadedPdfName) : 'Max 2 MB (local preview)') + '</span>' +
              '</div>' +
            '</div>' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Primary Phone</span><input name="primaryPhone" value="' + UI.esc(s.primaryPhone) + '" class="admin-input tabular-nums"></label>' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Secondary Phone</span><input name="secondaryPhone" value="' + UI.esc(s.secondaryPhone) + '" class="admin-input tabular-nums"></label>' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">WhatsApp Number (with 91)</span><input name="whatsappNumber" value="' + UI.esc(s.whatsappNumber) + '" class="admin-input tabular-nums"></label>' +
            '<label class="flex flex-col gap-1 sm:col-span-2"><span class="text-xs font-semibold uppercase text-muted-slate">Default WhatsApp Pre-filled Message</span><input name="whatsappMessage" value="' + UI.esc(s.whatsappMessage) + '" class="admin-input"></label>' +
            '<label class="flex flex-col gap-1 sm:col-span-2"><span class="text-xs font-semibold uppercase text-muted-slate">Enquiry Status Options (comma separated)</span><input name="enquiryStatuses" value="' + UI.esc((s.enquiryStatuses || ['new', 'contacted', 'resolved', 'archived']).join(', ')) + '" class="admin-input"></label>' +
            '<label class="flex flex-col gap-1 sm:col-span-2"><span class="text-xs font-semibold uppercase text-muted-slate">Default SEO Meta Description</span><textarea name="metaDescription" rows="2" class="admin-input">' + UI.esc(s.metaDescription) + '</textarea></label>' +
          '</div>' +
          '<div class="flex justify-end pt-3 border-t border-light-outline-variant">' +
            '<button type="submit" class="px-5 py-2.5 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm hover:bg-teal-action">Save Settings</button>' +
          '</div>' +
        '</form>' +
        '<section class="admin-card p-6 flex flex-wrap items-center justify-between gap-4">' +
          '<div><h4 class="font-title text-title-md font-semibold text-deep-midnight-navy">Backup, Import &amp; Reset</h4><p class="text-body-sm text-muted-slate">Restore a JSON backup or reset demo data back to the live website defaults.</p></div>' +
          '<div class="flex flex-wrap items-center gap-2.5">' +
            '<label class="cursor-pointer px-4 py-2.5 rounded-sm border border-light-outline-variant text-deep-midnight-navy font-label text-label-sm hover:border-medical-teal">Import JSON<input id="import-json-input" type="file" accept="application/json" class="hidden"></label>' +
            '<button id="btn-reset-demo" type="button" class="px-4 py-2.5 rounded-sm border border-red-200 text-red-700 font-label text-label-sm hover:bg-red-50">Reset Defaults</button>' +
          '</div>' +
        '</section>' +
      '</div>';

    var pendingPdfData = s.brochureDataUrl || '';
    var pendingPdfName = uploadedPdfName;

    root.querySelector('#brochure-pdf-file').addEventListener('change', function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        UI.toast('PDF must be under 2 MB in local preview mode.', 'error');
        ev.target.value = '';
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        pendingPdfData = String(reader.result);
        pendingPdfName = file.name;
        root.querySelector('#brochure-file-status').textContent = 'Ready: ' + file.name + ' (' + Math.round(file.size / 1024) + ' KB)';
        UI.toast('PDF loaded: ' + file.name);
      };
      reader.readAsDataURL(file);
    });

    root.querySelector('#settings-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fd = new FormData(ev.target);
      var updated = {};
      fd.forEach(function (val, key) { updated[key] = String(val).trim(); });
      updated.enquiryStatuses = String(fd.get('enquiryStatuses') || '')
        .split(',')
        .map(function (st) { return st.trim().toLowerCase(); })
        .filter(Boolean);
      if (!updated.enquiryStatuses.length) updated.enquiryStatuses = ['new', 'contacted', 'resolved', 'archived'];
      updated.brochureFileName = pendingPdfName;
      updated.brochureDataUrl = pendingPdfData;
      Store.updateSection('settings', function () { return updated; });
      UI.toast('Site settings saved');
      refresh();
    });
    root.querySelector('#import-json-input').addEventListener('change', function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          Store.importJson(String(reader.result));
          UI.toast('Backup imported successfully');
          renderSettings(root, Store.load(), refresh);
          refresh();
        } catch (err) {
          UI.toast('Invalid JSON backup: ' + err.message, 'error');
        }
      };
      reader.readAsText(file);
    });
    root.querySelector('#btn-reset-demo').addEventListener('click', function () {
      UI.confirmAction('Reset Demo Data', 'Reset all admin edits back to the original Pura Lifesciences defaults?', 'Reset', function () {
        Store.reset();
        UI.toast('Defaults restored');
        renderSettings(root, Store.load(), refresh);
        refresh();
      });
    });
  }

  window.AdminViewsSite = {
    growth: renderGrowth,
    offices: renderOffices,
    settings: renderSettings
  };
})();
