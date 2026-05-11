import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Customers | Grand Ayats Admin',
}

async function getCustomers() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('customers')
    .select('*')
    .order('created_at', { ascending: false })
  return data || []
}

export default async function AdminCustomersPage() {
  const customers = await getCustomers()

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-serif text-2xl lg:text-3xl font-bold text-foreground">
          Customers
        </h1>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary">
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                  Name
                </th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                  Phone
                </th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                  Email
                </th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                  Location
                </th>
                <th className="text-left py-3 px-6 text-sm font-medium text-muted-foreground">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer: {
                id: string
                name: string
                phone: string
                email: string | null
                address: string
                city: string
                area: string | null
                created_at: string
              }) => (
                <tr key={customer.id} className="border-b border-border last:border-0 hover:bg-secondary/50">
                  <td className="py-4 px-6">
                    <p className="font-medium text-foreground">{customer.name}</p>
                  </td>
                  <td className="py-4 px-6">
                    <a
                      href={`tel:${customer.phone}`}
                      className="text-foreground hover:text-accent"
                    >
                      {customer.phone}
                    </a>
                  </td>
                  <td className="py-4 px-6 text-muted-foreground">
                    {customer.email || '-'}
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="text-foreground">{customer.city}</p>
                      {customer.area && (
                        <p className="text-sm text-muted-foreground">{customer.area}</p>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-muted-foreground text-sm">
                    {formatDate(customer.created_at)}
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-muted-foreground">
                    No customers yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
