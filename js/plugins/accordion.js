import { DSBasePlugin, DSUtils } from '../core.js';

export class DSAccordion extends DSBasePlugin {
  static NAME = 'accordion';
  static DATA_KEY = 'dsAccordion';
  static DEFAULTS = {
    alwaysOpen: false, // Allow multiple panels open
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._items = [];
    this._init();
    this._register();
  }

  _init() {
    this._items = Array.from(this.el.querySelectorAll(':scope > .ds-accordion-item'));
    this._items.forEach(item => {
      const toggle = item.querySelector('.ds-accordion-toggle');
      if (!toggle) return;

      toggle.addEventListener('click', () => this.toggle(item));
      toggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggle(item);
        }
      });

      // Set initial ARIA
      const body = item.querySelector('.ds-accordion-body');
      if (body) {
        const id = body.id || DSUtils.uniqueId('accordion-body');
        body.id = id;
        toggle.setAttribute('aria-controls', id);
        toggle.setAttribute('aria-expanded', item.classList.contains('active') ? 'true' : 'false');
        body.setAttribute('role', 'region');
        body.setAttribute('aria-labelledby', toggle.id || (toggle.id = DSUtils.uniqueId('accordion-toggle')));

        // Set initial height for open items
        if (item.classList.contains('active')) {
          body.style.maxHeight = body.scrollHeight + 'px';
        }
      }
    });
  }

  toggle(item) {
    if (typeof item === 'number') item = this._items[item];
    if (!item) return;

    const isOpen = item.classList.contains('active');
    if (isOpen) {
      this.close(item);
    } else {
      this.open(item);
    }
  }

  open(item) {
    if (typeof item === 'number') item = this._items[item];
    if (!item || item.classList.contains('active')) return;

    // Close others if not alwaysOpen
    if (!this.options.alwaysOpen) {
      this._items.forEach(i => {
        if (i !== item && i.classList.contains('active')) this.close(i);
      });
    }

    const body = item.querySelector('.ds-accordion-body');
    const toggle = item.querySelector('.ds-accordion-toggle');
    if (!body) return;

    this._emit('beforeOpen', { item });
    item.classList.add('active');
    toggle?.setAttribute('aria-expanded', 'true');

    // Animate open
    const height = body.scrollHeight;
    body.style.maxHeight = '0px';
    body.offsetHeight; // reflow
    body.style.transition = 'max-height 300ms cubic-bezier(0.4, 0, 0.2, 1)';
    body.style.maxHeight = height + 'px';

    const onEnd = () => {
      body.removeEventListener('transitionend', onEnd);
      body.style.transition = '';
      body.style.maxHeight = body.scrollHeight + 'px';
      this._emit('open', { item });
    };
    body.addEventListener('transitionend', onEnd, { once: true });
  }

  close(item) {
    if (typeof item === 'number') item = this._items[item];
    if (!item || !item.classList.contains('active')) return;

    const body = item.querySelector('.ds-accordion-body');
    const toggle = item.querySelector('.ds-accordion-toggle');
    if (!body) return;

    this._emit('beforeClose', { item });

    body.style.maxHeight = body.scrollHeight + 'px';
    body.offsetHeight; // reflow
    body.style.transition = 'max-height 300ms cubic-bezier(0.4, 0, 0.2, 1)';
    body.style.maxHeight = '0px';

    const onEnd = () => {
      body.removeEventListener('transitionend', onEnd);
      body.style.transition = '';
      item.classList.remove('active');
      toggle?.setAttribute('aria-expanded', 'false');
      this._emit('close', { item });
    };
    body.addEventListener('transitionend', onEnd, { once: true });
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-accordion]').forEach(el => {
      if (!DSAccordion.getInstance(el)) new DSAccordion(el);
    });
  }
}
