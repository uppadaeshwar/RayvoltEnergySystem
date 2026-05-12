/**
 * Windore - Renewable Energy Solutions
 * Standalone Vanilla JavaScript
 */

// Initialize Lucide icons
function initIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Navbar scroll appearance + hamburger + active links
function initNavbar() {
  const nav          = document.getElementById('navbar');
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileMenu   = document.getElementById('mobile-menu');
  if (!nav) return;

  // ── Scroll state ──────────────────────────────────────────
  function updateNavScroll() {
    if (window.scrollY > 50) {
      nav.classList.add('nav-scrolled');
      nav.classList.remove('nav-default');
    } else {
      nav.classList.remove('nav-scrolled');
      nav.classList.add('nav-default');
    }
  }
  updateNavScroll();
  window.addEventListener('scroll', updateNavScroll, { passive: true });

  // ── Hamburger toggle ──────────────────────────────────────
  function closeMobileMenu() {
    if (!mobileMenu || !hamburgerBtn) return;
    mobileMenu.classList.remove('open');
    hamburgerBtn.classList.remove('open');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
  }

  function openMobileMenu() {
    if (!mobileMenu || !hamburgerBtn) return;
    mobileMenu.classList.add('open');
    hamburgerBtn.classList.add('open');
    hamburgerBtn.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
  }

  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = mobileMenu.classList.contains('open');
      isOpen ? closeMobileMenu() : openMobileMenu();
    });

    // Close on mobile link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target)) closeMobileMenu();
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileMenu();
    });
  }

  // ── Active section highlight (IntersectionObserver) ───────
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (sections.length && navLinks.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === '#' + id) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    }, { threshold: 0.35 });

    sections.forEach(section => observer.observe(section));
  }

  // ── GSAP entrance ─────────────────────────────────────────
  if (window.gsap) {
    gsap.from(nav, { y: -100, duration: 1, ease: 'power3.out' });
  }
}

// Carousel navigation logic (Buttons for testimonials)
function initCarousels() {
  const testimonialContainer = document.getElementById('testimonial-carousel');
  const btnPrev = document.getElementById('testimonial-prev');
  const btnNext = document.getElementById('testimonial-next');

  if (testimonialContainer && btnPrev && btnNext) {
    btnPrev.addEventListener('click', () => {
      testimonialContainer.scrollBy({ 
        left: -testimonialContainer.clientWidth * 0.8, 
        behavior: 'smooth' 
      });
    });
    btnNext.addEventListener('click', () => {
      testimonialContainer.scrollBy({ 
        left: testimonialContainer.clientWidth * 0.8, 
        behavior: 'smooth' 
      });
    });
  }
}

// GSAP ScrollTrigger Animations
function initAnimations() {
  if (!window.gsap || !window.ScrollTrigger) return;
  
  gsap.registerPlugin(ScrollTrigger);

  // Hero section animations
  gsap.from('.hero-badge', { opacity: 0, y: 20, duration: 0.6 });
  gsap.from('.hero-title', { opacity: 0, scale: 0.95, duration: 0.8, delay: 0.1 });
  gsap.from('.hero-desc', { opacity: 0, duration: 0.6, delay: 0.3 });
  gsap.from('.hero-cta', { opacity: 0, scale: 0.9, duration: 0.6, delay: 0.4 });
  gsap.from('.hero-bg-text', { opacity: 0, scale: 0.8, duration: 2, delay: 0.5 });

  // Generic Reveal on Scroll for elements with 'reveal' class
  gsap.utils.toArray('.reveal').forEach((elem) => {
    gsap.to(elem, {
      scrollTrigger: {
        trigger: elem,
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power3.out'
    });
  });

  // Staggered reveals for grids
  const staggerContainers = ['.stagger-grid', '.stagger-process'];
  staggerContainers.forEach(containerSelector => {
    const container = document.querySelector(containerSelector);
    if (container) {
      gsap.to(container.children, {
        scrollTrigger: {
          trigger: container,
          start: 'top 85%',
        },
        opacity: 1,
        y: 0,
        stagger: 0.1,
        duration: 1,
        ease: 'power3.out'
      });
    }
  });

  // Hover animations for project cards (optional as Tailwind handles some, but GSAP adds flair)
  document.querySelectorAll('.reveal.relative.group').forEach(card => {
     card.addEventListener('mouseenter', () => {
        gsap.to(card.querySelector('img'), { scale: 1.1, duration: 0.7, ease: 'power2.out' });
     });
     card.addEventListener('mouseleave', () => {
        gsap.to(card.querySelector('img'), { scale: 1.0, duration: 0.7, ease: 'power2.out' });
     });
  });
}

// Counter animation for stats
function initStats() {
  if (!window.ScrollTrigger) return;

  const stats = document.querySelectorAll('.stat-val');
  stats.forEach(stat => {
    // Extract number and suffix (e.g. "390" and "MW+")
    const textContent = stat.innerText;
    const target = parseFloat(textContent.replace(/[^0-9.]/g, ''));
    const suffix = textContent.replace(/[0-9.]/g, '');
    
    ScrollTrigger.create({
      trigger: stat,
      start: 'top 90%',
      onEnter: () => {
        let count = 0;
        const duration = 2000;
        const startTime = performance.now();

        function updateCount(currentTime) {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          // Cubic ease out
          const easeProgress = 1 - Math.pow(1 - progress, 3);
          count = target * easeProgress;
          
          if (target % 1 === 0) {
            stat.innerText = Math.floor(count).toLocaleString() + suffix;
          } else {
            stat.innerText = count.toFixed(1) + suffix;
          }

          if (progress < 1) {
            requestAnimationFrame(updateCount);
          }
        }
        requestAnimationFrame(updateCount);
      }
    });
  });
}

// Contact form handler
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const firstName = document.getElementById('first-name').value;
    const lastName = document.getElementById('last-name').value;
    const email = document.getElementById('email-address').value;
    const phone = document.getElementById('phone-number').value;
    const message = document.getElementById('message').value;

    const subject = encodeURIComponent(`New Contact Form Submission from ${firstName} ${lastName}`);
    const body = encodeURIComponent(
      `Name: ${firstName} ${lastName}\n` +
      `Email: ${email}\n` +
      `Phone: ${phone}\n\n` +
      `Message:\n${message}`
    );

    window.location.href = `mailto:Laxmickt@gmail.com?subject=${subject}&body=${body}`;
  });
}

// Global initialization on DOM load
document.addEventListener('DOMContentLoaded', () => {
  initIcons();
  initNavbar();
  initCarousels();
  initAnimations();
  initStats();
  initContactForm();
});
