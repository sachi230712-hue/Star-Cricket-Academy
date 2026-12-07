/**
 * Star Cricket Academy — Interactive Behavior
 * Pure Vanilla JavaScript (works via file://, GitHub Pages, or any static host)
 */
(function initStarCricketSite() {
  'use strict';

  const { validateEnquiry, buildWhatsAppUrl, stepGalleryIndex } =
    globalThis.StarCricketEnquiry || {};

  document.addEventListener('DOMContentLoaded', () => {
  initHeaderAndMobileNav();
  initScrollSpy();
  initScrollReveals();
  initBatchQuickSelect();
  initGalleryAndLightbox();
  initEnquiryForm();
  initFooterYear();
});

/* ==========================================================================
   1. STICKY HEADER ELEVATION & MOBILE HAMBURGER MENU
   ========================================================================== */
function initHeaderAndMobileNav() {
  const header = document.getElementById('site-header');
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  if (header) {
    const syncHeaderShadow = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncHeaderShadow();
    window.addEventListener('scroll', syncHeaderShadow, { passive: true });
  }

  if (!toggleBtn || !drawer) return;

  const setMenuOpen = (isOpen) => {
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    drawer.hidden = !isOpen;
  };

  toggleBtn.addEventListener('click', () => {
    const isCurrentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isCurrentlyOpen);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      toggleBtn.focus();
    }
  });
}

/* ==========================================================================
   2. ACTIVE NAV LINK HIGHLIGHTING (DETERMINISTIC SCROLL SPY)
   ========================================================================== */
function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const enquireBtn = document.querySelector('[data-nav-enquire]');
  if (!navLinks.length) return;

  const header = document.getElementById('site-header');
  const sectionNavMap = {
    home: 'home',
    coaches: 'coaches',
    about: 'about',
    features: 'about',
    batches: 'about',
    gallery: 'gallery',
    contact: 'contact',
    enquire: 'enquire',
  };

  const sectionOrder = Object.keys(sectionNavMap)
    .map((id) => document.getElementById(id))
    .filter((el) => Boolean(el));

  const setActiveLink = (activeId) => {
    const mappedId = sectionNavMap[activeId] || 'home';
    const isEnquireActive = mappedId === 'enquire';

    navLinks.forEach((link) => {
      const targetId = (link.getAttribute('href') || '').replace('#', '');
      link.classList.toggle('is-active', !isEnquireActive && targetId === mappedId);
    });

    if (enquireBtn) {
      enquireBtn.classList.toggle('is-active', isEnquireActive);
    }
  };

  const syncActiveSection = () => {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const viewportHeight = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;

    // Always keep Home active near the top of the page
    if (scrollY <= 40) {
      setActiveLink('home');
      return;
    }

    // Highlight only Enquire Now when scrolled to the bottom of the page
    if (scrollY + viewportHeight >= docHeight - 40) {
      setActiveLink('enquire');
      return;
    }

    const headerHeight = header ? header.getBoundingClientRect().height : 74;
    const triggerLine = headerHeight + 100;
    let currentId = 'home';

    for (const section of sectionOrder) {
      if (section && section.getBoundingClientRect().top <= triggerLine) {
        currentId = section.id;
      }
    }

    setActiveLink(currentId);
  };

  let ticking = false;
  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      syncActiveSection();
      ticking = false;
    });
  };

  syncActiveSection();
  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });
  window.addEventListener('hashchange', syncActiveSection);
}

/* ==========================================================================
   3. SUBTLE SCROLL REVEAL ANIMATIONS
   ========================================================================== */
function initScrollReveals() {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealNodes = document.querySelectorAll('.reveal');

  if (prefersReduced || !revealNodes.length || typeof IntersectionObserver === 'undefined') {
    return;
  }

  document.documentElement.classList.add('js-reveal-ready');

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: '0px 0px 40px 0px',
      threshold: 0.02,
    }
  );

  revealNodes.forEach((node) => observer.observe(node));
}

/* ==========================================================================
   4. BATCH CARD QUICK-SELECT -> PRE-FILL PREFERRED BATCH IN ENQUIRY FORM
   ========================================================================== */
function initBatchQuickSelect() {
  const batchButtons = document.querySelectorAll('[data-select-batch]');
  const batchSelect = /** @type {HTMLSelectElement | null} */ (
    document.getElementById('preferred-batch')
  );
  const nameInput = /** @type {HTMLInputElement | null} */ (
    document.getElementById('full-name')
  );
  const enquireSection = document.getElementById('enquire');
  const form = /** @type {HTMLFormElement | null} */ (
    document.getElementById('enquiry-form')
  );
  const formHeader = document.getElementById('enquiry-form-header');
  const confirmationPanel = document.getElementById('enquiry-confirmation');

  batchButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedBatch = button.getAttribute('data-select-batch') || '';

      if (confirmationPanel && !confirmationPanel.hidden && form) {
        confirmationPanel.hidden = true;
        form.hidden = false;
        if (formHeader) formHeader.hidden = false;
      }

      if (batchSelect && selectedBatch) {
        batchSelect.value = selectedBatch;
        batchSelect.classList.remove('is-invalid');
        const err = document.getElementById('error-preferredBatch');
        if (err) err.textContent = '';
      }

      if (enquireSection) {
        enquireSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      window.setTimeout(() => {
        nameInput?.focus({ preventScroll: true });
      }, 400);
    });
  });
}

/* ==========================================================================
   5. GALLERY (6 -> 12 EXPAND) & ACCESSIBLE LIGHTBOX VIEWER
   ========================================================================== */
function initGalleryAndLightbox() {
  const toggleBtn = document.getElementById('gallery-toggle-btn');
  const extraItems = Array.from(document.querySelectorAll('.gallery-item-extra'));
  const allGalleryButtons = Array.from(document.querySelectorAll('[data-gallery-index]'));
  const externalTriggers = Array.from(document.querySelectorAll('[data-lightbox-open]'));

  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImage = /** @type {HTMLImageElement | null} */ (
    document.getElementById('lightbox-image')
  );
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const prevBtn = document.getElementById('lightbox-prev-btn');
  const nextBtn = document.getElementById('lightbox-next-btn');
  const closeBtn = document.getElementById('lightbox-close-btn');
  const closeTriggers = document.querySelectorAll('[data-lightbox-close]');

  // Build ordered metadata array for all 12 gallery photos
  const galleryPhotos = allGalleryButtons.map((btn) => {
    const img = btn.querySelector('img');
    return {
      src: img ? img.getAttribute('src') || '' : '',
      alt: img ? img.getAttribute('alt') || '' : '',
      caption: btn.getAttribute('data-caption') || '',
    };
  });

  // View More / Show Less Toggle (6 -> 12 photos)
  if (toggleBtn && extraItems.length > 0) {
    let isExpanded = false;
    toggleBtn.addEventListener('click', () => {
      isExpanded = !isExpanded;
      extraItems.forEach((item) => {
        /** @type {HTMLElement} */ (item).hidden = !isExpanded;
      });
      toggleBtn.textContent = isExpanded ? 'Show Less' : 'View More';
      toggleBtn.setAttribute('aria-expanded', String(isExpanded));
    });
  }

  if (!lightbox || !lightboxImage || !lightboxCaption || !lightboxCounter) return;

  let activeIndex = 0;
  /** @type {HTMLElement | null} */
  let lastFocusedTrigger = null;

  const renderLightboxPhoto = (index) => {
    if (!galleryPhotos.length) return;
    activeIndex = stepGalleryIndex(index, 0, galleryPhotos.length);
    const photo = galleryPhotos[activeIndex];
    lightboxImage.src = photo.src;
    lightboxImage.alt = photo.alt;
    lightboxCaption.textContent = photo.caption;
    lightboxCounter.textContent = `${activeIndex + 1} / ${galleryPhotos.length}`;
  };

  const openLightbox = (index, triggerEl) => {
    lastFocusedTrigger = triggerEl || null;
    renderLightboxPhoto(index);
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    closeBtn?.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    lastFocusedTrigger?.focus();
  };

  allGalleryButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-gallery-index') || 0);
      openLightbox(idx, /** @type {HTMLElement} */ (btn));
    });
  });

  externalTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-lightbox-open') || 0);
      openLightbox(idx, /** @type {HTMLElement} */ (btn));
    });
  });

  prevBtn?.addEventListener('click', () => {
    renderLightboxPhoto(stepGalleryIndex(activeIndex, -1, galleryPhotos.length));
  });

  nextBtn?.addEventListener('click', () => {
    renderLightboxPhoto(stepGalleryIndex(activeIndex, 1, galleryPhotos.length));
  });

  closeTriggers.forEach((trigger) => {
    trigger.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      renderLightboxPhoto(stepGalleryIndex(activeIndex, -1, galleryPhotos.length));
    } else if (event.key === 'ArrowRight') {
      renderLightboxPhoto(stepGalleryIndex(activeIndex, 1, galleryPhotos.length));
    }
  });
}

/* ==========================================================================
   6. REQUEST A CALL BACK FORM (VALIDATION + CONFIRMATION + WHATSAPP HANDOFF)
   ========================================================================== */
function initEnquiryForm() {
  const form = /** @type {HTMLFormElement | null} */ (
    document.getElementById('enquiry-form')
  );
  const formHeader = document.getElementById('enquiry-form-header');
  const confirmationPanel = document.getElementById('enquiry-confirmation');
  const summaryContainer = document.getElementById('confirmation-summary');
  const whatsappLink = /** @type {HTMLAnchorElement | null} */ (
    document.getElementById('whatsapp-handoff-link')
  );
  const resetBtn = document.getElementById('enquiry-reset-btn');

  if (!form || !confirmationPanel || !summaryContainer || !whatsappLink) return;

  const fieldMap = {
    fullName: /** @type {HTMLInputElement | null} */ (document.getElementById('full-name')),
    mobileNumber: /** @type {HTMLInputElement | null} */ (document.getElementById('mobile-number')),
    age: /** @type {HTMLInputElement | null} */ (document.getElementById('player-age')),
    preferredBatch: /** @type {HTMLSelectElement | null} */ (
      document.getElementById('preferred-batch')
    ),
    query: /** @type {HTMLTextAreaElement | null} */ (document.getElementById('enquiry-query')),
  };

  const clearFieldError = (fieldName) => {
    const input = fieldMap[fieldName];
    const errorEl = document.getElementById(`error-${fieldName}`);
    if (input) input.classList.remove('is-invalid');
    if (errorEl) errorEl.textContent = '';
  };

  Object.keys(fieldMap).forEach((fieldName) => {
    const el = fieldMap[fieldName];
    if (!el) return;
    const eventName = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(eventName, () => clearFieldError(fieldName));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const result = validateEnquiry({
      fullName: fieldMap.fullName?.value || '',
      mobileNumber: fieldMap.mobileNumber?.value || '',
      age: fieldMap.age?.value || '',
      preferredBatch: fieldMap.preferredBatch?.value || '',
      query: fieldMap.query?.value || '',
    });

    // Clear prior errors
    ['fullName', 'mobileNumber', 'age', 'preferredBatch'].forEach(clearFieldError);

    if (!result.isValid) {
      let firstInvalidInput = null;
      Object.entries(result.errors).forEach(([key, message]) => {
        const input = fieldMap[key];
        const errorEl = document.getElementById(`error-${key}`);
        if (input) {
          input.classList.add('is-invalid');
          if (!firstInvalidInput) firstInvalidInput = input;
        }
        if (errorEl) errorEl.textContent = message;
      });
      firstInvalidInput?.focus();
      return;
    }

    // Populate clean summary safely via DOM nodes (no innerHTML injection)
    summaryContainer.textContent = '';
    const rows = [
      ['Name', result.sanitized.fullName],
      ['Mobile', `+91 ${result.sanitized.mobileNumber}`],
      ['Age', `${result.sanitized.age} years`],
      ['Preferred Batch', result.sanitized.preferredBatch],
    ];
    if (result.sanitized.query) {
      rows.push(['Query', result.sanitized.query]);
    }

    rows.forEach(([label, value]) => {
      const row = document.createElement('div');
      row.className = 'confirmation-row';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      row.append(dt, dd);
      summaryContainer.appendChild(row);
    });

    whatsappLink.href = buildWhatsAppUrl(result.sanitized);

    form.hidden = true;
    if (formHeader) formHeader.hidden = true;
    confirmationPanel.hidden = false;
  });

  resetBtn?.addEventListener('click', () => {
    form.reset();
    ['fullName', 'mobileNumber', 'age', 'preferredBatch'].forEach(clearFieldError);
    confirmationPanel.hidden = true;
    form.hidden = false;
    if (formHeader) formHeader.hidden = false;
    fieldMap.fullName?.focus();
  });
}

/* ==========================================================================
   7. DYNAMIC FOOTER YEAR
   ========================================================================== */
function initFooterYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
})();
