/* UI behaviour: burger menu, header state, scroll-spy + altitude indicator,
   reveal-on-scroll, hero parallax, contact form (validation → mailto:) and the
   photo lightbox. Depends on js/i18n.js (window.I18N.t / window.I18N.lang).
   Each feature marks <html> with its own "*-ready" class only after it has set
   itself up, so if this file fails to load or one feature throws, the page stays
   fully visible and usable (RV-03). */
(function () {
  'use strict';

  const I18N = window.I18N;
  const t = (key) => (I18N && typeof I18N.t === 'function' ? I18N.t(key) : key);
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Safari < 14 only has the old addListener API on MediaQueryList.
  const onMediaChange = (mq, fn) => (mq.addEventListener ? mq.addEventListener('change', fn) : mq.addListener(fn));

  /* ---------- Burger menu ---------- */
  function initMenu() {
    const header = document.querySelector('.site-header');
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('site-nav');
    if (!header || !toggle || !nav) return;
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('data-i18n-aria-label', open ? 'nav.close' : 'nav.open');
      toggle.setAttribute('aria-label', t(open ? 'nav.close' : 'nav.open'));
      document.body.classList.toggle('menu-open', open);
    };

    toggle.addEventListener('click', () => setOpen(!isOpen()));
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });
    // Close the panel when keyboard focus leaves the header (RV-09).
    header.addEventListener('focusout', (event) => {
      if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
    });
    // Leaving the mobile layout must not leave the page in "menu open" state.
    onMediaChange(window.matchMedia('(min-width: 60em)'), () => setOpen(false));
    root.classList.add('menu-ready');
  }

  /* ---------- Scroll: header shadow, progress, current camp ---------- */
  function initScroll() {
    const header = document.querySelector('.site-header');
    const camps = Array.from(document.querySelectorAll('[data-camp]'));
    const fill = document.querySelector('.altimeter__fill');
    const campLabel = document.querySelector('.altimeter__camp');
    const altLabel = document.querySelector('.altimeter__alt');
    const navLinks = Array.from(document.querySelectorAll('.nav__link[href^="#"]'));
    let active = null;
    let ticking = false;

    // Same format as the static badges ("2 510") in every language: Intl has no
    // Kazakh number data in some browsers and falls back to "2,510".
    const formatAlt = (meters) =>
      `≈ ${String(meters).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ${t('unit.m')}`;

    function renderLabel() {
      if (!active || !campLabel) return;
      campLabel.textContent = t(active.getAttribute('data-camp'));
      altLabel.textContent = active.hasAttribute('data-alt') ? formatAlt(Number(active.getAttribute('data-alt'))) : '';
    }

    function update() {
      ticking = false;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
      if (fill) fill.style.setProperty('--progress', progress.toFixed(4));
      if (header) header.classList.toggle('site-header--scrolled', window.scrollY > 8);

      // Current camp = last section whose top passed 40% of the viewport height.
      const line = window.innerHeight * 0.4;
      let current = camps[0];
      for (const camp of camps) {
        if (camp.getBoundingClientRect().top <= line) current = camp;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = camps[camps.length - 1];
      }
      if (current !== active) {
        active = current;
        renderLabel();
        navLinks.forEach((link) => {
          const isCurrent = current && link.getAttribute('href') === `#${current.id}`;
          if (isCurrent) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      }
    }

    const onScroll = () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.addEventListener('i18n:change', renderLabel);
    update();
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (reducedMotion.matches || !('IntersectionObserver' in window)) return; // content simply stays visible
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    items.forEach((el) => observer.observe(el));
    // Hide-then-reveal styles apply only from here on, when the observer surely works.
    root.classList.add('reveal-ready');
  }

  /* ---------- Hero parallax ---------- */
  function initParallax() {
    const hero = document.querySelector('.hero');
    const layers = Array.from(document.querySelectorAll('[data-depth]'));
    if (!hero || !layers.length) return;
    let ticking = false;

    function update() {
      ticking = false;
      const y = reducedMotion.matches ? 0 : Math.min(window.scrollY, hero.offsetHeight);
      layers.forEach((layer) => {
        layer.style.transform = `translate3d(0, ${(y * Number(layer.getAttribute('data-depth'))).toFixed(1)}px, 0)`;
      });
    }
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    onMediaChange(reducedMotion, update);
  }

  /* ---------- Contact form ---------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const RULES = {
    name: (v) => (v.length < 2 ? 'form.error.nameRequired' : v.length > 80 ? 'form.error.nameLong' : null),
    email: (v) => (!v ? 'form.error.emailRequired' : !EMAIL_RE.test(v) ? 'form.error.emailInvalid' : null),
    message: (v) => (v.length < 10 ? 'form.error.messageShort' : v.length > 2000 ? 'form.error.messageLong' : null)
  };

  // Messages are written with data-i18n so they re-translate on language change.
  function setMessage(el, key) {
    if (!el) return;
    if (key) {
      el.setAttribute('data-i18n', key);
      el.textContent = t(key);
    } else {
      el.removeAttribute('data-i18n');
      el.textContent = '';
    }
  }

  function initForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    const status = form.querySelector('.form__status');
    const inputs = Object.keys(RULES).map((name) => form.elements[name]);
    let submitted = false;

    function validateField(input) {
      const key = RULES[input.name](input.value.trim());
      input.setAttribute('aria-invalid', String(Boolean(key)));
      setMessage(document.getElementById(`${input.id}-error`), key);
      return !key;
    }

    // Clear first, then write on the next frame, so screen readers announce the
    // status again even when the text is the same as before (RV-08).
    function announce(key) {
      setMessage(status, null);
      window.requestAnimationFrame(() => setMessage(status, key));
    }

    form.addEventListener('input', (event) => {
      if (!submitted || !RULES[event.target.name]) return;
      validateField(event.target);
      if (inputs.every((input) => input.getAttribute('aria-invalid') === 'false')) setMessage(status, null);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submitted = true;
      const invalid = inputs.filter((input) => !validateField(input));
      if (invalid.length) {
        announce('form.status.invalid');
        invalid[0].focus();
        return;
      }
      const recipient = form.getAttribute('data-recipient');
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      // Function replacement: "$&", "$1" … in a name must not be interpreted (RV-11a).
      const subject = t('form.mail.subject').replace('{name}', () => name);
      const body = `${form.elements.message.value.trim()}\n\n— ${name} <${email}>`;
      announce('form.status.opening');
      window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
    // Without this class the form is hidden and a plain e-mail link is shown (RV-01).
    root.classList.add('form-ready');
  }

  /* ---------- Gallery lightbox ----------
     Thumbnails are real links to the photo, so without JavaScript or <dialog>
     support they simply open the image (RV-10). Native <dialog>.showModal() gives
     the focus trap, Esc-to-close and an inert background; we add arrow keys, a
     caption announced to screen readers and return focus on close. */
  function initLightbox() {
    const dialog = document.querySelector('.lightbox');
    const links = Array.from(document.querySelectorAll('.gallery__open'));
    if (!dialog || !links.length || typeof dialog.showModal !== 'function') return;
    const figure = dialog.querySelector('.lightbox__figure');
    const caption = dialog.querySelector('.lightbox__caption');
    let group = [];
    let index = 0;
    let opener = null;

    function show(i) {
      index = (i + group.length) % group.length;
      const thumb = group[index].querySelector('img');
      const img = document.createElement('img');
      img.src = thumb.currentSrc || thumb.src;
      img.alt = thumb.alt;
      img.className = 'lightbox__img';
      figure.replaceChildren(img);
      caption.textContent = `${thumb.alt} — ${index + 1} / ${group.length}`;
      dialog.classList.toggle('lightbox--single', group.length < 2);
    }

    links.forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        group = links.filter((l) => l.dataset.gallery === link.dataset.gallery);
        opener = link;
        show(group.indexOf(link));
        dialog.showModal();
      });
    });

    dialog.querySelector('.lightbox__btn--close').addEventListener('click', () => dialog.close());
    dialog.querySelector('.lightbox__btn--prev').addEventListener('click', () => show(index - 1));
    dialog.querySelector('.lightbox__btn--next').addEventListener('click', () => show(index + 1));
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') show(index - 1);
      if (event.key === 'ArrowRight') show(index + 1);
    });
    // Click on the dark backdrop (outside the image and buttons) closes the dialog.
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      figure.replaceChildren();
      caption.textContent = '';
      if (opener) opener.focus();
    });
    // Keep the alt text in the current language while the dialog is open.
    document.addEventListener('i18n:change', () => { if (dialog.open) show(index); });
  }

  // One failing feature must not stop the others (RV-03).
  [initMenu, initScroll, initReveal, initParallax, initForm, initLightbox].forEach((init) => {
    try { init(); } catch (err) { console.error(`[main] ${init.name} failed:`, err); }
  });
}());
