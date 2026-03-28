import { DSBasePlugin } from '../core.js';

export class DSPinInput extends DSBasePlugin {
  static NAME = 'pinInput';
  static DATA_KEY = 'dsPinInput';
  static DEFAULTS = {
    length: 6,
    mask: false,
    placeholder: '',
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._inputs = [];
    this._init();
    this._register();
  }

  _init() {
    this._inputs = Array.from(this.el.querySelectorAll('input'));

    this._inputs.forEach((input, i) => {
      input.setAttribute('maxlength', '1');
      input.setAttribute('autocomplete', 'off');
      if (this.options.mask) input.type = 'password';
      if (this.options.placeholder) input.placeholder = this.options.placeholder;

      input.addEventListener('input', (e) => {
        const val = e.target.value;
        if (val && i < this._inputs.length - 1) {
          this._inputs[i + 1].focus();
        }
        this._checkComplete();
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !input.value && i > 0) {
          this._inputs[i - 1].focus();
          this._inputs[i - 1].value = '';
        }
        if (e.key === 'ArrowLeft' && i > 0) {
          e.preventDefault();
          this._inputs[i - 1].focus();
        }
        if (e.key === 'ArrowRight' && i < this._inputs.length - 1) {
          e.preventDefault();
          this._inputs[i + 1].focus();
        }
      });

      input.addEventListener('paste', (e) => {
        e.preventDefault();
        const data = (e.clipboardData || window.clipboardData).getData('text').slice(0, this._inputs.length);
        data.split('').forEach((char, idx) => {
          if (this._inputs[idx]) {
            this._inputs[idx].value = char;
          }
        });
        const focusIdx = Math.min(data.length, this._inputs.length - 1);
        this._inputs[focusIdx].focus();
        this._checkComplete();
      });

      input.addEventListener('focus', () => input.select());
    });
  }

  _checkComplete() {
    const value = this.getValue();
    if (value.length === this._inputs.length) {
      this._emit('complete', { value });
    }
    this._emit('change', { value });
  }

  getValue() {
    return this._inputs.map(i => i.value).join('');
  }

  setValue(val) {
    val.split('').forEach((char, i) => {
      if (this._inputs[i]) this._inputs[i].value = char;
    });
  }

  clear() {
    this._inputs.forEach(i => { i.value = ''; });
    this._inputs[0]?.focus();
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-pin-input]').forEach(el => {
      if (!DSPinInput.getInstance(el)) new DSPinInput(el);
    });
  }
}
