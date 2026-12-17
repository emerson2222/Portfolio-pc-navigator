'use client'

import { usePortfolioPath } from '@/components/shared/PortfolioContext'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { toast } from 'sonner'
import { Save, Bold, Italic, List, ListOrdered, Heading2, Heading3, Quote, Code, Link as LinkIcon, Image as ImageIcon, Loader2 } from 'lucide-react'
import { createBlogPost, updateBlogPost } from '@/lib/actions/index'
import { slugify, readingTime } from '@/lib/utils'
import type { BlogCategory } from '@/types'

interface BlogEditorProps { categories: BlogCategory[]; post?: any }

export default function BlogEditor({ categories, post }: BlogEditorProps) {
  const router = useRouter()
  const path = usePortfolioPath()
  const [saving, setSaving] = useState(false)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: 'Start writing your post...' }),
    ],
    content: post?.content ?? '',
    editorProps: { attributes: { class: 'tiptap prose prose-lg max-w-none min-h-[320px] sm:min-h-[400px] p-3 sm:p-5 focus:outline-none' } },
  })

  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      title: post?.title ?? '',
      slug: post?.slug ?? '',
      excerpt: post?.excerpt ?? '',
      cover_image: post?.cover_image ?? '',
      category_id: post?.category_id ?? '',
      status: post?.status ?? 'draft',
      is_featured: post?.is_featured ?? false,
      seo_title: post?.seo_title ?? '',
      seo_description: post?.seo_description ?? '',
    }
  })

  const title = watch('title')

  const onSubmit = async (data: any) => {
    if (!editor) return
    setSaving(true)
    try {
      const content = editor.getHTML()
      const payload = {
        ...data,
        content,
        reading_time: readingTime(editor.getText()),
        category_id: data.category_id || null,
      }
      if (post) {
        await updateBlogPost(post.id, payload)
      } else {
        await createBlogPost(payload)
      }
      toast.success(post ? 'Post updated!' : 'Post saved!')
      router.push(path('/dashboard/blog'))
    } catch (err: any) {
      toast.error(err.message || 'Failed to save post')
    } finally {
      setSaving(false)
    }
  }

  const ToolbarButton = ({ onClick, active, children, title }: any) => (
    <button type="button" onClick={onClick} title={title}
      className={`p-2 rounded-lg transition-colors ${active ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'}`}>
      {children}
    </button>
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        {/* Main editor */}
        <div className="xl:col-span-3 space-y-4">
          {/* Title */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <input
              {...register('title')}
              onChange={e => { register('title').onChange(e); if (!post) setValue('slug', slugify(e.target.value)) }}
              placeholder="Post title..."
              className="w-full text-2xl font-bold text-gray-900 placeholder:text-gray-300 focus:outline-none border-0"
            />
          </div>

          {/* Editor */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {/* Toolbar */}
            <div className="flex flex-nowrap items-center gap-1 overflow-x-auto px-3 py-2.5 border-b border-gray-100">
              <ToolbarButton onClick={() => editor?.chain().focus().toggleBold().run()} active={editor?.isActive('bold')} title="Bold">
                <Bold className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton onClick={() => editor?.chain().focus().toggleItalic().run()} active={editor?.isActive('italic')} title="Italic">
                <Italic className="w-4 h-4" />
              </ToolbarButton>
              <div className="w-px h-5 bg-gray-200 mx-1" />
              <ToolbarButton onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} active={editor?.isActive('heading', { level: 2 })} title="Heading 2">
                <Heading2 className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} active={editor?.isActive('heading', { level: 3 })} title="Heading 3">
                <Heading3 className="w-4 h-4" />
              </ToolbarButton>
              <div className="w-px h-5 bg-gray-200 mx-1" />
              <ToolbarButton onClick={() => editor?.chain().focus().toggleBulletList().run()} active={editor?.isActive('bulletList')} title="Bullet List">
                <List className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton onClick={() => editor?.chain().focus().toggleOrderedList().run()} active={editor?.isActive('orderedList')} title="Ordered List">
                <ListOrdered className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton onClick={() => editor?.chain().focus().toggleBlockquote().run()} active={editor?.isActive('blockquote')} title="Blockquote">
                <Quote className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton onClick={() => editor?.chain().focus().toggleCode().run()} active={editor?.isActive('code')} title="Code">
                <Code className="w-4 h-4" />
              </ToolbarButton>
              <div className="w-px h-5 bg-gray-200 mx-1" />
              <ToolbarButton
                onClick={() => {
                  const url = prompt('Enter URL:')
                  if (url) editor?.chain().focus().setLink({ href: url }).run()
                }}
                active={editor?.isActive('link')} title="Add Link"
              >
                <LinkIcon className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => {
                  const url = prompt('Enter image URL:')
                  if (url) editor?.chain().focus().setImage({ src: url }).run()
                }}
                title="Insert Image"
              >
                <ImageIcon className="w-4 h-4" />
              </ToolbarButton>
            </div>
            <EditorContent editor={editor} />
          </div>

          {/* Excerpt */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Excerpt</label>
            <textarea {...register('excerpt')} rows={3} className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-300 resize-none" placeholder="Brief summary shown in blog list..." />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Publish */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
            <h3 className="font-semibold text-gray-900 text-sm border-b border-gray-100 pb-2">Publish</h3>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Status</label>
              <select {...register('status')} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300 bg-white">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Category</label>
              <select {...register('category_id')} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300 bg-white">
                <option value="">No category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" {...register('is_featured')} className="w-4 h-4 rounded text-blue-600" />
              <span className="text-sm text-gray-700">Featured post</span>
            </label>
          </div>

          {/* Cover image */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
            <h3 className="font-semibold text-gray-900 text-sm border-b border-gray-100 pb-2">Cover Image</h3>
            <input {...register('cover_image')} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-blue-300" placeholder="Image URL..." />
            {watch('cover_image') && (
              <img src={watch('cover_image')} alt="Cover" className="w-full aspect-video object-cover rounded-xl" />
            )}
          </div>

          {/* Slug */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
            <h3 className="font-semibold text-gray-900 text-sm border-b border-gray-100 pb-2">URL Slug</h3>
            <input {...register('slug')} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-blue-300 font-mono" />
          </div>

          {/* SEO */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-3">
            <h3 className="font-semibold text-gray-900 text-sm border-b border-gray-100 pb-2">SEO</h3>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">SEO Title</label>
              <input {...register('seo_title')} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-blue-300" placeholder="SEO title..." />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Meta Description</label>
              <textarea {...register('seo_description')} rows={3} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-blue-300 resize-none" placeholder="Meta description..." />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
        <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-md hover:shadow-lg active:scale-[0.98] transition-all disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving post...' : post ? 'Update Post' : 'Save Post'}
        </button>
        <button type="button" onClick={() => router.push(path('/dashboard/blog'))} className="min-h-11 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors">
          Cancel
        </button>
      </div>
    </form>
  )
}
