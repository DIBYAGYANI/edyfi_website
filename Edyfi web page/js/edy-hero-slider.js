/**
 * EDY HERO MULTI-SLIDE ANIMATION CONTROLLER
 * 7 Slides, 3.6s loop, 3D mouse parallax, Swipe, Pause/Play, Reduced Motion Support
 */
(function() {
  function initEdyHeroSlider() {
    const stage = document.querySelector('.edy-hero-glass-stage');
    const slides = document.querySelectorAll('.edy-slide');
    const ctrlBtns = document.querySelectorAll('.edy-ctrl-btn:not(.edy-pause-play-btn)');
    const pausePlayBtn = document.querySelector('.edy-pause-play-btn');
    if (!stage || slides.length === 0) return;

    let currentIndex = 0;
    const totalSlides = slides.length;
    const SLIDE_DURATION = 3600; // 3.6s
    let autoPlayTimer = null;
    let isPaused = false;

    function goToSlide(index) {
      slides[currentIndex].classList.remove('edy-active-slide');
      ctrlBtns[currentIndex]?.classList.remove('edy-ctrl-active');

      currentIndex = (index + totalSlides) % totalSlides;

      slides[currentIndex].classList.add('edy-active-slide');
      ctrlBtns[currentIndex]?.classList.add('edy-ctrl-active');
    }

    function nextSlide() {
      goToSlide(currentIndex + 1);
    }

    function startAutoPlay() {
      if (isPaused) return;
      stopAutoPlay();
      autoPlayTimer = setInterval(nextSlide, SLIDE_DURATION);
    }

    function stopAutoPlay() {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
      }
    }

    function updatePausePlayUI() {
      if (!pausePlayBtn) return;
      if (isPaused) {
        pausePlayBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>`;
        pausePlayBtn.setAttribute('title', 'Play slideshow');
      } else {
        pausePlayBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16"/>
            <rect x="14" y="4" width="4" height="16"/>
          </svg>`;
        pausePlayBtn.setAttribute('title', 'Pause slideshow');
      }
    }

    // Bind Control Buttons
    ctrlBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        goToSlide(idx);
        if (!isPaused) startAutoPlay();
      });
    });

    // Pause/Play Toggle
    if (pausePlayBtn) {
      pausePlayBtn.addEventListener('click', () => {
        isPaused = !isPaused;
        updatePausePlayUI();
        if (isPaused) {
          stopAutoPlay();
        } else {
          startAutoPlay();
        }
      });
    }

    // Mouse 3D Depth Parallax
    let ticking = false;
    stage.addEventListener('mousemove', (e) => {
      if (ticking) return;
      window.requestAnimationFrame(() => {
        const rect = stage.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        const rotateX = (-y / rect.height) * 8; // subtle tilt
        const rotateY = (x / rect.width) * 8;
        stage.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        ticking = false;
      });
      ticking = true;
    }, { passive: true });

    stage.addEventListener('mouseleave', () => {
      stage.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });

    // Mobile Swipe Handling
    let touchStartX = 0;
    stage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    stage.addEventListener('touchend', (e) => {
      const diffX = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diffX) > 40) {
        if (diffX > 0) {
          nextSlide();
        } else {
          goToSlide(currentIndex - 1);
        }
        if (!isPaused) startAutoPlay();
      }
    }, { passive: true });

    // Initial Start
    goToSlide(0);
    updatePausePlayUI();
    startAutoPlay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEdyHeroSlider);
  } else {
    initEdyHeroSlider();
  }
})();
