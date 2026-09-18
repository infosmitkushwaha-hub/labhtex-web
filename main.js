import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import SplitType from 'split-type';
import Swup from 'swup';

/* =============================================
   LabhTeX — Shared JavaScript v3.0 ($50k Tier)
   Lenis smooth scroll, GSAP reveals, 
   custom cursors, magnetic buttons, Swup SPA
   ============================================= */

gsap.registerPlugin(ScrollTrigger);

const swup = new Swup();

function initPage() {
  initMagneticButtons();
  initScrollReveal();
  setActiveNav();
  initSmoothHover();
  initMarquee();
  initHorizontalScroll();
  initContactForm();
}

document.addEventListener('DOMContentLoaded', () => {
  initLenis();
  initNavbar();
  initMobileMenu();
  initPreloader();
  
  initPage();
});

// Re-run scripts on Swup page load
swup.hooks.on('content:replace', () => {
  ScrollTrigger.getAll().forEach(t => t.kill());
  initPage();
  
  const heroH1 = document.querySelector('.hero h1');
  if (heroH1) {
    initHeroAnimations();
  }
});

/* ---------- Lenis Smooth Scroll ---------- */
function initLenis() {
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
    infinite: false,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);
}

/* ---------- Magnetic Buttons ---------- */
function initMagneticButtons() {
  const magneticBtns = document.querySelectorAll('.magnetic-btn');
  if (window.matchMedia('(max-width: 1024px)').matches) return;

  magneticBtns.forEach(btn => {
    const text = btn.querySelector('.magnetic-btn-text');
    
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      // Pull button towards cursor
      gsap.to(btn, {
        x: x * 0.4,
        y: y * 0.4,
        duration: 0.8,
        ease: 'power3.out'
      });
      
      // Parallax text slightly more
      if (text) {
        gsap.to(text, {
          x: x * 0.2,
          y: y * 0.2,
          duration: 0.8,
          ease: 'power3.out'
        });
      }
    });

    // Reset on mouse leave
    btn.addEventListener('mouseleave', () => {
      gsap.to([btn, text], {
        x: 0,
        y: 0,
        duration: 1.2,
        ease: 'elastic.out(1, 0.3)'
      });
    });
  });
}

/* ---------- Navbar scroll ---------- */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  ScrollTrigger.create({
    start: 'top -40',
    onUpdate: (self) => {
      navbar.classList.toggle('scrolled', self.isActive);
    }
  });
}

/* ---------- Mobile Menu ---------- */
function initMobileMenu() {
  const toggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (!toggle || !navLinks) return;

  toggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggle.classList.toggle('active');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ---------- Preloader GSAP ---------- */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const percentageEl = document.getElementById('preloader-percentage');
  const barEl = document.getElementById('preloader-bar');
  
  if (!preloader) {
    initHeroAnimations();
    return;
  }

  // Disable scroll while loading
  document.body.style.overflow = 'hidden';
  
  let progress = { val: 0 };
  
  gsap.to(progress, {
    val: 100,
    duration: 2.0,
    ease: "power2.inOut",
    onUpdate: () => {
      const p = Math.round(progress.val);
      if(percentageEl) percentageEl.textContent = p + '';
      if(barEl) barEl.style.width = p + '%';
    },
    onComplete: () => {
      // Slide up
      gsap.to(preloader, {
        yPercent: -100,
        duration: 0.8,
        ease: "power4.inOut",
        onComplete: () => {
          document.body.style.overflow = '';
          preloader.style.display = 'none';
          initHeroAnimations();
        }
      });
    }
  });
}

/* ---------- Hero GSAP Animations (Split Text) ---------- */
function initHeroAnimations() {
  const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  const dome = document.querySelector('.dome-glow');
  const h1 = document.querySelector('.hero h1');
  const subtitle = document.querySelector('.hero-subtitle');
  const actions = document.querySelector('.hero-actions');
  const indicator = document.querySelector('.scroll-indicator');

  if (dome) {
    heroTl.fromTo(dome,
      { scale: 0.7, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: 2.5, ease: 'power2.out' }
    );
  }

  // Split-Type Animation for H1
  if (h1 && h1.classList.contains('split-text')) {
    const text = new SplitType(h1, { types: 'lines, words, chars' });
    gsap.set(h1, { autoAlpha: 1 });
    
    heroTl.fromTo(text.chars,
      { y: 100, opacity: 0, rotateZ: 10 },
      { y: 0, opacity: 1, rotateZ: 0, duration: 1.2, stagger: 0.02, ease: 'power4.out' },
      "-=1.8"
    );
  } else if (h1) {
    heroTl.fromTo(h1, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2 }, "-=1.5");
  }

  if (subtitle || actions) {
    heroTl.fromTo([subtitle, actions], 
      { y: 30, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.15 },
      "-=1.0"
    );
  }

  if (indicator) {
    heroTl.fromTo(indicator,
      { y: 20, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 1.2, ease: 'power3.out' },
      '-=0.8'
    );
  }
}

/* ---------- Scroll Reveal (GSAP staggered) ---------- */
function initScrollReveal() {
  ScrollTrigger.batch('.reveal:not(.hero-content)', {
    onEnter: batch => gsap.fromTo(batch, 
      { autoAlpha: 0, y: 40 },
      { autoAlpha: 1, y: 0, stagger: 0.1, duration: 1.2, ease: 'power3.out', overwrite: true }
    ),
    start: 'top 90%',
  });
}

/* ---------- Active Nav ---------- */
function setActiveNav() {
  const path = window.location.pathname;
  const navLinks = document.querySelectorAll('.nav-links a:not(.nav-cta)');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    const linkPath = href.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    const pagePath = path.replace(/\/index\.html$/, '/').replace(/\.html$/, '');

    const isHome = linkPath === '/' && (pagePath === '/' || pagePath === '');
    const isMatch = linkPath !== '/' && pagePath.startsWith(linkPath);

    if (isHome || isMatch) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/* ---------- Smooth card hovers with glow follow ---------- */
function initSmoothHover() {
  const cards = document.querySelectorAll('.bento-card, .stat-card, .impact-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* ---------- Marquee Animation ---------- */
function initMarquee() {
  const tracks = document.querySelectorAll('.marquee-track');
  tracks.forEach(track => {
    // Clone content for seamless loop
    const content = track.innerHTML;
    track.innerHTML = content + content;
    
    // Animate using GSAP
    gsap.to(track, {
      xPercent: -50,
      ease: "none",
      duration: 25,
      repeat: -1
    });
  });
}


/* ---------- Horizontal Scroll GSAP ---------- */
function initHorizontalScroll() {
  const horizontalSection = document.querySelector('.horizontal-scroll-section');
  const scrollTrack = document.querySelector('.horizontal-scroll-track');
  const panels = document.querySelectorAll('.horizontal-panel');
  
  if (!horizontalSection || !scrollTrack || panels.length === 0) return;

  // Pin the section and move the track horizontally
  gsap.to(scrollTrack, {
    x: () => -(scrollTrack.scrollWidth - window.innerWidth) + "px",
    ease: "none",
    scrollTrigger: {
      trigger: horizontalSection,
      pin: true,
      scrub: 1,
      end: () => "+=" + (scrollTrack.scrollWidth - window.innerWidth),
      invalidateOnRefresh: true
    }
  });
}

/* ---------- Contact Form Mailto ---------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const message = document.getElementById('contact-message').value;
    
    const subject = encodeURIComponent(`New Project Inquiry from ${name}`);
    const bodyString = `Name: ${name}\r\nEmail: ${email}\r\n\r\nMessage:\r\n${message}`;
    const body = encodeURIComponent(bodyString);
    
    // Trigger the mailto link
    window.location.href = `mailto:founder@labhtex.com?subject=${subject}&body=${body}`;
    
    // Provide visual feedback
    const submitBtn = form.querySelector('button[type="submit"]');
    const btnText = submitBtn ? submitBtn.querySelector('.magnetic-btn-text') : null;
    
    if (btnText) {
      btnText.textContent = 'Opening Mail App...';
      
      setTimeout(() => {
        btnText.textContent = 'Message Prepared!';
        form.reset();
        
        setTimeout(() => {
          btnText.textContent = 'Send Message';
        }, 3000);
      }, 1500);
    }
  });
}
