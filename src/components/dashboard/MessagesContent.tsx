'use client'

import { useState } from 'react'
import { formatDate, timeAgo } from '@/lib/utils'
import { updateMessageStatus, deleteMessage } from '@/lib/actions/index'
import { toast } from 'sonner'
import { Mail, Trash2, CheckCheck, Phone, X, Loader2 } from 'lucide-react'
import type { Message } from '@/types'

const STATUS_COLORS: Record<string, string> = {
  unread: 'bg-blue-100 text-blue-700',
  read: 'bg-gray-100 text-gray-600',
  replied: 'bg-green-100 text-green-700',
  archived: 'bg-red-100 text-red-600',
}

interface MessagesContentProps { messages: Message[]; total: number; page: number }
type MessageFilter = 'all' | 'unread' | 'read' | 'replied'

export default function MessagesContent({ messages }: MessagesContentProps) {
  const [selected, setSelected] = useState<Message | null>(null)
  const [items, setItems] = useState(messages)
  const [filter, setFilter] = useState<MessageFilter>('all')
  const [updating, setUpdating] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const filteredItems = filter === 'all' ? items : items.filter(message => message.status === filter)

  async function markRead(id: string) {
    setUpdating(id)
    try {
      await updateMessageStatus(id, 'read')
      setItems(current => current.map(message => message.id === id ? { ...message, status: 'read' } : message))
    } catch { toast.error('Could not mark message as read') }
    finally { setUpdating(null) }
  }

  async function markReplied(id: string) {
    setUpdating(id)
    try {
      await updateMessageStatus(id, 'replied')
      setItems(current => current.map(message => message.id === id ? { ...message, status: 'replied' } : message))
      setSelected(current => current?.id === id ? { ...current, status: 'replied' } : current)
      toast.success('Marked as replied')
    } catch { toast.error('Could not update message') }
    finally { setUpdating(null) }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this message?')) return
    setDeleting(id)
    try {
      await deleteMessage(id)
      setItems(current => current.filter(message => message.id !== id))
      if (selected?.id === id) setSelected(null)
      toast.success('Message deleted')
    } catch { toast.error('Could not delete message') }
    finally { setDeleting(null) }
  }

  return (
    <div className="flex min-h-[calc(100vh-220px)] flex-col gap-4 lg:h-[calc(100vh-220px)] lg:flex-row">
      <div className="flex min-h-[28rem] w-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white lg:w-2/5">
        <div className="overflow-x-auto border-b border-gray-100 p-3 sm:p-4">
          <div className="flex min-w-max gap-2" role="tablist" aria-label="Message filters">
            {(['all', 'unread', 'read', 'replied'] as MessageFilter[]).map(status => (
              <button type="button" key={status} onClick={() => setFilter(status)} aria-selected={filter === status} role="tab" className={`min-h-10 rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${filter === status ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}>
                {status}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 divide-y divide-gray-50 overflow-y-auto">
          {filteredItems.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center text-gray-400"><Mail className="mb-2 h-10 w-10 opacity-30" /><p className="text-sm">No {filter === 'all' ? '' : filter} messages</p></div>
          ) : filteredItems.map(message => (
            <button type="button" key={message.id} onClick={() => { setSelected(message); if (message.status === 'unread') void markRead(message.id) }} className={`w-full px-4 py-4 text-left transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${selected?.id === message.id ? 'border-r-2 border-blue-500 bg-blue-50' : ''}`}>
              <div className="mb-1 flex items-start justify-between gap-2"><div className="flex items-center gap-2">{message.status === 'unread' && <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />}<span className={`text-sm text-gray-900 ${message.status === 'unread' ? 'font-semibold' : 'font-medium'}`}>{message.name}</span></div><span className="shrink-0 text-xs text-gray-400">{timeAgo(message.created_at)}</span></div>
              <p className="mb-0.5 truncate text-sm font-medium text-gray-600">{message.subject || 'No subject'}</p><p className="line-clamp-2 text-xs text-gray-400">{message.message}</p>
              {message.service_interest && <span className="mt-2 inline-block rounded-full bg-purple-50 px-2 py-0.5 text-xs text-purple-600">{message.service_interest}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className={`${selected ? 'flex' : 'hidden lg:flex'} min-h-[28rem] w-full flex-1 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white`}>
        {!selected ? (
          <div className="flex flex-1 flex-col items-center justify-center text-gray-400"><Mail className="mb-3 h-16 w-16 opacity-20" /><p className="text-sm">Select a message to read</p></div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3 border-b border-gray-100 p-4 sm:p-5">
              <div className="min-w-0"><h2 className="truncate font-semibold text-gray-900">{selected.subject || 'No subject'}</h2><p className="mt-0.5 text-sm text-gray-500">From {selected.name} · {formatDate(selected.created_at, 'MMM d, yyyy h:mm a')}</p></div>
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2"><span className={`hidden rounded-full px-2.5 py-1 text-xs font-medium capitalize sm:inline-block ${STATUS_COLORS[selected.status]}`}>{selected.status}</span><button type="button" onClick={() => void markReplied(selected.id)} disabled={updating === selected.id} aria-label="Mark message as replied" className="min-h-10 min-w-10 rounded-xl p-2 text-green-600 transition-colors hover:bg-green-50 disabled:opacity-60">{updating === selected.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCheck className="h-4 w-4" />}</button><button type="button" onClick={() => void handleDelete(selected.id)} disabled={deleting === selected.id} aria-label="Delete message" className="min-h-10 min-w-10 rounded-xl p-2 text-red-500 transition-colors hover:bg-red-50 disabled:opacity-60">{deleting === selected.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}</button><button type="button" onClick={() => setSelected(null)} aria-label="Close message" className="min-h-10 min-w-10 rounded-xl p-2 text-gray-500 transition-colors hover:bg-gray-100 lg:hidden"><X className="h-4 w-4" /></button></div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-6"><div className="mb-6 flex items-center gap-4 rounded-2xl bg-gray-50 p-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-lg font-bold text-white">{selected.name[0]}</div><div className="min-w-0"><p className="font-semibold text-gray-900">{selected.name}</p><p className="truncate text-sm text-gray-500">{selected.email}</p>{selected.phone && <p className="flex items-center gap-1 text-sm text-gray-500"><Phone className="h-3 w-3" /> {selected.phone}</p>}</div></div><p className="whitespace-pre-wrap leading-relaxed text-gray-700">{selected.message}</p></div>
            <div className="border-t border-gray-100 p-4 sm:p-5"><div className="flex flex-col gap-3 sm:flex-row"><a href={`mailto:${selected.email}?subject=Re: ${selected.subject || 'Your message'}`} className="flex min-h-11 flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition-all hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30">Reply via Email</a>{selected.phone && <a href={`https://wa.me/${selected.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-center rounded-xl bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700 transition-colors hover:bg-green-100">WhatsApp</a>}</div></div>
          </>
        )}
      </div>
    </div>
  )
}
