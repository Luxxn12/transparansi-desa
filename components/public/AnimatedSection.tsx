'use client'

import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { cn } from '@/lib/utils'

interface AnimatedSectionProps {
  children: ReactNode
  className?: string
}

export function AnimatedSection({ children, className }: AnimatedSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const container = containerRef.current
      if (!container) return

      const targets = Array.from(
        container.querySelectorAll<HTMLElement>('[data-reveal]')
      )
      const revealTargets =
        targets.length > 0
          ? targets
          : Array.from(container.children) as HTMLElement[]

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 85%',
          once: true,
        },
      })

      timeline.fromTo(
        container,
        { autoAlpha: 0, y: 42 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.65,
          ease: 'power2.out',
        }
      )
      timeline.fromTo(
        revealTargets,
        { autoAlpha: 0, y: 30, scale: 0.97 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.1,
        },
        0.08
      )

      const parallaxTargets = Array.from(
        container.querySelectorAll<HTMLElement>('[data-parallax]')
      )

      parallaxTargets.forEach((target) => {
        gsap.fromTo(
          target,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        )
      })
    })

    return () => {
      media.revert()
    }
  }, [])

  return (
    <div ref={containerRef} className={cn('will-change-transform', className)}>
      {children}
    </div>
  )
}
