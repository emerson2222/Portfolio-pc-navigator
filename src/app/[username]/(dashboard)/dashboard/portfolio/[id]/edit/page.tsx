import { requireUser } from '@/lib/auth'
import { notFound } from 'next/navigation'
import { getCategories } from '@/lib/actions/index'
import { getProjectById } from '@/lib/actions/projects'
import ProjectForm from '@/components/dashboard/ProjectForm'

export const metadata = { title: 'Edit Project - Admin' }

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { user } = await requireUser()
  const { id } = await params
  const [project, categories] = await Promise.all([getProjectById(id), getCategories(user.id, 'project')])

  if (!project) notFound()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Edit Project</h1>
        <p className="text-gray-500 text-sm mt-1">Update the story, gallery, links, and details visitors see.</p>
      </div>
      <ProjectForm project={project} categories={categories} />
    </div>
  )
}
