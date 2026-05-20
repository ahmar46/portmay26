/* ============================================================
   ELECTRIFYINGCODES — script.js
   Author: Ahmar aka ElectrifyingCodes
   Handles: Loader · Cursor · Nav · Canvas · Typewriter ·
            Scroll Reveal · Counters · Skill Bars · Timeline
============================================================ */

/* ─────────────────────────────────────────────
   1. LOADER
───────────────────────────────────────────── */
(function initLoader() {
  const loader     = document.getElementById('loader');
  const bar        = document.getElementById('loaderBar');
  const statusText = document.getElementById('loaderStatus');

  if (!loader || !bar || !statusText) {
    triggerHeroReveals();
    return;
  }

  const steps = [
    { pct: 15,  msg: 'Loading assets...'    },
    { pct: 35,  msg: 'Rendering layout...'  },
    { pct: 60,  msg: 'Building interface...' },
    { pct: 80,  msg: 'Applying effects...'  },
    { pct: 100, msg: 'Ready.'               },
  ];

  let i = 0;

  function tick() {
    if (i >= steps.length) return;
    const { pct, msg } = steps[i++];
    bar.style.width = pct + '%';
    statusText.textContent = msg;
    if (i < steps.length) {
      setTimeout(tick, 220 + Math.random() * 180);
    } else {
      // Hide loader after a brief pause
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = '';
        // Trigger hero entrance animations
        triggerHeroReveals();
      }, 400);
    }
  }

  // Prevent scroll while loading
  document.body.style.overflow = 'hidden';
  setTimeout(tick, 300);
})();

/* Failsafe: hide the About section label on small / touch devices */
(function hideAboutLabelOnMobile() {
  const selector = '.sec-label.hide-on-mobile';

  function apply() {
    const el = document.querySelector(selector);
    if (!el) return;
    const isMobile = window.innerWidth <= 960 || (window.matchMedia && !window.matchMedia('(pointer: fine)').matches);
    if (isMobile) {
      el.style.display = 'none';
      el.setAttribute('aria-hidden', 'true');
    } else {
      el.style.display = '';
      el.removeAttribute('aria-hidden');
    }
  }

  window.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('resize', apply);
  // run now in case script loads after DOM is ready
  apply();
})();

/* Trigger the hero section's reveal items (they start hidden) */
function triggerHeroReveals() {
  const heroItems = document.querySelectorAll('.hero .reveal-item');
  heroItems.forEach((el, i) => {
    const delay = parseInt(el.dataset.delay || 0);
    setTimeout(() => {
      el.classList.add('visible');
      // Start counters once hero is visible
      if (el.classList.contains('hero-stats')) {
        startCounters(el);
      }
    }, delay + 200);
  });
}


/* ─────────────────────────────────────────────
   2. CUSTOM CURSOR
───────────────────────────────────────────── */
(function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  // Skip on touch devices
  // Defensive checks: require hover support, a fine pointer, and reasonable viewport width
  const canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  const pointerFine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  const minWidth = 960;
  if (!(canHover && pointerFine && window.innerWidth > minWidth)) {
    // Hide cursor elements on touch/coarse/small screens and exit early
    if (dot) dot.style.display = 'none';
    if (ring) ring.style.display = 'none';
    document.body.classList.remove('cursor-enabled');
    return;
  }

  // Tell CSS the custom cursor is active so the native cursor can be hidden
  document.body.classList.add('cursor-enabled');

  // Start cursor coordinates off-screen to avoid a top-left "stuck" position
  let mx = -9999, my = -9999;   // mouse position
  let rx = -9999, ry = -9999;   // ring position (lagged)
  let rafId;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    // Dot follows instantly
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
  });

  // Ring follows with smooth lag
  function animateRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    rafId = requestAnimationFrame(animateRing);
  }
  animateRing();

  // Add hover class to body on interactive elements
  const hoverTargets = 'a, button, .proj-card, .skill-card, .testi-card, .nav-link, .btn, .feed-item, .platform-badge';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.add('cursor-hover');
    }
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.remove('cursor-hover');
    }
  });

  // Hide cursor when it leaves window
  document.addEventListener('mouseleave', () => {
    dot.style.opacity  = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity  = '1';
    ring.style.opacity = '1';
  });
})();


/* ─────────────────────────────────────────────
   3. NAVIGATION — scroll behaviour + mobile
───────────────────────────────────────────── */
(function initNav() {
  const nav       = document.getElementById('nav');
  const toggle    = document.getElementById('navToggle');
  const mobile    = document.getElementById('navMobile');
  const navLinks  = document.querySelectorAll('.nav-link');
  const sections  = document.querySelectorAll('section[id]');

  // Scrolled class for background
  window.addEventListener('scroll', () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
    highlightActive();
  }, { passive: true });

  // Mobile menu toggle
  if (!toggle || !mobile) return;

  toggle.addEventListener('click', () => {
    const isOpen = mobile.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen);
  });

  // Close mobile menu on link click
  mobile.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobile.classList.remove('open');
      toggle.classList.remove('open');
    });
  });

  // Highlight active section in nav
  function highlightActive() {
    let current = '';
    sections.forEach(sec => {
      const top = sec.getBoundingClientRect().top;
      if (top <= 120) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }
})();


/* ─────────────────────────────────────────────
   4. HERO CANVAS — animated particle grid
───────────────────────────────────────────── */
(function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles, animId;

  const PARTICLE_COUNT = 60;
  const CYAN   = '13,245,227';
  const AMBER  = '255,170,0';
  const VIOLET = '123,79,255';
  const COLORS = [CYAN, AMBER, VIOLET];

  function resize() {
    W = canvas.offsetWidth;
    H = canvas.offsetHeight;
    canvas.width  = W;
    canvas.height = H;
  }

  function createParticle() {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    return {
      x:    Math.random() * W,
      y:    Math.random() * H,
      r:    Math.random() * 1.5 + 0.3,
      vx:   (Math.random() - 0.5) * 0.35,
      vy:   (Math.random() - 0.5) * 0.35,
      a:    Math.random() * 0.5 + 0.1,
      color,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, createParticle);
  }

  function drawGrid() {
    // Subtle perspective grid lines
    ctx.strokeStyle = 'rgba(13,245,227,0.04)';
    ctx.lineWidth = 1;
    const spacing = 70;
    for (let x = 0; x < W; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  }

  function drawConnections() {
    // Draw lines between nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const a = (1 - dist / 120) * 0.15;
          ctx.strokeStyle = `rgba(${particles[i].color},${a})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  let mouseX = W / 2, mouseY = H / 2;
  canvas.parentElement.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawGrid();

    particles.forEach(p => {
      // Slight mouse attraction
      const dx = mouseX - p.x;
      const dy = mouseY - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 200) {
        p.vx += dx / dist * 0.015;
        p.vy += dy / dist * 0.015;
      }

      // Speed limit
      const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (speed > 1) { p.vx /= speed; p.vy /= speed; }

      p.x += p.vx;
      p.y += p.vy;

      // Wrap edges
      if (p.x < 0)  p.x = W;
      if (p.x > W)  p.x = 0;
      if (p.y < 0)  p.y = H;
      if (p.y > H)  p.y = 0;

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.a})`;
      ctx.fill();
    });

    drawConnections();
    animId = requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => {
    cancelAnimationFrame(animId);
    init();
    animate();
  });

  init();
  animate();
})();


/* ─────────────────────────────────────────────
   5. TYPEWRITER EFFECT
───────────────────────────────────────────── */
(function initTypewriter() {
  const el = document.getElementById('typewriterText');
  if (!el) return;

  const words = ['Internet.', 'Future.', 'Web.', 'People.'];
  let wordIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let timeout;

  function type() {
    const word = words[wordIdx];

    if (!isDeleting) {
      el.textContent = word.slice(0, ++charIdx);
      if (charIdx === word.length) {
        // Pause at end before deleting
        timeout = setTimeout(() => { isDeleting = true; type(); }, 1800);
        return;
      }
    } else {
      el.textContent = word.slice(0, --charIdx);
      if (charIdx === 0) {
        isDeleting = false;
        wordIdx = (wordIdx + 1) % words.length;
      }
    }

    timeout = setTimeout(type, isDeleting ? 55 : 90);
  }

  // Start after hero loads
  setTimeout(type, 1600);
})();


/* ─────────────────────────────────────────────
   6. SCROLL REVEAL (IntersectionObserver)
───────────────────────────────────────────── */
(function initScrollReveal() {
  const items = document.querySelectorAll('.reveal-item');
  // Skip hero items — handled separately in loader
  const nonHeroItems = Array.from(items).filter(el => !el.closest('.hero'));

  if (!('IntersectionObserver' in window)) {
    nonHeroItems.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');

        // Trigger skill bars when skill cards become visible
        if (entry.target.classList.contains('skill-card')) {
          const bar = entry.target.querySelector('.sk-bar');
          if (bar) {
            setTimeout(() => {
              bar.style.width = bar.dataset.pct + '%';
            }, 100);
          }
        }

        // Trigger counters
        if (entry.target.classList.contains('hero-stats')) {
          startCounters(entry.target);
        }

        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  nonHeroItems.forEach(el => observer.observe(el));
})();


/* ─────────────────────────────────────────────
   7. ANIMATED COUNTERS
───────────────────────────────────────────── */
function startCounters(container) {
  const counters = (container || document).querySelectorAll('.counter');
  counters.forEach(el => {
    const target = parseInt(el.dataset.target);
    const duration = 1400;
    const step = 16;
    const increment = target / (duration / step);
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.floor(current);
    }, step);
  });
}


/* ─────────────────────────────────────────────
   8. TIMELINE FILL ANIMATION
───────────────────────────────────────────── */
(function initTimeline() {
  const fill    = document.getElementById('tlFill');
  const timeline = document.getElementById('timeline');
  if (!fill || !timeline) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const rect  = timeline.getBoundingClientRect();
        const docH  = document.documentElement.scrollHeight;
        // Animate fill as user scrolls through section
        function onScroll() {
          const tlRect   = timeline.getBoundingClientRect();
          const viewH    = window.innerHeight;
          const progress = Math.min(
            Math.max((viewH - tlRect.top) / (tlRect.height + viewH * 0.3), 0),
            1
          );
          fill.style.height = (progress * 100) + '%';
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
      }
    });
  }, { threshold: 0.05 });

  observer.observe(timeline);
})();


/* ─────────────────────────────────────────────
   9. AVATAR — mouse parallax effect
───────────────────────────────────────────── */
(function initAvatarParallax() {
  const wrap  = document.getElementById('avatarWrap');
  const frame = document.getElementById('avatarFrame');
  if (!wrap || !frame) return;

  // Only on non-touch
  if (!window.matchMedia('(hover: hover)').matches) return;

  let targetRX = 0, targetRY = 0;
  let currentRX = 0, currentRY = 0;
  let rafId;

  wrap.addEventListener('mousemove', (e) => {
    const rect = wrap.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const dx   = (e.clientX - cx) / (rect.width  / 2);
    const dy   = (e.clientY - cy) / (rect.height / 2);
    targetRX = dy * -8;   // vertical mouse = tilt up/down
    targetRY = dx *  8;   // horizontal mouse = tilt left/right
  });

  wrap.addEventListener('mouseleave', () => {
    targetRX = 0;
    targetRY = 0;
  });

  function animate() {
    currentRX += (targetRX - currentRX) * 0.08;
    currentRY += (targetRY - currentRY) * 0.08;
    frame.style.transform =
      `perspective(800px) rotateX(${currentRX}deg) rotateY(${currentRY}deg)`;
    rafId = requestAnimationFrame(animate);
  }
  animate();
})();


/* ─────────────────────────────────────────────
   10. CONTACT FORM
───────────────────────────────────────────── */
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const btn     = document.getElementById('submitBtn');
  const success = document.getElementById('formSuccess');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name  = document.getElementById('fName').value.trim();
    const email = document.getElementById('fEmail').value.trim();
    const msg   = document.getElementById('fMsg').value.trim();

    // Basic validation
    if (!name || !email || !msg) {
      shakeForm();
      return;
    }
    if (!isValidEmail(email)) {
      shakeForm();
      return;
    }

    // Simulate send (replace with real API call later)
    btn.disabled = true;
    btn.querySelector('.btn-text').textContent = 'Sending...';

    setTimeout(() => {
      form.reset();
      btn.disabled = false;
      btn.querySelector('.btn-text').textContent = 'Send Message';
      success.classList.add('show');
      setTimeout(() => success.classList.remove('show'), 5000);
    }, 1200);
  });

  function shakeForm() {
    form.style.animation = 'shake 0.4s ease';
    setTimeout(() => { form.style.animation = ''; }, 400);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
})();


/* ─────────────────────────────────────────────
   11. SMOOTH SCROLL for anchor links
───────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 70; // nav height
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ─────────────────────────────────────────────
   12. SKILL BARS — trigger if already in view
───────────────────────────────────────────── */
// Also check on page load if any skill cards are visible without scrolling
window.addEventListener('load', () => {
  document.querySelectorAll('.skill-card').forEach(card => {
    const rect = card.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      const bar = card.querySelector('.sk-bar');
      if (bar) {
        setTimeout(() => { bar.style.width = bar.dataset.pct + '%'; }, 300);
      }
    }
  });
});


/* ─────────────────────────────────────────────
   13. KEYFRAME INJECTION for form shake
───────────────────────────────────────────── */
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%      { transform: translateX(-8px); }
    40%      { transform: translateX(8px); }
    60%      { transform: translateX(-5px); }
    80%      { transform: translateX(5px); }
  }
`;
document.head.appendChild(shakeStyle);


/* ─────────────────────────────────────────────
   14. FOOTER YEAR (auto-update)
───────────────────────────────────────────── */
(function updateYear() {
  const yearEls = document.querySelectorAll('.footer-year');
  const yr = new Date().getFullYear();
  yearEls.forEach(el => { el.textContent = yr; });
})();

/* Aggressive failsafe: hide any small, top-aligned element that only contains "About"
   on mobile devices. This avoids removing nav links or the hamburger by skipping
   elements inside `.nav` or `.footer`. */
(function hideFloatingAboutOnMobile() {
  function looksLikeStickyAbout(el, navHeight) {
    if (!el || !el.offsetParent) return false; // not visible
    if (el.closest('.nav') || el.closest('footer') || el.closest('.nav-mobile')) return false;
    const text = (el.textContent || '').trim();
    if (!text) return false;
    // Match 'About' or '001 — About' or strings ending with 'About'
    if (!/\bAbout\b$/i.test(text)) return false;
    const rect = el.getBoundingClientRect();
    // Must be near the top of the viewport and relatively short in height
    if (rect.top < 0 || rect.top > navHeight + 80) return false;
    if (rect.height > 140) return false;
    // Don't hide anchors that are clearly part of navigation (in case structure differs)
    const role = el.getAttribute('role') || '';
    if (role.toLowerCase() === 'navigation') return false;
    return true;
  }

  function apply() {
    if (window.innerWidth > 960) return; // desktop - no change
    const nav = document.getElementById('nav');
    const navHeight = nav ? nav.getBoundingClientRect().height : 70;
    const all = Array.from(document.body.querySelectorAll('*'));
    all.forEach(el => {
      try {
        if (looksLikeStickyAbout(el, navHeight)) {
          el.style.display = 'none';
          el.setAttribute('data-hidden-by', 'hideFloatingAboutOnMobile');
        }
      } catch (e) { /* ignore */ }
    });
  }

  window.addEventListener('DOMContentLoaded', apply);
  window.addEventListener('load', apply);
  window.addEventListener('resize', apply);
  apply();
})();
