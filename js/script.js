document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('.carousel');
  if (!root) return;

  const viewport = root.querySelector('.carousel__viewport');
  const track = root.querySelector('.carousel__track');
  const slides = Array.from(root.querySelectorAll('.carousel__slide'));
  const prevBtn = root.querySelector('.carousel__btn--prev');
  const nextBtn = root.querySelector('.carousel__btn--next');
  const progressFill = root.querySelector('.carousel__progressFill');
  const panel = root.querySelector('.carousel__panel');
  const info = root.querySelector('.info_char');

  const duration = Number(root.dataset.duration) || 6000;
  const transitionMs = 400;
  let restartTimer = 0;

  let index = 0;
  let rafId = 0;
  let startedAt = 0;

  function mod(n, m) { return ((n % m) + m) % m; }

  function renderPanel() {
    if (!panel) return;
    panel.textContent = '';

    const slide = slides[index];
    const id = slide?.dataset?.panel;
    if (!id) return;

    const tpl = document.getElementById(id);
    if (tpl instanceof HTMLTemplateElement) {
      panel.appendChild(tpl.content.cloneNode(true));
    }
  }

  function applyTransform(animate = true) {
    if (!track) return;
    track.style.transition = animate ? 'transform 1000ms ease' : 'none';
    track.style.transform = `translateX(${-index * 100}%)`;
    renderPanel();
    if (info) {
      info.innerHTML = '';
      const slide = slides[index];
      const infoContent = slide?.querySelector('.info_char');
      if (infoContent) {
        info.appendChild(infoContent.cloneNode(true));
      }
    }
  }

  function setProgress(p) {
    if (!progressFill) return;
    progressFill.style.transform = `scaleX(${p})`;
  }

  function stopAutoplay() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (restartTimer) clearTimeout(restartTimer);
    restartTimer = 0;
  }

  function startAutoplay() {
    if (slides.length <= 1) return;
    stopAutoplay();
    startedAt = performance.now();
    setProgress(0);

    const tick = (now) => {
      const p = Math.min(1, (now - startedAt) / duration);
      setProgress(p);

      if (p >= 1) {
        setProgress(1); // 満タンを見せる
        goTo(index + 1, { restartAutoplay: false }); // ここでは0に戻さない
        restartTimer = window.setTimeout(() => startAutoplay(), transitionMs);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  }

  function goTo(nextIndex, { restartAutoplay = true } = {}) {
    if (slides.length <= 1) return;
    index = mod(nextIndex, slides.length);
    applyTransform(true);
    if (restartAutoplay) startAutoplay();
  }
  

  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }

  prevBtn?.addEventListener('click', prev);
  nextBtn?.addEventListener('click', next);

  // Swipe (pointer events)
  let startX = 0;
  let activePointerId = null;

  viewport?.addEventListener('pointerdown', (e) => {
    if (slides.length <= 1) return;
    activePointerId = e.pointerId;
    startX = e.clientX;
    viewport.setPointerCapture?.(e.pointerId);
    stopAutoplay();
  });

  viewport?.addEventListener('pointerup', (e) => {
    if (activePointerId !== e.pointerId) return;
    const dx = e.clientX - startX;
    const threshold = Math.min(80, (viewport?.clientWidth || 0) * 0.2);

    activePointerId = null;


    if (dx > threshold) prev();
    else if (dx < -threshold) next();
    else startAutoplay();
  });

  viewport?.addEventListener('pointercancel', () => {
    activePointerId = null;
    startAutoplay();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAutoplay();
    else startAutoplay();
  });

  // init
  applyTransform(false);
  renderPanel();
  startAutoplay();
});