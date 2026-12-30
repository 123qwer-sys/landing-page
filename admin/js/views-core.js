/**
 * Core Admin Views — Dashboard Overview & Enquiries Inbox
 */
(function () {
  var UI = window.AdminUI;
  var Store = window.AdminStore;

  function renderDashboard(root, data, navigate) {
    var unread = data.enquiries.filter(function (e) { return e.status === 'new'; }).length;
    var activeProducts = data.products.filter(function (p) { return p.active !== false; }).length;
    var activePartners = data.partners.filter(function (p) { return p.active !== false; }).length;
    var latestRev = data.growth.length ? data.growth[data.growth.length - 1].label : '—';

    var stats = [
      { label: 'New Enquiries', value: unread, hint: data.enquiries.length + ' total logged', icon: 'inbox', route: 'enquiries', accent: true },
      { label: 'Active Products', value: activeProducts, hint: data.products.length + ' categories (01–09)', icon: 'medical_services', route: 'products' },
      { label: 'Brand Partners', value: activePartners, hint: 'Authorized affiliations', icon: 'handshake', route: 'partners' },
      { label: 'Latest Revenue', value: latestRev, hint: data.offices.length + ' regional offices', icon: 'monitoring', route: 'growth' }
    ];

    var statCards = stats.map(function (s) {
      return (
        '<button type="button" data-go="' + s.route + '" class="admin-card p-5 text-left hover:border-medical-teal transition-colors flex flex-col gap-3">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="font-label text-label-sm uppercase text-muted-slate">' + UI.esc(s.label) + '</span>' +
            '<span class="w-9 h-9 rounded-sm ' + (s.accent ? 'bg-soft-mint text-teal-action' : 'bg-cool-grey text-deep-midnight-navy') + ' inline-flex items-center justify-center">' +
              '<span class="material-symbols-outlined text-title-md" aria-hidden="true">' + s.icon + '</span>' +
            '</span>' +
          '</div>' +
          '<span class="font-display text-headline-lg text-deep-midnight-navy tabular-nums">' + UI.esc(s.value) + '</span>' +
          '<span class="font-body text-body-sm text-muted-slate">' + UI.esc(s.hint) + '</span>' +
        '</button>'
      );
    }).join('');

    var recentRows = data.enquiries.slice(0, 5).map(function (e) {
      return (
        '<tr>' +
          '<td><div class="font-medium text-deep-midnight-navy">' + UI.esc(e.name) + '</div><div class="text-xs text-muted-slate">' + UI.esc(e.organisation) + '</div></td>' +
          '<td>' + UI.esc(e.interest) + '</td>' +
          '<td>' + UI.statusBadge(e.status) + '</td>' +
          '<td class="text-muted-slate whitespace-nowrap">' + UI.formatDate(e.createdAt) + '</td>' +
        '</tr>'
      );
    }).join('') || '<tr><td colspan="4" class="text-center text-muted-slate py-6">No enquiries yet.</td></tr>';

    root.innerHTML =
      '<div class="flex flex-col gap-6">' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">' + statCards + '</div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
          '<section class="lg:col-span-8 admin-card overflow-hidden">' +
            '<div class="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">' +
              '<h3 class="font-headline text-title-md font-semibold text-deep-midnight-navy">Recent Enquiries</h3>' +
              '<button type="button" data-go="enquiries" class="font-label text-label-sm text-teal-action hover:underline">View All →</button>' +
            '</div>' +
            '<div class="admin-table-wrap"><table class="admin-table">' +
              '<thead><tr><th>Contact</th><th>Interest</th><th>Status</th><th>Date</th></tr></thead>' +
              '<tbody>' + recentRows + '</tbody>' +
            '</table></div>' +
          '</section>' +
          '<section class="lg:col-span-4 admin-card p-5 flex flex-col gap-4">' +
            '<h3 class="font-headline text-title-md font-semibold text-deep-midnight-navy">Quick Actions</h3>' +
            '<div class="flex flex-col gap-2.5">' +
              '<button type="button" data-go="products" class="w-full px-4 py-2.5 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm text-left flex items-center justify-between hover:bg-teal-action"><span>Manage Products &amp; 5 SI Parts</span><span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span></button>' +
              '<button type="button" data-go="partners" class="w-full px-4 py-2.5 rounded-sm bg-cool-grey border border-light-outline-variant text-deep-midnight-navy font-label text-label-sm text-left flex items-center justify-between hover:border-medical-teal"><span>Manage Brand Partners</span><span class="material-symbols-outlined text-title-md" aria-hidden="true">handshake</span></button>' +
              '<button type="button" data-go="offices" class="w-full px-4 py-2.5 rounded-sm bg-cool-grey border border-light-outline-variant text-deep-midnight-navy font-label text-label-sm text-left flex items-center justify-between hover:border-medical-teal"><span>Offices &amp; Drug Licences</span><span class="material-symbols-outlined text-title-md" aria-hidden="true">verified</span></button>' +
              '<button type="button" data-go="settings" class="w-full px-4 py-2.5 rounded-sm bg-cool-grey border border-light-outline-variant text-deep-midnight-navy font-label text-label-sm text-left flex items-center justify-between hover:border-medical-teal"><span>WhatsApp, PDF &amp; SEO Settings</span><span class="material-symbols-outlined text-title-md" aria-hidden="true">tune</span></button>' +
            '</div>' +
            '<div class="mt-auto p-3.5 rounded-sm bg-soft-mint border border-soft-aqua text-body-sm text-deep-midnight-navy">' +
              '<strong>Production Note:</strong> Connect <strong>Supabase</strong> inside <code>admin/js/store.js</code> to sync changes directly to your live site &amp; multi-user team.' +
            '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    root.querySelectorAll('[data-go]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        navigate(btn.getAttribute('data-go'));
      });
    });
  }

  function renderEnquiries(root, data, refresh) {
    var search = '';
    var filterStatus = 'all';

    function getStatuses() {
      var st = (Store.load().settings && Store.load().settings.enquiryStatuses) || [];
      return st.length ? st : ['new', 'contacted', 'resolved', 'archived'];
    }

    function draw() {
      var statuses = getStatuses();
      var list = Store.load().enquiries.filter(function (e) {
        var matchStatus = filterStatus === 'all' || e.status === filterStatus;
        var q = search.toLowerCase();
        var matchQ = !q ||
          (e.name + ' ' + e.organisation + ' ' + e.email + ' ' + e.interest + ' ' + e.message).toLowerCase().indexOf(q) !== -1;
        return matchStatus && matchQ;
      });

      var rows = list.map(function (e) {
        return (
          '<tr>' +
            '<td><div class="font-medium text-deep-midnight-navy">' + UI.esc(e.name) + '</div><div class="text-xs text-muted-slate">' + UI.esc(e.organisation) + '</div></td>' +
            '<td><div>' + UI.esc(e.email) + '</div><div class="text-xs text-muted-slate tabular-nums">' + UI.esc(e.phone) + '</div></td>' +
            '<td>' + UI.esc(e.interest) + '</td>' +
            '<td>' +
              '<select data-status-id="' + UI.esc(e.id) + '" class="px-2.5 py-1.5 rounded-sm border border-light-outline-variant bg-pure-white text-xs font-medium text-deep-midnight-navy">' +
                statuses.map(function (st) {
                  return '<option value="' + UI.esc(st) + '"' + (e.status === st ? ' selected' : '') + '>' + UI.esc(st).toUpperCase() + '</option>';
                }).join('') +
              '</select>' +
            '</td>' +
            '<td class="text-muted-slate whitespace-nowrap">' + UI.formatDate(e.createdAt) + '</td>' +
            '<td class="whitespace-nowrap text-right">' +
              '<button type="button" data-view-id="' + UI.esc(e.id) + '" class="px-2.5 py-1.5 rounded-sm border border-light-outline-variant text-xs font-medium text-deep-midnight-navy hover:border-medical-teal mr-1.5">View</button>' +
              '<button type="button" data-del-id="' + UI.esc(e.id) + '" class="px-2.5 py-1.5 rounded-sm border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50">Delete</button>' +
            '</td>' +
          '</tr>'
        );
      }).join('') || '<tr><td colspan="6" class="text-center text-muted-slate py-8">No matching enquiries found.</td></tr>';

      root.innerHTML =
        '<div class="flex flex-col gap-4">' +
          '<div class="admin-card p-4 flex flex-wrap items-center justify-between gap-3">' +
            '<div class="flex flex-wrap items-center gap-3 flex-1 min-w-[220px]">' +
              '<input id="enq-search" type="search" value="' + UI.esc(search) + '" placeholder="Search name, hospital, email, product..." class="admin-input max-w-sm">' +
              '<select id="enq-filter" class="admin-input max-w-[170px]">' +
                '<option value="all"' + (filterStatus === 'all' ? ' selected' : '') + '>All Statuses</option>' +
                statuses.map(function (st) {
                  return '<option value="' + UI.esc(st) + '"' + (filterStatus === st ? ' selected' : '') + '>' + UI.esc(st.charAt(0).toUpperCase() + st.slice(1)) + '</option>';
                }).join('') +
              '</select>' +
            '</div>' +
            '<button id="btn-add-enq" type="button" class="px-4 py-2.5 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm hover:bg-teal-action">+ Log Enquiry</button>' +
          '</div>' +
          '<div class="admin-card overflow-hidden"><div class="admin-table-wrap"><table class="admin-table">' +
            '<thead><tr><th>Contact</th><th>Reach</th><th>Interest</th><th>Status</th><th>Received</th><th class="text-right">Actions</th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table></div></div>' +
        '</div>';

      root.querySelector('#enq-search').addEventListener('input', function (e) {
        search = e.target.value;
        draw();
      });
      root.querySelector('#enq-filter').addEventListener('change', function (e) {
        filterStatus = e.target.value;
        draw();
      });
      root.querySelectorAll('[data-status-id]').forEach(function (sel) {
        sel.addEventListener('change', function () {
          var id = sel.getAttribute('data-status-id');
          Store.updateSection('enquiries', function (arr) {
            return arr.map(function (item) {
              if (item.id === id) item.status = sel.value;
              return item;
            });
          });
          UI.toast('Enquiry status updated to ' + sel.value.toUpperCase());
          refresh();
        });
      });
      root.querySelectorAll('[data-view-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var item = Store.load().enquiries.find(function (x) { return x.id === btn.getAttribute('data-view-id'); });
          if (!item) return;
          UI.openModal(
            'Enquiry — ' + item.name,
            '<div class="flex flex-col gap-4">' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">' +
                '<div><span class="text-muted-slate block text-xs uppercase">Organisation</span><strong>' + UI.esc(item.organisation) + '</strong></div>' +
                '<div><span class="text-muted-slate block text-xs uppercase">Interest</span><strong>' + UI.esc(item.interest) + '</strong></div>' +
                '<div><span class="text-muted-slate block text-xs uppercase">Email</span><a href="mailto:' + UI.esc(item.email) + '" class="text-teal-action hover:underline">' + UI.esc(item.email) + '</a></div>' +
                '<div><span class="text-muted-slate block text-xs uppercase">Phone</span><a href="tel:' + UI.esc(item.phone) + '" class="text-teal-action hover:underline tabular-nums">' + UI.esc(item.phone) + '</a></div>' +
              '</div>' +
              '<div class="p-4 rounded-sm bg-cool-grey border border-light-outline-variant"><p class="text-body-md text-deep-charcoal whitespace-pre-wrap">' + UI.esc(item.message) + '</p></div>' +
              '<div class="flex flex-wrap justify-end gap-2 pt-2 border-t border-light-outline-variant">' +
                '<a href="https://wa.me/91' + UI.esc(String(item.phone).replace(/\D/g, '').slice(-10)) + '" target="_blank" rel="noopener noreferrer" class="px-4 py-2 rounded-sm bg-[#25D366] text-white font-label text-label-sm">WhatsApp Reply</a>' +
                '<a href="mailto:' + UI.esc(item.email) + '?subject=' + encodeURIComponent('Re: ' + item.interest + ' — Pura Lifesciences') + '" class="px-4 py-2 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm">Email Reply</a>' +
              '</div>' +
            '</div>'
          );
        });
      });
      root.querySelectorAll('[data-del-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-del-id');
          UI.confirmAction('Delete Enquiry', 'Remove this enquiry record from the inbox?', 'Delete', function () {
            Store.updateSection('enquiries', function (arr) {
              return arr.filter(function (x) { return x.id !== id; });
            });
            UI.toast('Enquiry removed');
            refresh();
            draw();
          });
        });
      });
      root.querySelector('#btn-add-enq').addEventListener('click', function () {
        var productOptions = Store.load().products.map(function (p) {
          return '<option value="' + UI.esc(p.title) + '">' + UI.esc(p.num + '. ' + p.title) + '</option>';
        }).join('') +
        '<option value="Global Brand Partnership">Global Brand Partnership</option>' +
        '<option value="General Enquiry">General Enquiry</option>';

        UI.openModal(
          'Log Manual Enquiry',
          '<form id="manual-enq-form" class="flex flex-col gap-3.5">' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Full Name</span><input name="name" required class="admin-input"></label>' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Organisation / Hospital</span><input name="organisation" required class="admin-input"></label>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">' +
              '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Email</span><input name="email" type="email" required class="admin-input"></label>' +
              '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Phone</span><input name="phone" required class="admin-input"></label>' +
            '</div>' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Interest (synced from Products)</span><select name="interest" class="admin-input">' + productOptions + '</select></label>' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Message</span><textarea name="message" rows="3" required class="admin-input"></textarea></label>' +
            '<div class="flex justify-end gap-2 pt-2"><button type="submit" class="px-4 py-2.5 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm">Save Enquiry</button></div>' +
          '</form>',
          function (body) {
            body.querySelector('#manual-enq-form').addEventListener('submit', function (ev) {
              ev.preventDefault();
              var fd = new FormData(ev.target);
              Store.updateSection('enquiries', function (arr) {
                arr.unshift({
                  id: Store.uid('enq'),
                  name: fd.get('name'),
                  organisation: fd.get('organisation'),
                  email: fd.get('email'),
                  phone: fd.get('phone'),
                  interest: fd.get('interest'),
                  message: fd.get('message'),
                  status: 'new',
                  createdAt: new Date().toISOString()
                });
                return arr;
              });
              UI.closeModal();
              UI.toast('New enquiry logged');
              refresh();
              draw();
            });
          }
        );
      });
    }

    draw();
  }

  window.AdminViewsCore = {
    dashboard: renderDashboard,
    enquiries: renderEnquiries
  };
})();
