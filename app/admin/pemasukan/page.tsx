import { AdminLayout } from '@/components/admin/AdminLayout'
import { PemasukanManager } from '@/components/admin/PemasukanManager'
import { getPemasukan } from '@/lib/google-sheets'

export default async function AdminPemasukanPage() {
  const data = await getPemasukan()

  return (
    <AdminLayout title="Kelola Pemasukan">
      <PemasukanManager initialData={data} />
    </AdminLayout>
  )
}
