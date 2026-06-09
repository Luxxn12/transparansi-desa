import { ActivitiesSection } from '@/components/public/ActivitiesSection'
import { AnimatedSection } from '@/components/public/AnimatedSection'
import { ChartsSection } from '@/components/public/ChartsSection'
import { Footer } from '@/components/public/Footer'
import { GallerySection } from '@/components/public/GallerySection'
import { HeroSection } from '@/components/public/HeroSection'
import { Navbar } from '@/components/public/Navbar'
import { StatsSection } from '@/components/public/StatsSection'
import { TransparencyTable } from '@/components/public/TransparencyTable'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  buildMonthlyFinanceData,
  buildPemasukanJenisData,
  buildPengeluaranCategoryData,
  buildRecentTransactions,
  calculateDashboardSummary,
  pickLatest,
} from '@/lib/calculations'
import {
  getGaleri,
  getKegiatan,
  getPemasukan,
  getPengeluaran,
  isGoogleSheetsConfigured,
} from '@/lib/google-sheets'

export default async function HomePage() {
  const [pemasukan, pengeluaran, kegiatan, galeri] = await Promise.all([
    getPemasukan(),
    getPengeluaran(),
    getKegiatan(),
    getGaleri(),
  ])

  const summary = calculateDashboardSummary(pemasukan, pengeluaran, kegiatan)
  const monthlyData = buildMonthlyFinanceData(pemasukan, pengeluaran)
  const pengeluaranByKategori = buildPengeluaranCategoryData(pengeluaran)
  const pemasukanByJenis = buildPemasukanJenisData(pemasukan)
  const recentTransactions = buildRecentTransactions(pemasukan, pengeluaran, 8)
  const latestKegiatan = pickLatest(kegiatan, 6)

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {!isGoogleSheetsConfigured() && (
          <AnimatedSection>
            <div data-reveal>
              <Alert>
                <AlertTitle>Mode Mock Data Aktif</AlertTitle>
                <AlertDescription>
                  Google Sheets belum dikonfigurasi. Saat ini website memakai data contoh agar tampilan tetap terisi.
                </AlertDescription>
              </Alert>
            </div>
          </AnimatedSection>
        )}

        <HeroSection />
        <AnimatedSection>
          <StatsSection summary={summary} />
        </AnimatedSection>
        <AnimatedSection>
          <ChartsSection
            monthlyData={monthlyData}
            pengeluaranByKategori={pengeluaranByKategori}
            pemasukanByJenis={pemasukanByJenis}
          />
        </AnimatedSection>
        <AnimatedSection>
          <ActivitiesSection kegiatan={latestKegiatan} />
        </AnimatedSection>
        <AnimatedSection>
          <GallerySection galeri={galeri} />
        </AnimatedSection>
        <AnimatedSection>
          <TransparencyTable transaksi={recentTransactions} />
        </AnimatedSection>
      </main>
      <AnimatedSection>
        <Footer />
      </AnimatedSection>
    </div>
  )
}
