import { DSBasePlugin, DSUtils } from '../core.js';

export class DSCollapse extends DSBasePlugin {
  static NAME = 'collapse';
  static DATA_KEY = 'dsCollapse';
  static DEFAULTS = {};

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._target = null;
    this._isOpen = false;
    this._init();
    this._register();
  }

  _init() {
    const targetSel = this.el.dataset.dsCollapseTarget || this.el.getAttribute('href');
    this._target = targetSel ? document.querySelector(targetSel) : null;
    if (!this._target) return;

    this._isOpen = !this._target.classList.contains('ds-hidden') && this._target.offsetHeight > 0;

    // ARIA
    const targetId = this._target.id || (this._target.id = DSUtils.uniqueId('collapse'));
    this.el.setAttribute('aria-controls', targetId);
    this.el.setAttribute('aria-expanded', String(this._isOpen));

    // Initialize height
    if (!this._isOpen) {
      this._target.style.height = '0px';
      this._target.style.overflow = 'hidden';
    }

    this.el.addEventListener('click', (e) => {
      e.preventDefault();
      this.toggle();
    });
  }

  toggle() {
    this._isOpen ? this.hide() : this.show();
  }

  show() {
    if (this._isOpen || !this._target) return;
    this._emit('beforeShow');

    this._target.classList.remove('ds-hidden');
    this._target.style.overflow = 'hidden';
    const height = this._target.scrollHeight;

    this._target.style.height = '0px';
    this._target.offsetHeight; // reflow
    this._target.style.transition = 'height 300ms cubic-bezier(0.4, 0, 0.2, 1)';
    this._target.style.height = height + 'px';

    const onEnd = () => {
      this._target.removeEventListener('transitionend', onEnd);
      this._target.style.transition = '';
      this._target.style.height = '';
      this._target.style.overflow = '';
      this._isOpen = true;
      this.el.setAttribute('aria-expanded', 'true');
      this._emit('show');
    };
    this._target.addEventListener('transitionend', onEnd, { once: true });
  }

  hide() {
    if (!this._isOpen || !this._target) return;
    this._emit('beforeHide');

    this._target.style.height = this._target.scrollHeight + 'px';
    this._target.style.overflow = 'hidden';
    this._target.offsetHeight; // reflow
    this._target.style.transition = 'height 300ms cubic-bezier(0.4, 0, 0.2, 1)';
    this._target.style.height = '0px';

    const onEnd = () => {
      this._target.removeEventListener('transitionend', onEnd);
      this._target.style.transition = '';
      this._isOpen = false;
      this.el.setAttribute('aria-expanded', 'false');
      this._emit('hide');
    };
    this._target.addEventListener('transitionend', onEnd, { once: true });
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-collapse-target]').forEach(el => {
      if (!DSCollapse.getInstance(el)) new DSCollapse(el);
    });
  }
}
