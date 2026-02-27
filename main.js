/* ============================================================
   BUCK CORPORATION — main.js
   Particle Canvas + Scroll FX + Mobile Nav + FAQ + Forms
   ============================================================ */

(function () {
  'use strict';

  /* ── Particle Canvas ── */
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animFrame;
  let W, H;

  function resizeCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.r = Math.random() * 1.5 + 0.3;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      // Buck Corporation colors: amber gold + forest green
      this.color = Math.random() > 0.5 ? '#f5a623' : '#2d7a4f';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function initParticles() {
    const count = Math.floor((W * H) / 10000);
    particles = Array.from({ length: Math.min(count, 120) }, () => new Particle());
  }

  // Draw connection lines between near particles
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          const alpha = (1 - dist / 120) * 0.08;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(245, 166, 35, ${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    animFrame = requestAnimationFrame(loop);
  }

  function initCanvas() {
    resizeCanvas();
    initParticles();
    loop();
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
  });

  /* ── Navbar Scroll ── */
  const navbar = document.getElementById('navbar');
  function handleNavScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  /* ── Hamburger Menu ── */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close nav on link click (mobile)
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* ── Smooth Active Nav Highlight ── */
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

  function highlightNav() {
    const scrollY = window.scrollY + 100;
    sections.forEach(section => {
      if (
        scrollY >= section.offsetTop &&
        scrollY < section.offsetTop + section.offsetHeight
      ) {
        const id = section.getAttribute('id');
        navItems.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}` ? 'var(--clr-accent)' : '';
        });
      }
    });
  }

  /* ── Scroll Reveal ── */
  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger siblings
          const siblings = entry.target.parentElement.querySelectorAll('.reveal');
          let delay = 0;
          siblings.forEach((sib, idx) => {
            if (sib === entry.target) delay = idx * 80;
          });
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach(el => observer.observe(el));

  /* ── FAQ Accordion ── */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      faqItems.forEach(i => i.classList.remove('open'));
      // Open clicked if wasn't open
      if (!isOpen) item.classList.add('open');
    });
  });

  /* ── Counter Animation ── */
  function animateCounter(el, target, suffix, duration) {
    let start = 0;
    const isFloat = target % 1 !== 0;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = isFloat ? (eased * target).toFixed(1) : Math.floor(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const statNumbers = document.querySelectorAll('.stat-number');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const text = el.textContent.trim();
          if (text.includes('+')) {
            const num = parseInt(text);
            animateCounter(el, num, '+', 1800);
          } else if (text.includes('%')) {
            const num = parseInt(text);
            animateCounter(el, num, '%', 1800);
          } else if (text.includes('x') || text.includes('X')) {
            const num = parseFloat(text);
            animateCounter(el, num, 'x', 1800);
          }
          counterObserver.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );
  statNumbers.forEach(el => counterObserver.observe(el));

  /* ── Contact Form Submission ── */
  const form = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const submitBtn = document.getElementById('form-submit');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitBtn.textContent = '⏳ Sending...';
      submitBtn.disabled = true;

      // Simulate sending (replace with real API call / EmailJS / FormSubmit)
      setTimeout(() => {
        form.style.display = 'none';
        formSuccess.style.display = 'block';
      }, 1500);
    });
  }

  /* ── Scroll Events ── */
  window.addEventListener('scroll', () => {
    handleNavScroll();
    highlightNav();
  }, { passive: true });

  /* ── Init on DOM Ready ── */
  document.addEventListener('DOMContentLoaded', () => {
    initCanvas();
    handleNavScroll();
  });

  // Also init if script loads after DOMContentLoaded
  if (document.readyState !== 'loading') {
    initCanvas();
    handleNavScroll();
  }

  /* ── Smooth Scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ── Add active glow to hovered nav items ── */
  navItems.forEach(a => {
    a.addEventListener('mouseenter', () => {
      if (!a.classList.contains('nav-cta')) {
        a.style.color = 'var(--clr-accent)';
      }
    });
    a.addEventListener('mouseleave', () => {
      if (!a.classList.contains('nav-cta')) {
        a.style.color = '';
        highlightNav();
      }
    });
  });

})();

/* ============================================================
   CHAT WIDGET
   ============================================================ */
(function () {
  const toggle = document.getElementById('chat-toggle');
  const panel = document.getElementById('chat-panel');
  const closeBtn = document.getElementById('chat-close-btn');
  const badge = document.getElementById('chat-badge');
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send-btn');
  const repliesEl = document.getElementById('chat-replies');
  const inputRow = document.getElementById('chat-input-row');
  const sentMsg = document.getElementById('chat-sent-msg');
  const iconOpen = document.querySelector('.chat-icon-open');
  const iconClose = document.querySelector('.chat-icon-close');

  let isOpen = false;

  function openChat() {
    isOpen = true;
    panel.classList.add('open');
    iconOpen.style.display = 'none';
    iconClose.style.display = 'flex';
    badge.classList.add('hidden');
    input.focus();
  }

  function closeChat() {
    isOpen = false;
    panel.classList.remove('open');
    iconOpen.style.display = 'flex';
    iconClose.style.display = 'none';
  }

  toggle.addEventListener('click', () => isOpen ? closeChat() : openChat());
  closeBtn.addEventListener('click', closeChat);

  // Auto-resize textarea
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 90) + 'px';
  });

  // Send on Enter (Shift+Enter = newline)
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  sendBtn.addEventListener('click', sendMessage);

  function now() {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function appendBubble(text, type) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble chat-bubble-${type}`;

    const avatar = document.createElement('div');
    avatar.className = 'bubble-avatar';
    avatar.textContent = type === 'in' ? '🦡' : '👤';

    const content = document.createElement('div');
    content.className = 'bubble-content';

    const p = document.createElement('p');
    p.textContent = text;

    const time = document.createElement('span');
    time.className = 'bubble-time';
    time.textContent = now();

    content.appendChild(p);
    content.appendChild(time);
    bubble.appendChild(avatar);
    bubble.appendChild(content);

    repliesEl.appendChild(bubble);

    // Scroll to bottom
    const chatBody = document.querySelector('.chat-body');
    chatBody.scrollTop = chatBody.scrollHeight;

    return bubble;
  }

  function appendTyping() {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble-in';
    bubble.id = 'typing-indicator';

    const avatar = document.createElement('div');
    avatar.className = 'bubble-avatar';
    avatar.textContent = '🦡';

    const content = document.createElement('div');
    content.className = 'bubble-content';
    content.innerHTML = '<span style="letter-spacing:3px;color:var(--clr-accent);">● ● ●</span>';

    bubble.appendChild(avatar);
    bubble.appendChild(content);
    repliesEl.appendChild(bubble);

    const chatBody = document.querySelector('.chat-body');
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function removeTyping() {
    const t = document.getElementById('typing-indicator');
    if (t) t.remove();
  }

  const autoReplies = [
    "Thanks for reaching out! 🦡 Buck Corp. is on it — we'll get back to you within 24 hours.",
    "Got it! Our team will review your message and charge right back to you soon. 🚀",
    "Awesome! We've received your message. Expect a reply within 24 hours — we never retreat! ⚡",
    "Perfect! We're excited to hear about your project. Expect a reply from our team very soon! 🎯",
  ];

  let replyIndex = 0;
  let messageSent = false;

  function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    // Show user bubble
    appendBubble(text, 'out');

    // Clear input
    input.value = '';
    input.style.height = 'auto';

    if (!messageSent) {
      // Show typing after first message, then hide input
      setTimeout(() => {
        appendTyping();
        setTimeout(() => {
          removeTyping();
          appendBubble(autoReplies[replyIndex % autoReplies.length], 'in');
          replyIndex++;

          // After first send, swap input for success msg
          inputRow.style.display = 'none';
          sentMsg.style.display = 'block';
          messageSent = true;
        }, 1400);
      }, 600);
    } else {
      // Still show typing if they somehow send again
      setTimeout(() => {
        appendTyping();
        setTimeout(() => {
          removeTyping();
          appendBubble(autoReplies[replyIndex % autoReplies.length], 'in');
          replyIndex++;
        }, 1400);
      }, 600);
    }
  }

  // Auto-open after 4 seconds with a little bounce
  setTimeout(() => {
    if (!isOpen) {
      badge.classList.remove('hidden');
    }
  }, 500);

})();
