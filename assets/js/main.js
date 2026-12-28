(function () {
  // Mount shared header & footer synchronously before wiring events
  if (typeof window.renderSiteLayout === 'function') {
    window.renderSiteLayout();
  }

  var header = document.getElementById('site-header');
  var headerLogo = document.getElementById('site-header-logo');
  var navLinks = document.querySelectorAll('[data-nav-link]');
  var mobileBtn = document.getElementById('mobile-menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');

  // Sticky transparent-to-white header transition (Home page hero)
  if (header && header.getAttribute('data-sticky-transition') === 'true') {
    function updateHeader() {
      if (window.scrollY > 40) {
        header.classList.remove('bg-transparent', 'border-pure-white/10');
        header.classList.add('bg-pure-white', 'border-light-outline-variant', 'shadow-sm');
        if (headerLogo) headerLogo.setAttribute('src', 'assets/images/pura-logo-transparent-hd.webp');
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
        if (headerLogo) headerLogo.setAttribute('src', 'assets/images/pura-logo-light-text-hd.webp');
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

  // Shared 5-year revenue data (single source of truth for BOTH index.html & growth.html)
  // Rounded-down "+" display figures keep values truthful while hiding exact rupees.
  var revenueData = [
    { year: '2021–22', value: 5047439,   display: '₹50L+',   highlight: false },
    { year: '2022–23', value: 46598658,  display: '₹4.6Cr+', highlight: false },
    { year: '2023–24', value: 54704950,  display: '₹5.4Cr+', highlight: false },
    { year: '2024–25', value: 86622344,  display: '₹8.6Cr+', highlight: false },
    { year: '2025–26', value: 100622344, display: '₹10Cr+',  highlight: true  }
  ];

  // Sync highlight headline figures (e.g. "₹10Cr+")
  document.querySelectorAll('[data-revenue-headline]').forEach(function (el) {
    var latest = revenueData[revenueData.length - 1];
    if (latest) el.textContent = latest.display;
  });

  // Sync revenue table rows across Home & Our Growth
  document.querySelectorAll('[data-revenue-table]').forEach(function (tbody) {
    var cellPad = tbody.getAttribute('data-cell-pad') || 'py-2.5';
    tbody.innerHTML = '';
    revenueData.forEach(function (item) {
      var tr = document.createElement('tr');
      if (item.highlight) tr.className = 'bg-soft-mint/60';
      var tdYear = document.createElement('td');
      var tdVal = document.createElement('td');
      if (item.highlight) {
        tdYear.className = 'px-gutter-md ' + cellPad + ' font-label text-label-lg text-deep-midnight-navy tabular-nums';
        tdVal.className = 'px-gutter-md ' + cellPad + ' font-label text-label-lg text-teal-action text-right tabular-nums';
      } else {
        tdYear.className = 'px-gutter-md ' + cellPad + ' font-body text-body-sm text-deep-charcoal tabular-nums';
        tdVal.className = 'px-gutter-md ' + cellPad + ' font-body text-body-sm text-deep-midnight-navy text-right tabular-nums';
      }
      tdYear.textContent = item.year;
      tdVal.textContent = item.display;
      tr.appendChild(tdYear);
      tr.appendChild(tdVal);
      tbody.appendChild(tr);
    });
  });

  // Render smooth interactive SVG wave / area graph (Home & Our Growth)
  var SVG_NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      el.setAttribute(k, attrs[k]);
    });
    return el;
  }

  function buildSmoothWavePath(pts) {
    if (!pts.length) return '';
    var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i];
      var p1 = pts[i + 1];
      var dx = p1.x - p0.x;
      // Horizontal-tangent cubic Bezier creates a silky smooth wave without overshooting below 0
      var cp1x = p0.x + dx * 0.48;
      var cp2x = p1.x - dx * 0.48;
      d += ' C ' + cp1x.toFixed(1) + ' ' + p0.y.toFixed(1) + ', ' + cp2x.toFixed(1) + ' ' + p1.y.toFixed(1) + ', ' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1);
    }
    return d;
  }

  var waveContainers = document.querySelectorAll('[data-wave-chart]');
  var selectedLabel = document.getElementById('chart-selected-label');
  var selectedValue = document.getElementById('chart-selected-value');

  waveContainers.forEach(function (container, chartIdx) {
    var W = 640;
    var H = 316;
    var padLeft = 92;
    var padRight = 38;
    var padTop = 46;
    var padBottom = 50;
    var plotW = W - padLeft - padRight;
    var plotH = H - padTop - padBottom;
    var maxVal = 110000000; // ₹11Cr ceiling gives crisp breathing room above ₹10Cr+
    var baselineY = padTop + plotH;
    var gradId = 'waveAreaGrad-' + chartIdx;
    var clipId = 'waveAreaClip-' + chartIdx;
    var sheenGradId = 'waveSheenGrad-' + chartIdx;

    function buildLiquidBandPath(yTop, amp, period, totalWidth) {
      var d = 'M -240 ' + yTop;
      var x = -240;
      while (x < totalWidth + 240) {
        d += ' Q ' + (x + period / 4) + ' ' + (yTop - amp) + ', ' + (x + period / 2) + ' ' + yTop;
        d += ' T ' + (x + period) + ' ' + yTop;
        x += period;
      }
      d += ' L ' + (totalWidth + 240) + ' ' + (baselineY + 20) + ' L -240 ' + (baselineY + 20) + ' Z';
      return d;
    }

    var pts = revenueData.map(function (item, idx) {
      var x = padLeft + (plotW * idx) / (revenueData.length - 1);
      var y = baselineY - (item.value / maxVal) * plotH;
      return {
        x: x,
        y: y,
        year: item.year,
        display: item.display,
        value: item.value,
        highlight: item.highlight
      };
    });

    var svg = svgEl('svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'w-full h-auto overflow-visible',
      role: 'img',
      'aria-label': 'Smooth wave graph showing five-year sales revenue growth from ₹50L+ in FY 2021–22 to ₹10Cr+ in FY 2025–26'
    });

    // Gradient & clip definitions for liquid flow inside the wave area
    var defs = svgEl('defs');
    var grad = svgEl('linearGradient', { id: gradId, x1: '0', y1: '0', x2: '0', y2: '1' });
    grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#087F82', 'stop-opacity': '0.30' }));
    grad.appendChild(svgEl('stop', { offset: '65%', 'stop-color': '#B8DEDA', 'stop-opacity': '0.20' }));
    grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#E8F3F1', 'stop-opacity': '0.04' }));
    defs.appendChild(grad);

    var sheenGrad = svgEl('linearGradient', { id: sheenGradId, x1: '0', y1: '0', x2: '1', y2: '0' });
    sheenGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#B8DEDA', 'stop-opacity': '0.85' }));
    sheenGrad.appendChild(svgEl('stop', { offset: '50%', 'stop-color': '#FFFFFF', 'stop-opacity': '0.95' }));
    sheenGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#7ED3CB', 'stop-opacity': '0.85' }));
    defs.appendChild(sheenGrad);

    var clipPath = svgEl('clipPath', { id: clipId });
    var linePathD = buildSmoothWavePath(pts);
    var areaPathD = linePathD +
      ' L ' + pts[pts.length - 1].x.toFixed(1) + ' ' + baselineY.toFixed(1) +
      ' L ' + pts[0].x.toFixed(1) + ' ' + baselineY.toFixed(1) + ' Z';
    clipPath.appendChild(svgEl('path', { d: areaPathD }));
    defs.appendChild(clipPath);
    svg.appendChild(defs);

    // Subtle horizontal gridlines + Y-axis labels
    var gridTicks = [
      { label: '₹0',    val: 0 },
      { label: '₹2.5Cr', val: 25000000 },
      { label: '₹5Cr',  val: 50000000 },
      { label: '₹7.5Cr', val: 75000000 },
      { label: '₹10Cr+', val: 100622344 }
    ];
    gridTicks.forEach(function (tick) {
      var gy = baselineY - (tick.val / maxVal) * plotH;
      svg.appendChild(svgEl('line', {
        x1: padLeft - 14,
        x2: W - padRight,
        y1: gy.toFixed(1),
        y2: gy.toFixed(1),
        stroke: tick.val === 0 ? '#DCE4E7' : '#DCE4E7',
        'stroke-width': tick.val === 0 ? '1.5' : '1',
        'stroke-dasharray': tick.val === 0 ? 'none' : '4 5'
      }));
      var t = svgEl('text', {
        x: padLeft - 20,
        y: (gy + 5).toFixed(1),
        'text-anchor': 'end',
        fill: '#4E6075',
        'font-family': 'Inter, sans-serif',
        'font-size': '14',
        'font-weight': '500'
      });
      t.textContent = tick.label;
      svg.appendChild(t);
    });

    // Smooth wave area + continuous flowing liquid layers clipped cleanly inside curve
    var liquidGroup = svgEl('g', { 'clip-path': 'url(#' + clipId + ')', class: 'wave-area-animated' });

    liquidGroup.appendChild(svgEl('path', {
      d: areaPathD,
      fill: 'url(#' + gradId + ')'
    }));

    liquidGroup.appendChild(svgEl('path', {
      d: buildLiquidBandPath(baselineY - plotH * 0.56, 18, 240, W),
      fill: '#087F82',
      opacity: '0.10',
      class: 'liquid-ribbon-slow'
    }));

    liquidGroup.appendChild(svgEl('path', {
      d: buildLiquidBandPath(baselineY - plotH * 0.34, 14, 240, W),
      fill: '#087F82',
      opacity: '0.13',
      class: 'liquid-ribbon-fast'
    }));

    liquidGroup.appendChild(svgEl('path', {
      d: buildLiquidBandPath(baselineY - plotH * 0.16, 10, 240, W),
      fill: '#B8DEDA',
      opacity: '0.28',
      class: 'liquid-ribbon-slow'
    }));

    // Subtle rising shimmer bubbles inside the clipped fluid
    [
      { cx: padLeft + plotW * 0.30, cy: baselineY - 12, r: 3.5, cls: 'liquid-bubble' },
      { cx: padLeft + plotW * 0.52, cy: baselineY - 8,  r: 4.5, cls: 'liquid-bubble liquid-bubble-delay-1' },
      { cx: padLeft + plotW * 0.74, cy: baselineY - 14, r: 3.2, cls: 'liquid-bubble liquid-bubble-delay-2' },
      { cx: padLeft + plotW * 0.90, cy: baselineY - 10, r: 4.0, cls: 'liquid-bubble liquid-bubble-delay-3' }
    ].forEach(function (b) {
      liquidGroup.appendChild(svgEl('circle', {
        cx: b.cx.toFixed(1),
        cy: b.cy.toFixed(1),
        r: b.r,
        fill: '#FFFFFF',
        class: b.cls
      }));
    });

    svg.appendChild(liquidGroup);

    var guideLine = svgEl('line', {
      x1: pts[pts.length - 1].x.toFixed(1),
      x2: pts[pts.length - 1].x.toFixed(1),
      y1: pts[pts.length - 1].y.toFixed(1),
      y2: baselineY.toFixed(1),
      stroke: '#087F82',
      'stroke-width': '1.5',
      'stroke-dasharray': '3 4',
      opacity: '0.75'
    });
    svg.appendChild(guideLine);

    var waveLine = svgEl('path', {
      d: linePathD,
      fill: 'none',
      stroke: '#087F82',
      'stroke-width': '3.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      class: 'wave-line-animated'
    });
    svg.appendChild(waveLine);

    // Flowing liquid light highlight gliding along the wave crest
    svg.appendChild(svgEl('path', {
      d: linePathD,
      fill: 'none',
      stroke: 'url(#' + sheenGradId + ')',
      'stroke-width': '2.4',
      'stroke-linecap': 'round',
      opacity: '0.85',
      class: 'liquid-sheen-line'
    }));

    // Measure actual path length for crisp draw-in & traveling bead animation
    var totalPathLen = 0;
    var pointLengths = [];

    function findLengthAtX(targetX) {
      if (!totalPathLen) return 0;
      var lo = 0;
      var hi = totalPathLen;
      for (var iter = 0; iter < 18; iter++) {
        var mid = (lo + hi) * 0.5;
        var p = waveLine.getPointAtLength(mid);
        if (p.x < targetX) lo = mid;
        else hi = mid;
      }
      return (lo + hi) * 0.5;
    }

    requestAnimationFrame(function () {
      try {
        totalPathLen = waveLine.getTotalLength();
        waveLine.style.setProperty('--wave-length', String(Math.ceil(totalPathLen)));
        pointLengths = pts.map(function (pt) { return findLengthAtX(pt.x); });
        currentTravelLen = pointLengths[activeIndex] || totalPathLen;
        placeTravelingBead(currentTravelLen);
      } catch (err) {
        // Fallback default length in CSS applies
      }
    });

    var dotRefs = [];
    var pillRefs = [];
    var activeIndex = pts.length - 1;
    var currentTravelLen = 0;
    var travelRafId = null;

    // Static subtle base nodes on each point (the traveling active bead glides OVER them)
    var staticPointsLayer = svgEl('g');
    svg.appendChild(staticPointsLayer);

    // Single traveling active bead (halo + glowing dot) that physically glides along the wave curve
    var travelerGroup = svgEl('g', {
      transform: 'translate(' + pts[activeIndex].x.toFixed(1) + ',' + pts[activeIndex].y.toFixed(1) + ')',
      style: 'pointer-events: none;'
    });
    var travelerHalo = svgEl('circle', {
      cx: '0',
      cy: '0',
      r: '11',
      fill: '#087F82',
      opacity: '0.26',
      class: 'wave-halo-active'
    });
    var travelerDot = svgEl('circle', {
      cx: '0',
      cy: '0',
      r: '6.5',
      fill: '#087F82',
      stroke: '#092B3C',
      'stroke-width': '2.5'
    });
    travelerGroup.appendChild(travelerHalo);
    travelerGroup.appendChild(travelerDot);
    svg.appendChild(travelerGroup);

    function placeTravelingBead(len) {
      if (!totalPathLen) return;
      var p = waveLine.getPointAtLength(Math.max(0, Math.min(totalPathLen, len)));
      travelerGroup.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ')');
      guideLine.setAttribute('x1', p.x.toFixed(1));
      guideLine.setAttribute('x2', p.x.toFixed(1));
      guideLine.setAttribute('y1', p.y.toFixed(1));
    }

    function animateTravelTo(targetIdx) {
      var targetPt = pts[targetIdx];
      var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!totalPathLen || !pointLengths.length || reducedMotion) {
        travelerGroup.setAttribute('transform', 'translate(' + targetPt.x.toFixed(1) + ',' + targetPt.y.toFixed(1) + ')');
        guideLine.setAttribute('x1', targetPt.x.toFixed(1));
        guideLine.setAttribute('x2', targetPt.x.toFixed(1));
        guideLine.setAttribute('y1', targetPt.y.toFixed(1));
        currentTravelLen = pointLengths[targetIdx] || 0;
        return;
      }

      if (travelRafId) cancelAnimationFrame(travelRafId);
      var startLen = currentTravelLen;
      var endLen = pointLengths[targetIdx];
      var dist = Math.abs(endLen - startLen);
      if (dist < 0.5) return;

      var duration = Math.max(260, Math.min(540, dist * 1.15));
      var startTime = performance.now();

      function step(now) {
        var t = Math.min(1, (now - startTime) / duration);
        // Smooth cubic ease-in-out glide along the wave curve
        var eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        currentTravelLen = startLen + (endLen - startLen) * eased;
        placeTravelingBead(currentTravelLen);
        if (t < 1) {
          travelRafId = requestAnimationFrame(step);
        } else {
          travelRafId = null;
          currentTravelLen = endLen;
          placeTravelingBead(endLen);
        }
      }
      travelRafId = requestAnimationFrame(step);
    }

    // Two-line stacked pills prevent any text clipping on every screen size
    var pillRow = document.createElement('div');
    pillRow.className = 'grid grid-cols-2 sm:grid-cols-5 gap-2 pt-gutter-md border-t border-light-outline-variant';

    function setActivePoint(nextIdx, skipAnim) {
      var pt = pts[nextIdx];
      if (!pt) return;
      activeIndex = nextIdx;

      if (selectedLabel) selectedLabel.textContent = 'Financial Year ' + pt.year + ' Annual Sales Revenue';
      if (selectedValue) {
        if (selectedValue.textContent !== pt.display) {
          selectedValue.classList.remove('wave-value-pop');
          void selectedValue.offsetWidth;
          selectedValue.textContent = pt.display;
          selectedValue.classList.add('wave-value-pop');
        }
      }

      if (skipAnim) {
        travelerGroup.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ')');
        guideLine.setAttribute('x1', pt.x.toFixed(1));
        guideLine.setAttribute('x2', pt.x.toFixed(1));
        guideLine.setAttribute('y1', pt.y.toFixed(1));
      } else {
        animateTravelTo(nextIdx);
      }

      dotRefs.forEach(function (ref, i) {
        var isActive = i === nextIdx;
        ref.valLabel.setAttribute('fill', isActive ? '#075B60' : '#092B3C');
        ref.valLabel.setAttribute('font-weight', isActive ? '700' : '600');
        ref.yearLabel.setAttribute('fill', isActive ? '#092B3C' : '#4E6075');
        ref.yearLabel.setAttribute('font-weight', isActive ? '700' : '500');
      });

      pillRefs.forEach(function (pill, i) {
        var isActive = i === nextIdx;
        var spanCls = (i === pillRefs.length - 1) ? ' col-span-2 sm:col-span-1' : '';
        pill.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        var yrSpan = pill.querySelector('[data-pill-year]');
        var valSpan = pill.querySelector('[data-pill-val]');
        if (isActive) {
          pill.className = 'flex flex-col items-center justify-center px-2 py-2 rounded-sm bg-soft-mint border border-medical-teal shadow-sm tabular-nums transition-colors duration-state-change' + spanCls;
          if (yrSpan) yrSpan.className = 'font-label text-[11px] leading-tight text-deep-midnight-navy';
          if (valSpan) valSpan.className = 'font-title text-xs leading-tight font-semibold text-teal-action';
        } else {
          pill.className = 'flex flex-col items-center justify-center px-2 py-2 rounded-sm bg-pure-white border border-light-outline-variant hover:border-medical-teal hover:bg-soft-mint/35 tabular-nums transition-colors duration-state-change' + spanCls;
          if (yrSpan) yrSpan.className = 'font-label text-[11px] leading-tight text-muted-slate';
          if (valSpan) valSpan.className = 'font-title text-xs leading-tight font-semibold text-deep-midnight-navy';
        }
      });
    }

    pts.forEach(function (pt, idx) {
      var group = svgEl('g', { style: 'cursor: pointer;' });

      var dot = svgEl('circle', {
        cx: pt.x.toFixed(1),
        cy: pt.y.toFixed(1),
        r: '4.5',
        fill: '#FFFFFF',
        stroke: '#087F82',
        'stroke-width': '2'
      });

      var valLabel = svgEl('text', {
        x: pt.x.toFixed(1),
        y: (pt.y - 20).toFixed(1),
        'text-anchor': idx === 0 ? 'start' : (idx === pts.length - 1 ? 'end' : 'middle'),
        fill: '#092B3C',
        'font-family': 'Inter, sans-serif',
        'font-size': '15.5',
        'font-weight': '600'
      });
      valLabel.textContent = pt.display;

      var yearLabel = svgEl('text', {
        x: pt.x.toFixed(1),
        y: (baselineY + 30).toFixed(1),
        'text-anchor': 'middle',
        fill: '#4E6075',
        'font-family': 'Inter, sans-serif',
        'font-size': '13.5',
        'font-weight': '500'
      });
      yearLabel.textContent = pt.year;

      // Invisible generous hit zone for easy hovering & tapping
      var hitArea = svgEl('rect', {
        x: (pt.x - plotW / (pts.length * 2)).toFixed(1),
        y: padTop.toFixed(1),
        width: (plotW / pts.length).toFixed(1),
        height: (plotH + 38).toFixed(1),
        fill: 'transparent'
      });

      staticPointsLayer.appendChild(dot);
      group.appendChild(valLabel);
      group.appendChild(yearLabel);
      group.appendChild(hitArea);
      svg.appendChild(group);

      dotRefs.push({ dot: dot, valLabel: valLabel, yearLabel: yearLabel });

      ['mouseenter', 'click'].forEach(function (evt) {
        group.addEventListener(evt, function () { setActivePoint(idx, false); });
      });

      // Accessible two-line pill button (never clips on any screen size)
      var pill = document.createElement('button');
      pill.type = 'button';
      pill.setAttribute('aria-pressed', 'false');
      var yrEl = document.createElement('span');
      yrEl.setAttribute('data-pill-year', '');
      yrEl.textContent = pt.year;
      var valEl = document.createElement('span');
      valEl.setAttribute('data-pill-val', '');
      valEl.textContent = pt.display;
      pill.appendChild(yrEl);
      pill.appendChild(valEl);
      ['mouseenter', 'focus', 'click'].forEach(function (evt) {
        pill.addEventListener(evt, function () { setActivePoint(idx, false); });
      });
      pillRow.appendChild(pill);
      pillRefs.push(pill);
    });

    container.innerHTML = '';
    container.appendChild(svg);
    container.appendChild(pillRow);

    // Highlight latest year (FY 2025–26 · ₹10Cr+) immediately on initial paint
    setActivePoint(pts.length - 1, true);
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
