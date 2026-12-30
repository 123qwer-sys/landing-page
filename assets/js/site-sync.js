/**
 * Live CMS Sync Bridge — connects Admin Console (`pura_admin_state_v1`)
 * directly to all public website placeholders & dynamic sections.
 *
 * When no admin edits exist in localStorage, static HTML stays intact
 * (fast first paint & SEO-friendly). To go multi-user cloud live,
 * swap `readState()` to fetch from Supabase Postgres.
 */
(function () {
  var STORAGE_KEY = 'pura_admin_state_v1';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function readState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeState(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.warn('[site-sync] Could not write state:', err);
    }
  }

  function normalizeLogoPath(path) {
    if (!path) return '';
    if (path.indexOf('data:') === 0 || path.indexOf('http://') === 0 || path.indexOf('https://') === 0) return path;
    return path.replace(/^\.\.\//, '');
  }

  function initials(name) {
    var words = String(name || 'PR').replace(/[^a-zA-Z0-9\s]/g, '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return 'PR';
    if (words[0].length <= 3 && words[0] === words[0].toUpperCase()) return words[0].slice(0, 2);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  function shortTitle(name) {
    return String(name || 'Partner').split('—')[0].replace(/Pvt\.\s*Ltd\.?/i, '').trim().toUpperCase();
  }

  function getRevenueData() {
    var st = readState();
    if (!st || !Array.isArray(st.growth) || !st.growth.length) return null;
    return st.growth.map(function (g, idx) {
      return {
        year: g.year || '',
        value: Math.round((Number(g.valueCr) || 0) * 10000000),
        display: g.label || ('₹' + g.valueCr + 'Cr+'),
        highlight: idx === st.growth.length - 1
      };
    });
  }

  function getSpecialtyDetails(baseMap) {
    var merged = Object.assign({}, baseMap || {});
    var st = readState();
    if (!st || !Array.isArray(st.products)) return merged;
    st.products.forEach(function (p) {
      merged[p.id] = {
        paragraphs: [p.description || ''],
        list: Array.isArray(p.subParts) && p.subParts.length ? p.subParts : undefined,
        tags: Array.isArray(p.tags) ? p.tags : []
      };
    });
    return merged;
  }

  function recordEnquiry(payload) {
    var st = readState() || { enquiries: [] };
    if (!Array.isArray(st.enquiries)) st.enquiries = [];
    st.enquiries.unshift({
      id: 'enq-' + Date.now().toString(36),
      name: String(payload.name || '').trim(),
      organisation: String(payload.organisation || '').trim(),
      email: String(payload.email || '').trim(),
      phone: String(payload.phone || '').trim(),
      interest: String(payload.interest || 'General Enquiry').trim(),
      message: String(payload.message || '').trim(),
      status: 'new',
      createdAt: new Date().toISOString()
    });
    writeState(st);
  }

  function setText(selector, value) {
    if (value == null || value === '') return;
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function renderPartners(st) {
    var active = (st.partners || []).filter(function (p) { return p.active !== false; });
    var homeGrid = document.querySelector('[data-cms-partners="home"]');
    if (homeGrid) {
      homeGrid.innerHTML = active.map(function (p) {
        var logo = normalizeLogoPath(p.logo);
        var isMedtronic = logo.indexOf('medtronic') !== -1;
        var imgCls = isMedtronic ? 'w-[220px] max-w-full h-auto object-contain' : 'max-h-[72px] max-w-[245px] w-auto object-contain';
        var logoHtml = logo
          ? '<img src="' + esc(logo) + '" alt="' + esc(p.name) + ' logo" class="' + imgCls + '">'
          : '<div class="flex items-center gap-3.5" aria-hidden="true"><span class="w-12 h-12 rounded-sm bg-cool-grey border border-light-outline-variant flex items-center justify-center font-headline text-title-lg font-bold text-deep-midnight-navy tracking-tight">' + esc(initials(p.name)) + '</span><span class="font-headline text-title-lg font-semibold text-deep-midnight-navy tracking-wide uppercase">' + esc(shortTitle(p.name)) + '</span></div>';
        return (
          '<article class="bg-pure-white border border-light-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-md h-full">' +
            '<div class="h-24 w-full flex items-center justify-center px-2 pb-4 border-b border-light-outline-variant">' + logoHtml + '</div>' +
            '<div class="flex flex-col gap-gutter-xs flex-1 justify-start">' +
              '<span class="font-label text-label-sm uppercase text-medical-teal">' + esc(p.category) + '</span>' +
              '<h3 class="font-title text-title-md text-deep-midnight-navy">' + esc(p.name) + '</h3>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }
    var pageGrid = document.querySelector('[data-cms-partners="page"]');
    if (pageGrid) {
      pageGrid.innerHTML = active.map(function (p) {
        var logo = normalizeLogoPath(p.logo);
        var isMedtronic = logo.indexOf('medtronic') !== -1;
        var imgCls = isMedtronic ? 'w-[235px] max-w-full h-auto object-contain' : 'max-h-[82px] max-w-[255px] w-auto object-contain';
        var logoHtml = logo
          ? '<img src="' + esc(logo) + '" alt="' + esc(p.name) + ' logo" class="' + imgCls + '">'
          : '<div class="flex items-center gap-3.5" aria-hidden="true"><span class="w-12 h-12 rounded-sm bg-cool-grey border border-light-outline-variant flex items-center justify-center font-headline text-title-lg font-bold text-deep-midnight-navy tracking-tight">' + esc(initials(p.name)) + '</span><span class="font-headline text-title-lg font-semibold text-deep-midnight-navy tracking-wide uppercase">' + esc(shortTitle(p.name)) + '</span></div>';
        return (
          '<article class="bg-cool-grey border border-light-outline-variant rounded-sm p-gutter-xl flex flex-col gap-gutter-md h-full">' +
            '<div class="h-28 w-full bg-pure-white border border-light-outline-variant rounded-sm px-4 flex items-center justify-center">' + logoHtml + '</div>' +
            '<div class="flex flex-col gap-gutter-xs flex-1">' +
              '<span class="font-label text-label-sm uppercase text-teal-action">' + esc(p.category) + '</span>' +
              '<h2 class="font-headline text-headline-md text-deep-midnight-navy">' + esc(p.name) + '</h2>' +
              '<p class="font-body text-body-md text-deep-charcoal">' + esc(p.summary) + '</p>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }
  }

  function renderWhy(st) {
    var grid = document.querySelector('[data-cms-why]');
    if (!grid || !st.content || !Array.isArray(st.content.whyChoose)) return;
    grid.innerHTML = st.content.whyChoose.map(function (w) {
      return (
        '<article class="bg-pure-white border border-light-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-sm">' +
          '<div class="flex items-center gap-gutter-sm">' +
            '<span class="w-2.5 h-2.5 rounded-full bg-medical-teal" aria-hidden="true"></span>' +
            '<h3 class="font-title text-title-lg text-deep-midnight-navy">' + esc(w.title) + '</h3>' +
          '</div>' +
          '<p class="font-body text-body-md text-deep-charcoal text-pretty">' + esc(w.text) + '</p>' +
        '</article>'
      );
    }).join('');
  }

  function renderOfficesAndCompliance(st) {
    var offices = st.offices || [];
    var contactOffices = document.querySelector('[data-cms-offices="contact"]');
    if (contactOffices && offices.length) {
      contactOffices.innerHTML = offices.map(function (o) {
        var q = encodeURIComponent(o.mapQuery || o.address || o.city);
        return (
          '<article class="bg-cool-grey border border-light-outline-variant rounded-sm p-gutter-lg flex flex-col justify-between gap-gutter-md h-full">' +
            '<div class="flex flex-col gap-gutter-xs">' +
              '<span class="font-label text-label-sm uppercase text-teal-action">' + esc(o.type) + '</span>' +
              '<h3 class="font-title text-title-lg text-deep-midnight-navy">' + esc(o.city) + '</h3>' +
              '<p class="font-body text-body-md text-deep-charcoal text-pretty pt-gutter-xs">' + esc(o.address) + '</p>' +
            '</div>' +
            '<div class="border-t border-light-outline-variant pt-gutter-sm">' +
              '<a href="https://maps.google.com/?q=' + q + '" target="_blank" rel="noopener noreferrer" class="font-label text-label-sm text-teal-action hover:underline">Open in Maps</a>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }
    var homeOffices = document.querySelector('[data-cms-offices="home"]');
    if (homeOffices && offices.length) {
      homeOffices.innerHTML = offices.map(function (o) {
        var q = encodeURIComponent(o.mapQuery || o.address || o.city);
        return (
          '<article class="bg-pure-white border border-light-outline-variant rounded-sm p-gutter-lg flex flex-col gap-gutter-xs">' +
            '<header class="flex items-center justify-between gap-gutter-sm">' +
              '<h3 class="font-title text-title-lg text-deep-midnight-navy">' + esc(o.city) + ' — ' + esc(o.type) + '</h3>' +
              '<a href="https://maps.google.com/?q=' + q + '" target="_blank" rel="noopener noreferrer" class="font-label text-label-sm text-teal-action hover:underline shrink-0">Directions</a>' +
            '</header>' +
            '<p class="font-body text-body-sm text-deep-charcoal text-pretty">' + esc(o.address) + '</p>' +
          '</article>'
        );
      }).join('');
    }
    var compGrid = document.querySelector('[data-cms-compliance]');
    if (compGrid && Array.isArray(st.compliance)) {
      compGrid.innerHTML = st.compliance.map(function (c) {
        return (
          '<article class="bg-cool-grey border border-light-outline-variant rounded-sm p-gutter-xl flex flex-col justify-between gap-gutter-lg h-full">' +
            '<div class="flex items-start justify-between gap-gutter-md">' +
              '<div class="flex flex-col gap-gutter-xs">' +
                '<span class="font-label text-label-sm uppercase text-teal-action">Statutory Registration</span>' +
                '<h3 class="font-title text-title-lg text-deep-midnight-navy">' + esc(c.title) + '</h3>' +
              '</div>' +
              '<span class="material-symbols-outlined text-teal-action text-title-lg" aria-hidden="true">description</span>' +
            '</div>' +
            '<div class="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-xs">' +
              '<span class="font-label text-label-sm text-muted-slate">Registration / Licence No.</span>' +
              '<p class="font-title text-title-md text-deep-midnight-navy tabular-nums">' + esc(c.value) + '</p>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }
  }

  function renderProductsPage(st) {
    var listEl = document.querySelector('[data-cms-products-page]');
    if (!listEl || !Array.isArray(st.products)) return;
    var active = st.products.filter(function (p) { return p.active !== false; });
    listEl.innerHTML = active.map(function (p) {
      var hasSub = Array.isArray(p.subParts) && p.subParts.length > 0;
      if (hasSub) {
        var subItems = p.subParts.map(function (s, idx) {
          return '<li class="bg-pure-white border border-light-outline-variant rounded-sm px-gutter-md py-2.5 font-body text-body-sm text-deep-midnight-navy flex items-center gap-2"><span class="font-label text-label-sm text-teal-action tabular-nums shrink-0">' + (idx + 1) + ')</span><span>' + esc(s) + '</span></li>';
        }).join('');
        return (
          '<article id="' + esc(p.id) + '" class="border border-light-outline-variant rounded-sm p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center bg-cool-grey">' +
            '<div class="lg:col-span-2"><span class="font-display text-display-lg text-medical-teal tabular-nums">' + esc(p.num) + '</span></div>' +
            '<div class="lg:col-span-7 flex flex-col gap-gutter-xs">' +
              '<button type="button" data-dynamic-si-toggle aria-expanded="false" class="w-full text-left flex items-start justify-between gap-gutter-md group">' +
                '<div class="flex flex-col gap-gutter-xs">' +
                  '<h2 class="font-headline text-headline-md text-deep-midnight-navy group-hover:text-teal-action transition-colors">' + esc(p.title) + '</h2>' +
                  '<p class="font-body text-body-md text-deep-charcoal">' + esc(p.description) + '</p>' +
                '</div>' +
                '<span class="material-symbols-outlined text-teal-action text-title-lg si-chevron shrink-0 mt-1" aria-hidden="true">expand_more</span>' +
              '</button>' +
              '<div class="si-accordion-panel" data-open="false" aria-hidden="true"><div class="si-accordion-inner pt-gutter-md"><ol class="grid grid-cols-1 sm:grid-cols-2 gap-2">' + subItems + '</ol></div></div>' +
            '</div>' +
            '<div class="lg:col-span-3 lg:text-right"><a href="contact.html" class="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-sm bg-deep-midnight-navy text-on-deep-midnight-navy font-label text-label-lg hover:bg-medical-teal transition-colors">Request Portfolio</a></div>' +
          '</article>'
        );
      }
      return (
        '<article id="' + esc(p.id) + '" class="border border-light-outline-variant rounded-sm p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center bg-cool-grey">' +
          '<div class="lg:col-span-2"><span class="font-display text-display-lg text-medical-teal tabular-nums">' + esc(p.num) + '</span></div>' +
          '<div class="lg:col-span-7 flex flex-col gap-gutter-xs">' +
            '<h2 class="font-headline text-headline-md text-deep-midnight-navy">' + esc(p.title) + '</h2>' +
            '<p class="font-body text-body-md text-deep-charcoal">' + esc(p.description) + '</p>' +
          '</div>' +
          '<div class="lg:col-span-3 lg:text-right"><a href="contact.html" class="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-sm bg-deep-midnight-navy text-on-deep-midnight-navy font-label text-label-lg hover:bg-medical-teal transition-colors">Request Portfolio</a></div>' +
        '</article>'
      );
    }).join('');
    listEl.querySelectorAll('[data-dynamic-si-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panel = btn.parentElement.querySelector('.si-accordion-panel');
        var open = panel.getAttribute('data-open') === 'true';
        btn.setAttribute('aria-expanded', open ? 'false' : 'true');
        panel.setAttribute('data-open', open ? 'false' : 'true');
        panel.setAttribute('aria-hidden', open ? 'true' : 'false');
      });
    });
  }

  function sync() {
    var st = readState();
    if (!st) return false;
    var c = st.content || {};
    var s = st.settings || {};

    // Text placeholders
    setText('[data-cms="heroEyebrow"]', c.heroEyebrow);
    setText('[data-cms="heroHeadline"]', c.heroHeadline);
    setText('[data-cms="heroSubtitle"]', c.heroSubtitle);
    setText('[data-cms="heroPrimaryCta"]', c.heroPrimaryCta);
    setText('[data-cms="heroSecondaryCta"]', c.heroSecondaryCta);
    setText('[data-cms="aboutBadge"]', c.aboutBadge);
    setText('[data-cms="aboutHeading"]', c.aboutHeading);
    setText('[data-cms="aboutStory"]', c.aboutStory);
    setText('[data-cms="privacyNote"]', c.privacyNote);
    setText('[data-cms="termsNote"]', c.termsNote);

    // Contact links & brochure PDF
    if (s.email) {
      document.querySelectorAll('[data-cms-email]').forEach(function (el) {
        el.textContent = s.email;
        if (el.tagName === 'A') el.setAttribute('href', 'mailto:' + s.email);
      });
    }
    if (s.primaryPhone) {
      document.querySelectorAll('[data-cms-phone-primary]').forEach(function (el) {
        el.textContent = s.primaryPhone;
        if (el.tagName === 'A') el.setAttribute('href', 'tel:' + s.primaryPhone);
      });
    }
    if (s.secondaryPhone) {
      document.querySelectorAll('[data-cms-phone-secondary]').forEach(function (el) {
        el.textContent = s.secondaryPhone;
        if (el.tagName === 'A') el.setAttribute('href', 'tel:' + s.secondaryPhone);
      });
    }
    if (s.whatsappNumber) {
      var waUrl = 'https://wa.me/' + encodeURIComponent(s.whatsappNumber.replace(/\D/g, '')) + '?text=' + encodeURIComponent(s.whatsappMessage || '');
      document.querySelectorAll('[data-cms-whatsapp]').forEach(function (el) {
        el.setAttribute('href', waUrl);
      });
    }
    if (s.brochureDataUrl || s.brochureUrl) {
      document.querySelectorAll('[data-cms-brochure]').forEach(function (el) {
        el.setAttribute('href', s.brochureDataUrl || s.brochureUrl);
        if (s.brochureFileName) el.setAttribute('download', s.brochureFileName);
      });
    }

    // Dynamic counts
    if (Array.isArray(st.offices)) setText('[data-cms-stat="offices"]', String(st.offices.length));
    if (Array.isArray(st.products)) setText('[data-cms-stat="products"]', String(st.products.filter(function (p) { return p.active !== false; }).length));
    if (Array.isArray(st.partners)) setText('[data-cms-stat="partners"]', String(st.partners.filter(function (p) { return p.active !== false; }).length));

    // Dynamic grids
    renderPartners(st);
    renderWhy(st);
    renderOfficesAndCompliance(st);
    renderProductsPage(st);

    // Sync contact form interest dropdown from Products
    var interestSel = document.querySelector('#contact-form select[name="interest"]');
    if (interestSel && Array.isArray(st.products) && st.products.length) {
      var activeProds = st.products.filter(function (p) { return p.active !== false; });
      interestSel.innerHTML = activeProds.map(function (p) {
        return '<option value="' + esc(p.title) + '">' + esc(p.title) + '</option>';
      }).join('') + '<option value="Partnership">Global Brand Partnership</option>';
    }

    return true;
  }

  function fetchCloudState() {
    if (window.location.protocol === 'file:') return Promise.resolve(false);
    return fetch('/api/site-content')
      .then(function (r) {
        if (!r.ok) return null;
        return r.json();
      })
      .then(function (res) {
        if (res && res.configured && res.data) {
          var existing = readState() || {};
          var merged = Object.assign({}, existing, res.data);
          writeState(merged);
          sync();
          return true;
        }
        return false;
      })
      .catch(function () { return false; });
  }

  // Hydrate live MongoDB content asynchronously when hosted on Vercel
  if (typeof window !== 'undefined' && window.location && window.location.protocol !== 'file:') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fetchCloudState);
    } else {
      fetchCloudState();
    }
  }

  window.PuraCMS = {
    readState: readState,
    getRevenueData: getRevenueData,
    getSpecialtyDetails: getSpecialtyDetails,
    recordEnquiry: recordEnquiry,
    fetchCloudState: fetchCloudState,
    sync: sync
  };
})();
