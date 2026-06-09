'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const backdropRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const closeMobileMenu = () => setMobileOpen(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const header = headerRef.current
    if (!header) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        header,
        { y: -20, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.7, ease: 'power3.out' }
      )

      gsap.fromTo(
        '.nav-link',
        { y: -10, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: 'power2.out',
          delay: 0.22,
        }
      )
    }, header)

    return () => {
      ctx.revert()
    }
  }, [])

  useEffect(() => {
    if (!mobileOpen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const backdrop = backdropRef.current
    const panel = panelRef.current
    if (!backdrop || !panel) return

    gsap.fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'none' })
    gsap.fromTo(
      panel,
      { x: 56, autoAlpha: 0.7 },
      { x: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out' }
    )
    gsap.fromTo(
      '.mobile-nav-link',
      { x: 20, autoAlpha: 0 },
      { x: 0, autoAlpha: 1, duration: 0.28, stagger: 0.04, ease: 'power2.out', delay: 0.1 }
    )
  }, [mobileOpen])

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-40 border-b border-emerald-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 text-emerald-900">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-sm ring-1 ring-emerald-100">
              <Image
                src="/logo-gcr.png"
                alt="Logo Griya Chandra Resident"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
                priority
              />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide">
                Griya Chandra Resident
              </p>
              <p className="text-xs text-emerald-700/70">Website Transparansi</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-emerald-800 lg:flex">
            <a href="#beranda" className="nav-link transition hover:text-emerald-600">
              Beranda
            </a>
            <a href="#transparansi" className="nav-link transition hover:text-emerald-600">
              Transparansi
            </a>
            <a href="#kegiatan" className="nav-link transition hover:text-emerald-600">
              Kegiatan
            </a>
            <a href="#galeri" className="nav-link transition hover:text-emerald-600">
              Galeri
            </a>
            <a href="#kontak" className="nav-link transition hover:text-emerald-600">
              Kontak
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild size="sm" className="hidden lg:inline-flex">
              <Link href="/admin/login">Dashboard Admin</Link>
            </Button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 text-emerald-800 transition hover:bg-emerald-50 lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            ref={backdropRef}
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Tutup menu"
            onClick={closeMobileMenu}
          />
          <div ref={panelRef} className="absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col border-l border-emerald-100 bg-white p-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm font-bold uppercase tracking-wide text-emerald-900">
                Menu
              </p>
              <button
                type="button"
                onClick={closeMobileMenu}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 text-emerald-800"
                aria-label="Tutup menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="space-y-2">
              <a
                href="#beranda"
                onClick={closeMobileMenu}
                className="mobile-nav-link block rounded-xl px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
              >
                Beranda
              </a>
              <a
                href="#transparansi"
                onClick={closeMobileMenu}
                className="mobile-nav-link block rounded-xl px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
              >
                Transparansi
              </a>
              <a
                href="#kegiatan"
                onClick={closeMobileMenu}
                className="mobile-nav-link block rounded-xl px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
              >
                Kegiatan
              </a>
              <a
                href="#galeri"
                onClick={closeMobileMenu}
                className="mobile-nav-link block rounded-xl px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
              >
                Galeri
              </a>
              <a
                href="#kontak"
                onClick={closeMobileMenu}
                className="mobile-nav-link block rounded-xl px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
              >
                Kontak
              </a>
            </nav>

            <div className="mt-6">
              <Button asChild className="w-full" onClick={closeMobileMenu}>
                <Link href="/admin/login">Dashboard Admin</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
