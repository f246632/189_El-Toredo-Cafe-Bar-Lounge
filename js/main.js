// ========================================
// El Toredo Cafe Bar Lounge - Main JavaScript
// ========================================

'use strict';

// ========================================
// Navigation
// ========================================

class Navigation {
    constructor() {
        this.navbar = document.getElementById('navbar');
        this.navToggle = document.getElementById('navToggle');
        this.navMenu = document.getElementById('navMenu');
        this.navLinks = document.querySelectorAll('.nav-link');

        this.init();
    }

    init() {
        // Scroll effect
        window.addEventListener('scroll', () => this.handleScroll());

        // Mobile menu toggle
        if (this.navToggle) {
            this.navToggle.addEventListener('click', () => this.toggleMenu());
        }

        // Navigation links
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleNavClick(e));
        });

        // Close menu on outside click
        document.addEventListener('click', (e) => this.handleOutsideClick(e));
    }

    handleScroll() {
        if (window.scrollY > 100) {
            this.navbar.classList.add('scrolled');
        } else {
            this.navbar.classList.remove('scrolled');
        }

        // Update active link based on scroll position
        this.updateActiveLink();
    }

    toggleMenu() {
        this.navMenu.classList.toggle('active');
        this.navToggle.classList.toggle('active');
    }

    handleNavClick(e) {
        e.preventDefault();
        const targetId = e.target.getAttribute('href');

        if (targetId.startsWith('#')) {
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 70;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });

                // Close mobile menu
                this.navMenu.classList.remove('active');
                this.navToggle.classList.remove('active');

                // Update active state
                this.setActiveLink(e.target);
            }
        }
    }

    handleOutsideClick(e) {
        if (!e.target.closest('.navbar')) {
            this.navMenu.classList.remove('active');
            this.navToggle.classList.remove('active');
        }
    }

    updateActiveLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                this.navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    setActiveLink(activeLink) {
        this.navLinks.forEach(link => link.classList.remove('active'));
        activeLink.classList.add('active');
    }
}

// ========================================
// Menu Tabs
// ========================================

class MenuTabs {
    constructor() {
        this.tabs = document.querySelectorAll('.menu-tab');
        this.contents = document.querySelectorAll('.menu-content');

        this.init();
    }

    init() {
        this.tabs.forEach(tab => {
            tab.addEventListener('click', (e) => this.handleTabClick(e));
        });
    }

    handleTabClick(e) {
        const category = e.target.dataset.category;

        // Update active tab
        this.tabs.forEach(tab => tab.classList.remove('active'));
        e.target.classList.add('active');

        // Update active content
        this.contents.forEach(content => {
            content.classList.remove('active');
            if (content.id === `${category}-menu`) {
                content.classList.add('active');
            }
        });
    }
}

// ========================================
// Contact Form
// ========================================

class ContactForm {
    constructor() {
        this.form = document.getElementById('contactForm');

        if (this.form) {
            this.init();
        }
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    handleSubmit(e) {
        e.preventDefault();

        // Get form data
        const formData = new FormData(this.form);
        const data = Object.fromEntries(formData);

        // Validate
        if (!this.validate(data)) {
            return;
        }

        // Show success message
        this.showMessage('Vielen Dank für Ihre Nachricht! Wir werden uns bald bei Ihnen melden.', 'success');

        // Reset form
        this.form.reset();
    }

    validate(data) {
        if (!data.name || data.name.trim() === '') {
            this.showMessage('Bitte geben Sie Ihren Namen ein.', 'error');
            return false;
        }

        if (!data.email || !this.isValidEmail(data.email)) {
            this.showMessage('Bitte geben Sie eine gültige E-Mail-Adresse ein.', 'error');
            return false;
        }

        if (!data.message || data.message.trim() === '') {
            this.showMessage('Bitte geben Sie eine Nachricht ein.', 'error');
            return false;
        }

        return true;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    showMessage(message, type) {
        // Remove existing message
        const existingMessage = document.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `form-message form-message-${type}`;
        messageEl.textContent = message;
        messageEl.style.cssText = `
            padding: 1rem;
            margin-bottom: 1rem;
            border-radius: 5px;
            font-weight: 500;
            ${type === 'success' ? 'background: #d4edda; color: #155724; border: 1px solid #c3e6cb;' : 'background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb;'}
        `;

        // Insert message
        this.form.insertBefore(messageEl, this.form.firstChild);

        // Auto remove after 5 seconds
        setTimeout(() => {
            messageEl.style.opacity = '0';
            messageEl.style.transition = 'opacity 0.5s ease';
            setTimeout(() => messageEl.remove(), 500);
        }, 5000);
    }
}

// ========================================
// Animations on Scroll
// ========================================

class ScrollAnimations {
    constructor() {
        this.elements = document.querySelectorAll('[data-aos]');
        this.options = {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        };

        this.init();
    }

    init() {
        if ('IntersectionObserver' in window) {
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const delay = entry.target.dataset.aosDelay || 0;
                        setTimeout(() => {
                            entry.target.classList.add('aos-animate');
                        }, delay);

                        // Optionally unobserve after animation
                        // this.observer.unobserve(entry.target);
                    }
                });
            }, this.options);

            this.elements.forEach(el => this.observer.observe(el));
        } else {
            // Fallback for browsers without IntersectionObserver
            this.elements.forEach(el => el.classList.add('aos-animate'));
        }
    }
}

// ========================================
// Lazy Loading Images
// ========================================

class LazyLoader {
    constructor() {
        this.images = document.querySelectorAll('img[loading="lazy"]');

        if ('loading' in HTMLImageElement.prototype) {
            // Browser supports native lazy loading
            return;
        }

        this.init();
    }

    init() {
        if ('IntersectionObserver' in window) {
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src || img.src;
                        img.classList.add('loaded');
                        this.observer.unobserve(img);
                    }
                });
            });

            this.images.forEach(img => this.observer.observe(img));
        } else {
            // Fallback: load all images
            this.images.forEach(img => {
                img.src = img.dataset.src || img.src;
            });
        }
    }
}

// ========================================
// Smooth Scroll Polyfill
// ========================================

function smoothScrollPolyfill() {
    if (!('scrollBehavior' in document.documentElement.style)) {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/smoothscroll-polyfill@0.4.4/dist/smoothscroll.min.js';
        document.head.appendChild(script);
    }
}

// ========================================
// Performance Optimization
// ========================================

// Debounce function for scroll events
function debounce(func, wait = 10) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ========================================
// Accessibility Enhancements
// ========================================

class AccessibilityEnhancements {
    constructor() {
        this.init();
    }

    init() {
        // Add skip to main content link
        this.addSkipLink();

        // Keyboard navigation for custom elements
        this.enhanceKeyboardNav();

        // Focus management
        this.manageFocus();
    }

    addSkipLink() {
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-link';
        skipLink.textContent = 'Skip to main content';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 0;
            background: var(--primary-color);
            color: white;
            padding: 8px;
            text-decoration: none;
            z-index: 100;
        `;
        skipLink.addEventListener('focus', function() {
            this.style.top = '0';
        });
        skipLink.addEventListener('blur', function() {
            this.style.top = '-40px';
        });
        document.body.insertBefore(skipLink, document.body.firstChild);
    }

    enhanceKeyboardNav() {
        // Allow Enter key to activate menu tabs
        document.querySelectorAll('.menu-tab').forEach(tab => {
            tab.setAttribute('tabindex', '0');
            tab.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    tab.click();
                }
            });
        });
    }

    manageFocus() {
        // Trap focus in mobile menu when open
        const navMenu = document.getElementById('navMenu');
        const focusableElements = 'a[href], button:not([disabled])';

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                document.getElementById('navToggle').classList.remove('active');
            }
        });
    }
}

// ========================================
// Initialize Everything
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Initialize components
    new Navigation();
    new MenuTabs();
    new ContactForm();

    if (!prefersReducedMotion) {
        new ScrollAnimations();
    }

    new LazyLoader();
    new AccessibilityEnhancements();
    smoothScrollPolyfill();

    // Add loaded class to body
    document.body.classList.add('loaded');
});

// ========================================
// Service Worker Registration (Optional)
// ========================================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registered'))
        //     .catch(err => console.log('Service Worker registration failed'));
    });
}

// ========================================
// Console Easter Egg
// ========================================

console.log('%c☕ El Toredo Cafe Bar Lounge', 'font-size: 20px; font-weight: bold; color: #8B4513;');
console.log('%cWebsite designed with ❤️ in Berlin', 'font-size: 12px; color: #666;');
