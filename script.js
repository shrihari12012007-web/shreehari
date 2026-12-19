/* ============================================================
   SHREE HARI S B — PORTFOLIO INTERACTION SCRIPT
   • Navbar scroll state & active section spy
   • Accessible mobile navigation drawer
   • Scroll fade & sequential Experience card reveal
   • Interactive "How do I work" 4-step switcher
   • Sticky project stacking + category filtering
   • Accessible Project Case Study modal
   • Live GitHub API sync + interactive Repository Carousel
   • FAQ accordion
   • Footer quick email pill -> pre-filled Contact Form modal
   • Validated FormSubmit delivery with honeypot & honest states
   • Back-to-top circular progress button
   ============================================================ */

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── 0. SCROLL-TO-OPEN EDITORIAL MOSAIC INTRO (Vadim-inspired -> Hero) ─
(function initVadimIntro() {
  const intro = document.getElementById('vadimIntro');
  const canvas = document.getElementById('vadimCanvas');
  const preloader = document.getElementById('vadimPreloader');
  const stage = document.getElementById('vadimStage');
  const sigSvg = document.getElementById('vadimSigSvg');
  const sigPath = document.getElementById('vadimSigPath');
  const sigTip = document.getElementById('vadimSigTip');
  const skipBtn = document.getElementById('vadimSkipBtn');
  const clockEl = document.getElementById('vadimClockText');
  if (!intro || !canvas) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    intro.style.display = 'none';
    return;
  }

  document.body.classList.add('vadim-locked');

  if (clockEl) {
    try {
      const timeStr = new Date().toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      clockEl.textContent = `Davangere, India (${timeStr})`;
    } catch (_) {}
  }

  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let vw = window.innerWidth || 1440;
  let vh = window.innerHeight || 900;

  function resize() {
    vw = window.innerWidth || 1440;
    vh = window.innerHeight || 900;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  const tiles = [];
  const stars = Array.from({ length: 95 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.7 + Math.random() * 1.2,
    a: 0.14 + Math.random() * 0.44
  }));

  function buildTilesFromImage(img) {
    const natRatio = (img.naturalWidth && img.naturalHeight) ? (img.naturalWidth / img.naturalHeight) : 0.75;
    const cols = vw < 700 ? 58 : 78;
    const rows = Math.round(cols / natRatio);
    const off = document.createElement('canvas');
    off.width = cols;
    off.height = rows;
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0, cols, rows);
    let data;
    try {
      data = octx.getImageData(0, 0, cols, rows).data;
    } catch (_) {
      buildFallbackPortrait();
      return;
    }

    const portraitH = Math.min(vh * 0.7, 620);
    const portraitW = portraitH * natRatio;
    const startX = (vw - portraitW) * 0.5;
    const startY = Math.max(44, vh * 0.055);
    const stepX = portraitW / cols;
    const stepY = portraitH / rows;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = (y * cols + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        // Smooth natural oval vignette (no hard box edges)
        const nx = (x / cols - 0.5) * 2;
        const ny = (y / rows - 0.5) * 2;
        const ovalDist = nx * nx * 1.12 + ny * ny * 0.88;
        const edgeFade = Math.max(0, 1 - Math.max(0, ovalDist - 0.44) / 0.56);
        if (edgeFade <= 0.06) continue;
        if (lum < 0.08 && Math.random() > 0.12) continue;
        if (edgeFade < 0.48 && Math.random() > edgeFade * 1.45) continue;

        const tx = startX + x * stepX;
        const ty = startY + y * stepY;

        // Chiaroscuro B&W halftone dot shading: crisp white dots on lit highlights, muted grey on shadow side
        const shade = Math.max(0, Math.min(1, lum * 0.88 + nx * 0.24));
        const gray = Math.round(95 + shade * 160);
        const alpha = Math.min(0.98, (0.14 + shade * 0.84) * edgeFade);
        const color = `rgba(${gray},${gray},${gray},${alpha.toFixed(2)})`;
        const radius = Math.max(0.85, stepX * (0.16 + shade * 0.34));

        const cx = vw * 0.5;
        const cy = vh * 0.42;
        tiles.push({
          tx,
          ty,
          sx: cx + (Math.random() - 0.5) * vw * 1.35,
          sy: cy + (Math.random() - 0.5) * vh * 1.25,
          fx: cx + (tx - cx) * (2.6 + Math.random() * 1.8),
          fy: cy + (ty - cy) * (2.6 + Math.random() * 1.8),
          size: radius,
          color,
          delay: Math.random() * 0.2
        });
      }
    }
    if (tiles.length < 150) buildFallbackPortrait();
  }

  function buildFallbackPortrait() {
    const cx = vw * 0.5;
    const cy = vh * 0.42;
    for (let i = 0; i < 650; i++) {
      const a = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * Math.min(vw, vh) * 0.26;
      const tx = cx + Math.cos(a) * rad * 0.78;
      const ty = cy + Math.sin(a) * rad;
      const isRight = tx >= cx;
      tiles.push({
        tx,
        ty,
        sx: cx + (Math.random() - 0.5) * vw * 1.3,
        sy: cy + (Math.random() - 0.5) * vh * 1.2,
        fx: cx + (tx - cx) * 3.2,
        fy: cy + (ty - cy) * 3.2,
        size: isRight ? 2.4 : 1.3,
        color: isRight ? 'rgba(245, 245, 248, 0.85)' : 'rgba(150, 155, 165, 0.28)',
        delay: Math.random() * 0.2
      });
    }
  }

  const portraitImg = new Image();
  portraitImg.onload = () => buildTilesFromImage(portraitImg);
  portraitImg.onerror = buildFallbackPortrait;
  portraitImg.src = 'photo.jpg';

  const LIGHT_SLIDE_PALETTES = [
    { bg: '#F7F3E9', ink: '#141418', accent: '#EAB308', label: 'NC' },
    { bg: '#E9F1FE', ink: '#111827', accent: '#3B82F6', label: 'AI' },
    { bg: '#E6F7EF', ink: '#0F172A', accent: '#10B981', label: 'CV' },
    { bg: '#EFEAFE', ink: '#18181B', accent: '#8B5CF6', label: 'EC' },
    { bg: '#FDEEE8', ink: '#18181B', accent: '#F97316', label: 'ST' },
    { bg: '#FBF2D6', ink: '#141418', accent: '#CA8A04', label: 'SH' }
  ];
  const slideThumbs = LIGHT_SLIDE_PALETTES.map((pal) => {
    const off = document.createElement('canvas');
    off.width = 64;
    off.height = 42;
    const octx = off.getContext('2d');
    octx.fillStyle = pal.bg;
    octx.fillRect(0, 0, 64, 42);
    octx.fillStyle = pal.accent;
    octx.fillRect(6, 7, 14, 3);
    octx.fillStyle = pal.ink;
    octx.font = 'bold 11px Georgia, serif';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillText(pal.label, 32, 23);
    octx.fillStyle = 'rgba(20, 20, 24, 0.18)';
    octx.fillRect(16, 33, 32, 2);
    octx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    octx.lineWidth = 1.5;
    octx.strokeRect(0.75, 0.75, 62.5, 40.5);
    return off;
  });

  const sigLen = sigPath ? sigPath.getTotalLength() : 0;
  if (sigPath && sigLen) {
    sigPath.style.strokeDasharray = String(sigLen);
    sigPath.style.strokeDashoffset = String(sigLen);
  }

  const tStart = performance.now();
  const tunnelEl = document.getElementById('vadimTunnel');
  const cardsLayer = document.getElementById('vadimCardsLayer');
  const hoverPill = document.getElementById('vadimHoverPill');
  const hudIndex = document.getElementById('vadimHudIndex');
  const hudTitle = document.getElementById('vadimHudTitle');
  const hudCat = document.getElementById('vadimHudCat');
  const hudCounter = document.getElementById('vadimHudCounter');
  const backHomeBtn = document.getElementById('vadimBackHomeBtn');
  const enterSiteBtn = document.getElementById('vadimEnterSiteBtn');

  const drawerEl = document.getElementById('vadimDrawer');
  const drawerClose = document.getElementById('vadimDrawerClose');
  const drawerCopy = document.getElementById('vadimDrawerCopy');
  const drawerPrimary = document.getElementById('vadimDrawerPrimary');
  const drawerCat = document.getElementById('vadimDrawerCat');
  const drawerTitle = document.getElementById('vadimDrawerTitle');
  const drawerDesc = document.getElementById('vadimDrawerDesc');
  const drawerImg = document.getElementById('vadimDrawerImg');
  const drawerSolution = document.getElementById('vadimDrawerSolution');
  const drawerTech = document.getElementById('vadimDrawerTech');
  const startProjectBtn = document.getElementById('vadimStartProjectBtn');
  const drawerFullBtn = document.getElementById('vadimDrawerFullBtn');

  const TUNNEL_WORKS = [
    {
      index: '001',
      id: 'nova-cuts',
      title: 'Nova Cuts',
      cat: 'Web Application',
      img: 'img/projects/nova-cuts.svg',
      liveUrl: 'https://nova-cuts.onrender.com/',
      githubUrl: 'https://github.com/shrihari12012007-web/nova-cuts',
      desc: 'A modern grooming and appointment web platform featuring interactive service catalog selection, booking validation, and responsive dark UI deployed on Render.',
      solution: 'Built a web portal with an interactive service catalog, time-slot selection, transparent pricing summaries, and a responsive layout deployed on Render.',
      tech: ['HTML5', 'CSS3', 'JavaScript', 'Render']
    },
    {
      index: '002',
      id: 'panda-ai',
      title: 'Panda AI',
      cat: 'AI & Voice',
      img: 'img/projects/panda-ai.svg',
      liveUrl: null,
      githubUrl: 'https://github.com/shrihari12012007-web',
      desc: 'Desktop conversational AI voice assistant powered by Google Gemini API with speech recognition, Edge TTS vocalization, and OS command automation.',
      solution: 'Created a modular Python voice assistant integrating Google Gemini API for conversational reasoning with speech recognition and edge text-to-speech output.',
      tech: ['Python', 'Gemini API', 'SpeechRecognition', 'Edge TTS', 'Pygame']
    },
    {
      index: '003',
      id: 'hand-gesture',
      title: 'Hand Gesture Camera',
      cat: 'Computer Vision',
      img: 'img/projects/hand-gesture.svg',
      liveUrl: null,
      githubUrl: 'https://github.com/shrihari12012007-web/Hand_Gesture_Camera.',
      desc: 'Touchless computer vision camera controller tracking 21 hand landmarks in real time via OpenCV and Google MediaPipe.',
      solution: 'Built a touchless computer vision controller that tracks 21 hand landmarks in real time via MediaPipe and triggers capture from recognized gestures.',
      tech: ['Python', 'OpenCV', 'MediaPipe', 'NumPy', 'Android Studio']
    },
    {
      index: '004',
      id: 'srinidhi-eye-care',
      title: 'Srinidhi Eye Care',
      cat: 'Healthcare Web App',
      img: 'img/projects/srinidhi-eye-care.svg',
      liveUrl: 'https://shrihari12012007-web.github.io/srinidhi-eye-care/',
      githubUrl: 'https://github.com/shrihari12012007-web/srinidhi-eye-care',
      desc: 'Responsive ophthalmology clinic portal presenting clinical specialties, eyewear collections, clinic hours, and direct inquiry actions.',
      solution: 'Built a responsive clinic portal presenting specialties, eyewear studio collections, clinic hours, and direct inquiry actions on GitHub Pages.',
      tech: ['HTML5', 'CSS3', 'JavaScript', 'GitHub Pages']
    },
    {
      index: '005',
      id: 'strategy-tracker',
      title: 'Strategy Tracker',
      cat: 'Productivity Tool',
      img: 'img/projects/strategy-tracker.svg',
      liveUrl: 'https://strategy-tracker-nine.vercel.app/',
      githubUrl: 'https://github.com/shrihari12012007-web/Strategy-Tracker',
      desc: 'Lightweight personal execution tracker with SVG circular progress rings, priority checklists, and persistent browser storage.',
      solution: 'Developed a lightweight web app with SVG progress rings, priority checklists, and persistent browser storage deployed on Vercel.',
      tech: ['HTML5', 'CSS3', 'JavaScript', 'SVG', 'Vercel']
    },
    {
      index: '006',
      id: 'study-hub',
      title: 'Study Resource Hub',
      cat: 'Education',
      img: 'img/projects/study-hub.svg',
      liveUrl: 'https://shrihari12012007-web.github.io/STUDY/',
      githubUrl: 'https://github.com/shrihari12012007-web/STUDY',
      desc: 'Structured Computer Science Engineering academic portal organizing core subjects, revision notes, and reference links.',
      solution: 'Organized syllabus notes, core revision subjects, and learning resources into a clean, fast-loading static portal on GitHub Pages.',
      tech: ['HTML5', 'CSS3', 'JavaScript', 'GitHub Pages']
    }
  ];

  const WORK_Z = [0.22, 0.36, 0.50, 0.64, 0.78, 0.92];
  const WORK_OFFSETS = [
    { x: 0, y: -12 },
    { x: -95, y: 18 },
    { x: 105, y: -22 },
    { x: -80, y: -16 },
    { x: 92, y: 20 },
    { x: 0, y: -8 }
  ];

  const cardEls = [];
  let activeDrawerWork = null;

  function openDrawer(work) {
    if (!drawerEl || !work) return;
    activeDrawerWork = work;
    if (drawerCat) drawerCat.textContent = work.cat;
    if (drawerTitle) drawerTitle.textContent = work.title;
    if (drawerDesc) drawerDesc.textContent = work.desc;
    if (drawerImg) {
      drawerImg.src = work.img;
      drawerImg.alt = `${work.title} preview`;
    }
    if (drawerSolution) drawerSolution.textContent = work.solution;
    if (drawerTech) {
      drawerTech.innerHTML = work.tech.map((t) => `<span>${t}</span>`).join('');
    }
    if (drawerPrimary) {
      const targetUrl = work.liveUrl || work.githubUrl;
      drawerPrimary.href = targetUrl;
      drawerPrimary.innerHTML = work.liveUrl ? 'Live Demo &#8599;' : 'View GitHub &#8599;';
    }
    intro.classList.add('drawer-open');
    drawerEl.classList.add('open');
    drawerEl.setAttribute('aria-hidden', 'false');
    if (hoverPill) hoverPill.classList.remove('visible');
  }

  function closeDrawer() {
    if (!drawerEl) return;
    intro.classList.remove('drawer-open');
    drawerEl.classList.remove('open');
    drawerEl.setAttribute('aria-hidden', 'true');
    activeDrawerWork = null;
  }

  if (cardsLayer) {
    TUNNEL_WORKS.forEach((work, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vadim-card-3d';
      btn.setAttribute('aria-label', `Inspect ${work.title}`);
      btn.innerHTML = `<img src="${work.img}" alt="${work.title}" loading="eager">`;
      btn.addEventListener('click', () => {
        scrollTarget = WORK_Z[idx];
        openDrawer(work);
      });
      btn.addEventListener('mouseenter', () => {
        if (!hoverPill || drawerEl?.classList.contains('open')) return;
        hoverPill.textContent = work.title;
        hoverPill.classList.add('visible');
      });
      btn.addEventListener('mousemove', (e) => {
        if (!hoverPill || !hoverPill.classList.contains('visible')) return;
        hoverPill.style.left = `${e.clientX}px`;
        hoverPill.style.top = `${e.clientY}px`;
      });
      btn.addEventListener('mouseleave', () => {
        if (hoverPill) hoverPill.classList.remove('visible');
      });
      cardsLayer.appendChild(btn);
      cardEls.push(btn);
    });
  }

  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerCopy) {
    drawerCopy.addEventListener('click', () => {
      const url = activeDrawerWork ? (activeDrawerWork.liveUrl || activeDrawerWork.githubUrl) : window.location.href;
      if (navigator.clipboard && url) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      const prev = drawerCopy.textContent;
      drawerCopy.textContent = 'Copied!';
      setTimeout(() => { drawerCopy.textContent = prev; }, 1400);
    });
  }
  if (startProjectBtn) {
    startProjectBtn.addEventListener('click', () => {
      closeDrawer();
      completeExit();
      setTimeout(() => {
        const trigger = document.querySelector('[data-open-contact]');
        if (trigger) trigger.click();
      }, 360);
    });
  }
  if (drawerFullBtn) {
    drawerFullBtn.addEventListener('click', () => {
      closeDrawer();
      completeExit();
    });
  }

  let scrollTarget = 0;
  let scrollProgress = 0;
  let exited = false;
  let rafId = null;
  let touchStartY = 0;
  let lastFocalIdx = -1;

  function completeExit() {
    if (exited) return;
    exited = true;
    closeDrawer();
    intro.classList.add('exiting');
    document.body.classList.remove('vadim-locked');
    window.scrollTo(0, 0);
    setTimeout(() => {
      if (rafId) cancelAnimationFrame(rafId);
      intro.style.display = 'none';
    }, 660);
  }

  let tunnelStayMode = false;
  window.openVadimShowcase = (keepTunnel = false) => {
    exited = false;
    tunnelStayMode = Boolean(keepTunnel);
    scrollTarget = 0;
    scrollProgress = 0;
    intro.style.display = '';
    intro.classList.remove('exiting');
    document.body.classList.add('vadim-locked');
    window.scrollTo(0, 0);
    rafId = requestAnimationFrame(frame);
  };

  function nudgeTunnel(delta) {
    if (exited) return;
    if (drawerEl && drawerEl.classList.contains('open')) return;
    scrollTarget = Math.max(0, Math.min(1.16, scrollTarget + delta));
    if (!tunnelStayMode && delta > 0 && scrollTarget >= 0.06) {
      scrollTarget = 0.42;
    } else if (scrollTarget >= 1.12) {
      completeExit();
    }
  }

  window.addEventListener('wheel', (e) => {
    if (exited) return;
    if (drawerEl && drawerEl.classList.contains('open')) return;
    nudgeTunnel(e.deltaY / 1500);
  }, { passive: true });

  window.addEventListener('touchstart', (e) => {
    if (exited || !e.touches.length) return;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (exited || !e.touches.length) return;
    if (drawerEl && drawerEl.classList.contains('open')) return;
    const dy = touchStartY - e.touches[0].clientY;
    touchStartY = e.touches[0].clientY;
    nudgeTunnel(dy / 780);
  }, { passive: true });

  function updateTunnelCards() {
    if (!tunnelEl) return;
    const inTunnel = tunnelStayMode && scrollProgress > 0.025;
    tunnelEl.classList.toggle('active', inTunnel);
    tunnelEl.setAttribute('aria-hidden', inTunnel ? 'false' : 'true');
    if (!inTunnel) {
      if (hoverPill) hoverPill.classList.remove('visible');
      return;
    }

    let nearestIdx = 0;
    let nearestDist = Infinity;

    cardEls.forEach((el, idx) => {
      const zDiff = WORK_Z[idx] - scrollProgress; // positive = ahead, negative = passed behind
      const absD = Math.abs(zDiff);
      if (absD < nearestDist) {
        nearestDist = absD;
        nearestIdx = idx;
      }

      // Perspective Z mapping: cards emerge straight out of the portrait center (scale 0.08 -> 1.0)
      let scale = 1;
      let opacity = 0;
      let tx = WORK_OFFSETS[idx].x * (zDiff * 2.6);
      let ty = WORK_OFFSETS[idx].y * (zDiff * 2.6);

      if (zDiff >= 0) {
        scale = Math.max(0.08, 1 / (1 + zDiff * 6.5));
        const maxRange = idx === 0 && scrollProgress < 0.22 ? 0.20 : 0.13;
        opacity = zDiff > maxRange ? 0 : Math.max(0, Math.min(1, 1 - zDiff / maxRange));
      } else {
        scale = 1 + Math.abs(zDiff) * 4.5;
        opacity = Math.max(0, 1 - Math.abs(zDiff) * 9.5);
        tx *= 2.2;
        ty *= 2.2;
      }

      const blurPx = absD > 0.06 ? Math.min(3.5, (absD - 0.06) * 24) : 0;
      el.style.transform = `translate3d(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px), 0) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(Math.round(100 - zDiff * 100));
      el.style.filter = blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : '';
      el.style.pointerEvents = opacity > 0.38 && absD < 0.14 ? 'auto' : 'none';
      el.classList.toggle('is-focal', absD < 0.09);
    });

    if (nearestIdx !== lastFocalIdx) {
      lastFocalIdx = nearestIdx;
      const w = TUNNEL_WORKS[nearestIdx];
      if (hudIndex) hudIndex.textContent = w.index;
      if (hudTitle) hudTitle.textContent = w.title;
      if (hudCat) hudCat.textContent = w.cat;
      if (hudCounter) hudCounter.textContent = `${nearestIdx + 1} of ${TUNNEL_WORKS.length} works`;
    }
  }

  function frame(now) {
    if (exited) return;
    const elapsed = now - tStart;

    scrollProgress += (scrollTarget - scrollProgress) * 0.11;

    if (elapsed > 1550) {
      if (preloader) preloader.classList.add('ghost');
      if (stage) stage.classList.add('visible');
    }

    const heroFade = Math.max(0, 1 - scrollProgress * 8.5);
    if (stage) {
      stage.style.transform = scrollProgress > 0.005 ? `scale(${(1 + Math.min(0.18, scrollProgress * 1.1)).toFixed(4)})` : '';
      stage.style.opacity = elapsed > 1550 ? String(heroFade) : '0';
      stage.style.pointerEvents = heroFade > 0.2 ? 'auto' : 'none';
    }

    ctx.clearRect(0, 0, vw, vh);
    if (elapsed > 1450) {
      const fadeBg = Math.min(1, (elapsed - 1450) / 500);
      const starWarp = 1 + scrollProgress * 1.8;
      stars.forEach((s) => {
        const dx = (s.x - 0.5) * starWarp + 0.5;
        const dy = (s.y - 0.5) * starWarp + 0.5;
        ctx.fillStyle = `rgba(226, 232, 240, ${(s.a * fadeBg).toFixed(2)})`;
        ctx.fillRect(dx * vw, dy * vh, s.r, s.r);
      });

      const slideMorph = Math.min(1, Math.max(0, scrollProgress - 0.015) * 6.5);
      const portraitFade = Math.max(0, 1 - slideMorph);
      if (portraitFade > 0.01) {
        const backGrad = ctx.createRadialGradient(
          vw * 0.5, vh * 0.42, Math.min(vw, vh) * 0.08,
          vw * 0.5, vh * 0.42, Math.min(vw, vh) * 0.28
        );
        backGrad.addColorStop(0, `rgba(5, 5, 5, ${(0.96 * fadeBg * portraitFade).toFixed(2)})`);
        backGrad.addColorStop(0.68, `rgba(5, 5, 5, ${(0.88 * fadeBg * portraitFade).toFixed(2)})`);
        backGrad.addColorStop(1, 'rgba(5, 5, 5, 0)');
        ctx.fillStyle = backGrad;
        ctx.beginPath();
        ctx.ellipse(vw * 0.5, vh * 0.42, Math.min(vw, vh) * 0.24, Math.min(vw, vh) * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const mosaicElapsed = Math.max(0, elapsed - 1550) / 2300;
      const cxMid = vw * 0.5;
      const cyMid = vh * 0.46;
      const stride = slideMorph > 0.2 ? 3 : 1; // Keep 3D miniature slide field crisp & fast

      for (let i = 0; i < tiles.length; i += stride) {
        const t = tiles[i];
        const localP = Math.max(0, Math.min(1, (mosaicElapsed - t.delay) / (1 - t.delay)));
        const eased = 1 - Math.pow(1 - localP, 3);
        const ax = t.sx + (t.tx - t.sx) * eased;
        const ay = t.sy + (t.ty - t.sy) * eased;

        if (slideMorph <= 0.03) {
          ctx.globalAlpha = fadeBg;
          ctx.fillStyle = t.color;
          ctx.beginPath();
          ctx.arc(ax, ay, t.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Convert portrait dots into 3D miniature project slides flying in Z-space
          const rawZ = (((i * 0.0043 + t.delay * 2.1 - scrollProgress * 1.9) % 1) + 1) % 1;
          const depth = 0.14 + rawZ * 0.86;
          const spread = 1 / depth;
          const targetX = cxMid + (t.tx - cxMid) * 2.15 * spread;
          const targetY = cyMid + (t.ty - cyMid) * 2.15 * spread;
          const x = ax + (targetX - ax) * slideMorph;
          const y = ay + (targetY - ay) * slideMorph;

          const slideW = (10 + (1 - rawZ) * 26) * slideMorph;
          const slideH = slideW * 0.65;
          const thumb = slideThumbs[i % slideThumbs.length];

          ctx.globalAlpha = fadeBg * Math.min(0.9, (0.28 + (1 - rawZ) * 0.65) * (0.35 + slideMorph * 0.65));
          ctx.drawImage(thumb, x - slideW * 0.5, y - slideH * 0.5, slideW, slideH);
        }
      }
      ctx.globalAlpha = 1;
    }

    if (sigSvg && sigPath && sigLen && elapsed > 1750) {
      sigSvg.classList.add('active');
      sigSvg.style.opacity = String(heroFade);
      const sigP = Math.min(1, (elapsed - 1750) / 2400);
      const drawAt = sigLen * sigP;
      sigPath.style.strokeDashoffset = String((sigLen - drawAt).toFixed(1));
      if (sigTip) {
        const pt = sigPath.getPointAtLength(drawAt);
        sigTip.setAttribute('cx', pt.x.toFixed(1));
        sigTip.setAttribute('cy', pt.y.toFixed(1));
        sigTip.style.opacity = sigP > 0.96 ? String((1 - sigP) * 25) : '1';
      }
    }

    if (!tunnelStayMode && scrollTarget >= 0.42 && scrollProgress >= 0.34) {
      completeExit();
      return;
    }

    updateTunnelCards();
    rafId = requestAnimationFrame(frame);
  }

  rafId = requestAnimationFrame(frame);
  window.addEventListener('resize', resize, { passive: true });
  if (skipBtn) skipBtn.addEventListener('click', () => { scrollTarget = tunnelStayMode ? WORK_Z[0] : 0.42; });
  if (backHomeBtn) backHomeBtn.addEventListener('click', () => { closeDrawer(); scrollTarget = 0; });
  if (enterSiteBtn) enterSiteBtn.addEventListener('click', completeExit);
  document.addEventListener('keydown', (e) => {
    if (exited) return;
    if (drawerEl && drawerEl.classList.contains('open')) {
      if (e.key === 'Escape') closeDrawer();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      nudgeTunnel(0.14);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      nudgeTunnel(-0.14);
    } else if (e.key === 'Escape') {
      completeExit();
    }
  });
})();

// ── 1. NAVBAR SCROLL & ACTIVE SECTION SPY ─────────────────────
const navbar      = document.getElementById('navbar');
const navLinks    = document.querySelectorAll('.nav-pill .nav-link');
const spySections = document.querySelectorAll('#about, #projects, #education, #opensource, #faq');

function updateNavbar() {
  if (navbar) {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }
}
window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

const navLiquidIndicator = document.getElementById('navLiquidIndicator');
const navPillEl = document.getElementById('navMenu');
let activeNavLink = document.querySelector('.nav-pill .nav-link.active') || navLinks[0] || null;

function moveLiquidIndicator(target) {
  if (!navLiquidIndicator || !navPillEl || !target || window.innerWidth <= 900) return;
  const pillRect = navPillEl.getBoundingClientRect();
  const linkRect = target.getBoundingClientRect();
  const x = linkRect.left - pillRect.left - navPillEl.clientLeft;
  navLiquidIndicator.style.width = `${linkRect.width.toFixed(1)}px`;
  navLiquidIndicator.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
  navLiquidIndicator.classList.add('ready');
}

if (navLinks.length > 0 && navLiquidIndicator && navPillEl) {
  const positionToActive = () => moveLiquidIndicator(activeNavLink || navLinks[0]);
  navPillEl.addEventListener('pointermove', (e) => {
    const r = navPillEl.getBoundingClientRect();
    navPillEl.style.setProperty('--nav-spot-x', `${(e.clientX - r.left).toFixed(1)}px`);
  });
  navLinks.forEach((link) => {
    link.addEventListener('mouseenter', () => moveLiquidIndicator(link));
    link.addEventListener('focus', () => moveLiquidIndicator(link));
    link.addEventListener('click', () => {
      activeNavLink = link;
      navLinks.forEach((l) => l.classList.toggle('active', l === link));
      moveLiquidIndicator(link);
    });
  });
  navPillEl.addEventListener('mouseleave', positionToActive);
  navPillEl.addEventListener('focusout', (e) => {
    if (!navPillEl.contains(e.relatedTarget)) positionToActive();
  });
  window.addEventListener('resize', positionToActive, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(positionToActive);
  }
  requestAnimationFrame(positionToActive);
}

// Gentle pointer tilt so the water inside "Get in Touch" sloshes toward the cursor
const navCtaPill = document.querySelector('.nav-cta-pill');
if (navCtaPill) {
  navCtaPill.addEventListener('pointermove', (e) => {
    const rect = navCtaPill.getBoundingClientRect();
    const ratio = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 to 1
    navCtaPill.style.setProperty('--water-tilt', `${(ratio * 5).toFixed(2)}deg`);
  });
  navCtaPill.addEventListener('pointerleave', () => {
    navCtaPill.style.setProperty('--water-tilt', '0deg');
  });
}

if ('IntersectionObserver' in window && navLinks.length > 0) {
  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          const isMatch = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', isMatch);
          if (isMatch) {
            activeNavLink = link;
            moveLiquidIndicator(link);
          }
        });
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
  spySections.forEach((sec) => spyObserver.observe(sec));
}

// ── 2. MOBILE NAVIGATION DRAWER ───────────────────────────────
const menuBtn = document.getElementById('menuBtn');
const navMenu = document.getElementById('navMenu');

function closeMobileMenu() {
  if (menuBtn) {
    menuBtn.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
  if (navMenu) {
    navMenu.classList.remove('open');
  }
}

if (menuBtn && navMenu) {
  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navMenu.classList.toggle('open');
    menuBtn.classList.toggle('open', isOpen);
    menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  navMenu.querySelectorAll('a, button').forEach((item) => {
    item.addEventListener('click', closeMobileMenu);
  });

  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && !menuBtn.contains(e.target)) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      closeMobileMenu();
    }
  });
}

// ── 3. SCROLL FADE & SEQUENTIAL CARD REVEALS ──────────────────
const fadeEls = document.querySelectorAll('.scroll-fade, .scroll-seq');
const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  fadeEls.forEach((el) => el.classList.add('visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -40px 0px', threshold: 0.08 });

  fadeEls.forEach((el) => revealObserver.observe(el));
}

// ── 4. "HOW DO I WORK" INTERACTIVE 4-STEP SWITCHER ────────────
const WORKFLOW_STEPS = [
  {
    title: 'Step 1 : Problem Brief',
    desc: 'Define the real user problem, constraints, core flows, and what success looks like before writing code or choosing libraries.'
  },
  {
    title: 'Step 2 : Architecture & Interface',
    desc: 'Plan clean data flow, modular files, and responsive layouts so every screen stays fast, intuitive, and easy to maintain.'
  },
  {
    title: 'Step 3 : Build & Verify',
    desc: 'Implement features with Python, JavaScript, React, or MediaPipe/OpenCV, then test edge cases across desktop and mobile browsers.'
  },
  {
    title: 'Step 4 : Deploy & Refine',
    desc: 'Ship live to Render, Vercel, or GitHub Pages, verify real URLs and performance, and iterate cleanly based on feedback.'
  }
];

const stepPills   = document.querySelectorAll('.step-pill');
const wfStepTitle = document.getElementById('wfStepTitle');
const wfStepDesc  = document.getElementById('wfStepDesc');

if (stepPills.length > 0 && wfStepTitle && wfStepDesc) {
  stepPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const idx = Number(pill.getAttribute('data-step') || 0);
      const data = WORKFLOW_STEPS[idx];
      if (!data) return;
      stepPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle('active', active);
        p.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      wfStepTitle.textContent = data.title;
      wfStepDesc.textContent = data.desc;
    });
  });
}

// ── 5. STICKY STACKING PROJECTS & CATEGORY FILTER ─────────────
const projectsStack = document.getElementById('projectsStack');
const filterTabs    = document.querySelectorAll('.filter-tab');
const projectCards  = document.querySelectorAll('.project-card');
let activeFilter    = 'all';

function updateStackingState() {
  if (!projectsStack) return;
  const allowStack = activeFilter === 'all' && window.innerWidth > 900;
  projectsStack.classList.toggle('stacking-enabled', allowStack);
}
window.addEventListener('resize', updateStackingState);
updateStackingState();

if (filterTabs.length > 0 && projectCards.length > 0) {
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeFilter = tab.getAttribute('data-filter') || 'all';
      filterTabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });

      projectCards.forEach((card) => {
        const cat = card.getAttribute('data-category') || '';
        const show = activeFilter === 'all' || cat === activeFilter;
        card.style.display = show ? 'grid' : 'none';
      });

      updateStackingState();
    });
  });
}

// ── 6. PROJECT CASE STUDY MODAL ───────────────────────────────
const PROJECT_DETAILS = {
  'nova-cuts': {
    title: 'Nova Cuts — Salon & Barbershop',
    category: 'Web Application',
    badge: 'Live on Render',
    isLive: true,
    img: 'img/projects/nova-cuts.svg',
    liveUrl: 'https://nova-cuts.onrender.com/',
    githubUrl: 'https://github.com/shrihari12012007-web/nova-cuts',
    problem: 'Traditional barbershops and grooming salons often rely on manual phone scheduling, leading to peak-hour bottlenecks and unclear service pricing.',
    solution: 'Built a web portal with an interactive service catalog, time-slot selection, transparent pricing summaries, and a responsive layout deployed on Render.',
    features: [
      'Interactive service catalog covering haircuts, beard sculpting, and facial treatments.',
      'Date and time-slot selection flow with validation.',
      'Responsive layout tailored for both mobile and desktop visitors.',
      'Hosted live on Render.'
    ],
    contribution: 'Designed and implemented the frontend interface with HTML5, CSS3, and JavaScript, built scheduling state logic, and deployed on Render.',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Render']
  },
  'panda-ai': {
    title: 'Panda — AI Voice Assistant',
    category: 'AI & Voice',
    badge: 'Desktop Python',
    isLive: false,
    img: 'img/projects/panda-ai.svg',
    liveUrl: null,
    githubUrl: 'https://github.com/shrihari12012007-web',
    problem: 'Desktop workflows benefit from hands-free assistance, yet basic command scripts lack contextual reasoning and natural spoken responses.',
    solution: 'Created a modular Python voice assistant integrating Google Gemini API for conversational reasoning with speech recognition and edge text-to-speech output.',
    features: [
      'Microphone audio capture with speech-to-text recognition.',
      'Context-aware replies powered by the Google Gemini API.',
      'Spoken responses through edge text-to-speech and Pygame playback.',
      'Operating-system command automation for common desktop tasks.'
    ],
    contribution: 'Built the Python audio capture pipeline, integrated the Gemini API, added error handling, and tuned speech output flow.',
    technologies: ['Python', 'Gemini API', 'SpeechRecognition', 'PyAudio', 'Edge TTS', 'Pygame']
  },
  'hand-gesture': {
    title: 'Hand Gesture Camera Controller',
    category: 'Computer Vision',
    badge: 'Open Source',
    isLive: false,
    img: 'img/projects/hand-gesture.svg',
    liveUrl: null,
    githubUrl: 'https://github.com/shrihari12012007-web/Hand_Gesture_Camera.',
    problem: 'Taking photos hands-free usually depends on awkward countdown timers or extra Bluetooth shutter remotes.',
    solution: 'Built a touchless computer vision controller that tracks 21 hand landmarks in real time via MediaPipe and triggers capture from recognized gestures.',
    features: [
      'Real-time 21-landmark hand tracking using Google MediaPipe.',
      'Geometric finger angle checks with OpenCV for gesture classification.',
      'Temporal smoothing to reduce accidental triggers.',
      'On-screen viewfinder overlay showing active gesture state.'
    ],
    contribution: 'Implemented the OpenCV video loop, landmark geometry checks for finger states, and real-time HUD overlay.',
    technologies: ['Python', 'OpenCV', 'MediaPipe', 'NumPy', 'Android Studio']
  },
  'srinidhi-eye-care': {
    title: 'Srinidhi Eye Care — Web Portal',
    category: 'Healthcare Web App',
    badge: 'Live on GitHub Pages',
    isLive: true,
    img: 'img/projects/srinidhi-eye-care.svg',
    liveUrl: 'https://shrihari12012007-web.github.io/srinidhi-eye-care/',
    githubUrl: 'https://github.com/shrihari12012007-web/srinidhi-eye-care',
    problem: 'Patients searching for eye care services and optical details need clear, readable clinic information on mobile devices.',
    solution: 'Built a responsive clinic portal presenting specialties, eyewear studio collections, clinic hours, and direct inquiry actions.',
    features: [
      'Clear directory of eye care specialties and optical services.',
      'Readable typography and mobile-first navigation.',
      'Direct contact and booking inquiry options.',
      'Deployed publicly on GitHub Pages.'
    ],
    contribution: 'Designed the clinic layout, structured content hierarchy, built the responsive frontend, and deployed on GitHub Pages.',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'GitHub Pages']
  },
  'strategy-tracker': {
    title: 'Strategy Tracker',
    category: 'Productivity Tool',
    badge: 'Live on Vercel',
    isLive: true,
    img: 'img/projects/strategy-tracker.svg',
    liveUrl: 'https://strategy-tracker-nine.vercel.app/',
    githubUrl: 'https://github.com/shrihari12012007-web/Strategy-Tracker',
    problem: 'Managing coursework, projects, and personal goals gets messy without a fast, distraction-free view of completion progress.',
    solution: 'Developed a lightweight web app with SVG progress rings, priority checklists, and persistent browser storage.',
    features: [
      'Real-time SVG circular progress indicator synced to completed items.',
      'Priority task organization with quick status toggles.',
      'Client-side persistence using LocalStorage with offline support.',
      'Deployed live on Vercel.'
    ],
    contribution: 'Built the UI, SVG progress geometry, LocalStorage state handling, and Vercel deployment.',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'SVG', 'Vercel']
  },
  'study-hub': {
    title: 'STUDY Resource Hub',
    category: 'Education',
    badge: 'Live on GitHub Pages',
    isLive: true,
    img: 'img/projects/study-hub.svg',
    liveUrl: 'https://shrihari12012007-web.github.io/STUDY/',
    githubUrl: 'https://github.com/shrihari12012007-web/STUDY',
    problem: 'Students often dig through scattered PDFs and inconsistent portals to revise core Computer Science subjects before exams.',
    solution: 'Organized syllabus notes, core revision subjects, and learning resources into a clean, fast-loading static portal.',
    features: [
      'Structured navigation across core Computer Science subjects.',
      'Clean, distraction-free layout optimized for quick revision.',
      'Fast static delivery via GitHub Pages.'
    ],
    contribution: 'Curated the resource structure, designed the clean frontend interface, and deployed to GitHub Pages.',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'GitHub Pages']
  }
};

function setupModal(modalEl, closeBtn, backdropEl) {
  let lastFocus = null;
  const open = (trigger) => {
    if (!modalEl) return;
    lastFocus = trigger || document.activeElement;
    modalEl.classList.add('visible', 'open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  };
  const close = () => {
    if (!modalEl) return;
    modalEl.classList.remove('visible', 'open');
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
      lastFocus = null;
    }
  };
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (backdropEl) backdropEl.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl && modalEl.classList.contains('visible')) close();
  });
  return { open, close };
}

const projectModalApi = setupModal(
  document.getElementById('projectModal'),
  document.getElementById('projectModalCloseBtn'),
  document.getElementById('projectModalBackdrop')
);

const contactModalApi = setupModal(
  document.getElementById('contactModal'),
  document.getElementById('contactModalCloseBtn'),
  document.getElementById('contactModalBackdrop')
);

function openProjectModal(projectId, triggerEl) {
  const data = PROJECT_DETAILS[projectId];
  if (!data) return;

  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setTxt('modalCategory', data.category);
  const badge = document.getElementById('modalBadge');
  if (badge) {
    badge.textContent = data.badge;
    badge.classList.toggle('live-pill', Boolean(data.isLive));
    badge.classList.toggle('outline-pill', !data.isLive);
  }
  setTxt('modalTitle', data.title);
  setTxt('modalProblem', data.problem);
  setTxt('modalSolution', data.solution);
  setTxt('modalContribution', data.contribution);

  const img = document.getElementById('modalImg');
  if (img) {
    img.src = data.img;
    img.alt = `${data.title} preview`;
  }
  const features = document.getElementById('modalFeatures');
  if (features) {
    features.innerHTML = data.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('');
  }
  const stack = document.getElementById('modalTechStack');
  if (stack) {
    stack.innerHTML = data.technologies.map((t) => `<span>${escapeHtml(t)}</span>`).join('');
  }
  const liveBtn = document.getElementById('modalLiveBtn');
  if (liveBtn) {
    if (data.liveUrl) {
      liveBtn.href = data.liveUrl;
      liveBtn.style.display = 'inline-flex';
    } else {
      liveBtn.style.display = 'none';
    }
  }
  const repoBtn = document.getElementById('modalRepoBtn');
  if (repoBtn) repoBtn.href = data.githubUrl;

  projectModalApi.open(triggerEl);
}

document.querySelectorAll('.btn-open-modal').forEach((el) => {
  el.addEventListener('click', (e) => {
    const pid = el.getAttribute('data-project-id');
    if (pid) {
      e.preventDefault();
      openProjectModal(pid, el);
    }
  });
});

document.querySelectorAll('[data-open-contact]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    contactModalApi.open(el);
  });
});

// ── 7. LIVE GITHUB API & REPOSITORY CAROUSEL ──────────────────
const FALLBACK_REPOS = [
  {
    name: 'nova-cuts',
    description: 'NOVA CUTS — Premium barbershop web platform and booking experience, deployed live on Render.',
    language: 'HTML',
    stargazers_count: 0,
    html_url: 'https://github.com/shrihari12012007-web/nova-cuts'
  },
  {
    name: 'Strategy-Tracker',
    description: 'Strategy Tracker — Progressive web app with real-time SVG productivity visualization, live on Vercel.',
    language: 'JavaScript',
    stargazers_count: 0,
    html_url: 'https://github.com/shrihari12012007-web/Strategy-Tracker'
  },
  {
    name: 'srinidhi-eye-care',
    description: 'Srinidhi Eye Care & Opticals portal in Gangavathi, Karnataka — live on GitHub Pages.',
    language: 'JavaScript',
    stargazers_count: 1,
    html_url: 'https://github.com/shrihari12012007-web/srinidhi-eye-care'
  },
  {
    name: 'Hand_Gesture_Camera.',
    description: 'Touchless computer vision hand gesture controller and camera system using MediaPipe and OpenCV.',
    language: 'HTML',
    stargazers_count: 0,
    html_url: 'https://github.com/shrihari12012007-web/Hand_Gesture_Camera.'
  },
  {
    name: 'STUDY',
    description: 'Panda Vault Elite — Interactive student hub and Computer Science resource portal on GitHub Pages.',
    language: 'CSS',
    stargazers_count: 0,
    html_url: 'https://github.com/shrihari12012007-web/STUDY'
  },
  {
    name: 'shreehari',
    description: 'Official personal developer portfolio featuring an optional Three.js 3D BMW driving experience.',
    language: 'JavaScript',
    stargazers_count: 1,
    html_url: 'https://github.com/shrihari12012007-web/shreehari'
  }
];

const repoTrack   = document.getElementById('repoCarouselTrack');
const repoDotsEl  = document.getElementById('repoCarouselDots');
const repoPrevBtn = document.getElementById('repoPrevBtn');
const repoNextBtn = document.getElementById('repoNextBtn');
let carouselRepos = FALLBACK_REPOS.slice();
let activeSlide   = 0;

const LANG_CLASS = {
  JavaScript: { seg: 'seg-js', dot: 'dot-js' },
  HTML: { seg: 'seg-html', dot: 'dot-html' },
  CSS: { seg: 'seg-css', dot: 'dot-css' },
  TypeScript: { seg: 'seg-ts', dot: 'dot-ts' },
  Python: { seg: 'seg-python', dot: 'dot-python' }
};

function renderCarousel(repos) {
  carouselRepos = repos;
  activeSlide = 0;
  if (!repoTrack || !repoDotsEl) return;

  repoTrack.innerHTML = repos.map((r, i) => {
    const lang = r.language || 'Code';
    const dotCls = (LANG_CLASS[lang] && LANG_CLASS[lang].dot) || 'dot-other';
    const desc = r.description || 'Public engineering repository by Shree Hari S B.';
    const stars = typeof r.stargazers_count === 'number' ? r.stargazers_count : 0;
    const url = typeof r.html_url === 'string' && r.html_url.startsWith('https://')
      ? r.html_url
      : 'https://github.com/shrihari12012007-web';

    return `
      <article class="repo-slide${i === 0 ? ' active' : ''}" data-slide="${i}">
        <p class="repo-slide-desc">&ldquo;${escapeHtml(desc)}&rdquo;</p>
        <div class="repo-slide-meta">
          <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="repo-slide-name">${escapeHtml(r.name)} &nearr;</a>
          <div class="repo-slide-stats">
            <span class="repo-lang-badge"><i class="lang-dot ${dotCls}"></i>${escapeHtml(lang)}</span>
            <span>&#9733; ${stars}</span>
            <span>Public Repository</span>
          </div>
        </div>
      </article>
    `;
  }).join('');

  repoDotsEl.innerHTML = repos.map((r, i) => (
    `<button type="button" class="carousel-dot${i === 0 ? ' active' : ''}" data-dot="${i}" aria-label="Show ${escapeHtml(r.name)}"></button>`
  )).join('');

  repoDotsEl.querySelectorAll('.carousel-dot').forEach((dot) => {
    dot.addEventListener('click', () => goToSlide(Number(dot.getAttribute('data-dot') || 0)));
  });

  if (typeof updateOpenSourceOnScroll === 'function') updateOpenSourceOnScroll();
}

function goToSlide(index) {
  if (!repoTrack || carouselRepos.length === 0) return;
  const total = carouselRepos.length;
  activeSlide = ((index % total) + total) % total;

  const openSec = document.getElementById('opensource');
  if (openSec && total > 1) {
    const vh = window.innerHeight || 900;
    const travel = Math.max(1, openSec.offsetHeight - vh);
    const secTop = openSec.getBoundingClientRect().top + window.scrollY;
    const targetY = secTop + (activeSlide / (total - 1)) * travel;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }

  if (repoDotsEl) {
    repoDotsEl.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === activeSlide);
    });
  }
}

// Sequential right-to-left slideshow: each card waits at the right until the previous card exits left
const openSourceSection = document.getElementById('opensource');
let updateOpenSourceOnScroll = null;
if (openSourceSection) {
  let osTicking = false;
  updateOpenSourceOnScroll = () => {
    osTicking = false;
    const slides = repoTrack ? repoTrack.querySelectorAll('.repo-slide') : [];
    const total = slides.length;
    if (!total) return;

    const rect = openSourceSection.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const travel = Math.max(1, openSourceSection.offsetHeight - vh);
    const p = Math.max(0, Math.min(1, (-rect.top / travel) * 1.08));
    const pos = p * Math.max(1, total - 1);

    slides.forEach((slide, i) => {
      const rel = i - pos; // 0 = centered, >0 = waiting on right, <0 = exiting left
      let tx = 0;
      let op = 0;

      if (Math.abs(rel) <= 0.16) {
        // Hold centered
        tx = 0;
        op = 1;
      } else if (rel > 0.16) {
        // Wait off-screen right until previous slide is exiting left (rel < 0.56)
        if (rel >= 0.56) {
          tx = 96;
          op = 0;
        } else {
          const enterT = (rel - 0.16) / 0.40;
          const eased = enterT * enterT * (3 - 2 * enterT);
          tx = eased * 96;
          op = Math.max(0.15, 1 - eased * 0.85);
        }
      } else {
        // Exit left first (between -0.16 and -0.56) before next slide enters
        if (rel <= -0.56) {
          tx = -96;
          op = 0;
        } else {
          const exitT = (-rel - 0.16) / 0.40;
          const eased = exitT * exitT * (3 - 2 * exitT);
          tx = -eased * 96;
          op = Math.max(0.15, 1 - eased * 0.85);
        }
      }

      slide.style.transform = `translate3d(calc(-50% + ${tx.toFixed(2)}vw), 0, 0)`;
      slide.style.opacity = op.toFixed(3);
      slide.style.pointerEvents = op > 0.7 ? 'auto' : 'none';
      slide.classList.toggle('active', Math.abs(rel) < 0.45);
    });

    const targetIdx = Math.min(total - 1, Math.round(pos));
    if (targetIdx !== activeSlide) {
      activeSlide = targetIdx;
      if (repoDotsEl) {
        repoDotsEl.querySelectorAll('.carousel-dot').forEach((d, i) => {
          d.classList.toggle('active', i === activeSlide);
        });
      }
    }
  };

  window.addEventListener('scroll', () => {
    if (!osTicking) {
      osTicking = true;
      requestAnimationFrame(updateOpenSourceOnScroll);
    }
  }, { passive: true });
}

// Render verified fallback immediately so the carousel is never blank
renderCarousel(FALLBACK_REPOS);

async function syncGitHubData() {
  const repoEl       = document.getElementById('ghRepoCount');
  const followersEl  = document.getElementById('ghFollowersCount');
  const langBarEl    = document.getElementById('ghLangBar');
  const langLegendEl = document.getElementById('ghLangLegend');
  const syncStatusEl = document.getElementById('ghSyncStatus');

  let profileOk = false;
  let reposOk   = false;

  try {
    const res = await fetch('https://api.github.com/users/shrihari12012007-web');
    if (res.ok) {
      const profile = await res.json();
      if (repoEl && typeof profile.public_repos === 'number') repoEl.textContent = String(profile.public_repos);
      if (followersEl && typeof profile.followers === 'number') followersEl.textContent = String(profile.followers);
      profileOk = true;
    }
  } catch (e) {}

  try {
    const res = await fetch('https://api.github.com/users/shrihari12012007-web/repos?sort=updated&per_page=100');
    if (res.ok) {
      const allRepos = await res.json();
      if (Array.isArray(allRepos) && allRepos.length > 0) {
        reposOk = true;

        // Compute real language percentages across public repos
        const counts = {};
        let total = 0;
        allRepos.forEach((r) => {
          if (r.language) {
            counts[r.language] = (counts[r.language] || 0) + 1;
            total += 1;
          }
        });
        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
        if (sorted.length > 0 && total > 0) {
          if (langBarEl) {
            langBarEl.innerHTML = sorted.slice(0, 5).map(([lang, c]) => {
              const cls = (LANG_CLASS[lang] && LANG_CLASS[lang].seg) || 'seg-other';
              const pct = ((c / total) * 100).toFixed(1);
              return `<span class="lang-seg ${cls}" style="width:${pct}%" title="${escapeHtml(lang)}: ${c} repos"></span>`;
            }).join('');
          }
          if (langLegendEl) {
            langLegendEl.innerHTML = sorted.slice(0, 5).map(([lang, c]) => {
              const cls = (LANG_CLASS[lang] && LANG_CLASS[lang].dot) || 'dot-other';
              const pct = Math.round((c / total) * 100);
              return `<span><i class="lang-dot ${cls}"></i>${escapeHtml(lang)} (${pct}%)</span>`;
            }).join('');
          }
        }

        // Prioritize flagship project repositories
        const order = ['nova-cuts', 'Strategy-Tracker', 'srinidhi-eye-care', 'Hand_Gesture_Camera.', 'STUDY', 'shreehari'];
        const byName = new Map(allRepos.map((r) => [r.name, r]));
        const featured = order.map((n) => byName.get(n)).filter(Boolean);
        const others = allRepos.filter((r) => r.name !== 'shrihari12012007-web' && !order.includes(r.name));
        const showcase = featured.concat(others).slice(0, 6);
        if (showcase.length > 0) renderCarousel(showcase);
      }
    }
  } catch (e) {}

  if (syncStatusEl) {
    syncStatusEl.textContent = (profileOk || reposOk)
      ? 'Synced live from GitHub API'
      : 'Cached snapshot';
  }
}
syncGitHubData();

// ── 8. FAQ ACCORDION ──────────────────────────────────────────
document.querySelectorAll('.faq-trigger').forEach((btn) => {
  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    const panelId = btn.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;

    // Close other items for a calm single-open accordion
    document.querySelectorAll('.faq-trigger').forEach((other) => {
      if (other !== btn) {
        other.setAttribute('aria-expanded', 'false');
        const op = document.getElementById(other.getAttribute('aria-controls'));
        if (op) op.hidden = true;
      }
    });

    btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    if (panel) panel.hidden = expanded;
  });
});

// ── 9. FOOTER QUICK EMAIL PILL -> OPENS FULL CONTACT MODAL ───
const quickEmailForm  = document.getElementById('quickEmailForm');
const quickEmailInput = document.getElementById('quickEmailInput');

if (quickEmailForm && quickEmailInput) {
  quickEmailForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = quickEmailInput.value.trim();
    const modalEmail = document.getElementById('email');
    if (modalEmail && entered) {
      modalEmail.value = entered;
    }
    contactModalApi.open(quickEmailForm.querySelector('button'));
    const focusTarget = document.getElementById(entered ? 'name' : 'email');
    if (focusTarget) setTimeout(() => focusTarget.focus(), 60);
  });
}

// ── 10. VALIDATED CONTACT FORM (FORMSUBMIT AJAX) ──────────────
const contactForm = document.getElementById('contactForm');
const formStatus  = document.getElementById('formStatus');
const submitBtn   = document.getElementById('submitBtn');
const btnText     = document.getElementById('btnText');

['name', 'email', 'subject', 'message'].forEach((id) => {
  const el = document.getElementById(id);
  const errEl = document.getElementById(`${id}Error`);
  if (el) {
    el.addEventListener('input', () => {
      el.classList.remove('has-error');
      if (errEl) errEl.textContent = '';
      if (formStatus) formStatus.innerHTML = '';
    });
  }
});

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const honey = document.getElementById('gotchaHoney');
    if (honey && honey.value.trim().length > 0) {
      if (formStatus) formStatus.innerHTML = '<p class="status-error">Submission blocked by spam check.</p>';
      return;
    }

    const nameEl    = document.getElementById('name');
    const emailEl   = document.getElementById('email');
    const phoneEl   = document.getElementById('phone');
    const subjectEl = document.getElementById('subject');
    const messageEl = document.getElementById('message');

    const name    = nameEl ? nameEl.value.trim() : '';
    const email   = emailEl ? emailEl.value.trim() : '';
    const phone   = phoneEl ? phoneEl.value.trim() || 'Not specified' : 'Not specified';
    const subject = subjectEl ? subjectEl.value.trim() : '';
    const message = messageEl ? messageEl.value.trim() : '';

    let hasError = false;
    const setErr = (el, id, msg) => {
      const err = document.getElementById(id);
      if (err) err.textContent = msg;
      if (el) el.classList.add('has-error');
      hasError = true;
    };

    if (name.length < 2) setErr(nameEl, 'nameError', 'Please enter your name (at least 2 characters).');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) setErr(emailEl, 'emailError', 'Please enter a valid email address.');
    if (subject.length < 3) setErr(subjectEl, 'subjectError', 'Please enter a subject (at least 3 characters).');
    if (message.length < 10) setErr(messageEl, 'messageError', 'Please write a message (at least 10 characters).');

    if (hasError) {
      if (formStatus) formStatus.innerHTML = '<p class="status-error">Please fix the highlighted fields above.</p>';
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (btnText) btnText.textContent = 'Sending...';
    if (formStatus) formStatus.innerHTML = '<p class="status-sending">Sending to shrihari12012007@gmail.com...</p>';

    const cleanSubject = `[Portfolio Inquiry] ${subject} from ${name}`;
    const smsMsg = encodeURIComponent(`Hi Shree Hari, this is ${name} (${email}, ${phone}): ${message}`);
    const waMsg  = encodeURIComponent(`Hi Shree Hari,\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nSubject: ${subject}\n\n${message}`);
    const mailto = `mailto:shrihari12012007@gmail.com?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(message)}`;

    const channels = (withMail) => `
      <div class="dispatch-actions">
        <a href="https://wa.me/918105403378?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="ping-btn">WhatsApp</a>
        <a href="sms:+918105403378?body=${smsMsg}" class="ping-btn">SMS</a>
        ${withMail ? `<a href="${mailto}" class="ping-btn">Open Email App</a>` : ''}
      </div>
    `;

    try {
      const response = await fetch('https://formsubmit.co/ajax/shrihari12012007@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name, email, phone, subject: cleanSubject, message,
          _subject: cleanSubject, _template: 'table', _captcha: 'false'
        })
      });
      const result = await response.json().catch(() => ({}));

      if (result.success === 'true' || result.success === true) {
        if (formStatus) {
          formStatus.innerHTML = `
            <div class="dispatch-box success">
              <p class="dispatch-title">Message sent</p>
              <p class="dispatch-desc">Accepted for delivery to <code>shrihari12012007@gmail.com</code>.</p>
              ${channels(false)}
            </div>
          `;
        }
        contactForm.reset();
        if (btnText) btnText.textContent = 'Send Another Message';
      } else if (typeof result.message === 'string' && result.message.includes('Activation')) {
        if (formStatus) {
          formStatus.innerHTML = `
            <div class="dispatch-box info">
              <p class="dispatch-title">Form awaiting activation</p>
              <p class="dispatch-desc">FormSubmit sent a one-time activation link to <code>shrihari12012007@gmail.com</code>. Please send directly below:</p>
              ${channels(true)}
            </div>
          `;
        }
        if (btnText) btnText.textContent = 'Send Message';
      } else {
        throw new Error(result.message || 'Delivery failed');
      }
    } catch (err) {
      if (formStatus) {
        formStatus.innerHTML = `
          <div class="dispatch-box error">
            <p class="dispatch-title">Message could not be sent</p>
            <p class="dispatch-desc">The form service did not complete delivery. Please reach out directly:</p>
            ${channels(true)}
          </div>
        `;
      }
      if (btnText) btnText.textContent = 'Send Message';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// ── 11. BACK TO TOP WITH SCROLL PROGRESS ──────────────────────
const backToTopBtn   = document.getElementById('backToTop');
const progressCircle = document.getElementById('progressCircle');
const CIRCLE_LEN     = 2 * Math.PI * 19;

function updateBackToTop() {
  if (!backToTopBtn || !progressCircle) return;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
  backToTopBtn.classList.toggle('show', y > 360);
  progressCircle.style.strokeDashoffset = String(CIRCLE_LEN - ratio * CIRCLE_LEN);
}
window.addEventListener('scroll', updateBackToTop, { passive: true });
updateBackToTop();
if (backToTopBtn) {
  backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ── 12. SCROLL-LINKED SLIDING SKILLS ROWS ─────────────────────
(function initSkillsScrollSlide() {
  const skillsSection = document.getElementById('skills');
  const rows = Array.from(document.querySelectorAll('.skills-marquee-row'));
  if (!skillsSection || rows.length === 0) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduceMotion.matches) return;

  const tracks = rows.map((row) => ({
    el: row.querySelector('.skills-track'),
    dir: Number(row.getAttribute('data-dir')) || 1,
    current: 0,
    target: 0
  })).filter((item) => item.el);

  let rafId = null;

  function computeTargets() {
    const rect = skillsSection.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const sectionCenter = rect.top + rect.height * 0.5;
    const travel = vh * 0.65 + rect.height * 0.5;
    const raw = (vh * 0.5 - sectionCenter) / travel;
    const progress = Math.max(-1, Math.min(1, raw));
    const maxShift = window.innerWidth <= 600 ? 190 : 340;
    tracks.forEach((t) => {
      t.target = progress * maxShift * t.dir;
    });
  }

  function tick() {
    let moving = false;
    tracks.forEach((t) => {
      const diff = t.target - t.current;
      if (Math.abs(diff) > 0.25) {
        t.current += diff * 0.14;
        moving = true;
      } else {
        t.current = t.target;
      }
      t.el.style.transform = `translate3d(${t.current.toFixed(2)}px, 0, 0)`;
    });
    rafId = moving ? requestAnimationFrame(tick) : null;
  }

  function onScroll() {
    computeTargets();
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  // Initial snap to exact scroll position
  computeTargets();
  tracks.forEach((t) => {
    t.current = t.target;
    t.el.style.transform = `translate3d(${t.current.toFixed(2)}px, 0, 0)`;
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
})();

// ── 13. WEBGL FALLBACK MODAL CLOSE ────────────────────────────
const fallbackModal    = document.getElementById('webglFallbackModal');
const closeFallbackBtn = document.getElementById('closeFallbackBtn');
if (closeFallbackBtn && fallbackModal) {
  closeFallbackBtn.addEventListener('click', () => {
    fallbackModal.classList.remove('visible', 'open');
    fallbackModal.setAttribute('aria-hidden', 'true');
  });
}
