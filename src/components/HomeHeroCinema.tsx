'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'

const VIDEO_SRC = '/videos/hero2.mp4'
const POSTER_SRC =
  'https://cdn.sanity.io/images/p3lp3hwm/production/d21af07d771cd3904f9edb0012f6fa2c2b9a84c1-1811x868.png?w=1800&auto=format&q=80&fit=max'

export default function HomeHeroCinema() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

    // iOS / Safari require these as attributes, not only React props
    video.muted = true
    video.defaultMuted = true
    video.playsInline = true
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')

    const tryPlay = () => {
      if (motion.matches) {
        video.pause()
        setPlaying(false)
        return
      }
      const playPromise = video.play()
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setPlaying(true))
          .catch(() => {
            window.setTimeout(() => {
              video.muted = true
              video.play().then(() => setPlaying(true)).catch(() => {})
            }, 250)
          })
      }
    }

    const onPlaying = () => setPlaying(true)

    video.addEventListener('loadeddata', tryPlay)
    video.addEventListener('canplay', tryPlay)
    video.addEventListener('playing', onPlaying)
    motion.addEventListener('change', tryPlay)

    if (video.readyState >= 2) tryPlay()
    else video.load()

    return () => {
      video.removeEventListener('loadeddata', tryPlay)
      video.removeEventListener('canplay', tryPlay)
      video.removeEventListener('playing', onPlaying)
      motion.removeEventListener('change', tryPlay)
    }
  }, [])

  return (
    <section className="relative w-full h-[78vh] min-h-[520px] max-h-[820px] overflow-hidden bg-[#2c241c]">
      {/* Poster only — hidden once video is actually playing so it cannot show through */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={POSTER_SRC}
        alt=""
        aria-hidden
        className={`absolute inset-0 z-0 h-full w-full object-cover object-center transition-opacity duration-300 ${
          playing ? 'opacity-0' : 'opacity-100'
        }`}
      />

      <video
        ref={videoRef}
        className={`absolute inset-0 z-[1] h-full w-full bg-[#2c241c] object-cover object-center transition-opacity duration-500 ${
          playing ? 'opacity-100' : 'opacity-0'
        }`}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        aria-label="MyySpace Furniture showroom video"
      >
        <source src={VIDEO_SRC} type="video/mp4" />
      </video>

      <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/45 via-black/15 to-transparent" />

      <div className="absolute inset-0 z-20 flex items-center">
        <div className="max-w-[1400px] w-full mx-auto px-6 sm:px-10 lg:px-14">
          <div className="max-w-xl">
            <p className="text-[11px] sm:text-[12px] uppercase tracking-[0.28em] text-white font-sans mb-4">
              MyySpace Furniture
            </p>
            <h1 className="font-serif text-[2.6rem] sm:text-5xl md:text-[3.5rem] lg:text-[4rem] font-light leading-[1.08] text-white tracking-tight">
              Furniture That Feels Like Home
            </h1>
            <p className="mt-5 text-[15px] sm:text-base md:text-lg text-white font-normal leading-relaxed max-w-md">
              Modern Designs. Custom Options. Exceptional Value.
            </p>
            <Link
              href="/sofas"
              className="mt-8 inline-flex items-center gap-2 bg-[#8B6B56] hover:bg-[#7a5c49] text-white text-[12px] uppercase tracking-[0.16em] font-sans font-medium px-7 py-3.5 transition-colors duration-300"
            >
              Shop Now
              <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
