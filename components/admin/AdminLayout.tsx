'use client'

import { useState, type ReactNode } from 'react'
import { Menu, X } from 'lucide-react'
import { AdminSidebar, AdminSidebarContent } from '@/components/admin/AdminSidebar'

export function AdminLayout({ title, children }: { title: string; children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const closeMobileMenu = () => setMobileOpen(false)

  return (
    <div className="flex h-screen overflow-hidden bg-emerald-50/40">
      <div className="hidden h-screen lg:block">
        <AdminSidebar />
      </div>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-6xl space-y-6">
          <header className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-emerald-950 sm:text-3xl">{title}</h1>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-white text-emerald-900 lg:hidden"
              aria-label="Buka menu admin"
            >
              <Menu className="h-5 w-5" />
            </button>
          </header>
          {children}
        </div>
      </main>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            onClick={closeMobileMenu}
            aria-label="Tutup menu admin"
          />
          <div className="absolute left-0 top-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-emerald-100 p-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-900">
                Menu Admin
              </p>
              <button
                type="button"
                onClick={closeMobileMenu}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-200 text-emerald-800"
                aria-label="Tutup menu admin"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <AdminSidebarContent
              className="h-[calc(100%-65px)] overflow-y-auto border-0"
              onNavigate={closeMobileMenu}
            />
          </div>
        </div>
      )}
    </div>
  )
}
