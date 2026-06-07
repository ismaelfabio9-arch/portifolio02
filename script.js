/* ============================================================
   NEBULA STUDIO — JavaScript Principal
   Responsável por: loader, canvas estrelas, cursor, nav,
   contadores, parallax, formulário e microinterações.
   ============================================================ */

'use strict';

/* ─── 1. LOADER ─── */
(function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  // Esconde o loader após o site carregar (~1.8s mínimo para animação)
  const minDisplay = 1800;
  const start = Date.now();

  window.addEventListener('load', () => {
    const elapsed = Date.now() - start;
    const delay = Math.max(0, minDisplay - elapsed);
    setTimeout(() => {
      loader.classList.add('hidden');
      // Remove do DOM depois da transição
      setTimeout(() => loader.remove(), 700);
    }, delay);
  });
})();

/* ─── 2. CURSOR PERSONALIZADO (desktop) ─── */
(function initCursor() {
  // Só ativa se o device suportar hover (desktop)
  if (!window.matchMedia('(hover: hover)').matches) return;

  const cursor = document.createElement('div');
  cursor.id = 'cursor';
  document.body.appendChild(cursor);

  let mouseX = -100, mouseY = -100;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  // Hover em elementos interativos: expande o cursor
  const interactables = 'a, button, .team-card, .service-card, .project-card, input, textarea, select';
  document.querySelectorAll(interactables).forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
  });
})();

/* ─── 3. CANVAS — STARFIELD ─── */
(function initStarfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let stars = [];
  let width, height;
  let animId;

  // Configuração
  const STAR_COUNT = 220;
  const STAR_SPEED_MIN = 0.08;
  const STAR_SPEED_MAX = 0.35;

  function resize() {
    width  = canvas.width  = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createStar() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.2,
      alpha: Math.random() * 0.7 + 0.1,
      speed: Math.random() * (STAR_SPEED_MAX - STAR_SPEED_MIN) + STAR_SPEED_MIN,
      // twinkle
      twinkleSpeed: Math.random() * 0.015 + 0.005,
      twinkleDir: Math.random() > 0.5 ? 1 : -1,
      // cor levemente colorida para algumas estrelas
      hue: Math.random() < 0.15 ? Math.random() * 60 + 200 : 0, // azul/roxo ou branca
    };
  }

  function initStars() {
    stars = [];
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push(createStar());
    }
  }

  function drawStar(s) {
    ctx.save();
    ctx.globalAlpha = s.alpha;
    if (s.hue) {
      ctx.fillStyle = `hsl(${s.hue}, 80%, 80%)`;
    } else {
      ctx.fillStyle = '#ffffff';
    }
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  function animate() {
    ctx.clearRect(0, 0, width, height);

    stars.forEach(s => {
      // Parallax leve baseado no scroll
      const parallaxOffset = scrollY * s.speed * 0.04;
      const drawY = ((s.y + parallaxOffset) % height + height) % height;

      // Twinkle
      s.alpha += s.twinkleSpeed * s.twinkleDir;
      if (s.alpha >= 0.9 || s.alpha <= 0.05) s.twinkleDir *= -1;

      // Movimento lento de drift
      s.x += s.speed * 0.08;
      if (s.x > width) { s.x = 0; s.y = Math.random() * height; }

      // Desenha com Y ajustado pelo parallax
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.hue ? `hsl(${s.hue}, 80%, 80%)` : '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, drawY, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Shooting star ocasional
    if (Math.random() < 0.003) drawShootingStar();

    animId = requestAnimationFrame(animate);
  }

  // ── Shooting star ──
  let shootingStars = [];

  function drawShootingStar() {
    shootingStars.push({
      x: Math.random() * width,
      y: Math.random() * height * 0.5,
      len: Math.random() * 120 + 60,
      speed: Math.random() * 8 + 6,
      alpha: 1,
      angle: Math.PI / 5,
    });
  }

  // Render shooting stars dentro do animate principal
  const originalAnimate = animate;
  function animateWithShooting() {
    ctx.clearRect(0, 0, width, height);

    // Base stars
    stars.forEach(s => {
      const parallaxOffset = scrollY * s.speed * 0.04;
      const drawY = ((s.y + parallaxOffset) % height + height) % height;
      s.alpha += s.twinkleSpeed * s.twinkleDir;
      if (s.alpha >= 0.9 || s.alpha <= 0.05) s.twinkleDir *= -1;
      s.x += s.speed * 0.08;
      if (s.x > width) { s.x = 0; s.y = Math.random() * height; }
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.hue ? `hsl(${s.hue}, 80%, 80%)` : '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, drawY, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Shooting stars
    shootingStars = shootingStars.filter(ss => ss.alpha > 0);
    shootingStars.forEach(ss => {
      ctx.save();
      const grad = ctx.createLinearGradient(
        ss.x, ss.y,
        ss.x - Math.cos(ss.angle) * ss.len,
        ss.y - Math.sin(ss.angle) * ss.len
      );
      grad.addColorStop(0, `rgba(200,180,255,${ss.alpha})`);
      grad.addColorStop(1, 'rgba(200,180,255,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - Math.cos(ss.angle) * ss.len, ss.y - Math.sin(ss.angle) * ss.len);
      ctx.stroke();
      ctx.restore();
      ss.x += Math.cos(ss.angle) * ss.speed;
      ss.y += Math.sin(ss.angle) * ss.speed;
      ss.alpha -= 0.025;
    });

    // Novo shooting star aleatório
    if (Math.random() < 0.003) {
      shootingStars.push({
        x: Math.random() * width * 0.6 + width * 0.1,
        y: Math.random() * height * 0.4,
        len: Math.random() * 120 + 60,
        speed: Math.random() * 8 + 6,
        alpha: 1,
        angle: Math.PI / 5,
      });
    }

    requestAnimationFrame(animateWithShooting);
  }

  resize();
  initStars();
  animateWithShooting();

  window.addEventListener('resize', () => { resize(); initStars(); }, { passive: true });
})();

/* ─── 4. HEADER — scroll effect ─── */
(function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }, { passive: true });
})();

/* ─── 5. NAV MOBILE ─── */
(function initMobileNav() {
  const burger     = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!burger || !mobileMenu) return;

  function toggleMenu() {
    const open = mobileMenu.classList.toggle('open');
    burger.classList.toggle('active', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  burger.addEventListener('click', toggleMenu);

  // Fecha ao clicar num link
  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      burger.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Fecha ao clicar fora
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) toggleMenu();
  });
})();

/* ─── 6. ACTIVE NAV LINK (Intersection Observer) ─── */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__links a');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.style.color = link.getAttribute('href') === `#${id}` ? '#fff' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

/* ─── 7. CONTADORES ANIMADOS (hero stats) ─── */
(function initCounters() {
  const counters = document.querySelectorAll('.stat__num[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const dur    = 1800;
      const step   = 16;
      const increment = target / (dur / step);
      let current  = 0;

      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          el.textContent = target;
          clearInterval(timer);
        } else {
          el.textContent = Math.floor(current);
        }
      }, step);

      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();

/* ─── 8. AOS (Animate On Scroll) ─── */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 750,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      once: true,
      offset: 80,
    });
  }
});

/* ─── 9. PARALLAX LEVE NOS ORBS DO HERO ─── */
(function initParallax() {
  const orb1 = document.querySelector('.hero__orb--1');
  const orb2 = document.querySelector('.hero__orb--2');
  if (!orb1 || !orb2) return;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (orb1) orb1.style.transform = `translateY(${y * 0.18}px)`;
    if (orb2) orb2.style.transform = `translateY(${y * 0.1}px)`;
  }, { passive: true });

  // Parallax leve com o mouse na hero
  const hero = document.getElementById('hero');
  if (!hero) return;

  hero.addEventListener('mousemove', (e) => {
    const { clientX, clientY } = e;
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (clientX - cx) / cx;
    const dy = (clientY - cy) / cy;

    orb1.style.transform = `translate(${dx * 20}px, ${dy * 20}px)`;
    orb2.style.transform = `translate(${dx * -12}px, ${dy * -12}px)`;
  });

  hero.addEventListener('mouseleave', () => {
    orb1.style.transform = '';
    orb2.style.transform = '';
  });
})();

/* ─── 10. FORMULÁRIO DE CONTATO ─── */
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;

    // Estado de loading
    btn.disabled = true;
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation:spin 1s linear infinite">
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
      </svg>
      Enviando...
    `;

    // Simula envio (2s)
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.disabled = false;
      form.reset();

      if (success) {
        success.style.display = 'block';
        setTimeout(() => { success.style.display = 'none'; }, 5000);
      }
    }, 2000);
  });
})();

/* ─── 11. SMOOTH SCROLL para âncoras ─── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 80; // altura do nav
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ─── 12. TILT SUAVE NOS CARDS DE SERVIÇO ─── */
(function initCardTilt() {
  // Só ativa em desktop
  if (!window.matchMedia('(hover: hover)').matches) return;

  document.querySelectorAll('.service-card, .team-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width  / 2;
      const cy = rect.height / 2;
      const rotX = ((y - cy) / cy) * -5;
      const rotY = ((x - cx) / cx) * 5;
      card.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ─── 13. GLOW SEGUINDO O MOUSE nos project cards ─── */
(function initCardGlow() {
  if (!window.matchMedia('(hover: hover)').matches) return;

  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      card.style.background = `radial-gradient(300px at ${x}px ${y}px, rgba(124,77,255,0.08), transparent 80%), var(--c-surface)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });
})();

/* ─── 14. REVEAL DO SLOGAN LETRA A LETRA ─── */
(function initHeroReveal() {
  // Já gerenciado pelo AOS, mas adiciona um delay extra no título
  const title = document.querySelector('.hero__title');
  if (!title) return;
  title.style.opacity = '0';
  title.style.transform = 'translateY(24px)';

  setTimeout(() => {
    title.style.transition = 'opacity 0.9s ease, transform 0.9s cubic-bezier(0.22,1,0.36,1)';
    title.style.opacity = '1';
    title.style.transform = '';
  }, 600); // após loader
})();

/* ─── 15. EASTER EGG: Konami Code ─── */
(function initEasterEgg() {
  const konamiCode = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let idx = 0;
  document.addEventListener('keydown', (e) => {
    if (e.key === konamiCode[idx]) {
      idx++;
      if (idx === konamiCode.length) {
        idx = 0;
        // Explosão de estrelas coloridas
        document.body.style.animation = 'none';
        const msg = document.createElement('div');
        msg.style.cssText = `
          position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
          z-index:9999;font-family:'Syne',sans-serif;font-size:2rem;font-weight:800;
          color:#a78bfa;text-align:center;pointer-events:none;
          animation:letterPop 0.5s ease forwards;
        `;
        msg.innerHTML = '✦ Nebula Mode Ativado ✦';
        document.body.appendChild(msg);
        setTimeout(() => msg.remove(), 3000);
      }
    } else {
      idx = 0;
    }
  });
})();
