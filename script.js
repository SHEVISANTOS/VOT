/* =========================================================
   VOT — Volunteers of Tanzania
   Cleaned and updated JavaScript
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  setYear();
  initNavToggle();
  initScrollReveal();
  initTestimonialCarousel();
  initContactForm();
  initStatCounters();
});

/* Footer year */
function setYear() {
  const el = document.getElementById("year");
  if (el) {
    el.textContent = new Date().getFullYear();
  }
}

/* Mobile nav */
function initNavToggle() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");

  if (!toggle || !nav) return;
  if (toggle.dataset.navBound === "true") return;
  toggle.dataset.navBound = "true";

  toggle.setAttribute("type", "button");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open menu");

  if (!toggle.innerHTML.trim()) {
    toggle.innerHTML = `
      <span aria-hidden="true"></span>
      <span aria-hidden="true"></span>
      <span aria-hidden="true"></span>
    `;
  }

  const relatedNavs = [nav, document.querySelector(".nav")].filter(Boolean);

  function syncNavVisibility() {
    // Stay in sync with whatever breakpoint the CSS actually uses to show
    // the hamburger button, instead of hard-coding a second breakpoint here.
    const isMobile = window.getComputedStyle(toggle).display !== "none";

    if (!isMobile) {
      relatedNavs.forEach((menu) => {
        menu.classList.add("is-visible");
        menu.classList.remove("is-open", "open");
        menu.setAttribute("aria-hidden", "false");
      });
      toggle.classList.remove("is-active");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      return;
    }

    relatedNavs.forEach((menu) => {
      const isOpen = menu.classList.contains("is-open");
      menu.classList.toggle("is-visible", isOpen);
      menu.setAttribute("aria-hidden", isOpen ? "false" : "true");
    });
  }

  function setNavState(isOpen) {
    relatedNavs.forEach((menu) => {
      menu.classList.toggle("is-open", isOpen);
      menu.classList.toggle("open", isOpen);
      menu.classList.toggle("is-visible", isOpen);
      menu.setAttribute("aria-hidden", isOpen ? "false" : "true");
    });
    toggle.classList.toggle("is-active", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  }

  function closeNav() {
    setNavState(false);
  }

  toggle.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const isMobile = window.getComputedStyle(toggle).display !== "none";
    if (!isMobile) return;
    setNavState(!nav.classList.contains("is-open"));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("click", (event) => {
    if (
      nav.classList.contains("is-open") &&
      !nav.contains(event.target) &&
      !toggle.contains(event.target)
    ) {
      closeNav();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeNav();
    }
  });

  window.addEventListener("resize", syncNavVisibility);
  syncNavVisibility();
}

/* Reveal-on-scroll for elements marked .reveal */
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");

  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  items.forEach((el) => observer.observe(el));
}

/* Testimonial carousel */
function initTestimonialCarousel() {
  const slides = document.querySelectorAll(".testimonial");
  const dots = document.querySelectorAll(".testimonial-dots button");

  if (!slides.length || !dots.length) return;

  let current = 0;
  let timer = null;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function showSlide(index) {
    if (slides[current]) {
      slides[current].classList.remove("is-active");
    }

    if (dots[current]) {
      dots[current].classList.remove("is-active");
    }

    current = (index + slides.length) % slides.length;

    if (slides[current]) {
      slides[current].classList.add("is-active");
    }

    if (dots[current]) {
      dots[current].classList.add("is-active");
    }
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      showSlide(i);
      restartTimer();
    });
  });

  function restartTimer() {
    if (prefersReducedMotion) return;

    clearInterval(timer);
    timer = setInterval(() => {
      showSlide(current + 1);
    }, 6000);
  }

  restartTimer();
}

/* Contact form */
function initContactForm() {
  const form = document.getElementById("contact-form");

  if (!form) return;

  const note = document.getElementById("form-note");

  form.addEventListener("submit", handleSubmit);

  let isSending = false;

  async function handleSubmit(event) {
    event.preventDefault();

    if (!note) return;

    /* Ignore repeat clicks / Enter presses while sending or after a successful send */
    if (isSending || form.classList.contains("is-sent")) return;

    const submitButton = form.querySelector('button[type="submit"]');
    const honeypot = form.elements["_gotcha"];

    const firstNameField = form.elements["first-name"];
    const lastNameField = form.elements["last-name"];
    const emailField = form.elements["email"];

    const firstName = firstNameField ? firstNameField.value.trim() : "";
    const lastName = lastNameField ? lastNameField.value.trim() : "";
    const email = emailField ? emailField.value.trim() : "";

    note.textContent = "";
    note.classList.remove("is-success", "is-error");

    /* Spam honeypot */
    if (honeypot && honeypot.value) {
      form.reset();
      note.textContent = "Thank you.";
      note.classList.add("is-success");
      return;
    }

    /* Field-by-field checks (required, email, phone) from initFormValidation */
    if (typeof form.votValidate === "function" && !form.votValidate()) {
      return;
    }

    /* Basic validation */
    if (!firstName || !lastName || !email) {
      note.textContent = "Please fill in your name and email before submitting.";
      note.classList.add("is-error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      note.textContent = "Please enter a valid email address.";
      note.classList.add("is-error");
      return;
    }

    /*
      IMPORTANT:
      Replace YOUR_FORM_ID in index.html with your real Formspree form ID.
      Example:
      https://formspree.io/f/abcdwxyz
    */
    const formAction = form.getAttribute("action") || "";

    if (formAction.includes("YOUR_FORM_ID")) {
      note.textContent =
        "The form is not connected yet. Replace YOUR_FORM_ID in index.html with your Formspree form ID.";
      note.classList.add("is-error");
      return;
    }

    const originalButtonText = submitButton.textContent;
    let sent = false;

    isSending = true;
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    submitButton.classList.add("is-loading");

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: {
          Accept: "application/json"
        }
      });

      if (response.ok) {
        note.textContent = `Thanks, ${firstName}! Your application has been sent. We will reply soon.`;
        note.classList.add("is-success");

        appendWhatsAppFollowUp(note, firstName, lastName);

        form.reset();
        sent = true;
        lockAfterSuccess(submitButton, originalButtonText);
        form.dispatchEvent(new CustomEvent("vot:form-submitted", { bubbles: true }));
      } else {
        let errorMessage =
          "Sorry, something went wrong. Please try again or contact us on WhatsApp.";

        try {
          const data = await response.json();

          if (data && data.errors) {
            const messages = data.errors
              .map((error) => error.message)
              .filter(Boolean)
              .join(", ");

            if (messages) {
              errorMessage = messages;
            }
          }
        } catch (parseError) {
          /* Keep default error message */
        }

        note.textContent = errorMessage;
        note.classList.add("is-error");
      }
    } catch (error) {
      note.textContent =
        "Sorry, we could not submit the form right now. Please try again or contact us on WhatsApp.";
      note.classList.add("is-error");
    } finally {
      isSending = false;
      submitButton.classList.remove("is-loading");
      if (!sent) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
      }
    }
  }

  /* After a successful send the button stays locked; a small link lets someone
     who really needs to (e.g. a group member) send another application. */
  function lockAfterSuccess(submitButton, originalButtonText) {
    form.classList.add("is-sent");
    submitButton.disabled = true;
    submitButton.textContent = "Application sent \u2713";

    if (form.querySelector(".form-send-another")) return;
    const again = document.createElement("button");
    again.type = "button";
    again.className = "form-send-another";
    again.textContent = "Send another application";
    again.addEventListener("click", () => {
      form.classList.remove("is-sent");
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
      note.textContent = "";
      note.classList.remove("is-success", "is-error");
      again.remove();
      const first = form.querySelector('[name="first-name"]');
      if (first) first.focus();
    });
    submitButton.insertAdjacentElement("afterend", again);
  }

  function appendWhatsAppFollowUp(noteElement, firstName, lastName) {
    const fullName = `${firstName} ${lastName}`.trim();
    const message = `Hello VOT, my name is ${fullName}. I just submitted the volunteer application form.`;
    const whatsappUrl = `https://wa.me/255765883202?text=${encodeURIComponent(message)}`;

    const lineBreak = document.createElement("br");

    const whatsappLink = document.createElement("a");
    whatsappLink.href = whatsappUrl;
    whatsappLink.target = "_blank";
    whatsappLink.rel = "noopener";
    whatsappLink.textContent = "Continue on WhatsApp";

    noteElement.appendChild(lineBreak);
    noteElement.appendChild(whatsappLink);
  }
}

document.addEventListener("DOMContentLoaded", function () {
    if (typeof TomSelect !== 'undefined' && document.querySelector("#country-code")) {
        new TomSelect("#country-code", {
            create: false,
            searchField: ["text", "value"],
            maxOptions: null,
            placeholder: "Search country...",
            allowEmptyOption: false,
            closeAfterSelect: true,
            sortField: {
                field: "text",
                direction: "asc"
            }
        });
    }
});

// Fast video loading optimization
        function playVideo(videoId) {
            const videos = document.querySelectorAll('.video-thumbnail video');
            videos.forEach(video => {
                if (video.closest('.video-thumbnail').onclick.toString().includes(videoId)) {
                    video.play();
                    video.parentElement.classList.add('playing');
                } else {
                    video.pause();
                    video.parentElement.classList.remove('playing');
                }
            });
        }

        // Lazy load videos when they come into viewport
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };

        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const video = entry.target;
                    if (video.dataset.src) {
                        video.src = video.dataset.src;
                        video.removeAttribute('data-src');
                        videoObserver.unobserve(video);
                    }
                }
            });
        }, observerOptions);

        // Observe all videos with data-src
        document.querySelectorAll('video[data-src]').forEach(video => {
            videoObserver.observe(video);
        });

        // Pause videos when not visible to save bandwidth
        document.querySelectorAll('.video-thumbnail video').forEach(video => {
            video.addEventListener('mouseenter', () => video.play());
            video.addEventListener('mouseleave', () => video.pause());
        });

 // script.js - JavaScript for Safari page

// Pause/play videos on hover for better performance
document.addEventListener('DOMContentLoaded', function() {
    const videoCards = document.querySelectorAll('.video-card');
    
    videoCards.forEach(card => {
        const video = card.querySelector('video');
        
        // Pause video on mouse leave to save bandwidth
        card.addEventListener('mouseleave', () => {
            video.pause();
            video.currentTime = 0;
        });
        
        // Play video on mouse enter
        card.addEventListener('mouseenter', () => {
            video.play();
        });
        
        // Play video on click
        card.addEventListener('click', () => {
            if (video.paused) {
                video.play();
            } else {
                video.pause();
            }
        });
    });
});

// Smooth scroll for back link
const backLink = document.querySelector('.back-link');
if (backLink) {
    backLink.addEventListener('click', function(e) {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        
        // Redirect after smooth scroll
        setTimeout(() => {
            window.location.href = this.getAttribute('href');
        }, 300);
    });
}


function initStatCounters() {
  const stats = document.querySelectorAll('.stat dt');
  if (!stats.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = entry.target;
        const text = target.textContent;
        const finalValue = parseInt(text.replace(/[^0-9]/g, ''), 10);
        const suffix = text.replace(/[0-9]/g, '');
        
        if (isNaN(finalValue)) return;
        
        let startValue = 0;
        const duration = 2000;
        const startTime = performance.now();
        
        function updateCounter(currentTime) {
          const elapsedTime = currentTime - startTime;
          const progress = Math.min(elapsedTime / duration, 1);
          
          const easeProgress = 1 - Math.pow(1 - progress, 4);
          const currentValue = Math.floor(easeProgress * finalValue);
          
          target.textContent = currentValue + suffix;
          
          if (progress < 1) {
            requestAnimationFrame(updateCounter);
          } else {
            target.textContent = finalValue + suffix;
          }
        }
        
        requestAnimationFrame(updateCounter);
        observer.unobserve(target);
      }
    });
  }, { threshold: 0.5 });

  stats.forEach(stat => observer.observe(stat));
}

/* MAIL SERVICES  */
function sendEmail(e) {
  e.preventDefault();
  
  const firstName = document.getElementById('first-name').value;
  const lastName = document.getElementById('last-name').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const program = document.getElementById('program').value;
  const message = document.getElementById('message').value;
  
  const subject = `New Volunteer Application - ${firstName} ${lastName}`;
  const body = `Name: ${firstName} ${lastName}%0D%0AEmail: ${email}%0D%0APhone: ${phone}%0D%0AProgram: ${program}%0D%0A%0D%0AMessage:%0D%0A${message}`;
  
  // Open email client
  window.location.href = `mailto:shevijeremiah@proton.me,shevijeremiah@gmail.com?subject=${subject}&body=${body}`;
  
  // Show success message
  document.getElementById('form-note').textContent = 'Opening your email client...';
  document.getElementById('form-note').className = 'form-note is-success';
}

/* =========================================================
   VOT — Volunteers of Tanzania
   Professional JavaScript with Performance Optimizations
   ========================================================= */

(function() {
  'use strict';

  // Cache DOM elements for performance
  const DOM = {
    navToggle: document.querySelector('.nav-toggle'),
    primaryNav: document.querySelector('#primary-nav'),
    revealElements: document.querySelectorAll('.reveal'),
    yearSpan: document.getElementById('year'),
    header: document.querySelector('.site-header'),
    scrollProgress: document.getElementById('scrollProgress'),
    smoothLinks: document.querySelectorAll('a[href^="#"]:not([href="#contact"]), a.nav-link--contact')
  };

  // Utility: Debounce function for performance
  const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  // Utility: Throttle function for scroll events
  const throttle = (func, limit) => {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  };

  /* =========================================================
     SCROLL REVEAL ANIMATION
     ========================================================= */
  const initScrollReveal = () => {
    if (!DOM.revealElements.length) return;

    const revealOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    // Use Intersection Observer for better performance
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // Add staggered delay based on element index
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => {
            entry.target.classList.add('is-visible');
            entry.target.classList.remove('reveal');
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    }, revealOptions);

    DOM.revealElements.forEach((element) => {
      observer.observe(element);
    });

    // Fallback for older browsers
    if (!('IntersectionObserver' in window)) {
      const revealOnScroll = throttle(() => {
        const windowHeight = window.innerHeight;
        const elementVisible = 100;

        DOM.revealElements.forEach((element, index) => {
          const elementTop = element.getBoundingClientRect().top;
          if (elementTop < windowHeight - elementVisible) {
            const delay = element.dataset.delay || 0;
            setTimeout(() => {
              element.classList.add('is-visible');
              element.classList.remove('reveal');
            }, delay);
          }
        });
      }, 100);

      window.addEventListener('scroll', revealOnScroll);
      revealOnScroll(); // Trigger once on load
    }
  };

  /* =========================================================
     DYNAMIC YEAR IN FOOTER
     ========================================================= */
  const initDynamicYear = () => {
    if (DOM.yearSpan) {
      DOM.yearSpan.textContent = new Date().getFullYear();
    }
  };

  /* =========================================================
     HEADER SCROLL EFFECT
     ========================================================= */
  const initHeaderScroll = () => {
    if (!DOM.header) return;

    const SCROLLED_AT = 20;
    let ticking = false;

    const update = () => {
      DOM.header.classList.toggle('is-scrolled', window.scrollY > SCROLLED_AT);
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    update(); // Check on load
  };

  /* =========================================================
     SCROLL PROGRESS BAR
     ========================================================= */
  const initScrollProgress = () => {
    if (!DOM.scrollProgress) return;

    let ticking = false;

    const update = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
      DOM.scrollProgress.style.width = Math.min(Math.max(pct, 0), 100) + '%';
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    window.addEventListener('resize', update);

    update(); // Check on load
  };

  /* =========================================================
     SMOOTH SCROLL FOR ANCHOR LINKS
     ========================================================= */
  const initSmoothScroll = () => {
    DOM.smoothLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href === '#') return;
        
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          const headerHeight = DOM.header ? DOM.header.offsetHeight : 0;
          const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });

          // Update URL without page jump
          history.pushState(null, '', href);
          
          // Close mobile menu if open
          if (DOM.navToggle && DOM.primaryNav) {
            DOM.navToggle.setAttribute('aria-expanded', 'false');
            DOM.navToggle.classList.remove('is-active');
            DOM.primaryNav.classList.remove('is-open');
          }
        }
      });
    });
  };

  /* =========================================================
     ACTIVE NAV LINK HIGHLIGHTING
     ========================================================= */
  const initActiveNavHighlight = () => {
    const navLinks = document.querySelectorAll('.nav a[href^="#"]');
    if (!navLinks.length) return;

    const sections = Array.from(navLinks).map((link) => {
      const href = link.getAttribute('href');
      return document.querySelector(href);
    }).filter(Boolean);

    const highlightNav = throttle(() => {
      const scrollPosition = window.scrollY + 150;

      sections.forEach((section, index) => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const navLink = navLinks[index];

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          navLinks.forEach((link) => link.classList.remove('is-active'));
          navLink.classList.add('is-active');
        }
      });
    }, 100);

    window.addEventListener('scroll', highlightNav);
    highlightNav(); // Check on load
  };

  /* =========================================================
     FORM VALIDATION & SUBMISSION
     ========================================================= */
  const initFormValidation = () => {
    const form = document.querySelector('form');
    if (!form) return;

    const validateEmail = (email) => {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(email);
    };

    const validatePhone = (phone) => {
      const re = /^[\d\s\-\+\(\)]{10,}$/;
      return re.test(phone);
    };

    const showError = (input, message) => {
      const field = input.closest('.field');
      if (!field) return;
      
      let errorElement = field.querySelector('.field-error');
      if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.style.cssText = 'color: var(--error); font-size: var(--step-1); margin-top: 0.5rem;';
        field.appendChild(errorElement);
      }
      
      errorElement.textContent = message;
      input.setAttribute('aria-invalid', 'true');
      input.style.borderColor = 'var(--error)';
    };

    const clearError = (input) => {
      const field = input.closest('.field');
      if (!field) return;
      
      const errorElement = field.querySelector('.field-error');
      if (errorElement) {
        errorElement.remove();
      }
      input.setAttribute('aria-invalid', 'false');
      input.style.borderColor = '';
    };

    // Field checks only — the real sending happens in initContactForm,
    // which calls this first and only sends when every field is valid.
    form.votValidate = () => {
      let isValid = true;

      const requiredFields = form.querySelectorAll('[required]');
      requiredFields.forEach((field) => {
        if (!field.value.trim()) {
          showError(field, 'This field is required');
          isValid = false;
        } else {
          clearError(field);
        }

        // Email validation
        if (field.type === 'email' && field.value.trim()) {
          if (!validateEmail(field.value)) {
            showError(field, 'Please enter a valid email address');
            isValid = false;
          }
        }

        // Phone validation
        if (field.name === 'phone' && field.value.trim()) {
          if (!validatePhone(field.value)) {
            showError(field, 'Please enter a valid phone number');
            isValid = false;
          }
        }
      });

      if (!isValid) {
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
      }
      return isValid;
    };

    // Clear errors on input
    form.querySelectorAll('input, textarea, select').forEach((field) => {
      field.addEventListener('input', () => clearError(field));
    });
  };

  /* =========================================================
     LAZY LOADING IMAGES
     ========================================================= */
  const initLazyLoading = () => {
    const images = document.querySelectorAll('img[data-src]');
    if (!images.length) return;

    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });

    images.forEach((img) => imageObserver.observe(img));
  };

  /* =========================================================
     PROGRESS / SKILL BARS
     ========================================================= */
  const initProgressBars = () => {
    const barContainers = document.querySelectorAll(
      '.progress-bar, .skill-bar, .meter, [data-progress], .bar-fill, .progress-fill, .meter-fill'
    );

    if (!barContainers.length) return;

    barContainers.forEach((bar) => {
      const fill = bar.querySelector('.fill, .bar-fill, .progress-fill, .meter-fill') || bar;
      const rawValue =
        bar.dataset.progress ||
        bar.dataset.width ||
        bar.getAttribute('aria-valuenow') ||
        bar.style.getPropertyValue('--progress') ||
        fill.dataset.progress ||
        fill.dataset.width;

      const value = Number.parseFloat(rawValue);
      if (!Number.isFinite(value)) return;

      const width = Math.min(Math.max(value, 0), 100);
      requestAnimationFrame(() => {
        fill.style.width = `${width}%`;
        fill.style.maxWidth = `${width}%`;
        fill.style.opacity = '1';
        fill.classList.add('is-visible');
        bar.classList.add('is-visible');
      });
    });
  };

  /* =========================================================
     GENERIC "SHOW MORE" (reveals items in batches on every
     screen size — used for the placements grid and the FAQ list)
     ========================================================= */
  const initShowMore = ({ containerId, buttonId, itemSelector, step }) => {
    const container = document.getElementById(containerId);
    const button = document.getElementById(buttonId);
    if (!container || !button) return;

    const items = Array.from(container.querySelectorAll(itemSelector));
    let visibleCount = step;

    const render = () => {
      items.forEach((item, i) => {
        item.classList.toggle('is-hidden', i >= visibleCount);
      });
      // Inline style takes priority over any class-based display rule.
      button.style.display = visibleCount >= items.length ? 'none' : '';
    };

    button.addEventListener('click', () => {
      visibleCount = Math.min(visibleCount + step, items.length);
      render();
    });

    render();
  };

  const initPlacementsShowMore = () => initShowMore({
    containerId: 'placement-grid',
    buttonId: 'placements-show-more',
    itemSelector: '.placement-card',
    step: 4
  });

  const initToursShowMore = () => initShowMore({
    containerId: 'tour-grid',
    buttonId: 'tours-show-more',
    itemSelector: '.placement-card',
    step: 4
  });

  const initFaqShowMore = () => initShowMore({
    containerId: 'faq-grid',
    buttonId: 'faq-show-more',
    itemSelector: '.faq-item',
    step: 6
  });

  /* =========================================================
     BACK TO TOP BUTTON
     ========================================================= */
  const initBackToTop = () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'back-to-top';
    button.setAttribute('aria-label', 'Back to top');
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Top</span>';
    document.body.appendChild(button);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ticking = false;

    const update = () => {
      button.classList.toggle('is-visible', window.scrollY > 400);
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    update();
  };

  /* =========================================================
     PARTNER STRIP — previous / next arrows
     ========================================================= */
  const initPartnerNav = () => {
    const marquee = document.querySelector('.partner-marquee');
    const track = marquee && marquee.querySelector('.partner-marquee-track');
    const prev = document.querySelector('.partner-nav--prev');
    const next = document.querySelector('.partner-nav--next');
    if (!marquee || !track || !prev || !next) return;

    let holdTimer = null;
    let tween = null;

    // One step = one logo card plus the gap between cards
    const stepWidth = () => {
      const logo = track.querySelector('.partner-logo');
      const gap = parseFloat(getComputedStyle(track.querySelector('.logo-set')).columnGap) || 0;
      return logo ? logo.getBoundingClientRect().width + gap : 200;
    };

    const hold = () => {
      marquee.classList.add('is-held');
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => marquee.classList.remove('is-held'), 5000);
    };

    const move = (direction) => {
      hold();
      const animation = typeof track.getAnimations === 'function' ? track.getAnimations()[0] : null;

      // Reduced motion (no animation): the strip scrolls instead
      if (!animation) {
        marquee.scrollBy({ left: direction * stepWidth(), behavior: 'smooth' });
        return;
      }

      // Shift the running animation by one logo, smoothly
      const duration = animation.effect.getTiming().duration;
      const setWidth = track.scrollWidth / 2;
      const shift = (duration * stepWidth() / setWidth) * direction;
      const start = animation.currentTime;
      const startedAt = performance.now();
      cancelAnimationFrame(tween);

      const frame = (now) => {
        const t = Math.min((now - startedAt) / 450, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        animation.currentTime = (((start + shift * eased) % duration) + duration) % duration;
        if (t < 1) tween = requestAnimationFrame(frame);
      };
      tween = requestAnimationFrame(frame);
    };

    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
  };

  /* =========================================================
     GOOGLE MAP — start loading early, after the page is ready
     The map stays loading="lazy" in the HTML (so it never slows the
     first view); once the page has loaded and the browser is idle,
     we switch it to eager so it is ready before visitors scroll down.
     ========================================================= */
  const initMapPreload = () => {
    const maps = document.querySelectorAll('iframe[src*="google.com/maps/embed"][loading="lazy"]');
    if (!maps.length) return;

    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      maps.forEach((frame) => { frame.loading = 'eager'; });
      triggers.forEach((type) => window.removeEventListener(type, start));
    };

    // Whichever comes first: the visitor starts scrolling/touching, or the page finishes loading
    const triggers = ['scroll', 'touchstart', 'pointerdown', 'keydown'];
    triggers.forEach((type) => window.addEventListener(type, start, { passive: true, once: true }));

    const whenIdle = () => {
      if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 3000 });
      else setTimeout(start, 1500);
    };
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
  };

  /* =========================================================
     ACCOMMODATION GALLERY — click a photo to see it full size
     ========================================================= */
  const initPhotoViewer = () => {
    const items = Array.from(document.querySelectorAll('.acc-page-gallery .acc-gallery-item'));
    if (!items.length) return;

    const viewer = document.createElement('div');
    viewer.className = 'photo-viewer';
    viewer.setAttribute('role', 'dialog');
    viewer.setAttribute('aria-modal', 'true');
    viewer.setAttribute('aria-label', 'Photo viewer');
    viewer.innerHTML =
      '<img class="photo-viewer__img" alt="">' +
      '<button type="button" class="photo-viewer__btn photo-viewer__close" aria-label="Close">&times;</button>' +
      '<button type="button" class="photo-viewer__btn photo-viewer__prev" aria-label="Previous photo">&#8249;</button>' +
      '<button type="button" class="photo-viewer__btn photo-viewer__next" aria-label="Next photo">&#8250;</button>' +
      '<p class="photo-viewer__count" aria-live="polite"></p>';
    document.body.appendChild(viewer);

    const img = viewer.querySelector('.photo-viewer__img');
    const count = viewer.querySelector('.photo-viewer__count');
    let current = 0;
    let lastFocus = null;

    const show = (index) => {
      current = (index + items.length) % items.length;
      const source = items[current].querySelector('img');
      img.src = source.currentSrc || source.src;
      img.alt = source.alt;
      count.textContent = `${current + 1} / ${items.length}`;
    };

    const open = (index) => {
      lastFocus = document.activeElement;
      show(index);
      viewer.classList.add('is-open');
      document.body.classList.add('photo-viewer-open');
      viewer.querySelector('.photo-viewer__close').focus();
    };

    const close = () => {
      viewer.classList.remove('is-open');
      document.body.classList.remove('photo-viewer-open');
      if (lastFocus) lastFocus.focus();
    };

    items.forEach((item, index) => {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      const alt = item.querySelector('img') ? item.querySelector('img').alt : 'photo';
      item.setAttribute('aria-label', `View larger: ${alt}`);
      item.addEventListener('click', () => open(index));
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(index); }
      });
    });

    viewer.querySelector('.photo-viewer__close').addEventListener('click', close);
    viewer.querySelector('.photo-viewer__prev').addEventListener('click', () => show(current - 1));
    viewer.querySelector('.photo-viewer__next').addEventListener('click', () => show(current + 1));
    viewer.addEventListener('click', (e) => { if (e.target === viewer) close(); });

    document.addEventListener('keydown', (e) => {
      if (!viewer.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });

    // Swipe on phones
    let startX = null;
    viewer.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    viewer.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      startX = null;
    });
  };

  /* =========================================================
     INITIALIZE ALL FUNCTIONS
     ========================================================= */
  const init = () => {
    initScrollReveal();
    initDynamicYear();
    initHeaderScroll();
    initScrollProgress();
    initSmoothScroll();
    initActiveNavHighlight();
    initFormValidation();
    initLazyLoading();
    initProgressBars();
    initPlacementsShowMore();
    initToursShowMore();
    initFaqShowMore();
    initBackToTop();
    initPartnerNav();
    initMapPreload();
    initPhotoViewer();

    console.log('✅ VOT Website initialized successfully');
  };

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

// ================= IMAGE CAROUSEL LOGIC =================
document.addEventListener('DOMContentLoaded', () => {
  const slides = document.querySelectorAll('.carousel-slide');
  const dots = document.querySelectorAll('.dot');
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');
  
  if (!slides.length) return; // Exit if carousel isn't on this page

  let currentIndex = 0;
  let autoPlayInterval;

  function showSlide(index) {
    // Remove active class from all
    slides.forEach(slide => slide.classList.remove('is-active'));
    dots.forEach(dot => dot.classList.remove('is-active'));
    
    // Handle wrapping around
    currentIndex = (index + slides.length) % slides.length;
    
    // Add active class to current
    slides[currentIndex].classList.add('is-active');
    dots[currentIndex].classList.add('is-active');
  }

  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  function prevSlide() {
    showSlide(currentIndex - 1);
  }

  function startAutoPlay() {
    autoPlayInterval = setInterval(nextSlide, 4000); // Rotates every 4 seconds
  }

  function stopAutoPlay() {
    clearInterval(autoPlayInterval);
  }

  // Event Listeners
  if (prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => {
      stopAutoPlay();
      prevSlide();
      startAutoPlay();
    });

    nextBtn.addEventListener('click', () => {
      stopAutoPlay();
      nextSlide();
      startAutoPlay();
    });

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        stopAutoPlay();
        showSlide(index);
        startAutoPlay();
      });
    });

    // Pause on hover for better UX
    const container = document.querySelector('.carousel-container');
    container.addEventListener('mouseenter', stopAutoPlay);
    container.addEventListener('mouseleave', startAutoPlay);

    // Start the rotation
    startAutoPlay();
  }
});

// Mini Carousel Auto-Rotation
document.addEventListener('DOMContentLoaded', () => {
  const miniSlides = document.querySelectorAll('.mini-slide');
  
  if (miniSlides.length > 0) {
    let currentMiniIndex = 0;
    
    setInterval(() => {
      miniSlides[currentMiniIndex].classList.remove('is-active');
      currentMiniIndex = (currentMiniIndex + 1) % miniSlides.length;
      miniSlides[currentMiniIndex].classList.add('is-active');
    }, 2000); // Changes every 1 second
  }
});

// ================= TESTIMONIALS SLIDER LOGIC =================
document.addEventListener('DOMContentLoaded', () => {
  const cards = document.querySelectorAll('.testimonial-card');
  const prevBtn = document.querySelector('.testimonial-nav.prev');
  const nextBtn = document.querySelector('.testimonial-nav.next');
  const track = document.querySelector('.testimonial-track');
  
  if (cards.length > 0 && prevBtn && nextBtn) {
    let currentIndex = 0;
    let autoPlayInterval;

    function showCard(index) {
      // Remove active class from all cards
      cards.forEach(card => card.classList.remove('is-active'));
      
      // Handle wrapping around (infinite loop)
      currentIndex = (index + cards.length) % cards.length;
      
      // Add active class to the current card
      cards[currentIndex].classList.add('is-active');
    }

    function nextCard() {
      showCard(currentIndex + 1);
    }

    function prevCard() {
      showCard(currentIndex - 1);
    }

    function startAutoPlay() {
      autoPlayInterval = setInterval(nextCard, 5000); // Changes every 5 seconds
    }

    function stopAutoPlay() {
      clearInterval(autoPlayInterval);
    }

    // Event Listeners for Buttons
    nextBtn.addEventListener('click', () => {
      stopAutoPlay();
      nextCard();
      startAutoPlay();
    });

    prevBtn.addEventListener('click', () => {
      stopAutoPlay();
      prevCard();
      startAutoPlay();
    });

    // Pause auto-play when hovering over the slider for better UX
    if (track) {
      track.addEventListener('mouseenter', stopAutoPlay);
      track.addEventListener('mouseleave', startAutoPlay);
    }

    // Start the auto-rotation
    startAutoPlay();
  }
});

// ================= ACCOMMODATION REVIEWS SLIDER =================
document.addEventListener('DOMContentLoaded', () => {
  const reviewCards = document.querySelectorAll('.review-card');
  const reviewDots = document.querySelectorAll('.review-dots .dot');
  const prevReviewBtn = document.querySelector('.review-nav.prev');
  const nextReviewBtn = document.querySelector('.review-nav.next');
  const reviewsTrack = document.querySelector('.reviews-track');
  
  if (reviewCards.length > 0 && prevReviewBtn && nextReviewBtn) {
    let currentReviewIndex = 0;
    let reviewAutoPlayInterval;

    function showReview(index) {
      // Remove active class from all cards and dots
      reviewCards.forEach(card => card.classList.remove('is-active'));
      reviewDots.forEach(dot => dot.classList.remove('is-active'));
      
      // Handle wrapping
      currentReviewIndex = (index + reviewCards.length) % reviewCards.length;
      
      // Add active class
      reviewCards[currentReviewIndex].classList.add('is-active');
      if (reviewDots[currentReviewIndex]) {
        reviewDots[currentReviewIndex].classList.add('is-active');
      }
    }

    function nextReview() {
      showReview(currentReviewIndex + 1);
    }

    function prevReview() {
      showReview(currentReviewIndex - 1);
    }

    function startReviewAutoPlay() {
      reviewAutoPlayInterval = setInterval(nextReview, 4500); // Changes every 4.5 seconds
    }

    function stopReviewAutoPlay() {
      clearInterval(reviewAutoPlayInterval);
    }

    // Button clicks
    nextReviewBtn.addEventListener('click', () => {
      stopReviewAutoPlay();
      nextReview();
      startReviewAutoPlay();
    });

    prevReviewBtn.addEventListener('click', () => {
      stopReviewAutoPlay();
      prevReview();
      startReviewAutoPlay();
    });

    // Dot clicks
    reviewDots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        stopReviewAutoPlay();
        showReview(index);
        startReviewAutoPlay();
      });
    });

    // Pause on hover
    if (reviewsTrack) {
      reviewsTrack.addEventListener('mouseenter', stopReviewAutoPlay);
      reviewsTrack.addEventListener('mouseleave', startReviewAutoPlay);
    }

    // Start auto-rotation
    startReviewAutoPlay();
  }
});


/* =========================================================
   PRICING CALCULATOR
   ========================================================= */
function initPricingCalculator() {
  const slider = document.getElementById('durationSlider');
  const durationValue = document.getElementById('durationValue');
  const durationPrice = document.getElementById('durationPrice');
  const groupSizeSelect = document.getElementById('groupSizeSelect');
  const totalAmount = document.getElementById('totalAmount');
  const totalBreakdown = document.getElementById('totalBreakdown');

  if (!slider || !durationValue || !totalAmount || !totalBreakdown) return;

  const FLAT_RATE = 295;

  // Groups of 5-7 save 5% per person, groups of 8+ save 10%.
  function getGroupDiscount(groupSize) {
    if (groupSize >= 8) return 0.10;
    if (groupSize >= 5) return 0.05;
    return 0;
  }

  function updateEstimate() {
    const weeks = parseInt(slider.value);
    const groupSize = groupSizeSelect ? parseInt(groupSizeSelect.value) : 1;
    const discount = getGroupDiscount(groupSize);
    const rate = FLAT_RATE * (1 - discount);
    const total = rate * weeks;
    const discountNote = discount > 0 ? ' (' + (discount * 100) + '% group discount applied)' : '';

    durationValue.textContent = weeks + ' week' + (weeks !== 1 ? 's' : '');
    const perPerson = groupSize > 1 ? ' per person' : '';
    if (durationPrice) durationPrice.textContent = '· USD ' + total.toLocaleString(undefined, { maximumFractionDigits: 0 }) + perPerson;
    totalAmount.textContent = 'USD ' + total.toLocaleString(undefined, { maximumFractionDigits: 0 });
    if (perPerson) {
      const unit = document.createElement('span');
      unit.className = 'et-unit';
      unit.textContent = perPerson;
      totalAmount.appendChild(unit);
    }
    totalBreakdown.textContent = 'USD ' + rate.toLocaleString(undefined, { maximumFractionDigits: 2 }) + perPerson + ' per week' + discountNote + ' · ' + weeks + ' week' + (weeks !== 1 ? 's' : '');

    // Update slider track fill
    const pct = ((weeks - slider.min) / (slider.max - slider.min)) * 100;
    slider.style.setProperty('--range-pct', pct + '%');
  }

  slider.addEventListener('input', updateEstimate);
  if (groupSizeSelect) groupSizeSelect.addEventListener('change', updateEstimate);
  updateEstimate();
}

document.addEventListener("DOMContentLoaded", initPricingCalculator);

/* =========================================================
   GALLERY FILTER (with "Show more" — 2 rows on desktop, 4 on phone)
   ========================================================= */
function initGalleryFilter() {
  const filters = document.querySelectorAll('.gallery-filter');
  const items = Array.from(document.querySelectorAll('.gallery-item'));
  const grid = document.querySelector('.gallery-grid');
  const showMoreBtn = document.querySelector('.gallery-show-more');

  if (!filters.length || !items.length || !grid) return;

  const isPhone = function () {
    return window.matchMedia('(max-width: 900px)').matches;
  };

  function getColumnCount() {
    const cols = window.getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean);
    return cols.length || 1;
  }

  let currentFilter = 'all';
  let expanded = false;

  function render() {
    const matching = items.filter(function (item) {
      return currentFilter === 'all' || item.dataset.category === currentFilter;
    });

    const rows = isPhone() ? 4 : 2;
    const baseLimit = getColumnCount() * rows;
    const hasMore = matching.length > baseLimit;
    const limit = (expanded && hasMore) ? matching.length : baseLimit;

    items.forEach(function (item) {
      const matches = currentFilter === 'all' || item.dataset.category === currentFilter;
      item.classList.toggle('is-hidden', !matches);
    });

    matching.forEach(function (item, i) {
      item.classList.toggle('is-limited', i >= limit);
    });

    if (showMoreBtn) {
      showMoreBtn.hidden = !hasMore;
      showMoreBtn.textContent = expanded ? 'Show less' : 'Show more';
    }
  }

  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      filters.forEach(function (b) {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      button.classList.add('is-active');
      button.setAttribute('aria-selected', 'true');
      currentFilter = button.dataset.filter;
      expanded = false;
      render();
    });
  });

  if (showMoreBtn) {
    showMoreBtn.addEventListener('click', function () {
      expanded = !expanded;
      render();
      if (!expanded) {
        grid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  window.addEventListener('resize', render);

  render();
}

document.addEventListener("DOMContentLoaded", initGalleryFilter);

/* =========================================================
   PLACEMENT CARDS — pre-fill the contact form's "Program of
   interest" field with the program the visitor clicked "Apply" on
   ========================================================= */
function initPlacementApplyPrefill() {
  const programSelect = document.getElementById('program');
  if (!programSelect) return;

  const setProgram = (title) => {
    if (!title) return;

    let option = Array.from(programSelect.options).find(
      (o) => o.value === title || o.textContent.trim() === title
    );

    if (!option) {
      option = document.createElement('option');
      option.value = title;
      option.textContent = title;
      programSelect.appendChild(option);
    }

    programSelect.value = title;
  };

  document.querySelectorAll('.placement-card__body a[href="#contact"]').forEach((button) => {
    button.addEventListener('click', () => {
      const card = button.closest('.placement-card');
      const title = card ? card.querySelector('h3').textContent.trim() : '';
      setProgram(title);
    });
  });

  // Any other apply link can name its program explicitly, e.g. CTA banners
  // on a program's own page: <a href="#contact" data-program="Education">
  document.querySelectorAll('a[href="#contact"][data-program]').forEach((button) => {
    button.addEventListener('click', () => setProgram(button.dataset.program));
  });
}

document.addEventListener("DOMContentLoaded", initPlacementApplyPrefill);

/* =========================================================
   APPLY MODAL — pop the contact form up over the page instead
   of scrolling to it. Cancel/close returns it to the page so
   visitors can keep browsing and apply later.
   ========================================================= */
function initApplyModal() {
  const contactSection = document.getElementById('contact');
  const formCard = contactSection ? contactSection.querySelector('.form-card') : null;
  if (!formCard) return;

  const originalParent = formCard.parentNode;
  const originalNext = formCard.nextSibling;

  const overlay = document.createElement('div');
  overlay.className = 'apply-modal';
  overlay.innerHTML =
    '<div class="apply-modal__backdrop"></div>' +
    '<div class="apply-modal__dialog" role="dialog" aria-modal="true" aria-label="Apply to volunteer">' +
    '<button type="button" class="apply-modal__close" aria-label="Close">&times;</button>' +
    '<div class="apply-modal__body"></div>' +
    '<button type="button" class="apply-modal__cancel">Cancel</button>' +
    '</div>';
  document.body.appendChild(overlay);

  const dialogBody = overlay.querySelector('.apply-modal__body');
  const closeBtn = overlay.querySelector('.apply-modal__close');
  const cancelBtn = overlay.querySelector('.apply-modal__cancel');
  const backdrop = overlay.querySelector('.apply-modal__backdrop');

  let isOpen = false;

  function openModal() {
    if (isOpen) return;
    dialogBody.appendChild(formCard);
    overlay.classList.remove('is-submitted');
    cancelBtn.textContent = 'Cancel';
    overlay.classList.add('is-open');
    document.body.classList.add('modal-open');
    isOpen = true;
    const firstField = formCard.querySelector('input, select, textarea');
    if (firstField) firstField.focus({ preventScroll: true });
  }

  function closeModal() {
    if (!isOpen) return;
    originalParent.insertBefore(formCard, originalNext);
    overlay.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    isOpen = false;
  }

  document.querySelectorAll('a[href="#contact"]:not(.nav-link--contact)').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  formCard.addEventListener('vot:form-submitted', () => {
    overlay.classList.add('is-submitted');
    cancelBtn.textContent = 'Close';
  });

  closeBtn.addEventListener('click', closeModal);
  cancelBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  if (window.location.hash === '#contact') {
    openModal();
  }
}

document.addEventListener("DOMContentLoaded", initApplyModal);


/* ── Holiday greeting: balloons + "Happy New Year" pop-up ──
   Shows from 1 December to 10 January, once per browser session.
   Add ?holiday=1 to any URL to preview it outside those dates. */
(function initHolidayGreeting() {
  const now = new Date();
  const month = now.getMonth(); // 0 = Jan, 11 = Dec
  const day = now.getDate();
  const forced = /[?&]holiday=1\b/.test(location.search);
  const inSeason = month === 11 || (month === 0 && day <= 10);
  if (!inSeason && !forced) return;

  const KEY = 'vot-holiday-greeting-shown';
  try {
    if (!forced && sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, '1');
  } catch (e) { /* storage blocked: still show once on this page */ }

  const newYear = month === 0 ? now.getFullYear() : now.getFullYear() + 1;
  const reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const start = () => {
    if (!reduceMotion) releaseBalloons();
    setTimeout(showCard, reduceMotion ? 600 : 1400);
  };

  function releaseBalloons() {
    const colours = ['#E0942C', '#F2C14E', '#17545F', '#7B4FA0', '#C62828', '#F7D48A', '#0F3D46'];
    const layer = document.createElement('div');
    layer.className = 'holiday-balloons';
    layer.setAttribute('aria-hidden', 'true');
    const count = window.innerWidth < 600 ? 10 : 16;
    let longest = 0;
    for (let i = 0; i < count; i++) {
      const b = document.createElement('span');
      b.className = 'holiday-balloon';
      const size = 38 + Math.random() * 30;
      const duration = 6 + Math.random() * 4;
      const delay = Math.random() * 2.5;
      longest = Math.max(longest, duration + delay);
      b.style.left = (Math.random() * 94) + '%';
      b.style.width = size + 'px';
      b.style.height = (size * 1.22) + 'px';
      b.style.setProperty('--balloon', colours[i % colours.length]);
      b.style.setProperty('--sway', (Math.random() * 60 - 30) + 'px');
      b.style.animationDuration = duration + 's';
      b.style.animationDelay = delay + 's';
      layer.appendChild(b);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), (longest + 0.5) * 1000);
  }

  function showCard() {
    const card = document.createElement('div');
    card.className = 'holiday-card';
    card.setAttribute('role', 'status');
    card.innerHTML =
      '<button type="button" class="holiday-card__close" aria-label="Close greeting">&times;</button>' +
      '<p class="holiday-card__icons" aria-hidden="true">🎆 🎈 🎉</p>' +
      '<p class="holiday-card__title" lang="en">Happy New Year<br>' + newYear + '!</p>' +
      '<p class="holiday-card__text">Warm wishes from all of us at Volunteers of Tanzania. ' +
      'Thank you to every volunteer and partner who made this year special.</p>' +
      '<button type="button" class="holiday-card__play"><span aria-hidden="true">🎁</span> Open your New Year gift</button>' +
      '<p class="holiday-card__sign">Welcome to Tanzania!</p>';
    document.body.appendChild(card);
    requestAnimationFrame(() => card.classList.add('is-open'));


    const close = () => {
      card.classList.remove('is-open');
      setTimeout(() => card.remove(), 400);
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    card.querySelector('.holiday-card__close').addEventListener('click', close);
    card.querySelector('.holiday-card__play').addEventListener('click', () => {
      if (window.votNewYearMusic) window.votNewYearMusic.play();
      close();
    });
    document.addEventListener('keydown', onKey);
    setTimeout(close, 12000);
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
})();

/* ── Holiday season extras (1 Dec – 10 Jan): top banner, New Year countdown,
   thank-you section, gold sparkles in the home hero.
   Preview: ?holiday=1 (December view) or ?holiday=newyear (January view). ── */
(function initHolidayExtras() {
  const params = location.search;
  const forceNY = /[?&]holiday=newyear\b/.test(params);
  const forced = forceNY || /[?&]holiday=1\b/.test(params);
  const real = new Date();
  const inSeason = real.getMonth() === 11 || (real.getMonth() === 0 && real.getDate() <= 10);
  if (!inSeason && !forced) return;

  const now = forceNY ? new Date(real.getFullYear() + 1, 0, 1, 10) : real;
  const isJanuary = now.getMonth() === 0;
  const newYear = isJanuary ? now.getFullYear() : now.getFullYear() + 1;
  const reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isHome = !!document.querySelector('.hero#home');
  const contactHref = document.getElementById('contact') ? '#contact' : '/#contact';

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  document.documentElement.classList.add('is-holiday');

  /* 1. Banner above the header */
  const bannerKey = 'vot-holiday-banner-closed-' + newYear;
  if (store.get(bannerKey) !== '1' && document.querySelector('.site-header')) {
    const bar = document.createElement('div');
    bar.className = 'holiday-banner';
    bar.innerHTML =
      '<p class="holiday-banner__text"><span aria-hidden="true">🎉</span> ' +
      'Happy New Year from Volunteers Of Tanzania!' +
      ' Planning to volunteer in ' + newYear + '? ' +
      '<a href="' + contactHref + '">Apply now&nbsp;&rarr;</a>' +
      '<span class="holiday-banner__sep" aria-hidden="true">\u00b7</span>' +
      '<a href="' + (isHome ? '' : '/') + '#make-a-wish">Make a wish&nbsp;🏮</a></p>' +
      '<button type="button" class="holiday-banner__close" aria-label="Close banner">&times;</button>';
    const header = document.querySelector('.site-header');
    header.parentNode.insertBefore(bar, header);
    bar.querySelector('.holiday-banner__close').addEventListener('click', () => {
      bar.remove();
      store.set(bannerKey, '1');
    });
  }

  if (!isHome) return;

  /* 2. New Year countdown in the hero */
  const heroContent = document.querySelector('.hero#home .hero__content');
  if (heroContent) {
    const pill = document.createElement('p');
    pill.className = 'holiday-countdown';
    pill.setAttribute('aria-live', 'off');
    const badges = heroContent.querySelector('.hero-badges');
    if (badges) badges.after(pill); else heroContent.prepend(pill);

    const target = new Date(newYear, 0, 1, 0, 0, 0);
    const pad = (n) => String(n).padStart(2, '0');
    let timer = null;
    const celebrate = () => {
      pill.innerHTML = '<span aria-hidden="true">🎉</span> Happy New Year ' + newYear + '!';
      pill.classList.add('is-new-year');
      const ck = 'vot-ny-confetti-' + newYear;
      let shown = false;
      try { shown = sessionStorage.getItem(ck) === '1'; sessionStorage.setItem(ck, '1'); } catch (e) {}
      if ((!shown || forceNY) && !reduceMotion) confetti();
    };
    const tick = () => {
      const diff = target - (forceNY ? now : new Date());
      if (diff <= 0) { if (timer) clearInterval(timer); celebrate(); return; }
      const s = Math.floor(diff / 1000);
      const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600),
            m = Math.floor(s % 3600 / 60), sec = s % 60;
      pill.innerHTML = '<span aria-hidden="true">🎆</span> New Year ' + newYear + ' in ' +
        '<strong>' + d + 'd ' + pad(h) + 'h ' + pad(m) + 'm ' + pad(sec) + 's</strong>';
    };
    tick();
    if (!isJanuary) timer = setInterval(tick, 1000);
  }

  /* 3. Thank-you section after the statistics band */
  const stats = document.querySelector('section[aria-label="VOT statistics"]');
  if (stats) {
    const thanksYear = isJanuary ? newYear - 1 : now.getFullYear();
    const sec = document.createElement('section');
    sec.className = 'section holiday-thanks';
    sec.setAttribute('aria-labelledby', 'holiday-thanks-heading');
    sec.innerHTML =
      '<div class="wrap holiday-thanks__inner">' +
        '<div class="holiday-thanks__photo">' +
          '<img src="images/impact/8.jpg" alt="Smiling child holding crayons at a day care programme in Mwanza" width="1200" height="800" loading="lazy">' +
        '</div>' +
        '<div class="holiday-thanks__text">' +
          '<p class="eyebrow">Happy New Year</p>' +
          '<h2 id="holiday-thanks-heading">Thank you for ' + thanksYear + '!</h2>' +
          '<p>As the year comes to an end, the whole VOT family in Mwanza wants to thank every volunteer, ' +
          'intern, partner and host community who worked with us this year. Since 2018, more than 75 volunteers ' +
          'and interns have joined our projects in schools, clinics, daycares and communities around Mwanza, ' +
          'and we can\u2019t wait to welcome the next ones in ' + newYear + '.</p>' +
          '<p class="holiday-thanks__swahili">Happy New Year ' + newYear + '! <span aria-hidden="true">🎉✨</span></p>' +
          '<div class="holiday-thanks__cta">' +
            '<a class="btn btn--primary" href="#contact">Apply for ' + newYear + '</a>' +
            '<a class="btn btn--ghost" href="#placements">Explore programs</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    stats.after(sec);
  }

  /* 4. Gentle falling gold sparkles over the home hero photo */
  const hero = document.querySelector('.hero#home');
  if (hero && !reduceMotion) {
    const canvas = document.createElement('canvas');
    canvas.className = 'holiday-sparkle';
    canvas.setAttribute('aria-hidden', 'true');
    hero.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, flakes = [], running = true, visible = true;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 600 ? 28 : 55;
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 1 + Math.random() * 2.6, vy: 0.3 + Math.random() * 0.8,
        vx: Math.random() * 0.4 - 0.2, a: 0.35 + Math.random() * 0.5, p: Math.random() * 6.28
      }));
    };
    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.p += 0.01; f.y += f.vy; f.x += f.vx + Math.sin(f.p) * 0.3;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        if (f.x > w + 5) f.x = -5; else if (f.x < -5) f.x = w + 5;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fillStyle = 'rgba(247,212,138,' + f.a + ')';
        ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener('resize', resize);
    // Only animate while the hero is on screen and the tab is visible
    const setRunning = () => {
      const should = visible && !document.hidden;
      if (should && !running) { running = true; requestAnimationFrame(draw); }
      else if (!should) running = false;
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; setRunning(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', setRunning);
    requestAnimationFrame(draw);
  }

  /* New Year confetti burst */
  function confetti() {
    const c = document.createElement('canvas');
    c.className = 'holiday-confetti';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const W = c.width = window.innerWidth, H = c.height = window.innerHeight;
    const colours = ['#E0942C', '#F2C14E', '#C62828', '#2E7D32', '#17545F', '#FFFFFF'];
    const bits = Array.from({ length: W < 600 ? 90 : 160 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35,
      vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 10,
      s: 5 + Math.random() * 6, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
      c: colours[Math.floor(Math.random() * colours.length)]
    }));
    const startT = performance.now();
    const frame = (t) => {
      const el = t - startT;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = el > 3500 ? Math.max(0, 1 - (el - 3500) / 1000) : 1;
      for (const b of bits) {
        b.vy += 0.25; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
        ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
        ctx.restore();
      }
      if (el < 4500) requestAnimationFrame(frame); else c.remove();
    };
    requestAnimationFrame(frame);
  }
})();

/* ── New Year extras (1 Dec – 10 Jan): fireworks, 2027 intake badge,
   "Your year starts here" steps, wish lanterns, shimmering Apply buttons.
   Preview: ?holiday=1 (December view) or ?holiday=newyear (January view). ── */
(function initNewYearExtras() {
  const params = location.search;
  const forceNY = /[?&]holiday=newyear\b/.test(params);
  const forced = forceNY || /[?&]holiday=1\b/.test(params);
  const real = new Date();
  const inSeason = real.getMonth() === 11 || (real.getMonth() === 0 && real.getDate() <= 10);
  if (!inSeason && !forced) return;

  const isJanuary = forceNY || real.getMonth() === 0;
  const newYear = real.getMonth() === 0 ? real.getFullYear() : real.getFullYear() + 1;
  const reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isHome = !!document.querySelector('.hero#home');

  document.documentElement.classList.add('is-new-year-season');

  /* 1. Fireworks: once per visit during the season, and at midnight on
        New Year's Eve if the page is open */
  window.votFireworks = (ms) => { if (!reduceMotion) fireworks(ms || 8000); };
  if (!reduceMotion) {
    let seen = false;
    try { seen = sessionStorage.getItem('vot-ny-fireworks-' + newYear) === '1';
          sessionStorage.setItem('vot-ny-fireworks-' + newYear, '1'); } catch (e) {}
    if (!seen || forced) setTimeout(() => fireworks(6500), 2200);
    if (!isJanuary) {
      const msToMidnight = new Date(newYear, 0, 1, 0, 0, 0) - new Date();
      if (msToMidnight > 0 && msToMidnight < 24 * 3600 * 1000) {
        setTimeout(() => fireworks(10000), msToMidnight);
      }
    }
  }

  if (!isHome) return;

  /* 2. "Now accepting 2027 applications" badge in the hero */
  const badges = document.querySelector('.hero#home .hero-badges');
  if (badges) {
    const a = document.createElement('a');
    a.className = 'hero-badge hero-badge--intake';
    a.href = '#contact';
    a.innerHTML = '<span aria-hidden="true">✨</span> Now accepting ' + newYear + ' applications <span aria-hidden="true">&rarr;</span>';
    badges.appendChild(a);
    const w = document.createElement('a');
    w.className = 'hero-badge hero-badge--wish';
    w.href = '#make-a-wish';
    w.innerHTML = '<span aria-hidden="true">🏮</span> Make a New Year wish <span aria-hidden="true">&darr;</span>';
    badges.appendChild(w);
  }

  /* 4. "Your 2027 starts here" steps, right after the hero */
  const hero = document.querySelector('.hero#home');
  if (hero) {
    const steps = document.createElement('section');
    steps.className = 'ny-steps';
    steps.setAttribute('aria-labelledby', 'ny-steps-heading');
    steps.innerHTML =
      '<div class="wrap">' +
        '<h2 id="ny-steps-heading" class="ny-steps__title">Your ' + newYear + ' starts here</h2>' +
        '<ol class="ny-steps__list">' +
          '<li><a href="#placements"><span class="ny-steps__num">1</span>' +
            '<span class="ny-steps__label">Choose a program</span>' +
            '<span class="ny-steps__hint">Teaching, healthcare, community and more</span></a></li>' +
          '<li><a href="#prices"><span class="ny-steps__num">2</span>' +
            '<span class="ny-steps__label">Pick your dates</span>' +
            '<span class="ny-steps__hint">See weekly prices and what\u2019s included</span></a></li>' +
          '<li><a href="#contact"><span class="ny-steps__num">3</span>' +
            '<span class="ny-steps__label">Apply</span>' +
            '<span class="ny-steps__hint">Free to apply, we reply quickly</span></a></li>' +
        '</ol>' +
      '</div>';
    hero.after(steps);
  }

  /* 3. Wish lanterns, after the thank-you section (or the stats band) */
  const anchor = document.querySelector('.holiday-thanks') ||
                 document.querySelector('section[aria-label="VOT statistics"]');
  if (anchor) {
    const wall = document.createElement('section');
    wall.className = 'section ny-wishes';
    wall.id = 'make-a-wish';
    wall.setAttribute('aria-labelledby', 'ny-wishes-heading');
    wall.innerHTML =
      '<div class="ny-wishes__sky" aria-hidden="true"></div>' +
      '<div class="wrap ny-wishes__inner">' +
        '<p class="eyebrow">Make a wish</p>' +
        '<h2 id="ny-wishes-heading">What\u2019s your wish for ' + newYear + '?</h2>' +
        '<p class="ny-wishes__lede">Write a New Year wish or goal and send it up as a lantern. ' +
        'Nothing is saved or shared.</p>' +
        '<form class="ny-wishes__form">' +
          '<label class="sr-only" for="ny-wish-input">Your wish for ' + newYear + '</label>' +
          '<input id="ny-wish-input" type="text" maxlength="60" autocomplete="off" ' +
            'placeholder="e.g. Learn Swahili, teach in Tanzania\u2026" required>' +
          '<button type="submit" class="btn btn--primary">Send my lantern <span aria-hidden="true">🏮</span></button>' +
        '</form>' +
        '<p class="ny-wishes__status" role="status"></p>' +
      '</div>';
    anchor.after(wall);
    // Scroll to the wish section, then correct once if photos above it loaded and moved it
    const goToWish = () => {
      wall.scrollIntoView({ behavior: 'smooth', block: 'start' });
      [900, 1800].forEach((ms) => setTimeout(() => {
        if (Math.abs(wall.getBoundingClientRect().top - 110) > 30) {
          wall.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, ms));
    };
    document.querySelectorAll('a[href="#make-a-wish"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        history.replaceState(null, '', '#make-a-wish');
        goToWish();
      });
    });
    if (location.hash === '#make-a-wish') {
      if (document.readyState === 'complete') goToWish();
      else window.addEventListener('load', () => setTimeout(goToWish, 300), { once: true });
    }

    const sky = wall.querySelector('.ny-wishes__sky');
    const launch = (text, mine, headStart) => {
      const l = document.createElement('div');
      l.className = 'ny-lantern' + (mine ? ' ny-lantern--mine' : '');
      l.textContent = text;
      l.style.left = (8 + Math.random() * 76) + '%';
      l.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
      l.style.animationDuration = (mine ? 9 : 12 + Math.random() * 6) + 's';
      if (headStart) l.style.animationDelay = '-' + headStart + 's';
      sky.appendChild(l);
      l.addEventListener('animationend', () => l.remove());
    };
    const samples = ['Learn Swahili', 'See the Serengeti', 'Teach in Mwanza',
                     'Make friends from around the world', 'Volunteer abroad', 'Sunset on Lake Victoria'];
    if (!reduceMotion) {
      let i = 0;
      const ambient = () => {
        if (i === 0) {   // a few lanterns already in the air
          launch(samples[i++], false, 3);
          launch(samples[i++], false, 6.5);
          launch(samples[i++], false, 9.5);
        }
        if (!wall.isConnected) return;
        if (!document.hidden) launch(samples[i++ % samples.length], false);
        setTimeout(ambient, 3500 + Math.random() * 2500);
      };
      // start when the section comes into view
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((es) => {
          if (es[0].isIntersecting) { io.disconnect(); ambient(); }
        });
        io.observe(wall);
      } else ambient();
    }

    const form = wall.querySelector('.ny-wishes__form');
    const input = wall.querySelector('#ny-wish-input');
    const status = wall.querySelector('.ny-wishes__status');
    const submitBtn = form.querySelector('button[type="submit"]');
    let sentCount = 0;

    // Sparks that trail behind the rising lantern, and a burst when it reaches the sky
    const spark = (x, y, burst) => {
      const p = document.createElement('span');
      p.className = 'ny-spark' + (burst ? ' ny-spark--burst' : '');
      p.style.left = x + 'px';
      p.style.top = y + 'px';   // viewport coordinates (fixed position)
      const ang = Math.random() * Math.PI * 2, dist = burst ? 40 + Math.random() * 60 : 10 + Math.random() * 18;
      p.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      p.style.setProperty('--dy', (burst ? Math.sin(ang) * dist : 20 + Math.random() * 25) + 'px');
      document.body.appendChild(p);
      p.addEventListener('animationend', () => p.remove());
    };

    const sendLantern = (text) => {
      const inBox = input.getBoundingClientRect();
      const l = document.createElement('div');
      l.className = 'ny-lantern ny-lantern--mine ny-lantern--launch';
      l.innerHTML = '<span class="ny-lantern__tag">Your wish</span>';
      l.appendChild(document.createTextNode(text));
      l.style.left = (inBox.left + inBox.width / 2) + 'px';
      l.style.top = (inBox.top - 10) + 'px';
      l.style.setProperty('--rise', -Math.max(160, inBox.top - 40) + 'px');
      l.style.setProperty('--drift', (Math.random() * 120 - 60) + 'px');
      document.body.appendChild(l);

      if (!reduceMotion) {
        const trail = setInterval(() => {
          if (!l.isConnected) { clearInterval(trail); return; }
          const b = l.getBoundingClientRect();
          spark(b.left + b.width / 2, b.bottom, false);
        }, 110);
        // burst of light near the top, just before it fades away
        setTimeout(() => {
          clearInterval(trail);
          if (!l.isConnected) return;
          const b = l.getBoundingClientRect();
          if (b.bottom < 0) return;
          for (let i = 0; i < 26; i++) spark(b.left + b.width / 2, b.top + b.height / 2, true);
        }, 7700);
      }
      l.addEventListener('animationend', (ev) => { if (ev.animationName === 'ny-lantern-launch') l.remove(); });
    };

    const showWishCard = (text) => {
      sentCount++;
      status.innerHTML = '';
      const card = document.createElement('div');
      card.className = 'ny-wish-card';
      const head = document.createElement('p');
      head.className = 'ny-wish-card__head';
      head.innerHTML = '<span aria-hidden="true">🏮</span> Your lantern is rising!';
      const wish = document.createElement('p');
      wish.className = 'ny-wish-card__wish';
      wish.textContent = '\u201c' + text + '\u201d';
      const foot = document.createElement('p');
      foot.className = 'ny-wish-card__foot';
      foot.textContent = 'May ' + newYear + ' make it come true. Happy New Year!' +
        (sentCount > 1 ? '  \u00b7  ' + sentCount + ' lanterns sent' : '');
      card.append(head, wish, foot);
      status.appendChild(card);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim().slice(0, 60);
      if (!text || submitBtn.disabled) return;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sending\u2026 <span aria-hidden="true">✨</span>';
      form.classList.add('is-sending');
      sendLantern(text);
      showWishCard(text);
      input.value = '';
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Send another lantern <span aria-hidden="true">🏮</span>';
        form.classList.remove('is-sending');
      }, 1600);
    });
  }

  /* Fireworks canvas */
  function fireworks(duration) {
    const c = document.createElement('canvas');
    c.className = 'ny-fireworks';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    let W, H;
    const size = () => { W = c.width = window.innerWidth; H = c.height = window.innerHeight; };
    size();
    window.addEventListener('resize', size);
    const colours = ['#F7D48A', '#E0942C', '#FFFFFF', '#FF6B6B', '#7FD1D9', '#C9A0FF', '#7BD88F'];
    const rockets = [], sparks = [];
    const start = performance.now();
    let lastLaunch = 0;
    const burst = (x, y) => {
      const col = colours[Math.floor(Math.random() * colours.length)];
      const n = 60 + Math.floor(Math.random() * 30);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, sp = 2 + Math.random() * 3.5;
        sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, col });
      }
    };
    const frame = (t) => {
      const el = t - start;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      if (el < duration && t - lastLaunch > 380 + Math.random() * 420) {
        lastLaunch = t;
        rockets.push({ x: W * (0.15 + Math.random() * 0.7), y: H, vy: -(9 + Math.random() * 4),
                       ty: H * (0.15 + Math.random() * 0.3) });
      }
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy; r.vy *= 0.985;
        ctx.fillStyle = '#FFE9B8';
        ctx.fillRect(r.x - 1.5, r.y, 3, 8);
        if (r.y <= r.ty || r.vy > -2) { burst(r.x, r.y); rockets.splice(i, 1); }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.vy += 0.05; p.vx *= 0.985; p.vy *= 0.985;
        p.x += p.vx; p.y += p.vy; p.life -= 0.012;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (el < duration || rockets.length || sparks.length) requestAnimationFrame(frame);
      else { window.removeEventListener('resize', size); c.remove(); }
    };
    requestAnimationFrame(frame);
  }
})();

/* ── More New Year extras (1 Dec – 10 Jan): start-month field in the apply form,
   New Year WhatsApp message, "Going into 2027" stats, 2027 match quiz, share button.
   Preview: ?holiday=1 or ?holiday=newyear ── */
(function initNewYearMore() {
  const params = location.search;
  const forced = /[?&]holiday=(1|newyear)\b/.test(params);
  const real = new Date();
  const inSeason = real.getMonth() === 11 || (real.getMonth() === 0 && real.getDate() <= 10);
  if (!inSeason && !forced) return;

  const newYear = real.getMonth() === 0 ? real.getFullYear() : real.getFullYear() + 1;
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                  'August', 'September', 'October', 'November', 'December'];

  /* 2. Apply form: New Year note + preferred start month */
  document.querySelectorAll('#contact-form').forEach((form) => {
    if (form.querySelector('#start-month')) return;
    const msg = form.querySelector('#message');
    const msgField = msg ? msg.closest('.field') : null;
    const field = document.createElement('div');
    field.className = 'field ny-start-field';
    field.innerHTML =
      '<p class="ny-start-note"><span aria-hidden="true">🎉</span> Applying for ' + newYear +
      '? Tell us your preferred start month.</p>' +
      '<label for="start-month">Preferred start month</label>' +
      '<select id="start-month" name="preferred-start-month">' +
        '<option value="">Not sure yet</option>' +
        months.map((m) => '<option value="' + m + ' ' + newYear + '">' + m + ' ' + newYear + '</option>').join('') +
      '</select>';
    if (msgField) msgField.before(field); else form.querySelector('button[type="submit"]')?.before(field);
  });

  /* 3. WhatsApp: New Year greeting pre-filled */
  const waText = 'Hi VOT! Happy New Year 🎉 I\u2019m interested in volunteering in Tanzania in ' + newYear +
                 '. Could you tell me more?';
  document.querySelectorAll('a[href*="wa.me/"]').forEach((a) => {
    try {
      const u = new URL(a.href);
      u.searchParams.set('text', waText);
      a.href = u.toString();
    } catch (e) {}
  });

  const isHome = !!document.querySelector('.hero#home');
  if (!isHome) return;

  /* 4. Stats band: "Going into 2027" heading + countries */
  const statsSec = document.querySelector('section[aria-label="VOT statistics"]');
  const statsList = statsSec && statsSec.querySelector('.stats');
  if (statsList && !statsSec.querySelector('.ny-stats-title')) {
    const t = document.createElement('p');
    t.className = 'ny-stats-title';
    t.textContent = 'Going into ' + newYear;
    statsList.before(t);
    const d = document.createElement('div');
    d.className = 'stat';
    d.innerHTML = '<dt class="stat-number">40+</dt><dd>Countries our volunteers come from</dd><div class="stat-icon">🌍</div>';
    statsList.appendChild(d);
  }

  /* 1. "Your 2027 match" quiz, after the programs section */
  const placements = document.getElementById('placements');
  if (placements) {
    const interests = [
      { label: 'Teaching & children', program: 'Teaching in Local Schools', page: '/education.html' },
      { label: 'Health & medicine', program: 'Hospital & Clinic Internship', page: '/healthcare.html' },
      { label: 'Babies & early years', program: 'Daycare & Community Children', page: '/daycare-children.html' },
      { label: 'Helping communities', program: 'Community Development', page: '/community.html' },
      { label: 'Nature & wildlife', program: 'Wildlife Conservation', page: '/wildlife-conservation.html' },
      { label: 'Travel & hospitality', program: 'Tourism & Hospitality Internship', page: '/tourism-hospitality-internship.html' }
    ];
    const lengths = ['1–2 weeks', '3–4 weeks', '1–3 months', 'More than 3 months'];
    const seasons = [
      { label: 'Jan – Mar', month: 'January' }, { label: 'Apr – Jun', month: 'April' },
      { label: 'Jul – Sep', month: 'July' }, { label: 'Oct – Dec', month: 'October' }
    ];
    const esc = (s) => s.replace(/&/g, '&amp;');
    const opts = (name, list, fmt) => list.map((o, i) =>
      '<label class="ny-quiz__opt"><input type="radio" name="' + name + '" value="' + i + '" required>' +
      '<span>' + esc(fmt(o)) + '</span></label>').join('');

    const quiz = document.createElement('section');
    quiz.className = 'section section--tight ny-quiz';
    quiz.setAttribute('aria-labelledby', 'ny-quiz-heading');
    quiz.innerHTML =
      '<div class="wrap ny-quiz__inner">' +
        '<div class="section-heading">' +
          '<p class="eyebrow">' + newYear + ' resolution</p>' +
          '<h2 id="ny-quiz-heading">Find your ' + newYear + ' volunteer match</h2>' +
          '<p>Three quick questions and we\u2019ll suggest a program for you.</p>' +
        '</div>' +
        '<form class="ny-quiz__form">' +
          '<fieldset><legend><span class="ny-quiz__n">1</span> What do you love most?</legend>' +
            '<div class="ny-quiz__opts">' + opts('ny-interest', interests, (o) => o.label) + '</div></fieldset>' +
          '<fieldset><legend><span class="ny-quiz__n">2</span> How long can you stay?</legend>' +
            '<div class="ny-quiz__opts">' + opts('ny-length', lengths, (o) => o) + '</div></fieldset>' +
          '<fieldset><legend><span class="ny-quiz__n">3</span> When could you come in ' + newYear + '?</legend>' +
            '<div class="ny-quiz__opts">' + opts('ny-when', seasons, (o) => o.label + ' ' + newYear) + '</div></fieldset>' +
          '<button type="submit" class="btn btn--primary">Show my match <span aria-hidden="true">✨</span></button>' +
        '</form>' +
        '<div class="ny-quiz__result" role="status" hidden></div>' +
      '</div>';
    placements.after(quiz);

    const form = quiz.querySelector('.ny-quiz__form');
    const result = quiz.querySelector('.ny-quiz__result');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = (n) => Number(form.querySelector('input[name="' + n + '"]:checked').value);
      const it = interests[val('ny-interest')];
      const len = lengths[val('ny-length')];
      const when = seasons[val('ny-when')];
      result.hidden = false;
      result.innerHTML =
        '<p class="ny-quiz__result-eyebrow">Your ' + newYear + ' match</p>' +
        '<p class="ny-quiz__result-title">' + esc(it.program) + '</p>' +
        '<p class="ny-quiz__result-meta">' + esc(len) + ' · starting ' + esc(when.label) + ' ' + newYear + '</p>' +
        '<div class="ny-quiz__result-cta">' +
          '<a class="btn btn--primary" href="#contact" data-ny-apply>Apply with this match</a>' +
          '<a class="btn btn--ghost" href="' + it.page + '">View this program</a>' +
        '</div>';
      result.querySelector('[data-ny-apply]').addEventListener('click', () => {
        const cf = document.getElementById('contact-form');
        if (!cf) return;
        const sel = cf.querySelector('#program');
        if (sel) sel.value = it.program;
        const sm = cf.querySelector('#start-month');
        if (sm) sm.value = when.month + ' ' + newYear;
        const msg = cf.querySelector('#message');
        if (msg && !msg.value.trim()) {
          msg.value = 'Hi VOT, I would like to join the ' + it.program + ' for ' + len +
                      ', starting around ' + when.label + ' ' + newYear + '.';
        }
      });
      result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  /* 5. Share button in the wishes section */
  const wishes = document.querySelector('.ny-wishes__inner');
  if (wishes) {
    const shareUrl = 'https://www.volunteertotanzania.com/';
    const shareText = 'Happy New Year ' + newYear + '! 🎉 Start your ' + newYear +
                      ' volunteering adventure in Tanzania with Volunteers of Tanzania.';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--outline-white ny-share';
    btn.innerHTML = 'Share the New Year wishes <span aria-hidden="true">🎉</span>';
    const note = document.createElement('p');
    note.className = 'ny-share__note';
    note.setAttribute('role', 'status');
    wishes.appendChild(btn);
    wishes.appendChild(note);
    btn.addEventListener('click', async () => {
      if (navigator.share) {
        try { await navigator.share({ title: 'Happy New Year from VOT', text: shareText, url: shareUrl }); } catch (e) {}
        return;
      }
      try {
        await navigator.clipboard.writeText(shareText + ' ' + shareUrl);
        note.textContent = 'Link copied. Paste it into WhatsApp, Instagram or anywhere you like!';
      } catch (e) {
        window.open('https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + shareUrl), '_blank', 'noopener');
      }
    });
  }
})();

/* ── New Year gift: a wrapped present that plays a New Year song
   (site-hosted MP3) and launches fireworks when opened. ── */
(function initNewYearMusic() {
  const forced = /[?&]holiday=(1|newyear)\b/.test(location.search);
  const real = new Date();
  const inSeason = real.getMonth() === 11 || (real.getMonth() === 0 && real.getDate() <= 10);
  if (!inSeason && !forced) return;

  const newYear = real.getMonth() === 0 ? real.getFullYear() : real.getFullYear() + 1;
  const SRC = 'Audio/happy-new-year.mp3';
  const wrap = document.createElement('div');
  wrap.className = 'ny-gift';
  wrap.innerHTML =
    '<div class="ny-gift__panel" hidden>' +
      '<div class="ny-gift__head">' +
        '<span class="ny-gift__title"><span aria-hidden="true">🎁</span> Your New Year gift</span>' +
        '<button type="button" class="ny-gift__close" aria-label="Stop music and close">&times;</button>' +
      '</div>' +
      '<p class="ny-gift__song">Happy New Year ' + newYear + '! <span aria-hidden="true">🎉</span></p>' +
      '<div class="ny-gift__controls">' +
        '<button type="button" class="ny-gift__toggle" aria-label="Pause">' +
          '<span class="ny-gift__icon-pause" aria-hidden="true">❚❚</span>' +
          '<span class="ny-gift__icon-play" aria-hidden="true">▶</span></button>' +
        '<input class="ny-gift__seek" type="range" min="0" max="100" step="0.1" value="0" aria-label="Song position">' +
        '<span class="ny-gift__time">0:00</span>' +
      '</div>' +
      '<button type="button" class="ny-gift__fw">Launch more fireworks <span aria-hidden="true">🎆</span></button>' +
    '</div>' +
    '<button type="button" class="ny-gift__box" aria-expanded="false" aria-label="Open your New Year gift: plays a New Year song">' +
      '<span class="ny-gift__art" aria-hidden="true">' +
        '<span class="ny-gift__lid"><span class="ny-gift__bow"></span></span>' +
        '<span class="ny-gift__body"></span>' +
        '<span class="ny-gift__burst"></span>' +
      '</span>' +
      '<span class="ny-gift__label">A gift for you</span>' +
    '</button>';
  document.body.appendChild(wrap);

  const box = wrap.querySelector('.ny-gift__box');
  const label = wrap.querySelector('.ny-gift__label');
  const panel = wrap.querySelector('.ny-gift__panel');
  const toggle = wrap.querySelector('.ny-gift__toggle');
  const seek = wrap.querySelector('.ny-gift__seek');
  const time = wrap.querySelector('.ny-gift__time');
  let audio = null;

  const fmt = (t) => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const setPlaying = (on) => {
    wrap.classList.toggle('is-playing', on);
    toggle.setAttribute('aria-label', on ? 'Pause' : 'Play');
    label.textContent = on ? 'Now playing' : (wrap.classList.contains('is-open') ? 'Play again' : 'A gift for you');
  };
  const ensureAudio = () => {
    if (audio) return audio;
    audio = new Audio(SRC);
    audio.preload = 'auto';
    audio.addEventListener('play', () => setPlaying(true));
    audio.addEventListener('pause', () => setPlaying(false));
    audio.addEventListener('ended', () => setPlaying(false));
    audio.addEventListener('error', () => { setPlaying(false); label.textContent = 'Song unavailable'; });
    audio.addEventListener('timeupdate', () => {
      if (audio.duration) seek.value = (audio.currentTime / audio.duration) * 100;
      time.textContent = fmt(audio.currentTime);
    });
    return audio;
  };

  const showError = () => {
    time.textContent = '';
    label.textContent = 'Tap \u25B6 to play';
  };
  const open = () => {
    const a = ensureAudio();
    const firstTime = !wrap.classList.contains('is-open');
    wrap.classList.add('is-open');
    panel.hidden = false;
    box.setAttribute('aria-expanded', 'true');
    a.play().catch(() => { setPlaying(false); showError(); });
    if (firstTime && window.votFireworks) window.votFireworks(9000);
  };
  const stop = () => {
    if (audio) { audio.pause(); audio.currentTime = 0; }
    panel.hidden = true;
    box.setAttribute('aria-expanded', 'false');
    setPlaying(false);
  };

  box.addEventListener('click', () => {
    if (panel.hidden) open();
    else { panel.hidden = true; box.setAttribute('aria-expanded', 'false'); }  // hide panel, keep playing
  });
  toggle.addEventListener('click', () => {
    const a = ensureAudio();
    if (a.paused) a.play().catch(() => {}); else a.pause();
  });
  seek.addEventListener('input', () => {
    const a = ensureAudio();
    if (a.duration) a.currentTime = (seek.value / 100) * a.duration;
  });
  wrap.querySelector('.ny-gift__close').addEventListener('click', stop);
  wrap.querySelector('.ny-gift__fw').addEventListener('click', () => {
    if (window.votFireworks) window.votFireworks(9000);
  });

  window.votNewYearMusic = { play: open, stop };
})();
