/* =========================================================================
   REACTBITS ALBUM RAIL (PRESET: RAIL) - HORIZONTAL SQUEEZED RAIL ENGINE
   ========================================================================= */

(function() {
  function initAlbumRail() {
    const stage = document.getElementById('albumRailStage');
    const prevBtn = document.getElementById('albumRailPrev');
    const nextBtn = document.getElementById('albumRailNext');
    const ruler = document.getElementById('albumRailRuler');
    const activeTitle = document.getElementById('albumRailActiveTitle');
    if (!stage) return;

    const items = Array.from(stage.querySelectorAll('.album-sleeve-item'));
    if (!items.length) return;

    let currentIndex = 0;
    const total = items.length;
    let autoPlayTimer = null;
    let isDragging = false;
    let startX = 0;
    let dragDistance = 0;

    // ReactBits Preset: Rail Configuration for Horizontal Card Row
    // spread: horizontal spacing fraction
    // fan: 0 for clean upright alignment (as shown in Screenshot 1)
    // turn: 0 to keep face forward (or very slight 8deg)
    // depth: Z-axis translation into screen
    const config = {
      spread: 220, // horizontal distance in px
      fan: 0,      // keep upright
      turn: 0,     // face straight forward
      depth: 100,  // slight perspective depth
      scaleStep: 0.15, // neighboring cards slightly smaller
      dimStep: 0.2     // neighboring cards slightly dimmed
    };

    // Build ruler indicator dots
    if (ruler) {
      ruler.innerHTML = '';
      items.forEach((_, idx) => {
        const dot = document.createElement('span');
        dot.className = 'album-rail-dot' + (idx === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Slide ${idx + 1}`);
        dot.addEventListener('click', () => {
          goTo(idx);
          restartAutoPlay();
        });
        ruler.appendChild(dot);
      });
    }

    const dots = ruler ? Array.from(ruler.querySelectorAll('.album-rail-dot')) : [];

    function updateRail(animated = true) {
      const isMobile = window.innerWidth <= 768;
      const spread = isMobile ? 150 : config.spread;

      items.forEach((item, idx) => {
        // Calculate shortest circular offset
        let offset = idx - currentIndex;
        if (offset > total / 2) offset -= total;
        if (offset < -total / 2) offset += total;

        const absOffset = Math.abs(offset);

        if (!animated) {
          item.style.transition = 'none';
        } else {
          item.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease, filter 0.45s ease, box-shadow 0.4s ease';
        }

        if (absOffset === 0) {
          // Focused Center Sleeve
          item.classList.add('is-focused');
          item.style.transform = `translateX(0px) translateZ(60px) scale(1.12)`;
          item.style.opacity = '1';
          item.style.filter = 'none';
          item.style.zIndex = '50';
          item.style.pointerEvents = 'auto';

          // Update active caption title below
          if (activeTitle) {
            const title = item.getAttribute('data-title') || '';
            activeTitle.textContent = title;
          }
        } else if (absOffset <= 3) {
          // Visible Neighboring Cards on Horizontal Rail
          item.classList.remove('is-focused');
          const dir = offset > 0 ? 1 : -1;
          const tx = dir * (spread * absOffset);
          const tz = - (config.depth * absOffset);
          const scale = Math.max(1 - (config.scaleStep * absOffset), 0.72);
          const opacity = Math.max(1 - (config.dimStep * absOffset), 0.35);

          item.style.transform = `translateX(${tx}px) translateZ(${tz}px) scale(${scale})`;
          item.style.opacity = opacity.toString();
          item.style.filter = absOffset > 1 ? `blur(${absOffset - 0.5}px)` : 'none';
          item.style.zIndex = (40 - absOffset * 10).toString();
          item.style.pointerEvents = 'auto';
        } else {
          // Far Sleeves Hidden
          item.classList.remove('is-focused');
          item.style.transform = `translateX(${offset > 0 ? 450 : -450}px) translateZ(-300px) scale(0.6)`;
          item.style.opacity = '0';
          item.style.filter = 'blur(4px)';
          item.style.zIndex = '0';
          item.style.pointerEvents = 'none';
        }
      });

      // Update ruler dots
      dots.forEach((dot, idx) => {
        if (idx === currentIndex) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }

    function goTo(idx) {
      currentIndex = (idx + total) % total;
      updateRail(true);
    }

    function next() {
      goTo(currentIndex + 1);
    }

    function prev() {
      goTo(currentIndex - 1);
    }

    // Click or hover on sleeve to bring to focus
    let hoverTimer = null;
    items.forEach((item, idx) => {
      item.addEventListener('click', () => {
        if (hoverTimer) clearTimeout(hoverTimer);
        if (Math.abs(dragDistance) > 25) return;
        goTo(idx);
        restartAutoPlay();
      });
      item.addEventListener('mouseenter', () => {
        if (hoverTimer) clearTimeout(hoverTimer);
        if (idx !== currentIndex) {
          hoverTimer = setTimeout(() => {
            goTo(idx);
          }, 150);
        }
      });
      item.addEventListener('mouseleave', () => {
        if (hoverTimer) clearTimeout(hoverTimer);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prev();
        restartAutoPlay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        next();
        restartAutoPlay();
      });
    }

    // Keyboard Arrow Left & Arrow Right Navigation
    window.addEventListener('keydown', (e) => {
      // Check if user is typing in an input or textarea
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.key === 'ArrowLeft') {
        prev();
        restartAutoPlay();
      } else if (e.key === 'ArrowRight') {
        next();
        restartAutoPlay();
      }
    });

    // Touch & Mouse Drag / Swipe
    stage.addEventListener('mousedown', (e) => {
      isDragging = true;
      startX = e.clientX;
      dragDistance = 0;
      stopAutoPlay();
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      dragDistance = e.clientX - startX;
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDistance < -40) {
        next();
      } else if (dragDistance > 40) {
        prev();
      }
      restartAutoPlay();
    });

    stage.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      dragDistance = 0;
      stopAutoPlay();
    }, { passive: true });

    stage.addEventListener('touchmove', (e) => {
      dragDistance = e.touches[0].clientX - startX;
    }, { passive: true });

    stage.addEventListener('touchend', () => {
      if (dragDistance < -40) {
        next();
      } else if (dragDistance > 40) {
        prev();
      }
      restartAutoPlay();
    });

    // Autosliding with exact 2-second interval (2000ms)
    function startAutoPlay() {
      stopAutoPlay();
      autoPlayTimer = setInterval(next, 2000);
    }

    function stopAutoPlay() {
      if (autoPlayTimer) clearInterval(autoPlayTimer);
    }

    function restartAutoPlay() {
      stopAutoPlay();
      startAutoPlay();
    }

    // Pause on hover
    stage.addEventListener('mouseenter', stopAutoPlay);
    stage.addEventListener('mouseleave', startAutoPlay);

    // Window resize
    window.addEventListener('resize', () => {
      updateRail(false);
    });

    // Initial render
    updateRail(false);
    startAutoPlay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAlbumRail);
  } else {
    initAlbumRail();
  }
})();
