/**
 * EdyFi - Main Interaction Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. High-Performance Navbar Scroll (rAF + Passive)
  const navWrap = document.getElementById('navbarWrap');
  if (navWrap) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (window.scrollY > 20) {
            navWrap.classList.add('scrolled');
          } else {
            navWrap.classList.remove('scrolled');
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // 2. Language Selector Logic (Full-Page Translation + Persistence)
  const currentLangLabel = document.getElementById('currentLangLabel');
  const langOptions = document.querySelectorAll('.lang-opt');
  const savedLang = localStorage.getItem('edyfi_lang') || 'en';
  if (currentLangLabel) {
    currentLangLabel.textContent = savedLang.toUpperCase();
    currentLangLabel.classList.add('notranslate');
    currentLangLabel.setAttribute('translate', 'no');
  }

  // Protect non-translatable UI elements (icons, indicators, controls, brand marks)
  function markNonTranslatable() {
    const selectors = [
      'svg',
      '#hxEdyfi',
      '.hx-ring',
      '.carousel-dots',
      '.sec-edu-dots',
      '.edy-ctrl-btn',
      '.edy-pause-play-btn',
      '.sec-edu-prev',
      '.sec-edu-next',
      '.sec-edu-play',
      '.logo',
      '.navbar-brand',
      '[aria-hidden="true"]'
    ];
    document.querySelectorAll(selectors.join(',')).forEach(el => {
      if (!el.classList.contains('notranslate')) el.classList.add('notranslate');
      if (el.getAttribute('translate') !== 'no') el.setAttribute('translate', 'no');
    });
  }
  markNonTranslatable();

  // Inject hidden Google Translate container + banner-hiding CSS
  const gtStyle = document.createElement('style');
  gtStyle.textContent = 'body{top:0!important;position:static!important}.goog-te-banner-frame,.goog-te-gadget,.VIpgJd-ZVi9od-ORHb-OEVmcd,.VIpgJd-ZVi9od-aZ2wEe-wOHMyf,#goog-gt-tt,.goog-te-balloon-frame,#google_translate_element{display:none!important}';
  document.head.appendChild(gtStyle);
  const gtDiv = document.createElement('div');
  gtDiv.id = 'google_translate_element';
  document.body.appendChild(gtDiv);

  let currentAppliedLang = 'en';
  let translateDebounceTimer = null;
  let translateResumeTimer = null;
  let translateRequestId = 0;
  let pendingLang = null;

  function closeLangDropdown() {
    document.querySelectorAll('.lang-wrap.open, .lang-dropdown.open, .lang-menu.open, .lang-wrap.active, .lang-dropdown.active, .lang-menu.show').forEach(el => {
      el.classList.remove('open', 'active', 'show');
    });
    if (document.activeElement && document.activeElement.closest('.lang-wrap, .lang-dropdown')) {
      document.activeElement.blur();
    }
  }

  function updateHeroNavbarClearance() {
    const hero = document.getElementById('hero');
    const nav = document.querySelector('header, nav, .navbar, .floating-nav');
    if (!hero || !nav) return;
    const navBottom = Math.ceil(nav.getBoundingClientRect().bottom);
    const minTop = Math.max(navBottom + 16, 88);
    if (window.innerWidth <= 900) {
      const hv = hero.querySelector('.hv');
      if (hv) hv.style.setProperty('padding-top', minTop + 'px', 'important');
    } else {
      hero.style.setProperty('padding-top', minTop + 'px', 'important');
      hero.style.setProperty('height', 'auto', 'important');
    }
  }
  updateHeroNavbarClearance();
  window.addEventListener('resize', updateHeroNavbarClearance, { passive: true });
  window.addEventListener('edyfi:translate-end', updateHeroNavbarClearance);

  window.googleTranslateElementInit = function () {
    new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'google_translate_element');
    const target = pendingLang || (savedLang && savedLang !== 'en' ? savedLang : null);
    if (target) {
      pendingLang = null;
      setTimeout(() => applyGoogleTranslate(target), 250);
    }
  };
  const gtScript = document.createElement('script');
  gtScript.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  document.body.appendChild(gtScript);

  function triggerComboChange(lang, reqId, attempt) {
    if (reqId !== translateRequestId) return;
    const combo = document.querySelector('.goog-te-combo');
    if (!combo || !combo.options || combo.options.length === 0) {
      if (attempt < 20) {
        setTimeout(() => triggerComboChange(lang, reqId, attempt + 1), 100);
      } else {
        pendingLang = lang;
      }
      return;
    }
    window.dispatchEvent(new CustomEvent('edyfi:translate-start'));
    combo.value = lang;
    if (lang === 'en' && combo.value !== 'en') {
      combo.value = '';
    }
    if (combo.value !== lang && !(lang === 'en' && combo.value === '')) {
      if (attempt < 20) {
        setTimeout(() => triggerComboChange(lang, reqId, attempt + 1), 100);
      }
      return;
    }
    currentAppliedLang = lang;
    combo.dispatchEvent(new Event('change', { bubbles: true }));
    clearTimeout(translateResumeTimer);
    translateResumeTimer = setTimeout(() => {
      if (reqId !== translateRequestId) return;
      if (currentLangLabel) {
        currentLangLabel.textContent = lang.toUpperCase();
        currentLangLabel.style.opacity = '';
      }
      window.dispatchEvent(new CustomEvent('edyfi:translate-end'));
    }, 350);
  }

  function applyGoogleTranslate(lang) {
    if (lang === currentAppliedLang) {
      if (currentLangLabel) {
        currentLangLabel.textContent = lang.toUpperCase();
        currentLangLabel.style.opacity = '';
      }
      return;
    }
    const reqId = ++translateRequestId;
    clearTimeout(translateDebounceTimer);
    translateDebounceTimer = setTimeout(() => {
      if (reqId !== translateRequestId) return;
      markNonTranslatable();
      document.cookie = `googtrans=/en/${lang}; path=/`;
      triggerComboChange(lang, reqId, 0);
    }, 50);
  }

  langOptions.forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.preventDefault();
      closeLangDropdown();
      const selected = (opt.dataset.lang || 'en').toLowerCase();
      localStorage.setItem('edyfi_lang', selected);
      if (currentLangLabel && selected !== currentAppliedLang) {
        currentLangLabel.style.opacity = '0.6';
      }
      applyGoogleTranslate(selected);
    });
  });

  // 3. Pricing Billing Period Toggle (Monthly vs Annually)
  const billingToggle = document.getElementById('billingToggle');
  const labelMonthly = document.getElementById('labelMonthly');
  const labelAnnual = document.getElementById('labelAnnual');
  const priceElements = document.querySelectorAll('.price-amount');
  const billedNotes = document.querySelectorAll('.price-billed-note');

  if (billingToggle) {
    let isAnnual = true; // default is annual with 20% discount

    const updatePricingDisplay = () => {
      if (isAnnual) {
        billingToggle.classList.add('active');
        if (labelAnnual) labelAnnual.classList.add('active');
        if (labelMonthly) labelMonthly.classList.remove('active');

        priceElements.forEach(el => {
          el.textContent = el.dataset.annual || el.textContent;
        });

        billedNotes.forEach(el => {
          el.textContent = 'Billed annually';
        });
      } else {
        billingToggle.classList.remove('active');
        if (labelAnnual) labelAnnual.classList.remove('active');
        if (labelMonthly) labelMonthly.classList.add('active');

        priceElements.forEach(el => {
          el.textContent = el.dataset.monthly || el.textContent;
        });

        billedNotes.forEach(el => {
          el.textContent = 'Billed monthly';
        });
      }
    };

    billingToggle.addEventListener('click', () => {
      isAnnual = !isAnnual;
      updatePricingDisplay();
    });

    if (labelMonthly) {
      labelMonthly.addEventListener('click', () => {
        isAnnual = false;
        updatePricingDisplay();
      });
    }

    if (labelAnnual) {
      labelAnnual.addEventListener('click', () => {
        isAnnual = true;
        updatePricingDisplay();
      });
    }
  }

  // 4. FAQ Accordion Interaction
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (questionBtn) {
      questionBtn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Close other FAQ items for clean single accordion view
        faqItems.forEach(other => {
          if (other !== item) {
            other.classList.remove('active');
            const otherBtn = other.querySelector('.faq-question');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          }
        });

        // Toggle clicked item
        if (isActive) {
          item.classList.remove('active');
          questionBtn.setAttribute('aria-expanded', 'false');
        } else {
          item.classList.add('active');
          questionBtn.setAttribute('aria-expanded', 'true');
        }
      });
    }
  });

  // 5. Mobile Navigation Menu Toggle handled by js/navbar.js

  // 6. Smooth Scroll Entrance & Exit Animation (Come & Go in Every Scroll)
  const portalRows = document.querySelectorAll('.portal-row');
  if (portalRows.length && 'IntersectionObserver' in window) {
    const portalObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        } else {
          entry.target.classList.remove('in-view');
        }
      });
    }, {
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.1
    });

    portalRows.forEach(row => {
      portalObserver.observe(row);
    });
  }

  // 7. Smooth In-Page Anchor Navigation with Header Offset
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '#login' || targetId === '#trial' || targetId === '#register') return;

      const targetElem = document.querySelector(targetId);
      if (targetElem) {
        e.preventDefault();
        const navHeight = 85;
        const elemPosition = targetElem.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elemPosition - navHeight;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });

        // Update URL hash without jumping
        if (history.pushState) {
          history.pushState(null, null, targetId);
        }
      }
    });
  });

  // =========================================================================
  // 8. Onboarded Institutes Infinite Auto-Slider (1.5s Delay)
  // Continuous 1 -> 2 -> 3 -> 4 -> 5 -> 1... infinite seamless loop
  // =========================================================================
  const track = document.getElementById('instCarouselTrack');
  const prevBtn = document.getElementById('instCarouselPrev');
  const nextBtn = document.getElementById('instCarouselNext');
  const viewport = document.getElementById('instCarouselViewport');
  const carouselWrapper = document.querySelector('.institutes-carousel-wrapper');

  if (track && prevBtn && nextBtn && viewport) {
    let autoPlayTimer = null;
    let isAnimating = false;

    const getCardStep = () => {
      const card = track.querySelector('.institute-card');
      if (!card) return 240;
      const gap = parseFloat(window.getComputedStyle(track).gap) || 24;
      return card.offsetWidth + gap;
    };

    const slideNext = () => {
      if (isAnimating) return;
      isAnimating = true;
      const step = getCardStep();
      track.style.transition = 'transform 0.45s cubic-bezier(0.25, 1, 0.5, 1)';
      track.style.transform = `translateX(-${step}px)`;

      let transitioned = false;
      const onEnd = () => {
        if (transitioned) return;
        transitioned = true;
        track.removeEventListener('transitionend', onEnd);
        track.appendChild(track.firstElementChild);
        track.style.transition = 'none';
        track.style.transform = 'translateX(0)';
        void track.offsetWidth; // Force reflow
        isAnimating = false;
      };

      track.addEventListener('transitionend', onEnd);
      // Fallback timeout in case tab is in background
      setTimeout(onEnd, 500);
    };

    const slidePrev = () => {
      if (isAnimating) return;
      isAnimating = true;
      const step = getCardStep();
      track.insertBefore(track.lastElementChild, track.firstElementChild);
      track.style.transition = 'none';
      track.style.transform = `translateX(-${step}px)`;
      void track.offsetWidth; // Force reflow
      track.style.transition = 'transform 0.45s cubic-bezier(0.25, 1, 0.5, 1)';
      track.style.transform = 'translateX(0)';

      let transitioned = false;
      const onEnd = () => {
        if (transitioned) return;
        transitioned = true;
        track.removeEventListener('transitionend', onEnd);
        isAnimating = false;
      };

      track.addEventListener('transitionend', onEnd);
      setTimeout(onEnd, 500);
    };

    // Auto-advance loop every 1.5 seconds (1500ms)
    const startAutoPlay = () => {
      stopAutoPlay();
      autoPlayTimer = setInterval(slideNext, 1500);
    };

    const stopAutoPlay = () => {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
      }
    };

    // Manual navigation buttons with timer reset
    nextBtn.addEventListener('click', () => {
      stopAutoPlay();
      slideNext();
      startAutoPlay();
    });

    prevBtn.addEventListener('click', () => {
      stopAutoPlay();
      slidePrev();
      startAutoPlay();
    });

    // Pause on hover
    const hoverTarget = carouselWrapper || viewport;
    hoverTarget.addEventListener('mouseenter', stopAutoPlay);
    hoverTarget.addEventListener('mouseleave', startAutoPlay);

    // Touch swipe support for mobile
    let startX = 0;
    viewport.addEventListener('touchstart', (e) => {
      stopAutoPlay();
      startX = e.touches[0].clientX;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      const diffX = startX - e.changedTouches[0].clientX;
      if (Math.abs(diffX) > 35) {
        if (diffX > 0) slideNext();
        else slidePrev();
      }
      startAutoPlay();
    }, { passive: true });

    // Start auto-play on initial load
    startAutoPlay();
  }

  // =========================================================================
  // 9. School Registration Modal Controller (Create School)
  // =========================================================================
  const regModal = document.getElementById('regModalBackdrop');
  const closeRegModalBtn = document.getElementById('closeRegModal');
  const regForm = document.getElementById('schoolRegForm');
  const regSuccessMsg = document.getElementById('regSuccessMsg');

  const openRegModal = () => {
    if (regModal) {
      regModal.classList.add('open');
      document.body.style.overflow = 'hidden';
      const firstInput = regModal.querySelector('#regSchoolName');
      if (firstInput) {
        setTimeout(() => firstInput.focus(), 150);
      }
    }
  };

  const closeRegModal = () => {
    if (regModal) {
      regModal.classList.remove('open');
      document.body.style.overflow = '';
      if (history.replaceState && window.location.hash === '#register') {
        history.replaceState(null, null, window.location.pathname + window.location.search);
      }
    }
  };

  // Attach trigger to all Register Your School buttons & links
  document.querySelectorAll('a[href="#register"], a[href$="#register"], .btn-action-primary').forEach(btn => {
    const text = btn.textContent.toLowerCase();
    if (text.includes('register') || btn.getAttribute('href')?.includes('#register')) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openRegModal();
      });
    }
  });

  if (closeRegModalBtn) {
    closeRegModalBtn.addEventListener('click', closeRegModal);
  }

  if (regModal) {
    regModal.addEventListener('click', (e) => {
      if (e.target === regModal) {
        closeRegModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && regModal.classList.contains('open')) {
        closeRegModal();
      }
    });
  }

  // Handle form submission
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (regSuccessMsg) {
        regSuccessMsg.classList.add('show');
        regForm.style.display = 'none';
        setTimeout(() => {
          closeRegModal();
          setTimeout(() => {
            regForm.reset();
            regForm.style.display = 'grid';
            regSuccessMsg.classList.remove('show');
          }, 350);
        }, 2200);
      }
    });
  }

  // Auto-open modal if URL hash is #register
  if (window.location.hash === '#register') {
    setTimeout(openRegModal, 250);
  }

  /* =========================================================================
     10. WEB APPLICATION SHOWCASE SLIDER (3s Auto-Slide, Left-to-Right)
     ========================================================================= */
  const webappTrack = document.getElementById('webappSliderTrack');
  const webappSlides = document.querySelectorAll('.webapp-slide');
  const webappDots = document.querySelectorAll('.webapp-dot');
  const webappPrevBtn = document.getElementById('webappPrevBtn');
  const webappNextBtn = document.getElementById('webappNextBtn');
  const webappViewport = document.getElementById('webappSliderViewport');

  if (webappTrack && webappSlides.length > 0) {
    let currentSlideIdx = 0;
    const totalSlides = webappSlides.length;
    const SLIDE_INTERVAL_MS = 3000; // 3 seconds interval
    let sliderTimer = null;

    function goToSlide(index) {
      currentSlideIdx = (index + totalSlides) % totalSlides;
      webappTrack.style.transform = `translateX(-${currentSlideIdx * 100}%)`;

      // Update active state on slides
      webappSlides.forEach((slide, idx) => {
        slide.classList.toggle('active', idx === currentSlideIdx);
      });

      // Update active state on indicator dots
      webappDots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentSlideIdx);
      });
    }

    function slideNext() {
      goToSlide(currentSlideIdx + 1);
    }

    function slidePrev() {
      goToSlide(currentSlideIdx - 1);
    }

    function resetTimer() {
      if (sliderTimer) {
        clearInterval(sliderTimer);
      }
      sliderTimer = setInterval(slideNext, SLIDE_INTERVAL_MS);
    }

    // Navigation buttons (Carousel Next & Prev)
    if (webappNextBtn) {
      webappNextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        slideNext();
        resetTimer();
      });
    }

    if (webappPrevBtn) {
      webappPrevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        slidePrev();
        resetTimer();
      });
    }

    // Dot indicators
    webappDots.forEach((dot) => {
      dot.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const targetIdx = parseInt(dot.getAttribute('data-index'), 10);
        if (!isNaN(targetIdx)) {
          goToSlide(targetIdx);
          resetTimer();
        }
      });
    });

    // Mobile touch swipe gestures
    if (webappViewport) {
      let touchStartX = 0;
      let touchEndX = 0;

      webappViewport.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      webappViewport.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diffX = touchStartX - touchEndX;
        if (Math.abs(diffX) > 35) {
          if (diffX > 0) {
            slideNext();
          } else {
            slidePrev();
          }
          resetTimer();
        }
      }, { passive: true });
    }

    // Initialize first slide and start automatic 3-second cycle immediately
    goToSlide(0);
    resetTimer();
  }

  /* =========================================================================
     11. SERVICES 2-SIDER INTERACTIVE CONTROLLER (Tab Switching + Right-to-Left Slide)
     ========================================================================= */
  const serviceNavRows = document.querySelectorAll('.service-nav-row');
  const serviceDetailPanels = document.querySelectorAll('.service-detail-panel');

  function activateServiceTab(targetId, shouldScroll = false) {
    if (!targetId) return;
    if (!targetId.startsWith('servicePanel-')) {
      targetId = 'servicePanel-' + targetId;
    }

    const matchingNavRow = document.querySelector(`.service-nav-row[data-target="${targetId}"]`);
    if (matchingNavRow && serviceNavRows.length > 0) {
      // Update active state on nav rows
      serviceNavRows.forEach((r) => {
        r.classList.remove('active');
        r.setAttribute('aria-selected', 'false');
      });
      matchingNavRow.classList.add('active');
      matchingNavRow.setAttribute('aria-selected', 'true');

      // Switch active detail panel and re-trigger right-to-left slide animation
      serviceDetailPanels.forEach((panel) => {
        if (panel.id === targetId) {
          panel.classList.remove('active');
          void panel.offsetWidth; // Force DOM reflow
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
        }
      });

      if (shouldScroll) {
        const overviewSection = document.getElementById('services-overview');
        if (overviewSection) {
          const yOffset = -90; // offset for sticky navbar
          const y = overviewSection.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }
    }
  }
  window.activateServiceTab = activateServiceTab;

  if (serviceNavRows.length > 0 && serviceDetailPanels.length > 0) {
    serviceNavRows.forEach((row) => {
      row.addEventListener('click', () => {
        const targetId = row.getAttribute('data-target');
        activateServiceTab(targetId, false);
      });
    });

    // Handle Hero Floating Badges & Ribbon Items clicking directly into Service Tabs
    const serviceTabTriggers = document.querySelectorAll('[data-target-tab]');
    serviceTabTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const targetId = trigger.getAttribute('data-target-tab');
        activateServiceTab(targetId, true);
      });
    });

    // Handle URL parameters or Hash on page load for direct tab link
    const urlParams = new URLSearchParams(window.location.search);
    const paramService = urlParams.get('service');
    let hashService = null;
    if (window.location.hash && window.location.hash.startsWith('#servicePanel-')) {
      hashService = window.location.hash.substring(1);
    }
    const initialService = paramService || hashService;
    if (initialService) {
      setTimeout(() => {
        activateServiceTab(initialService, true);
      }, 150);
    }
  }

  // Handle Mobile Nav Auto-Close on Services / Portals dropdown card click
  const servicesDropdownCards = document.querySelectorAll('.services-dropdown-card, .portal-subitem');
  servicesDropdownCards.forEach((card) => {
    card.addEventListener('click', () => {
      const navMenu = document.querySelector('.nav-menu');
      if (navMenu && window.innerWidth <= 860) {
        navMenu.style.display = 'none';
      }
    });
  });

  /* =========================================================================
     11B. ENTERPRISE DATA SECURITY 2-SIDER INTERACTIVE CONTROLLER (Tab Switching)
     ========================================================================= */
  const securityNavRows = document.querySelectorAll('.security-nav-row');
  const securityDetailPanels = document.querySelectorAll('.security-detail-panel');

  if (securityNavRows.length > 0 && securityDetailPanels.length > 0) {
    securityNavRows.forEach((row) => {
      row.addEventListener('click', () => {
        const targetId = row.getAttribute('data-target');
        if (!targetId) return;

        // Update active state on security nav rows
        securityNavRows.forEach((r) => {
          r.classList.remove('active');
          r.setAttribute('aria-selected', 'false');
        });
        row.classList.add('active');
        row.setAttribute('aria-selected', 'true');

        // Switch active detail panel and re-trigger slide animation
        securityDetailPanels.forEach((panel) => {
          if (panel.id === targetId) {
            panel.classList.remove('active');
            void panel.offsetWidth;
            panel.classList.add('active');
          } else {
            panel.classList.remove('active');
          }
        });
      });
    });
  }

  /* =========================================================================
     12. UNIFIED SCROLL REVEAL (Home & Services Page Headers Left-to-Right & Smooth Content)
     ========================================================================= */
  const scrollAnimatedSections = document.querySelectorAll(
    // Home Page sections with headings and subheadings
    '.services-split-section, .institutes-carousel-section, .portals-section, .pricing-section, .faq-section, ' +
    // Services Page sections
    '.services-main-section, .onboarding-journey-section, .customization-section, .training-section, .why-choose-section, .services-cta-banner-section'
  );

  if (scrollAnimatedSections.length > 0 && 'IntersectionObserver' in window) {
    const unifiedScrollObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          if (entry.target.classList.contains('services-main-section')) {
            const rows = entry.target.querySelectorAll('.service-nav-row');
            rows.forEach(r => r.classList.add('in-view'));
          }
          if (entry.target.classList.contains('why-choose-section')) {
            const secRows = entry.target.querySelectorAll('.security-nav-row');
            secRows.forEach(r => r.classList.add('in-view'));
          }
        } else {
          // Re-triggers when scrolling back into view
          entry.target.classList.remove('in-view');
          if (entry.target.classList.contains('services-main-section')) {
            const rows = entry.target.querySelectorAll('.service-nav-row');
            rows.forEach(r => r.classList.remove('in-view'));
          }
          if (entry.target.classList.contains('why-choose-section')) {
            const secRows = entry.target.querySelectorAll('.security-nav-row');
            secRows.forEach(r => r.classList.remove('in-view'));
          }
        }
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.10
    });

    scrollAnimatedSections.forEach(section => unifiedScrollObserver.observe(section));
  } else if (scrollAnimatedSections.length > 0) {
    // Fallback if IntersectionObserver not available
    scrollAnimatedSections.forEach(s => s.classList.add('in-view'));
    document.querySelectorAll('.service-nav-row').forEach(r => r.classList.add('in-view'));
    document.querySelectorAll('.security-nav-row').forEach(r => r.classList.add('in-view'));
  }

});


/* =========================================================================
   MAGIC BENTO & ULTRA-EFFICIENT BUS ANIMATION CONTROLLER (60FPS rAF)
   ========================================================================= */
(function () {
  // 1. Mouse Spotlight Tracker for Magic Bento Cards
  const bentoCards = document.querySelectorAll(
    '.magic-bento-card, .inst-scroll-card, .portal-pillar-card, .service-spec-card, .feature-card-item, .metric-stat-box, .inst-card, .bus-animation-card, .webapp-slider-frame'
  );

  if (bentoCards.length > 0) {
    let mouseX = 0;
    let mouseY = 0;
    let isTicking = false;

    const updateCardSpotlight = (card, clientX, clientY) => {
      const rect = card.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    };

    bentoCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        if (!isTicking) {
          window.requestAnimationFrame(() => {
            updateCardSpotlight(card, e.clientX, e.clientY);
            isTicking = false;
          });
          isTicking = true;
        }
      }, { passive: true });

      // Subtle 3D tilt on card
      card.addEventListener('mouseleave', () => {
        card.style.removeProperty('--mouse-x');
        card.style.removeProperty('--mouse-y');
      });
    });
  }

  // 2. High-Efficiency Bus Animation Video Controller
  const busVideo = document.querySelector('.bus-video-player');
  if (busVideo) {
    // Only play when video intersects viewport (zero idle CPU/GPU usage)
    if ('IntersectionObserver' in window) {
      const busObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            busVideo.play().catch(() => { });
          } else {
            busVideo.pause();
          }
        });
      }, { threshold: 0.25 });
      busObserver.observe(busVideo);
    }

    // Telemetry ETA Counter Animation
    const etaBadge = document.querySelector('.bus-hud-telemetry');
    if (etaBadge) {
      let etaMinutes = 4;
      let etaSeconds = 12;
      setInterval(() => {
        etaSeconds--;
        if (etaSeconds < 0) {
          etaSeconds = 59;
          etaMinutes--;
          if (etaMinutes < 1) {
            etaMinutes = 5;
            etaSeconds = 30;
          }
        }
        const formattedSec = etaSeconds < 10 ? `0${etaSeconds}` : etaSeconds;
        etaBadge.textContent = `ETA: 0${etaMinutes}:${formattedSec}`;
      }, 1000);
    }
  }
})();


/* Click & Touch Toggle for Services Dropdown Portals Trigger */
document.addEventListener('DOMContentLoaded', () => {
  const portalTriggers = document.querySelectorAll('.services-portal-trigger-card');
  portalTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      // If user clicks directly on the trigger card, toggle .is-open on parent
      const parentWrap = trigger.closest('.services-portals-trigger-wrap');
      if (parentWrap) {
        const isCurrentlyOpen = parentWrap.classList.contains('is-open');
        // If clicking on desktop where flyout opens on hover, direct to portal-detail.html on click
        if (window.innerWidth <= 991) {
          e.preventDefault();
          parentWrap.classList.toggle('is-open');
        }
      }
    });
  });


  /* =========================================================================
     UNIFIED PURPOSE-BUILT PORTALS TAB FILTER / INTERACTION
     ========================================================================= */
  const portalTabs = document.querySelectorAll('.u-portal-tab');
  const portalCards = document.querySelectorAll('.u-portal-card');

  if (portalTabs.length && portalCards.length) {
    portalTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const portal = tab.getAttribute('data-portal');

        portalTabs.forEach(t => {
          const isActive = t === tab;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        portalCards.forEach(card => {
          const cardPortal = card.getAttribute('data-portal');
          if (portal === 'all') {
            card.classList.remove('card-dimmed', 'card-highlighted');
            card.style.display = 'flex';
          } else {
            if (cardPortal === portal) {
              card.classList.remove('card-dimmed');
              card.classList.add('card-highlighted');
              card.style.display = 'flex';
            } else {
              card.classList.add('card-dimmed');
              card.classList.remove('card-highlighted');
              if (window.innerWidth <= 680) {
                card.style.display = 'none';
              } else {
                card.style.display = 'flex';
              }
            }
          }
        });
      });
    });
  }

});

/* =========================================================================
   UNITED PURPOSE-BUILT PORTALS SCROLL ENGINE
   Tracks user scrolling through all 4 merged portals, illuminates active stages,
   animates progress bars, and handles smooth pill navigation.
   ========================================================================= */
(function () {
  function initPortalsScrollEngine() {
    const tracker = document.getElementById('portalsScrollTracker');
    const masterFrame = document.getElementById('portalsMasterFrame');
    const rows = document.querySelectorAll('.portal-united-row');
    const pills = document.querySelectorAll('.tracker-pill');
    const connectors = [
      document.getElementById('trackFill1'),
      document.getElementById('trackFill2'),
      document.getElementById('trackFill3')
    ];
    const spineFill = document.getElementById('masterSpineFill');
    const spinePulse = document.getElementById('masterSpinePulse');

    if (!rows.length || !pills.length) return;

    // A. Smooth click handling on tracker pills
    pills.forEach((pill, idx) => {
      pill.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          const navbarHeight = 90;
          const trackerHeight = tracker ? tracker.offsetHeight : 50;
          const elementPosition = targetEl.getBoundingClientRect().top + window.pageYOffset;
          const offsetPosition = elementPosition - (navbarHeight + trackerHeight + 20);

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      });
    });

    // B. Intersection Observer for instant entrance reveal
    const rowObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-active-stage');
        }
      });
    }, {
      rootMargin: '-10% 0px -25% 0px',
      threshold: [0.15, 0.4]
    });

    rows.forEach(row => rowObserver.observe(row));

    // C. Scroll calculation for tracking line and active pill
    function updateScrollState() {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      const viewportHeight = window.innerHeight;
      const triggerLine = scrollY + (viewportHeight * 0.45);

      let activeIndex = 0;

      rows.forEach((row, idx) => {
        const top = row.offsetTop + (masterFrame ? masterFrame.offsetTop : 0);
        const height = row.offsetHeight;
        if (triggerLine >= top - 80) {
          activeIndex = idx;
        }
      });

      // Update pills
      pills.forEach((pill, idx) => {
        if (idx === activeIndex) {
          pill.classList.add('active');
        } else {
          pill.classList.remove('active');
        }
      });

      // Update connector lines
      if (connectors[0]) connectors[0].style.width = activeIndex >= 1 ? '100%' : '0%';
      if (connectors[1]) connectors[1].style.width = activeIndex >= 2 ? '100%' : '0%';
      if (connectors[2]) connectors[2].style.width = activeIndex >= 3 ? '100%' : '0%';

      // Update vertical spine in master frame
      if (masterFrame && spineFill && spinePulse) {
        const frameRect = masterFrame.getBoundingClientRect();
        const frameTop = frameRect.top;
        const frameHeight = frameRect.height;

        if (frameTop < viewportHeight && frameTop + frameHeight > 0) {
          const progress = Math.min(Math.max((viewportHeight * 0.5 - frameTop) / frameHeight, 0), 1);
          const pct = (progress * 100).toFixed(1);
          spineFill.style.height = pct + '%';
          spinePulse.style.top = pct + '%';
        }
      }
    }

    let ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          updateScrollState();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    // Initial run
    updateScrollState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPortalsScrollEngine);
  } else {
    initPortalsScrollEngine();
  }
})();

// Global Navbar Hide-on-Scroll-Down & Show-on-Scroll-Up / Top-Hover
(function () {
  const navbar = document.getElementById('navbarWrap');
  if (!navbar) return;
  let isHoveringTop = false;
  let lastScrollY = window.scrollY;
  const updateNavbar = function () {
    const currentScrollY = window.scrollY;
    const scrollingDown = currentScrollY > lastScrollY;
    if (currentScrollY <= 50 || isHoveringTop || !scrollingDown) {
      navbar.classList.remove('navbar-hidden');
    } else if (scrollingDown && currentScrollY > 50) {
      navbar.classList.add('navbar-hidden');
    }
    lastScrollY = currentScrollY <= 0 ? 0 : currentScrollY;
  };
  window.addEventListener('scroll', updateNavbar, { passive: true });
  document.addEventListener('mousemove', function (e) {
    isHoveringTop = e.clientY <= 80 || navbar.matches(':hover');
    if (isHoveringTop) navbar.classList.remove('navbar-hidden');
  }, { passive: true });
  navbar.addEventListener('mouseleave', function () {
    isHoveringTop = false;
  });
})();

// Global Fixed WhatsApp Icon (All Pages) + Click-to-Toggle Language Dropdown
(function () {
  const langBtn = document.querySelector('.lang-selector-btn, .language-selector > button, .language-btn');
  const langWrap = langBtn && langBtn.closest('.lang-selector-wrap, .language-selector');
  if (langWrap) {
    langWrap.classList.add('notranslate');
    langWrap.setAttribute('translate', 'no');
  }
  if (langBtn && langWrap) {
    langBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      langWrap.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!langWrap.contains(e.target)) langWrap.classList.remove('open');
    });
  }
}
)
  ()
  ;
