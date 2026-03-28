import { DSBasePlugin, DSKeyboard } from '../core.js';

export class DSDropdown extends DSBasePlugin {
  static NAME = 'dropdown';
  static DATA_KEY = 'dsDropdown';
  static DEFAULTS = {
    trigger: 'click',       // 'click' | 'hover' | 'contextmenu'
    autoClose: 'true',      // 'true' | 'inside' | 'outside' | 'false'
    placement: 'bottom-start',
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._toggle = null;
    this._menu = null;
    this._isOpen = false;
    this._init();
    this._register();
  }

  _init() {
    // Read trigger from CSS custom property or data attribute
    const cssTrigger = this._getCSSProperty('--trigger');
    if (cssTrigger) this.options.trigger = cssTrigger;

    const cssAutoClose = this._getCSSProperty('--auto-close');
    if (cssAutoClose) this.options.autoClose = cssAutoClose;

    this._toggle = this.el.querySelector('.ds-dropdown-toggle');
    this._menu = this.el.querySelector('.ds-dropdown-menu');
    if (!this._toggle || !this._menu) return;

    // ARIA
    this._toggle.setAttribute('aria-haspopup', 'true');
    this._toggle.setAttribute('aria-expanded', 'false');
    this._menu.setAttribute('role', 'menu');
    this._menu.querySelectorAll('.ds-dropdown-item').forEach(item => {
      item.setAttribute('role', 'menuitem');
      item.setAttribute('tabindex', '-1');
    });

    // Event binding
    if (this.options.trigger === 'click' || this.options.trigger === 'contextmenu') {
      this._toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggle();
      });
    }

    if (this.options.trigger === 'hover') {
      this.el.addEventListener('mouseenter', () => this.open());
      this.el.addEventListener('mouseleave', () => this.close());
    }

    if (this.options.trigger === 'contextmenu') {
      this.el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        this.open();
      });
    }

    // Close on outside click
    this._outsideClickHandler = (e) => {
      if (!this._isOpen) return;
      const autoClose = this.options.autoClose;
      if (autoClose === 'false') return;

      const clickedInside = this.el.contains(e.target);
      const clickedMenu = this._menu.contains(e.target);

      if (autoClose === 'true' && !clickedInside) this.close();
      if (autoClose === 'inside' && clickedMenu) this.close();
      if (autoClose === 'outside' && !clickedInside) this.close();
      if (autoClose === 'true' && clickedMenu) this.close();
    };
    document.addEventListener('click', this._outsideClickHandler);

    // Close on Escape
    this._keyHandler = (e) => {
      if (!this._isOpen) return;
      if (e.key === DSKeyboard.KEYS.ESCAPE) {
        this.close();
        this._toggle.focus();
      }
      // Arrow nav within menu
      if (e.key === DSKeyboard.KEYS.ARROW_DOWN || e.key === DSKeyboard.KEYS.ARROW_UP) {
        e.preventDefault();
        const items = Array.from(this._menu.querySelectorAll('.ds-dropdown-item:not(.disabled):not([disabled])'));
        const currentIdx = items.indexOf(document.activeElement);
        DSKeyboard.handleArrowNav(e, items, currentIdx);
      }
    };
    this.el.addEventListener('keydown', this._keyHandler);

    // Open on arrow down from toggle
    this._toggle.addEventListener('keydown', (e) => {
      if (e.key === DSKeyboard.KEYS.ARROW_DOWN) {
        e.preventDefault();
        this.open();
        const firstItem = this._menu.querySelector('.ds-dropdown-item:not(.disabled)');
        firstItem?.focus();
      }
    });
  }

  toggle() {
    this._isOpen ? this.close() : this.open();
  }

  open() {
    if (this._isOpen) return;
    this._emit('beforeOpen');

    // Close other dropdowns
    (window.$dsdropdownCollection || []).forEach(({ element: inst }) => {
      if (inst !== this && inst._isOpen) inst.close();
    });

    this.el.classList.add('open');
    this._toggle.setAttribute('aria-expanded', 'true');
    this._isOpen = true;
    this._emit('open');
  }

  close() {
    if (!this._isOpen) return;
    this._emit('beforeClose');
    this.el.classList.remove('open');
    this._toggle.setAttribute('aria-expanded', 'false');
    this._isOpen = false;
    this._emit('close');
  }

  destroy() {
    document.removeEventListener('click', this._outsideClickHandler);
    this.el.removeEventListener('keydown', this._keyHandler);
    super.destroy();
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-dropdown]').forEach(el => {
      if (!DSDropdown.getInstance(el)) new DSDropdown(el);
    });
  }
}
