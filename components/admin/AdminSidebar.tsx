'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  HandCoins,
  Receipt,
  CalendarDays,
  Images,
  FileSpreadsheet,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const menuItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/pemasukan', label: 'Pemasukan', icon: HandCoins },
  { href: '/admin/pengeluaran', label: 'Pengeluaran', icon: Receipt },
  { href: '/admin/kegiatan', label: 'Kegiatan', icon: CalendarDays },
  { href: '/admin/galeri', label: 'Galeri', icon: Images },
  { href: '/admin/laporan', label: 'Reporting', icon: FileSpreadsheet },
]

export function AdminSidebar() {
  return <AdminSidebarContent />
}

interface AdminSidebarProps {
  className?: string
  onNavigate?: () => void
}

export function AdminSidebarContent({ className, onNavigate }: AdminSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    onNavigate?.()
    await fetch('/api/auth/logout', { method: 'POST' })
    router.replace('/')
    router.refresh()
  }

  return (
    <aside
      className={cn(
        'flex h-full w-full shrink-0 flex-col border-r border-emerald-100 bg-white lg:w-72',
        className
      )}
    >
      <div className="px-4 pt-4">
        <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 px-4 py-4 text-white shadow-lg shadow-emerald-700/20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-100">
            Admin Panel
          </p>
          <p className="mt-1 text-lg font-bold leading-tight">
            Griya Chandra Resident
          </p>
        </div>
      </div>

      <nav className="mt-4 space-y-1 px-4">
        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700/70">
          Navigasi
        </p>
        {menuItems.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                active
                  ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                  : 'text-emerald-800 hover:bg-emerald-50 hover:text-emerald-700'
              )}
            >
              <span
                className={cn(
                  'inline-flex h-7 w-7 items-center justify-center rounded-lg border transition',
                  active
                    ? 'border-white/30 bg-white/15'
                    : 'border-emerald-200 bg-white group-hover:border-emerald-300'
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="mt-4 border-t border-emerald-100/80 px-4 pt-4" />
      <div className="mt-auto px-4 pb-5">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-red-200 bg-white">
            <LogOut className="h-4 w-4" />
          </span>
          Logout
        </button>
      </div>
    </aside>
  )
}
