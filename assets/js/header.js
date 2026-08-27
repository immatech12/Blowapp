/**
 * Blow — Header behavior & Scroll Spy
 * Adds a solid surface to the header once the page scrolls past the hero,
 * handles the mobile nav toggle, updates active links on click, and 
 * updates active links dynamically as the user scrolls (Scroll Spy).
 */
(function () {
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navGlass = document.querySelector('.nav-glass');
  
  if (!header) return;

  const SCROLL_THRESHOLD = 60;

  // 1. Header scroll effect
  function onScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 2. Mobile Menu Toggle
  if (menuToggle && navGlass) {
    menuToggle.addEventListener('click', () => {
      navGlass.classList.toggle('is-open');
    });

    navGlass.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navGlass.classList.remove('is-open'));
    });
  }

  // 3. Smooth scroll and Active state updater (Click handler)
  const navLinks = document.querySelectorAll('.nav-glass a');
  navLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      
      // If it's index.php (Home) and we are already on index.php, prevent reload and scroll to top
      if (href === 'index.php' || href === '#home') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActiveLink(this);
        return;
      }
      
      // Handle standard hash links on the same page
      if (href.startsWith('#')) {
        const targetSection = document.querySelector(href);
        if (targetSection) {
          e.preventDefault();
          const offsetTop = targetSection.offsetTop - header.offsetHeight;
          window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
          });
          setActiveLink(this);
        }
      }
    });
  });

  function setActiveLink(activeLink) {
    navLinks.forEach(l => l.classList.remove('active'));
    activeLink.classList.add('active');
  }

  // 4. Scroll Spy: Update active link as user scrolls
  const sections = [
    { id: 'home', selector: '.hero' },
    { id: 'categories', selector: '.category-section, #categories' },
    { id: 'how-it-works', selector: '.how-it-works, #how-it-works' },
    { id: 'why-choose', selector: '.why-choose-us, #why-choose' },
    { id: 'footer', selector: '.site-footer, #footer' }
  ];

  window.addEventListener('scroll', () => {
    let currentSectionId = 'home';
    const scrollPos = window.scrollY + header.offsetHeight + 100;

    sections.forEach(sec => {
      const el = document.querySelector(sec.selector);
      if (el) {
        const top = el.offsetTop;
        const height = el.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          currentSectionId = sec.id;
        }
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === 'index.php' && currentSectionId === 'home') {
        link.classList.add('active');
      } else if (href === '#' + currentSectionId || href === currentSectionId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }, { passive: true });

})();
