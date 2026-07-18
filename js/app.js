// Page reader for the interactive edition. Presents the manual's actual pages
// with navigation + a table of contents, layers the global chanter-pitch
// control over the whole book, and shows a pitch-aware play-along panel on any
// page that has an encoded exercise.

import { createTuningControl, createExercisePlayer } from './player.js'
import {
  MANUAL_META, PAGE_COUNT, pagePath, SECTIONS, sectionForPage, EXERCISES,
} from '../content/manual.js'

const PAGE_KEY = 'bogart-manual-page'

function clampPage(n) {
  return Math.min(PAGE_COUNT, Math.max(1, n | 0))
}

function initialPage() {
  const hash = new URLSearchParams(location.hash.slice(1)).get('p')
  if (hash) return clampPage(Number(hash))
  const saved = Number(localStorage.getItem(PAGE_KEY))
  return clampPage(saved || 1)
}

let current = initialPage()

// ---- Static chrome ---------------------------------------------------------

function renderHeader() {
  document.querySelector('.site-header').innerHTML = `
    <p class="eyebrow">Interactive edition</p>
    <h1>${MANUAL_META.title}</h1>
    <p class="subtitle">${MANUAL_META.subtitle}</p>
    <p class="byline">${MANUAL_META.author} · ${MANUAL_META.year} · ${MANUAL_META.place}</p>
  `
}

function renderToc() {
  const toc = document.querySelector('.toc-list')
  toc.innerHTML = ''
  SECTIONS.forEach((s) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'toc-item'
    b.innerHTML = `
      <span class="toc-title">${s.title}</span>
      <span class="toc-page">p.${s.startPage}</span>
      ${s.note ? `<span class="toc-note">${s.note}</span>` : ''}
    `
    b.addEventListener('click', () => { go(s.startPage); closeDrawer() })
    toc.appendChild(b)
  })
}

// ---- Play-along panel -------------------------------------------------------

function renderExercises(page) {
  const slot = document.querySelector('.play-slot')
  slot.innerHTML = ''
  const list = EXERCISES[page]
  if (!list || !list.length) { slot.hidden = true; return }
  slot.hidden = false
  const head = document.createElement('h2')
  head.className = 'play-title'
  head.textContent = 'Play along'
  slot.appendChild(head)
  list.forEach((ex) => slot.appendChild(createExercisePlayer(ex)))
}

// ---- Page rendering ---------------------------------------------------------

const img = () => document.querySelector('.page-img')

function preload(n) {
  if (n < 1 || n > PAGE_COUNT) return
  const i = new Image()
  i.src = pagePath(n)
}

function render() {
  const el = img()
  el.src = pagePath(current)
  el.alt = `Page ${current} of ${PAGE_COUNT}`
  const sec = sectionForPage(current)
  document.querySelector('.loc-section').textContent = sec.title
  document.querySelector('.loc-page').textContent = `Page ${current} / ${PAGE_COUNT}`
  document.querySelector('.prev').disabled = current <= 1
  document.querySelector('.next').disabled = current >= PAGE_COUNT
  document.querySelector('.page-range').value = current

  renderExercises(current)

  localStorage.setItem(PAGE_KEY, String(current))
  history.replaceState(null, '', `#p=${current}`)
  preload(current + 1)
  preload(current - 1)
}

function go(n) {
  current = clampPage(n)
  render()
  document.querySelector('.viewer').scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// ---- Zoom (lightbox) --------------------------------------------------------

function openZoom() {
  const lb = document.querySelector('.lightbox')
  lb.querySelector('img').src = pagePath(current)
  lb.hidden = false
  document.body.style.overflow = 'hidden'
}
function closeZoom() {
  document.querySelector('.lightbox').hidden = true
  document.body.style.overflow = ''
}

// ---- Drawer (TOC + tuning) --------------------------------------------------

function openDrawer() { document.querySelector('.drawer').classList.add('open'); document.querySelector('.scrim').hidden = false }
function closeDrawer() { document.querySelector('.drawer').classList.remove('open'); document.querySelector('.scrim').hidden = true }

// ---- Theme ------------------------------------------------------------------

function initTheme() {
  const KEY = 'bogart-manual-theme'
  const saved = localStorage.getItem(KEY)
  if (saved) document.documentElement.dataset.theme = saved
  document.querySelector('.theme-toggle').addEventListener('click', () => {
    const cur = document.documentElement.dataset.theme ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    const next = cur === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    localStorage.setItem(KEY, next)
  })
}

// ---- Wiring -----------------------------------------------------------------

function wire() {
  document.querySelector('.prev').addEventListener('click', () => go(current - 1))
  document.querySelector('.next').addEventListener('click', () => go(current + 1))
  document.querySelector('.page-range').addEventListener('input', (e) => go(Number(e.target.value)))
  document.querySelector('.page-img').addEventListener('click', openZoom)
  document.querySelector('.lightbox').addEventListener('click', closeZoom)
  document.querySelector('.menu-btn').addEventListener('click', openDrawer)
  document.querySelector('.scrim').addEventListener('click', closeDrawer)
  document.querySelector('.drawer-close').addEventListener('click', closeDrawer)

  // Warm-up button reveals the page-0 scale play-along.
  document.querySelector('.warmup-btn').addEventListener('click', () => {
    const slot = document.querySelector('.warmup-slot')
    slot.innerHTML = ''
    EXERCISES[0].forEach((ex) => slot.appendChild(createExercisePlayer(ex)))
    slot.scrollIntoView({ behavior: 'smooth', block: 'center' })
  })

  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { go(current + 1) }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { go(current - 1) }
    else if (e.key === 'Escape') { closeZoom(); closeDrawer() }
  })

  // Touch swipe on the viewer.
  let x0 = null
  const v = document.querySelector('.viewer')
  v.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX }, { passive: true })
  v.addEventListener('touchend', (e) => {
    if (x0 == null) return
    const dx = e.changedTouches[0].clientX - x0
    if (Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1))
    x0 = null
  }, { passive: true })
}

// ---- Boot -------------------------------------------------------------------

renderHeader()
renderToc()
document.querySelector('.tuning-slot').appendChild(createTuningControl())
initTheme()
wire()
document.querySelector('.page-range').max = PAGE_COUNT
render()
