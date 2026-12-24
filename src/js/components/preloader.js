/* ══════════════════════════════════════════════════════════════════
   PRELOADER CONTROLLER — NIHAL SINGH TOMAR (Precision Radar HUD)
   Single rAF loop (1500ms ease-out), immediate start, session memory,
   and clean upward curtain exit with no re-triggering.
   ══════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  if (window.__ntPreloaderRunning) return;
  window.__ntPreloaderRunning = true;

  const SESSION_KEY = 'nt_preloader_seen';
  const pl = document.getElementById('preloader') || document.getElementById('pl');
  if (!pl) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function removePreloaderImmediately() {
    document.body.style.overflow = '';
    if (pl.parentNode) {
      pl.parentNode.removeChild(pl);
    } else {
      pl.style.display = 'none';
    }
  }

  /* ── Bypass only if reduced motion is preferred ────────────── */
  if (reducedMotion) {
    removePreloaderImmediately();
    return;
  }

  /* Lock scrolling while mounted */
  document.body.style.overflow = 'hidden';

  const arcEl = pl.querySelector('.pl-ring-arc');
  const fillEl = pl.querySelector('.pl-bar-fill');
  const pctEl = pl.querySelector('.pl-pct-num');
  const systCodeEl = pl.querySelector('#plSystCode');
  const heroStateEl = pl.querySelector('#plHeroState');
  const texturePctEl = pl.querySelector('#plTexturePct');
  const assetCountEl = pl.querySelector('#plAssetCount');
  const ticksGroup = pl.querySelector('#plDialTicks');

  /* ── Generate 72 calibrated radial dial ticks (every 5deg) ──── */
  const TOTAL_TICKS = 72;
  const tickEls = [];
  if (ticksGroup) {
    const svgNS = 'http://www.w3.org/2000/svg';
    for (let i = 0; i < TOTAL_TICKS; i++) {
      const angle = (i / TOTAL_TICKS) * 2 * Math.PI - Math.PI / 2;
      const isMajor = i % 6 === 0;
      const rInner = isMajor ? 89 : 92.5;
      const rOuter = 98;
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', (120 + rInner * Math.cos(angle)).toFixed(2));
      line.setAttribute('y1', (120 + rInner * Math.sin(angle)).toFixed(2));
      line.setAttribute('x2', (120 + rOuter * Math.cos(angle)).toFixed(2));
      line.setAttribute('y2', (120 + rOuter * Math.sin(angle)).toFixed(2));
      line.setAttribute('class', 'pl-dial-tick');
      ticksGroup.appendChild(line);
      tickEls.push(line);
    }
  }

  /* ── Arc Geometry: r=82 in 240x240 SVG, Circumference ≈ 515.22 ─ */
  const R = 82;
  const CIRC = 2 * Math.PI * R;
  if (arcEl) {
    arcEl.style.strokeDasharray = CIRC;
    arcEl.style.strokeDashoffset = CIRC;
  }

  let hasFinished = false;
  let rafId = null;
  let startTime = null;

  /* ── Synchronized Visual Update ───────────────────────────── */
  function updateVisuals(progress) {
    const p = Math.max(0, Math.min(100, progress));
    const padded3 = String(p).padStart(3, '0');
    const padded2 = String(p).padStart(2, '0');
    const assetsLoaded = Math.round((p / 100) * 112);

    if (pctEl) pctEl.textContent = p + '%';
    if (systCodeEl) systCodeEl.textContent = padded3;
    if (texturePctEl) texturePctEl.textContent = padded2 + '%';
    if (assetCountEl) assetCountEl.textContent = String(assetsLoaded);
    if (heroStateEl) heroStateEl.textContent = p >= 30 ? 'OK' : 'WAIT';

    if (fillEl) {
      fillEl.style.transform = 'scaleX(' + (p / 100).toFixed(4) + ')';
    }

    if (arcEl) {
      const offset = CIRC * (1 - p / 100);
      arcEl.style.strokeDashoffset = Math.max(0, Math.min(CIRC, offset));
    }

    if (tickEls.length) {
      const activeCount = Math.round((p / 100) * TOTAL_TICKS);
      for (let i = 0; i < TOTAL_TICKS; i++) {
        tickEls[i].classList.toggle('is-active', i < activeCount);
      }
    }

    pl.setAttribute('aria-label', 'Loading ' + p + '%');
  }

  /* ── Single Reliable rAF Loop (1500ms ease-out) ───────────── */
  const DURATION = 1500;

  function tick(now) {
    if (hasFinished) return;
    if (startTime === null) startTime = now;

    const elapsed = Math.max(0, now - startTime);
    const t = Math.min(1, elapsed / DURATION);
    const eased = 1 - Math.pow(1 - t, 3);
    const progress = Math.min(100, Math.round(eased * 100));

    updateVisuals(progress);

    if (t < 1 && progress < 100) {
      rafId = requestAnimationFrame(tick);
    } else {
      triggerExit();
    }
  }

  rafId = requestAnimationFrame(tick);

  /* ── Curtain Exit Transition ──────────────────────────────── */
  function triggerExit() {
    if (hasFinished) return;
    hasFinished = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    updateVisuals(100);

    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch (_) {
      // Ignore storage errors
    }

    setTimeout(function () {
      pl.classList.add('pl-fade-content');

      setTimeout(function () {
        pl.classList.add('pl-exit');

        pl.addEventListener('transitionend', removePreloaderImmediately, { once: true });
        setTimeout(removePreloaderImmediately, 780);
      }, 120);
    }, 150);
  }
})();
