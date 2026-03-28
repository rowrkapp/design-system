import { DSBasePlugin } from '../core.js';

export class DSInputNumber extends DSBasePlugin {
  static NAME = 'inputNumber';
  static DATA_KEY = 'dsInputNumber';
  static DEFAULTS = {
    min: -Infinity,
    max: Infinity,
    step: 1,
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._input = null;
    this._init();
    this._register();
  }

  _init() {
    this._input = this.el.querySelector('input[type="number"], input[data-ds-input-number-input]');
    const decBtn = this.el.querySelector('[data-ds-input-number-decrement]');
    const incBtn = this.el.querySelector('[data-ds-input-number-increment]');

    if (!this._input) return;

    // Read min/max/step from input attributes
    if (this._input.min !== '') this.options.min = Number(this._input.min);
    if (this._input.max !== '') this.options.max = Number(this._input.max);
    if (this._input.step !== '') this.options.step = Number(this._input.step);

    decBtn?.addEventListener('click', () => this.decrement());
    incBtn?.addEventListener('click', () => this.increment());

    this._input.addEventListener('change', () => this._clamp());
  }

  get value() {
    return Number(this._input?.value) || 0;
  }

  set value(val) {
    if (!this._input) return;
    val = Math.min(this.options.max, Math.max(this.options.min, val));
    this._input.value = val;
    this._emit('change', { value: val });
  }

  increment() {
    this.value = this.value + this.options.step;
  }

  decrement() {
    this.value = this.value - this.options.step;
  }

  _clamp() {
    this.value = this.value; // Setter will clamp
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-input-number]').forEach(el => {
      if (!DSInputNumber.getInstance(el)) new DSInputNumber(el);
    });
  }
}
