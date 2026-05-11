/* =============================================
   Kudos Vein — script.js
   ============================================= */

// --- Navigation: scroll behavior ---
const nav = document.getElementById('nav');

window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
}, { passive: true });

// --- Navigation: mobile toggle ---
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('is-open');
  navToggle.classList.toggle('is-open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('is-open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// --- Reveal on scroll (Intersection Observer) ---
const revealEls = document.querySelectorAll('.reveal');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

revealEls.forEach(el => observer.observe(el));

// --- Text Scramble Effect ---
class TextScramble {
  constructor(el) {
    this.el = el;
    this.chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%&!?';
    this.frame = null;
  }

  setText(newText, delay = 0) {
    // Each character: { final, current, done, frameStart }
    const queue = Array.from(newText).map((char, i) => ({
      final: char,
      current: char === ' ' ? ' ' : this._rand(),
      done: false,
      frameStart: Math.floor(delay / 16) + i * 3,
    }));

    let frameCount = 0;
    cancelAnimationFrame(this.frame);

    const update = () => {
      let output = '';
      let allDone = true;

      queue.forEach(item => {
        if (item.done || item.final === ' ') {
          output += item.final;
          return;
        }
        if (frameCount < item.frameStart) {
          output += `<span class="scramble-char">${item.current}</span>`;
          allDone = false;
          return;
        }
        // Resolve after a few frames of scrambling
        const progress = frameCount - item.frameStart;
        if (progress > 8) {
          item.done = true;
          output += item.final;
        } else {
          item.current = this._rand();
          output += `<span class="scramble-char">${item.current}</span>`;
          allDone = false;
        }
      });

      this.el.innerHTML = output;
      frameCount++;

      if (!allDone) {
        this.frame = requestAnimationFrame(update);
      }
    };

    this.frame = requestAnimationFrame(update);
  }

  _rand() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

// --- Hero: stagger initial reveal ---
document.addEventListener('DOMContentLoaded', () => {
  const heroReveals = document.querySelectorAll('.hero .reveal');

  // Animate sub and tagline with simple fade
  heroReveals.forEach((el, i) => {
    if (!el.classList.contains('hero__title')) {
      setTimeout(() => el.classList.add('is-visible'), 200 + i * 150);
    }
  });

  // Scramble each word in the hero title
  const titleSpans = document.querySelectorAll('.hero__title span');
  titleSpans.forEach((span, i) => {
    const original = span.textContent.trim();
    span.textContent = '';

    setTimeout(() => {
      span.classList.add('is-visible');
      const scrambler = new TextScramble(span);
      scrambler.setText(original, 0);
    }, 400 + i * 300);
  });
});

// --- Smooth active link highlight on scroll ---
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav__links a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navAnchors.forEach(a => {
        a.style.color = a.getAttribute('href') === `#${id}`
          ? 'var(--white)'
          : '';
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));
