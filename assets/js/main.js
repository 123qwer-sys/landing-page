(function () {
  var header = document.getElementById('site-header');
  var navLinks = document.querySelectorAll('[data-nav-link]');
  var mobileBtn = document.getElementById('mobile-menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');

  // Sticky transparent-to-white header transition (Home page hero)
  if (header && header.getAttribute('data-sticky-transition') === 'true') {
    function updateHeader() {
      if (window.scrollY > 40) {
        header.classList.remove('bg-transparent', 'border-pure-white/10');
        header.classList.add('bg-pure-white', 'border-light-outline-variant', 'shadow-sm');
        navLinks.forEach(function (el) {
          if (el.hasAttribute('data-active-nav')) {
            el.classList.remove('text-soft-aqua');
            el.classList.add('text-medical-teal');
          } else {
            el.classList.remove('text-on-deep-midnight-navy/90');
            el.classList.add('text-deep-midnight-navy');
          }
        });
        if (mobileBtn) {
          mobileBtn.classList.remove('text-on-deep-midnight-navy', 'border-pure-white/25');
          mobileBtn.classList.add('text-deep-midnight-navy', 'border-light-outline-variant');
        }
      } else {
        header.classList.add('bg-transparent', 'border-pure-white/10');
        header.classList.remove('bg-pure-white', 'border-light-outline-variant', 'shadow-sm');
        navLinks.forEach(function (el) {
          if (el.hasAttribute('data-active-nav')) {
            el.classList.add('text-soft-aqua');
            el.classList.remove('text-medical-teal');
          } else {
            el.classList.add('text-on-deep-midnight-navy/90');
            el.classList.remove('text-deep-midnight-navy');
          }
        });
        if (mobileBtn) {
          mobileBtn.classList.add('text-on-deep-midnight-navy', 'border-pure-white/25');
          mobileBtn.classList.remove('text-deep-midnight-navy', 'border-light-outline-variant');
        }
      }
    }
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  // Mobile navigation drawer toggle (all pages)
  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', function () {
      var isHidden = mobileMenu.hasAttribute('hidden');
      if (isHidden) {
        mobileMenu.removeAttribute('hidden');
        mobileBtn.setAttribute('aria-expanded', 'true');
      } else {
        mobileMenu.setAttribute('hidden', '');
        mobileBtn.setAttribute('aria-expanded', 'false');
      }
    });

    // Close mobile drawer when a link inside it is selected
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.setAttribute('hidden', '');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Interactive 5-year revenue chart selector (Home & Our Growth)
  var chartBtns = document.querySelectorAll('.chart-bar-btn');
  var selectedLabel = document.getElementById('chart-selected-label');
  var selectedValue = document.getElementById('chart-selected-value');
  chartBtns.forEach(function (btn) {
    function activateBar() {
      var year = btn.getAttribute('data-year');
      var rev = btn.getAttribute('data-revenue');
      if (selectedLabel) selectedLabel.textContent = 'Financial Year ' + year + ' Annual Sales Revenue';
      if (selectedValue) selectedValue.textContent = rev;
    }
    btn.addEventListener('mouseenter', activateBar);
    btn.addEventListener('focus', activateBar);
    btn.addEventListener('click', activateBar);
  });

  // Contact / Enquiry form handler
  // Submits to `data-endpoint` (e.g. /api/enquiry) when served over http(s) with an endpoint configured;
  // falls back cleanly to local confirmation message when opened as a static file:// prototype.
  var form = document.getElementById('contact-form');
  var feedback = document.getElementById('form-feedback');
  if (form && feedback) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var endpoint = form.getAttribute('data-endpoint') || '';
      var submitBtn = form.querySelector('button[type="submit"]');
      var payload = {};
      new FormData(form).forEach(function (value, key) {
        payload[key] = value;
      });

      function showFeedback(message, isError) {
        feedback.textContent = message;
        feedback.classList.remove('text-medical-teal', 'text-red-700');
        feedback.classList.add(isError ? 'text-red-700' : 'text-medical-teal');
        feedback.removeAttribute('hidden');
      }

      var isStaticFile = window.location.protocol === 'file:';
      if (!endpoint || isStaticFile) {
        showFeedback('Thank you — your enquiry has been recorded locally (configure data-endpoint="/api/enquiry" on a live host to deliver messages).', false);
        form.reset();
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (res) {
          if (!res.ok) throw new Error('Request failed (' + res.status + ')');
          showFeedback('Thank you. Our corporate team will respond within one business day.', false);
          form.reset();
        })
        .catch(function () {
          showFeedback('Unable to send right now. Please email puralifesciences@gmail.com directly.', true);
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  // Expandable Specialty Detail Popup Modal (Home page)
  var specialtyModal = document.getElementById('specialty-modal');
  var specialtyCards = document.querySelectorAll('[data-specialty-id]');
  if (specialtyModal && specialtyCards.length) {
    var modalBackdrop = document.getElementById('specialty-modal-backdrop');
    var modalClose = document.getElementById('specialty-modal-close');
    var modalNumber = document.getElementById('specialty-modal-number');
    var modalIcon = document.getElementById('specialty-modal-icon');
    var modalTitle = document.getElementById('specialty-modal-title');
    var modalDesc = document.getElementById('specialty-modal-desc');
    var modalHighlights = document.getElementById('specialty-modal-highlights');
    var modalPageLink = document.getElementById('specialty-modal-page-link');
    var lastFocusedCard = null;

    var specialtyDetails = {
      'cardiac-surgery': {
        paragraphs: [
          'Instruments and devices for bypass, valve replacement and minimally invasive heart procedures.',
          'Our cardiac surgery portfolio supports hospital operating theatres and Armed Forces medical centres with dependable cardiovascular technologies, perfusion cannulas, and precision surgical instrumentation backed by our authorized partner network.'
        ],
        tags: ['B. L. Lifesciences', 'Magnet Medical — Perfusion Cannulas', 'RF Surgicals']
      },
      'cardiology': {
        paragraphs: [
          'Interventional and structural heart solutions.',
          'We supply advanced cardiac rhythm management, structural heart interventions, and valve technologies from globally recognized manufacturers to help clinical teams deliver confident cardiovascular outcomes.'
        ],
        tags: ['Abbott — Structural Heart', 'Medtronic — Cardiac Rhythm', 'B. L. Lifesciences']
      },
      'interventional-radiology': {
        paragraphs: [
          'Devices for vascular access, embolization and image-guided procedures.',
          'Supporting minimally invasive radiology suites across Maharashtra and Madhya Pradesh with reliable procedural devices and responsive case-support coordination.'
        ],
        tags: ['Vascular Access', 'Embolization', 'Image-Guided Procedures']
      },
      'general-surgery': {
        paragraphs: [
          'High-quality instruments and devices designed to support surgical precision.',
          'From everyday theatre consumables and surgical disposables to precision Indian surgical instruments, we help hospitals maintain consistent operating room readiness.'
        ],
        tags: ['RF Surgicals', 'R.K. Lifesciences — Disposables', 'Theatre Readiness']
      },
      'intensive-care': {
        paragraphs: [
          'Critical care devices supporting life-saving interventions.',
          'Reliable diagnostic instrumentation—including Activated Clotting Time (ACT) testing—and perioperative patient warming systems engineered to assist intensive care teams in high-acuity environments.'
        ],
        tags: ['Life Diagnostica — ACT Machine', 'R.K. Lifesciences — Patient Warmer', 'Critical Care']
      },
      'surgical-instruments': {
        paragraphs: [
          'Precision medical instruments from global healthcare manufacturers.',
          'Curated surgical instrument portfolios serving multi-specialty hospitals, clinics, and defence medical establishments with strict quality traceability and timely regional supply.'
        ],
        tags: ['RF Surgicals — Indian Instruments', 'Quality Traceability', 'Hospital Supply']
      },
      'anaesthesia': {
        paragraphs: [
          'Equipment supporting safe and effective anaesthetic management.',
          'Essential perioperative solutions, disposables, and warming systems helping anaesthesia departments maintain patient stability and smooth theatre workflows.'
        ],
        tags: ['R.K. Lifesciences', 'Perioperative Care', 'Patient Warming']
      },
      'orthopaedics': {
        paragraphs: [
          'Trauma and joint replacement instruments and solutions.',
          'Supporting orthopaedic surgeons and hospital procurement teams with dependable trauma care and joint replacement instrumentation across our regional service network.'
        ],
        tags: ['Trauma Solutions', 'Joint Replacement', 'Regional Support']
      }
    };

    function openSpecialtyModal(card) {
      var id = card.getAttribute('data-specialty-id');
      var detail = specialtyDetails[id];
      var numEl = card.querySelector('.tabular-nums');
      var titleEl = card.querySelector('h3');
      var svgEl = card.querySelector('svg');
      var descEl = card.querySelector('p');

      lastFocusedCard = card;

      if (modalNumber) modalNumber.textContent = numEl ? numEl.textContent.trim() : '';
      if (modalTitle) modalTitle.textContent = titleEl ? titleEl.textContent.trim() : '';
      if (modalIcon) {
        modalIcon.innerHTML = '';
        if (svgEl) {
          var clonedSvg = svgEl.cloneNode(true);
          clonedSvg.setAttribute('class', 'w-6 h-6 text-deep-midnight-navy');
          modalIcon.appendChild(clonedSvg);
        }
      }
      if (modalDesc) {
        modalDesc.innerHTML = '';
        var paragraphs = detail ? detail.paragraphs : [descEl ? descEl.textContent.trim() : ''];
        paragraphs.forEach(function (text) {
          var p = document.createElement('p');
          p.textContent = text;
          modalDesc.appendChild(p);
        });
      }
      if (modalHighlights) {
        modalHighlights.innerHTML = '';
        var tags = detail && detail.tags ? detail.tags : [];
        tags.forEach(function (tag) {
          var chip = document.createElement('span');
          chip.className = 'inline-flex items-center px-2.5 py-1 rounded-xs bg-soft-mint text-deep-midnight-navy font-label text-label-sm';
          chip.textContent = tag;
          modalHighlights.appendChild(chip);
        });
      }
      if (modalPageLink) {
        modalPageLink.setAttribute('href', card.getAttribute('href') || 'specializations.html');
      }

      specialtyModal.removeAttribute('hidden');
      document.body.classList.add('overflow-hidden');
      if (modalClose) modalClose.focus();
    }

    function closeSpecialtyModal() {
      if (specialtyModal.hasAttribute('hidden')) return;
      specialtyModal.setAttribute('hidden', '');
      document.body.classList.remove('overflow-hidden');
      if (lastFocusedCard) lastFocusedCard.focus();
    }

    specialtyCards.forEach(function (card) {
      card.addEventListener('click', function (e) {
        // Keep Ctrl/Cmd/Shift/middle-click opening the full specializations page normally
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        openSpecialtyModal(card);
      });
    });

    if (modalClose) modalClose.addEventListener('click', closeSpecialtyModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeSpecialtyModal);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !specialtyModal.hasAttribute('hidden')) {
        closeSpecialtyModal();
      }
    });
  }
})();
