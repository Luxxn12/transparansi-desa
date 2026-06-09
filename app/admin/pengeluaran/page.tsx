import { AdminLayout } from '@/components/admin/AdminLayout'
import { PengeluaranManager } from '@/components/admin/PengeluaranManager'
import { getPengeluaran } from '@/lib/google-sheets'

export default async function AdminPengeluaranPage() {
  const data = await getPengeluaran()

  return (
    <AdminLayout title="Kelola Pengeluaran">
      <PengeluaranManager initialData={data} />
    </AdminLayout>
  )
}
