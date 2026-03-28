import { DSUtils } from '../core.js';

/**
 * Toast notification system (imperative API — no base plugin).
 * Usage: DSToast.show({ title: 'Done', message: 'Saved!', variant: 'success' });
 */
export class DSToast {
  static NAME = 'toast';

  static _containers = {};

  static DEFAULTS = {
    position: 'top-right',
    duration: 5000,    // ms, 0 for persistent
    variant: '',       // 'success' | 'danger' | 'warning' | 'info' | ''
    dismissible: true,
  };

  /** Show a toast notification */
  static show(options = {}) {
    const opts = { ...DSToast.DEFAULTS, ...options };

    // Get or create container
    const container = DSToast._getContainer(opts.position);

    // Build toast element
    const toast = document.createElement('div');
    toast.className = `ds-toast${opts.variant ? ` ds-toast-${opts.variant}` : ''}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');

    let html = '<div class="ds-toast-body">';
    if (opts.title) html += `<div class="ds-toast-title">${opts.title}</div>`;
    if (opts.message) html += `<div class="ds-toast-message">${opts.message}</div>`;
    html += '</div>';

    if (opts.dismissible) {
      html += '<button class="ds-toast-close" aria-label="Close">&times;</button>';
    }

    toast.innerHTML = html;
    container.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // Dismiss handler
    const dismiss = () => {
      toast.classList.remove('show');
      toast.classList.add('hiding');
      setTimeout(() => toast.remove(), 200);
    };

    if (opts.dismissible) {
      toast.querySelector('.ds-toast-close').addEventListener('click', dismiss);
    }

    // Auto-dismiss
    if (opts.duration > 0) {
      setTimeout(dismiss, opts.duration);
    }

    return { dismiss, element: toast };
  }

  static _getContainer(position) {
    if (DSToast._containers[position]) return DSToast._containers[position];

    const container = document.createElement('div');
    container.className = `ds-toast-container ds-toast-${position}`;
    document.body.appendChild(container);
    DSToast._containers[position] = container;
    return container;
  }

  /** Convenience methods */
  static success(message, opts = {}) {
    return DSToast.show({ message, variant: 'success', ...opts });
  }

  static error(message, opts = {}) {
    return DSToast.show({ message, variant: 'danger', ...opts });
  }

  static warning(message, opts = {}) {
    return DSToast.show({ message, variant: 'warning', ...opts });
  }

  static info(message, opts = {}) {
    return DSToast.show({ message, variant: 'info', ...opts });
  }
}
