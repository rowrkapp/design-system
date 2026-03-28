import { DSBasePlugin, DSUtils } from '../core.js';

export class DSTooltip extends DSBasePlugin {
  static NAME = 'tooltip';
  static DATA_KEY = 'dsTooltip';
  static DEFAULTS = {
    placement: 'top',
    offset: 8,
    delay: 0,
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._tooltipEl = null;
    this._showTimer = null;
    this._hideTimer = null;
    this._init();
    this._register();
  }

  _init() {
    this.el.addEventListener('mouseenter', () => this.show());
    this.el.addEventListener('mouseleave', () => this.hide());
    this.el.addEventListener('focus', () => this.show());
    this.el.addEventListener('blur', () => this.hide());

    // Read content
    this._content = this.el.dataset.dsTooltip || this.el.getAttribute('title') || '';
    this.el.removeAttribute('title'); // Prevent native tooltip
  }

  show() {
    clearTimeout(this._hideTimer);
    if (this._tooltipEl) return;

    this._showTimer = setTimeout(() => {
      this._tooltipEl = document.createElement('div');
      this._tooltipEl.className = 'ds-tooltip';
      this._tooltipEl.textContent = this._content;
      this._tooltipEl.setAttribute('role', 'tooltip');
      this._tooltipEl.setAttribute('data-placement', this.options.placement);
      document.body.appendChild(this._tooltipEl);

      this._position();

      requestAnimationFrame(() => {
        this._tooltipEl?.classList.add('show');
      });

      this._emit('show');
    }, this.options.delay);
  }

  hide() {
    clearTimeout(this._showTimer);
    if (!this._tooltipEl) return;

    this._tooltipEl.classList.remove('show');
    this._hideTimer = setTimeout(() => {
      this._tooltipEl?.remove();
      this._tooltipEl = null;
      this._emit('hide');
    }, 150);
  }

  _position() {
    if (!this._tooltipEl) return;
    const triggerRect = this.el.getBoundingClientRect();
    const tipRect = this._tooltipEl.getBoundingClientRect();
    const offset = this.options.offset;
    let top, left;

    switch (this.options.placement) {
      case 'top':
        top = triggerRect.top - tipRect.height - offset;
        left = triggerRect.left + (triggerRect.width - tipRect.width) / 2;
        break;
      case 'bottom':
        top = triggerRect.bottom + offset;
        left = triggerRect.left + (triggerRect.width - tipRect.width) / 2;
        break;
      case 'left':
        top = triggerRect.top + (triggerRect.height - tipRect.height) / 2;
        left = triggerRect.left - tipRect.width - offset;
        break;
      case 'right':
        top = triggerRect.top + (triggerRect.height - tipRect.height) / 2;
        left = triggerRect.right + offset;
        break;
    }

    this._tooltipEl.style.top = `${top + window.scrollY}px`;
    this._tooltipEl.style.left = `${left + window.scrollX}px`;
  }

  destroy() {
    this.hide();
    super.destroy();
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-tooltip]').forEach(el => {
      if (!DSTooltip.getInstance(el)) new DSTooltip(el);
    });
  }
}
