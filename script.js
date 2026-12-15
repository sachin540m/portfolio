document.addEventListener('DOMContentLoaded', () => {
  // Intro Variant: 'kinetic-layers' (Idea 2) | 'orbit-lift' (Idea 3) | 'iris-pulse' (Idea 1)
  const INTRO_VARIANT = 'kinetic-layers';
  const introLoader = document.getElementById('introLoader');

  const finishIntro = () => {
    if (!introLoader || introLoader.classList.contains('is-splitting')) return;
    introLoader.classList.add('is-splitting');
    document.body.classList.remove('intro-active');
    setTimeout(() => {
      introLoader.classList.add('is-done');
    }, 880);
  };

  if (introLoader) {
    introLoader.dataset.intro = INTRO_VARIANT;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.remove('intro-active');
      introLoader.remove();
    } else {
      setTimeout(finishIntro, 1900);
    }
  }

  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  // Sticky navbar border on scroll
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  });

  // Mobile menu toggle
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // Bi-directional scroll reveal animation (triggers on both scroll down & scroll up)
  const staggerGroups = document.querySelectorAll(
    '.metrics-grid, .services-grid, .flow-grid, .web-grid'
  );
  staggerGroups.forEach((group) => {
    const items = group.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    items.forEach((item, idx) => {
      item.style.setProperty('--reveal-delay', `${(idx % 4) * 90}ms`);
    });
  });

  const revealTargets = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        } else {
          entry.target.classList.remove('visible');
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));

  // Mobile-only Services Accordion (tap to expand/collapse)
  const serviceCards = document.querySelectorAll('.service-card');
  serviceCards.forEach((card) => {
    card.addEventListener('click', () => {
      if (window.innerWidth > 720) return;
      const wasOpen = card.classList.contains('is-open');
      serviceCards.forEach((c) => c.classList.remove('is-open'));
      if (!wasOpen) card.classList.add('is-open');
    });
  });

  // Reels: single active player + custom play button
  const reelCards = document.querySelectorAll('.reel-card');
  const allVideos = document.querySelectorAll('.reel-card video');

  reelCards.forEach((card) => {
    const video = card.querySelector('video');
    const playBtn = card.querySelector('.reel-play-btn');

    const startPlayback = () => {
      allVideos.forEach((v) => {
        if (v !== video && !v.paused) {
          v.pause();
        }
      });
      video.play();
    };

    playBtn.addEventListener('click', startPlayback);

    video.addEventListener('play', () => {
      allVideos.forEach((v) => {
        if (v !== video && !v.paused) v.pause();
      });
      card.classList.add('is-playing');
    });

    video.addEventListener('pause', () => {
      card.classList.remove('is-playing');
    });

    video.addEventListener('ended', () => {
      card.classList.remove('is-playing');
    });
  });

  // Horizontal Carousel Prev/Next buttons
  document.querySelectorAll('.carousel-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const track = document.getElementById(btn.dataset.carousel);
      if (!track) return;
      const dir = Number(btn.dataset.dir) || 1;
      const step = Math.min(track.clientWidth * 0.8, 360);
      track.scrollBy({ left: dir * step, behavior: 'smooth' });
    });
  });

  // Portfolio category filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      portfolioCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // Websites tabs
  const webTabs = document.querySelectorAll('.web-tab');
  const webPanels = document.querySelectorAll('.web-panel');

  webTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.webtab;
      webTabs.forEach((t) => t.classList.remove('active'));
      webPanels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`panel-${target}`).classList.add('active');
    });
  });

  // Lightbox modal
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  portfolioCards.forEach((card) => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const title = card.querySelector('figcaption strong')?.textContent || '';
      const tag = card.querySelector('figcaption span')?.textContent || '';
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = tag ? `${tag} — ${title}` : title;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  };

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
  });

  // Consultation form -> WhatsApp redirect
  const leadForm = document.getElementById('leadForm');
  const formNote = document.getElementById('formNote');

  leadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('leadName').value.trim();
    const phone = document.getElementById('leadPhone').value.trim();
    const email = document.getElementById('leadEmail').value.trim();
    const service = document.getElementById('leadService').value;
    const message = document.getElementById('leadMsg').value.trim();

    const text = [
      `Hi Team DigitalDaddy!`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      email ? `Email: ${email}` : null,
      `Service Interested: ${service}`,
      message ? `Details: ${message}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = `https://wa.me/919004340192?text=${encodeURIComponent(text)}`;
    formNote.textContent = 'Opening WhatsApp with your consultation details...';
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });
});
