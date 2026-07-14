/**
 * Odalys Harris — Home Organization
 * Main JavaScript
 */

document.addEventListener('DOMContentLoaded', function () {

  /* ─────────────────────────────────────────
     NAV: Scroll shadow
  ───────────────────────────────────────── */
  var nav = document.getElementById('site-nav');

  function handleNavScroll() {
    if (!nav) return;
    if (window.scrollY > 20) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  /* ─────────────────────────────────────────
     NAV: Mobile menu toggle
  ───────────────────────────────────────── */
  var navToggle  = document.getElementById('nav-toggle');
  var mobileMenu = document.getElementById('mobile-menu');

  function closeMobileMenu() {
    if (!mobileMenu || !navToggle) return;
    mobileMenu.classList.remove('open');
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    var spans = navToggle.querySelectorAll('span');
    spans[0].style.transform = '';
    spans[1].style.opacity   = '';
    spans[2].style.transform = '';
  }

  if (navToggle && mobileMenu) {
    navToggle.setAttribute('aria-expanded', 'false');

    navToggle.addEventListener('click', function () {
      var isOpen = mobileMenu.classList.contains('open');
      var spans  = navToggle.querySelectorAll('span');

      if (isOpen) {
        closeMobileMenu();
      } else {
        mobileMenu.classList.add('open');
        document.body.classList.add('nav-open');
        navToggle.setAttribute('aria-expanded', 'true');
        spans[0].style.transform = 'rotate(45deg) translate(4.5px, 4.5px)';
        spans[1].style.opacity   = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(4.5px, -4.5px)';
      }
    });

    // Close on link tap
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (nav && mobileMenu.classList.contains('open')) {
        if (!nav.contains(e.target) && !mobileMenu.contains(e.target)) {
          closeMobileMenu();
        }
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMobileMenu();
    });
  }

  /* ─────────────────────────────────────────
     NAV: Active link highlight
  ───────────────────────────────────────── */
  var currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(function (link) {
    if (link.getAttribute('href') === currentFile) {
      link.classList.add('active');
    }
  });

  /* ─────────────────────────────────────────
     FAQ: Accordion
  ───────────────────────────────────────── */
  var faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(function (item) {
    var btn = item.querySelector('.faq-question');
    if (!btn) return;

    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');

      // Close all
      faqItems.forEach(function (fi) {
        fi.classList.remove('open');
        var q = fi.querySelector('.faq-question');
        if (q) q.setAttribute('aria-expanded', 'false');
      });

      // Open this one if it was closed
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });

    btn.setAttribute('aria-expanded', 'false');
  });

  /* ─────────────────────────────────────────
     SMOOTH SCROLL: Anchor links
  ───────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;
      var target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      var navH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
      ) || 80;
      var top = target.getBoundingClientRect().top + window.pageYOffset - navH - 16;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ─────────────────────────────────────────
     HERO CAROUSEL
  ───────────────────────────────────────── */
  var heroTrack  = document.getElementById('hero-carousel-track');
  var heroDots   = document.querySelectorAll('.hero-carousel__dot');
  var heroPrev   = document.getElementById('hero-prev');
  var heroNext   = document.getElementById('hero-next');

  if (heroTrack && heroDots.length) {
    var currentSlide  = 0;
    var totalSlides   = heroDots.length;
    var autoplayTimer = null;

    function goToSlide(index) {
      if (index < 0) index = totalSlides - 1;
      if (index >= totalSlides) index = 0;
      currentSlide = index;
      heroTrack.style.transform = 'translateX(-' + (currentSlide * 100) + '%)';
      heroDots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === currentSlide);
        dot.setAttribute('aria-selected', i === currentSlide ? 'true' : 'false');
      });
    }

    function startAutoplay() {
      autoplayTimer = setInterval(function () {
        goToSlide(currentSlide + 1);
      }, 5000);
    }

    function resetAutoplay() {
      clearInterval(autoplayTimer);
      startAutoplay();
    }

    if (heroPrev) {
      heroPrev.addEventListener('click', function () {
        goToSlide(currentSlide - 1);
        resetAutoplay();
      });
    }

    if (heroNext) {
      heroNext.addEventListener('click', function () {
        goToSlide(currentSlide + 1);
        resetAutoplay();
      });
    }

    heroDots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        goToSlide(parseInt(this.getAttribute('data-slide'), 10));
        resetAutoplay();
      });
    });

    // Keyboard navigation
    document.getElementById('hero-carousel').addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft')  { goToSlide(currentSlide - 1); resetAutoplay(); }
      if (e.key === 'ArrowRight') { goToSlide(currentSlide + 1); resetAutoplay(); }
    });

    startAutoplay();
  }

  /* ─────────────────────────────────────────
     PAGE: Fade-in animation
  ───────────────────────────────────────── */

  /* Gallery: tap or click images to view larger */
  var galleryImages = document.querySelectorAll('.gallery-grid img, .project-tile__image img, .moodboard-grid img');

  if (galleryImages.length) {
    var lightbox = document.createElement('div');
    lightbox.className = 'gallery-lightbox';
    lightbox.hidden = true;
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Expanded gallery image');
    lightbox.innerHTML = '<div class="gallery-lightbox__inner"><button type="button" class="gallery-lightbox__close" aria-label="Close expanded image">Close</button><img class="gallery-lightbox__img" alt="" /><p class="gallery-lightbox__caption"></p></div>';
    document.documentElement.appendChild(lightbox);

    var lightboxImage = lightbox.querySelector('.gallery-lightbox__img');
    var lightboxCaption = lightbox.querySelector('.gallery-lightbox__caption');
    var lightboxClose = lightbox.querySelector('.gallery-lightbox__close');
    var lastFocusedGalleryImage = null;

    function getGalleryCaption(image) {
      var card = image.closest('.before-after, .project-tile, .moodboard-item');
      if (!card) return image.alt || 'Gallery image';

      var caption = card.querySelector('.before-after__caption p, .project-tile__body h4, .project-tile__body p');
      if (caption && caption.textContent.trim()) return caption.textContent.trim();

      return image.alt || 'Gallery image';
    }

    function openGalleryImage(image) {
      lastFocusedGalleryImage = image;
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt || '';
      lightboxCaption.textContent = getGalleryCaption(image);
      lightbox.hidden = false;
      document.body.classList.add('gallery-lightbox-open');
      lightboxClose.focus();
    }

    function closeGalleryImage() {
      lightbox.hidden = true;
      lightboxImage.removeAttribute('src');
      document.body.classList.remove('gallery-lightbox-open');
      if (lastFocusedGalleryImage) lastFocusedGalleryImage.focus();
    }

    galleryImages.forEach(function (image) {
      image.classList.add('gallery-clickable-image');
      image.setAttribute('tabindex', '0');
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', 'Open larger image: ' + (image.alt || 'gallery image'));

      image.addEventListener('click', function () {
        openGalleryImage(image);
      });

      image.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openGalleryImage(image);
        }
      });
    });

    lightboxClose.addEventListener('click', closeGalleryImage);

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeGalleryImage();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !lightbox.hidden) closeGalleryImage();
    });
  }

  document.body.classList.add('page-fade-in');

});
