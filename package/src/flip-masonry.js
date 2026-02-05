/**
 * FlipMasonry - A lightweight, animated masonry grid using CSS Grid and FLIP animations
 * @version 1.0.0
 * @license MIT
 */

/**
 * @typedef {Object} FlipMasonryOptions
 * @property {string} [gridSelector='[data-masonry-grid]'] - Selector for the grid container
 * @property {string} [itemSelector='[data-masonry-cell]'] - Selector for grid items
 * @property {string} [contentSelector='[data-masonry-content]'] - Selector for inner content wrapper
 * @property {number} [rowHeight=1] - Base row height in pixels (should match grid-auto-rows)
 * @property {number} [animationDuration=200] - Animation duration in milliseconds
 * @property {string} [animationEasing='ease-out'] - CSS easing function
 * @property {number} [resizeDebounce=50] - Debounce delay for resize events in ms
 */

/** @type {FlipMasonryOptions} */
const defaultOptions = {
  gridSelector: '[data-masonry-grid]',
  itemSelector: '[data-masonry-cell]',
  contentSelector: '[data-masonry-content]',
  rowHeight: 1,
  animationDuration: 200,
  animationEasing: 'ease-out',
  resizeDebounce: 50
};

/**
 * Creates a new FlipMasonry instance
 */
export class FlipMasonry {
  // Private fields
  #resizeTimeout = null;
  #boundResizeHandler;

  /**
   * @param {FlipMasonryOptions} [options]
   */
  constructor(options = {}) {
    this.options = { ...defaultOptions, ...options };
    this.grid = null;
    this.initialized = false;
    this.#boundResizeHandler = this.#onResize.bind(this);
  }

  /**
   * Initialize the masonry grid
   * @param {HTMLElement|string} [gridElement] - Grid element or selector
   * @returns {FlipMasonry}
   */
  init(gridElement) {
    if (typeof gridElement === 'string') {
      this.grid = document.querySelector(gridElement);
    } else if (gridElement instanceof HTMLElement) {
      this.grid = gridElement;
    } else {
      this.grid = document.querySelector(this.options.gridSelector);
    }

    if (!this.grid) {
      console.warn('FlipMasonry: Grid element not found');
      return this;
    }

    // Set up image load listeners
    this.#setupImageListeners();

    // Set up resize listener
    window.addEventListener('resize', this.#boundResizeHandler);

    // Initial layout (no animation)
    this.layout(false);

    this.initialized = true;
    return this;
  }

  /**
   * Destroy the masonry instance and clean up
   */
  destroy() {
    if (this.#resizeTimeout) {
      clearTimeout(this.#resizeTimeout);
    }
    window.removeEventListener('resize', this.#boundResizeHandler);
    this.initialized = false;
  }

  /**
   * Get positions of all items
   * @returns {Map<HTMLElement, {top: number, left: number}>}
   */
  #getPositions() {
    const positions = new Map();
    const items = this.grid.querySelectorAll(this.options.itemSelector);
    items.forEach(item => {
      const rect = item.getBoundingClientRect();
      positions.set(item, { top: rect.top, left: rect.left });
    });
    return positions;
  }

  /**
   * Animate items from old positions to new positions using FLIP
   * @param {Map<HTMLElement, {top: number, left: number}>} oldPositions
   */
  #animateLayoutChange(oldPositions) {
    const items = this.grid.querySelectorAll(this.options.itemSelector);
    const duration = this.options.animationDuration;
    const easing = this.options.animationEasing;

    items.forEach(item => {
      const oldPos = oldPositions.get(item);
      if (!oldPos) return;

      const newRect = item.getBoundingClientRect();
      const deltaX = oldPos.left - newRect.left;
      const deltaY = oldPos.top - newRect.top;

      if (deltaX === 0 && deltaY === 0) return;

      // Instantly move to old position
      item.style.transition = 'none';
      item.style.transform = `translate(${deltaX}px, ${deltaY}px)`;

      // Force reflow
      item.offsetHeight;

      // Animate to new position
      item.style.transition = `transform ${duration}ms ${easing}`;
      item.style.transform = 'translate(0, 0)';
    });
  }

  /**
   * Calculate and set the row span for a single item
   * @param {HTMLElement} item
   * @returns {number} The calculated row span
   */
  #calculateRowSpan(item) {
    const rowGap = parseInt(window.getComputedStyle(this.grid).getPropertyValue('grid-row-gap')) || 0;
    const content = item.querySelector(this.options.contentSelector);

    if (!content) {
      console.warn('FlipMasonry: Content element not found in item', item);
      return 1;
    }

    const contentHeight = content.getBoundingClientRect().height;
    const rowSpan = Math.ceil((contentHeight + rowGap) / (this.options.rowHeight + rowGap));

    return rowSpan;
  }

  /**
   * Resize a single masonry item
   * @param {HTMLElement} item - The item to resize
   * @param {boolean} [animate=true] - Whether to animate the change
   */
  resizeItem(item, animate = true) {
    const rowSpan = this.#calculateRowSpan(item);

    if (animate) {
      const oldPositions = this.#getPositions();
      item.style.gridRowEnd = `span ${rowSpan}`;
      this.#animateLayoutChange(oldPositions);
    } else {
      item.style.gridRowEnd = `span ${rowSpan}`;
    }
  }

  /**
   * Recalculate and apply layout for all items
   * @param {boolean} [animate=true] - Whether to animate the change
   */
  layout(animate = true) {
    if (!this.grid) return;

    const items = this.grid.querySelectorAll(this.options.itemSelector);

    if (animate) {
      const oldPositions = this.#getPositions();

      items.forEach(item => {
        const rowSpan = this.#calculateRowSpan(item);
        item.style.gridRowEnd = `span ${rowSpan}`;
      });

      this.#animateLayoutChange(oldPositions);
    } else {
      items.forEach(item => {
        const rowSpan = this.#calculateRowSpan(item);
        item.style.gridRowEnd = `span ${rowSpan}`;
      });
    }
  }

  /**
   * Handle window resize with debouncing
   */
  #onResize() {
    clearTimeout(this.#resizeTimeout);
    this.#resizeTimeout = setTimeout(() => {
      this.layout(true);
    }, this.options.resizeDebounce);
  }

  /**
   * Set up load listeners for images
   */
  #setupImageListeners() {
    const images = this.grid.querySelectorAll('img');

    images.forEach(img => {
      if (img.complete) {
        // Image already loaded
        const cell = img.closest(this.options.itemSelector);
        if (cell) this.resizeItem(cell, false);
      } else {
        img.addEventListener('load', () => {
          const cell = img.closest(this.options.itemSelector);
          if (cell) this.resizeItem(cell, true);
        });
      }
    });
  }

  /**
   * Add a new item to the grid
   * @param {HTMLElement} item - The item element to add
   * @param {boolean} [animate=true] - Whether to animate
   */
  addItem(item, animate = true) {
    if (!this.grid) return;

    this.grid.appendChild(item);

    // Set up image listeners for the new item
    const images = item.querySelectorAll('img');
    images.forEach(img => {
      if (!img.complete) {
        img.addEventListener('load', () => {
          this.resizeItem(item, true);
        });
      }
    });

    this.resizeItem(item, animate);
  }

  /**
   * Remove an item from the grid
   * @param {HTMLElement} item - The item element to remove
   * @param {boolean} [animate=true] - Whether to animate remaining items
   */
  removeItem(item, animate = true) {
    if (!this.grid || !item.parentNode) return;

    if (animate) {
      const oldPositions = this.#getPositions();
      item.remove();
      this.#animateLayoutChange(oldPositions);
    } else {
      item.remove();
    }
  }
}

/**
 * Create and initialize a FlipMasonry instance
 * @param {FlipMasonryOptions} [options]
 * @returns {FlipMasonry}
 */
export function createMasonry(options) {
  const instance = new FlipMasonry(options);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => instance.init());
  } else {
    instance.init();
  }

  return instance;
}

export default FlipMasonry;