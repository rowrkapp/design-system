/* ============================================================
   Design System — Plugin Core
   Base class, utilities, auto-init, event system
   ============================================================ */

/**
 * Base plugin class. All interactive components extend this.
 */
export class DSBasePlugin {
  constructor(el, options = {}) {
    this.el = typeof el === 'string' ? document.querySelector(el) : el;
    if (!this.el) return;
    this.options = { ...this.constructor.DEFAULTS, ...this._parseDataOptions(), ...options };
    this._events = {};
  }

  /** Parse data attributes into options object */
  _parseDataOptions() {
    const prefix = this.constructor.DATA_KEY;
    if (!prefix || !this.el.dataset) return {};
    const opts = {};
    for (const [key, value] of Object.entries(this.el.dataset)) {
      if (key.startsWith(prefix)) {
        const optKey = key.slice(prefix.length);
        const camelKey = optKey.charAt(0).toLowerCase() + optKey.slice(1);
        opts[camelKey] = this._castValue(value);
      }
    }
    return opts;
  }

  _castValue(val) {
    if (val === 'true') return true;
    if (val === 'false') return false;
    if (val === 'null') return null;
    if (!isNaN(val) && val !== '') return Number(val);
    try { return JSON.parse(val); } catch { return val; }
  }

  /** Read a CSS custom property value from the element */
  _getCSSProperty(name) {
    return getComputedStyle(this.el).getPropertyValue(name).trim();
  }

  /** Register an event callback */
  on(event, callback) {
    if (!this._events[event]) this._events[event] = [];
    this._events[event].push(callback);
    return this;
  }

  /** Remove event callback */
  off(event, callback) {
    if (!this._events[event]) return this;
    if (callback) {
      this._events[event] = this._events[event].filter(cb => cb !== callback);
    } else {
      delete this._events[event];
    }
    return this;
  }

  /** Emit event to registered callbacks and dispatch DOM CustomEvent */
  _emit(event, detail = {}) {
    (this._events[event] || []).forEach(cb => cb(detail));
    this.el.dispatchEvent(new CustomEvent(`ds:${event}`, { detail, bubbles: true }));
  }

  /** Destroy the plugin instance */
  destroy() {
    this._events = {};
    const key = this.constructor.NAME;
    if (key && this.el._dsPlugins) {
      delete this.el._dsPlugins[key];
    }
  }

  /** Store plugin reference on element */
  _register() {
    if (!this.el._dsPlugins) this.el._dsPlugins = {};
    this.el._dsPlugins[this.constructor.NAME] = this;

    // Global collection
    const collectionKey = `$ds${this.constructor.NAME}Collection`;
    if (!window[collectionKey]) window[collectionKey] = [];
    window[collectionKey].push({ id: this.el.id, element: this });
  }

  /** Get plugin instance from element */
  static getInstance(el) {
    el = typeof el === 'string' ? document.querySelector(el) : el;
    return el?._dsPlugins?.[this.NAME] || null;
  }
}

/**
 * Plugin registry and auto-initialization system
 */
export const DSPluginRegistry = {
  _plugins: {},

  /** Register a plugin class */
  register(PluginClass) {
    this._plugins[PluginClass.NAME] = PluginClass;
  },

  /** Auto-initialize all registered plugins (or specific ones) */
  autoInit(keys = null) {
    const toInit = keys
      ? (Array.isArray(keys) ? keys : [keys]).map(k => this._plugins[k]).filter(Boolean)
      : Object.values(this._plugins);

    for (const Plugin of toInit) {
      if (typeof Plugin.autoInit === 'function') {
        Plugin.autoInit();
      }
    }
  },

  /** Clean all global collections */
  cleanCollections(keys = null) {
    const toClean = keys
      ? (Array.isArray(keys) ? keys : [keys])
      : Object.keys(this._plugins);

    for (const key of toClean) {
      const collectionKey = `$ds${key}Collection`;
      if (window[collectionKey]) window[collectionKey] = [];
    }
  },

  /** Get a plugin class by name */
  get(name) {
    return this._plugins[name] || null;
  }
};

/**
 * Utility helpers
 */
export const DSUtils = {
  /** Generate unique IDs */
  _idCounter: 0,
  uniqueId(prefix = 'ds') {
    return `${prefix}-${++this._idCounter}-${Math.random().toString(36).slice(2, 7)}`;
  },

  /** Debounce function */
  debounce(fn, delay = 150) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  /** Throttle function */
  throttle(fn, limit = 100) {
    let inThrottle = false;
    return (...args) => {
      if (!inThrottle) {
        fn(...args);
        inThrottle = true;
        setTimeout(() => { inThrottle = false; }, limit);
      }
    };
  },

  /** Animate height (expand/collapse) */
  animateHeight(el, from, to, duration = 300) {
    return new Promise(resolve => {
      el.style.overflow = 'hidden';
      el.style.height = `${from}px`;
      el.offsetHeight; // force reflow
      el.style.transition = `height ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
      el.style.height = `${to}px`;
      const onEnd = () => {
        el.removeEventListener('transitionend', onEnd);
        el.style.transition = '';
        el.style.overflow = '';
        if (to === 0) {
          el.style.height = '0px';
        } else {
          el.style.height = '';
        }
        resolve();
      };
      el.addEventListener('transitionend', onEnd, { once: true });
      // Fallback in case transitionend doesn't fire
      setTimeout(onEnd, duration + 50);
    });
  },

  /** Get the natural scroll height of element */
  getScrollHeight(el) {
    el.style.height = 'auto';
    el.style.visibility = 'hidden';
    el.style.display = 'block';
    const h = el.scrollHeight;
    el.style.visibility = '';
    el.style.display = '';
    el.style.height = '';
    return h;
  },

  /** Wait for next frame */
  nextFrame() {
    return new Promise(resolve => requestAnimationFrame(resolve));
  },

  /** Check if element matches or is inside a selector */
  closest(el, selector) {
    return el.closest(selector);
  },

  /** Set focus trap within an element */
  trapFocus(container) {
    const focusable = container.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    const handler = (e) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };

    container.addEventListener('keydown', handler);
    return () => container.removeEventListener('keydown', handler);
  }
};

/**
 * Keyboard navigation helper
 */
export const DSKeyboard = {
  KEYS: {
    ENTER: 'Enter',
    SPACE: ' ',
    ESCAPE: 'Escape',
    ARROW_UP: 'ArrowUp',
    ARROW_DOWN: 'ArrowDown',
    ARROW_LEFT: 'ArrowLeft',
    ARROW_RIGHT: 'ArrowRight',
    HOME: 'Home',
    END: 'End',
    TAB: 'Tab',
  },

  /** Navigate through a list of items with arrow keys */
  handleArrowNav(e, items, currentIndex, options = {}) {
    const { loop = true, orientation = 'vertical' } = options;
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';

    let newIndex = currentIndex;
    if (e.key === prevKey) {
      e.preventDefault();
      newIndex = currentIndex - 1;
      if (newIndex < 0) newIndex = loop ? items.length - 1 : 0;
    } else if (e.key === nextKey) {
      e.preventDefault();
      newIndex = currentIndex + 1;
      if (newIndex >= items.length) newIndex = loop ? 0 : items.length - 1;
    } else if (e.key === 'Home') {
      e.preventDefault();
      newIndex = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      newIndex = items.length - 1;
    }

    if (newIndex !== currentIndex && items[newIndex]) {
      items[newIndex].focus();
    }
    return newIndex;
  }
};
