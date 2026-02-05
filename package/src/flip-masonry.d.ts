/**
 * FlipMasonry - A lightweight, animated masonry grid using CSS Grid and FLIP animations
 */

export interface FlipMasonryOptions {
  /** Selector for the grid container (default: '[data-masonry-grid]') */
  gridSelector?: string;
  /** Selector for grid items (default: '[data-masonry-cell]') */
  itemSelector?: string;
  /** Selector for inner content wrapper (default: '[data-masonry-content]') */
  contentSelector?: string;
  /** Base row height in pixels - should match grid-auto-rows (default: 1) */
  rowHeight?: number;
  /** Animation duration in milliseconds (default: 200) */
  animationDuration?: number;
  /** CSS easing function (default: 'ease-out') */
  animationEasing?: string;
  /** Debounce delay for resize events in ms (default: 50) */
  resizeDebounce?: number;
}

export declare class FlipMasonry {
  /** Configuration options */
  options: Required<FlipMasonryOptions>;
  /** The grid container element */
  grid: HTMLElement | null;
  /** Whether the instance has been initialized */
  initialized: boolean;

  /**
   * Creates a new FlipMasonry instance
   * @param options - Configuration options
   */
  constructor(options?: FlipMasonryOptions);

  /**
   * Initialize the masonry grid
   * @param gridElement - Grid element or selector (optional, uses gridSelector from options if not provided)
   * @returns The FlipMasonry instance for chaining
   */
  init(gridElement?: HTMLElement | string): this;

  /**
   * Destroy the masonry instance and clean up event listeners
   */
  destroy(): void;

  /**
   * Resize a single masonry item
   * @param item - The item element to resize
   * @param animate - Whether to animate the change (default: true)
   */
  resizeItem(item: HTMLElement, animate?: boolean): void;

  /**
   * Recalculate and apply layout for all items
   * @param animate - Whether to animate the change (default: true)
   */
  layout(animate?: boolean): void;

  /**
   * Add a new item to the grid
   * @param item - The item element to add
   * @param animate - Whether to animate (default: true)
   */
  addItem(item: HTMLElement, animate?: boolean): void;

  /**
   * Remove an item from the grid
   * @param item - The item element to remove
   * @param animate - Whether to animate remaining items (default: true)
   */
  removeItem(item: HTMLElement, animate?: boolean): void;
}

/**
 * Create and initialize a FlipMasonry instance
 * @param options - Configuration options
 * @returns Initialized FlipMasonry instance
 */
export declare function createMasonry(options?: FlipMasonryOptions): FlipMasonry;

export default FlipMasonry;
