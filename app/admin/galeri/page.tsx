import { AdminLayout } from '@/components/admin/AdminLayout'
import { GaleriManager } from '@/components/admin/GaleriManager'
import { getGaleri } from '@/lib/google-sheets'

export default async function AdminGaleriPage() {
  const data = await getGaleri()

  return (
    <AdminLayout title="Kelola Galeri">
      <GaleriManager initialData={data} />
    </AdminLayout>
  )
}
