import { DSBasePlugin } from '../core.js';

export class DSStepper extends DSBasePlugin {
  static NAME = 'stepper';
  static DATA_KEY = 'dsStepper';
  static DEFAULTS = {};

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._items = [];
    this._contents = [];
    this._current = 0;
    this._init();
    this._register();
  }

  _init() {
    this._items = Array.from(this.el.querySelectorAll('.ds-stepper-item'));
    this._contents = Array.from(this.el.querySelectorAll('.ds-stepper-content-item'));

    // Find initial active
    const activeIdx = this._items.findIndex(i => i.classList.contains('active'));
    if (activeIdx >= 0) this._current = activeIdx;

    // Bind next/prev buttons
    this.el.querySelectorAll('[data-ds-stepper-next]').forEach(btn => {
      btn.addEventListener('click', () => this.next());
    });
    this.el.querySelectorAll('[data-ds-stepper-prev]').forEach(btn => {
      btn.addEventListener('click', () => this.prev());
    });
    this.el.querySelectorAll('[data-ds-stepper-finish]').forEach(btn => {
      btn.addEventListener('click', () => this.finish());
    });

    this._updateUI();
  }

  goTo(index) {
    if (index < 0 || index >= this._items.length) return;

    const prevIdx = this._current;
    this._emit('beforeChange', { from: prevIdx, to: index });
    this._current = index;
    this._updateUI();
    this._emit('change', { from: prevIdx, to: index });
  }

  next() { this.goTo(this._current + 1); }
  prev() { this.goTo(this._current - 1); }

  finish() {
    this._items.forEach(item => {
      item.classList.remove('active');
      item.classList.add('completed');
    });
    this._emit('finish');
  }

  _updateUI() {
    this._items.forEach((item, i) => {
      item.classList.remove('active', 'completed');
      if (i < this._current) item.classList.add('completed');
      if (i === this._current) item.classList.add('active');
    });

    this._contents.forEach((content, i) => {
      content.style.display = i === this._current ? '' : 'none';
    });
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-stepper]').forEach(el => {
      if (!DSStepper.getInstance(el)) new DSStepper(el);
    });
  }
}
