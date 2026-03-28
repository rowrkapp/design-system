import { DSBasePlugin, DSUtils } from '../core.js';

export class DSScrollspy extends DSBasePlugin {
  static NAME = 'scrollspy';
  static DATA_KEY = 'dsScrollspy';
  static DEFAULTS = {
    offset: 100,
    smoothScroll: true,
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._links = [];
    this._sections = [];
    this._init();
    this._register();
  }

  _init() {
    this._links = Array.from(this.el.querySelectorAll('a[href^="#"]'));
    this._sections = this._links
      .map(link => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    // Smooth scroll on click
    if (this.options.smoothScroll) {
      this._links.forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const target = document.querySelector(link.getAttribute('href'));
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      });
    }

    // Scroll handler
    this._scrollHandler = DSUtils.throttle(() => this._onScroll(), 100);
    window.addEventListener('scroll', this._scrollHandler, { passive: true });
    this._onScroll();
  }

  _onScroll() {
    const scrollY = window.scrollY + this.options.offset;
    let activeSection = null;

    for (let i = this._sections.length - 1; i >= 0; i--) {
      if (this._sections[i].offsetTop <= scrollY) {
        activeSection = this._sections[i];
        break;
      }
    }

    this._links.forEach(link => {
      const href = link.getAttribute('href');
      const isActive = activeSection && href === `#${activeSection.id}`;
      link.classList.toggle('active', isActive);
    });

    if (activeSection) {
      this._emit('activate', { section: activeSection });
    }
  }

  destroy() {
    window.removeEventListener('scroll', this._scrollHandler);
    super.destroy();
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-scrollspy]').forEach(el => {
      if (!DSScrollspy.getInstance(el)) new DSScrollspy(el);
    });
  }
}
