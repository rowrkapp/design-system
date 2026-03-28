import { DSBasePlugin } from '../core.js';

export class DSTextareaAutoHeight extends DSBasePlugin {
  static NAME = 'textareaAutoHeight';
  static DATA_KEY = 'dsTextareaAutoHeight';
  static DEFAULTS = {
    minHeight: null,
    maxHeight: null,
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._init();
    this._register();
  }

  _init() {
    this.el.style.overflow = 'hidden';
    this.el.style.resize = 'none';

    if (this.options.minHeight) this.el.style.minHeight = this.options.minHeight;
    if (this.options.maxHeight) {
      this.el.style.maxHeight = this.options.maxHeight;
    }

    this.el.addEventListener('input', () => this._resize());
    this._resize();
  }

  _resize() {
    this.el.style.height = 'auto';
    const newHeight = this.el.scrollHeight;
    this.el.style.height = newHeight + 'px';

    if (this.options.maxHeight && newHeight > parseInt(this.options.maxHeight)) {
      this.el.style.overflow = 'auto';
    } else {
      this.el.style.overflow = 'hidden';
    }
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-textarea-auto-height]').forEach(el => {
      if (!DSTextareaAutoHeight.getInstance(el)) new DSTextareaAutoHeight(el);
    });
  }
}
