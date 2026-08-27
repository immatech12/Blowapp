/**
 * Blow — Landing Page Scripts
 * Pure, lightweight vanilla JavaScript (Zero external animation libraries)
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ===================== 1. HERO SLIDER ===================== */
  const videos = Array.from(document.querySelectorAll('.hero-video'));
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('.hero-dot'));
  
  if (videos.length && slides.length) {
    let currentSlide = 0;
    let slideTimer = null;
    const SLIDE_INTERVAL = 6000;

    function goToSlide(index) {
      currentSlide = (index + videos.length) % videos.length;

      videos.forEach((video, i) => {
        const isActive = (i === currentSlide);
        video.classList.toggle('active', isActive);
        if (isActive) {
          video.currentTime = 0;
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });

      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentSlide);
      });

      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlide);
      });
    }

    function startAutoSlide() {
      clearInterval(slideTimer);
      slideTimer = setInterval(() => {
        goToSlide(currentSlide + 1);
      }, SLIDE_INTERVAL);
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goToSlide(i);
        startAutoSlide();
      });
    });

    goToSlide(0);
    startAutoSlide();
  }

  /* ===================== 2. STICKY NAVBAR SCROLL ===================== */
  const nav = document.getElementById('mainNav');
  if (nav) {
    const handleNavScroll = () => {
      if (window.scrollY > 40) {
        nav.classList.add('nav--scrolled');
      } else {
        nav.classList.remove('nav--scrolled');
      }
    };
    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();
  }

  /* ===================== 3. NATIVE SCROLL REVEALS ===================== */
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.1
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback: make all visible if IntersectionObserver is unsupported
    revealElements.forEach(el => el.classList.add('is-visible'));
  }

  /* ===================== 4. SMOOTH ANCHOR SCROLLING ===================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || !targetId) return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
});

