'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Button } from '@/components/ui/button'

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-glow',
        { scale: 0.82, autoAlpha: 0 },
        {
          scale: 1,
          autoAlpha: 1,
          duration: 1.2,
          ease: 'power2.out',
          stagger: 0.15,
        }
      )

      gsap.fromTo(
        '.hero-item',
        { y: 28, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.12,
          delay: 0.12,
        }
      )

      gsap.to('.hero-float-soft', {
        y: -14,
        duration: 2.4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      })

      gsap.to('.hero-float-slow', {
        y: 12,
        duration: 3.4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      })

      gsap.fromTo(
        '.hero-parallax',
        { yPercent: -5 },
        {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        }
      )
    }, section)

    return () => {
      ctx.revert()
    }
  }, [])

  return (
    <section ref={sectionRef} id="beranda" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-green-500 px-6 py-14 text-white shadow-xl shadow-emerald-700/20 sm:px-10 lg:px-16 lg:py-20">
      <div className="hero-glow hero-float-soft absolute -left-20 top-8 h-44 w-44 rounded-full bg-emerald-300/20 blur-2xl" />
      <div className="hero-glow hero-float-slow absolute -right-8 bottom-2 h-56 w-56 rounded-full bg-yellow-300/15 blur-3xl" />

      <div className="relative grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="space-y-6">
          <p className="hero-item inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.18em]">
            Sistem Informasi Publik Resident
          </p>
          <h1 className="hero-item text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Transparansi Griya Chandra Resident
          </h1>
          <p className="hero-item max-w-xl text-base text-emerald-50 sm:text-lg">
            Informasi keuangan dan kegiatan lingkungan yang terbuka, modern, dan
            mudah diakses masyarakat.
          </p>
          <div className="hero-item flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary">
              <a href="#transparansi">
                Lihat Transparansi
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
              <a href="#kegiatan">
                Lihat Kegiatan
              </a>
            </Button>
          </div>
        </div>

        <div className="hero-item hero-parallax relative overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur-sm">
          <Image
            src="https://images.unsplash.com/photo-1594131704892-b4fbfcf256f6?q=80&w=1600&auto=format&fit=crop"
            alt="Kegiatan warga Griya Chandra Resident"
            width={1600}
            height={1000}
            className="h-72 w-full rounded-2xl object-cover sm:h-80"
          />
          <div className="absolute bottom-7 left-7 rounded-xl bg-black/30 px-3 py-2 text-xs backdrop-blur">
            Data lingkungan diperbarui secara berkala
          </div>
        </div>
      </div>
    </section>
  )
}
