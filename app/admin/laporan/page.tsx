import { ReportingManager } from '@/components/admin/ReportingManager'
import { AdminLayout } from '@/components/admin/AdminLayout'

export default function AdminLaporanPage() {
  return (
    <AdminLayout title="Reporting">
      <ReportingManager />
    </AdminLayout>
  )
}
