/**
 * Website Copy & Structure Editor — Hero, About, Why Choose Pura, Nav, Footer & Legal Copy
 */
(function () {
  var UI = window.AdminUI;
  var Store = window.AdminStore;

  function ensureContent(data) {
    return data.content || JSON.parse(JSON.stringify(window.PURA_ADMIN_SEED.content));
  }

  function renderContent(root, _data, refresh) {
    function snapshot(formEl) {
      var fd = new FormData(formEl);
      var current = ensureContent(Store.load());
      var why = (current.whyChoose || []).map(function (w, i) {
        return {
          id: w.id,
          title: String(fd.get('wtitle_' + i) || w.title).trim(),
          text: String(fd.get('wtext_' + i) || w.text).trim()
        };
      });
      var nav = String(fd.get('navLabels') || '')
        .split(',')
        .map(function (s) { return s.trim(); })
        .filter(Boolean);

      Store.updateSection('content', function () {
        return {
          heroEyebrow: String(fd.get('heroEyebrow') || '').trim(),
          heroHeadline: String(fd.get('heroHeadline') || '').trim(),
          heroSubtitle: String(fd.get('heroSubtitle') || '').trim(),
          heroPrimaryCta: String(fd.get('heroPrimaryCta') || '').trim(),
          heroSecondaryCta: String(fd.get('heroSecondaryCta') || '').trim(),
          aboutBadge: String(fd.get('aboutBadge') || '').trim(),
          aboutHeading: String(fd.get('aboutHeading') || '').trim(),
          aboutStory: String(fd.get('aboutStory') || '').trim(),
          whyChoose: why,
          navLabels: nav.length ? nav : current.navLabels,
          footerSummary: String(fd.get('footerSummary') || '').trim(),
          footerCopyright: String(fd.get('footerCopyright') || '').trim(),
          privacyNote: String(fd.get('privacyNote') || '').trim(),
          termsNote: String(fd.get('termsNote') || '').trim()
        };
      });
    }

    function draw() {
      var c = ensureContent(Store.load());
      var whyHtml = (c.whyChoose || []).map(function (w, i) {
        return (
          '<div class="p-3.5 rounded-sm bg-cool-grey border border-light-outline-variant grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">' +
            '<label class="sm:col-span-4 flex flex-col gap-1"><span class="text-[11px] uppercase text-muted-slate">Card Title</span><input name="wtitle_' + i + '" value="' + UI.esc(w.title) + '" class="admin-input font-semibold"></label>' +
            '<label class="sm:col-span-6 flex flex-col gap-1"><span class="text-[11px] uppercase text-muted-slate">Description</span><input name="wtext_' + i + '" value="' + UI.esc(w.text) + '" class="admin-input"></label>' +
            '<div class="sm:col-span-2 sm:text-right sm:pt-5"><button type="button" data-del-why="' + UI.esc(w.id) + '" class="w-full sm:w-auto px-3 py-2 rounded-sm border border-red-200 text-red-700 text-xs hover:bg-red-50">Delete</button></div>' +
          '</div>'
        );
      }).join('') || '<p class="text-body-sm text-muted-slate">No cards yet.</p>';

      root.innerHTML =
        '<form id="content-form" class="flex flex-col gap-6">' +
          '<section class="admin-card p-6 flex flex-col gap-4">' +
            '<h3 class="font-headline text-title-md font-semibold text-deep-midnight-navy border-b border-light-outline-variant pb-3">Hero Section Copy</h3>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
              '<label class="flex flex-col gap-1 sm:col-span-2"><span class="text-xs font-semibold uppercase text-muted-slate">Eyebrow Label</span><input name="heroEyebrow" value="' + UI.esc(c.heroEyebrow) + '" class="admin-input"></label>' +
              '<label class="flex flex-col gap-1 sm:col-span-2"><span class="text-xs font-semibold uppercase text-muted-slate">Main Headline</span><input name="heroHeadline" value="' + UI.esc(c.heroHeadline) + '" class="admin-input font-semibold"></label>' +
              '<label class="flex flex-col gap-1 sm:col-span-2"><span class="text-xs font-semibold uppercase text-muted-slate">Subtitle</span><textarea name="heroSubtitle" rows="2" class="admin-input">' + UI.esc(c.heroSubtitle) + '</textarea></label>' +
              '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Primary Button Label</span><input name="heroPrimaryCta" value="' + UI.esc(c.heroPrimaryCta) + '" class="admin-input"></label>' +
              '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Secondary Button Label</span><input name="heroSecondaryCta" value="' + UI.esc(c.heroSecondaryCta) + '" class="admin-input"></label>' +
            '</div>' +
          '</section>' +

          '<section class="admin-card p-6 flex flex-col gap-4">' +
            '<h3 class="font-headline text-title-md font-semibold text-deep-midnight-navy border-b border-light-outline-variant pb-3">About Us Story</h3>' +
            '<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">' +
              '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Badge Label</span><input name="aboutBadge" value="' + UI.esc(c.aboutBadge) + '" class="admin-input"></label>' +
              '<label class="flex flex-col gap-1 sm:col-span-2"><span class="text-xs font-semibold uppercase text-muted-slate">Section Heading</span><input name="aboutHeading" value="' + UI.esc(c.aboutHeading) + '" class="admin-input"></label>' +
              '<label class="flex flex-col gap-1 sm:col-span-3"><span class="text-xs font-semibold uppercase text-muted-slate">Company Story</span><textarea name="aboutStory" rows="3" class="admin-input">' + UI.esc(c.aboutStory) + '</textarea></label>' +
            '</div>' +
          '</section>' +

          '<section class="admin-card p-6 flex flex-col gap-4">' +
            '<div class="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">' +
              '<h3 class="font-headline text-title-md font-semibold text-deep-midnight-navy">&ldquo;Why Choose Pura&rdquo; Cards</h3>' +
              '<button type="button" id="btn-add-why" class="px-3.5 py-2 rounded-sm border border-light-outline-variant text-deep-midnight-navy font-label text-label-sm hover:border-medical-teal">+ Add Card</button>' +
            '</div>' +
            '<div class="flex flex-col gap-3">' + whyHtml + '</div>' +
          '</section>' +

          '<section class="admin-card p-6 flex flex-col gap-4">' +
            '<h3 class="font-headline text-title-md font-semibold text-deep-midnight-navy border-b border-light-outline-variant pb-3">Navigation, Footer &amp; Legal Copy</h3>' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Header Menu Labels (comma separated)</span><input name="navLabels" value="' + UI.esc((c.navLabels || []).join(', ')) + '" class="admin-input"></label>' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Footer Summary</span><textarea name="footerSummary" rows="2" class="admin-input">' + UI.esc(c.footerSummary) + '</textarea></label>' +
            '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Footer Copyright</span><input name="footerCopyright" value="' + UI.esc(c.footerCopyright) + '" class="admin-input"></label>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
              '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Privacy Policy Summary</span><textarea name="privacyNote" rows="2" class="admin-input">' + UI.esc(c.privacyNote) + '</textarea></label>' +
              '<label class="flex flex-col gap-1"><span class="text-xs font-semibold uppercase text-muted-slate">Terms &amp; Conditions Summary</span><textarea name="termsNote" rows="2" class="admin-input">' + UI.esc(c.termsNote) + '</textarea></label>' +
            '</div>' +
            '<div class="flex justify-end pt-3 border-t border-light-outline-variant">' +
              '<button type="submit" class="px-5 py-2.5 rounded-sm bg-medical-teal text-pure-white font-label text-label-sm hover:bg-teal-action">Save Website Copy</button>' +
            '</div>' +
          '</section>' +
        '</form>';

      var formEl = root.querySelector('#content-form');

      root.querySelector('#btn-add-why').addEventListener('click', function () {
        snapshot(formEl);
        Store.updateSection('content', function (cur) {
          var next = cur || ensureContent({});
          next.whyChoose = (next.whyChoose || []).concat([{ id: Store.uid('why'), title: 'New Advantage', text: '' }]);
          return next;
        });
        UI.toast('New card added');
        draw();
      });

      root.querySelectorAll('[data-del-why]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-del-why');
          snapshot(formEl);
          UI.confirmAction('Delete Card', 'Remove this "Why Choose Pura" card?', 'Delete', function () {
            Store.updateSection('content', function (cur) {
              var next = cur || ensureContent({});
              next.whyChoose = (next.whyChoose || []).filter(function (x) { return x.id !== id; });
              return next;
            });
            UI.toast('Card deleted');
            draw();
          });
        });
      });

      formEl.addEventListener('submit', function (ev) {
        ev.preventDefault();
        snapshot(formEl);
        UI.toast('Website copy saved');
        refresh();
      });
    }

    draw();
  }

  window.AdminViewsContent = {
    content: renderContent
  };
})();
