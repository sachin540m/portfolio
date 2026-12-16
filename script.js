document.addEventListener('DOMContentLoaded', () => {
  // Intro Variant: 'kinetic-layers' (Idea 2) | 'orbit-lift' (Idea 3) | 'iris-pulse' (Idea 1)
  const INTRO_VARIANT = 'kinetic-layers';
  const introLoader = document.getElementById('introLoader');

  // Blank Beat -> 3D Laser Beams + Glowing Spark Bursts -> Hero Assembly + Impact Micro-Shake
  const runHeroParticleBurst = () => {
    const canvas = document.getElementById('heroParticles');
    const heroGrid = document.querySelector('.hero-grid');
    const revealHero = () => {
      document.body.classList.remove('hero-assembling');
      document.body.classList.add('hero-built');
    };

    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealHero();
      return;
    }

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) {
      revealHero();
      return;
    }

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const isMobile = w < 720;
    const beamCount = isMobile ? 42 : 85;
    const colors = [
      { core: '#fff9e6', glow: '#f5a623' },
      { core: '#ffffff', glow: '#ffb833' },
      { core: '#ffe29a', glow: '#d98c00' },
      { core: '#cfd8e8', glow: '#252e3d' },
    ];
    const beams = [];
    const sparks = [];
    const ripples = [];

    for (let i = 0; i < beamCount; i++) {
      // Target point across Hero (top-to-bottom cascading wave)
      const tx = w * (0.06 + Math.random() * 0.88);
      const ty = h * (0.08 + (i / beamCount) * 0.84 + (Math.random() - 0.5) * 0.08);
      const delay = (i / beamCount) * 480 + Math.random() * 40;

      beams.push({
        tx,
        ty,
        delay,
        duration: 240 + Math.random() * 60,
        pal: colors[i % colors.length],
        width: isMobile ? 2.2 : 2.8,
        landed: false,
      });
    }

    let heroTriggered = false;
    let impacted = false;
    let rafId = null;
    const startTime = performance.now();

    const draw = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, w, h);

      // 1. Draw incoming 3D Laser Beams from viewer/screen into Hero
      for (let i = 0; i < beams.length; i++) {
        const b = beams[i];
        if (elapsed < b.delay) continue;

        const t = Math.min(1, (elapsed - b.delay) / b.duration);
        if (t < 1) {
          const zHead = 1 - Math.pow(t, 2.5);
          const zTail = Math.min(1, zHead + 0.34);

          const hx = w * 0.5 + (b.tx - w * 0.5) * (1 + zHead * 0.95);
          const hy = h * 0.45 + (b.ty - h * 0.45) * (1 + zHead * 0.95);
          const tx = w * 0.5 + (b.tx - w * 0.5) * (1 + zTail * 0.95);
          const ty = h * 0.45 + (b.ty - h * 0.45) * (1 + zTail * 0.95);

          const grad = ctx.createLinearGradient(tx, ty, hx, hy);
          grad.addColorStop(0, 'rgba(245, 166, 35, 0)');
          grad.addColorStop(0.6, b.pal.glow);
          grad.addColorStop(1, b.pal.core);

          ctx.save();
          ctx.strokeStyle = grad;
          ctx.lineWidth = b.width * (1 + zHead * 2.2);
          ctx.lineCap = 'round';
          ctx.shadowColor = b.pal.glow;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(hx, hy);
          ctx.stroke();
          ctx.restore();
        } else if (!b.landed) {
          b.landed = true;
          // Emit shockwave ring + glowing spark particles on laser impact
          ripples.push({ x: b.tx, y: b.ty, r: 3, a: 0.85, color: b.pal.glow });
          const sparkCount = isMobile ? 3 : 5;
          for (let s = 0; s < sparkCount; s++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 1.4 + Math.random() * 3.4;
            sparks.push({
              x: b.tx,
              y: b.ty,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 0.6,
              r: 1.3 + Math.random() * 1.8,
              a: 1,
              color: b.pal.glow,
            });
          }
        }
      }

      // 2. Draw Laser Impact Ripples
      for (let j = ripples.length - 1; j >= 0; j--) {
        const rp = ripples[j];
        rp.r += 2.1;
        rp.a -= 0.055;
        if (rp.a <= 0) {
          ripples.splice(j, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = rp.a;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = rp.color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      // 3. Draw Glowing Spark Particles flying off impact
      for (let k = sparks.length - 1; k >= 0; k--) {
        const sp = sparks[k];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.08;
        sp.a -= 0.04;
        if (sp.a <= 0) {
          sparks.splice(k, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sp.a;
        ctx.fillStyle = sp.color;
        ctx.shadowColor = sp.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (!heroTriggered && elapsed > 240) {
        heroTriggered = true;
        revealHero();
      }

      if (!impacted && elapsed > 320) {
        impacted = true;
        if (heroGrid) heroGrid.classList.add('is-impact');
      }

      if (elapsed < 1500) {
        rafId = requestAnimationFrame(draw);
      } else {
        // Transition smoothly into subtle Hero Ambient Golden Studio Dust
        const dustCount = isMobile ? 12 : 20;
        const dust = Array.from({ length: dustCount }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.2 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 0.28,
          vy: -0.15 - Math.random() * 0.25,
          a: 0.18 + Math.random() * 0.35,
        }));

        const drawDust = () => {
          if (window.scrollY > h + 120) {
            rafId = requestAnimationFrame(drawDust);
            return;
          }
          ctx.clearRect(0, 0, w, h);
          for (let i = 0; i < dust.length; i++) {
            const m = dust[i];
            m.x += m.vx;
            m.y += m.vy;
            if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
            if (m.x < -10) m.x = w + 10;
            if (m.x > w + 10) m.x = -10;
            ctx.save();
            ctx.globalAlpha = m.a;
            ctx.fillStyle = '#f5a623';
            ctx.shadowColor = '#f5a623';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          rafId = requestAnimationFrame(drawDust);
        };
        canvas.style.zIndex = '1';
        rafId = requestAnimationFrame(drawDust);
      }
    };

    rafId = requestAnimationFrame(draw);
  };

  const finishIntro = () => {
    if (!introLoader || introLoader.classList.contains('is-splitting')) return;
    introLoader.classList.add('is-splitting');
    document.body.classList.remove('intro-active');
    // 220ms clean blank beat after curtain lifts, then top-to-bottom dot rain builds the hero
    setTimeout(runHeroParticleBurst, 420);
    setTimeout(() => {
      introLoader.classList.add('is-done');
    }, 880);
  };

  if (introLoader) {
    introLoader.dataset.intro = INTRO_VARIANT;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.remove('intro-active', 'hero-assembling');
      document.body.classList.add('hero-built');
      introLoader.remove();
    } else {
      setTimeout(finishIntro, 1900);
    }
  }

  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Sticky navbar Floating Glass Pill + Sliding Indicator + Scroll-Spy + Magnetic Nav Links
  const navIndicator = document.getElementById('navIndicator');
  const navSectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]:not(.mobile-nav-cta)'));
  const trackedSections = navSectionLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const moveIndicatorTo = (link) => {
    if (!navIndicator || !link || window.innerWidth <= 720) return;
    const navRect = link.parentElement.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    navIndicator.style.width = `${Math.max(18, linkRect.width - 24)}px`;
    navIndicator.style.transform = `translateX(${linkRect.left - navRect.left + 12}px)`;
    navIndicator.style.opacity = '1';
  };

  const updateScrollSpy = () => {
    const scrollPos = window.scrollY + 150;
    let currentId = '#hero';
    trackedSections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) currentId = `#${sec.id}`;
    });
    let activeLink = navSectionLinks[0];
    navSectionLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === currentId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) activeLink = link;
    });
    moveIndicatorTo(activeLink);
  };

  if (isFinePointer && !reducedMotion) {
    navSectionLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => moveIndicatorTo(link));
      link.addEventListener('mousemove', (e) => {
        const r = link.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.14;
        link.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      link.addEventListener('mouseleave', () => {
        link.style.transform = '';
        const active = document.querySelector('.nav-links a.is-active') || navSectionLinks[0];
        moveIndicatorTo(active);
      });
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      navbar.classList.toggle('scrolled', window.scrollY > 24);
      if (scrollProgress) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(1, window.scrollY / docHeight) : 0;
        scrollProgress.style.transform = `scaleX(${pct})`;
      }
      updateScrollSpy();
    },
    { passive: true }
  );
  window.addEventListener('resize', updateScrollSpy, { passive: true });
  setTimeout(updateScrollSpy, 120);

  // Desktop-only creative micro-interactions (Hat cursor, 3D Daddy tilt, spotlight hover, magnetic CTAs)
  if (isFinePointer && !reducedMotion) {
    const hatCursor = document.getElementById('hatCursor');
    if (hatCursor) {
      document.body.classList.add('has-hat-cursor');
      window.addEventListener('mousemove', (e) => {
        hatCursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
        hatCursor.classList.add('is-visible');
      });
      window.addEventListener('mousedown', () => hatCursor.classList.add('is-down'));
      window.addEventListener('mouseup', () => hatCursor.classList.remove('is-down'));
      document.addEventListener('mouseleave', () => hatCursor.classList.remove('is-visible'));

      document.querySelectorAll('a, button, .service-card, .portfolio-card, .reel-card, .flow-step').forEach((el) => {
        el.addEventListener('mouseenter', () => hatCursor.classList.add('is-hover'));
        el.addEventListener('mouseleave', () => hatCursor.classList.remove('is-hover'));
      });
    }
  }

  // Hero Combo Text Animation: Smooth Typewriter Delete & Type (Desktop + Mobile)
  const heroRotateWord = document.getElementById('heroRotateWord');
  if (heroRotateWord && !reducedMotion) {
    const words = ['Smarter Growth.', 'Bigger Brands.', 'Faster Leads.', 'Higher ROAS.'];
    let wordIdx = 0;
    let charIdx = words[0].length;
    let isDeleting = true;

    const tickTypewriter = () => {
      const current = words[wordIdx];
      if (isDeleting) {
        charIdx--;
        heroRotateWord.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          isDeleting = false;
          wordIdx = (wordIdx + 1) % words.length;
          setTimeout(tickTypewriter, 240);
        } else {
          setTimeout(tickTypewriter, 36);
        }
      } else {
        charIdx++;
        heroRotateWord.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          isDeleting = true;
          setTimeout(tickTypewriter, 1900);
        } else {
          setTimeout(tickTypewriter, 58);
        }
      }
    };

    setTimeout(tickTypewriter, 3200);
  }

  if (isFinePointer && !reducedMotion) {

    // 3D Tilt on Daddy Orbit Stage + Floating Badge Parallax
    const daddyFrame = document.querySelector('.daddy-frame');
    const orbitBadges = document.querySelectorAll('.orbit-badge[data-depth]');
    if (daddyFrame) {
      daddyFrame.addEventListener('mousemove', (e) => {
        const rect = daddyFrame.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        daddyFrame.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
        orbitBadges.forEach((b) => {
          const depth = Number(b.dataset.depth) || 16;
          b.style.marginLeft = `${x * depth}px`;
          b.style.marginTop = `${y * depth}px`;
        });
      });
      daddyFrame.addEventListener('mouseleave', () => {
        daddyFrame.style.transform = '';
        orbitBadges.forEach((b) => {
          b.style.marginLeft = '';
          b.style.marginTop = '';
        });
      });
    }

    // Cursor-tracking gold spotlight on cards
    document.querySelectorAll('.service-card, .flow-step, .web-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });

    // Magnetic hover on primary gold buttons
    document.querySelectorAll('.btn-gold').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
        btn.style.transform = `translate3d(${dx}px, ${dy - 2}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // Global Tap / Click Golden Spark Shockwave (Desktop + Mobile)
  const sparkCanvas = document.getElementById('globalSparkCanvas');
  if (sparkCanvas && !reducedMotion) {
    const sCtx = sparkCanvas.getContext('2d');
    const resizeSpark = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sparkCanvas.width = window.innerWidth * dpr;
      sparkCanvas.height = window.innerHeight * dpr;
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeSpark();
    window.addEventListener('resize', resizeSpark);

    const clickSparks = [];
    const clickRings = [];
    let sparkRaf = null;

    const tickSparks = () => {
      sCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = clickRings.length - 1; i >= 0; i--) {
        const rg = clickRings[i];
        rg.r += 2.2;
        rg.a -= 0.055;
        if (rg.a <= 0) { clickRings.splice(i, 1); continue; }
        sCtx.save();
        sCtx.globalAlpha = rg.a;
        sCtx.strokeStyle = '#f5a623';
        sCtx.lineWidth = 1.5;
        sCtx.beginPath();
        sCtx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        sCtx.stroke();
        sCtx.restore();
      }

      for (let i = clickSparks.length - 1; i >= 0; i--) {
        const sp = clickSparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.08;
        sp.a -= 0.045;
        if (sp.a <= 0) { clickSparks.splice(i, 1); continue; }
        sCtx.save();
        sCtx.globalAlpha = sp.a;
        sCtx.fillStyle = sp.color;
        sCtx.beginPath();
        sCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        sCtx.fill();
        sCtx.restore();
      }

      if (clickSparks.length || clickRings.length) {
        sparkRaf = requestAnimationFrame(tickSparks);
      } else {
        sparkRaf = null;
      }
    };

    window.addEventListener('pointerdown', (e) => {
      clickRings.push({ x: e.clientX, y: e.clientY, r: 4, a: 0.85 });
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
        const spd = 1.6 + Math.random() * 2.4;
        clickSparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.5,
          r: 1.5 + Math.random() * 1.5,
          a: 1,
          color: i % 2 === 0 ? '#f5a623' : '#252e3d',
        });
      }
      if (!sparkRaf) sparkRaf = requestAnimationFrame(tickSparks);
    });
  }

  // Animated Metric Count-Up (resets when scrolled out so all 5 counters replay)
  const countEls = document.querySelectorAll('.metric-val[data-count]');
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        const target = Number(el.dataset.count) || 0;
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';

        if (!entry.isIntersecting) {
          if (el._countRaf) cancelAnimationFrame(el._countRaf);
          el.classList.remove('is-metric-done');
          el.textContent = `${prefix}0${suffix}`;
          return;
        }

        if (el._countRaf) cancelAnimationFrame(el._countRaf);
        el.classList.remove('is-metric-done');
        const duration = 1150;
        const start = performance.now();

        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = `${prefix}${Math.round(target * eased).toLocaleString('en-IN')}${suffix}`;
          if (t < 1) {
            el._countRaf = requestAnimationFrame(step);
          } else {
            el.classList.add('is-metric-done');
          }
        };
        el._countRaf = requestAnimationFrame(step);
      });
    },
    { threshold: 0.35 }
  );
  countEls.forEach((el) => countObserver.observe(el));

  // WhatsApp API Live Phone Chat Simulator synced with 01-08 steps
  const flowSteps = document.querySelectorAll('.flow-step');
  const waChatBody = document.getElementById('waChatBody');
  const waScripts = [
    { side: 'out', tag: 'Step 01 · Meta / Google Lead', text: 'Hi! Saw your project ad. Please share 2 & 3 BHK details.' },
    { side: 'in', tag: 'Step 02 · < 5s Instant Reply', text: 'Welcome to DigitalDaddy Concierge! 👋 Thanks for reaching out.' },
    { side: 'in', tag: 'Step 03 · Auto Brochure', text: 'Here is the Project Brochure PDF 📄 & interactive floor plans.' },
    { side: 'in', tag: 'Step 04 · Pricing & Units', text: '2 BHK starts ₹92L* | 3 BHK starts ₹1.38 Cr* with flexible payment plan.' },
    { side: 'out', tag: 'Step 05 · Buyer Qualified', text: 'Looking for 3 BHK possession this year. Budget ~₹1.4 Cr.' },
    { side: 'in', tag: 'Step 06 · Site Visit Booked', text: 'Awesome! 📅 Your VIP Site Visit is confirmed for Saturday, 11:00 AM.' },
    { side: 'in', tag: 'Step 07 · Hot Lead Routed', text: 'Connecting you with our Senior Advisor + automated reminder set 🔔' },
    { side: 'in', tag: 'Step 08 · CRM Synced ✅', text: 'Lead tagged as Hot #3BHK and synced to Developer CRM pipeline.' },
  ];

  let activeStepIdx = 0;
  let waTimer = null;

  const waPhone = document.querySelector('.wa-phone');
  const sendWaDataPulse = (stepEl) => {
    if (reducedMotion || !stepEl || !waPhone) return;
    const sr = stepEl.getBoundingClientRect();
    const pr = waPhone.getBoundingClientRect();
    if (sr.bottom < 0 || sr.top > window.innerHeight) return;

    const orb = document.createElement('span');
    orb.className = 'wa-data-orb';
    const sx = sr.left + sr.width * 0.5;
    const sy = sr.top + sr.height * 0.5;
    const dx = pr.left + pr.width * 0.5 - sx;
    const dy = pr.top + 46 - sy;
    orb.style.left = `${sx}px`;
    orb.style.top = `${sy}px`;
    document.body.appendChild(orb);

    requestAnimationFrame(() => {
      orb.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.6)`;
      orb.style.opacity = '0.2';
    });

    waPhone.classList.add('is-pulsing');
    setTimeout(() => {
      orb.remove();
      waPhone.classList.remove('is-pulsing');
    }, 580);
  };

  const renderWaChatUpTo = (idx) => {
    flowSteps.forEach((s, i) => s.classList.toggle('is-active-step', i === idx));
    if (flowSteps[idx]) sendWaDataPulse(flowSteps[idx]);
    if (!waChatBody) return;
    waChatBody.innerHTML = '';
    const startIdx = Math.max(0, idx - 3);
    for (let i = startIdx; i <= idx; i++) {
      const item = waScripts[i];
      if (!item) continue;
      const bubble = document.createElement('div');
      bubble.className = `wa-msg wa-msg-${item.side}`;
      bubble.innerHTML = `<span class="wa-msg-tag">${item.tag}</span>${item.text}`;
      waChatBody.appendChild(bubble);
    }
    waChatBody.scrollTop = waChatBody.scrollHeight;
  };

  if (flowSteps.length) {
    renderWaChatUpTo(0);
    if (!reducedMotion) {
      waTimer = setInterval(() => {
        activeStepIdx = (activeStepIdx + 1) % flowSteps.length;
        renderWaChatUpTo(activeStepIdx);
      }, 2400);
    }

    flowSteps.forEach((step, idx) => {
      step.addEventListener('click', () => {
        activeStepIdx = idx;
        renderWaChatUpTo(idx);
        if (waTimer) clearInterval(waTimer);
      });
    });
  }

  // Mobile menu toggle + body scroll lock + Escape key support
  const setMenuOpen = (open) => {
    navLinks.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  };

  hamburger.addEventListener('click', () => {
    setMenuOpen(!navLinks.classList.contains('open'));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      setMenuOpen(false);
      hamburger.focus();
    }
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

  // Scroll-Driven 3D Depth & Center Spotlight for Service Cards (Desktop + Mobile)
  const serviceCards = document.querySelectorAll('.service-card');
  if (serviceCards.length && !reducedMotion) {
    let scroll3dTicking = false;
    const updateService3D = () => {
      scroll3dTicking = false;
      const vh = window.innerHeight;
      const vpCenter = vh * 0.5;
      let closestCard = null;
      let closestDist = Infinity;

      serviceCards.forEach((card) => {
        if (!card.classList.contains('visible')) return;
        const rect = card.getBoundingClientRect();
        if (rect.bottom < -60 || rect.top > vh + 60) {
          card.style.transform = '';
          card.classList.remove('is-scroll-focus');
          return;
        }
        const cardCenter = rect.top + rect.height * 0.5;
        const dist = Math.abs(cardCenter - vpCenter);
        const rel = Math.max(-1, Math.min(1, (cardCenter - vpCenter) / (vh * 0.65)));
        const rotX = (-rel * 9).toFixed(2);
        const sc = (1.02 - Math.abs(rel) * 0.045).toFixed(3);
        card.style.transform = `perspective(1100px) rotateX(${rotX}deg) scale(${sc})`;

        if (dist < closestDist) {
          closestDist = dist;
          closestCard = card;
        }
      });

      serviceCards.forEach((c) => c.classList.toggle('is-scroll-focus', c === closestCard));
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!scroll3dTicking) {
          scroll3dTicking = true;
          requestAnimationFrame(updateService3D);
        }
      },
      { passive: true }
    );
    updateService3D();
  }

  // Mobile-only Services Accordion (tap to expand/collapse)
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
    video.addEventListener('click', () => {
      if (video.paused) startPlayback();
    });

    video.addEventListener('play', () => {
      allVideos.forEach((v) => {
        if (v !== video && !v.paused) v.pause();
      });
      video.controls = true;
      card.classList.add('is-playing');
    });

    video.addEventListener('pause', () => {
      video.controls = false;
      card.classList.remove('is-playing');
    });

    video.addEventListener('ended', () => {
      video.controls = false;
      card.classList.remove('is-playing');
    });
  });

  // Reels Category Filter
  const reelFilterBtns = document.querySelectorAll('.reel-filter-btn');
  reelFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.reelfilter;
      reelFilterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      reelCards.forEach((card) => {
        const match = cat === 'all' || card.dataset.reelcat === cat;
        card.classList.toggle('is-hidden-reel', !match);
        const vid = card.querySelector('video');
        if (!match && vid && !vid.paused) vid.pause();
      });
    });
  });

  // Websites Mobile "Show All" Toggle
  document.querySelectorAll('.web-toggle-btn').forEach((btn) => {
    const defaultLabel = btn.textContent;
    btn.addEventListener('click', () => {
      const grid = btn.closest('.web-panel')?.querySelector('[data-webgrid]');
      if (!grid) return;
      const expanded = grid.classList.toggle('is-expanded');
      btn.textContent = expanded ? 'Show Less ↑' : defaultLabel;
    });
  });

  // Tap-to-Select Service Chips in Contact Form
  const serviceChips = document.querySelectorAll('.s-chip');
  const leadServiceInput = document.getElementById('leadService');
  serviceChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      serviceChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      if (leadServiceInput) leadServiceInput.value = chip.dataset.val;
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
