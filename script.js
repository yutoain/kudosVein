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

// --- Navigation: overlay toggle ---
const navToggle = document.getElementById('navToggle');
const navOverlay = document.getElementById('navOverlay');

function openOverlay() {
  navOverlay.classList.add('is-open');
  navToggle.classList.add('is-open');
  navToggle.setAttribute('aria-expanded', 'true');
  navOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeOverlay() {
  navOverlay.classList.remove('is-open');
  navToggle.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
  navOverlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

navToggle.addEventListener('click', () => {
  navOverlay.classList.contains('is-open') ? closeOverlay() : openOverlay();
});

// Close on overlay link click
navOverlay.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeOverlay);
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeOverlay();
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

// --- ECG Reveal: path-coordinate based scanner for logo ---
function startECGReveal(img) {
  const wrapper = img.parentElement;
  wrapper.style.position = 'relative';

  const W = window.innerWidth;
  const H = img.offsetHeight;
  if (!W || !H) return;

  const rect = img.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const DURATION = 2600;

  img.style.opacity = '0';
  img.style.transition = 'none';

  const PATH = [
    [0.00, 0.50],  //  1
    [0.25, 0.50],  
    [0.26, 0.42],   
    [0.29, 0.68],  
    [0.30, 0.50],  
    [0.32, 0.65],
    [0.34, 0.35], 
    [0.35, 0.47],  
    [0.36, 0.25],   
    [0.38, 0.65],  
    [0.385, 0.50],  
    [0.40, 0.78],  
    [0.41, 0.50],  
    [0.43, 0.68],  
    [0.45, 0.40],   
    [0.458, 0.48],  
    [0.49, 0.00],//17
    [0.52, 1],//18
    [0.54, 0.30],  
    [0.56, 0.60],  
    [0.57, 0.50],  
    [0.58, 0.63],  
    [0.59, 0.60],    
    [0.60, 0.80],  
    [0.61, 0.35],  
    [0.62, 0.60], 
    [0.63, 0.50],   
    [0.64, 0.55], 
    [0.65, 0.48], 
    [0.66, 0.57], 
    [0.67, 0.50],
    [1.00, 0.50],
  ];

  // Convert to canvas pixels, compute cumulative arc-length
  const pts = PATH.map(([nx, ny]) => [nx * W, ny * H]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const totalLen = cum[cum.length - 1];
  const trailLen = totalLen * 0.30;

  function getPointAt(dist) {
    const d = Math.min(Math.max(dist, 0), totalLen);
    for (let i = 1; i < pts.length; i++) {
      if (cum[i] >= d) {
        const t = (d - cum[i - 1]) / (cum[i] - cum[i - 1]);
        return [
          pts[i - 1][0] + t * (pts[i][0] - pts[i - 1][0]),
          pts[i - 1][1] + t * (pts[i][1] - pts[i - 1][1]),
        ];
      }
    }
    return pts[pts.length - 1];
  }

  const ecgCanvas = document.createElement('canvas');
  ecgCanvas.width = Math.round(W * dpr);
  ecgCanvas.height = Math.round(H * dpr);
  ecgCanvas.style.cssText = `position:fixed;top:${rect.top}px;left:0;`
    + `width:${W}px;height:${H}px;pointer-events:none;z-index:9998;`;
  document.body.appendChild(ecgCanvas);

  const ctx = ecgCanvas.getContext('2d');
  ctx.scale(dpr, dpr);

  let startTime = null;

  function frame(ts) {
    if (!startTime) startTime = ts;
    const progress = Math.min((ts - startTime) / DURATION, 1);
    const headDist = progress * totalLen;
    const tailDist = Math.max(0, headDist - trailLen);

    ctx.clearRect(0, 0, W, H);

    if (headDist > 0) {
      const tailPt = getPointAt(tailDist);
      const headPt = getPointAt(headDist);

      // Gradient fades from transparent tail to bright head
      const grad = ctx.createLinearGradient(tailPt[0], tailPt[1], headPt[0], headPt[1]);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.4, 'rgba(255,255,255,0.55)');
      grad.addColorStop(1, 'rgba(255,255,255,1)');

      ctx.beginPath();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(255,255,255,0.9)';
      ctx.shadowBlur = 16;

      const SAMPLES = 200;
      for (let s = 0; s <= SAMPLES; s++) {
        const [px, py] = getPointAt(tailDist + (s / SAMPLES) * (headDist - tailDist));
        s === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Glowing tip dot
      ctx.shadowBlur = 28;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(headPt[0], headPt[1], 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      ecgCanvas.style.transition = 'opacity 0.3s ease';
      ecgCanvas.style.opacity = '0';
      img.style.opacity = '';
      img.style.transition = '';
      img.classList.add('ecg-done');
      const heroPhoto = document.querySelector('.hero__photo');
      if (heroPhoto) heroPhoto.classList.add('is-revealed');
      setTimeout(() => ecgCanvas.remove(), 300);
    }
  }

  requestAnimationFrame(frame);
}

// --- Hero: stagger initial reveal ---
document.addEventListener('DOMContentLoaded', () => {
  const heroSub = document.querySelector('.hero__sub');
  const heroTagline = document.querySelector('.hero__tagline');
  const logoImg = document.querySelector('.hero__logo-img');

  if (heroSub) setTimeout(() => heroSub.classList.add('is-visible'), 200);
  if (heroTagline) setTimeout(() => heroTagline.classList.add('is-visible'), 720);

  if (logoImg) {
    const run = () => setTimeout(() => startECGReveal(logoImg), 400);
    if (logoImg.complete && logoImg.naturalWidth > 0) run();
    else logoImg.addEventListener('load', run);
  }
});