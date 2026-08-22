'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, Trash2, Copy, Check, Search, Image as ImageIcon, FileText, Video, X, Loader2 } from 'lucide-react'
import { uploadFile, deleteFile } from '@/lib/actions/media'
import { toast } from 'sonner'
import { getFileSize, formatDate } from '@/lib/utils'
import type { MediaFile } from '@/types'

interface MediaLibraryContentProps { files: MediaFile[]; total: number; page: number }

export default function MediaLibraryContent({ files: initialFiles, total }: MediaLibraryContentProps) {
  const [files, setFiles] = useState(initialFiles)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [copied, setCopied] = useState<string | null>(null)
  const [selected, setSelected] = useState<MediaFile | null>(null)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)

  const filtered = files.filter(f => f.name.toLowerCase().includes(search.toLowerCase()))

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url)
    setCopied(url)
    setTimeout(() => setCopied(null), 2000)
    toast.success('URL copied to clipboard')
  }

  const handleDelete = async (file: MediaFile) => {
    if (!confirm('Delete this file?')) return
    setDeleting(file.id)
    try {
      await deleteFile(file.id, file.file_url)
      setFiles(f => f.filter(x => x.id !== file.id))
      if (selected?.id === file.id) setSelected(null)
      toast.success('File deleted')
    } catch { toast.error('Failed to delete') }
    finally { setDeleting(null) }
  }

  const onDrop = useCallback(async (accepted: File[]) => {
    setUploading(true)
    const newFiles: MediaFile[] = []
    for (let i = 0; i < accepted.length; i++) {
      const file = accepted[i]
      setUploadProgress(Math.round((i / accepted.length) * 100))
      try {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('folder', 'uploads')
        const result = await uploadFile(fd)
        if (result.url) {
          newFiles.push({
            id: Date.now().toString() + i,
            name: file.name,
            original_name: file.name,
            file_url: result.url,
            file_type: file.type.split('/')[0],
            file_size: file.size,
            mime_type: file.type,
            width: null, height: null,
            folder: 'uploads',
            alt_text: null,
            tags: null,
            is_used: false,
            created_at: new Date().toISOString(),
          })
        }
      } catch { toast.error(`Failed to upload ${file.name}`) }
    }
    setFiles(f => [...newFiles, ...f])
    setUploadProgress(0)
    setUploading(false)
    if (newFiles.length) toast.success(`${newFiles.length} file(s) uploaded`)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [], 'application/pdf': [] },
  })

  const FILE_ICONS: Record<string, any> = { image: ImageIcon, video: Video, application: FileText }

  return (
    <div className="flex min-h-[calc(100vh-220px)] flex-col gap-4 lg:flex-row lg:h-[calc(100vh-200px)]">
      {/* Main area */}
      <div className="flex min-h-[32rem] min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white">
        {/* Upload zone */}
        <div
          {...getRootProps({ 'aria-label': 'Upload files to media library' })}
          className={`mx-4 mt-4 rounded-2xl border-2 border-dashed p-5 text-center transition-all cursor-pointer focus-within:outline-none focus-within:ring-4 focus-within:ring-blue-500/20 ${
            isDragActive ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className={`w-8 h-8 mx-auto mb-2 ${isDragActive ? 'text-blue-500' : 'text-gray-400'}`} />
          {uploading ? (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Uploading... {uploadProgress}%</p>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden max-w-xs mx-auto">
                <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm font-medium text-gray-700">{isDragActive ? 'Drop files here' : 'Drop files or click to upload'}</p>
              <p className="text-xs text-gray-400 mt-1">Images, videos, PDFs up to 50MB</p>
            </>
          )}
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search files..." className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-300" />
          </div>
        </div>

        {/* File grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <ImageIcon className="w-12 h-12 mb-3 opacity-30" />
              <p>No files found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
              {filtered.map(file => {
                const Icon = FILE_ICONS[file.file_type] || FileText
                const isImage = file.file_type === 'image'
                return (
                  <button
                    key={file.id}
                    onClick={() => setSelected(selected?.id === file.id ? null : file)}
                    type="button"
                    aria-label={`Select ${file.name}`}
                    className={`group relative aspect-square rounded-xl overflow-hidden border-2 transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 ${
                      selected?.id === file.id ? 'border-blue-500 ring-2 ring-blue-200' : 'border-transparent hover:border-gray-200'
                    } bg-gray-100`}
                  >
                    {isImage ? (
                      <img src={file.file_url} alt={file.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-1">
                        <Icon className="w-8 h-8 text-gray-400" />
                        <span className="text-xs text-gray-400 uppercase">{file.mime_type?.split('/')[1] || file.file_type}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <p className="text-xs text-gray-400 text-center py-2">{filtered.length} of {total} files</p>
      </div>

      {/* File detail panel */}
      {selected && (
        <div className="flex max-h-[35rem] w-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white lg:max-h-none lg:w-72">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 text-sm">File Details</h3>
            <button type="button" onClick={() => setSelected(null)} aria-label="Close file details" className="min-h-9 min-w-9 rounded-lg p-2 hover:bg-gray-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          <div className="p-4 space-y-4 flex-1 overflow-y-auto">
            {/* Preview */}
            <div className="aspect-square rounded-xl overflow-hidden bg-gray-100">
              {selected.file_type === 'image' ? (
                <img src={selected.file_url} alt={selected.name} className="w-full h-full object-contain" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <FileText className="w-12 h-12 text-gray-400" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="space-y-2 text-sm">
              <div><p className="text-xs text-gray-400">Name</p><p className="font-medium text-gray-900 break-all">{selected.name}</p></div>
              {selected.file_size && <div><p className="text-xs text-gray-400">Size</p><p className="font-medium text-gray-900">{getFileSize(selected.file_size)}</p></div>}
              <div><p className="text-xs text-gray-400">Uploaded</p><p className="font-medium text-gray-900">{formatDate(selected.created_at, 'MMM d, yyyy')}</p></div>
            </div>

            {/* URL */}
            <div>
              <p className="text-xs text-gray-400 mb-1.5">URL</p>
              <div className="flex gap-2">
                <input value={selected.file_url} readOnly className="flex-1 text-xs px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono overflow-hidden text-ellipsis" />
                <button type="button" onClick={() => copyUrl(selected.file_url)} aria-label="Copy file URL" className="min-h-10 min-w-10 p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                  {copied === selected.file_url ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-gray-100">
            <button type="button" onClick={() => handleDelete(selected)} disabled={deleting === selected.id} className="w-full flex min-h-11 items-center justify-center gap-2 py-2.5 rounded-xl bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 transition-colors disabled:opacity-60">
              {deleting === selected.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} {deleting === selected.id ? 'Deleting...' : 'Delete File'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
