'use client'

import { useEffect, useRef, useState } from 'react'
import Typewriter from '@/components/Typewriter'

const VIDEO_SRC = '/videos/hero2.mp4'
const POSTER_SRC =
  'https://cdn.sanity.io/images/p3lp3hwm/production/d21af07d771cd3904f9edb0012f6fa2c2b9a84c1-1811x868.png?w=1800&auto=format&q=80&fit=max'

export default function AboutHero() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // iOS / Safari require these as attributes, not only React props
    video.muted = true
    video.defaultMuted = true
    video.playsInline = true
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')

    const tryPlay = () => {
      const playPromise = video.play()
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setPlaying(true))
          .catch(() => {
            // Retry once after a short delay (common after hydration)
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

    if (video.readyState >= 2) tryPlay()
    else video.load()

    return () => {
      video.removeEventListener('loadeddata', tryPlay)
      video.removeEventListener('canplay', tryPlay)
      video.removeEventListener('playing', onPlaying)
    }
  }, [])

  return (
    <section className="relative flex min-h-[60vh] w-full items-center justify-center overflow-hidden bg-[#2c241c] md:min-h-[80vh]">
      {/* Poster stays underneath until playback starts */}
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
        className={`absolute inset-0 z-[1] h-full w-full object-cover transition-opacity duration-500 ${
          playing ? 'opacity-100' : 'opacity-0'
        }`}
        poster={POSTER_SRC}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        aria-label="MyySpace Furniture showroom video"
      >
        <source src={VIDEO_SRC} type="video/mp4" />
      </video>
      <div className="absolute inset-0 z-10 bg-black/50" />
      <div className="relative z-20 flex w-full flex-col items-center justify-center px-4 text-center">
        <p className="mb-4 text-[11px] uppercase tracking-[0.28em] text-white/70">Our Showroom</p>
        <h1 className="mb-4 font-playfair text-3xl font-light tracking-wide text-white md:text-5xl">
          Myy Space Furniture
        </h1>
        <span className="mb-6 font-playfair text-lg font-light text-white/90 md:text-2xl">
          <Typewriter
            words={[
              'Your trusted partner in creating beautiful, comfortable spaces.',
              'Quality furniture for every room in your home.',
              'Serving Northern California since 2016.',
              'Discover premium mattresses and custom furniture today.',
              'Transform your space with our curated collection of furniture.',
            ]}
            typingSpeed={80}
            deletingSpeed={40}
            delay={1200}
            loop={true}
            className="inline"
          />
        </span>
      </div>
    </section>
  )
}
