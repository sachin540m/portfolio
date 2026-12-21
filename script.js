document.addEventListener('DOMContentLoaded', () => {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  // Scroll Reveal + Right-Side Counter Animation (with reset on hero re-entry)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = document.querySelectorAll(
    '.about-section .container, .sec-head, .srv-card, .work-head, .contact-left, .glass-form, .reveal-right'
  );
  revealTargets.forEach((el) => {
    if (!el.classList.contains('reveal-right')) el.classList.add('reveal-up');
  });

  document.querySelectorAll('.srv-card').forEach((card, idx) => {
    card.style.transitionDelay = `${idx * 70}ms`;
  });

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            if (!entry.target.classList.contains('reveal-right')) {
              revealObs.unobserve(entry.target);
            }
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );
    revealTargets.forEach((el) => revealObs.observe(el));
  }

  // Hero Right-Side Counter Animation (counts up on enter, resets on leave)
  const counterCard = document.querySelector('.studio-index-card');
  const counterEls = document.querySelectorAll('.counter-num');
  let counterRafs = [];

  const cancelCounters = () => {
    counterRafs.forEach((id) => cancelAnimationFrame(id));
    counterRafs = [];
  };

  const resetCounters = () => {
    cancelCounters();
    counterEls.forEach((el) => {
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      el.textContent = `${prefix}0${suffix}`;
    });
  };

  const runCounters = () => {
    cancelCounters();
    const duration = 1200;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counterEls.forEach((el) => {
        const target = Number(el.dataset.target || 0);
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        const val = Math.round(target * eased);
        el.textContent = `${prefix}${val}${suffix}`;
      });
      if (progress < 1) {
        counterRafs.push(requestAnimationFrame(step));
      }
    };
    counterRafs.push(requestAnimationFrame(step));
  };

  if (counterCard && counterEls.length && !reduceMotion && 'IntersectionObserver' in window) {
    const counterObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            counterCard.classList.add('is-revealed');
            runCounters();
          } else {
            resetCounters();
          }
        });
      },
      { threshold: 0.35 }
    );
    counterObs.observe(counterCard);
  }

  // Mobile Menu Toggle
  const setMenuOpen = (open) => {
    navLinks.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  };

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => setMenuOpen(!navLinks.classList.contains('open')));
    navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenuOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) setMenuOpen(false);
    });
  }

  // Manual Work Tabs (Reels, Creatives, Ad Proof, Websites)
  const wTabs = document.querySelectorAll('.w-tab');
  const wPanels = document.querySelectorAll('.w-panel');
  wTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.wtab;
      wTabs.forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      wPanels.forEach((p) => p.classList.toggle('is-active', p.id === `wpanel-${target}`));
      document.querySelectorAll('.reel-card video').forEach((v) => {
        if (!v.paused) v.pause();
      });
    });
  });

  // Creatives Project Filter Pills
  const cFilters = document.querySelectorAll('.c-filter');
  const creativeCards = document.querySelectorAll('#wpanel-creatives .p-card');
  cFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cfilter;
      cFilters.forEach((b) => b.classList.toggle('is-active', b === btn));
      creativeCards.forEach((card) => {
        const show = cat === 'all' || card.dataset.cat === cat;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // Manual Reel Click-to-Play (single active reel)
  const allVideos = document.querySelectorAll('.reel-card video');
  document.querySelectorAll('.reel-card').forEach((card) => {
    const vid = card.querySelector('video');
    const btn = card.querySelector('.reel-play-btn');
    if (!vid || !btn) return;

    const play = () => {
      allVideos.forEach((v) => {
        if (v !== vid && !v.paused) v.pause();
      });
      vid.play();
    };

    btn.addEventListener('click', play);
    vid.addEventListener('click', () => {
      if (vid.paused) play();
    });
    vid.addEventListener('play', () => {
      vid.controls = true;
      card.classList.add('is-playing');
    });
    vid.addEventListener('pause', () => {
      vid.controls = false;
      card.classList.remove('is-playing');
    });
    vid.addEventListener('ended', () => {
      vid.controls = false;
      card.classList.remove('is-playing');
    });
  });

  // Lightbox for Creatives & Ad Proof
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  document.querySelectorAll('.p-card').forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      if (!img || !lightbox || !lightboxImg) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  const closeLb = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  };
  if (lightboxClose) lightboxClose.addEventListener('click', closeLb);
  if (lightbox) lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lightbox?.classList.contains('open')) closeLb(); });

  // Glassmorphism Contact Form -> Service Chips + WhatsApp Redirect
  const serviceChips = document.querySelectorAll('.s-chip');
  const leadServiceInput = document.getElementById('leadService');
  serviceChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      serviceChips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      if (leadServiceInput) leadServiceInput.value = chip.dataset.val;
    });
  });

  const leadForm = document.getElementById('leadForm');
  const formNote = document.getElementById('formNote');
  if (leadForm) {
    leadForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('leadName').value.trim();
      const phone = document.getElementById('leadPhone').value.trim();
      const email = document.getElementById('leadEmail').value.trim();
      const service = leadServiceInput ? leadServiceInput.value : '';
      const message = document.getElementById('leadMsg').value.trim();

      const text = [
        'Hi Team DigitalDaddy!',
        `Name: ${name}`,
        `Phone: ${phone}`,
        email ? `Email: ${email}` : null,
        `Service: ${service}`,
        message ? `Brief: ${message}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      if (formNote) formNote.textContent = 'Opening WhatsApp with your project brief...';
      window.open(`https://wa.me/919004340192?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    });
  }
});
