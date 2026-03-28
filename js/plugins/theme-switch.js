import { DSBasePlugin } from '../core.js';

/**
 * Theme presets and their default brand colors
 */
const THEME_PRESETS = {
  default:    'blue',
  harvest:    'amber',
  retro:      'fuchsia',
  ocean:      'cyan',
  autumn:     'yellow',
  moon:       'gray',
  bubblegum:  'pink',
  cashmere:   'mauve',
  olive:      'avocado',
};

export class DSThemeSwitch extends DSBasePlugin {
  static NAME = 'themeSwitch';
  static DATA_KEY = 'dsThemeSwitch';
  static DEFAULTS = {
    storageKey: 'ds-theme',
    presetKey: 'ds-theme-preset',
    brandKey: 'ds-brand',
    defaultTheme: 'system',
    defaultPreset: 'default',
  };

  static PRESETS = THEME_PRESETS;

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._init();
    this._register();
  }

  _init() {
    // Apply stored state on init
    const storedTheme = localStorage.getItem(this.options.storageKey) || this.options.defaultTheme;
    const storedPreset = localStorage.getItem(this.options.presetKey) || this.options.defaultPreset;
    const storedBrand = localStorage.getItem(this.options.brandKey);

    this._applyPreset(storedPreset);
    if (storedBrand) this._applyBrand(storedBrand);
    this._applyTheme(storedTheme);

    // Light/dark toggle (click on root element)
    this.el.addEventListener('click', (e) => {
      // Only toggle if clicking the root element itself, not child buttons
      if (e.target === this.el || e.target.closest('[data-ds-theme-switch]') === this.el) {
        if (e.target.dataset.dsThemeValue || e.target.dataset.dsPresetValue || e.target.dataset.dsBrandValue) return;
        const current = document.documentElement.getAttribute('data-ds-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        this.setTheme(next);
      }
    });

    // Support data-ds-theme-value buttons (light/dark/system)
    this.el.querySelectorAll('[data-ds-theme-value]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.setTheme(btn.dataset.dsThemeValue);
      });
    });

    // Support data-ds-preset-value buttons
    this.el.querySelectorAll('[data-ds-preset-value]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.setPreset(btn.dataset.dsPresetValue);
      });
    });

    // Support data-ds-brand-value buttons
    this.el.querySelectorAll('[data-ds-brand-value]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.setBrand(btn.dataset.dsBrandValue);
      });
    });

    // System preference listener
    this._mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    this._mediaQuery.addEventListener('change', () => {
      if (this.getTheme() === 'system') {
        this._applyTheme('system');
      }
    });
  }

  /* ---- Theme (light/dark/system) ---- */

  setTheme(theme) {
    localStorage.setItem(this.options.storageKey, theme);
    this._applyTheme(theme);
    this._emit('themeChange', { theme });
  }

  getTheme() {
    return localStorage.getItem(this.options.storageKey) || this.options.defaultTheme;
  }

  _applyTheme(theme) {
    let resolved = theme;
    if (theme === 'system') {
      resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-ds-theme', resolved);
    this.el.classList.toggle('active', resolved === 'dark');

    this.el.querySelectorAll('[data-ds-theme-value]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.dsThemeValue === theme);
    });
  }

  /* ---- Preset (theme style) ---- */

  setPreset(preset) {
    localStorage.setItem(this.options.presetKey, preset);
    this._applyPreset(preset);

    // Also set the default brand for this preset
    const brand = THEME_PRESETS[preset] || 'blue';
    this.setBrand(brand);

    this._emit('presetChange', { preset, brand });
  }

  getPreset() {
    return localStorage.getItem(this.options.presetKey) || this.options.defaultPreset;
  }

  _applyPreset(preset) {
    const html = document.documentElement;
    // Remove previous preset
    html.removeAttribute('data-ds-theme-preset');
    if (preset && preset !== 'default') {
      html.setAttribute('data-ds-theme-preset', preset);
    }

    // Update preset buttons
    document.querySelectorAll('[data-ds-preset-value]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.dsPresetValue === preset);
    });
  }

  /* ---- Brand (primary color) ---- */

  setBrand(brand) {
    localStorage.setItem(this.options.brandKey, brand);
    this._applyBrand(brand);
    this._emit('brandChange', { brand });
  }

  getBrand() {
    return localStorage.getItem(this.options.brandKey) || 'blue';
  }

  _applyBrand(brand) {
    if (brand && brand !== 'blue') {
      document.documentElement.setAttribute('data-ds-brand', brand);
    } else {
      document.documentElement.removeAttribute('data-ds-brand');
    }

    document.querySelectorAll('[data-ds-brand-value]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.dsBrandValue === brand);
    });
  }

  /* ---- Reset to defaults ---- */

  reset() {
    localStorage.removeItem(this.options.storageKey);
    localStorage.removeItem(this.options.presetKey);
    localStorage.removeItem(this.options.brandKey);
    this._applyPreset('default');
    this._applyBrand('blue');
    this._applyTheme(this.options.defaultTheme);
    this._emit('reset');
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-theme-switch]').forEach(el => {
      if (!DSThemeSwitch.getInstance(el)) new DSThemeSwitch(el);
    });
  }
}
