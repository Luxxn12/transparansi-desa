import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-emerald-700">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-extrabold text-emerald-900">{value}</p>
      </CardContent>
    </Card>
  )
}
