'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { sizedImage } from '@/lib/publicImages'

export type BrowserPhoto = {
  id: string
  src: string
  alt: string
  href?: string
  hrefLabel?: string
}

type Props = {
  photos: BrowserPhoto[]
  emptyLabel?: string
}

const INITIAL = 12
const STEP = 12

export default function PhotoBrowser({ photos, emptyLabel }: Props) {
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [shown, setShown] = useState(INITIAL)
  const [cursor, setCursor] = useState(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [active, setActive] = useState<number | null>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)

  const visible = photos.filter((photo) => !hidden.has(photo.src))
  const total = visible.length
  const safeCursor = total ? Math.min(cursor, total - 1) : 0
  const current = visible[safeCursor]
  const countShown = Math.min(shown, total)
  const page = visible.slice(0, countShown)
  const lightbox = active !== null ? visible[Math.min(active, Math.max(total - 1, 0))] : null
  const lightboxIndex = active !== null && total ? Math.min(active, total - 1) : 0

  useEffect(() => {
    const rail = railRef.current
    const node = rail?.querySelector<HTMLElement>(`[data-index="${safeCursor}"]`)
    if (!rail || !node) return
    const pageX = window.scrollX
    const pageY = window.scrollY
    const left =
      node.getBoundingClientRect().left -
      rail.getBoundingClientRect().left +
      rail.scrollLeft -
      rail.clientWidth / 2 +
      node.clientWidth / 2
    rail.scrollTo({ left, behavior: 'auto' })
    window.scrollTo(pageX, pageY)
  }, [safeCursor])

  useEffect(() => {
    if (active === null) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setActive(null)
      if ((event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') || active === null || !total) return
      event.preventDefault()
      const delta = event.key === 'ArrowRight' ? 1 : -1
      const next = (Math.min(active, total - 1) + delta + total) % total
      setDirection(delta > 0 ? 1 : -1)
      setCursor(next)
      setActive(next)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, total])

  function hide(src: string) {
    setHidden((currentHidden) => new Set(currentHidden).add(src))
  }

  function step(delta: number, inLightbox = false) {
    if (!total) return
    const base = inLightbox && active !== null ? Math.min(active, total - 1) : safeCursor
    const next = (base + delta + total) % total
    setDirection(delta > 0 ? 1 : -1)
    setCursor(next)
    if (inLightbox) setActive(next)
  }

  function openAt(index: number) {
    setDirection(index >= safeCursor ? 1 : -1)
    setCursor(index)
    setActive(index)
  }

  if (!current) {
    return (
      <p className="text-center text-[#1a1a1a]/50 py-20 text-sm tracking-[0.16em] uppercase font-sans">
        {emptyLabel || 'New pieces for this collection will appear here soon.'}
      </p>
    )
  }

  return (
    <>
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        <div className="overflow-hidden rounded-2xl bg-[#eeeae4] shadow-[0_18px_40px_rgba(44,36,28,0.08)]">
          <div
            className="group relative aspect-[4/3] max-h-[68vh] cursor-pointer touch-pan-y overflow-hidden md:aspect-[16/10]"
            onPointerDown={(event) => {
              drag.current = { x: event.clientX, y: event.clientY }
            }}
            onPointerUp={(event) => {
              if (!drag.current) return
              const dx = event.clientX - drag.current.x
              const dy = event.clientY - drag.current.y
              drag.current = null
              if (Math.abs(dx) < 12 && Math.abs(dy) < 12) {
                openAt(safeCursor)
                return
              }
              if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1)
            }}
            onPointerCancel={() => {
              drag.current = null
            }}
          >
            <div className={`absolute inset-0 ${direction > 0 ? 'category-stage-next' : 'category-stage-prev'}`} key={current.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sizedImage(current.src, 1600)}
                alt={current.alt}
                draggable={false}
                fetchPriority="high"
                className="h-full w-full object-contain select-none"
                onError={() => hide(current.src)}
              />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />
            <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-[11px] uppercase tracking-[0.2em] font-sans text-white">
              {safeCursor + 1} / {total}
            </p>
            <button
              type="button"
              aria-label="Previous photo"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation()
                step(-1)
              }}
              className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl leading-none text-[#1a1a1a] shadow-sm transition duration-300 hover:scale-105 hover:bg-white"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={(event) => {
                event.stopPropagation()
                step(1)
              }}
              className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl leading-none text-[#1a1a1a] shadow-sm transition duration-300 hover:scale-105 hover:bg-white"
            >
              ›
            </button>
          </div>
        </div>

        <div className="mx-auto mt-4 h-px w-40 bg-black/10" aria-hidden>
          <div
            className="h-px bg-[#2c241c] transition-[width] duration-500 ease-out"
            style={{ width: `${((safeCursor + 1) / total) * 100}%` }}
          />
        </div>

        <div className="relative mt-5">
          <button
            type="button"
            aria-label="Scroll photos left"
            onClick={() => railRef.current?.scrollBy({ left: -280, behavior: 'smooth' })}
            className="absolute left-0 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl shadow-sm transition hover:scale-105 md:flex"
          >
            ‹
          </button>
          <div
            ref={railRef}
            className="flex gap-3 overflow-x-auto px-1 py-2 snap-x snap-mandatory overscroll-x-contain [scrollbar-width:thin] md:px-12"
          >
            {visible.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                data-index={index}
                onClick={() => {
                  setDirection(index >= safeCursor ? 1 : -1)
                  setCursor(index)
                }}
                className={`category-thumb snap-start h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-[#eeeae4] md:h-[4.5rem] md:w-32 ${
                  index === safeCursor ? 'category-thumb-active' : 'opacity-60 hover:opacity-100'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sizedImage(photo.src, 320)}
                  alt=""
                  decoding="async"
                  fetchPriority="low"
                  draggable={false}
                  className="h-full w-full object-cover"
                  onError={() => hide(photo.src)}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label="Scroll photos right"
            onClick={() => railRef.current?.scrollBy({ left: 280, behavior: 'smooth' })}
            className="absolute right-0 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl shadow-sm transition hover:scale-105 md:flex"
          >
            ›
          </button>
        </div>

        <div ref={gridRef} className="mt-14 scroll-mt-24 md:mt-16">
          <div className="mb-5 flex items-end justify-between gap-4">
            <p className="text-[11px] uppercase tracking-[0.2em] font-sans text-[#1a1a1a]">The collection</p>
            <p className="text-[11px] uppercase tracking-[0.16em] font-sans text-[#1a1a1a]/60">
              Showing {countShown} of {total}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
            {page.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => openAt(index)}
                className="category-grid-card category-reveal block aspect-[4/3] overflow-hidden rounded-xl bg-[#eeeae4]"
                style={{ animationDelay: `${(index % 8) * 45}ms` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sizedImage(photo.src, 900)}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain"
                  onError={() => hide(photo.src)}
                />
              </button>
            ))}
          </div>

          {(countShown < total || countShown > INITIAL) && (
            <div className="mt-8 flex items-center justify-center gap-3">
              {countShown < total && (
                <button
                  type="button"
                  onClick={() => setShown((value) => value + STEP)}
                  className="border border-black/15 bg-white px-8 py-3 text-[11px] uppercase tracking-[0.22em] font-sans text-[#1a1a1a] transition duration-300 hover:border-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white"
                >
                  Show more
                </button>
              )}
              {countShown > INITIAL && (
                <button
                  type="button"
                  onClick={() => {
                    setShown(INITIAL)
                    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className="px-6 py-3 text-[11px] uppercase tracking-[0.22em] font-sans text-[#1a1a1a]/70 transition hover:text-[#1a1a1a]"
                >
                  Show less
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {lightbox && (
        <div
          className="category-lightbox fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 md:p-8"
          onClick={() => setActive(null)}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute right-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-white text-2xl leading-none text-[#1a1a1a] shadow-sm md:right-6 md:top-6"
            onClick={(event) => {
              event.stopPropagation()
              setActive(null)
            }}
          >
            ×
          </button>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(event) => {
              event.stopPropagation()
              step(-1, true)
            }}
            className="absolute left-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl leading-none text-[#1a1a1a] shadow-sm md:left-6"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={(event) => {
              event.stopPropagation()
              step(1, true)
            }}
            className="absolute right-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl leading-none text-[#1a1a1a] shadow-sm md:right-6"
          >
            ›
          </button>
          <div
            className="relative z-10 flex max-h-[88vh] w-full max-w-5xl flex-col items-center justify-center px-12 md:px-16"
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => {
              drag.current = { x: event.clientX, y: event.clientY }
            }}
            onPointerUp={(event) => {
              if (!drag.current) return
              const dx = event.clientX - drag.current.x
              const dy = event.clientY - drag.current.y
              drag.current = null
              if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1, true)
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={lightbox.src}
              src={sizedImage(lightbox.src, 1800)}
              alt={lightbox.alt}
              draggable={false}
              className="max-h-[78vh] max-w-full object-contain"
            />
            <p className="mt-5 text-center text-[12px] uppercase tracking-[0.2em] font-sans text-white">
              {lightboxIndex + 1} / {total}
            </p>
            {lightbox.href && (
              <Link
                href={lightbox.href}
                className="mt-4 inline-flex items-center gap-2 text-center text-[11px] uppercase tracking-[0.2em] font-sans text-white/80 transition hover:text-white"
              >
                <span aria-hidden>+</span>
                <span>{lightbox.hrefLabel || 'Shop'}</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  )
}
