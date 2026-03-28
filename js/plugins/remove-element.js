import { DSBasePlugin } from '../core.js';

export class DSRemoveElement extends DSBasePlugin {
  static NAME = 'removeElement';
  static DATA_KEY = 'dsRemoveElement';
  static DEFAULTS = {
    animate: true,
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._init();
    this._register();
  }

  _init() {
    this.el.addEventListener('click', () => this.remove());
  }

  remove() {
    const targetSel = this.el.dataset.dsRemoveTarget;
    const target = targetSel
      ? document.querySelector(targetSel)
      : this.el.closest('.ds-alert, .ds-toast, [data-ds-removable]');

    if (!target) return;

    this._emit('beforeRemove', { target });

    if (this.options.animate) {
      target.style.transition = 'opacity 150ms ease, transform 150ms ease';
      target.style.opacity = '0';
      target.style.transform = 'scale(0.95)';
      setTimeout(() => {
        target.remove();
        this._emit('remove', { target });
      }, 150);
    } else {
      target.remove();
      this._emit('remove', { target });
    }
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-remove-element]').forEach(el => {
      if (!DSRemoveElement.getInstance(el)) new DSRemoveElement(el);
    });
  }
}
