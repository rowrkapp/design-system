import { DSBasePlugin } from '../core.js';

export class DSTogglePassword extends DSBasePlugin {
  static NAME = 'togglePassword';
  static DATA_KEY = 'dsTogglePassword';
  static DEFAULTS = {};

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._input = null;
    this._visible = false;
    this._init();
    this._register();
  }

  _init() {
    const targetSel = this.el.dataset.dsTogglePasswordTarget;
    this._input = targetSel
      ? document.querySelector(targetSel)
      : this.el.closest('.ds-input-group')?.querySelector('input[type="password"], input[type="text"]');

    if (!this._input) return;

    this.el.addEventListener('click', () => this.toggle());
    this.el.setAttribute('aria-label', 'Toggle password visibility');
  }

  toggle() {
    this._visible = !this._visible;
    this._input.type = this._visible ? 'text' : 'password';
    this.el.classList.toggle('active', this._visible);
    this._emit('toggle', { visible: this._visible });
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-toggle-password]').forEach(el => {
      if (!DSTogglePassword.getInstance(el)) new DSTogglePassword(el);
    });
  }
}
