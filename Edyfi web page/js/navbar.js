/* Floating Frosted Glass Navbar + Single-State Dropdowns */
(function () {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

  function initNavbar() {
    var logoLink = document.querySelector('#navbarWrap a.brand-logo, #navbarWrap .brand-logo-img');
    if (logoLink) {
      var a = logoLink.closest('a');
      if (a) a.setAttribute('href', 'index.html');
      else logoLink.addEventListener('click', function () { window.location.href = 'index.html'; });
    }
    var menu = document.querySelector('#navbarWrap .nav-menu');
    if (!menu) return;

    var links = Array.prototype.slice.call(menu.querySelectorAll('.nav-link'));
    var ddItems = Array.prototype.slice.call(menu.querySelectorAll('.nav-dropdown-item'));
    var page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

    function syncActiveNav() {
      var fullHref = (page + window.location.search + window.location.hash).toLowerCase();
      links.forEach(function (l) {
        l.classList.remove('active');
        var href = (l.getAttribute('href') || '').split('#')[0].toLowerCase();
        if (href && href === page) l.classList.add('active');
      });
      ddItems.forEach(function (item) {
        item.classList.remove('active');
        var ih = (item.getAttribute('href') || '').toLowerCase();
        if (ih && (ih === fullHref || (window.location.hash && ih.endsWith(window.location.hash.toLowerCase()) && ih.indexOf(page) === 0))) {
          item.classList.add('active');
          var parentDd = item.closest('.nav-item-dropdown');
          var parentLink = parentDd && parentDd.querySelector('.nav-link');
          if (parentLink) parentLink.classList.add('active');
        }
      });
    }
    syncActiveNav();
    window.addEventListener('hashchange', syncActiveNav);

    // Dynamic scroll-spy for hash-linked dropdown items on current page
    var hashTargets = ddItems.map(function (item) {
      var h = (item.getAttribute('href') || '').split('#')[1];
      var p = (item.getAttribute('href') || '').split('#')[0].toLowerCase();
      var el = (h && (!p || p === page)) ? document.getElementById(h) : null;
      return el ? { item: item, el: el } : null;
    }).filter(Boolean);

    if (hashTargets.length) {
      window.addEventListener('scroll', function () {
        var y = window.scrollY + 140;
        var current = null;
        hashTargets.forEach(function (t) {
          if (t.el.offsetTop <= y) current = t;
        });
        if (current) {
          ddItems.forEach(function (it) { it.classList.remove('active'); });
          current.item.classList.add('active');
          var parentDd = current.item.closest('.nav-item-dropdown');
          var parentLink = parentDd && parentDd.querySelector('.nav-link');
          if (parentLink) parentLink.classList.add('active');
        }
      }, { passive: true });
    }

    var dds = Array.prototype.slice.call(menu.querySelectorAll('.nav-item-dropdown'));
    var openMenu = null;
    var ddTimer = null;

    function setOpen(target) {
      openMenu = target;
      dds.forEach(function (dd) {
        var isOpen = dd === openMenu;
        dd.classList.toggle('dd-open', isOpen);
        var trig = dd.querySelector('.nav-link');
        if (trig) {
          trig.setAttribute('aria-haspopup', 'true');
          trig.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        }
      });
    }

    dds.forEach(function (dd) {
      var trig = dd.querySelector('.nav-link');
      if (trig) {
        trig.setAttribute('aria-haspopup', 'true');
        trig.setAttribute('aria-expanded', 'false');
        trig.addEventListener('click', function (e) {
          if (dd.querySelector('.nav-dropdown-menu') && e.target.closest('.nav-caret')) {
            e.preventDefault();
            e.stopPropagation();
            setOpen(openMenu === dd ? null : dd);
          }
        });
      }
      dd.addEventListener('focusout', function () {
        setTimeout(function () {
          if (!dd.contains(document.activeElement) && openMenu === dd) setOpen(null);
        }, 20);
      });
      dd.querySelectorAll('.nav-dropdown-item').forEach(function (item) {
        item.addEventListener('click', function () { setOpen(null); });
      });
    });

    document.addEventListener('click', function (e) {
      if (openMenu && !menu.contains(e.target)) setOpen(null);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && openMenu) {
        var trig = openMenu.querySelector('.nav-link');
        setOpen(null);
        if (trig) trig.focus();
      }
    });

    // Mobile expandable hamburger sheet (all pages)
    var mobBtn = document.querySelector('#navbarWrap .mobile-menu-btn');
    if (mobBtn && !document.getElementById('edyMobileSheet')) {
      var sheet = document.createElement('div');
      sheet.id = 'edyMobileSheet';
      sheet.setAttribute('aria-hidden', 'true');
      sheet.style.cssText = 'position:fixed;inset:82px 4% auto 4%;max-height:calc(100dvh - 100px);overflow-y:auto;background:rgba(255,255,255,0.96);backdrop-filter:blur(24px);border:1px solid rgba(25,35,77,0.1);border-radius:20px;padding:16px;box-shadow:0 20px 48px rgba(11,18,48,0.16);z-index:9998;display:none;flex-direction:column;gap:8px;';
      var navClone = menu.cloneNode(true);
      navClone.style.cssText = 'display:flex;flex-direction:column;gap:4px;list-style:none;margin:0;padding:0;';
      var mobIcons = {
        services: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
        features: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
        pricing: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
        faqs: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        contact: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'
      };
      navClone.querySelectorAll('.nav-link').forEach(function (nl) {
        var key = (nl.textContent || '').trim().toLowerCase().split(/\s+/)[0];
        if (mobIcons[key] && !nl.querySelector('.mob-nav-ico')) {
          var ico = document.createElement('span');
          ico.className = 'mob-nav-ico';
          ico.innerHTML = mobIcons[key];
          nl.insertBefore(ico, nl.firstChild);
        }
      });
      navClone.querySelectorAll('.nav-item-dropdown').forEach(function (dd) {
        var trig = dd.querySelector('.nav-link');
        var sub = dd.querySelector('.nav-dropdown-menu');
        var caret = dd.querySelector('.nav-caret');
        if (!trig || !sub) return;
        trig.style.cssText = 'display:flex;align-items:center;justify-content:space-between;width:100%;padding:12px 10px;font-weight:700;color:#19234D;text-decoration:none;border-radius:12px;';
        sub.style.cssText = 'display:none;flex-direction:column;gap:6px;padding:4px 0 8px 8px;position:static;box-shadow:none;border:0;background:transparent;';
        sub.querySelectorAll('.nav-dropdown-item').forEach(function (it) {
          it.style.cssText = 'display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:12px;text-decoration:none;color:#19234D;min-height:44px;';
        });
        trig.addEventListener('click', function (e) {
          if (e.target.closest('.nav-caret')) {
            e.preventDefault();
            e.stopPropagation();
            var wasOpen = dd.classList.contains('is-open');
            navClone.querySelectorAll('.nav-item-dropdown').forEach(function (d) { d.classList.remove('is-open'); });
            if (!wasOpen) dd.classList.add('is-open');
          }
        });
      });
      sheet.appendChild(navClone);
      var langEl = document.querySelector('#navbarWrap .language-selector');
      if (langEl) {
        var langClone = langEl.cloneNode(true);
        var mobLangLbl = langClone.querySelector('#currentLangLabel');
        if (mobLangLbl) mobLangLbl.id = 'currentLangLabelMobile';
        langClone.style.cssText = 'display:flex !important;align-items:center;justify-content:space-between;padding:8px 10px;border-top:1px solid rgba(25,35,77,0.08);margin-top:4px;';
        sheet.appendChild(langClone);
      }
      var actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:10px;padding-top:10px;border-top:1px solid rgba(25,35,77,0.08);margin-top:6px;';
      var loginEl = document.querySelector('#navbarWrap .nav-btn-login');
      var demoEl = document.querySelector('#navbarWrap .nav-btn-demo');
      if (loginEl) { var lc = loginEl.cloneNode(true); lc.style.cssText = 'flex:1;text-align:center;padding:10px;border-radius:999px;border:1px solid #4F72FF;color:#4F72FF;text-decoration:none;font-weight:700;'; actions.appendChild(lc); }
      if (demoEl) { var dc = demoEl.cloneNode(true); dc.style.cssText = 'flex:1;text-align:center;padding:10px;border-radius:999px;background:#4F72FF;color:#fff;text-decoration:none;font-weight:700;'; actions.appendChild(dc); }
      sheet.appendChild(actions);
      document.body.appendChild(sheet);

      function toggleSheet(open) {
        var isOpen = typeof open === 'boolean' ? open : sheet.style.display === 'none';
        sheet.style.display = isOpen ? 'flex' : 'none';
        sheet.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
        mobBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      }
      mobBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleSheet(); });
      document.addEventListener('click', function (e) { if (!sheet.contains(e.target) && !mobBtn.contains(e.target)) toggleSheet(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggleSheet(false); });
    }

    // Language dropdown hover + 250ms delay + click/Escape
    var langWrap = document.querySelector('#navbarWrap .language-selector');
    if (langWrap) {
      var langTimer = null;
      var langBtn = langWrap.querySelector('.lang-btn, button, a');
      langWrap.addEventListener('mouseenter', function () {
        clearTimeout(langTimer);
        langWrap.classList.add('dd-open');
      });
      langWrap.addEventListener('mouseleave', function () {
        langTimer = setTimeout(function () { langWrap.classList.remove('dd-open'); }, 250);
      });
      if (langBtn) {
        langBtn.addEventListener('click', function (e) {
          e.preventDefault();
          langWrap.classList.toggle('dd-open');
        });
      }
      document.addEventListener('click', function (e) {
        if (!langWrap.contains(e.target)) langWrap.classList.remove('dd-open');
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') langWrap.classList.remove('dd-open');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavbar);
  } else {
    initNavbar();
  }
})();

/* Smooth Page Transition Handler */
(function () {
  window.addEventListener('pageshow', function () {
    document.body.classList.remove('edy-leaving');
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('http')) return;
    e.preventDefault();
    document.body.classList.add('edy-leaving');
    setTimeout(function () { window.location.href = a.href; }, 280);
  });
})();

/* Shared Floating Contact Widget (#edyFab) */
(function () {
  function initFab() {
    if (document.getElementById('edyFab')) return;
    var wrap = document.createElement('div');
    wrap.id = 'edyFab';
    wrap.setAttribute('aria-label', 'Quick contact');
    wrap.innerHTML =
      '<div class="fab-menu">' +
        '<a href="https://wa.me/919090301055" target="_blank" rel="noopener" class="fab-item" style="display:inline-flex!important" aria-label="WhatsApp"><span class="fab-lbl">WhatsApp</span><span class="fab-ico" style="background:#25D366"><svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M12.03 2a9.93 9.93 0 0 0-8.46 15.16L2 22l4.98-1.53A9.93 9.93 0 1 0 12.03 2zm5.8 14.08c-.25.7-1.44 1.34-2 1.42-.51.08-1.15.11-1.86-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.84 2.07.91 2.22.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.45.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.14 1.01 2.1 1.33 2.4 1.48.3.15.48.12.66-.07.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.75.83 2.05.98.3.15.5.22.57.34.08.13.08.73-.17 1.43z"/></svg></span></a>' +
        '<a href="tel:+919090301055" class="fab-item" aria-label="Call"><span class="fab-lbl">Call</span><span class="fab-ico" style="background:#4F72FF"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg></span></a>' +
        '<a href="https://mail.google.com/mail/?view=cm&fs=1&to=care%40edyfi.in" target="_blank" rel="noopener noreferrer" class="fab-item" aria-label="Email"><span class="fab-lbl">Email</span><span class="fab-ico" style="background:#FFBD58;color:#0B1230"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></span></a>' +
        '<a href="contact.html#demo" class="fab-item" aria-label="Book a Demo"><span class="fab-lbl">Book a Demo</span><span class="fab-ico" style="background:#0B1230"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></span></a>' +
      '</div>' +
      '<button type="button" class="fab-main" id="edyFabBtn" aria-label="Open contact options" aria-expanded="false"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></button>';
    document.body.appendChild(wrap);
    var b = document.getElementById('edyFabBtn'), m = wrap.querySelector('.fab-menu'), t = null;
    function setOpen(v){ wrap.classList.toggle('open', v); b.setAttribute('aria-expanded', v ? 'true' : 'false'); }
    b.onclick = function(e){ e.stopPropagation(); setOpen(!wrap.classList.contains('open')); };
    b.addEventListener('mouseenter', function(){ clearTimeout(t); if (window.innerWidth > 640) setOpen(true); });
    if (m) m.addEventListener('mouseenter', function(){ clearTimeout(t); });
    wrap.addEventListener('mouseleave', function(){ if (window.innerWidth > 640) t = setTimeout(function(){ setOpen(false); }, 140); });
    document.addEventListener('click', function(e){ if (!wrap.contains(e.target)) setOpen(false); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initFab);
  else initFab();
})();

/* Shared Scroll-Down Hide / Scroll-Up Reveal */
(function () {
  var nav = document.getElementById('navbarWrap');
  if (!nav) return;
  var lastY = window.scrollY;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (y > 90 && y > lastY) nav.classList.add('nav-hide');
    else nav.classList.remove('nav-hide');
    lastY = y;
  }, { passive: true });
})();
