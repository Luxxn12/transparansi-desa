import { AdminLayout } from '@/components/admin/AdminLayout'
import { KegiatanManager } from '@/components/admin/KegiatanManager'
import { getKegiatan } from '@/lib/google-sheets'

export default async function AdminKegiatanPage() {
  const data = await getKegiatan()

  return (
    <AdminLayout title="Kelola Kegiatan">
      <KegiatanManager initialData={data} />
    </AdminLayout>
  )
}
