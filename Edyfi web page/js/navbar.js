/* Magnetic Navigation Pill Indicator */
(function () {
  function initMagneticNav() {
    var menu = document.querySelector('#navbarWrap .nav-menu');
    if (!menu) return;

    var indicator = document.createElement('span');
    indicator.className = 'nav-pill-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    menu.appendChild(indicator);

    var links = Array.prototype.slice.call(menu.querySelectorAll('.nav-link'));
    var page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    links.forEach(function (l) {
      var href = (l.getAttribute('href') || '').split('#')[0].toLowerCase();
      if (href && href === page) l.classList.add('active');
    });
    var activeLink = menu.querySelector('.nav-link.active') || null;

    function moveTo(el) {
      if (!el) {
        indicator.style.opacity = '0';
        return;
      }
      var menuRect = menu.getBoundingClientRect();
      var elRect = el.getBoundingClientRect();
      indicator.style.left = (elRect.left - menuRect.left) + 'px';
      indicator.style.width = elRect.width + 'px';
      indicator.style.opacity = '1';
    }

    links.forEach(function (link) {
      link.addEventListener('mouseenter', function () { moveTo(link); });
      link.addEventListener('focus', function () { moveTo(link); });
    });

    menu.addEventListener('mouseleave', function () { moveTo(activeLink); });
    menu.addEventListener('focusout', function () {
      setTimeout(function () {
        if (!menu.contains(document.activeElement)) moveTo(activeLink);
      }, 20);
    });

    if (activeLink) moveTo(activeLink);
    window.addEventListener('resize', function () { if (activeLink) moveTo(activeLink); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMagneticNav);
  } else {
    initMagneticNav();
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
