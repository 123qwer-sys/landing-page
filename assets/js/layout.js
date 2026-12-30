/**
 * Shared Site Layout — Single Source of Truth for Header & Footer
 * Used across all 7 HTML pages without fetch() so it works identically on
 * file://, localhost, and Vercel with zero layout flash.
 */
(function () {
  var NAV_ITEMS = [
    { href: 'index.html',           label: 'Home' },
    { href: 'about.html',           label: 'About Us' },
    { href: 'specializations.html', label: 'Products' },
    { href: 'partners.html',        label: 'Partners' },
    { href: 'growth.html',          label: 'Growth' },
    { href: 'compliance.html',      label: 'Compliance' },
    { href: 'contact.html',         label: 'Contact' }
  ];

  var FOOTER_LINKS = [
    { href: 'about.html',           label: 'About Us' },
    { href: 'specializations.html', label: 'Products' },
    { href: 'partners.html',        label: 'Partners' },
    { href: 'growth.html',          label: 'Growth' },
    { href: 'compliance.html',      label: 'Compliance' }
  ];

  function getCurrentPage() {
    var path = (window.location.pathname || '').split('/').pop();
    if (!path || path === '/') return 'index.html';
    return path.toLowerCase();
  }

  function buildHeader(isHeroOverlay, currentPage) {
    var headerCls = isHeroOverlay
      ? 'fixed top-0 inset-x-0 z-50 transition-colors duration-state-change ease-state-change bg-transparent border-b border-transparent'
      : 'sticky top-0 z-50 bg-pure-white border-b border-light-outline-variant shadow-sm';

    var headerAttrs = isHeroOverlay
      ? 'id="site-header" data-sticky-transition="true" class="' + headerCls + '"'
      : 'id="site-header" class="' + headerCls + '"';

    var logoSrc = isHeroOverlay
      ? 'assets/images/pura-logo-light-text-hd.webp'
      : 'assets/images/pura-logo-transparent-hd.webp';
    var logoHtml = '<img id="site-header-logo" src="' + logoSrc + '" width="61" height="56" alt="Pura Lifesciences" class="h-14 w-auto object-contain transition-transform duration-state-change group-hover:scale-[1.03]">';

    var desktopLinks = NAV_ITEMS.map(function (item) {
      var isActive = item.href === currentPage;
      var aria = isActive ? ' aria-current="page"' : '';
      if (isHeroOverlay) {
        var cls = isActive
          ? 'font-label text-label-lg text-soft-aqua transition-colors duration-state-change'
          : 'font-label text-label-lg text-on-deep-midnight-navy/90 hover:text-medical-teal transition-colors duration-state-change';
        var activeAttr = isActive ? ' data-active-nav' : '';
        return '<a href="' + item.href + '" data-nav-link' + activeAttr + aria + ' class="' + cls + '">' + item.label + '</a>';
      }
      var solidCls = isActive
        ? 'font-label text-label-lg text-medical-teal'
        : 'font-label text-label-lg text-deep-midnight-navy hover:text-medical-teal transition-colors';
      return '<a href="' + item.href + '"' + aria + ' class="' + solidCls + '">' + item.label + '</a>';
    }).join('\n        ');

    var mobileLinks = NAV_ITEMS.map(function (item) {
      var isActive = item.href === currentPage;
      var aria = isActive ? ' aria-current="page"' : '';
      var cls = isActive
        ? 'font-label text-label-lg text-medical-teal py-1.5'
        : 'font-label text-label-lg text-deep-midnight-navy py-1.5';
      return '<a href="' + item.href + '"' + aria + ' class="' + cls + '">' + item.label + '</a>';
    }).join('\n        ');

    var mobileBtnCls = isHeroOverlay
      ? 'lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm border border-pure-white/25 text-on-deep-midnight-navy'
      : 'lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm border border-light-outline-variant text-deep-midnight-navy';

    return (
      '<header ' + headerAttrs + '>\n' +
      '  <div class="max-w-[1280px] mx-auto px-gutter-lg lg:px-page-margin h-20 flex items-center justify-between gap-gutter-md">\n' +
      '    <a href="index.html" class="group flex items-center gap-gutter-sm shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-medical-teal rounded-sm">\n' +
      '      ' + logoHtml + '\n' +
      '    </a>\n' +
      '    <nav aria-label="Primary Navigation" class="hidden lg:flex items-center gap-gutter-lg">\n' +
      '      ' + desktopLinks + '\n' +
      '    </nav>\n' +
      '    <div class="hidden lg:flex items-center shrink-0">\n' +
      '      <a href="contact.html" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-sm bg-medical-teal text-on-medical-teal font-label text-label-lg hover:bg-teal-action transition-colors duration-state-change ease-state-change">Enquire Now</a>\n' +
      '    </div>\n' +
      '    <button id="mobile-menu-btn" type="button" aria-label="Toggle Menu" aria-expanded="false" aria-controls="mobile-menu" class="' + mobileBtnCls + '">\n' +
      '      <span class="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>\n' +
      '    </button>\n' +
      '  </div>\n' +
      '  <div id="mobile-menu" hidden class="lg:hidden bg-pure-white border-t border-light-outline-variant px-gutter-lg py-gutter-md">\n' +
      '    <nav aria-label="Mobile Navigation" class="flex flex-col gap-gutter-sm">\n' +
      '      ' + mobileLinks + '\n' +
      '      <a href="contact.html" class="mt-gutter-xs inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-sm bg-medical-teal text-on-medical-teal font-label text-label-lg">Enquire Now</a>\n' +
      '    </nav>\n' +
      '  </div>\n' +
      '</header>'
    );
  }

  function getAdminState() {
    try {
      var raw = localStorage.getItem('pura_admin_state_v1');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function applyAdminLabels() {
    var st = getAdminState();
    if (!st || !st.content || !Array.isArray(st.content.navLabels)) return;
    NAV_ITEMS.forEach(function (item, idx) {
      if (st.content.navLabels[idx]) item.label = st.content.navLabels[idx];
    });
    FOOTER_LINKS.forEach(function (item) {
      var match = NAV_ITEMS.find(function (n) { return n.href === item.href; });
      if (match) item.label = match.label;
    });
  }

  function buildFooter() {
    var st = getAdminState();
    var s = (st && st.settings) || {};
    var c = (st && st.content) || {};
    var offices = (st && Array.isArray(st.offices) && st.offices.length)
      ? st.offices.map(function (o) { return o.city; }).join(' · ')
      : 'Pune (Head Office) · Nagpur · Indore';
    var tagline = s.tagline || 'Advancing Healthcare Through Innovation & Excellence.';
    var summary = c.footerSummary || 'An Indian medical technology and healthcare solutions company connecting global medical innovations with hospitals, clinics, and clinical professionals.';
    var email = s.email || 'puralifesciences@gmail.com';
    var phones = (s.primaryPhone && s.secondaryPhone)
      ? (s.primaryPhone + ' / ' + s.secondaryPhone)
      : '9890016661 / 9552503592';
    var copyright = c.footerCopyright || '© 2026 Pura Lifesciences. All rights reserved.';

    var links = FOOTER_LINKS.map(function (item) {
      return '<a href="' + item.href + '" class="font-body text-body-sm text-on-deep-midnight-navy/80 hover:text-soft-aqua transition-colors">' + item.label + '</a>';
    }).join('\n          ');

    return (
      '<footer class="bg-deep-midnight-navy text-on-deep-midnight-navy pt-section-lg pb-gutter-xl">\n' +
      '  <div class="max-w-[1280px] mx-auto px-gutter-lg lg:px-page-margin">\n' +
      '    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter-xl pb-section-sm border-b border-pure-white/15">\n' +
      '      <div class="lg:col-span-5 flex flex-col gap-gutter-md">\n' +
      '        <a href="index.html" class="self-start inline-flex items-center group">\n' +
      '          <img src="assets/images/pura-logo-light-text-hd.webp" width="69" height="64" alt="Pura Lifesciences" class="h-16 w-auto object-contain transition-transform duration-state-change group-hover:scale-[1.03]">\n' +
      '        </a>\n' +
      '        <p class="font-title text-title-md text-on-deep-midnight-navy">' + tagline + '</p>\n' +
      '        <p class="font-body text-body-sm text-on-deep-midnight-navy/75 max-w-sm text-pretty">' + summary + '</p>\n' +
      '      </div>\n' +
      '      <div class="lg:col-span-3 flex flex-col gap-gutter-sm">\n' +
      '        <h3 class="font-label text-label-sm uppercase text-soft-aqua">Company</h3>\n' +
      '        <nav aria-label="Footer Navigation" class="flex flex-col gap-gutter-xs">\n' +
      '          ' + links + '\n' +
      '        </nav>\n' +
      '      </div>\n' +
      '      <div class="lg:col-span-4 flex flex-col gap-gutter-sm">\n' +
      '        <h3 class="font-label text-label-sm uppercase text-soft-aqua">Contact</h3>\n' +
      '        <div class="flex flex-col gap-gutter-xs font-body text-body-sm text-on-deep-midnight-navy/80">\n' +
      '          <a href="mailto:' + email + '" class="hover:text-soft-aqua transition-colors">' + email + '</a>\n' +
      '          <span class="tabular-nums">' + phones + '</span>\n' +
      '          <span class="pt-gutter-xs text-on-deep-midnight-navy/70">' + offices + '</span>\n' +
      '        </div>\n' +
      '      </div>\n' +
      '    </div>\n' +
      '    <div class="pt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">\n' +
      '      <p class="font-body text-body-sm text-on-deep-midnight-navy/65">' + copyright + '</p>\n' +
      '      <div class="flex items-center gap-gutter-lg">\n' +
      '        <a href="privacy.html" class="font-body text-body-sm text-on-deep-midnight-navy/65 hover:text-soft-aqua transition-colors">Privacy Policy</a>\n' +
      '        <a href="terms.html" class="font-body text-body-sm text-on-deep-midnight-navy/65 hover:text-soft-aqua transition-colors">Terms and Conditions</a>\n' +
      '      </div>\n' +
      '    </div>\n' +
      '  </div>\n' +
      '</footer>'
    );
  }

  window.renderSiteLayout = function () {
    applyAdminLabels();
    var currentPage = getCurrentPage();
    var headerSlot = document.getElementById('site-header-slot');
    if (headerSlot) {
      var isHeroOverlay = headerSlot.getAttribute('data-variant') === 'overlay';
      headerSlot.outerHTML = buildHeader(isHeroOverlay, currentPage);
    }
    var footerSlot = document.getElementById('site-footer-slot');
    if (footerSlot) {
      footerSlot.outerHTML = buildFooter();
    }
    if (!document.getElementById('whatsapp-fab')) {
      var st = getAdminState();
      var s = (st && st.settings) || {};
      var waNum = (s.whatsappNumber || '919890016661').replace(/\D/g, '');
      var waMsg = s.whatsappMessage || 'Hello Pura Lifesciences, I would like to enquire about your medical devices and surgical instruments.';
      var wa = document.createElement('a');
      wa.id = 'whatsapp-fab';
      wa.setAttribute('data-cms-whatsapp', '');
      wa.href = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent(waMsg);
      wa.target = '_blank';
      wa.rel = 'noopener noreferrer';
      wa.setAttribute('aria-label', 'Chat with Pura Lifesciences on WhatsApp');
      wa.className = 'whatsapp-fab fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 h-13 px-4 py-3 rounded-full bg-[#25D366] text-white font-label text-label-lg shadow-lg hover:bg-[#1FB858] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]';
      wa.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="w-5 h-5 fill-current shrink-0" aria-hidden="true">' +
        '<path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.42 1.3-1.96 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.37-.14-.19-1.18-1.57-1.18-2.99 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.58.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z"/>' +
        '</svg>' +
        '<span class="hidden sm:inline">WhatsApp</span>';
      document.body.appendChild(wa);
    }
  };
})();
