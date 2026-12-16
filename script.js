/* ============================================================
   SHREE HARI S B — MINIMALIST PORTFOLIO SCRIPT
   • Light / Dark theme toggle (persisted in localStorage)
   • Sticky header border & active section tracking
   • Accessible mobile navigation drawer
   • One-shot subtle scroll reveals (respects reduced motion)
   • Project category filtering & accessible case study modal
   • Live GitHub API metrics, language breakdown & recent repos
   • Validated FormSubmit contact form with honest status states
   • Circular back-to-top scroll progress indicator
   ============================================================ */

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── 1. INTERFACE SWITCHER (COBALT / LIGHT / DARK) ─────────────
const themeToggle      = document.getElementById('themeToggle');
const themeToggleLabel = document.getElementById('themeToggleLabel');
const themeMeta        = document.getElementById('themeColorMeta');

const THEMES = [
  { id: 'cobalt', label: 'Cobalt', color: '#060919' },
  { id: 'light',  label: 'Light',  color: '#ffffff' },
  { id: 'dark',   label: 'Dark',   color: '#0c0e12' }
];

function applyTheme(themeId) {
  const match = THEMES.find((t) => t.id === themeId) || THEMES[0];
  document.documentElement.setAttribute('data-theme', match.id);
  if (themeMeta) {
    themeMeta.setAttribute('content', match.color);
  }
  if (themeToggleLabel) {
    themeToggleLabel.textContent = match.label;
  }
  const nextIdx = (THEMES.indexOf(match) + 1) % THEMES.length;
  if (themeToggle) {
    themeToggle.setAttribute('aria-label', `Current interface: ${match.label}. Switch to ${THEMES[nextIdx].label}`);
  }
  try {
    localStorage.setItem('portfolio-interface-v2', match.id);
  } catch (e) {}
}

applyTheme(document.documentElement.getAttribute('data-theme') || 'cobalt');

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'cobalt';
    const curIdx = Math.max(0, THEMES.findIndex((t) => t.id === current));
    applyTheme(THEMES[(curIdx + 1) % THEMES.length].id);
  });
}

// ── 1b. SRINIDHI-STYLE WELCOME INTRO (3D LayoutTextFlip) ──────
const welcomeScreen    = document.getElementById('welcomeIntroScreen');
const skipIntroBtn     = document.getElementById('skipIntroBtn');
const replayIntroBtn   = document.getElementById('replayIntroBtn');
const flipWordEl       = document.getElementById('flipWordEl');
const welcomeTimerFill = document.getElementById('welcomeTimerFill');

const FLIP_PHRASES = [
  'Shree Hari S B',
  'AI & Vision Systems',
  'Software Engineering'
];

let introTimer = null;
let flipInterval = null;
let flipIdx = 0;

function stopIntroTimers() {
  if (introTimer) { clearTimeout(introTimer); introTimer = null; }
  if (flipInterval) { clearInterval(flipInterval); flipInterval = null; }
}

function dismissWelcomeIntro() {
  stopIntroTimers();
  if (!welcomeScreen) return;
  welcomeScreen.classList.add('fade-out');
  welcomeScreen.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  try {
    sessionStorage.setItem('portfolio-intro-seen', '1');
  } catch (e) {}
}

function runFlipCycle() {
  if (!flipWordEl) return;
  flipWordEl.classList.remove('active');
  flipWordEl.classList.add('flipping-out');
  setTimeout(() => {
    flipIdx = (flipIdx + 1) % FLIP_PHRASES.length;
    flipWordEl.textContent = FLIP_PHRASES[flipIdx];
    flipWordEl.classList.remove('flipping-out');
    flipWordEl.classList.add('flipping-in');
    void flipWordEl.offsetWidth; // reflow for smooth 3D flip-in
    flipWordEl.classList.remove('flipping-in');
    flipWordEl.classList.add('active');
  }, 320);
}

function startWelcomeIntro() {
  if (!welcomeScreen) return;
  stopIntroTimers();
  flipIdx = 0;
  if (flipWordEl) {
    flipWordEl.textContent = FLIP_PHRASES[0];
    flipWordEl.classList.remove('flipping-out', 'flipping-in');
    flipWordEl.classList.add('active');
  }
  welcomeScreen.classList.remove('fade-out');
  welcomeScreen.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  if (welcomeTimerFill) {
    welcomeTimerFill.classList.remove('running');
    void welcomeTimerFill.offsetWidth;
    welcomeTimerFill.classList.add('running');
  }

  flipInterval = setInterval(runFlipCycle, 1650);
  introTimer = setTimeout(dismissWelcomeIntro, 4800);
}

const reduceMotionAtLoad = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let introSeen = false;
try { introSeen = sessionStorage.getItem('portfolio-intro-seen') === '1'; } catch (e) {}

if (welcomeScreen) {
  if (reduceMotionAtLoad || introSeen) {
    welcomeScreen.classList.add('fade-out');
    welcomeScreen.setAttribute('aria-hidden', 'true');
  } else {
    startWelcomeIntro();
  }

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener('click', dismissWelcomeIntro);
  }
  welcomeScreen.addEventListener('click', (e) => {
    if (e.target === welcomeScreen) dismissWelcomeIntro();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !welcomeScreen.classList.contains('fade-out')) {
      dismissWelcomeIntro();
    }
  });
}

if (replayIntroBtn) {
  replayIntroBtn.addEventListener('click', startWelcomeIntro);
}

// ── 2. STICKY NAVBAR & ACTIVE SECTION SPY ─────────────────────
const navbar      = document.getElementById('navbar');
const navLinks    = document.querySelectorAll('.nav-link');
const allSections = document.querySelectorAll('section[id]');

function updateNavbarBorder() {
  if (navbar) {
    navbar.classList.toggle('scrolled', window.scrollY > 12);
  }
}
window.addEventListener('scroll', updateNavbarBorder, { passive: true });
updateNavbarBorder();

if ('IntersectionObserver' in window && navLinks.length > 0) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      }
    });
  }, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });
  allSections.forEach((section) => navObserver.observe(section));
}

// ── 3. MOBILE NAVIGATION DRAWER ───────────────────────────────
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

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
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

// ── 4. SUBTLE ONE-SHOT SCROLL REVEALS ─────────────────────────
const reveals = document.querySelectorAll('.reveal');
const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -32px 0px', threshold: 0.05 });

  reveals.forEach((el) => revealObserver.observe(el));
}

// ── 5. PROJECT CATEGORY FILTER TABS ───────────────────────────
const filterTabs   = document.querySelectorAll('.filter-tab');
const projectCards = document.querySelectorAll('.projects-grid .project-card');

if (filterTabs.length > 0 && projectCards.length > 0) {
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const filterValue = tab.getAttribute('data-filter') || 'all';
      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category') || '';
        const matches = filterValue === 'all' || category === filterValue;
        card.style.display = matches ? 'flex' : 'none';
        if (matches) card.classList.add('visible');
      });
    });
  });
}

// ── 6. PROJECT CASE STUDY MODAL ───────────────────────────────
const PROJECT_DETAILS = {
  'nova-cuts': {
    title: 'Nova Cuts — Luxury Salon & Barbershop',
    category: 'Web Application',
    badge: 'Live on Render',
    isLive: true,
    img: 'img/projects/nova-cuts.svg',
    liveUrl: 'https://nova-cuts.onrender.com/',
    githubUrl: 'https://github.com/shrihari12012007-web/nova-cuts',
    problem: 'Traditional barbershops and grooming salons often rely on manual phone scheduling, which leads to peak-hour bottlenecks and unclear service pricing.',
    solution: 'Built a web portal with an interactive service catalog, time-slot selection, transparent pricing summaries, and a responsive layout deployed on Render.',
    features: [
      'Interactive service catalog covering haircuts, beard sculpting, and facial treatments.',
      'Date and time-slot selection flow with validation.',
      'Responsive layout tailored for both mobile and desktop visitors.',
      'Hosted live on Render.'
    ],
    contribution: 'Designed and implemented the frontend interface with HTML5, CSS3, and JavaScript, built scheduling state logic, and deployed the site on Render.',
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
    solution: 'Built a responsive React and Vite portal presenting specialties, doctor details, clinic hours, and direct inquiry actions.',
    features: [
      'Clear directory of eye care specialties and optical services.',
      'Readable typography and high-contrast layout for accessibility.',
      'Mobile-friendly navigation and direct contact actions.',
      'Deployed publicly on GitHub Pages.'
    ],
    contribution: 'Designed the clinic layout, structured content hierarchy, built the responsive frontend, and deployed on GitHub Pages.',
    technologies: ['React', 'Vite', 'CSS3', 'JavaScript', 'GitHub Pages']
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

const projectModal         = document.getElementById('projectModal');
const projectModalBackdrop = document.getElementById('projectModalBackdrop');
const projectModalCloseBtn = document.getElementById('projectModalCloseBtn');
let lastFocusedElement     = null;

function openProjectModal(projectId, triggerEl) {
  const data = PROJECT_DETAILS[projectId];
  if (!data || !projectModal) return;

  lastFocusedElement = triggerEl || document.activeElement;

  const modalCategory     = document.getElementById('modalCategory');
  const modalBadge        = document.getElementById('modalBadge');
  const modalTitle        = document.getElementById('modalTitle');
  const modalImg          = document.getElementById('modalImg');
  const modalProblem      = document.getElementById('modalProblem');
  const modalSolution     = document.getElementById('modalSolution');
  const modalFeatures     = document.getElementById('modalFeatures');
  const modalContribution = document.getElementById('modalContribution');
  const modalTechStack    = document.getElementById('modalTechStack');
  const modalLiveBtn      = document.getElementById('modalLiveBtn');
  const modalRepoBtn      = document.getElementById('modalRepoBtn');

  if (modalCategory) modalCategory.textContent = data.category;
  if (modalBadge) {
    modalBadge.textContent = data.badge;
    modalBadge.classList.toggle('live', Boolean(data.isLive));
  }
  if (modalTitle) modalTitle.textContent = data.title;
  if (modalImg) {
    modalImg.src = data.img;
    modalImg.alt = `${data.title} preview`;
  }
  if (modalProblem) modalProblem.textContent = data.problem;
  if (modalSolution) modalSolution.textContent = data.solution;
  if (modalContribution) modalContribution.textContent = data.contribution;

  if (modalFeatures) {
    modalFeatures.innerHTML = data.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('');
  }
  if (modalTechStack) {
    modalTechStack.innerHTML = data.technologies.map((t) => `<span>${escapeHtml(t)}</span>`).join('');
  }
  if (modalLiveBtn) {
    if (data.liveUrl) {
      modalLiveBtn.href = data.liveUrl;
      modalLiveBtn.style.display = 'inline-flex';
    } else {
      modalLiveBtn.style.display = 'none';
    }
  }
  if (modalRepoBtn) {
    modalRepoBtn.href = data.githubUrl;
  }

  projectModal.classList.add('visible', 'open');
  projectModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  if (projectModalCloseBtn) {
    projectModalCloseBtn.focus();
  }
}

function closeProjectModal() {
  if (!projectModal) return;
  projectModal.classList.remove('visible', 'open');
  projectModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
    lastFocusedElement = null;
  }
}

if (projectModalCloseBtn) projectModalCloseBtn.addEventListener('click', closeProjectModal);
if (projectModalBackdrop) projectModalBackdrop.addEventListener('click', closeProjectModal);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && projectModal && projectModal.classList.contains('visible')) {
    closeProjectModal();
  }
});

document.querySelectorAll('.btn-open-modal, .project-preview-wrap').forEach((el) => {
  el.addEventListener('click', (e) => {
    const pid = el.getAttribute('data-project-id');
    if (pid) {
      e.preventDefault();
      openProjectModal(pid, el);
    }
  });
});

// ── 7. LIVE GITHUB API INTEGRATION ────────────────────────────
async function syncGitHubData() {
  const repoEl       = document.getElementById('ghRepoCount');
  const followersEl  = document.getElementById('ghFollowersCount');
  const topLangsEl   = document.getElementById('ghTopLanguages');
  const langBarEl    = document.getElementById('ghLangBar');
  const langLegendEl = document.getElementById('ghLangLegend');
  const reposGridEl  = document.getElementById('ghRecentRepos');
  const syncStatusEl = document.getElementById('ghSyncStatus');

  const segClasses = {
    JavaScript: { seg: 'seg-js', dot: 'dot-js' },
    HTML: { seg: 'seg-html', dot: 'dot-html' },
    CSS: { seg: 'seg-css', dot: 'dot-css' },
    TypeScript: { seg: 'seg-ts', dot: 'dot-ts' },
    Python: { seg: 'seg-python', dot: 'dot-python' }
  };

  let profileOk = false;
  let reposOk   = false;

  try {
    const profileRes = await fetch('https://api.github.com/users/shrihari12012007-web');
    if (profileRes.ok) {
      const profile = await profileRes.json();
      if (repoEl && typeof profile.public_repos === 'number') {
        repoEl.textContent = String(profile.public_repos);
      }
      if (followersEl && typeof profile.followers === 'number') {
        followersEl.textContent = String(profile.followers);
      }
      profileOk = true;
    }
  } catch (err) {
    // Keep cached values
  }

  try {
    const reposRes = await fetch('https://api.github.com/users/shrihari12012007-web/repos?sort=updated&per_page=100');
    if (reposRes.ok) {
      const allRepos = await reposRes.json();
      if (Array.isArray(allRepos) && allRepos.length > 0) {
        reposOk = true;

        // Real language distribution across public repos with detected languages
        const counts = {};
        let total = 0;
        allRepos.forEach((r) => {
          if (r.language) {
            counts[r.language] = (counts[r.language] || 0) + 1;
            total += 1;
          }
        });

        const sortedLangs = Object.entries(counts).sort((a, b) => b[1] - a[1]);
        if (sortedLangs.length > 0 && total > 0) {
          if (topLangsEl) {
            topLangsEl.textContent = sortedLangs.slice(0, 3).map(([l]) => l).join(', ');
          }
          if (langBarEl) {
            langBarEl.innerHTML = sortedLangs.slice(0, 5).map(([lang, count]) => {
              const cls = (segClasses[lang] && segClasses[lang].seg) || 'seg-other';
              const pct = ((count / total) * 100).toFixed(1);
              return `<span class="lang-seg ${cls}" style="width:${pct}%" title="${escapeHtml(lang)}: ${count} repos (${pct}%)"></span>`;
            }).join('');
          }
          if (langLegendEl) {
            langLegendEl.innerHTML = sortedLangs.slice(0, 5).map(([lang, count]) => {
              const cls = (segClasses[lang] && segClasses[lang].dot) || 'dot-other';
              const pct = Math.round((count / total) * 100);
              return `<span><i class="lang-dot ${cls}"></i>${escapeHtml(lang)} (${pct}%)</span>`;
            }).join('');
          }
        }

        // Prioritize flagship project repos so visitors see real work first
        const featuredOrder = [
          'nova-cuts',
          'Strategy-Tracker',
          'srinidhi-eye-care',
          'Hand_Gesture_Camera.',
          'STUDY',
          'shreehari'
        ];
        const byName = new Map(allRepos.map((r) => [r.name, r]));
        const featured = featuredOrder
          .map((name) => byName.get(name))
          .filter(Boolean);
        const remaining = allRepos.filter(
          (r) => r.name !== 'shrihari12012007-web' && !featuredOrder.includes(r.name)
        );
        const showcase = featured.concat(remaining).slice(0, 6);

        if (reposGridEl && showcase.length > 0) {
          reposGridEl.innerHTML = showcase.map((r) => {
            const lang = r.language || 'Code';
            const dotCls = (segClasses[lang] && segClasses[lang].dot) || 'dot-other';
            const desc = r.description || 'Public repository by Shree Hari S B.';
            const stars = typeof r.stargazers_count === 'number' ? r.stargazers_count : 0;
            const url = typeof r.html_url === 'string' && r.html_url.startsWith('https://')
              ? r.html_url
              : 'https://github.com/shrihari12012007-web';

            return `
              <article class="gh-repo-item">
                <div class="gh-repo-top">
                  <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="gh-repo-name">${escapeHtml(r.name)}</a>
                  <span class="gh-repo-star">&#9733; ${stars}</span>
                </div>
                <p class="gh-repo-desc">${escapeHtml(desc)}</p>
                <div class="gh-repo-meta">
                  <span><i class="lang-dot ${dotCls}"></i>${escapeHtml(lang)}</span>
                  <span>Public</span>
                </div>
              </article>
            `;
          }).join('');
        }
      }
    }
  } catch (err) {
    // Keep cached repository cards
  }

  if (syncStatusEl) {
    syncStatusEl.textContent = (profileOk || reposOk)
      ? 'Synced live from GitHub API'
      : 'Showing cached snapshot (GitHub API unavailable)';
  }
}
syncGitHubData();

// ── 8. CONTACT FORM (VALIDATION + HONEYPOT + FORMSUBMIT) ──────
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
      if (formStatus) {
        formStatus.innerHTML = '<p class="status-error">Submission blocked by spam check.</p>';
      }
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
    const setFieldError = (inputEl, errId, msg) => {
      const errEl = document.getElementById(errId);
      if (errEl) errEl.textContent = msg;
      if (inputEl) inputEl.classList.add('has-error');
      hasError = true;
    };

    if (name.length < 2) {
      setFieldError(nameEl, 'nameError', 'Please enter your name (at least 2 characters).');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setFieldError(emailEl, 'emailError', 'Please enter a valid email address.');
    }
    if (subject.length < 3) {
      setFieldError(subjectEl, 'subjectError', 'Please enter a short subject (at least 3 characters).');
    }
    if (message.length < 10) {
      setFieldError(messageEl, 'messageError', 'Please write a message (at least 10 characters).');
    }

    if (hasError) {
      if (formStatus) {
        formStatus.innerHTML = '<p class="status-error">Please fix the highlighted fields above.</p>';
      }
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (btnText) btnText.textContent = 'Sending...';
    if (formStatus) {
      formStatus.innerHTML = '<p class="status-sending">Sending your message to shrihari12012007@gmail.com...</p>';
    }

    const cleanSubject = `[Portfolio Inquiry] ${subject} from ${name}`;
    const smsMessage   = encodeURIComponent(`Hi Shree Hari, this is ${name} (${email}, ${phone}): ${message}`);
    const waMessage    = encodeURIComponent(`Hi Shree Hari,\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone}\nSubject: ${subject}\n\n${message}`);
    const mailtoHref   = `mailto:shrihari12012007@gmail.com?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(message)}`;

    const renderChannels = (includeMailto) => `
      <div class="dispatch-actions">
        <a href="https://wa.me/918105403378?text=${waMessage}" target="_blank" rel="noopener noreferrer" class="ping-btn">WhatsApp</a>
        <a href="sms:+918105403378?body=${smsMessage}" class="ping-btn">SMS</a>
        ${includeMailto ? `<a href="${mailtoHref}" class="ping-btn">Open Email App</a>` : ''}
      </div>
    `;

    try {
      const response = await fetch('https://formsubmit.co/ajax/shrihari12012007@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          subject: cleanSubject,
          message,
          _subject: cleanSubject,
          _template: 'table',
          _captcha: 'false'
        })
      });

      const result = await response.json().catch(() => ({}));

      if (result.success === 'true' || result.success === true) {
        if (formStatus) {
          formStatus.innerHTML = `
            <div class="dispatch-box success">
              <p class="dispatch-title">Message sent</p>
              <p class="dispatch-desc">Your message was accepted for delivery to <code>shrihari12012007@gmail.com</code>. For a faster reply, you can also reach out directly:</p>
              ${renderChannels(false)}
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
              <p class="dispatch-desc">FormSubmit sent a one-time activation link to <code>shrihari12012007@gmail.com</code>. Please send your note directly using one of the options below so it is not missed:</p>
              ${renderChannels(true)}
            </div>
          `;
        }
        if (btnText) btnText.textContent = 'Send Message';
      } else {
        throw new Error(result.message || 'Delivery confirmation failed');
      }
    } catch (err) {
      if (formStatus) {
        formStatus.innerHTML = `
          <div class="dispatch-box error">
            <p class="dispatch-title">Message could not be sent</p>
            <p class="dispatch-desc">The form service could not complete delivery right now. Please send your drafted message directly via:</p>
            ${renderChannels(true)}
          </div>
        `;
      }
      if (btnText) btnText.textContent = 'Send Message';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// ── 9. BACK TO TOP WITH SCROLL PROGRESS ───────────────────────
const backToTopBtn   = document.getElementById('backToTop');
const progressCircle = document.getElementById('progressCircle');
const CIRCLE_LENGTH  = 2 * Math.PI * 19; // ~119.38

function updateBackToTop() {
  if (!backToTopBtn || !progressCircle) return;
  const currentY    = window.scrollY;
  const docHeight   = document.documentElement.scrollHeight - window.innerHeight;
  const scrollRatio = docHeight > 0 ? Math.min(1, Math.max(0, currentY / docHeight)) : 0;

  backToTopBtn.classList.toggle('show', currentY > 320);
  progressCircle.style.strokeDashoffset = String(CIRCLE_LENGTH - scrollRatio * CIRCLE_LENGTH);
}

window.addEventListener('scroll', updateBackToTop, { passive: true });
updateBackToTop();

if (backToTopBtn) {
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ── 10. FALLBACK MODAL CLOSE (IDEMPOTENT) ─────────────────────
const fallbackModal    = document.getElementById('webglFallbackModal');
const closeFallbackBtn = document.getElementById('closeFallbackBtn');

if (closeFallbackBtn && fallbackModal) {
  closeFallbackBtn.addEventListener('click', () => {
    fallbackModal.classList.remove('visible', 'open');
    fallbackModal.setAttribute('aria-hidden', 'true');
  });
}
