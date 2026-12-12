/* =========================================================================
   CONTINUOUS 3D COVERFLOW RAIL ENGINE (INFINITE SMOOTH LOOP)
   ========================================================================= */

(function() {
  function initAlbumRail() {
    const stage = document.getElementById('albumRailStage');
    const ruler = document.getElementById('albumRailRuler');
    const activeTitle = document.getElementById('albumRailActiveTitle');
    if (!stage) return;

    const items = Array.from(stage.querySelectorAll('.album-sleeve-item'));
    if (!items.length) return;

    const total = items.length;
    const SPEED = 0.42; // cards per second (smooth continuous motion)
    const FOCUS_PAUSE_MS = 2200;

    let pos = 0; // continuous floating-point index [0, total)
    let targetPos = null; // non-null when tweening to a clicked/selected card
    let pauseUntil = 0;
    let lastTime = performance.now();
    let isDragging = false;
    let dragStartX = 0;
    let dragStartPos = 0;
    let dragMoved = false;

    const config = {
      spread: 220,
      depth: 100,
      scaleStep: 0.15,
      dimStep: 0.2
    };

    // Build ruler indicator dots
    if (ruler) {
      ruler.innerHTML = '';
      items.forEach((_, idx) => {
        const dot = document.createElement('span');
        dot.className = 'album-rail-dot' + (idx === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Slide ${idx + 1}`);
        dot.addEventListener('click', () => focusCard(idx));
        ruler.appendChild(dot);
      });
    }

    const dots = ruler ? Array.from(ruler.querySelectorAll('.album-rail-dot')) : [];

    function wrapPos(p) {
      return ((p % total) + total) % total;
    }

    function shortestDelta(from, to) {
      let d = wrapPos(to) - wrapPos(from);
      if (d > total / 2) d -= total;
      if (d < -total / 2) d += total;
      return d;
    }

    function focusCard(idx) {
      targetPos = idx;
      pauseUntil = performance.now() + FOCUS_PAUSE_MS;
    }

    function getScale(absOffset) {
      if (absOffset < 1) {
        return 1.12 - absOffset * (1.12 - 0.86);
      }
      return Math.max(0.86 - 0.10 * (absOffset - 1), 0.68);
    }

    function getTx(offset, baseWidth, gap) {
      const steps = 8;
      const dt = offset / steps;
      let sum = 0;
      for (let s = 0; s < steps; s++) {
        const mid = (s + 0.5) * dt;
        sum += baseWidth * getScale(Math.abs(mid)) + gap;
      }
      return sum * dt;
    }

    function render() {
      const isMobile = window.innerWidth <= 768;
      const gap = isMobile ? 16 : 22;
      const baseWidth = items[0].offsetWidth || (isMobile ? 200 : 240);
      const centerIdx = Math.round(wrapPos(pos)) % total;

      items.forEach((item, idx) => {
        let offset = idx - pos;
        if (offset > total / 2) offset -= total;
        if (offset < -total / 2) offset += total;

        const absOffset = Math.abs(offset);
        item.style.transition = 'none';

        if (absOffset <= 3.5) {
          const isCenter = absOffset < 0.35;
          item.classList.toggle('is-focused', isCenter);

          const tx = getTx(offset, baseWidth, gap);
          const centerFactor = Math.max(0, 1 - absOffset);
          const tz = centerFactor * 60 - (1 - centerFactor) * config.depth * Math.min(absOffset, 3);
          const scale = getScale(absOffset);
          const opacity = absOffset <= 3
            ? Math.max(1 - config.dimStep * absOffset, 0.3)
            : Math.max(0, 0.3 * (1 - (absOffset - 3) * 2));
          const blur = absOffset > 1 ? Math.min((absOffset - 1) * 1.4, 3.5) : 0;

          item.style.transform = `translateX(${tx.toFixed(2)}px) translateZ(${tz.toFixed(2)}px) scale(${scale.toFixed(4)})`;
          item.style.opacity = opacity.toFixed(3);
          item.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
          item.style.zIndex = Math.round(50 - absOffset * 10).toString();
          item.style.pointerEvents = opacity > 0.08 ? 'auto' : 'none';
        } else {
          item.classList.remove('is-focused');
          const farTx = getTx(offset > 0 ? 3.8 : -3.8, baseWidth, gap);
          item.style.transform = `translateX(${farTx.toFixed(2)}px) translateZ(-300px) scale(0.6)`;
          item.style.opacity = '0';
          item.style.filter = 'blur(4px)';
          item.style.zIndex = '0';
          item.style.pointerEvents = 'none';
        }
      });

      if (activeTitle) {
        activeTitle.textContent = items[centerIdx].getAttribute('data-title') || '';
      }

      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === centerIdx);
      });
    }

    // Click-to-focus on every institutional card
    items.forEach((item, idx) => {
      item.style.cursor = 'pointer';
      item.addEventListener('click', () => {
        if (!dragMoved) focusCard(idx);
      });
    });

    // Touch & pointer swipe support
    stage.addEventListener('pointerdown', (e) => {
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartPos = pos;
      targetPos = null;
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 5) dragMoved = true;
      const spread = window.innerWidth <= 768 ? 150 : config.spread;
      pos = wrapPos(dragStartPos - dx / spread);
      render();
    });

    window.addEventListener('pointerup', () => {
      if (!isDragging) return;
      isDragging = false;
      if (dragMoved) {
        pauseUntil = performance.now() + 900;
      }
    });

    function tick(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isDragging && !document.hidden) {
        if (targetPos !== null) {
          const delta = shortestDelta(pos, targetPos);
          if (Math.abs(delta) < 0.004) {
            pos = wrapPos(targetPos);
            targetPos = null;
          } else {
            pos = wrapPos(pos + delta * Math.min(1, dt * 8));
          }
        } else if (now >= pauseUntil) {
          pos = wrapPos(pos + SPEED * dt);
        }
      }

      render();
      requestAnimationFrame(tick);
    }

    render();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      requestAnimationFrame(tick);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAlbumRail);
  } else {
    initAlbumRail();
  }
})();
