import { requireUser } from '@/lib/auth'
import { getCategories } from '@/lib/actions/index'
import ProjectForm from '@/components/dashboard/ProjectForm'

export const metadata = { title: 'Add Project - Admin' }

export default async function NewProjectPage() {
  const { user } = await requireUser()
  const categories = await getCategories(user.id, 'project')
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Add New Project</h1>
        <p className="text-gray-500 text-sm mt-1">Fill in the details below to create a new portfolio project.</p>
      </div>
      <ProjectForm categories={categories} />
    </div>
  )
}
