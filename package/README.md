# FlipMasonry

A lightweight, animated masonry grid using CSS Grid and FLIP animations. No dependencies, smooth 60fps animations, and tiny footprint.

## Why is it so smooth?

Unlike traditional masonry libraries that use absolute positioning and JavaScript-calculated layouts, FlipMasonry:

- Uses **CSS Grid** for layout - the browser handles column flow natively
- Animates with **transforms only** - GPU-accelerated, no layout thrashing
- Implements **FLIP animation** technique - captures positions before/after changes, then animates the difference
- **Batches DOM reads/writes** - no forced synchronous layouts

## Installation

```bash
npm install flip-masonry
```

## Quick Start

### HTML Structure

```html
<div data-masonry-grid>
  <div data-masonry-cell>
    <div class="masonry-cell__content" data-masonry-content>
      <img src="image1.jpg" alt="" width="400" height="300">
    </div>
  </div>
  <div data-masonry-cell>
    <div class="masonry-cell__content" data-masonry-content>
      <img src="image2.jpg" alt="" width="400" height="500">
    </div>
  </div>
  <!-- more items -->
</div>
```

### CSS (Required)

```css
[data-masonry-grid] {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  /* gap is set via JS options (default: 16px) */
  grid-auto-rows: 1px; /* Important: must be 1px for the masonry trick */
  align-items: start;
}

[data-masonry-cell] {
  overflow: hidden;
}

[data-masonry-cell] img {
  width: 100%;
  display: block;
  height: auto;
}
```

Or import the included CSS:

```js
import 'flip-masonry/css';
```

### JavaScript

```js
import { createMasonry } from 'flip-masonry';

// Simple usage - auto-initializes on DOMContentLoaded
const masonry = createMasonry();

// Or with options
const masonry = createMasonry({
  gridSelector: '[data-masonry-grid]',
  itemSelector: '[data-masonry-cell]',
  contentSelector: '[data-masonry-content]',
  animationDuration: 200,
  animationEasing: 'ease-out'
});
```

### Manual Initialization

```js
import FlipMasonry from 'flip-masonry';

const masonry = new FlipMasonry({
  animationDuration: 300
});

// Initialize when ready
masonry.init('[data-masonry-grid]');

// Or pass an element
masonry.init(document.getElementById('my-grid'));
```

## API

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `gridSelector` | string | `'[data-masonry-grid]'` | Selector for the grid container |
| `itemSelector` | string | `'[data-masonry-cell]'` | Selector for grid items |
| `contentSelector` | string | `'[data-masonry-content]'` | Selector for inner content wrapper |
| `rowHeight` | number | `1` | Base row height (must match `grid-auto-rows`) |
| `gap` | number | `16` | Gap between grid items in pixels |
| `animationDuration` | number | `200` | Animation duration in ms |
| `animationEasing` | string | `'ease-out'` | CSS easing function |
| `resizeDebounce` | number | `50` | Debounce delay for resize events |

### Methods

#### `init(gridElement?)`

Initialize the masonry grid. Can pass a selector string or HTMLElement.

```js
masonry.init(); // Uses gridSelector from options
masonry.init('[data-masonry-grid]'); // Selector
masonry.init(element); // HTMLElement
```

#### `layout(animate?)`

Recalculate layout for all items.

```js
masonry.layout(); // With animation
masonry.layout(false); // Without animation
```

#### `resizeItem(item, animate?)`

Recalculate a single item's size.

```js
masonry.resizeItem(itemElement);
masonry.resizeItem(itemElement, false); // Without animation
```

#### `addItem(item, animate?)`

Add a new item to the grid.

```js
const newItem = document.createElement('div');
newItem.setAttribute('data-masonry-cell', '');
newItem.innerHTML = `
  <div class="masonry-cell__content" data-masonry-content>
    <img src="new-image.jpg" alt="">
  </div>
`;
masonry.addItem(newItem);
```

#### `removeItem(item, animate?)`

Remove an item from the grid.

```js
masonry.removeItem(itemElement);
```

#### `destroy()`

Clean up event listeners and destroy the instance.

```js
masonry.destroy();
```

## How It Works

The masonry effect is achieved through CSS Grid with a clever trick:

1. Set `grid-auto-rows: 1px` - each implicit row is just 1 pixel tall
2. Calculate each item's content height
3. Set `grid-row-end: span N` where N is the content height in pixels

This makes items span exactly as many rows as their pixel height, creating the masonry effect.

For animations, we use the FLIP technique:
1. **F**irst - Record all items' positions before the change
2. **L**ast - Apply the layout change
3. **I**nvert - Use `transform` to move items back to their old positions
4. **P**lay - Animate `transform` back to `translate(0,0)`

This approach is smooth because `transform` is GPU-accelerated and doesn't trigger layout recalculations.

## Browser Support

Works in all modern browsers that support CSS Grid (Chrome, Firefox, Safari, Edge).

## License

MIT
