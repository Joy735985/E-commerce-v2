'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Slide {
  image: string
  text: string
  link: string
}

interface Props {
  slides: Slide[]
}

export function HeroSlider({ slides }: Props) {
  const [current, setCurrent] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const goTo = useCallback((index: number) => {
    if (isAnimating || slides.length <= 1) return
    setIsAnimating(true)
    setCurrent(index)
    setTimeout(() => setIsAnimating(false), 600)
  }, [isAnimating, slides.length])

  const next = useCallback(() => {
    goTo((current + 1) % slides.length)
  }, [current, slides.length, goTo])

  const prev = useCallback(() => {
    goTo((current - 1 + slides.length) % slides.length)
  }, [current, slides.length, goTo])

  useEffect(() => {
    if (slides.length <= 1) return
    const interval = setInterval(next, 3000)
    return () => clearInterval(interval)
  }, [next, slides.length])

  if (!slides || slides.length === 0) return null

  const slide = slides[current]

  return (
    <div className="relative w-full overflow-hidden bg-muted" style={{ height: '90vh', maxHeight: '800px' }}>
      {/* Images */}
      {slides.map((s, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-opacity duration-700 ${i === current ? 'opacity-100' : 'opacity-0'}`}
        >
          {s.image && (
            <Image
              src={s.image}
              alt={s.text}
              fill
              className="object-cover object-top"
              priority={i === 0}
            />
          )}
          <div className="absolute inset-0 bg-black/30" />
        </div>
      ))}

      {/* Text Overlay */}
      <div className="absolute inset-0 flex items-end justify-center pb-24 px-4">
        <div className="text-center text-white">
          <h1
            key={current}
            className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold leading-tight animate-fade-in"
            style={{ textShadow: '0 2px 20px rgba(0,0,0,0.5)' }}
          >
            {slide.text}
          </h1>
          {slide.link && slide.link !== '/' && (
            <Link
              href={slide.link}
              className="inline-block mt-6 px-10 py-3 bg-white text-black font-semibold text-sm tracking-widest uppercase rounded-full hover:bg-white/90 transition-colors"
            >
              Shop Now
            </Link>
          )}
        </div>
      </div>

      {/* Arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur flex items-center justify-center text-white transition-colors"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur flex items-center justify-center text-white transition-colors"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      {/* Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === current ? 'w-8 bg-white' : 'w-1.5 bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}