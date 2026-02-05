import './style.css'

// FlipMasonry Library
const defaultOptions = {
  gridSelector: '[data-masonry-grid]',
  itemSelector: '[data-masonry-cell]',
  contentSelector: '[data-masonry-content]',
  rowHeight: 1,
  animationDuration: 200,
  animationEasing: 'ease-out',
  resizeDebounce: 50
}

class FlipMasonry {
  #resizeTimeout = null
  #boundResizeHandler

  constructor(options = {}) {
    this.options = { ...defaultOptions, ...options }
    this.grid = null
    this.initialized = false
    this.#boundResizeHandler = this.#onResize.bind(this)
  }

  init(gridElement) {
    if (typeof gridElement === 'string') {
      this.grid = document.querySelector(gridElement)
    } else if (gridElement instanceof HTMLElement) {
      this.grid = gridElement
    } else {
      this.grid = document.querySelector(this.options.gridSelector)
    }

    if (!this.grid) {
      console.warn('FlipMasonry: Grid element not found')
      return this
    }

    this.#setupImageListeners()
    window.addEventListener('resize', this.#boundResizeHandler)
    this.layout(false)
    this.initialized = true
    return this
  }

  destroy() {
    if (this.#resizeTimeout) clearTimeout(this.#resizeTimeout)
    window.removeEventListener('resize', this.#boundResizeHandler)
    this.initialized = false
  }

  #getPositions() {
    const positions = new Map()
    const items = this.grid.querySelectorAll(this.options.itemSelector)
    items.forEach(item => {
      const rect = item.getBoundingClientRect()
      positions.set(item, { top: rect.top, left: rect.left })
    })
    return positions
  }

  #animateLayoutChange(oldPositions) {
    const items = this.grid.querySelectorAll(this.options.itemSelector)
    const duration = this.options.animationDuration
    const easing = this.options.animationEasing

    items.forEach(item => {
      const oldPos = oldPositions.get(item)
      if (!oldPos) return

      const newRect = item.getBoundingClientRect()
      const deltaX = oldPos.left - newRect.left
      const deltaY = oldPos.top - newRect.top

      if (deltaX === 0 && deltaY === 0) return

      item.style.transition = 'none'
      item.style.transform = `translate(${deltaX}px, ${deltaY}px)`
      item.offsetHeight
      item.style.transition = `transform ${duration}ms ${easing}`
      item.style.transform = 'translate(0, 0)'
    })
  }

  #calculateRowSpan(item) {
    const rowGap = parseInt(window.getComputedStyle(this.grid).getPropertyValue('grid-row-gap')) || 0
    const content = item.querySelector(this.options.contentSelector)
    if (!content) return 1
    const contentHeight = content.getBoundingClientRect().height
    return Math.ceil((contentHeight + rowGap) / (this.options.rowHeight + rowGap))
  }

  resizeItem(item, animate = true) {
    const rowSpan = this.#calculateRowSpan(item)
    if (animate) {
      const oldPositions = this.#getPositions()
      item.style.gridRowEnd = `span ${rowSpan}`
      this.#animateLayoutChange(oldPositions)
    } else {
      item.style.gridRowEnd = `span ${rowSpan}`
    }
  }

  layout(animate = true) {
    if (!this.grid) return
    const items = this.grid.querySelectorAll(this.options.itemSelector)
    if (animate) {
      const oldPositions = this.#getPositions()
      items.forEach(item => {
        const rowSpan = this.#calculateRowSpan(item)
        item.style.gridRowEnd = `span ${rowSpan}`
      })
      this.#animateLayoutChange(oldPositions)
    } else {
      items.forEach(item => {
        const rowSpan = this.#calculateRowSpan(item)
        item.style.gridRowEnd = `span ${rowSpan}`
      })
    }
  }

  #onResize() {
    clearTimeout(this.#resizeTimeout)
    this.#resizeTimeout = setTimeout(() => this.layout(true), this.options.resizeDebounce)
  }

  #setupImageListeners() {
    const images = this.grid.querySelectorAll('img')
    images.forEach(img => {
      if (img.complete) {
        const cell = img.closest(this.options.itemSelector)
        if (cell) this.resizeItem(cell, false)
      } else {
        img.addEventListener('load', () => {
          const cell = img.closest(this.options.itemSelector)
          if (cell) this.resizeItem(cell, true)
        })
      }
    })
  }

  addItem(item, animate = true) {
    if (!this.grid) return
    this.grid.appendChild(item)
    const images = item.querySelectorAll('img')
    images.forEach(img => {
      if (!img.complete) {
        img.addEventListener('load', () => this.resizeItem(item, true))
      }
    })
    this.resizeItem(item, animate)
  }

  removeItem(item, animate = true) {
    if (!this.grid || !item.parentNode) return
    if (animate) {
      const oldPositions = this.#getPositions()
      item.remove()
      this.#animateLayoutChange(oldPositions)
    } else {
      item.remove()
    }
  }
}

// Demo images data
const demoImages = [
  { src: 'package/img/image_1.png', w: 1200, h: 1287 },
  { src: 'package/img/image_2.png', w: 1200, h: 1341 },
  { src: 'package/img/image_3.png', w: 1200, h: 1133 },
  { src: 'package/img/image_4.png', w: 1200, h: 1422 },
  { src: 'package/img/image_5.png', w: 1200, h: 1353 },
  { src: 'package/img/image_6.png', w: 1200, h: 925 },
  { src: 'package/img/image_7.png', w: 1200, h: 1083 },
  { src: 'package/img/image_8.png', w: 1200, h: 1200 },
  { src: 'package/img/image_9.png', w: 1200, h: 1100 },
  { src: 'package/img/image_10.png', w: 1200, h: 1450 },
  { src: 'package/img/image_11.png', w: 1200, h: 980 },
  { src: 'package/img/image_12.png', w: 1200, h: 1320 }
]

let masonry
let imageIndex = 0

function createCell(imgData) {
  const cell = document.createElement('div')
  cell.setAttribute('data-masonry-cell', '')
  cell.innerHTML = `
    <div class="masonry-cell__content" data-masonry-content>
      <img src="${imgData.src}" alt="" width="${imgData.w}" height="${imgData.h}" loading="lazy">
    </div>
  `
  return cell
}

function initDemo() {
  const grid = document.getElementById('masonry-grid')
  if (!grid) return

  // Initial population
  demoImages.slice(0, 8).forEach(img => {
    grid.appendChild(createCell(img))
  })
  imageIndex = 8

  // Initialize masonry
  masonry = new FlipMasonry({ animationDuration: 250 })
  masonry.init(grid)

  // Demo controls - column buttons
  document.querySelectorAll('.demo-btn[data-cols]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.demo-btn[data-cols]').forEach(b => b.classList.remove('active'))
      btn.classList.add('active')
      const cols = btn.dataset.cols
      grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`
      masonry.layout(true)
    })
  })

  // Add item
  document.querySelector('.demo-btn[data-action="add"]')?.addEventListener('click', () => {
    const imgData = demoImages[imageIndex % demoImages.length]
    imageIndex++
    masonry.addItem(createCell(imgData))
  })

  // Remove item
  document.querySelector('.demo-btn[data-action="remove"]')?.addEventListener('click', () => {
    const items = grid.querySelectorAll('[data-masonry-cell]')
    if (items.length > 1) {
      const randomIndex = Math.floor(Math.random() * items.length)
      masonry.removeItem(items[randomIndex])
    }
  })

  // Shuffle
  document.querySelector('.demo-btn[data-action="shuffle"]')?.addEventListener('click', () => {
    const items = Array.from(grid.querySelectorAll('[data-masonry-cell]'))
    
    // Fisher-Yates shuffle
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      grid.appendChild(items[j]);
      [items[i], items[j]] = [items[j], items[i]]
    }

    masonry.layout(true)
  })
}

// Copy code function
window.copyCode = function(btn, text) {
  navigator.clipboard.writeText(text.trim()).then(() => {
    const original = btn.textContent
    btn.textContent = 'Copied!'
    setTimeout(() => btn.textContent = original, 1500)
  })
}

// Navigation scroll effect
function initNav() {
  const navInner = document.getElementById('nav-inner')
  if (!navInner) return

  let scrolled = false

  function onScroll() {
    const shouldBeScrolled = window.scrollY > 100
    if (shouldBeScrolled !== scrolled) {
      scrolled = shouldBeScrolled
      navInner.classList.toggle('nav-scrolled', scrolled)
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  initNav()
  initDemo()
})
