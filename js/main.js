/* ============================================================================
   MODULAR CONTROLLERS (Vanilla JS — 100% compatible con file:// sin bundler)
   Cada función init*() corresponde 1-a-1 a un componente React futuro.
   ============================================================================ */

(function (global) {
  'use strict';

  const D = global.AdelphosData;

  function debounce(fn, wait = 150) {
    let timer = null;
    return function debounced(...args) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  let currentLang = 'ES';
  const languageListeners = [];

  function applyLanguage(lang) {
    currentLang = lang === 'EN' ? 'EN' : 'ES';
    document.documentElement.lang = currentLang === 'ES' ? 'es' : 'en';
    const dict = (D.I18N && D.I18N[currentLang]) || {};
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });
    languageListeners.forEach((fn) => fn(currentLang));
  }

  /* -------------------- PRO DECELERATION SMOOTH SCROLL -------------------- */
  let scrollAnimRaf = null;
  let isProgrammaticScrolling = false;
  let scrollVeilEl = null;
  let isScrollVeilActive = false;
  let scrollVeilReleaseTimer = null;
  let activeScrollCleanup = null;
  let onScrollVeilStateChange = null;
  let onProgrammaticScrollTarget = null;

  function getScrollGlassVeil() {
    if (!scrollVeilEl) {
      scrollVeilEl = document.createElement('div');
      scrollVeilEl.className = 'nav-scroll-glass-veil';
      scrollVeilEl.setAttribute('aria-hidden', 'true');
      document.body.appendChild(scrollVeilEl);
    }
    return scrollVeilEl;
  }

  function smoothScrollTo(targetOrSelector, options) {
    const el =
      typeof targetOrSelector === 'string'
        ? document.querySelector(targetOrSelector)
        : targetOrSelector;
    if (!el) return;

    const isTopHero = el.id === 'header-slider';
    const offset = isTopHero ? 0 : 68;
    const rect = el.getBoundingClientRect();
    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = Math.round(Math.max(0, Math.min(maxY, window.scrollY + rect.top - offset)));

    const startY = window.scrollY;
    const delta = targetY - startY;
    if (Math.abs(delta) < 2) {
      if (activeScrollCleanup) activeScrollCleanup();
      return;
    }

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      if (activeScrollCleanup) activeScrollCleanup();
      window.scrollTo(0, targetY);
      if (onProgrammaticScrollTarget) onProgrammaticScrollTarget(el);
      return;
    }

    const useVeil =
      options && typeof options.withGlassVeil === 'boolean'
        ? options.withGlassVeil
        : true;

    if (activeScrollCleanup) {
      activeScrollCleanup({ keepVeil: useVeil });
    }

    if (onProgrammaticScrollTarget) {
      onProgrammaticScrollTarget(el);
    }

    const veil = useVeil ? getScrollGlassVeil() : null;
    if (veil) {
      if (scrollVeilReleaseTimer) {
        clearTimeout(scrollVeilReleaseTimer);
        scrollVeilReleaseTimer = null;
      }
      isScrollVeilActive = true;
      if (onScrollVeilStateChange) onScrollVeilStateChange(true);
      requestAnimationFrame(() => veil.classList.add('is-active'));
    } else {
      if (scrollVeilReleaseTimer) {
        clearTimeout(scrollVeilReleaseTimer);
        scrollVeilReleaseTimer = null;
      }
      if (scrollVeilEl) scrollVeilEl.classList.remove('is-active');
      if (isScrollVeilActive) {
        isScrollVeilActive = false;
        if (onScrollVeilStateChange) onScrollVeilStateChange(false);
      }
    }

    const duration = Math.min(1650, Math.max(850, Math.abs(delta) * 0.55));
    const startTime = performance.now();
    const html = document.documentElement;
    html.classList.add('is-smooth-scrolling');
    isProgrammaticScrolling = true;

    let veilDeactivated = false;
    const deactivateVeil = () => {
      if (!veil || veilDeactivated) return;
      veilDeactivated = true;
      veil.classList.remove('is-active');
      if (scrollVeilReleaseTimer) clearTimeout(scrollVeilReleaseTimer);
      scrollVeilReleaseTimer = setTimeout(() => {
        scrollVeilReleaseTimer = null;
        isScrollVeilActive = false;
        if (onScrollVeilStateChange) onScrollVeilStateChange(false);
      }, 300);
    };

    let cleaned = false;
    const cleanupScroll = (opts) => {
      if (cleaned) return;
      cleaned = true;
      if (scrollAnimRaf) {
        cancelAnimationFrame(scrollAnimRaf);
        scrollAnimRaf = null;
      }
      isProgrammaticScrolling = false;
      html.classList.remove('is-smooth-scrolling');
      window.removeEventListener('wheel', finish);
      window.removeEventListener('touchstart', finish);
      if (activeScrollCleanup === cleanupScroll) {
        activeScrollCleanup = null;
      }
      if (!(opts && opts.keepVeil)) {
        deactivateVeil();
      }
    };

    const finish = () => cleanupScroll();
    activeScrollCleanup = cleanupScroll;

    window.addEventListener('wheel', finish, { passive: true, once: true });
    window.addEventListener('touchstart', finish, { passive: true, once: true });

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Ease-out quintic: desaceleración suave y elegante antes de llegar a destino
      const eased = 1 - Math.pow(1 - t, 5);
      window.scrollTo(0, Math.round(startY + delta * eased));

      if (veil && t >= 0.78) {
        deactivateVeil();
      }

      if (t < 1) {
        scrollAnimRaf = requestAnimationFrame(tick);
      } else {
        window.scrollTo(0, targetY);
        finish();
      }
    };

    scrollAnimRaf = requestAnimationFrame(tick);
  }

  function initAnchorSmoothScroll() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link || link.hasAttribute('data-nav-id')) return;
      const href = link.getAttribute('href');
      if (!href || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      smoothScrollTo(target);
    });
  }

  /* -------------------- SHARED FEEDBACK & CLIPBOARD -------------------- */
  let feedbackTimer = null;
  function showFeedback(msg) {
    const el = document.getElementById('slider-feedback');
    if (!el) return;
    el.textContent = msg;
    if (feedbackTimer) clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      if (el.textContent === msg) {
        el.textContent = (D.I18N && D.I18N[currentLang] && D.I18N[currentLang]['slider.bar.status']) || '';
      }
    }, 3000);
  }

  async function copyText(value, label, buttonEl, originalText) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
      }
    } catch (_) {
      // Clipboard may be restricted in some file:// or headless contexts
    }
    showFeedback('Copied ' + label + ': ' + value);
    if (buttonEl) {
      const span = buttonEl.querySelector('[data-copy-label]') || buttonEl.querySelector('span:last-child');
      if (span) {
        const prev = originalText || span.textContent;
        span.textContent = currentLang === 'ES' ? '¡Copiado!' : 'Copied!';
        setTimeout(() => {
          span.textContent = prev;
        }, 2200);
      }
    }
  }

  /* -------------------- MOBILE-ONLY TOUCH SWIPE HELPER -------------------- */
  function isMobileTouchDevice() {
    const narrow = window.innerWidth <= 899;
    const coarse =
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      'ontouchstart' in window ||
      (navigator.maxTouchPoints || 0) > 0;
    return narrow && coarse;
  }

  function bindMobileTouchSwipe(el, handlers, options) {
    if (!el || !handlers) return;
    const threshold = (options && options.threshold) || 38;
    const ignoreSelector = (options && options.ignoreSelector) || 'input, textarea, select';
    let startX = 0;
    let startY = 0;
    let deltaX = 0;
    let tracking = false;

    el.addEventListener('touchstart', (e) => {
      if (!isMobileTouchDevice()) return;
      if (e.touches.length !== 1) return;
      if (ignoreSelector && e.target && e.target.closest && e.target.closest(ignoreSelector)) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      deltaX = 0;
      tracking = true;
    }, { passive: true });

    el.addEventListener('touchmove', (e) => {
      if (!tracking || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      if (Math.abs(dy) > Math.abs(dx) * 1.1 && Math.abs(dx) < 14) {
        tracking = false;
        return;
      }
      deltaX = dx;
    }, { passive: true });

    el.addEventListener('touchend', () => {
      if (!tracking) return;
      tracking = false;
      if (Math.abs(deltaX) >= threshold) {
        if (deltaX < 0 && typeof handlers.onNext === 'function') handlers.onNext();
        else if (deltaX > 0 && typeof handlers.onPrev === 'function') handlers.onPrev();
      }
    }, { passive: true });
  }

  /* -------------------- 1. HEADER & HERO SLIDER -------------------- */
  function initHeaderSlider(openEnquiry) {
    let slideIndex = 0;
    let lang = 'ES';
    let activeNav = 'home';
    let searchOpen = false;
    let menuOpen = false;
    let view360 = false;

    const bgImg = document.getElementById('slider-bg-img');
    const bgImg2 = document.getElementById('slider-bg-img-2');
    const halo360 = document.getElementById('slider-360-halo');
    const btn360 = document.getElementById('slider-360-btn');
    const ring360Svg = document.getElementById('slider-360-svg');
    const langBtn = document.getElementById('slider-lang-btn');
    const langText = document.getElementById('slider-lang-text');
    const searchInput = document.getElementById('slider-search-input');
    const searchGo = document.getElementById('slider-search-go');
    const menuBtn = document.getElementById('slider-menu-btn');
    const menuPopover = document.getElementById('slider-menu-popover');
    const videoBtn = document.getElementById('slider-video-btn');
    const videoLabelBtn = document.getElementById('slider-video-label-btn');
    const videoModal = document.getElementById('slider-video-modal');
    const videoCloseBtns = document.querySelectorAll('[data-close-video]');
    const videoEnquiryBtn = document.getElementById('slider-video-enquiry');

    const heroTitleEl = document.querySelector('#header-slider .hero-content-block h1');
    const heroDescEl = document.getElementById('slider-desc');
    const prefersReducedMotion =
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let textSwapTimer = null;

    function syncHeroBgSlider() {
      if (!bgImg || !bgImg2) return;
      const showSecond = slideIndex === 1;
      bgImg.classList.toggle('opacity-100', !showSecond);
      bgImg.classList.toggle('opacity-0', showSecond);
      bgImg.classList.toggle('scale-100', !showSecond);
      bgImg.classList.toggle('scale-[1.03]', showSecond);

      bgImg2.classList.toggle('opacity-100', showSecond);
      bgImg2.classList.toggle('opacity-0', !showSecond);
      bgImg2.classList.toggle('scale-100', showSecond);
      bgImg2.classList.toggle('scale-[1.03]', !showSecond);
    }

    function renderSlide(animate = false) {
      const slide = D.HERO_SLIDES[slideIndex] || D.HERO_SLIDES[0];

      if (bgImg) {
        bgImg.style.transform = 'none';
      }
      syncHeroBgSlider();

      const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };

      const applyHeroCopy = (s) => {
        setText('slider-kicker', s.kicker[lang]);
        setText('slider-title-1', s.titleLine1[lang]);
        setText('slider-title-italic', s.titleItalicWord[lang]);
        setText('slider-title-2', s.titleLine2[lang]);
        setText('slider-desc', s.description[lang]);
      };

      if (textSwapTimer) {
        clearTimeout(textSwapTimer);
        textSwapTimer = null;
      }

      if (animate && !prefersReducedMotion && (heroTitleEl || heroDescEl)) {
        if (heroTitleEl) heroTitleEl.classList.add('is-swapping');
        if (heroDescEl) heroDescEl.classList.add('is-swapping');
        textSwapTimer = setTimeout(() => {
          textSwapTimer = null;
          const currentSlide = D.HERO_SLIDES[slideIndex] || D.HERO_SLIDES[0];
          applyHeroCopy(currentSlide);
          requestAnimationFrame(() => {
            if (heroTitleEl) heroTitleEl.classList.remove('is-swapping');
            if (heroDescEl) heroDescEl.classList.remove('is-swapping');
          });
        }, 320);
      } else {
        if (heroTitleEl) heroTitleEl.classList.remove('is-swapping');
        if (heroDescEl) heroDescEl.classList.remove('is-swapping');
        applyHeroCopy(slide);
      }
      setText('slider-cta-text', lang === 'EN' ? 'Missions' : 'Misiones');
      setText('slider-watch-label', lang === 'EN' ? 'Watch Video' : 'Ver Video');
      setText('slider-adventure-ready', lang === 'EN' ? 'Active Field Outreach' : 'Misión Activa en Terreno');
      setText('slider-callout-title', slide.calloutTitle[lang]);
      setText('slider-callout-sub', slide.calloutSub[lang]);
      setText('slider-360-sub', lang === 'EN' ? 'View Mission' : 'Ver Misión');
      setText('slider-card-title', slide.cardTitle[lang]);
      setText('slider-card-index', slide.indexLabel + '/0' + D.HERO_SLIDES.length);
      setText('slider-card-sub', slide.cardSub[lang]);

      const thumb = document.getElementById('slider-card-thumb');
      if (thumb) {
        thumb.src = slide.thumbSrc;
        thumb.alt = slide.thumbAlt;
      }
      const videoThumb = document.getElementById('slider-video-thumb');
      if (videoThumb) {
        videoThumb.src = slide.thumbSrc;
        videoThumb.alt = slide.thumbAlt;
      }
      const progress = document.getElementById('slider-progress-bar');
      if (progress) {
        progress.style.width = ((slideIndex + 1) / D.HERO_SLIDES.length) * 100 + '%';
      }

      // Feature items
      D.HERO_FEATURE_ITEMS.forEach((feat, idx) => {
        setText('slider-feat-title-' + idx, feat.title[lang]);
      });

      // Nav links + sliding indicator
      D.HEADER_NAV_ITEMS.forEach((item) => {
        const navEl = document.querySelector('nav [data-nav-id="' + item.id + '"]');
        if (!navEl) return;
        const textSpan = navEl.querySelector('[data-nav-text]');
        const underline = navEl.querySelector('[data-nav-underline]');
        if (textSpan) textSpan.textContent = item.label[lang];
        const isActive = activeNav === item.id;
        navEl.classList.toggle('is-active', isActive);
        navEl.classList.toggle('font-semibold', isActive);
        navEl.classList.toggle('font-medium', !isActive);
        navEl.classList.add('text-[#266769]');
        if (underline) underline.classList.toggle('hidden', !isActive);
      });
      if (typeof syncNavIndicator === 'function') syncNavIndicator();

      if (langText) langText.textContent = lang;
    }

    const navContainer = document.querySelector('nav.liquid-glass-nav');
    const navIndicator = navContainer ? navContainer.querySelector('.liquid-glass-nav__indicator') : null;
    const navHomeAnchor =
      navContainer && navContainer.parentNode
        ? document.createComment('liquid-glass-nav-anchor')
        : null;
    if (navHomeAnchor && navContainer && navContainer.parentNode) {
      navContainer.parentNode.insertBefore(navHomeAnchor, navContainer);
    }

    const menuBtnHomeAnchor =
      menuBtn && menuBtn.parentNode
        ? document.createComment('slider-menu-btn-anchor')
        : null;
    if (menuBtnHomeAnchor && menuBtn && menuBtn.parentNode) {
      menuBtn.parentNode.insertBefore(menuBtnHomeAnchor, menuBtn);
    }

    const menuPopoverHomeAnchor =
      menuPopover && menuPopover.parentNode
        ? document.createComment('slider-menu-popover-anchor')
        : null;
    if (menuPopoverHomeAnchor && menuPopover && menuPopover.parentNode) {
      menuPopover.parentNode.insertBefore(menuPopoverHomeAnchor, menuPopover);
    }

    function syncPortal(el, homeAnchor, floating) {
      if (!el) return;
      const isCurrentlyFloating = el.classList.contains('is-floating');
      const needsPortal = floating && el.parentNode !== document.body;
      const needsRestore =
        !floating &&
        homeAnchor &&
        homeAnchor.parentNode &&
        el.parentNode !== homeAnchor.parentNode;

      if (isCurrentlyFloating !== floating || needsPortal || needsRestore) {
        el.classList.toggle('is-floating', floating);
        if (floating) {
          if (el.parentNode !== document.body) {
            document.body.appendChild(el);
          }
        } else if (
          homeAnchor &&
          homeAnchor.parentNode &&
          el.parentNode !== homeAnchor.parentNode
        ) {
          homeAnchor.parentNode.insertBefore(el, homeAnchor.nextSibling);
        }
      }
    }

    function syncNavIndicator() {
      if (!navContainer || !navIndicator) return;
      const activeEl = navContainer.querySelector('.liquid-glass-nav__item.is-active');
      if (!activeEl || navContainer.offsetParent === null) {
        navIndicator.style.opacity = '0';
        return;
      }
      navContainer.classList.add('has-indicator');
      navIndicator.style.opacity = '1';
      navIndicator.style.width = activeEl.offsetWidth + 'px';
      navIndicator.style.transform = 'translateX(' + activeEl.offsetLeft + 'px)';
    }

    function updateFloatingNav() {
      const isDesktopNav = window.innerWidth >= 900;
      if (navContainer) {
        const shouldFloat = isDesktopNav && (window.scrollY > 180 || isScrollVeilActive);
        const isCurrentlyFloating = navContainer.classList.contains('is-floating');
        const needsPortal = shouldFloat && navContainer.parentNode !== document.body;
        const needsRestore =
          !shouldFloat &&
          navHomeAnchor &&
          navHomeAnchor.parentNode &&
          navContainer.parentNode !== navHomeAnchor.parentNode;

        if (isCurrentlyFloating !== shouldFloat || needsPortal || needsRestore) {
          navContainer.classList.toggle('is-floating', shouldFloat);
          if (shouldFloat) {
            if (navContainer.parentNode !== document.body) {
              document.body.appendChild(navContainer);
            }
          } else if (
            navHomeAnchor &&
            navHomeAnchor.parentNode &&
            navContainer.parentNode !== navHomeAnchor.parentNode
          ) {
            navHomeAnchor.parentNode.insertBefore(navContainer, navHomeAnchor.nextSibling);
          }
          syncNavIndicator();
          requestAnimationFrame(syncNavIndicator);
        }
      }

      const shouldFloatMobile = !isDesktopNav && (window.scrollY > 120 || isScrollVeilActive);
      syncPortal(menuBtn, menuBtnHomeAnchor, shouldFloatMobile);
      syncPortal(menuPopover, menuPopoverHomeAnchor, !isDesktopNav);
    }

    onScrollVeilStateChange = () => updateFloatingNav();

    window.addEventListener('scroll', updateFloatingNav, { passive: true });
    window.addEventListener(
      'resize',
      debounce(() => {
        updateFloatingNav();
        syncNavIndicator();
      }, 150),
    );
    updateFloatingNav();
    requestAnimationFrame(syncNavIndicator);

    function updateNavActiveOnly() {
      D.HEADER_NAV_ITEMS.forEach((item) => {
        const navEl = document.querySelector('nav [data-nav-id="' + item.id + '"]');
        if (!navEl) return;
        const isActive = activeNav === item.id;
        navEl.classList.toggle('is-active', isActive);
        navEl.classList.toggle('font-semibold', isActive);
        navEl.classList.toggle('font-medium', !isActive);
      });
      syncNavIndicator();
    }

    const sectionNavMap = [
      { selector: '#header-slider', id: 'home' },
      { selector: '#causas', id: 'programas' },
      { selector: '#gallery-section', id: 'galeria' },
      { selector: '#blog', id: 'causas' },
      { selector: '#testimonios', id: 'nosotros' },
      { selector: '#contacto-form', id: 'contacto' },
    ];

    onProgrammaticScrollTarget = (targetEl) => {
      if (!targetEl || !targetEl.matches) return;
      const match = sectionNavMap.find((s) => targetEl.matches(s.selector));
      if (match && activeNav !== match.id) {
        activeNav = match.id;
        updateNavActiveOnly();
      }
    };

    if ('IntersectionObserver' in window) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          if (isProgrammaticScrolling) return;
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const match = sectionNavMap.find((s) => entry.target.matches(s.selector));
            if (match && activeNav !== match.id) {
              activeNav = match.id;
              updateNavActiveOnly();
            }
          });
        },
        { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
      );
      sectionNavMap.forEach((s) => {
        const el = document.querySelector(s.selector);
        if (el) navObserver.observe(el);
      });
    }

    let autoplayTimer = null;
    let isHovered = false;
    let heroInView = true;

    function startAutoplay() {
      if (prefersReducedMotion) return;
      if (autoplayTimer) clearInterval(autoplayTimer);
      autoplayTimer = setInterval(() => {
        const videoOpen = videoModal && !videoModal.classList.contains('hidden');
        if (!heroInView || document.hidden || isHovered || view360 || searchOpen || menuOpen || videoOpen) return;
        slideIndex = D.stepIndex(slideIndex, 1, D.HERO_SLIDES.length);
        renderSlide(true);
      }, 10000);
    }

    function stepSlide(delta) {
      slideIndex = D.stepIndex(slideIndex, delta, D.HERO_SLIDES.length);
      renderSlide(true);
      startAutoplay();
      const s = D.HERO_SLIDES[slideIndex];
      showFeedback('Slide ' + s.indexLabel + ' · ' + s.cardTitle[lang]);
    }

    document.querySelectorAll('[data-nav-id]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const id = link.getAttribute('data-nav-id');
        const href = link.getAttribute('href');
        activeNav = id;
        menuOpen = false;
        if (menuPopover) menuPopover.classList.add('hidden');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
        if (id === 'technology') slideIndex = 1;
        renderSlide();
        const item = D.HEADER_NAV_ITEMS.find((n) => n.id === id);
        if (item) showFeedback('Navigated to ' + item.label[lang]);
        const target = href ? document.querySelector(href) : null;
        if (target) smoothScrollTo(target, { withGlassVeil: true });
      });
    });

    if (langBtn) {
      langBtn.addEventListener('click', () => {
        lang = lang === 'EN' ? 'ES' : 'EN';
        applyLanguage(lang);
        renderSlide();
        showFeedback(lang === 'ES' ? 'Idioma cambiado a Español' : 'Language switched to English');
      });
    }

    if (searchGo) {
      searchGo.addEventListener('click', () => {
        const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
        if (q.includes('alloy') || q.includes('7075')) slideIndex = 1;
        else if (q.includes('summit') || q.includes('terrain')) slideIndex = Math.min(1, D.HERO_SLIDES.length - 1);
        else slideIndex = 0;
        menuOpen = false;
        if (menuPopover) menuPopover.classList.add('hidden');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
        renderSlide();
        showFeedback(q ? 'Filtered slider for "' + q + '"' : 'Showing all slides');
      });
    }

    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        menuOpen = !menuOpen;
        menuBtn.setAttribute('aria-expanded', String(menuOpen));
        if (menuPopover) menuPopover.classList.toggle('hidden', !menuOpen);
      });
    }

    document.addEventListener('click', (e) => {
      if (!menuOpen) return;
      if (
        (menuPopover && menuPopover.contains(e.target)) ||
        (menuBtn && menuBtn.contains(e.target))
      ) {
        return;
      }
      menuOpen = false;
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      if (menuPopover) menuPopover.classList.add('hidden');
    });

    document.querySelectorAll('[data-jump-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const href = btn.getAttribute('data-jump-target');
        menuOpen = false;
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
        if (menuPopover) menuPopover.classList.add('hidden');
        const target = href ? document.querySelector(href) : null;
        if (target) smoothScrollTo(target, { withGlassVeil: true });
      });
    });

    if (btn360) {
      btn360.addEventListener('click', () => {
        view360 = !view360;
        btn360.setAttribute('aria-pressed', String(view360));
        if (halo360) halo360.classList.toggle('hidden', !view360);
        if (ring360Svg) ring360Svg.classList.toggle('rotate-180', view360);
        renderSlide();
        showFeedback(view360 ? '360° product inspection active' : '360° inspection closed');
      });
    }

    const prevBtn = document.getElementById('slider-prev-btn');
    const nextBtn = document.getElementById('slider-next-btn');
    const calloutBtn = document.getElementById('slider-callout-btn');
    const exploreBtn = document.getElementById('slider-explore-btn');
    const headerDonarBtn = document.getElementById('header-donar-btn');

    if (prevBtn) prevBtn.addEventListener('click', () => stepSlide(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepSlide(1));
    if (calloutBtn) calloutBtn.addEventListener('click', () => stepSlide(1));
    if (exploreBtn) {
      exploreBtn.addEventListener('click', () => {
        const blogEl = document.getElementById('blog');
        if (blogEl) smoothScrollTo(blogEl);
      });
    }
    if (headerDonarBtn) {
      headerDonarBtn.addEventListener('click', () => openEnquiry('Donación directa desde header'));

      const headerEl = headerDonarBtn.closest('header');
      const heroCtaRow = document.querySelector('#header-slider .hero-cta-row');
      const syncDonarPlacement = () => {
        if (!headerEl || !heroCtaRow) return;
        const isMobile = window.innerWidth <= 767;
        if (isMobile && headerDonarBtn.parentElement !== heroCtaRow) {
          heroCtaRow.appendChild(headerDonarBtn);
        } else if (!isMobile && headerDonarBtn.parentElement !== headerEl) {
          headerEl.appendChild(headerDonarBtn);
        }
      };
      syncDonarPlacement();
      window.addEventListener('resize', debounce(syncDonarPlacement, 150));
    }

    const openVideo = () => videoModal && videoModal.classList.remove('hidden');
    const closeVideo = () => videoModal && videoModal.classList.add('hidden');
    if (videoBtn) videoBtn.addEventListener('click', openVideo);
    if (videoLabelBtn) videoLabelBtn.addEventListener('click', openVideo);
    videoCloseBtns.forEach((b) => b.addEventListener('click', closeVideo));
    if (videoEnquiryBtn) {
      videoEnquiryBtn.addEventListener('click', () => {
        closeVideo();
        openEnquiry();
      });
    }

    const sliderEl = document.getElementById('header-slider');
    if (sliderEl) {
      bindMobileTouchSwipe(
        sliderEl,
        {
          onNext: () => stepSlide(1),
          onPrev: () => stepSlide(-1),
        },
        { ignoreSelector: '#slider-menu-popover, input, textarea, select' },
      );
      sliderEl.addEventListener('mouseenter', () => {
        isHovered = true;
      });
      sliderEl.addEventListener('mouseleave', () => {
        isHovered = false;
      });
      if ('IntersectionObserver' in global) {
        const heroObs = new IntersectionObserver((entries) => {
          heroInView = entries.some((e) => e.isIntersecting);
        }, { threshold: 0.05 });
        heroObs.observe(sliderEl);
      }
    }

    renderSlide();
    startAutoplay();
  }

  /* -------------------- 2. CAMPAIGN POSTER -------------------- */
  function initCampaignPoster(openEnquiry) {
    const socialBtn = document.getElementById('poster-social-btn');
    const socialPopover = document.getElementById('poster-social-popover');
    const copySocialBtn = document.getElementById('poster-copy-social-btn');
    const basketBtn = document.getElementById('poster-basket-btn');
    const enqBtn = document.getElementById('poster-enq-btn');
    const phone1Btn = document.getElementById('poster-phone-1');
    const phone2Btn = document.getElementById('poster-phone-2');

    if (socialBtn && socialPopover) {
      socialBtn.addEventListener('click', () => {
        const isHidden = socialPopover.classList.toggle('hidden');
        socialBtn.setAttribute('aria-expanded', String(!isHidden));
      });
    }

    if (copySocialBtn) {
      copySocialBtn.addEventListener('click', () => {
        copyText('@' + D.SOCIAL_HANDLE, 'social handle', copySocialBtn, currentLang === 'ES' ? 'Copiar usuario' : 'Copy Handle');
      });
    }

    if (phone1Btn) {
      phone1Btn.addEventListener('click', () => {
        copyText(D.PHONE_NUMBERS[0].display, 'primary phone', phone1Btn, D.PHONE_NUMBERS[0].display);
      });
    }
    if (phone2Btn) {
      phone2Btn.addEventListener('click', () => {
        copyText(D.PHONE_NUMBERS[1].display, 'secondary phone', phone2Btn, D.PHONE_NUMBERS[1].display);
      });
    }

    [basketBtn, enqBtn].forEach((btn) => {
      if (btn) btn.addEventListener('click', openEnquiry);
    });
  }

  /* -------------------- 3. PHOTO GALLERY CAROUSEL -------------------- */
  function initGalleryCarousel() {
    let activeRegion = 'all';
    let activeIndex = 0;
    let lightboxItem = null;

    const stage = document.getElementById('gallery-carousel-stage');
    const captionTitle = document.getElementById('gallery-caption-title');
    const captionLocation = document.getElementById('gallery-caption-location');
    const captionCounter = document.getElementById('gallery-caption-counter');
    const prevBtn = document.getElementById('gallery-prev-btn');
    const nextBtn = document.getElementById('gallery-next-btn');
    const verMasBtn = document.getElementById('gallery-ver-mas-btn');

    const lightboxModal = document.getElementById('gallery-lightbox-modal');
    const collectionModal = document.getElementById('gallery-collection-modal');
    const collectionGrid = document.getElementById('gallery-collection-grid');

    const cardNodes = new Map();
    let lastRegion = activeRegion;

    function buildCardNode(item) {
      const btn = document.createElement('button');
      btn.type = 'button';

      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.alt;
      img.draggable = false;
      img.style.objectPosition = item.objectPosition || '50% 50%';
      btn.appendChild(img);

      const vignette = document.createElement('div');
      vignette.setAttribute('aria-hidden', 'true');
      vignette.className = 'pointer-events-none absolute inset-0 transition-opacity duration-500';
      btn.appendChild(vignette);

      let playBadge = null;
      if (item.hasVideo) {
        playBadge = document.createElement('span');
        playBadge.setAttribute('aria-hidden', 'true');
        playBadge.className =
          'pointer-events-none absolute right-[6.5%] bottom-[5%] flex items-center justify-center rounded-full bg-white/95 text-[#0E5B5D] shadow-[0_4px_12px_rgba(0,0,0,0.28)] transition-all duration-300 group-hover:scale-110';
        btn.appendChild(playBadge);
      }

      const meta = document.createElement('div');
      meta.className =
        'pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#09181A]/85 via-[#09181A]/35 to-transparent px-[5.5%] pt-[16%] pb-[5.5%] text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100';
      meta.innerHTML =
        '<p class="text-[1.08cqw] font-semibold uppercase tracking-[0.1em] text-[#F0A023]">' +
        item.regionLabel +
        '</p>' +
        '<p class="font-display-eden mt-[0.2cqw] text-[1.65cqw] font-bold leading-tight text-white">' +
        item.title +
        '</p>';
      btn.appendChild(meta);

      btn.addEventListener('click', () => {
        if (btn._slotOffset === 0) {
          openLightbox(btn._item);
        } else {
          stepGallery(btn._slotOffset);
        }
      });

      btn._refs = { img, vignette, playBadge, meta };
      return btn;
    }

    function getGalleryLayoutMode() {
      const w = window.innerWidth;
      if (w <= 767) return 'mobile';
      if (w <= 1023) return 'tablet';
      return 'desktop';
    }

    let lastLayoutMode = getGalleryLayoutMode();

    const RESPONSIVE_SLOTS = {
      tablet: {
        '-2': { left: '-20%', top: '22%', width: '26%', height: '56%', radius: '0.85rem' },
        '-1': { left: '-4%', top: '13%', width: '38%', height: '74%', radius: '1rem' },
        '0': { left: '24%', top: '4%', width: '52%', height: '92%', radius: '1.25rem' },
        '1': { left: '66%', top: '13%', width: '38%', height: '74%', radius: '1rem' },
        '2': { left: '94%', top: '22%', width: '26%', height: '56%', radius: '0.85rem' },
      },
      mobile: {
        '-2': { left: '-46%', top: '21%', width: '36%', height: '58%', radius: '0.8rem' },
        '-1': { left: '-32%', top: '12%', width: '52%', height: '76%', radius: '0.95rem' },
        '0': { left: '13%', top: '3%', width: '74%', height: '94%', radius: '1.15rem' },
        '1': { left: '80%', top: '12%', width: '52%', height: '76%', radius: '0.95rem' },
        '2': { left: '110%', top: '21%', width: '36%', height: '58%', radius: '0.8rem' },
      },
    };

    function updateCardSlot(btn, slot, item) {
      const isCenter = slot.offset === 0;
      const isFar = Math.abs(slot.offset) === 2;
      const mode = getGalleryLayoutMode();
      const responsiveRect = mode !== 'desktop' ? RESPONSIVE_SLOTS[mode][String(slot.offset)] : null;
      const pos = responsiveRect || D.toPercentRect(slot.rect, D.GALLERY_CANVAS);

      btn._slotOffset = slot.offset;
      btn._item = item;
      btn.setAttribute(
        'aria-label',
        isCenter
          ? 'Abrir vista ampliada de ' + item.title + ' (' + item.regionLabel + ')'
          : 'Centrar fotografía ' + item.title + ' (' + item.regionLabel + ')',
      );
      btn.style.left = pos.left;
      btn.style.top = pos.top;
      btn.style.width = pos.width;
      btn.style.height = pos.height;
      btn.style.zIndex = String(slot.zIndex);
      btn.style.borderRadius = responsiveRect ? responsiveRect.radius : slot.radiusCqw + 'cqw';
      btn.className =
        'group gallery-card-motion liquid-glass-card absolute overflow-hidden bg-[#F8F7F2] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E989B] focus-visible:outline-offset-2 ' +
        (isCenter ? ' hover:scale-[1.012]' : ' hover:brightness-[1.05]');

      const { img, vignette, playBadge, meta } = btn._refs;
      img.className =
        'h-full w-full object-cover transition-transform duration-700 ease-out ' +
        (isCenter ? 'group-hover:scale-[1.04]' : isFar ? 'brightness-[0.94]' : 'brightness-[0.98]');

      vignette.style.opacity = isCenter ? '0' : '1';
      vignette.style.background =
        slot.offset < 0
          ? 'linear-gradient(90deg, rgba(10,18,26,0.16) 0%, rgba(10,18,26,0.03) 65%, rgba(10,18,26,0.28) 100%)'
          : 'linear-gradient(270deg, rgba(10,18,26,0.16) 0%, rgba(10,18,26,0.03) 65%, rgba(10,18,26,0.28) 100%)';

      if (playBadge) {
        if (mode !== 'desktop') {
          playBadge.style.width = isCenter ? '2.75rem' : '2.1rem';
          playBadge.style.height = isCenter ? '2.75rem' : '2.1rem';
          playBadge.innerHTML =
            '<svg viewBox="0 0 24 24" fill="currentColor" style="width:' +
            (isCenter ? '1.1rem' : '0.85rem') +
            ';height:' +
            (isCenter ? '1.1rem' : '0.85rem') +
            ';transform:translateX(1px)"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
        } else {
          playBadge.style.width = isCenter ? '3.4cqw' : '2.7cqw';
          playBadge.style.height = isCenter ? '3.4cqw' : '2.7cqw';
          playBadge.innerHTML =
            '<svg viewBox="0 0 24 24" fill="currentColor" style="width:' +
            (isCenter ? '1.35cqw' : '1.05cqw') +
            ';height:' +
            (isCenter ? '1.35cqw' : '1.05cqw') +
            ';transform:translateX(0.08cqw)"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
        }
      }
      meta.style.display = isCenter ? '' : 'none';
    }

    function renderGallery(direction = 0) {
      const items = D.getGalleryItems(activeRegion);
      const safeActive = D.stepIndex(activeIndex, 0, items.length);
      const activeItem = items[safeActive] || items[0];

      if (captionTitle) captionTitle.textContent = activeItem.title;
      if (captionLocation) captionLocation.textContent = activeItem.location;
      if (captionCounter) {
        captionCounter.textContent =
          String(safeActive + 1).padStart(2, '0') + '/' + String(items.length).padStart(2, '0');
      }
      const capWrap = document.getElementById('gallery-caption-summary') || (captionTitle && captionTitle.parentElement);
      if (capWrap) {
        capWrap.classList.remove('gallery-caption-enter');
        void capWrap.offsetWidth;
        capWrap.classList.add('gallery-caption-enter');
      }

      // Update region tabs
      document.querySelectorAll('[data-region-tab]').forEach((tab) => {
        const isActive = tab.getAttribute('data-region-tab') === activeRegion;
        tab.setAttribute('aria-pressed', String(isActive));
        tab.classList.toggle('liquid-glass-btn--teal', isActive);
        tab.classList.toggle('!text-[#2C3A47]', !isActive);
      });

      const navDisabled = items.length <= 1;
      if (prevBtn) {
        prevBtn.disabled = navDisabled;
        prevBtn.setAttribute('aria-disabled', String(navDisabled));
      }
      if (nextBtn) {
        nextBtn.disabled = navDisabled;
        nextBtn.setAttribute('aria-disabled', String(navDisabled));
      }

      if (!stage) return;

      if (lastRegion !== activeRegion) {
        cardNodes.forEach((node) => node.remove());
        cardNodes.clear();
        stage.innerHTML = '';
        lastRegion = activeRegion;
      }

      const nextIds = new Set();
      D.CAROUSEL_SLOTS.forEach((slot) => {
        const itemIdx = D.stepIndex(safeActive, slot.offset, items.length);
        const item = items[itemIdx];
        nextIds.add(item.id);

        let btn = cardNodes.get(item.id);
        const isNew = !btn;
        if (isNew) {
          btn = buildCardNode(item);
          cardNodes.set(item.id, btn);
          stage.appendChild(btn);
        }

        updateCardSlot(btn, slot, item);

        if (isNew && direction !== 0) {
          const shift = direction > 0 ? '4cqw' : '-4cqw';
          btn.style.opacity = '0';
          btn.style.transform = 'translateX(' + shift + ') scale(0.92)';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              btn.style.opacity = '1';
              btn.style.transform = 'translateX(0) scale(1)';
            });
          });
        } else {
          btn.style.opacity = '1';
          btn.style.transform = '';
        }
      });

      cardNodes.forEach((node, id) => {
        if (!nextIds.has(id)) {
          cardNodes.delete(id);
          node.style.pointerEvents = 'none';
          node.style.zIndex = '5';
          node.style.opacity = '0';
          node.style.transform = 'scale(0.88)';
          setTimeout(() => {
            if (node.parentElement) node.remove();
          }, 520);
        }
      });
    }

    function setActiveGalleryArrow(dir) {
      if (prevBtn) {
        const activePrev = dir < 0;
        prevBtn.classList.toggle('liquid-glass-btn--teal', activePrev);
        prevBtn.classList.toggle('!text-[#182634]', !activePrev);
      }
      if (nextBtn) {
        const activeNext = dir > 0;
        nextBtn.classList.toggle('liquid-glass-btn--teal', activeNext);
        nextBtn.classList.toggle('!text-[#182634]', !activeNext);
      }
    }

    function stepGallery(delta) {
      const items = D.getGalleryItems(activeRegion);
      if (items.length <= 1) return;
      if (delta !== 0) setActiveGalleryArrow(delta);
      activeIndex = D.stepIndex(activeIndex, delta, items.length);
      renderGallery(delta);
      const curr = items[activeIndex];
      if (curr) showFeedback(curr.title + ' · ' + curr.regionLabel);
    }

    function openLightbox(item) {
      lightboxItem = item;
      if (!lightboxModal) return;
      document.getElementById('lightbox-img').src = item.image;
      document.getElementById('lightbox-img').alt = item.alt;
      document.getElementById('lightbox-img').style.objectPosition = item.objectPosition || '50% 50%';
      document.getElementById('lightbox-region').textContent = item.regionLabel;
      document.getElementById('lightbox-title').textContent = item.title;
      document.getElementById('lightbox-location').textContent = item.location;
      document.getElementById('lightbox-date').textContent = item.date;
      document.getElementById('lightbox-caption').textContent = item.caption;
      const vidBadge = document.getElementById('lightbox-video-badge');
      const vidDuration = document.getElementById('lightbox-video-duration');
      if (vidBadge) vidBadge.classList.toggle('hidden', !item.hasVideo);
      if (vidDuration && item.duration) vidDuration.textContent = item.duration;
      lightboxModal.classList.remove('hidden');
    }

    const lightboxSupportBtn = document.getElementById('lightbox-support-btn');
    if (lightboxSupportBtn) {
      lightboxSupportBtn.addEventListener('click', () => {
        if (lightboxModal) lightboxModal.classList.add('hidden');
        const causeTag = document.getElementById('causeTag');
        if (causeTag && lightboxItem) {
          causeTag.textContent =
            (currentLang === 'ES' ? 'Causa seleccionada: ' : 'Selected cause: ') +
            lightboxItem.title +
            ' (' +
            lightboxItem.regionLabel +
            ')';
          causeTag.hidden = false;
        }
        const donarSec = document.getElementById('donar');
        if (donarSec) smoothScrollTo(donarSec);
      });
    }

    function openCollection() {
      if (!collectionModal || !collectionGrid) return;
      const items = D.getGalleryItems(activeRegion);
      const regionMeta = D.GALLERY_REGIONS.find((r) => r.id === activeRegion) || D.GALLERY_REGIONS[0];
      document.getElementById('collection-region-label').textContent = 'Galería · ' + regionMeta.label;
      document.getElementById('collection-title').textContent = 'Colección Completa (' + items.length + ')';
      document.getElementById('collection-subtitle').textContent = regionMeta.subtitle;

      collectionGrid.innerHTML = '';
      items.forEach((item, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className =
          'group relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#101C22] text-left cursor-pointer shadow-md hover:shadow-xl transition-all';
        card.innerHTML =
          '<img src="' + item.image + '" alt="' + item.alt + '" style="object-position:' + (item.objectPosition || '50% 50%') + '" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />' +
          '<div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3">' +
          '<p class="text-[10px] font-semibold uppercase tracking-wider text-[#F0A023]">' + item.regionLabel + '</p>' +
          '<p class="text-xs font-bold text-white leading-snug">' + item.title + '</p>' +
          '</div>';
        card.addEventListener('click', () => {
          activeIndex = idx;
          renderGallery();
          collectionModal.classList.add('hidden');
          openLightbox(item);
        });
        collectionGrid.appendChild(card);
      });
      collectionModal.classList.remove('hidden');
    }

    document.querySelectorAll('[data-region-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeRegion = tab.getAttribute('data-region-tab') || 'all';
        activeIndex = 0;
        renderGallery();
        const meta = D.GALLERY_REGIONS.find((r) => r.id === activeRegion);
        if (meta) showFeedback('Galería filtrada: ' + meta.label);
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => stepGallery(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepGallery(1));
    if (verMasBtn) verMasBtn.addEventListener('click', openCollection);

    document.querySelectorAll('[data-close-lightbox]').forEach((b) =>
      b.addEventListener('click', () => lightboxModal && lightboxModal.classList.add('hidden')),
    );
    document.querySelectorAll('[data-close-collection]').forEach((b) =>
      b.addEventListener('click', () => collectionModal && collectionModal.classList.add('hidden')),
    );

    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');
    if (lbPrev) {
      lbPrev.addEventListener('click', () => {
        if (!lightboxItem) return;
        const items = D.getGalleryItems(activeRegion);
        const curr = items.findIndex((i) => i.id === lightboxItem.id);
        activeIndex = D.stepIndex(curr < 0 ? 0 : curr, -1, items.length);
        renderGallery();
        openLightbox(items[activeIndex]);
      });
    }
    if (lbNext) {
      lbNext.addEventListener('click', () => {
        if (!lightboxItem) return;
        const items = D.getGalleryItems(activeRegion);
        const curr = items.findIndex((i) => i.id === lightboxItem.id);
        activeIndex = D.stepIndex(curr < 0 ? 0 : curr, 1, items.length);
        renderGallery();
        openLightbox(items[activeIndex]);
      });
    }

    if (stage) {
      stage.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepGallery(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepGallery(-1);
        }
      });
    }

    bindMobileTouchSwipe(stage, {
      onNext: () => stepGallery(1),
      onPrev: () => stepGallery(-1),
    });
    if (lightboxModal) {
      bindMobileTouchSwipe(lightboxModal, {
        onNext: () => lbNext && lbNext.click(),
        onPrev: () => lbPrev && lbPrev.click(),
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (lightboxModal) lightboxModal.classList.add('hidden');
        if (collectionModal) collectionModal.classList.add('hidden');
      }
    });

    window.addEventListener('resize', debounce(() => {
      const nextMode = getGalleryLayoutMode();
      if (nextMode !== lastLayoutMode) {
        lastLayoutMode = nextMode;
        renderGallery();
      }
    }, 150));

    renderGallery();
  }

  /* -------------------- 4. EDITORIAL & FOOTER -------------------- */
  function initEditorialFooter(openEnquiry) {
    let selectedContinent = 'africa';
    const captionEl = document.getElementById('footer-trait-caption');
    const namesEl = document.getElementById('footer-missionary-names');
    const locEl = document.getElementById('footer-missionary-location');
    const bioEl = document.getElementById('footer-missionary-bio');
    const phoneBtn = document.getElementById('footer-showcase-phone-btn');

    const CONTINENTS = {
      africa: {
        names: 'Samuel & Grace Mensah',
        location: 'Monrovia, Liberia · África',
        bio: 'Plantación de iglesias, discipulado familiar y acompañamiento comunitario llevando esperanza real a familias en Liberia y África Occidental.',
        caption: 'Presencia activa en Liberia, Kenia, Ghana y África Occidental.',
      },
      latam: {
        names: 'Mateo & Camila Paredes',
        location: 'Chile, Perú & Bolivia · Latinoamérica',
        bio: 'OCC Chile, comedores solidarios, tutorías escolares y formación de jóvenes líderes en comunidades vulnerables de la región andina.',
        caption: 'Presencia activa en Chile, Perú, Bolivia y Guatemala.',
      },
      oriente: {
        names: 'David & Miriam Haddad',
        location: 'Líbano, Jordania & Asia · Oriente',
        bio: 'Evangelización, discipulado bíblico y fortalecimiento de iglesias locales llevando la Palabra de Dios a familias en Líbano, Jordania y Nepal.',
        caption: 'Presencia activa en Líbano, Jordania, India y Nepal.',
      },
    };

    function syncContinents() {
      const data = CONTINENTS[selectedContinent] || CONTINENTS.africa;
      if (namesEl) namesEl.textContent = data.names;
      if (locEl) {
        const span = locEl.querySelector('span');
        if (span) span.textContent = data.location;
      }
      if (bioEl) bioEl.textContent = data.bio;
      if (captionEl) captionEl.textContent = data.caption;

      document.querySelectorAll('[data-continent-id]').forEach((btn) => {
        const id = btn.getAttribute('data-continent-id');
        const isSelected = id === selectedContinent;

        btn.classList.remove(
          'liquid-glass-btn--crimson-gold',
          'liquid-glass-btn--teal',
          'liquid-glass-btn--teal-bright',
          '!text-[#2C3A47]',
        );
        if (isSelected) {
          btn.classList.add('liquid-glass-btn--crimson-gold', 'liquid-glass-btn--active');
        } else {
          btn.classList.add('liquid-glass-btn--teal');
          btn.classList.remove('liquid-glass-btn--active');
        }
        btn.setAttribute('aria-pressed', String(isSelected));
        btn.setAttribute('aria-selected', String(isSelected));
      });
    }

    document.querySelectorAll('[data-continent-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedContinent = btn.getAttribute('data-continent-id') || 'africa';
        syncContinents();
        const data = CONTINENTS[selectedContinent];
        if (data) showFeedback(data.names + ' · ' + data.location);
      });
    });

    syncContinents();

    if (phoneBtn) {
      phoneBtn.addEventListener('click', () => {
        copyText(D.FOOTER_SHOWCASE_PHONE, 'hotline', phoneBtn, D.FOOTER_SHOWCASE_PHONE);
      });
    }

    document.querySelectorAll('[data-footer-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-footer-action');
        const label = btn.getAttribute('data-footer-label') || '';
        const copyVal = btn.getAttribute('data-copy-value') || '';
        const targetSel = btn.getAttribute('data-footer-target') || '';
        const region = btn.getAttribute('data-footer-region') || '';

        if (action === 'scroll' && targetSel) {
          if (region) {
            const filterBtn = document.querySelector('#causeFilters button[data-region="' + region + '"]');
            if (filterBtn) filterBtn.click();
          }
          const targetEl = document.querySelector(targetSel);
          if (targetEl) smoothScrollTo(targetEl);
        } else if (action === 'copy' && copyVal) {
          copyText(copyVal, label, btn, label);
        } else if (action === 'enquiry') {
          openEnquiry(label);
        } else {
          showFeedback('Selected ' + label);
        }
      });
    });

    document.querySelectorAll('[data-social-name]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showFeedback('Opened ' + btn.getAttribute('data-social-name') + ' profile');
      });
    });

    syncContinents();
  }

  /* -------------------- 5. ENQUIRY MODAL -------------------- */
  function initEnquiryModal() {
    const modal = document.getElementById('enquiry-modal');
    const formEl = document.getElementById('enquiry-form');
    const successEl = document.getElementById('enquiry-success');
    const nameInput = document.getElementById('enquiry-name');
    const contactInput = document.getElementById('enquiry-contact');
    const notesInput = document.getElementById('enquiry-notes');
    const errName = document.getElementById('enquiry-error-name');
    const errContact = document.getElementById('enquiry-error-contact');
    const errNotes = document.getElementById('enquiry-error-notes');
    const tierDetailEl = document.getElementById('enquiry-tier-detail');

    let selectedTier = 'family-weekly';

    function syncTierButtons() {
      document.querySelectorAll('[data-basket-tier]').forEach((btn) => {
        const id = btn.getAttribute('data-basket-tier');
        const isActive = id === selectedTier;
        btn.classList.toggle('liquid-glass-btn--gold', isActive);
        btn.classList.toggle('liquid-glass-btn--active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
        const spec = D.BASKET_TIERS.find((t) => t.id === id);
        const span = btn.querySelector('span');
        if (spec && span) span.textContent = spec.label[currentLang] || spec.label.ES;
      });
      const tier = D.BASKET_TIERS.find((t) => t.id === selectedTier);
      if (tierDetailEl && tier) tierDetailEl.textContent = tier.detail[currentLang] || tier.detail.ES;
    }

    languageListeners.push(syncTierButtons);

    function open(prefillNote) {
      if (typeof prefillNote === 'string' && notesInput) {
        notesInput.value = prefillNote;
      }
      if (modal) modal.classList.remove('hidden');
      if (nameInput) nameInput.focus();
    }

    function closeAndReset() {
      if (modal) modal.classList.add('hidden');
      if (formEl) {
        formEl.reset();
        formEl.classList.remove('hidden');
      }
      if (successEl) successEl.classList.add('hidden');
      if (errName) errName.classList.add('hidden');
      if (errContact) errContact.classList.add('hidden');
      if (errNotes) errNotes.classList.add('hidden');
      selectedTier = 'family-weekly';
      syncTierButtons();
    }

    document.querySelectorAll('[data-basket-tier]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTier = btn.getAttribute('data-basket-tier') || 'family-weekly';
        syncTierButtons();
      });
    });

    document.querySelectorAll('[data-close-enquiry]').forEach((btn) => {
      btn.addEventListener('click', closeAndReset);
    });

    if (formEl) {
      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = {
          fullName: nameInput ? nameInput.value : '',
          contact: contactInput ? contactInput.value : '',
          basketTier: selectedTier,
          notes: notesInput ? notesInput.value : '',
        };
        const res = D.validateEnquiry(input);
        if (errName) {
          errName.textContent = res.errors.fullName || '';
          errName.classList.toggle('hidden', !res.errors.fullName);
        }
        if (errContact) {
          errContact.textContent = res.errors.contact || '';
          errContact.classList.toggle('hidden', !res.errors.contact);
        }
        if (errNotes) {
          errNotes.textContent = res.errors.notes || '';
          errNotes.classList.toggle('hidden', !res.errors.notes);
        }
        if (!res.valid) return;

        const ref = 'TOE-' + String(1042 + input.fullName.trim().length * 17).slice(-4);
        const tierLabel = (D.BASKET_TIERS.find((t) => t.id === selectedTier) || {});
        const tierName = (tierLabel.label && (tierLabel.label[currentLang] || tierLabel.label.ES)) || '';
        document.getElementById('enquiry-success-name').textContent = input.fullName.trim();
        document.getElementById('enquiry-success-contact').textContent = input.contact.trim();
        document.getElementById('enquiry-success-ref').textContent = 'Ref. ' + ref + ' · ' + tierName;

        formEl.classList.add('hidden');
        if (successEl) successEl.classList.remove('hidden');
      });
    }

    syncTierButtons();
    return { open, closeAndReset };
  }

  /* -------------------- 2.5 CAUSES & PROGRAMS -------------------- */
  function initCausesSection(openEnquiry) {
    const filterBtns = document.querySelectorAll('#causeFilters button[data-region]');
    const causeCards = document.querySelectorAll('#causesGrid .cause-card[data-region]');
    const sumCount = document.getElementById('cause-sum-count');
    const sumRaised = document.getElementById('cause-sum-raised');
    const sumGoal = document.getElementById('cause-sum-goal');
    const sumPct = document.getElementById('cause-sum-pct');

    const regionTotals = {
      all: { count: 4, raised: 125000, goal: 190000 },
      oriente: { count: 1, raised: 36000, goal: 50000 },
      africa: { count: 2, raised: 47000, goal: 90000 },
      latam: { count: 1, raised: 42000, goal: 50000 },
    };

    function updateRegionSummary(region) {
      const data = regionTotals[region] || regionTotals.all;
      const pct = Math.round((data.raised / data.goal) * 100);
      if (sumCount) sumCount.textContent = String(data.count);
      if (sumRaised) sumRaised.textContent = '$' + data.raised.toLocaleString('es-CL');
      if (sumGoal) sumGoal.textContent = '$' + data.goal.toLocaleString('es-CL');
      if (sumPct) sumPct.textContent = pct + '%';
      const sumBar = document.getElementById('cause-sum-bar');
      if (sumBar) sumBar.style.width = pct + '%';
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const region = btn.getAttribute('data-region') || 'all';
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('liquid-glass-btn--teal', active);
          b.classList.toggle('!text-[#2C3A47]', !active);
          b.setAttribute('aria-selected', String(active));
        });
        causeCards.forEach((card) => {
          const match = region === 'all' || card.getAttribute('data-region') === region;
          card.classList.toggle('hidden', !match);
        });
        updateRegionSummary(region);
        showFeedback('Causas filtradas: ' + btn.textContent.trim());
      });
    });
    updateRegionSummary('all');

    document.querySelectorAll('[data-cause]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cause = btn.getAttribute('data-cause') || '';
        const causeTag = document.getElementById('causeTag');
        if (causeTag && cause) {
          causeTag.textContent = (currentLang === 'ES' ? 'Causa seleccionada: ' : 'Selected cause: ') + cause;
          causeTag.hidden = false;
        }
        const donarSec = document.getElementById('donar');
        if (donarSec) {
          smoothScrollTo(donarSec);
        } else {
          openEnquiry('Causa seleccionada: ' + cause);
        }
      });
    });
  }

  /* -------------------- 2.8 DONATE SECTION -------------------- */
  function initDonateSection() {
    const amountInput = document.getElementById('amount');
    const chips = document.querySelectorAll('#chips button[data-v]');
    const impactText = document.getElementById('impactLiveText');
    const donForm = document.getElementById('donForm');
    const donFormWrap = document.getElementById('dform');
    const donThanks = document.getElementById('dthanks');
    const donErr = document.getElementById('derr');
    const nameInput = document.getElementById('dname');
    const emailInput = document.getElementById('demail');
    const tyTitle = document.getElementById('tyTitle');
    const tyText = document.getElementById('tyText');
    const againBtn = document.getElementById('again');
    const freqBtns = document.querySelectorAll('.donate-freq-btn[data-freq]');
    const freqBadge = document.getElementById('donate-freq-badge');
    const currencyCombo = document.getElementById('donate-currency-combo');
    const currencyBtn = document.getElementById('donate-currency-btn');
    const currencyLabel = document.getElementById('donate-currency-label');
    const currencySymbol = document.getElementById('donate-currency-symbol');
    const currencyList = document.getElementById('donate-currency-list');
    const currencyOpts = document.querySelectorAll('[data-currency-opt]');
    let frequency = 'once';

    const CURRENCIES = {
      CLP: {
        code: 'CLP',
        symbol: '$',
        min: 1000,
        rateToCLP: 1,
        defaultAmount: 100000,
        presets: [
          { v: 10000, label: '$10 mil' },
          { v: 25000, label: '$25 mil' },
          { v: 50000, label: '$50 mil' },
          { v: 100000, label: '$100 mil' },
        ],
      },
      US: {
        code: 'US',
        symbol: 'US$',
        min: 1,
        rateToCLP: 950,
        defaultAmount: 100,
        presets: [
          { v: 10, label: 'US$10' },
          { v: 25, label: 'US$25' },
          { v: 50, label: 'US$50' },
          { v: 100, label: 'US$100' },
        ],
      },
      EURO: {
        code: 'EURO',
        symbol: '€',
        min: 1,
        rateToCLP: 1030,
        defaultAmount: 100,
        presets: [
          { v: 10, label: '€10' },
          { v: 25, label: '€25' },
          { v: 50, label: '€50' },
          { v: 100, label: '€100' },
        ],
      },
    };
    let currentCurrency = CURRENCIES.CLP;

    function closeCurrencyMenu() {
      if (!currencyList || !currencyBtn || !currencyCombo) return;
      currencyList.hidden = true;
      currencyBtn.setAttribute('aria-expanded', 'false');
      currencyCombo.classList.remove('is-open');
    }

    function openCurrencyMenu() {
      if (!currencyList || !currencyBtn || !currencyCombo) return;
      currencyList.hidden = false;
      currencyBtn.setAttribute('aria-expanded', 'true');
      currencyCombo.classList.add('is-open');
    }

    function selectCurrency(code) {
      const cfg = CURRENCIES[code] || CURRENCIES.CLP;
      currentCurrency = cfg;
      if (currencyLabel) currencyLabel.textContent = cfg.code;
      if (currencySymbol) currencySymbol.textContent = cfg.symbol;
      currencyOpts.forEach((opt) => {
        const active = opt.getAttribute('data-currency-opt') === cfg.code;
        opt.classList.toggle('is-active', active);
        opt.setAttribute('aria-selected', String(active));
      });
      const presetChips = Array.from(chips).filter((c) => c.getAttribute('data-v') !== 'custom');
      presetChips.forEach((chip, idx) => {
        const p = cfg.presets[idx];
        if (!p) return;
        chip.setAttribute('data-v', String(p.v));
        const span = chip.querySelector('span');
        if (span) span.textContent = p.label;
      });
      closeCurrencyMenu();
      setAmount(cfg.defaultAmount);
    }

    if (currencyBtn) {
      currencyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (currencyList && currencyList.hidden) openCurrencyMenu();
        else closeCurrencyMenu();
      });
    }

    currencyOpts.forEach((opt) => {
      const pick = () => selectCurrency(opt.getAttribute('data-currency-opt'));
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        pick();
      });
      opt.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pick();
        } else if (e.key === 'Escape') {
          closeCurrencyMenu();
          if (currencyBtn) currencyBtn.focus();
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (currencyCombo && !currencyCombo.contains(e.target)) closeCurrencyMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && currencyList && !currencyList.hidden) {
        closeCurrencyMenu();
        if (currencyBtn) currencyBtn.focus();
      }
    });

    freqBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        frequency = btn.getAttribute('data-freq') === 'monthly' ? 'monthly' : 'once';
        freqBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        if (freqBadge) freqBadge.classList.toggle('hidden', frequency !== 'monthly');
        updateImpact(parseCLP(amountInput ? amountInput.value : '0'));
      });
    });

    function formatCLP(val) {
      return Math.round(Number(val) || 0).toLocaleString('es-CL');
    }

    function parseCLP(raw) {
      const digits = String(raw || '').replace(/[^\d]/g, '');
      return digits ? parseInt(digits, 10) : 0;
    }

    function updateImpact(val) {
      if (!impactText) return;
      const n = Number(val);
      const isEn = currentLang === 'EN';
      const cfg = currentCurrency;
      if (!n || n < cfg.min) {
        impactText.textContent = isEn
          ? 'Enter an amount in ' + cfg.code + ' to see the concrete impact of your gift.'
          : 'Ingresa un monto en ' + cfg.code + ' para conocer el impacto concreto de tu aporte.';
        return;
      }
      const amt = '<strong class="text-[#F0A023]">' + cfg.symbol + formatCLP(n) + ' ' + cfg.code + '</strong>';
      const monthlySuffix =
        frequency === 'monthly'
          ? isEn
            ? ' <span class="text-[#0E5B5D] font-semibold">(×12 mo = ' + cfg.symbol + formatCLP(n * 12) + ' ' + cfg.code + '/yr)</span>'
            : ' <span class="text-[#0E5B5D] font-semibold">(×12 meses = ' + cfg.symbol + formatCLP(n * 12) + ' ' + cfg.code + '/año)</span>'
          : '';
      const clpEq = n * cfg.rateToCLP;
      if (clpEq < 25000) {
        impactText.innerHTML = (isEn
          ? 'With ' + amt + ' you provide school supplies and reading materials for 1 student.'
          : 'Con ' + amt + ' entregas útiles escolares y material de lectura para un estudiante.') + monthlySuffix;
      } else if (clpEq < 50000) {
        impactText.innerHTML = (isEn
          ? 'With ' + amt + ' you secure clean water and hygiene kits for 5 children for a month.'
          : 'Con ' + amt + ' aseguras agua limpia y kits de higiene escolar para 5 niños durante un mes.') + monthlySuffix;
      } else if (clpEq < 100000) {
        impactText.innerHTML = (isEn
          ? 'With ' + amt + ' you support missionary outreach, Bibles, and discipleship for 1 family.'
          : 'Con ' + amt + ' sostienes el envío de misioneros, Biblias y discipulado en terreno.') + monthlySuffix;
      } else if (clpEq < 250000) {
        impactText.innerHTML = (isEn
          ? 'With ' + amt + ' you equip local pastors and strengthen 4 house churches in the field.'
          : 'Con ' + amt + ' equipas a pastores locales y fortaleces 4 congregaciones en terreno.') + monthlySuffix;
      } else {
        impactText.innerHTML = (isEn
          ? 'With ' + amt + ' you nourish and mentor over 40 children for an entire month.'
          : 'Con ' + amt + ' alimentas y acompañas educativamente a más de 40 niños durante todo un mes.') + monthlySuffix;
      }
    }

    function setAmount(val) {
      if (!amountInput) return;
      const num = parseCLP(val);
      amountInput.value = formatCLP(num);
      let matched = false;
      chips.forEach((chip) => {
        const isMatch = chip.getAttribute('data-v') === String(num);
        if (isMatch) matched = true;
        chip.classList.toggle('liquid-glass-btn--teal', isMatch);
        chip.classList.toggle('!text-[#2C3A47]', !isMatch);
      });
      if (!matched) {
        chips.forEach((chip) => {
          const isCustom = chip.getAttribute('data-v') === 'custom';
          chip.classList.toggle('liquid-glass-btn--teal', isCustom);
          chip.classList.toggle('!text-[#2C3A47]', !isCustom);
        });
      }
      updateImpact(num);
    }

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const v = chip.getAttribute('data-v');
        if (v === 'custom') {
          chips.forEach((c) => {
            const isSelf = c === chip;
            c.classList.toggle('liquid-glass-btn--teal', isSelf);
            c.classList.toggle('!text-[#2C3A47]', !isSelf);
          });
          if (amountInput) {
            amountInput.value = '';
            amountInput.focus();
            updateImpact(0);
          }
        } else if (v) {
          setAmount(v);
        }
      });
    });

    if (amountInput) {
      amountInput.addEventListener('input', () => {
        const num = parseCLP(amountInput.value);
        updateImpact(num);
      });
      amountInput.addEventListener('blur', () => {
        const num = parseCLP(amountInput.value);
        if (num > 0) amountInput.value = formatCLP(num);
      });
    }

    if (donForm) {
      donForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const amt = parseCLP(amountInput ? amountInput.value : '0');
        const name = nameInput ? nameInput.value.trim() : '';
        const email = emailInput ? emailInput.value.trim() : '';
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
        const cfg = currentCurrency;

        if (!Number.isFinite(amt) || amt < cfg.min) {
          if (donErr) {
            const minFmt = cfg.symbol + formatCLP(cfg.min) + ' ' + cfg.code;
            donErr.textContent = currentLang === 'EN'
              ? 'Enter a valid amount (' + minFmt + ' or more).'
              : 'Ingresa un monto válido (mínimo ' + minFmt + ').';
          }
          return;
        }
        if (name.length < 2) {
          if (donErr) donErr.textContent = currentLang === 'EN' ? 'Please enter your full name.' : 'Ingresa tu nombre completo.';
          return;
        }
        if (!emailOk) {
          if (donErr) donErr.textContent = currentLang === 'EN' ? 'Please enter a valid email address.' : 'Ingresa un correo electrónico válido.';
          return;
        }

        if (donErr) donErr.textContent = '';
        if (tyTitle) tyTitle.textContent = (currentLang === 'EN' ? 'Thank you, ' : '¡Gracias, ') + name + '!';
        if (tyText) {
          const freqLabel =
            frequency === 'monthly'
              ? currentLang === 'EN'
                ? 'monthly '
                : 'mensual '
              : '';
          const amtFmt = cfg.symbol + formatCLP(amt) + ' ' + cfg.code;
          tyText.textContent =
            currentLang === 'EN'
              ? 'Your ' + freqLabel + 'test gift of ' + amtFmt + ' has been registered. Receipt sent to ' + email + '.'
              : 'Tu aporte ' + freqLabel + 'de prueba por ' + amtFmt + ' fue registrado. Enviamos el comprobante a ' + email + '.';
        }
        if (donFormWrap) donFormWrap.hidden = true;
        if (donThanks) donThanks.hidden = false;
      });
    }

    if (againBtn) {
      againBtn.addEventListener('click', () => {
        if (donThanks) donThanks.hidden = true;
        if (donFormWrap) donFormWrap.hidden = false;
        if (donForm) donForm.reset();
        setAmount(currentCurrency.defaultAmount);
      });
    }

    languageListeners.push(() => {
      const num = parseCLP(amountInput ? amountInput.value : String(currentCurrency.defaultAmount));
      updateImpact(num || currentCurrency.defaultAmount);
    });
    updateImpact(currentCurrency.defaultAmount);
  }

  /* -------------------- 6. FLOATING CHATBOT ASSISTANT -------------------- */
  function initFloatingChatbot(openEnquiry) {
    const toggleBtn = document.getElementById('chatbot-toggle-btn');
    const closeBtn = document.getElementById('chatbot-close-btn');
    const panel = document.getElementById('chatbot-panel');
    const messagesEl = document.getElementById('chatbot-messages');
    const formEl = document.getElementById('chatbot-form');
    const inputEl = document.getElementById('chatbot-input');

    function setOpen(open) {
      if (!panel || !toggleBtn) return;
      panel.classList.toggle('hidden', !open);
      toggleBtn.setAttribute('aria-expanded', String(open));
      if (open && inputEl) inputEl.focus();
    }

    function appendMessage(text, isUser) {
      if (!messagesEl) return;
      const bubble = document.createElement('div');
      bubble.className = isUser
        ? 'ml-auto max-w-[85%] rounded-xl rounded-tr-sm bg-gradient-to-r from-[#0E5B5D] to-[#147477] px-3.5 py-2 text-white leading-relaxed shadow-[0_6px_14px_-6px_rgba(14,91,93,0.45)]'
        : 'max-w-[92%] rounded-xl rounded-tl-sm border border-[#0E5B5D]/12 bg-white/90 px-3.5 py-2.5 leading-relaxed text-[#2C3A47] shadow-[0_4px_12px_-6px_rgba(14,91,93,0.18)]';
      bubble.textContent = text;
      messagesEl.appendChild(bubble);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function handleQuery(raw) {
      const q = (raw || '').trim();
      if (!q) return;
      appendMessage(q, true);
      const lower = q.toLowerCase();

      if (lower.includes('donar') || lower.includes('donate') || lower.includes('aportar')) {
        appendMessage(
          currentLang === 'ES'
            ? 'Puedes donar directamente desde el formulario de apoyo. Abriendo opciones...'
            : 'You can donate directly via our support form. Opening options...',
          false,
        );
        setTimeout(() => openEnquiry('Consulta desde Asistente'), 450);
      } else if (lower.includes('áfrica') || lower.includes('africa') || lower.includes('latam') || lower.includes('oriente') || lower.includes('causa')) {
        const causas = document.getElementById('causas');
        if (causas) smoothScrollTo(causas);
        appendMessage(
          currentLang === 'ES'
            ? 'Te llevé a la sección Causas Urgentes, donde puedes filtrar por región.'
            : 'Taking you to Urgent Causes, where you can filter by region.',
          false,
        );
      } else if (lower.includes('galer') || lower.includes('foto') || lower.includes('video')) {
        const gallery = document.getElementById('gallery-section');
        if (gallery) smoothScrollTo(gallery);
        appendMessage(
          currentLang === 'ES'
            ? 'Aquí está nuestro Diario Visual con fotografías y videos en terreno.'
            : 'Here is our Visual Journal with field photos and videos.',
          false,
        );
      } else {
        appendMessage(
          currentLang === 'ES'
            ? 'Estoy listo para ayudarte a buscar causas, donar o navegar a la galería. Prueba preguntar por "causas", "donar" o "galería".'
            : 'I can help you find causes, donate, or jump to the gallery. Try asking for "causes", "donate", or "gallery".',
          false,
        );
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const isHidden = panel ? panel.classList.contains('hidden') : true;
        setOpen(isHidden);
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));

    document.querySelectorAll('[data-chat-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleQuery(btn.getAttribute('data-chat-prompt'));
      });
    });

    if (formEl && inputEl) {
      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = inputEl.value;
        inputEl.value = '';
        handleQuery(val);
      });
    }
  }

  /* -------------------- BLOG / CRÓNICAS READER -------------------- */
  function initBlogReader() {
    const modal = document.getElementById('blog-reader-modal');
    if (!modal) return;
    const regionEl = document.getElementById('blog-modal-region');
    const dateEl = document.getElementById('blog-modal-date');
    const titleEl = document.getElementById('blog-modal-title');
    const imgEl = document.getElementById('blog-modal-img');
    const bodyEl = document.getElementById('blog-modal-body');
    const prevBtn = document.getElementById('blog-modal-prev');
    const nextBtn = document.getElementById('blog-modal-next');
    const counterEl = document.getElementById('blog-modal-counter');
    const thumbsEl = document.getElementById('blog-modal-thumbs');
    const modalCard = modal.querySelector('.liquid-glass-card');
    const modalScroll = modal.querySelector('.blog-modal-scroll');
    let activeImages = [];
    let activeImageIndex = 0;

    const syncModalWidth = () => {
      if (!modalCard || !imgEl || modal.classList.contains('hidden')) return;
      const viewportMax = Math.max(280, window.innerWidth - 32);
      if (activeImages.length > 1) {
        modalCard.style.width = Math.min(580, viewportMax) + 'px';
        return;
      }
      const minCard = Math.min(360, viewportMax);
      const maxCard = Math.min(760, viewportMax);
      const nw = imgEl.naturalWidth;
      const nh = imgEl.naturalHeight;
      if (!nw || !nh) {
        modalCard.style.width = Math.min(540, viewportMax) + 'px';
        return;
      }
      const csScroll = modalScroll ? getComputedStyle(modalScroll) : null;
      const padX = csScroll
        ? (parseFloat(csScroll.paddingLeft) || 0) +
          (parseFloat(csScroll.paddingRight) || 0) +
          (parseFloat(csScroll.marginLeft) || 0) +
          (parseFloat(csScroll.marginRight) || 0)
        : 74;
      const csCard = getComputedStyle(modalCard);
      const borderX = (parseFloat(csCard.borderLeftWidth) || 0) + (parseFloat(csCard.borderRightWidth) || 0);
      const chromeX = Math.ceil(padX + borderX);
      const maxImgH = window.innerHeight * 0.48;
      const maxImgW = Math.max(200, maxCard - chromeX);
      const scale = Math.min(1, maxImgH / nh, maxImgW / nw);
      const renderedImgW = Math.round(nw * scale);
      const targetCardW = Math.max(minCard, Math.min(maxCard, renderedImgW + chromeX));
      modalCard.style.width = targetCardW + 'px';
    };

    if (imgEl) imgEl.addEventListener('load', syncModalWidth);
    window.addEventListener('resize', syncModalWidth);

    const stories = {
      b1: {
        region: 'Latinoamérica',
        datetime: '2026-01-08',
        date: '8 de enero, 2026',
        title: 'Programa de liderazgo juvenil inspira a una nueva generación',
        img: './img/real/program-edu-latam.webp',
        body: 'Cuarenta jóvenes de cinco comunas completaron seis meses de mentoría en gestión comunitaria y lanzaron bibliotecas barriales junto a huertos urbanos autogestionados. Hoy acompañan a más de 180 niños con apoyo escolar y alimentación saludable cada semana.',
      },
      b2: {
        region: 'África',
        datetime: '2026-02-22',
        date: '22 de febrero, 2026',
        title: 'Comedores solidarios: 12.000 raciones servidas este trimestre',
        img: './img/real/africa-mali-food.webp',
        body: 'Gracias al trabajo coordinado de 150 voluntarios y pequeños agricultores locales, garantizamos desayunos y almuerzos nutritivos diarios en seis escuelas rurales. La asistencia escolar aumentó un 34% y se fortaleció la economía de 28 familias productoras.',
      },
      b3: {
        region: 'Oriente',
        datetime: '2026-03-15',
        date: '15 de marzo, 2026',
        title: 'Iglesias locales que multiplican el Evangelio en zonas rurales',
        img: './img/real/oriente-yemen-clinic.webp',
        body: 'Nuevos obreros capacitados comenzaron recorridos quincenales por comunidades aisladas, proyectando discipular y acompañar a más de 3.000 familias durante 2026 con Escrituras y formación pastoral.',
      },
      b4: {
        region: 'Cuba',
        datetime: '2026-12-18',
        date: '18 de diciembre, 2026',
        title: '15 nuevos bautismos de fe junto al pastor Juan',
        img: './img/real/cronica-bautismos-pastor-juan-portada.webp',
        images: [
          {
            src: './img/real/cronica-bautismos-pastor-juan-portada.webp',
            alt: 'Pastor Juan y su esposa en la iglesia donde se realizaron los bautismos',
          },
          {
            src: './img/real/cronica-bautismos-pastor-juan-1.webp',
            alt: 'Preparación para el bautismo en un tambor junto al pastor Juan',
          },
          {
            src: './img/real/cronica-bautismos-pastor-juan-2.webp',
            alt: 'Pastor Juan realizando el bautismo por inmersión en el tambor',
          },
        ],
        body: 'En una iglesia, el pastor Juan realizó bautismos en un tambor porque no había agua corriente. 15 nuevas personas se bautizaron, recibieron a Cristo y participan activamente de la iglesia del Señor.',
      },
      b5: {
        region: 'Cuba',
        datetime: '2026-12-18',
        date: '18 de diciembre, 2026',
        title: 'Nuevos misioneros y 2 pozos de Samaria',
        img: './img/real/cronica-cuba-manzanillo-1.webp',
        images: [
          {
            src: './img/real/cronica-cuba-manzanillo-1.webp',
            alt: 'Bautismos en el mar durante el viaje reciente a Manzanillo, Cuba oriental',
          },
          {
            src: './img/real/cronica-cuba-manzanillo-2.webp',
            alt: 'Hermanos y nuevos creyentes reunidos en la costa de Manzanillo, Cuba',
          },
        ],
        body: 'Dos nuevos misioneros se suman en Manzanillo, Cuba oriental. Juan y Meyker se suman a otros 28 misioneros, para un total de 30. En un lugar donde hay luz eléctrica cada 3 horas y es muy difícil acceder al agua, levantaron 2 pozos de Samaria. Hoy la iglesia, los hermanos y los vecinos tienen agua fresca que van a buscar a la iglesia, y el agua se da libremente a quien la necesite, lo que ayuda a ganar almas.',
      },
      b6: {
        region: 'Chile · Ministerio Carcelario',
        datetime: '2026-12-18',
        date: '18 de diciembre, 2026',
        title: 'Carta de Mayker — Ministerio Carcelario: "De muerte a vida"',
        img: './img/real/cronica-ministerio-carcelario-santiago-1.webp',
        images: [
          {
            src: './img/real/cronica-ministerio-carcelario-santiago-1.webp',
            alt: 'Equipo de capellanes del Ministerio Carcelario en Santiago de Chile',
          },
          {
            src: './img/real/cronica-ministerio-carcelario-santiago-2.webp',
            alt: 'Capellanes listos para visitar y predicar en la cárcel de Santiago de Chile',
          },
        ],
        body: 'Carta de Mayker — Ministerio Carcelario, Santiago de Chile ("De muerte a vida"): "Dios me dio la oportunidad de volver a ser capellán en la cárcel en Santiago de Chile. Doy gracias a Dios por esta puerta abierta y por tener el privilegio de visitar y predicar en aquel lugar; siempre hay frutos y personas que pasan de muerte a vida."',
      },
      n1: {
        region: 'Ministerio Adelphos',
        datetime: '2026-01-14',
        date: '14 de enero, 2026',
        title: 'OCC CHILE',
        img: 'https://static.wixstatic.com/media/258bd6_2e836543f99f4ff29e7bfa94e59c55ac~mv2.jpg',
        body: 'Celebrando diez años de ministerio de OCC Chile. Agradecidos al Señor de ser parte del ministerio que realizan con los niños de Chile y el mundo.',
      },
      n2: {
        region: 'Oficina Adelphos',
        datetime: '2026-02-18',
        date: '18 de febrero, 2026',
        title: 'MISIONES',
        img: 'https://static.wixstatic.com/media/258bd6_84a002c3543c46fbb26258ee924ad2b5~mv2.jpg',
        body: 'Desayuno misionero en la oficina de Adelphos, compartiendo visión, oración y próximos pasos para las misiones en terreno.',
      },
      n3: {
        region: 'Comunidad',
        datetime: '2026-03-20',
        date: '20 de marzo, 2026',
        title: 'ALCANCE COMUNITARIO',
        img: 'https://static.wixstatic.com/media/11062b_2fc1b2b79d304d32ac577331184ba183~mv2.jpg',
        body: 'Ayudamos a quienes más lo necesitan a través de redes solidarias, apoyo directo a familias y acompañamiento continuo en comunidad.',
      },
      n4: {
        region: 'Ministerio Adelphos · Chile',
        datetime: '2026-12-18',
        date: '18 de diciembre, 2026',
        title: 'CONFERENCIA DE PASTORES EN CHILE',
        img: './img/real/noticia-conferencia-pastores-chile-1.webp',
        images: [
          {
            src: './img/real/noticia-conferencia-pastores-chile-1.webp',
            alt: 'Pastores compartiendo en mesa de comunión durante la conferencia de Adelphos en Chile',
          },
          {
            src: './img/real/noticia-conferencia-pastores-chile-2.webp',
            alt: 'Más de 40 pastores reunidos en el salón de la conferencia de Adelphos en Chile',
          },
          {
            src: './img/real/noticia-conferencia-pastores-chile-3.webp',
            alt: 'Pastores orando y reflexionando juntos en la conferencia de Adelphos en Chile',
          },
        ],
        body: 'Más de 40 pastores participaron en nuestra conferencia de Adelphos en Chile. Durante la jornada compartimos mesas de comunión, tiempos profundos de oración, enseñanza bíblica y testimonios del campo misionero, fortaleciendo la unidad entre iglesias locales y renovando la visión de seguir llevando el Evangelio hasta lo último de la tierra.',
      },
    };

    const renderModalImage = (index) => {
      if (!activeImages.length) return;
      activeImageIndex = (index + activeImages.length) % activeImages.length;
      const item = activeImages[activeImageIndex];
      if (imgEl) {
        imgEl.src = item.src;
        imgEl.alt = item.alt;
      }
      if (counterEl) {
        counterEl.textContent = (activeImageIndex + 1) + ' / ' + activeImages.length;
      }
      if (thumbsEl) {
        thumbsEl.querySelectorAll('.blog-modal-thumb').forEach((thumb, i) => {
          const isCurrent = i === activeImageIndex;
          thumb.classList.toggle('is-active', isCurrent);
          if (isCurrent) thumb.setAttribute('aria-current', 'true');
          else thumb.removeAttribute('aria-current');
        });
      }
    };

    const closeModal = () => modal.classList.add('hidden');

    document.querySelectorAll('[data-blog-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-blog-id');
        const story = stories[key];
        if (!story) return;
        if (regionEl) regionEl.textContent = story.region;
        if (dateEl) {
          dateEl.textContent = story.date;
          if (story.datetime) dateEl.setAttribute('datetime', story.datetime);
          else dateEl.removeAttribute('datetime');
        }
        if (titleEl) titleEl.textContent = story.title;
        activeImages = Array.isArray(story.images) && story.images.length
          ? story.images
          : [{ src: story.img, alt: story.title }];
        const hasGallery = activeImages.length > 1;
        if (prevBtn) prevBtn.classList.toggle('hidden', !hasGallery);
        if (nextBtn) nextBtn.classList.toggle('hidden', !hasGallery);
        if (counterEl) counterEl.classList.toggle('hidden', !hasGallery);
        if (thumbsEl) {
          thumbsEl.innerHTML = '';
          thumbsEl.classList.toggle('hidden', !hasGallery);
          if (hasGallery) {
            activeImages.forEach((item, i) => {
              const thumbBtn = document.createElement('button');
              thumbBtn.type = 'button';
              thumbBtn.className = 'blog-modal-thumb';
              thumbBtn.setAttribute('aria-label', 'Ver foto ' + (i + 1) + ' de ' + activeImages.length);
              const thumbImg = document.createElement('img');
              thumbImg.src = item.src;
              thumbImg.alt = item.alt;
              thumbImg.className = 'h-full w-full object-cover';
              thumbImg.style.objectPosition = '50% 20%';
              thumbBtn.appendChild(thumbImg);
              thumbBtn.addEventListener('click', () => renderModalImage(i));
              thumbsEl.appendChild(thumbBtn);
            });
          }
        }
        renderModalImage(0);
        if (bodyEl) bodyEl.textContent = story.body;
        modal.classList.remove('hidden');
        syncModalWidth();
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => renderModalImage(activeImageIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => renderModalImage(activeImageIndex + 1));

    if (imgEl && imgEl.parentElement) {
      bindMobileTouchSwipe(
        imgEl.parentElement,
        {
          onNext: () => {
            if (activeImages.length > 1) renderModalImage(activeImageIndex + 1);
          },
          onPrev: () => {
            if (activeImages.length > 1) renderModalImage(activeImageIndex - 1);
          },
        },
        { threshold: 32 },
      );
    }

    modal.querySelectorAll('[data-close-blog-modal]').forEach((el) => {
      el.addEventListener('click', closeModal);
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (modal.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeModal();
      else if (activeImages.length > 1 && e.key === 'ArrowLeft') renderModalImage(activeImageIndex - 1);
      else if (activeImages.length > 1 && e.key === 'ArrowRight') renderModalImage(activeImageIndex + 1);
    });
  }

  /* -------------------- CARD INLINE PHOTO SLIDERS -------------------- */
  function initCardPhotoSliders() {
    document.querySelectorAll('[data-card-slider]').forEach((slider) => {
      if (slider.dataset.cardSliderInit === 'true') return;
      const slides = Array.from(slider.querySelectorAll('.card-slider-img'));
      if (slides.length <= 1) return;
      slider.dataset.cardSliderInit = 'true';

      const prevBtn = slider.querySelector('[data-card-slider-prev]');
      const nextBtn = slider.querySelector('[data-card-slider-next]');
      const counterEl = slider.querySelector('[data-card-slider-counter]');
      const dotsEl = slider.querySelector('[data-card-slider-dots]');
      let idx = 0;

      const dots = [];
      if (dotsEl) {
        dotsEl.innerHTML = '';
        slides.forEach((_, i) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'card-slider-dot';
          dot.setAttribute('role', 'tab');
          dot.setAttribute('aria-label', 'Ver foto ' + (i + 1) + ' de ' + slides.length);
          dot.addEventListener('click', (e) => {
            e.stopPropagation();
            goTo(i);
          });
          dotsEl.appendChild(dot);
          dots.push(dot);
        });
      }

      const goTo = (nextIdx) => {
        idx = (nextIdx + slides.length) % slides.length;
        slides.forEach((img, i) => {
          img.classList.toggle('is-active', i === idx);
        });
        dots.forEach((dot, i) => {
          const active = i === idx;
          dot.classList.toggle('is-active', active);
          dot.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (counterEl) {
          const label = (idx + 1) + ' / ' + slides.length;
          counterEl.textContent = label;
          counterEl.setAttribute('aria-label', 'Foto ' + (idx + 1) + ' de ' + slides.length);
        }
      };

      if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          goTo(idx - 1);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          goTo(idx + 1);
        });
      }

      bindMobileTouchSwipe(
        slider,
        {
          onNext: () => goTo(idx + 1),
          onPrev: () => goTo(idx - 1),
        },
        { threshold: 32 },
      );

      goTo(0);
    });
  }

  /* -------------------- TESTIMONIOS CAROUSEL -------------------- */
  function initTestimonials() {
    const slides = Array.from(document.querySelectorAll('[data-testi-slide]'));
    const dots = Array.from(document.querySelectorAll('[data-testi-dot]'));
    const prevBtn = document.getElementById('testi-prev-btn');
    const nextBtn = document.getElementById('testi-next-btn');
    const box = document.getElementById('tbox');
    if (!slides.length) return;

    let idx = 0;
    let timer = null;
    let paused = false;
    let testiInView = true;
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function render(nextIdx) {
      idx = (nextIdx + slides.length) % slides.length;
      slides.forEach((el, i) => {
        el.classList.toggle('hidden', i !== idx);
        el.classList.toggle('is-active', i === idx);
      });
      dots.forEach((dot, i) => {
        const active = i === idx;
        dot.setAttribute('aria-selected', String(active));
        dot.classList.toggle('w-8', active);
        dot.classList.toggle('bg-[#0E5B5D]', active);
        dot.classList.toggle('w-2.5', !active);
        dot.classList.toggle('bg-[#0E5B5D]/25', !active);
      });
    }

    function restartAuto() {
      if (timer) clearInterval(timer);
      timer = setInterval(() => {
        if (!paused && testiInView && !document.hidden) render(idx + 1);
      }, 5000);
    }

    function setActiveTestiArrow(dir) {
      if (prevBtn) {
        const activePrev = dir < 0;
        prevBtn.classList.toggle('liquid-glass-btn--teal', activePrev);
        prevBtn.classList.toggle('!text-[#0E5B5D]', !activePrev);
      }
      if (nextBtn) {
        const activeNext = dir > 0;
        nextBtn.classList.toggle('liquid-glass-btn--teal', activeNext);
        nextBtn.classList.toggle('!text-[#0E5B5D]', !activeNext);
      }
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        render(i);
        restartAuto();
      });
    });
    if (prevBtn) prevBtn.addEventListener('click', () => { setActiveTestiArrow(-1); render(idx - 1); restartAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { setActiveTestiArrow(1); render(idx + 1); restartAuto(); });
    if (box) {
      box.addEventListener('mouseenter', () => { paused = true; });
      box.addEventListener('mouseleave', () => { paused = false; });
      if ('IntersectionObserver' in global) {
        const testiObs = new IntersectionObserver((entries) => {
          testiInView = entries.some((e) => e.isIntersecting);
        }, { threshold: 0.05 });
        testiObs.observe(box);
      }
      bindMobileTouchSwipe(box, {
        onNext: () => {
          setActiveTestiArrow(1);
          render(idx + 1);
          restartAuto();
        },
        onPrev: () => {
          setActiveTestiArrow(-1);
          render(idx - 1);
          restartAuto();
        },
      });
    }

    // Botones de oración con contador en globito
    const PRAY_KEY = 'adelphos_pray_counts_v1';
    let savedPrays = {};
    try {
      savedPrays = JSON.parse(global.localStorage.getItem(PRAY_KEY) || '{}') || {};
    } catch (_) {
      savedPrays = {};
    }

    document.querySelectorAll('[data-pray-btn]').forEach((btn) => {
      const id = btn.getAttribute('data-pray-btn');
      const badge = btn.querySelector('[data-pray-badge]');
      const initial = parseInt(btn.getAttribute('data-pray-count') || '0', 10) || 0;
      let count = typeof savedPrays[id] === 'number' && savedPrays[id] >= initial ? savedPrays[id] : initial;

      const setActive = (active) => {
        btn.classList.toggle('is-prayed', active);
      };

      const sync = () => {
        btn.setAttribute('data-pray-count', String(count));
        btn.setAttribute('aria-label', `Orar por este testimonio (${count} oraciones)`);
        if (badge) badge.textContent = String(count);
      };
      sync();
      setActive(count > initial);

      btn.addEventListener('click', () => {
        count += 1;
        savedPrays[id] = count;
        try { global.localStorage.setItem(PRAY_KEY, JSON.stringify(savedPrays)); } catch (_) {}
        sync();
        setActive(true);
        if (badge) {
          badge.classList.remove('is-pop');
          void badge.offsetWidth;
          badge.classList.add('is-pop');
        }
      });
    });

    render(0);
    restartAuto();
  }

  /* -------------------- CONTACTO DIRECTO FORM -------------------- */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    const nameEl = document.getElementById('cname');
    const emailEl = document.getElementById('cemail');
    const subjectEl = document.getElementById('csubject');
    const msgEl = document.getElementById('cmsg');
    const statusEl = document.getElementById('contactMsg');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (nameEl && nameEl.value || '').trim();
      const email = (emailEl && emailEl.value || '').trim();
      const subject = (subjectEl && subjectEl.value || '').trim();
      const msg = (msgEl && msgEl.value || '').trim();

      if (!name || !email || !email.includes('@') || !msg) {
        if (statusEl) {
          statusEl.textContent = 'Por favor completa tu nombre, un correo válido y tu mensaje.';
          statusEl.className = 'min-h-[1.25rem] text-xs font-semibold text-[#B3322D]';
        }
        return;
      }

      if (statusEl) {
        statusEl.textContent = '¡Gracias, ' + name + '! Recibimos tu mensaje' + (subject ? ' (' + subject + ')' : '') + ' y te responderemos en menos de 48 horas.';
        statusEl.className = 'min-h-[1.25rem] text-xs font-semibold text-[#0E5B5D]';
      }
      form.reset();
    });
  }

  /* -------------------- NEWSLETTER HORIZONTAL (BENTO HIGHLIGHT) -------------------- */
  function initNewsletterStrip() {
    const form = document.getElementById('bentoSubForm');
    const emailEl = document.getElementById('bentoEmail');
    const msgEl = document.getElementById('bentoSubMsg');
    if (!form || !emailEl) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = emailEl.value.trim();
      if (!email || !email.includes('@') || !email.includes('.')) {
        if (msgEl) {
          msgEl.textContent = 'Ingresa un correo válido para suscribirte.';
          msgEl.className = 'mt-1 min-h-[1rem] text-[11px] font-semibold text-[#B3322D]';
        }
        emailEl.focus();
        return;
      }
      if (msgEl) {
        msgEl.textContent = '¡Suscripción confirmada! Recibirás nuestro próximo reporte mensual.';
        msgEl.className = 'mt-1 min-h-[1rem] text-[11px] font-semibold text-[#0E5B5D]';
      }
      form.reset();
    });
  }

  /* -------------------- YEAR SELECTS (2000 -> AÑO ACTUAL) -------------------- */
  function initYearSelects() {
    const currentYear = new Date().getFullYear();
    document.querySelectorAll('select[data-year-select]').forEach((select) => {
      select.innerHTML = '';
      for (let y = currentYear; y >= 2000; y--) {
        const opt = document.createElement('option');
        opt.value = String(y);
        opt.textContent = 'Año ' + y;
        if (y === currentYear) opt.selected = true;
        select.appendChild(opt);
      }
      select.addEventListener('change', () => {
        showFeedback('Mostrando año ' + select.value);
      });
    });
  }

  /* -------------------- LIQUID GLASS SELECT -------------------- */
  function initLiquidGlassSelects() {
    const selects = document.querySelectorAll('select.liquid-glass-select');
    if (!selects.length) return;

    const closeAll = (exceptWrap) => {
      document.querySelectorAll('.lg-select-wrap').forEach((w) => {
        if (w === exceptWrap) return;
        const btn = w.querySelector('.lg-select-trigger');
        const menu = w.querySelector('.lg-select-menu');
        if (btn) btn.setAttribute('aria-expanded', 'false');
        if (menu) menu.classList.add('hidden');
      });
    };

    selects.forEach((select) => {
      if (select.dataset.lgEnhanced === 'true') return;
      select.dataset.lgEnhanced = 'true';

      const wrap = document.createElement('div');
      wrap.className = 'lg-select-wrap';
      select.parentNode.insertBefore(wrap, select);
      wrap.appendChild(select);
      select.classList.add('hidden');
      select.setAttribute('aria-hidden', 'true');
      select.tabIndex = -1;

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'liquid-glass-input lg-select-trigger';
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');

      const labelSpan = document.createElement('span');
      labelSpan.className = 'truncate';
      const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      chevron.setAttribute('viewBox', '0 0 24 24');
      chevron.setAttribute('fill', 'none');
      chevron.setAttribute('stroke', 'currentColor');
      chevron.setAttribute('stroke-width', '2.2');
      chevron.setAttribute('stroke-linecap', 'round');
      chevron.setAttribute('stroke-linejoin', 'round');
      chevron.setAttribute('aria-hidden', 'true');
      chevron.setAttribute('class', 'lg-select-chevron');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'm6 9 6 6 6-6');
      chevron.appendChild(path);

      trigger.appendChild(labelSpan);
      trigger.appendChild(chevron);

      const menu = document.createElement('div');
      menu.className = 'lg-select-menu hidden';
      menu.setAttribute('role', 'listbox');

      const optButtons = Array.from(select.options).map((opt, idx) => {
        const optBtn = document.createElement('button');
        optBtn.type = 'button';
        optBtn.className = 'lg-select-option' + (opt.value === '' ? ' is-placeholder' : '');
        optBtn.setAttribute('role', 'option');
        optBtn.dataset.index = String(idx);
        optBtn.textContent = opt.textContent;
        optBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          select.selectedIndex = idx;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          syncUI();
          trigger.setAttribute('aria-expanded', 'false');
          menu.classList.add('hidden');
          trigger.focus();
        });
        menu.appendChild(optBtn);
        return optBtn;
      });

      function syncUI() {
        const selected = select.options[select.selectedIndex];
        labelSpan.textContent = selected ? selected.textContent : '';
        trigger.classList.toggle('is-placeholder', !selected || selected.value === '');
        optButtons.forEach((btn, idx) => {
          const isSel = idx === select.selectedIndex;
          btn.classList.toggle('is-selected', isSel);
          btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
        });
      }

      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = trigger.getAttribute('aria-expanded') === 'true';
        closeAll(wrap);
        trigger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        menu.classList.toggle('hidden', isOpen);
      });

      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          if (trigger.getAttribute('aria-expanded') !== 'true') {
            e.preventDefault();
            closeAll(wrap);
            trigger.setAttribute('aria-expanded', 'true');
            menu.classList.remove('hidden');
            const target = optButtons[select.selectedIndex] || optButtons[0];
            if (target) target.focus();
          }
        } else if (e.key === 'Escape') {
          trigger.setAttribute('aria-expanded', 'false');
          menu.classList.add('hidden');
        }
      });

      menu.addEventListener('keydown', (e) => {
        const activeIdx = optButtons.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          const next = optButtons[(activeIdx + 1) % optButtons.length];
          if (next) next.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = optButtons[(activeIdx - 1 + optButtons.length) % optButtons.length];
          if (prev) prev.focus();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          trigger.setAttribute('aria-expanded', 'false');
          menu.classList.add('hidden');
          trigger.focus();
        }
      });

      if (select.form) {
        select.form.addEventListener('reset', () => {
          setTimeout(syncUI, 0);
        });
      }

      wrap.appendChild(trigger);
      wrap.appendChild(menu);
      syncUI();
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.lg-select-wrap')) closeAll(null);
    });
  }

  /* -------------------- COMMAND PALETTE (Ctrl+K / Lupa) -------------------- */
  function initCommandPalette() {
    const modal = document.getElementById('command-palette-modal');
    const input = document.getElementById('cmd-input');
    const resultsEl = document.getElementById('cmd-results');
    const searchBtn = document.getElementById('slider-search-btn');
    if (!modal || !input || !resultsEl) return;

    const commands = [
      { label: 'Inicio · Hero Misiones', tag: 'Sección', href: '#header-slider' },
      { label: 'Causas Urgentes 2026', tag: 'Sección', href: '#causas' },
      { label: 'Envío de Misioneros a Oriente', tag: 'Causa', href: '#causas' },
      { label: 'Plantación de Iglesias en África', tag: 'Causa', href: '#causas' },
      { label: 'Misión Evangelística Andina 2026', tag: 'Causa', href: '#causas' },
      { label: 'Donar ahora · Calculadora de impacto', tag: 'Acción', href: '#donar' },
      { label: 'Galería Visual · LatAm, África y Oriente', tag: 'Sección', href: '#gallery-section' },
      { label: 'Historias y Crónicas en Terreno', tag: 'Sección', href: '#blog' },
      { label: 'Voces Reales · Testimonios', tag: 'Sección', href: '#testimonios' },
      { label: 'Contacto Directo / Voluntariado', tag: 'Acción', href: '#contacto-form' },
    ];

    let activeIdx = 0;
    let filtered = commands.slice();

    function render() {
      const q = input.value.trim().toLowerCase();
      filtered = commands.filter(
        (c) => c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q)
      );
      if (activeIdx >= filtered.length) activeIdx = 0;
      resultsEl.innerHTML = '';
      if (!filtered.length) {
        resultsEl.innerHTML =
          '<p class="px-3 py-4 text-center text-xs text-[#5B6776]">Sin resultados para "' + input.value + '"</p>';
        return;
      }
      filtered.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cmd-item' + (idx === activeIdx ? ' is-active' : '');
        btn.setAttribute('role', 'option');
        btn.innerHTML =
          '<span class="text-sm font-medium text-[#0C1824]">' +
          item.label +
          '</span>' +
          '<span class="rounded-full bg-[#0E5B5D]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0E5B5D]">' +
          item.tag +
          '</span>';
        btn.addEventListener('click', () => runItem(item));
        resultsEl.appendChild(btn);
      });
    }

    function runItem(item) {
      closePalette();
      const target = document.querySelector(item.href);
      if (target) smoothScrollTo(target);
    }

    function openPalette() {
      const popover = document.getElementById('slider-menu-popover');
      if (popover) popover.classList.add('hidden');
      modal.classList.remove('hidden');
      input.value = '';
      activeIdx = 0;
      render();
      requestAnimationFrame(() => input.focus());
    }

    function closePalette() {
      modal.classList.add('hidden');
    }

    modal.querySelectorAll('[data-close-cmd]').forEach((el) => {
      el.addEventListener('click', closePalette);
    });

    input.addEventListener('input', () => {
      activeIdx = 0;
      render();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filtered.length) activeIdx = (activeIdx + 1) % filtered.length;
        render();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filtered.length) activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
        render();
      } else if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault();
        runItem(filtered[activeIdx]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closePalette();
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal.classList.contains('hidden')) openPalette();
        else closePalette();
      }
    });
  }

  /* -------------------- HERO KPI COUNT-UP -------------------- */
  function initHeroKpis() {
    const counters = document.querySelectorAll('.hero-kpi-num[data-to]');
    if (!counters.length) return;

    const bars = document.querySelectorAll('#blog-impact-summary .liquid-glass-progress__fill[data-bar]');

    const runCountUp = () => {
      counters.forEach((el) => {
        const target = Number(el.getAttribute('data-to')) || 0;
        const suf = el.getAttribute('data-suf') || '';
        const duration = 1200;
        const start = performance.now();
        function step(now) {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = Math.round(target * eased);
          el.textContent = val.toLocaleString('es-CL') + suf;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });

      if (bars.length) {
        bars.forEach((bar) => {
          bar.style.width = '0%';
        });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            bars.forEach((bar) => {
              bar.style.width = bar.getAttribute('data-bar') || '0%';
            });
          });
        });
      }
    };

    const summary = document.getElementById('blog-impact-summary');
    if (summary && 'IntersectionObserver' in window) {
      let triggered = false;
      const io = new IntersectionObserver((entries) => {
        if (!triggered && entries.some((e) => e.isIntersecting)) {
          triggered = true;
          io.disconnect();
          runCountUp();
        }
      }, { threshold: 0.2 });
      io.observe(summary);
    } else {
      runCountUp();
    }
  }

  /* -------------------- MISSION REGION SLIDER (#mision) -------------------- */
  function initMissionSlider(openEnquiry) {
    const slider = document.getElementById('mission-slider');
    if (!slider) return;

    const slides = [
      {
        region: 'latam',
        kicker: 'Latinoamérica · Chile, Perú y Bolivia',
        title1: 'Comedores y',
        title2: 'Ayuda en Terreno',
        desc: 'Acompañamiento comunitario, comedores solidarios y apoyo escolar junto a las familias.',
        img: './img/real/mission-latam.webp',
        alt: 'Voluntarios y niños en comunidad andina de Latinoamérica',
        caption: 'Chile & Perú · Bolivia & Guatemala',
        calloutTitle: 'Chile & Andes',
        calloutSub: 'Comunidades activas',
        cardTitle: 'Latinoamérica',
        cardSub: 'Ayuda en terreno',
        causeLabel: 'Comedores y Ayuda en Terreno (Latinoamérica)',
      },
      {
        region: 'africa',
        kicker: 'África · Liberia, Ghana y Kenia',
        title1: 'Escuelas y',
        title2: 'Futuro en África',
        desc: 'Envío de misioneros, discipulado y plantación de iglesias llevando la Palabra de Dios a cada comunidad.',
        img: './img/real/hero-africa.webp',
        alt: 'Estudiantes en comunidad escolar acompañada por misiones en África Occidental',
        caption: 'Liberia & Ghana · Kenia & Tanzania',
        calloutTitle: 'Liberia & Ghana',
        calloutSub: 'Niñez y escuelas',
        cardTitle: 'África',
        cardSub: 'Escuelas y niñez',
        causeLabel: 'Escuelas y Futuro en África',
      },
      {
        region: 'oriente',
        kicker: 'Oriente · Líbano, Jordania y Nepal',
        title1: 'Educación y',
        title2: 'Esperanza Viva',
        desc: 'Refuerzo escolar, útiles, abrigo y acompañamiento cercano para niños y familias.',
        img: './img/real/oriente-lebanon-school2.webp',
        alt: 'Niño escribiendo en su cuaderno en aula comunitaria de Líbano',
        caption: 'Líbano & Jordania · India & Nepal',
        calloutTitle: 'Líbano & Jordania',
        calloutSub: 'Discipulado y fe',
        cardTitle: 'Oriente',
        cardSub: 'Educación y fe',
        causeLabel: 'Educación y Esperanza Viva (Oriente)',
      },
    ];

    const SLIDE_DURATION = 6000;
    const reducedMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let idx = 0;
    let hovered = false;
    let missionInView = true;
    let timer = null;
    let rafId = null;
    let elapsedMs = 0;
    let lastTick = 0;
    let activeLayer = 0;
    let textSwapTimer = null;

    const bgLayers = [
      document.getElementById('mslider-bg-img'),
      document.getElementById('mslider-bg-img-2'),
    ];
    const contentEl = slider.querySelector('.mission-slider-content');
    const bar = document.getElementById('mslider-progress-bar');

    // Preload mission slider images for instant crossfade
    slides.forEach((s) => {
      const pre = new Image();
      pre.src = s.img;
    });

    function applyText(s) {
      const set = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      set('mslider-kicker', s.kicker);
      set('mslider-title-1', s.title1);
      set('mslider-title-2', s.title2);
      set('mslider-desc', s.desc);
      set('mslider-caption', s.caption);
      set('mslider-callout-title', s.calloutTitle);
      set('mslider-callout-sub', s.calloutSub);
      set('mslider-card-title', s.cardTitle);
      set('mslider-card-index', '0' + (idx + 1) + '/0' + slides.length);
      if (bar && reducedMotion) bar.style.width = ((idx + 1) / slides.length) * 100 + '%';
    }

    function render(animate = true) {
      const s = slides[idx];

      if (!animate || !bgLayers[0] || !bgLayers[1]) {
        if (bgLayers[0]) {
          bgLayers[0].src = s.img;
          bgLayers[0].alt = s.alt;
          bgLayers[0].classList.add('is-active');
          bgLayers[0].classList.remove('is-inactive');
        }
        if (bgLayers[1]) {
          bgLayers[1].classList.add('is-inactive');
          bgLayers[1].classList.remove('is-active');
        }
        applyText(s);
        return;
      }

      const nextLayerIdx = activeLayer === 0 ? 1 : 0;
      const incoming = bgLayers[nextLayerIdx];
      const outgoing = bgLayers[activeLayer];

      const triggerCrossfade = () => {
        incoming.style.zIndex = '1';
        outgoing.style.zIndex = '0';
        incoming.classList.remove('is-inactive');
        incoming.classList.add('is-active');
        outgoing.classList.remove('is-active');
        outgoing.classList.add('is-inactive');
        activeLayer = nextLayerIdx;
      };

      incoming.alt = s.alt;
      if (incoming.getAttribute('src') === s.img && incoming.complete) {
        triggerCrossfade();
      } else {
        incoming.onload = () => {
          incoming.onload = null;
          requestAnimationFrame(triggerCrossfade);
        };
        incoming.src = s.img;
        if (incoming.complete) {
          incoming.onload = null;
          requestAnimationFrame(triggerCrossfade);
        }
      }

      if (textSwapTimer) clearTimeout(textSwapTimer);
      if (contentEl) {
        contentEl.classList.remove('is-entering');
        contentEl.classList.add('is-leaving');
      }

      textSwapTimer = setTimeout(() => {
        applyText(s);
        if (contentEl) {
          contentEl.classList.remove('is-leaving');
          contentEl.classList.add('is-entering');
          void contentEl.offsetWidth;
          requestAnimationFrame(() => {
            contentEl.classList.remove('is-entering');
          });
        }
      }, 240);
    }

    function resetProgress() {
      elapsedMs = 0;
      lastTick = performance.now();
      if (bar) {
        bar.style.width = reducedMotion ? (((idx + 1) / slides.length) * 100 + '%') : '0%';
      }
    }

    function step(delta) {
      idx = (idx + delta + slides.length) % slides.length;
      render(true);
      resetProgress();
    }

    function startAuto() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      resetProgress();
      if (reducedMotion) {
        timer = setInterval(() => {
          if (!hovered && missionInView && !document.hidden) step(1);
        }, SLIDE_DURATION);
        return;
      }
      const tickProgress = (now) => {
        const dt = Math.min(Math.max(0, now - lastTick), 100);
        lastTick = now;
        if (!hovered && missionInView && !document.hidden) {
          elapsedMs += dt;
          if (elapsedMs >= SLIDE_DURATION) {
            elapsedMs = 0;
            if (bar) bar.style.width = '0%';
            step(1);
          } else if (bar) {
            bar.style.width = ((elapsedMs / SLIDE_DURATION) * 100).toFixed(2) + '%';
          }
        }
        rafId = requestAnimationFrame(tickProgress);
      };
      rafId = requestAnimationFrame(tickProgress);
    }

    const prevBtn = document.getElementById('mslider-prev-btn');
    const nextBtn = document.getElementById('mslider-next-btn');
    const exploreBtn = document.getElementById('mslider-explore-btn');
    const calloutBtn = document.getElementById('mslider-callout-btn');

    if (prevBtn) prevBtn.addEventListener('click', () => { step(-1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { step(1); startAuto(); });

    const goToProgram = () => {
      const s = slides[idx];
      const filterBtn = document.querySelector('#causeFilters button[data-region="' + s.region + '"]');
      if (filterBtn) filterBtn.click();
      const causasSec = document.getElementById('causas');
      if (causasSec) {
        smoothScrollTo(causasSec);
      } else if (typeof openEnquiry === 'function') {
        openEnquiry(s.causeLabel);
      }
    };

    if (exploreBtn) exploreBtn.addEventListener('click', goToProgram);
    if (calloutBtn) calloutBtn.addEventListener('click', goToProgram);

    slider.addEventListener('mouseenter', () => { hovered = true; });
    slider.addEventListener('mouseleave', () => { hovered = false; });
    bindMobileTouchSwipe(slider, {
      onNext: () => { step(1); },
      onPrev: () => { step(-1); },
    });
    if ('IntersectionObserver' in global) {
      const missionObs = new IntersectionObserver((entries) => {
        missionInView = entries.some((e) => e.isIntersecting);
      }, { threshold: 0.05 });
      missionObs.observe(slider);
    }

    render(false);
    startAuto();
  }

  /* -------------------- HORIZONTAL CAROUSELS & FAQ ACCORDION -------------------- */
  function initHorizontalCarousels() {
    // 1. Envolver cada .carousel-track en un .carousel-viewport con overflow:hidden
    //    y clonar tarjetas si hay <= 3 para que siempre haya tarjeta entrante al deslizar
    ['causesGrid', 'blog-missions-track', 'blog-ministry-track'].forEach((trackId) => {
      const track = document.getElementById(trackId);
      if (!track) return;

      if (!track.parentElement || !track.parentElement.classList.contains('carousel-viewport')) {
        const viewport = document.createElement('div');
        viewport.className = 'carousel-viewport';
        track.parentNode.insertBefore(viewport, track);
        viewport.appendChild(track);
      }

      if (trackId !== 'causesGrid') {
        const originals = Array.from(track.querySelectorAll(':scope > article'));
        if (originals.length > 0 && originals.length <= 3) {
          originals.forEach((card) => {
            const clone = card.cloneNode(true);
            clone.setAttribute('data-carousel-clone', 'true');
            track.appendChild(clone);
          });
        }
      }
    });

    const states = new Map();

    const getVisibleCount = () => {
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 768) return 2;
      return 1;
    };

    const syncOffscreenCards = (track, includeNext = false) => {
      if (!track) return;
      const limit = getVisibleCount() + (includeNext ? 1 : 0);
      const visibleCards = Array.from(track.querySelectorAll(':scope > article:not(.hidden)'));
      visibleCards.forEach((card, i) => {
        card.classList.toggle('is-carousel-offscreen', i >= limit);
      });
    };

    ['causesGrid', 'blog-missions-track', 'blog-ministry-track'].forEach((id) => {
      syncOffscreenCards(document.getElementById(id), false);
    });
    window.addEventListener('resize', debounce(() => {
      ['causesGrid', 'blog-missions-track', 'blog-ministry-track'].forEach((id) => {
        syncOffscreenCards(document.getElementById(id), false);
      });
    }, 150));

    const getStepWidth = (track, visibleCards) => {
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 24;
      return visibleCards[0].getBoundingClientRect().width + gap;
    };

    const slideTrack = (trackId, dir) => {
      const track = document.getElementById(trackId);
      if (!track) return;

      // Si había una transición en curso, completarla instantáneamente antes de iniciar la nueva
      const prev = states.get(track);
      if (prev && prev.finishNow) {
        prev.finishNow();
      }

      const visibleCards = Array.from(track.querySelectorAll(':scope > article:not(.hidden)'));
      if (visibleCards.length <= 1) return;

      const step = getStepWidth(track, visibleCards);
      const ease = 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)';

      if (dir > 0) {
        // Avanzar: deslizar hacia la izquierda 1 tarjeta y al terminar mover la primera al final
        const firstCard = visibleCards[0];
        let done = false;
        const finishNow = () => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          track.removeEventListener('transitionend', onEnd);
          track.style.transition = 'none';
          track.appendChild(firstCard);
          track.style.transform = 'translate3d(0, 0, 0)';
          void track.offsetWidth;
          syncOffscreenCards(track, false);
          states.delete(track);
        };
        const onEnd = (e) => {
          if (e.target === track && e.propertyName === 'transform') finishNow();
        };
        track.addEventListener('transitionend', onEnd);
        const timer = setTimeout(finishNow, 560);
        states.set(track, { finishNow });

        syncOffscreenCards(track, true);
        track.style.transition = ease;
        track.style.transform = 'translate3d(-' + step + 'px, 0, 0)';
      } else {
        // Retroceder: poner la última tarjeta al inicio desplazada -step y animar suave a 0
        const firstCard = visibleCards[0];
        const lastCard = visibleCards[visibleCards.length - 1];
        track.style.transition = 'none';
        track.insertBefore(lastCard, firstCard);
        track.style.transform = 'translate3d(-' + step + 'px, 0, 0)';
        syncOffscreenCards(track, true);
        void track.offsetWidth;

        let done = false;
        const finishNow = () => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          track.removeEventListener('transitionend', onEnd);
          track.style.transition = 'none';
          track.style.transform = 'translate3d(0, 0, 0)';
          void track.offsetWidth;
          syncOffscreenCards(track, false);
          states.delete(track);
        };
        const onEnd = (e) => {
          if (e.target === track && e.propertyName === 'transform') finishNow();
        };
        track.addEventListener('transitionend', onEnd);
        const timer = setTimeout(finishNow, 560);
        states.set(track, { finishNow });

        track.style.transition = ease;
        track.style.transform = 'translate3d(0, 0, 0)';
      }
    };

    const setActiveArrow = (trackId, activeDir) => {
      const prevBtn = document.querySelector('[data-carousel-prev="' + trackId + '"]');
      const nextBtn = document.querySelector('[data-carousel-next="' + trackId + '"]');
      if (prevBtn) prevBtn.classList.toggle('liquid-glass-btn--teal', activeDir < 0);
      if (nextBtn) nextBtn.classList.toggle('liquid-glass-btn--teal', activeDir > 0);
    };

    document.querySelectorAll('[data-carousel-prev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trackId = btn.getAttribute('data-carousel-prev');
        setActiveArrow(trackId, -1);
        slideTrack(trackId, -1);
      });
    });
    document.querySelectorAll('[data-carousel-next]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const trackId = btn.getAttribute('data-carousel-next');
        setActiveArrow(trackId, 1);
        slideTrack(trackId, 1);
      });
    });

    // Swipe / deslizamiento horizontal táctil en cada carrusel
    ['causesGrid', 'blog-missions-track', 'blog-ministry-track'].forEach((trackId) => {
      const track = document.getElementById(trackId);
      const viewport = track && track.parentElement;
      if (!viewport) return;

      bindMobileTouchSwipe(
        viewport,
        {
          onNext: () => {
            setActiveArrow(trackId, 1);
            slideTrack(trackId, 1);
          },
          onPrev: () => {
            setActiveArrow(trackId, -1);
            slideTrack(trackId, -1);
          },
        },
        { threshold: 40, ignoreSelector: '[data-card-slider], input, textarea, select' },
      );
    });
  }

  function initFaqAccordion() {
    const triggers = document.querySelectorAll('#faqAccordion .faq-trigger');
    if (!triggers.length) return;
    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (panel) panel.classList.toggle('hidden', expanded);
      });
    });
  }

  /* -------------------- HERO BACKGROUND VIDEO CROSSFADER -------------------- */
  function initHeroBgVideos() {
    const sliderEl = document.getElementById('header-slider');
    const stageEl = document.getElementById('hero-bg-video-stage');
    const videoA = document.getElementById('hero-bg-video-a');
    const videoB = document.getElementById('hero-bg-video-b');
    if (!sliderEl || !videoA || !videoB) return;

    const clips = [
      { id: 'video1', webm: './video/video1_opt.webm', mp4: './video/video1_opt.mp4', light: true },
      { id: 'video2', webm: './video/video2_opt.webm', mp4: './video/video2_opt.mp4', light: false },
      { id: 'video3', webm: './video/video3_opt.webm', mp4: './video/video3_opt.mp4', light: true },
      { id: 'video4', webm: './video/video4_opt.webm', mp4: './video/video4_opt.mp4', light: true },
      { id: 'video5', webm: './video/video5_opt.webm', mp4: './video/video5_opt.mp4', light: true },
      { id: 'video6', webm: './video/video6_opt.webm', mp4: './video/video6_opt.mp4', light: true },
      { id: 'video7', webm: './video/video7_opt.webm', mp4: './video/video7_opt.mp4', light: true },
      { id: 'video8', webm: './video/video8_opt.webm', mp4: './video/video8_opt.mp4', light: true },
      { id: 'video9', webm: './video/video9_opt.webm', mp4: './video/video9_opt.mp4', light: true },
    ];
    const videos = [videoA, videoB];
    const FADE_MS = 1800;
    const CLIP_MS = 11000;
    const PRELOAD_BY_PROFILE = {
      conserve: 'none',
      balanced: 'metadata',
      high: 'auto',
    };

    const supportsVp9 = Boolean(
      videoA.canPlayType('video/webm; codecs="vp9"') ||
      videoA.canPlayType('video/webm; codecs="vp09.00.10.08"')
    );
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    let slowObserved = false;

    videos.forEach((v) => {
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      v.loop = false;
    });

    let bag = [];
    let currentClipId = null;
    let activeIdx = -1;
    let transitioning = false;
    let switchTimer = null;
    let cleanupTimer = null;
    let inViewport = true;

    function getNetworkProfile() {
      if (
        slowObserved ||
        (conn && (
          conn.saveData === true ||
          conn.effectiveType === 'slow-2g' ||
          conn.effectiveType === '2g' ||
          (typeof conn.downlink === 'number' && conn.downlink > 0 && conn.downlink < 1.5)
        ))
      ) {
        return 'conserve';
      }
      if (
        conn &&
        conn.effectiveType === '4g' &&
        typeof conn.downlink === 'number' &&
        conn.downlink >= 8 &&
        !conn.saveData &&
        global.innerWidth >= 1024
      ) {
        return 'high';
      }
      return 'balanced';
    }

    function getActivePool(profile) {
      return profile === 'conserve' ? clips.filter((c) => c.light) : clips;
    }

    function getCandidates(clip, profile) {
      if (profile === 'high') {
        return supportsVp9 ? [clip.mp4, clip.webm] : [clip.mp4];
      }
      return supportsVp9 ? [clip.webm, clip.mp4] : [clip.mp4];
    }

    if (conn && typeof conn.addEventListener === 'function') {
      conn.addEventListener('change', () => {
        slowObserved = false;
        bag = [];
      });
    }

    function refillBag(profile) {
      const next = getActivePool(profile).slice();
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      if (currentClipId && next.length > 1 && next[next.length - 1].id === currentClipId) {
        const swapIdx = Math.floor(Math.random() * (next.length - 1));
        [next[next.length - 1], next[swapIdx]] = [next[swapIdx], next[next.length - 1]];
      }
      bag = next;
    }

    function pickNextClip(profile) {
      const activeIds = new Set(getActivePool(profile).map((c) => c.id));
      bag = bag.filter((c) => activeIds.has(c.id));
      if (!bag.length) refillBag(profile);
      return bag.pop();
    }

    function resetVideoInstant(video) {
      video.style.transition = 'none';
      video.classList.remove('is-active');
      void video.offsetWidth;
      video.style.transition = '';
    }

    function isVisible() {
      return !document.hidden && inViewport;
    }

    function scheduleNext(video, ownerIdx) {
      if (switchTimer) clearTimeout(switchTimer);
      if (!isVisible()) return;
      const durMs = Number.isFinite(video.duration) && video.duration > 3 ? video.duration * 1000 : CLIP_MS;
      const elapsedMs = (video.currentTime || 0) * 1000;
      const remainingMs = Math.max(0, durMs - elapsedMs);
      const waitMs = Math.max(1200, Math.min(CLIP_MS, remainingMs - FADE_MS - 500));

      switchTimer = setTimeout(() => {
        if (activeIdx === ownerIdx && isVisible()) {
          transitionTo(pickNextClip(getNetworkProfile()));
        }
      }, waitMs);

      video.onended = () => {
        if (activeIdx === ownerIdx && !transitioning && isVisible()) {
          transitionTo(pickNextClip(getNetworkProfile()));
        }
      };
    }

    function transitionTo(clip, attempt = 0, formatIdx = 0) {
      if (transitioning || !clip) return;
      const profile = getNetworkProfile();
      const candidates = getCandidates(clip, profile);
      const src = candidates[formatIdx];
      if (!src) return;

      transitioning = true;
      if (switchTimer) clearTimeout(switchTimer);
      if (cleanupTimer) clearTimeout(cleanupTimer);

      const nextIdx = activeIdx === 0 ? 1 : 0;
      const incoming = videos[nextIdx];
      const outgoing = activeIdx >= 0 ? videos[activeIdx] : null;

      resetVideoInstant(incoming);
      incoming.onended = null;
      incoming.style.zIndex = '2';
      if (outgoing) outgoing.style.zIndex = '1';

      if (stageEl) stageEl.dataset.videoProfile = profile;
      incoming.preload = PRELOAD_BY_PROFILE[profile] || 'metadata';
      incoming.dataset.videoSrc = src;

      const loadStartedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
      let settled = false;
      let fallbackTimer = null;

      const finishSetup = () => {
        incoming.removeEventListener('canplay', onReady);
        incoming.removeEventListener('loadeddata', onReady);
        incoming.removeEventListener('error', onError);
        if (fallbackTimer) clearTimeout(fallbackTimer);
      };

      const startCrossfade = () => {
        if (settled) return;
        settled = true;
        finishSetup();

        const playPromise = incoming.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }

        requestAnimationFrame(() => {
          incoming.classList.add('is-active');
        });

        activeIdx = nextIdx;
        currentClipId = clip.id;

        cleanupTimer = setTimeout(() => {
          if (outgoing) {
            outgoing.pause();
            outgoing.onended = null;
            resetVideoInstant(outgoing);
            outgoing.style.zIndex = '0';
          }
          transitioning = false;
          scheduleNext(incoming, nextIdx);
        }, FADE_MS + 100);
      };

      const onReady = () => {
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        if (now - loadStartedAt > 2500) {
          slowObserved = true;
        }
        startCrossfade();
      };

      const onError = () => {
        if (settled) return;
        settled = true;
        finishSetup();
        transitioning = false;
        if (formatIdx + 1 < candidates.length) {
          transitionTo(clip, attempt, formatIdx + 1);
        } else {
          const nextProfile = getNetworkProfile();
          const pool = getActivePool(nextProfile);
          if (attempt + 1 < pool.length) {
            transitionTo(pickNextClip(nextProfile), attempt + 1, 0);
          }
        }
      };

      incoming.addEventListener('canplay', onReady, { once: true });
      incoming.addEventListener('loadeddata', onReady, { once: true });
      incoming.addEventListener('error', onError, { once: true });
      fallbackTimer = setTimeout(() => {
        slowObserved = true;
        startCrossfade();
      }, 6000);

      incoming.src = src;
      incoming.load();
    }

    function syncPlaybackState() {
      const activeVideo = activeIdx >= 0 ? videos[activeIdx] : null;
      if (!isVisible()) {
        if (switchTimer) clearTimeout(switchTimer);
        if (activeVideo && !activeVideo.paused) activeVideo.pause();
        return;
      }
      if (activeVideo) {
        if (activeVideo.paused) {
          const p = activeVideo.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
        if (!transitioning) scheduleNext(activeVideo, activeIdx);
      } else if (!transitioning) {
        transitionTo(pickNextClip(getNetworkProfile()));
      }
    }

    document.addEventListener('visibilitychange', syncPlaybackState);

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          inViewport = entries.some((e) => e.isIntersecting);
          syncPlaybackState();
        },
        { threshold: 0.05 }
      );
      observer.observe(sliderEl);
    }

    transitionTo(pickNextClip(getNetworkProfile()));
  }

  /* -------------------- PAUSE OFFSCREEN CSS ANIMATIONS -------------------- */
  function initOffscreenAnimationPause() {
    if (!('IntersectionObserver' in global)) return;
    const targets = document.querySelectorAll('.testi-badge-spin, .animate-ping');
    if (!targets.length) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
      });
    }, { threshold: 0.01 });
    targets.forEach((el) => obs.observe(el));
  }

  /* -------------------- BOOTSTRAP -------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    const enquiry = initEnquiryModal();
    initAnchorSmoothScroll();
    initHeaderSlider(enquiry.open);
    initHeroBgVideos();
    initOffscreenAnimationPause();
    initMissionSlider(enquiry.open);
    initHeroKpis();
    initHorizontalCarousels();
    initFaqAccordion();
    initCampaignPoster(enquiry.open);
    initCausesSection(enquiry.open);
    initDonateSection();
    initGalleryCarousel();
    initBlogReader();
    initCardPhotoSliders();
    initTestimonials();
    initYearSelects();
    initLiquidGlassSelects();
    initCommandPalette();
    initContactForm();
    initNewsletterStrip();
    initEditorialFooter(enquiry.open);
    initFloatingChatbot(enquiry.open);
    applyLanguage('ES');
  });
})(window);
