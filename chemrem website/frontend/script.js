// ===== Navbar scroll effect =====
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// ===== Mobile nav toggle =====
navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  navToggle.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
  });
});

// ===== Active nav link on scroll =====
const sections = document.querySelectorAll('.section');
const navAnchors = navLinks.querySelectorAll('a');

function updateActiveLink() {
  let current = '';
  sections.forEach(section => {
    const top = section.offsetTop - 120;
    if (window.scrollY >= top) {
      current = section.getAttribute('id');
    }
  });
  navAnchors.forEach(a => {
    a.classList.remove('active');
    if (a.getAttribute('href') === `#${current}`) {
      a.classList.add('active');
    }
  });
}

window.addEventListener('scroll', updateActiveLink, { passive: true });

// ===== Scroll reveal =====
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.service-card, .product-card, .stat-card, .contact-item, .about-text, .about-stats, .contact-form, .contact-info').forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// ===== Counter animation =====
const statNumbers = document.querySelectorAll('.stat-number[data-target]');

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      animateCounter(el, target);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

statNumbers.forEach(el => counterObserver.observe(el));

function animateCounter(el, target) {
  const duration = 1800;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// ===== Contact form =====
const contactForm = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const submitSpinner = document.getElementById('submitSpinner');
const formStatus = document.getElementById('formStatus');

const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const messageInput = document.getElementById('message');

const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const messageError = document.getElementById('messageError');

function validateField(input, errorEl, message) {
  if (!input.value.trim()) {
    input.classList.add('invalid');
    errorEl.textContent = message;
    return false;
  }
  input.classList.remove('invalid');
  errorEl.textContent = '';
  return true;
}

function validateEmail(input, errorEl) {
  const val = input.value.trim();
  if (!val) {
    input.classList.add('invalid');
    errorEl.textContent = 'Email is required';
    return false;
  }
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(val)) {
    input.classList.add('invalid');
    errorEl.textContent = 'Please enter a valid email';
    return false;
  }
  input.classList.remove('invalid');
  errorEl.textContent = '';
  return true;
}

// Live validation on blur
nameInput.addEventListener('blur', () => validateField(nameInput, nameError, 'Name is required'));
emailInput.addEventListener('blur', () => validateEmail(emailInput, emailError));
messageInput.addEventListener('blur', () => validateField(messageInput, messageError, 'Message is required'));

// Clear error on input
[nameInput, emailInput, messageInput].forEach(input => {
  input.addEventListener('input', () => {
    input.classList.remove('invalid');
    const errorEl = document.getElementById(input.id + 'Error');
    if (errorEl) errorEl.textContent = '';
  });
});

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const v1 = validateField(nameInput, nameError, 'Name is required');
  const v2 = validateEmail(emailInput, emailError);
  const v3 = validateField(messageInput, messageError, 'Message is required');

  if (!v1 || !v2 || !v3) return;

  submitBtn.disabled = true;
  submitText.textContent = 'Sending...';
  submitSpinner.style.display = 'inline-block';
  formStatus.className = 'form-status';
  formStatus.textContent = '';

  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        message: messageInput.value.trim()
      })
    });

    const data = await response.json();

    if (response.ok) {
      showFormStatus('Message sent successfully! We will get back to you soon.', 'success');
      contactForm.reset();
    } else {
      showFormStatus(data.error || 'Something went wrong. Please try again.', 'error');
    }
  } catch (err) {
    showFormStatus('Could not connect to server. Please try again later.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitText.textContent = 'Send Message';
    submitSpinner.style.display = 'none';
  }
});

function showFormStatus(msg, type) {
  formStatus.textContent = msg;
  formStatus.className = `form-status visible ${type}`;
  setTimeout(() => {
    formStatus.className = 'form-status';
  }, 5000);
}
