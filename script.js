(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  document.body.classList.add('js-ready');
  $('#current-year').textContent = String(today.getFullYear());

  const menuToggle = $('.menu-toggle');
  const navLinks = $('.nav-links');
  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    navLinks.classList.remove('is-open');
  };
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    menuToggle.setAttribute('aria-label', expanded ? 'Open menu' : 'Close menu');
    navLinks.classList.toggle('is-open', !expanded);
  });
  $$('.nav-links a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const sparkleField = $('.sparkle-field');
  if (!reducedMotion) {
    for (let i = 0; i < 38; i += 1) {
      const sparkle = document.createElement('span');
      sparkle.className = 'sparkle';
      sparkle.style.left = `${Math.random() * 100}%`;
      sparkle.style.top = `${Math.random() * 100}%`;
      sparkle.style.setProperty('--duration', `${2 + Math.random() * 3}s`);
      sparkle.style.animationDelay = `${Math.random() * -4}s`;
      sparkleField.append(sparkle);
    }

    const hero = $('.hero');
    hero.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      $('.glow-one').style.transform = `translate(${x * 18}px, ${y * 14}px)`;
      $('.glow-two').style.transform = `translate(${x * -13}px, ${y * -10}px)`;
    });
  }

  const counterObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const counter = entry.target;
      const target = Number(counter.dataset.count);
      const suffix = counter.dataset.suffix || '';
      if (reducedMotion) {
        counter.textContent = `${target.toLocaleString('en-IN')}${suffix}`;
      } else {
        const start = performance.now();
        const duration = 1500;
        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - (1 - progress) ** 3;
          counter.textContent = `${Math.round(target * eased).toLocaleString('en-IN')}${suffix}`;
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
      observer.unobserve(counter);
    });
  }, { threshold: 0.55 }) : null;
  $$('[data-count]').forEach((counter) => {
    if (counterObserver) counterObserver.observe(counter);
    else counter.textContent = `${Number(counter.dataset.count).toLocaleString('en-IN')}${counter.dataset.suffix || ''}`;
  });

  const testimonials = $$('.testimonial');
  const dots = $('#carousel-dots');
  if (testimonials.length && dots) {
    let activeQuote = 0;
    let carouselTimer;
    const showQuote = (index) => {
      activeQuote = (index + testimonials.length) % testimonials.length;
      testimonials.forEach((item, itemIndex) => item.classList.toggle('active', itemIndex === activeQuote));
      $$('.carousel-dot', dots).forEach((dot, dotIndex) => {
        dot.classList.toggle('active', dotIndex === activeQuote);
        dot.setAttribute('aria-current', dotIndex === activeQuote ? 'true' : 'false');
      });
    };
    const restartCarousel = () => {
      window.clearInterval(carouselTimer);
      if (!reducedMotion) carouselTimer = window.setInterval(() => showQuote(activeQuote + 1), 6000);
    };
    testimonials.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot';
      dot.type = 'button';
      dot.setAttribute('aria-label', `Show testimonial ${index + 1}`);
      dot.addEventListener('click', () => {
        showQuote(index);
        restartCarousel();
      });
      dots.append(dot);
    });
    $('#prev-testimonial').addEventListener('click', () => {
      showQuote(activeQuote - 1);
      restartCarousel();
    });
    $('#next-testimonial').addEventListener('click', () => {
      showQuote(activeQuote + 1);
      restartCarousel();
    });
    showQuote(0);
    restartCarousel();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.clearInterval(carouselTimer);
      else restartCarousel();
    });
  }

  $$('.save-button').forEach((button) => {
    button.addEventListener('click', () => {
      const saved = button.classList.toggle('is-saved');
      button.textContent = saved ? '♥' : '♡';
      button.setAttribute('aria-pressed', String(saved));
    });
  });

  const lightbox = $('#lightbox');
  const lightboxImage = $('img', lightbox);
  $$('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      const source = item.dataset.full;
      if (!source) return;
      lightboxImage.src = source;
      lightboxImage.alt = $('img', item).alt;
      lightbox.showModal();
    });
  });
  $('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  const musicToggle = $('#music-toggle');
  const musicLabel = $('.music-label', musicToggle);
  const dholTrack = $('#dhol-track');
  musicToggle.addEventListener('click', async () => {
    if (musicToggle.getAttribute('aria-pressed') === 'true') {
      dholTrack.pause();
      musicToggle.setAttribute('aria-pressed', 'false');
      musicToggle.setAttribute('aria-label', 'Play Ishq Tera Tadpave');
      musicLabel.textContent = 'Play music';
      return;
    }
    try {
      await dholTrack.play();
      musicToggle.setAttribute('aria-pressed', 'true');
      musicToggle.setAttribute('aria-label', 'Pause Ishq Tera Tadpave');
      musicLabel.textContent = 'Pause music';
    } catch (error) {
      musicToggle.setAttribute('aria-pressed', 'false');
      musicToggle.setAttribute('aria-label', 'Play Ishq Tera Tadpave');
      musicLabel.textContent = 'Try again';
      console.error('Could not play the MP3:', error);
    }
  });
  dholTrack.addEventListener('error', () => {
    musicToggle.setAttribute('aria-pressed', 'false');
    musicLabel.textContent = 'Audio unavailable';
    console.error('Could not load the MP3:', dholTrack.currentSrc || dholTrack.src);
  });

  const bookingModal = $('#booking-modal');
  const bookingSteps = $$('.booking-step', bookingModal);
  const nextButton = $('#next-step');
  const backButton = $('#back-step');
  const progressBar = $('#progress-bar');
  const stepLabel = $('#step-label');
  const successState = $('#success-state');
  const modalActions = $('.modal-actions');
  let currentStep = 0;
  let bookingService = 'DJ & Sound';

  const getSelectedService = () => {
    const option = $('#search-service').selectedOptions[0];
    const service = option && option.textContent.trim();
    return !service || service === 'Select here!' ? 'DJ & Sound' : service;
  };

  const clearErrors = (step) => {
    $$('.form-error', step).forEach((error) => { error.textContent = ''; });
    const termsError = $('#terms-error', step);
    if (termsError) termsError.hidden = true;
    $$('[aria-invalid="true"]', step).forEach((field) => field.removeAttribute('aria-invalid'));
  };
  const setFieldError = (field, message) => {
    const holder = field.closest('.form-field');
    const error = holder && $('.form-error', holder);
    if (error) error.textContent = message;
    field.setAttribute('aria-invalid', 'true');
  };
  const setStep = (step) => {
    currentStep = step;
    bookingSteps.forEach((section, index) => section.classList.toggle('active', index === step));
    backButton.hidden = step === 0;
    nextButton.innerHTML = step === bookingSteps.length - 1 ? 'Send my request <span>↗</span>' : 'Continue <span>↗</span>';
    nextButton.disabled = step === 1 && !$('#booking-terms').checked;
    stepLabel.textContent = `STEP ${step + 1} OF ${bookingSteps.length}`;
    progressBar.style.width = `${((step + 1) / bookingSteps.length) * 100}%`;
    $$('.booking-step h2', bookingModal).forEach((heading) => heading.removeAttribute('id'));
    const heading = $('h2', bookingSteps[step]);
    if (heading) {
      heading.id = 'booking-title';
      heading.setAttribute('tabindex', '-1');
      bookingModal.setAttribute('aria-labelledby', 'booking-title');
    }
    if (heading) heading.focus({ preventScroll: true });
    $('.modal-shell').scrollTop = 0;
  };
  const openBooking = (date, city, service) => {
    bookingSteps.forEach((step) => clearErrors(step));
    bookingService = service || getSelectedService();
    $('.modal-body', bookingModal).hidden = false;
    successState.hidden = true;
    modalActions.hidden = false;
    nextButton.disabled = false;
    $('#booking-date').value = '';
    $('#booking-city').value = '';
    $('#event-type').value = '';
    $('#booking-name').value = '';
    $('#booking-phone').value = '';
    $('#booking-email').value = '';
    $('#booking-terms').checked = false;
    $('#terms-content').hidden = true;
    $('#terms-read-more').setAttribute('aria-expanded', 'false');
    $('#terms-read-more').textContent = 'Read more';
    $('#booking-date').min = localToday;
    if (date && date >= localToday) $('#booking-date').value = date;
    if (city) $('#booking-city').value = city;
    setStep(0);
    if (!bookingModal.open) {
      bookingModal.showModal();
      document.body.classList.add('modal-open');
    }
  };

  $$('[data-open-booking]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      openBooking();
      closeMenu();
    });
  });
  $$('.vendor-book').forEach((trigger) => {
    trigger.addEventListener('click', () => openBooking());
  });
  $('.modal-close').addEventListener('click', () => bookingModal.close());
  bookingModal.addEventListener('click', (event) => {
    if (event.target === bookingModal) bookingModal.close();
  });
  bookingModal.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    currentStep = 0;
  });
  $('#finish-booking').addEventListener('click', () => bookingModal.close());

  $('#availability-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const date = $('#search-date').value;
    if (date && date < localToday) {
      $('#search-date').setCustomValidity('Choose today or a future date.');
      $('#search-date').reportValidity();
      return;
    }
    $('#search-date').setCustomValidity('');
    openBooking(date, $('#search-city').value.trim(), getSelectedService());
  });
  $('#search-date').min = localToday;
  $('#search-date').addEventListener('input', (event) => event.currentTarget.setCustomValidity(''));

  const validateStep = () => {
    const step = bookingSteps[currentStep];
    clearErrors(step);
    if (currentStep === 0) {
      let valid = true;
      const date = $('#booking-date');
      const city = $('#booking-city');
      if (!date.value) {
        setFieldError(date, 'Please choose your event date.');
        valid = false;
      } else if (date.value < localToday) {
        setFieldError(date, 'Your event date must be today or later.');
        valid = false;
      }
      if (!city.value.trim()) {
        setFieldError(city, 'Please enter the event city.');
        valid = false;
      }
      if (!valid) {
        const invalid = $('[aria-invalid="true"]', step);
        if (invalid) invalid.focus();
      }
      return valid;
    }
    if (currentStep === 1) {
      let valid = true;
      const name = $('#booking-name');
      const phone = $('#booking-phone');
      const email = $('#booking-email');
      if (name.value.trim().length < 2) {
        setFieldError(name, 'Please enter your name.');
        valid = false;
      }
      if (!/^[6-9]\d{9}$/.test(phone.value.replace(/\D/g, ''))) {
        setFieldError(phone, 'Enter a valid 10-digit Indian mobile number.');
        valid = false;
      }
      if (email.value.trim() && !email.validity.valid) {
        setFieldError(email, 'Enter a valid email address.');
        valid = false;
      }
      const terms = $('#booking-terms');
      if (!terms.checked) {
        const termsError = $('#terms-error');
        termsError.textContent = 'Please agree to the Terms and Conditions to continue.';
        termsError.hidden = false;
        terms.setAttribute('aria-invalid', 'true');
        valid = false;
      }
      if (!valid) {
        const invalid = $('[aria-invalid="true"]', step);
        if (invalid) invalid.focus();
      }
      return valid;
    }
    return true;
  };

  const createSummary = () => {
    const values = [
      ['Service', bookingService],
      ['Event', $('#event-type').value || 'Celebration'],
      ['Date', $('#booking-date').value ? new Date(`${$('#booking-date').value}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'],
      ['City', $('#booking-city').value.trim()],
      ['Name', $('#booking-name').value.trim()],
      ['Mobile', `+91 ${$('#booking-phone').value.replace(/\D/g, '')}`]
    ];
    $('#booking-summary').replaceChildren(...values.map(([label, value]) => {
      const row = document.createElement('div');
      row.className = 'summary-row';
      const key = document.createElement('span');
      key.textContent = label;
      const detail = document.createElement('strong');
      detail.textContent = value;
      row.append(key, detail);
      return row;
    }));
  };

  const openWhatsAppRequest = () => {
    const date = new Date(`${$('#booking-date').value}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const phone = $('#booking-phone').value.replace(/\D/g, '');
    const email = $('#booking-email').value.trim();
    const message = [
      'Hi FUNKSHAN, I would like to enquire about an event.',
      `Service: ${bookingService}`,
      `Occasion: ${$('#event-type').value || 'Not specified'}`,
      `Event date: ${date}`,
      `City: ${$('#booking-city').value.trim()}`,
      `Name: ${$('#booking-name').value.trim()}`,
      `Mobile: +91 ${phone}`,
      email ? `Email: ${email}` : ''
    ].filter(Boolean).join('\n');
    const whatsappUrl = new URL('https://wa.me/919667947626');
    whatsappUrl.searchParams.set('text', message);
    const whatsappWindow = window.open(whatsappUrl.toString(), '_blank');
    if (whatsappWindow) whatsappWindow.opener = null;
    else window.location.assign(whatsappUrl.toString());
  };

  nextButton.addEventListener('click', () => {
    if (!validateStep()) return;
    if (currentStep < bookingSteps.length - 1) {
      if (currentStep === 1) createSummary();
      setStep(currentStep + 1);
      return;
    }
    openWhatsAppRequest();
    modalActions.hidden = true;
    $('.modal-body', bookingModal).hidden = true;
    successState.hidden = false;
    const successHeading = $('.success-state h2');
    successHeading.setAttribute('tabindex', '-1');
    bookingModal.setAttribute('aria-labelledby', successHeading.id || 'booking-success-title');
    successHeading.id = 'booking-success-title';
    successHeading.focus({ preventScroll: true });
    launchConfetti();
  });
  backButton.addEventListener('click', () => {
    if (currentStep > 0) setStep(currentStep - 1);
  });
  $('#booking-phone').addEventListener('input', (event) => {
    event.currentTarget.value = event.currentTarget.value.replace(/\D/g, '').slice(0, 10);
  });
  $('#terms-read-more').addEventListener('click', (event) => {
    const button = event.currentTarget;
    const expanded = button.getAttribute('aria-expanded') === 'true';
    $('#terms-content').hidden = expanded;
    button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? 'Read more' : 'Read less';
  });
  $('#booking-terms').addEventListener('change', (event) => {
    const checkbox = event.currentTarget;
    if (currentStep === 1) nextButton.disabled = !checkbox.checked;
    checkbox.removeAttribute('aria-invalid');
    $('#terms-error').hidden = true;
    $('#terms-error').textContent = '';
  });
  $$('input, select', bookingModal).forEach((field) => {
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) {
        const holder = field.closest('.form-field');
        if (holder) $('.form-error', holder).textContent = '';
        field.removeAttribute('aria-invalid');
      }
    });
  });

  function launchConfetti() {
    const container = $('.confetti-burst');
    container.replaceChildren();
    if (reducedMotion) return;
    const colors = ['#ffb703', '#ff2e93', '#7c3aed', '#22d3ee', '#fff1c2'];
    for (let i = 0; i < 52; i += 1) {
      const piece = document.createElement('i');
      piece.className = 'confetti-piece';
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty('--tx', `${(Math.random() - .5) * window.innerWidth * 1.15}px`);
      piece.style.setProperty('--ty', `${(Math.random() - .72) * window.innerHeight * 1.25}px`);
      piece.style.setProperty('--rotate', `${Math.random() * 760 - 380}deg`);
      piece.style.animationDelay = `${Math.random() * .28}s`;
      container.append(piece);
    }
    window.setTimeout(() => container.replaceChildren(), 2100);
  }

  $$('.button').forEach((button) => {
    button.addEventListener('click', (event) => {
      if (reducedMotion) return;
      const bounds = button.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.left = `${event.clientX ? event.clientX - bounds.left : bounds.width / 2}px`;
      ripple.style.top = `${event.clientY ? event.clientY - bounds.top : bounds.height / 2}px`;
      button.append(ripple);
      window.setTimeout(() => ripple.remove(), 650);
    });
  });
})();
