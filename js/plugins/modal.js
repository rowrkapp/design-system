import { DSBasePlugin, DSUtils } from '../core.js';

export class DSModal extends DSBasePlugin {
  static NAME = 'modal';
  static DATA_KEY = 'dsModal';
  static DEFAULTS = {
    backdrop: true,
    keyboard: true,
    focus: true,
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._backdrop = null;
    this._isOpen = false;
    this._releaseFocusTrap = null;
    this._init();
    this._register();
  }

  _init() {
    // Bind triggers that point to this modal
    const id = this.el.id;
    if (id) {
      document.querySelectorAll(`[data-ds-modal-target="#${id}"]`).forEach(trigger => {
        trigger.addEventListener('click', (e) => {
          e.preventDefault();
          this.open();
        });
      });
    }

    // Close button inside modal
    this.el.querySelectorAll('[data-ds-modal-close]').forEach(btn => {
      btn.addEventListener('click', () => this.close());
    });

    // Backdrop click
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el && this.options.backdrop) {
        this.close();
      }
    });

    // Keyboard
    this._keyHandler = (e) => {
      if (e.key === 'Escape' && this._isOpen && this.options.keyboard) {
        this.close();
      }
    };
  }

  open() {
    if (this._isOpen) return;
    this._emit('beforeOpen');

    // Create backdrop
    if (this.options.backdrop) {
      this._backdrop = document.createElement('div');
      this._backdrop.className = 'ds-overlay-backdrop';
      document.body.appendChild(this._backdrop);
      requestAnimationFrame(() => this._backdrop.classList.add('open'));
    }

    // Show modal
    this.el.classList.add('open');
    document.body.classList.add('ds-overlay-open');
    this._isOpen = true;

    // Focus trap
    if (this.options.focus) {
      this._releaseFocusTrap = DSUtils.trapFocus(this.el);
      const firstFocusable = this.el.querySelector(
        'button, [href], input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }

    document.addEventListener('keydown', this._keyHandler);
    this._emit('open');
  }

  close() {
    if (!this._isOpen) return;
    this._emit('beforeClose');

    this.el.classList.remove('open');

    if (this._backdrop) {
      this._backdrop.classList.remove('open');
      setTimeout(() => {
        this._backdrop?.remove();
        this._backdrop = null;
      }, 200);
    }

    document.body.classList.remove('ds-overlay-open');
    this._isOpen = false;

    if (this._releaseFocusTrap) {
      this._releaseFocusTrap();
      this._releaseFocusTrap = null;
    }

    document.removeEventListener('keydown', this._keyHandler);
    this._emit('close');
  }

  toggle() {
    this._isOpen ? this.close() : this.open();
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-modal]').forEach(el => {
      if (!DSModal.getInstance(el)) new DSModal(el);
    });
  }
}

/**
 * Offcanvas (Side drawer)
 */
export class DSOffcanvas extends DSBasePlugin {
  static NAME = 'offcanvas';
  static DATA_KEY = 'dsOffcanvas';
  static DEFAULTS = {
    backdrop: true,
    keyboard: true,
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._backdrop = null;
    this._isOpen = false;
    this._init();
    this._register();
  }

  _init() {
    const id = this.el.id;
    if (id) {
      document.querySelectorAll(`[data-ds-offcanvas-target="#${id}"]`).forEach(trigger => {
        trigger.addEventListener('click', (e) => {
          e.preventDefault();
          this.toggle();
        });
      });
    }

    this.el.querySelectorAll('[data-ds-offcanvas-close]').forEach(btn => {
      btn.addEventListener('click', () => this.close());
    });

    this._keyHandler = (e) => {
      if (e.key === 'Escape' && this._isOpen && this.options.keyboard) {
        this.close();
      }
    };
  }

  open() {
    if (this._isOpen) return;
    this._emit('beforeOpen');

    if (this.options.backdrop) {
      this._backdrop = document.createElement('div');
      this._backdrop.className = 'ds-overlay-backdrop';
      this._backdrop.addEventListener('click', () => this.close());
      document.body.appendChild(this._backdrop);
      requestAnimationFrame(() => this._backdrop.classList.add('open'));
    }

    this.el.classList.add('open');
    document.body.classList.add('ds-overlay-open');
    this._isOpen = true;
    document.addEventListener('keydown', this._keyHandler);
    this._emit('open');
  }

  close() {
    if (!this._isOpen) return;
    this._emit('beforeClose');

    this.el.classList.remove('open');
    if (this._backdrop) {
      this._backdrop.classList.remove('open');
      setTimeout(() => {
        this._backdrop?.remove();
        this._backdrop = null;
      }, 200);
    }

    document.body.classList.remove('ds-overlay-open');
    this._isOpen = false;
    document.removeEventListener('keydown', this._keyHandler);
    this._emit('close');
  }

  toggle() {
    this._isOpen ? this.close() : this.open();
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-offcanvas]').forEach(el => {
      if (!DSOffcanvas.getInstance(el)) new DSOffcanvas(el);
    });
  }
}
