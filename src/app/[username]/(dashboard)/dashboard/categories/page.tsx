import { requireUser } from '@/lib/auth'
import CategoriesAdmin from '@/components/dashboard/CategoriesAdmin'
import { getCategories } from '@/lib/actions/index'

export const metadata = { title: 'Categories - Admin' }

export default async function CategoriesPage() {
  const { user } = await requireUser()
  const categories = await getCategories(user.id)
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Categories</h1>
        <p className="text-gray-500 text-sm mt-1">Manage categories for projects, services, gallery, activities and blog.</p>
      </div>
      <CategoriesAdmin categories={categories} />
    </div>
  )
}
