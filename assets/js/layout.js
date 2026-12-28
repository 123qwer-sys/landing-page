/**
 * Shared Site Layout — Single Source of Truth for Header & Footer
 * Used across all 7 HTML pages without fetch() so it works identically on
 * file://, localhost, and Vercel with zero layout flash.
 */
(function () {
  var NAV_ITEMS = [
    { href: 'index.html',           label: 'Home' },
    { href: 'about.html',           label: 'About Us' },
    { href: 'specializations.html', label: 'Our Products' },
    { href: 'partners.html',        label: 'Our Partners' },
    { href: 'growth.html',          label: 'Our Growth' },
    { href: 'compliance.html',      label: 'Compliance' },
    { href: 'contact.html',         label: 'Contact' }
  ];

  var FOOTER_LINKS = [
    { href: 'about.html',           label: 'About Us' },
    { href: 'specializations.html', label: 'Our Products' },
    { href: 'partners.html',        label: 'Our Partners' },
    { href: 'growth.html',          label: 'Our Growth' },
    { href: 'compliance.html',      label: 'Compliance' }
  ];

  function getCurrentPage() {
    var path = (window.location.pathname || '').split('/').pop();
    if (!path || path === '/') return 'index.html';
    return path.toLowerCase();
  }

  function buildHeader(isHeroOverlay, currentPage) {
    var headerCls = isHeroOverlay
      ? 'fixed top-0 inset-x-0 z-50 transition-colors duration-state-change ease-state-change bg-transparent border-b border-pure-white/10'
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

  function buildFooter() {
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
      '        <p class="font-title text-title-md text-on-deep-midnight-navy">Advancing Healthcare Through Innovation &amp; Excellence.</p>\n' +
      '        <p class="font-body text-body-sm text-on-deep-midnight-navy/75 max-w-sm text-pretty">An Indian medical technology and healthcare solutions company connecting global medical innovations with hospitals, clinics, and clinical professionals.</p>\n' +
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
      '          <a href="mailto:puralifesciences@gmail.com" class="hover:text-soft-aqua transition-colors">puralifesciences@gmail.com</a>\n' +
      '          <span class="tabular-nums">9890016661 / 9552503592</span>\n' +
      '          <span class="pt-gutter-xs text-on-deep-midnight-navy/70">Pune (Head Office) · Nagpur · Indore</span>\n' +
      '        </div>\n' +
      '      </div>\n' +
      '    </div>\n' +
      '    <div class="pt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">\n' +
      '      <p class="font-body text-body-sm text-on-deep-midnight-navy/65">© 2026 Pura Lifesciences. All rights reserved.</p>\n' +
      '      <div class="flex items-center gap-gutter-lg">\n' +
      '        <a href="compliance.html#policies" class="font-body text-body-sm text-on-deep-midnight-navy/65 hover:text-soft-aqua transition-colors">Privacy Policy</a>\n' +
      '        <a href="compliance.html#policies" class="font-body text-body-sm text-on-deep-midnight-navy/65 hover:text-soft-aqua transition-colors">Terms and Conditions</a>\n' +
      '      </div>\n' +
      '    </div>\n' +
      '  </div>\n' +
      '</footer>'
    );
  }

  window.renderSiteLayout = function () {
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
  };
})();
