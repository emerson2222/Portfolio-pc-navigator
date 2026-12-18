'use client'

import { useState, useEffect, useCallback } from 'react'
import { X, Upload, Search, Image as ImageIcon, Loader2 } from 'lucide-react'
import { getMediaFiles, uploadFile } from '@/lib/actions/media'
import { useDropzone } from 'react-dropzone'
import { toast } from 'sonner'
import { useScrollLock } from '@/hooks/useScrollLock'

interface MediaPickerModalProps {
  onSelect: (url: string) => void
  onClose: () => void
}

export default function MediaPickerModal({ onSelect, onClose }: MediaPickerModalProps) {
  useScrollLock(true)
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [onClose])
  const [files, setFiles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<'library' | 'upload'>('library')

  const loadFiles = async () => {
    setLoading(true)
    try {
      const { data } = await getMediaFiles({ type: 'image', search })
      setFiles(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadFiles() }, [search])

  const onDrop = useCallback(async (accepted: File[]) => {
    if (!accepted.length) return
    setUploading(true)
    try {
      for (const file of accepted) {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('folder', 'uploads')
        const result = await uploadFile(fd)
        if (result.url) {
          onSelect(result.url)
          toast.success('File uploaded!')
        }
      }
    } catch {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }, [onSelect])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif'] },
    maxFiles: 1,
  })

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4 overscroll-contain" role="dialog" aria-modal="true" aria-label="Media Library">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90dvh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Media Library</h2>
          <button type="button" onClick={onClose} aria-label="Close media library" className="min-h-10 min-w-10 p-2 hover:bg-gray-100 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex gap-2 px-5 pt-4">
          {['library', 'upload'].map(t => (
            <button
              type="button"
              key={t}
              onClick={() => setTab(t as any)}
              aria-pressed={tab === t}
              className={`min-h-10 px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${tab === t ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-hidden flex flex-col p-4 sm:p-5">
          {tab === 'library' ? (
            <>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search images..."
                  className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300"
                />
              </div>
              <div className="flex-1 overflow-y-auto overscroll-contain">
                {loading ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="aspect-square bg-gray-100 rounded-xl animate-pulse" />
                    ))}
                  </div>
                ) : files.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                    <ImageIcon className="w-10 h-10 mb-2 opacity-40" />
                    <p className="text-sm">No images found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {files.map(file => (
                      <button
                        type="button"
                        key={file.id}
                        onClick={() => { onSelect(file.file_url); onClose() }}
                        aria-label={`Select ${file.name}`}
                        className="group relative aspect-square rounded-xl overflow-hidden border-2 border-transparent hover:border-blue-500 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30"
                      >
                        <img src={file.file_url} alt={file.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-blue-600/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div
              {...getRootProps()}
              className={`flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-2xl transition-all cursor-pointer ${
                isDragActive ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
              }`}
            >
              <input {...getInputProps()} />
              <Upload className={`w-10 h-10 mb-3 ${isDragActive ? 'text-blue-500' : 'text-gray-400'}`} />
              <p className="text-sm font-medium text-gray-700 mb-1">
                {uploading ? <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</span> : isDragActive ? 'Drop to upload' : 'Drop an image or click to browse'}
              </p>
              <p className="text-xs text-gray-400">PNG, JPG, WEBP up to 50MB</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
