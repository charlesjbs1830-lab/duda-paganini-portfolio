/* =========================================================
   DUDA PAGANINI MKT — Interactive Portfolio & Estimator JS
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initSeamlessCarousel();
  initCaseFilters();
  initWatercolorFilters();
  initWatercolorEstimator();
  initLightbox();
  initModals();
  initContactForm();
});

/* 1. Mobile Menu Drawer */
function initMobileMenu() {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (!toggle || !drawer) return;

  const closeMenu = () => {
    drawer.hidden = true;
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
  };

  toggle.addEventListener('click', () => {
    const isOpen = !drawer.hidden;
    drawer.hidden = isOpen;
    toggle.classList.toggle('is-open', !isOpen);
    toggle.setAttribute('aria-expanded', String(!isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Abrir menu' : 'Fechar menu');
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', (e) => {
    if (!drawer.hidden && header && !header.contains(e.target)) {
      closeMenu();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (!drawer.hidden && e.key === 'Escape') closeMenu();
  });

  window.addEventListener('resize', () => {
    if (!drawer.hidden && window.innerWidth > 900) closeMenu();
  });
}

/* 2. Seamless Horizontal Carousel (NYC 8 slides) */
function initSeamlessCarousel() {
  const track = document.getElementById('nyc-track');
  const prevBtn = document.getElementById('nyc-prev');
  const nextBtn = document.getElementById('nyc-next');
  const counter = document.getElementById('nyc-counter');
  if (!track || !prevBtn || !nextBtn || !counter) return;

  const slides = Array.from(track.querySelectorAll('.seamless-slide'));
  const total = slides.length;

  const getSlideWidth = () => slides[0]?.getBoundingClientRect().width || 380;

  const updateCounter = () => {
    const slideW = getSlideWidth();
    const index = Math.min(total - 1, Math.max(0, Math.round(track.scrollLeft / slideW)));
    const formatted = String(index + 1).padStart(2, '0');
    const totalFmt = String(total).padStart(2, '0');
    counter.textContent = `Lâmina ${formatted} / ${totalFmt}`;
  };

  prevBtn.addEventListener('click', () => {
    track.scrollBy({ left: -getSlideWidth(), behavior: 'smooth' });
  });

  nextBtn.addEventListener('click', () => {
    track.scrollBy({ left: getSlideWidth(), behavior: 'smooth' });
  });

  track.addEventListener('scroll', () => {
    window.requestAnimationFrame(updateCounter);
  });

  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      track.scrollBy({ left: getSlideWidth(), behavior: 'smooth' });
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      track.scrollBy({ left: -getSlideWidth(), behavior: 'smooth' });
    }
  });

  // Smooth mouse drag-to-scroll on desktop only (preserves native iOS/Android swipe momentum)
  let dragged = false;
  if (window.matchMedia('(pointer: fine)').matches) {
    let isDown = false;
    let startX = 0;
    let scrollStart = 0;

    track.addEventListener('mousedown', (e) => {
      isDown = true;
      dragged = false;
      startX = e.pageX - track.offsetLeft;
      scrollStart = track.scrollLeft;
      track.classList.add('is-dragging');
    });

    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('is-dragging');
      setTimeout(() => { dragged = false; }, 50);
    });

    track.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.15;
      if (Math.abs(walk) > 6) dragged = true;
      track.scrollLeft = scrollStart - walk;
    });
  }

  // Prevent opening lightbox if the user was dragging the strip
  track.addEventListener('click', (e) => {
    if (dragged) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  window.addEventListener('resize', updateCounter);
  updateCounter();
}

/* 3. Case Study Category Filters */
function initCaseFilters() {
  const buttons = document.querySelectorAll('[data-case-filter]');
  const items = document.querySelectorAll('[data-case-category]');
  if (!buttons.length || !items.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-case-filter');
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      items.forEach((item) => {
        const cat = item.getAttribute('data-case-category');
        const show = target === 'all' || cat === target;
        item.classList.toggle('is-hidden-case', !show);
      });
    });
  });
}

/* 4. Watercolor Gallery Filters */
function initWatercolorFilters() {
  const buttons = document.querySelectorAll('[data-aq-filter]');
  const cards = document.querySelectorAll('[data-aq-cat]');
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-aq-filter');
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      cards.forEach((card) => {
        const cat = card.getAttribute('data-aq-cat');
        const show = target === 'all' || cat === target;
        card.classList.toggle('is-hidden-case', !show);
      });
    });
  });
}

/* 5. Interactive Watercolor Quote Estimator */
function initWatercolorEstimator() {
  const sizeRadios = document.querySelectorAll('input[name="aq-size"]');
  const typeSelect = document.getElementById('aq-type-select');
  const addonBg = document.getElementById('addon-bg');
  const addonText = document.getElementById('addon-text');
  const addonFrame = document.getElementById('addon-frame');
  const addonExtra = document.getElementById('addon-extra');

  const sizeLabel = document.getElementById('est-size-label');
  const addonsLabel = document.getElementById('est-addons-label');
  const totalLabel = document.getElementById('est-total');
  const signalLabel = document.getElementById('est-signal');
  const applyBtn = document.getElementById('apply-aq-quote');

  if (!sizeRadios.length || !totalLabel) return;

  const formatBRL = (val) => {
    return val.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: val % 1 === 0 ? 0 : 2,
    });
  };

  let currentSummaryText = '';

  const calculate = () => {
    const selected = document.querySelector('input[name="aq-size"]:checked');
    const basePrice = Number(selected.dataset.price || 65);
    const sizeName = selected.value;
    const sizeDim = selected.dataset.dim;

    // Update radio card visual selection
    sizeRadios.forEach((r) => {
      r.closest('.size-card')?.classList.toggle('is-selected', r.checked);
    });

    let minTotal = basePrice;
    let maxTotal = basePrice;
    const chosenAddons = [];
    let hasConsult = false;

    if (addonBg?.checked) {
      minTotal += 25;
      maxTotal += 50;
      chosenAddons.push('Fundo elaborado');
    }
    if (addonText?.checked) {
      minTotal += 10;
      maxTotal += 10;
      chosenAddons.push('Nome/frase');
    }
    if (addonFrame?.checked) {
      chosenAddons.push('Com moldura (a confirmar)');
      hasConsult = true;
    }
    if (addonExtra?.checked) {
      chosenAddons.push('Elementos adicionais');
      hasConsult = true;
    }

    sizeLabel.textContent = `${sizeName} (${sizeDim})`;
    addonsLabel.textContent = chosenAddons.length ? chosenAddons.join(', ') : 'Nenhum';

    const priceDisplay =
      minTotal === maxTotal
        ? formatBRL(minTotal)
        : `${formatBRL(minTotal)} a ${formatBRL(maxTotal)}`;

    totalLabel.textContent = hasConsult ? `${priceDisplay} + sob consulta` : priceDisplay;

    const signalText =
      minTotal === maxTotal
        ? formatBRL(minTotal / 2)
        : `${formatBRL(minTotal / 2)} a ${formatBRL(maxTotal / 2)}`;

    signalLabel.textContent = `Sinal de 50% para iniciar: ${signalText} · Frete calculado à parte.`;

    const tipo = typeSelect?.value || 'Aquarela personalizada';
    currentSummaryText =
      `Olá, Duda! Gostaria de solicitar um orçamento de Encomenda de Aquarela:\n` +
      `• Tipo: ${tipo}\n` +
      `• Formato: ${sizeName} (${sizeDim})\n` +
      `• Adicionais: ${chosenAddons.length ? chosenAddons.join(', ') : 'Nenhum'}\n` +
      `• Estimativa base vista no site: ${totalLabel.textContent}\n\n` +
      `Posso enviar minhas fotos de referência para avaliação!`;
  };

  sizeRadios.forEach((r) => r.addEventListener('change', calculate));
  [typeSelect, addonBg, addonText, addonFrame, addonExtra].forEach((el) => {
    el?.addEventListener('change', calculate);
  });

  applyBtn?.addEventListener('click', () => {
    const subjectSelect = document.getElementById('contact-subject');
    const messageArea = document.getElementById('contact-message');
    const contactSection = document.getElementById('contato');

    if (subjectSelect) subjectSelect.value = 'Encomenda de Aquarela';
    if (messageArea) messageArea.value = currentSummaryText;
    contactSection?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('contact-name')?.focus(), 450);
  });

  calculate();
}

/* 6. Lightbox Modal for NYC Carousel & Watercolor Artworks */
function initLightbox() {
  const modal = document.getElementById('lightbox-modal');
  const imgEl = document.getElementById('lightbox-img');
  const captionEl = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  if (!modal || !imgEl) return;

  const triggers = Array.from(document.querySelectorAll('[data-lightbox-group]'));
  let activeGroup = [];
  let activeIndex = 0;

  const render = () => {
    const target = activeGroup[activeIndex];
    if (!target) return;
    imgEl.src = target.getAttribute('src') || '';
    imgEl.alt = target.getAttribute('alt') || '';
    captionEl.textContent = target.getAttribute('data-lightbox-caption') || target.getAttribute('alt') || '';
  };

  const open = (groupName, el) => {
    activeGroup = triggers.filter((t) => t.getAttribute('data-lightbox-group') === groupName);
    activeIndex = Math.max(0, activeGroup.indexOf(el));
    render();
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  };

  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  triggers.forEach((el) => {
    el.addEventListener('click', () => {
      open(el.getAttribute('data-lightbox-group'), el);
    });
  });

  prevBtn?.addEventListener('click', () => {
    activeIndex = (activeIndex - 1 + activeGroup.length) % activeGroup.length;
    render();
  });

  nextBtn?.addEventListener('click', () => {
    activeIndex = (activeIndex + 1) % activeGroup.length;
    render();
  });

  closeBtn?.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  window.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') prevBtn?.click();
    if (e.key === 'ArrowRight') nextBtn?.click();
  });

  // Touch swipe left/right support inside Lightbox (iOS & Android)
  let touchStartX = 0;
  let touchStartY = 0;

  modal.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  modal.addEventListener('touchend', (e) => {
    if (modal.hidden || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) nextBtn?.click();
      else prevBtn?.click();
    }
  }, { passive: true });
}

/* 7. Info Modals (CV Preview + Video Facade Demo) */
function initModals() {
  const bindModal = (openId, modalId, closeIds) => {
    const openBtn = document.getElementById(openId);
    const modal = document.getElementById(modalId);
    if (!openBtn || !modal) return;

    const close = () => {
      modal.hidden = true;
      document.body.style.overflow = '';
    };

    openBtn.addEventListener('click', () => {
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    });

    closeIds.forEach((id) => {
      document.getElementById(id)?.addEventListener('click', close);
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    window.addEventListener('keydown', (e) => {
      if (!modal.hidden && e.key === 'Escape') close();
    });
  };

  bindModal('open-cv-modal', 'cv-modal', ['cv-close', 'cv-ok-btn']);
  bindModal('demo-video-btn', 'video-modal', ['video-close', 'video-ok-btn']);

  document.getElementById('cv-print-btn')?.addEventListener('click', () => {
    document.getElementById('cv-modal').hidden = true;
    document.body.style.overflow = '';
    window.print();
  });
}

/* 8. Contact Form Validation & Preview Feedback */
function initContactForm() {
  const form = document.getElementById('formulario-contato');
  const feedback = document.getElementById('form-feedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contact-name')?.value.trim();
    const reply = document.getElementById('contact-reply')?.value.trim();
    const subject = document.getElementById('contact-subject')?.value;
    const message = document.getElementById('contact-message')?.value.trim();

    feedback.hidden = false;
    feedback.classList.remove('form-feedback--ok', 'form-feedback--err');

    if (!name || !reply || !message) {
      feedback.classList.add('form-feedback--err');
      feedback.textContent = 'Por favor, preencha seu nome, contato e mensagem antes de enviar.';
      return;
    }

    feedback.classList.add('form-feedback--ok');
    feedback.innerHTML =
      `<strong>Prévia registrada!</strong> Obrigada, ${escapeHtml(name)}. ` +
      `Sua solicitação sobre <strong>${escapeHtml(subject)}</strong> foi validada nesta versão de demonstração. ` +
      `Na próxima etapa, conectaremos este formulário ao WhatsApp ou e-mail real da Duda.`;

    form.reset();
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
