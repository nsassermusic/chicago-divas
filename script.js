/* Chicago Divas — Editorial Interactions (Nav, Audio Bar, Lightbox, Mailing List) */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Toggle
  const navToggle = document.querySelector('[data-nav-toggle]');
  const navMenu = document.querySelector('[data-nav-menu]');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.textContent = open ? 'Close' : 'Menu';
    });
    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.textContent = 'Menu';
      });
    });
  }

  // 2. Integrated Hero / Media Audio Player ("25 or 6 to 4")
  document.querySelectorAll('[data-audio-player]').forEach((playerEl) => {
    const audio = playerEl.querySelector('audio');
    const toggleBtn = playerEl.querySelector('[data-audio-toggle]');
    const progressWrap = playerEl.querySelector('[data-audio-progress]');
    const progressFill = playerEl.querySelector('[data-audio-fill]');
    const timeEl = playerEl.querySelector('[data-audio-time]');
    const labelEl = playerEl.querySelector('[data-audio-status]');

    if (!audio || !toggleBtn) return;

    const formatTime = (sec) => {
      if (!Number.isFinite(sec)) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const setPlayIcon = (playing) => {
      toggleBtn.setAttribute('aria-label', playing ? 'Pause 25 or 6 to 4' : 'Play 25 or 6 to 4');
      toggleBtn.innerHTML = playing
        ? '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><rect x="1.5" y="1" width="3" height="10"/><rect x="7.5" y="1" width="3" height="10"/></svg>'
        : '<svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><polygon points="2,1 11,6 2,11"/></svg>';
    };

    setPlayIcon(false);

    toggleBtn.addEventListener('click', async () => {
      if (audio.paused) {
        try {
          await audio.play();
          setPlayIcon(true);
          if (labelEl) labelEl.textContent = 'Now Playing · Upcoming Album Preview';
        } catch (err) {
          if (labelEl) labelEl.textContent = 'Tap again to play audio';
        }
      } else {
        audio.pause();
        setPlayIcon(false);
        if (labelEl) labelEl.textContent = 'Listen · From the Upcoming Album';
      }
    });

    audio.addEventListener('timeupdate', () => {
      const dur = audio.duration || 221;
      const pct = Math.min(100, (audio.currentTime / dur) * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (timeEl) timeEl.textContent = `${formatTime(audio.currentTime)} / ${formatTime(dur)}`;
    });

    audio.addEventListener('ended', () => {
      setPlayIcon(false);
      if (progressFill) progressFill.style.width = '0%';
      if (labelEl) labelEl.textContent = 'Listen · From the Upcoming Album';
    });

    if (progressWrap) {
      progressWrap.addEventListener('click', (e) => {
        const rect = progressWrap.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        if (audio.duration) {
          audio.currentTime = ratio * audio.duration;
        }
      });
    }
  });

  // 3. Editorial Photo Lightbox
  const triggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
  const lightbox = document.querySelector('[data-lightbox]');
  if (triggers.length && lightbox) {
    const imgEl = lightbox.querySelector('[data-lightbox-img]');
    const capEl = lightbox.querySelector('[data-lightbox-caption]');
    const closeBtn = lightbox.querySelector('[data-lightbox-close]');
    const prevBtn = lightbox.querySelector('[data-lightbox-prev]');
    const nextBtn = lightbox.querySelector('[data-lightbox-next]');
    let currentIndex = 0;

    const show = (index) => {
      currentIndex = (index + triggers.length) % triggers.length;
      const t = triggers[currentIndex];
      imgEl.src = t.getAttribute('data-lightbox-src');
      imgEl.alt = t.getAttribute('data-lightbox-alt') || 'Chicago Divas live performance';
      capEl.textContent = t.getAttribute('data-lightbox-caption') || '';
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };

    const close = () => {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    triggers.forEach((btn, idx) => {
      btn.addEventListener('click', () => show(idx));
    });

    closeBtn?.addEventListener('click', close);
    prevBtn?.addEventListener('click', () => show(currentIndex - 1));
    nextBtn?.addEventListener('click', () => show(currentIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) close();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(currentIndex - 1);
      if (e.key === 'ArrowRight') show(currentIndex + 1);
    });
  }

  // 4. Fan Mailing List (Submits directly to Mailchimp in a new tab)
  document.querySelectorAll('[data-mailing-form]').forEach((form) => {
    form.addEventListener('submit', () => {
      const input = form.querySelector('input[type="email"]');
      const status = form.parentElement.querySelector('[data-mailing-status]');
      if (input && input.value.trim()) {
        const email = input.value.trim();
        if (status) {
          status.textContent = `Submitting ${email} to Mailchimp — please check the confirmation tab.`;
        }
        setTimeout(() => {
          input.value = '';
        }, 400);
      }
    });
  });

  // 5. Graceful Portrait Fallback on Members Page
  document.querySelectorAll('img[data-fallback-initials]').forEach((img) => {
    img.addEventListener('error', () => {
      const parent = img.parentElement;
      const initials = img.getAttribute('data-fallback-initials');
      img.remove();
      if (parent && initials) {
        const span = document.createElement('span');
        span.className = 'member-portrait__fallback';
        span.textContent = initials;
        parent.appendChild(span);
      }
    });
  });
});
