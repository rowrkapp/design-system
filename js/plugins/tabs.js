import { DSBasePlugin, DSKeyboard } from '../core.js';

export class DSTabs extends DSBasePlugin {
  static NAME = 'tabs';
  static DATA_KEY = 'dsTabs';
  static DEFAULTS = {};

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._tabs = [];
    this._panels = [];
    this._init();
    this._register();
  }

  _init() {
    this._tabs = Array.from(this.el.querySelectorAll('[data-ds-tab]'));
    this._tabs.forEach(tab => {
      const targetSel = tab.dataset.dsTab;
      const panel = targetSel ? document.querySelector(targetSel) : null;
      if (panel) this._panels.push(panel);

      // ARIA
      tab.setAttribute('role', 'tab');
      tab.setAttribute('tabindex', tab.classList.contains('active') ? '0' : '-1');
      if (panel) {
        tab.setAttribute('aria-controls', panel.id);
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id);
      }

      tab.addEventListener('click', (e) => {
        e.preventDefault();
        this.select(tab);
      });
    });

    // Keyboard navigation
    this.el.setAttribute('role', 'tablist');
    this.el.addEventListener('keydown', (e) => {
      const orientation = this.el.classList.contains('ds-tabs-vertical') ? 'vertical' : 'horizontal';
      const currentIdx = this._tabs.indexOf(document.activeElement);
      if (currentIdx === -1) return;

      const newIdx = DSKeyboard.handleArrowNav(e, this._tabs, currentIdx, { orientation });
      if (newIdx !== currentIdx) {
        this.select(this._tabs[newIdx]);
      }

      if (e.key === DSKeyboard.KEYS.ENTER || e.key === DSKeyboard.KEYS.SPACE) {
        e.preventDefault();
        this.select(document.activeElement);
      }
    });
  }

  select(tab) {
    if (typeof tab === 'number') tab = this._tabs[tab];
    if (typeof tab === 'string') tab = this.el.querySelector(tab);
    if (!tab || tab.classList.contains('disabled')) return;

    const prevTab = this._tabs.find(t => t.classList.contains('active'));
    if (prevTab === tab) return;

    this._emit('beforeChange', { prevTab, nextTab: tab });

    // Deactivate all
    this._tabs.forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
      t.setAttribute('tabindex', '-1');
    });

    // Hide all panels
    this._panels.forEach(p => p.classList.remove('active'));

    // Activate selected
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    tab.setAttribute('tabindex', '0');
    tab.focus();

    const targetSel = tab.dataset.dsTab;
    const panel = targetSel ? document.querySelector(targetSel) : null;
    if (panel) panel.classList.add('active');

    this._emit('change', { prevTab, tab, panel });
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-tabs]').forEach(el => {
      if (!DSTabs.getInstance(el)) new DSTabs(el);
    });
  }
}
