import { DSBasePlugin } from '../core.js';

export class DSStrongPassword extends DSBasePlugin {
  static NAME = 'strongPassword';
  static DATA_KEY = 'dsStrongPassword';
  static DEFAULTS = {
    minLength: 8,
    specialChars: true,
    numbers: true,
    uppercase: true,
    lowercase: true,
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._input = null;
    this._indicator = null;
    this._label = null;
    this._init();
    this._register();
  }

  _init() {
    const targetSel = this.el.dataset.dsStrongPasswordTarget;
    this._input = targetSel ? document.querySelector(targetSel) : null;
    this._indicator = this.el.querySelector('.ds-password-strength-bar, [data-ds-strength-bar]');
    this._label = this.el.querySelector('.ds-password-strength-label, [data-ds-strength-label]');

    if (!this._input) return;

    this._input.addEventListener('input', () => this._evaluate());
  }

  _evaluate() {
    const val = this._input.value;
    let score = 0;
    const checks = {
      length: val.length >= this.options.minLength,
      lowercase: this.options.lowercase ? /[a-z]/.test(val) : true,
      uppercase: this.options.uppercase ? /[A-Z]/.test(val) : true,
      numbers: this.options.numbers ? /\d/.test(val) : true,
      special: this.options.specialChars ? /[^a-zA-Z0-9]/.test(val) : true,
    };

    score = Object.values(checks).filter(Boolean).length;

    const levels = ['', 'weak', 'fair', 'good', 'strong', 'very-strong'];
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    const colors = ['', 'var(--ds-danger-500)', 'var(--ds-warning-500)', 'var(--ds-warning-600)', 'var(--ds-success-500)', 'var(--ds-success-600)'];

    const level = val.length === 0 ? 0 : score;

    if (this._indicator) {
      this._indicator.style.width = `${(level / 5) * 100}%`;
      this._indicator.style.backgroundColor = colors[level];
    }

    if (this._label) {
      this._label.textContent = labels[level];
      this._label.style.color = colors[level];
    }

    this._emit('change', { score, level: levels[level], checks });
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-strong-password]').forEach(el => {
      if (!DSStrongPassword.getInstance(el)) new DSStrongPassword(el);
    });
  }
}
