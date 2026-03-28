import { DSBasePlugin } from '../core.js';

export class DSCarousel extends DSBasePlugin {
  static NAME = 'carousel';
  static DATA_KEY = 'dsCarousel';
  static DEFAULTS = {
    autoplay: false,
    interval: 5000,
    loop: true,
    draggable: true,
  };

  constructor(el, options = {}) {
    super(el, options);
    if (!this.el) return;
    this._inner = null;
    this._slides = [];
    this._current = 0;
    this._autoplayTimer = null;
    this._init();
    this._register();
  }

  _init() {
    this._inner = this.el.querySelector('.ds-carousel-inner');
    this._slides = Array.from(this.el.querySelectorAll('.ds-carousel-slide'));
    if (!this._inner || !this._slides.length) return;

    // Controls
    const prev = this.el.querySelector('.ds-carousel-prev');
    const next = this.el.querySelector('.ds-carousel-next');
    prev?.addEventListener('click', () => this.prev());
    next?.addEventListener('click', () => this.next());

    // Dots
    this._dots = Array.from(this.el.querySelectorAll('.ds-carousel-dot'));
    this._dots.forEach((dot, i) => {
      dot.addEventListener('click', () => this.goTo(i));
    });

    // Drag support
    if (this.options.draggable) {
      this._initDrag();
    }

    // Autoplay
    if (this.options.autoplay) {
      this._startAutoplay();
      this.el.addEventListener('mouseenter', () => this._stopAutoplay());
      this.el.addEventListener('mouseleave', () => this._startAutoplay());
    }

    // Keyboard
    this.el.setAttribute('tabindex', '0');
    this.el.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); this.prev(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); this.next(); }
    });

    this._updateUI();
  }

  _initDrag() {
    let startX = 0, diff = 0, dragging = false;

    const onStart = (e) => {
      dragging = true;
      startX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
      this._inner.style.transition = 'none';
      this.el.classList.add('dragging');
    };

    const onMove = (e) => {
      if (!dragging) return;
      const x = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
      diff = x - startX;
      const offset = -(this._current * 100) + (diff / this.el.offsetWidth) * 100;
      this._inner.style.transform = `translateX(${offset}%)`;
    };

    const onEnd = () => {
      if (!dragging) return;
      dragging = false;
      this.el.classList.remove('dragging');
      this._inner.style.transition = '';
      const threshold = this.el.offsetWidth * 0.2;
      if (diff < -threshold) this.next();
      else if (diff > threshold) this.prev();
      else this._updateUI();
      diff = 0;
    };

    this._inner.addEventListener('mousedown', onStart);
    this._inner.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('mouseup', onEnd);
    window.addEventListener('touchend', onEnd);
  }

  goTo(index) {
    if (index < 0) index = this.options.loop ? this._slides.length - 1 : 0;
    if (index >= this._slides.length) index = this.options.loop ? 0 : this._slides.length - 1;

    const prev = this._current;
    this._current = index;
    this._updateUI();
    this._emit('change', { from: prev, to: index });
  }

  next() { this.goTo(this._current + 1); }
  prev() { this.goTo(this._current - 1); }

  _updateUI() {
    this._inner.style.transform = `translateX(-${this._current * 100}%)`;

    // Update dots
    this._dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === this._current);
    });

    // Update slides
    this._slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === this._current);
    });

    // Disable prev/next at bounds if no loop
    if (!this.options.loop) {
      const prev = this.el.querySelector('.ds-carousel-prev');
      const next = this.el.querySelector('.ds-carousel-next');
      if (prev) prev.disabled = this._current === 0;
      if (next) next.disabled = this._current === this._slides.length - 1;
    }
  }

  _startAutoplay() {
    this._stopAutoplay();
    this._autoplayTimer = setInterval(() => this.next(), this.options.interval);
  }

  _stopAutoplay() {
    if (this._autoplayTimer) {
      clearInterval(this._autoplayTimer);
      this._autoplayTimer = null;
    }
  }

  destroy() {
    this._stopAutoplay();
    super.destroy();
  }

  static autoInit() {
    document.querySelectorAll('[data-ds-carousel]').forEach(el => {
      if (!DSCarousel.getInstance(el)) new DSCarousel(el);
    });
  }
}
