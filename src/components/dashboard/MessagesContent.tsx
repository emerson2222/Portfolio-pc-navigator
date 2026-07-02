'use client'

import { useState } from 'react'
import { formatDate, timeAgo } from '@/lib/utils'
import { updateMessageStatus, deleteMessage } from '@/lib/actions/index'
import { toast } from 'sonner'
import { Mail, Trash2, CheckCheck, Archive, Phone, X } from 'lucide-react'
import type { Message } from '@/types'

const STATUS_COLORS: Record<string, string> = {
  unread: 'bg-blue-100 text-blue-700',
  read: 'bg-gray-100 text-gray-600',
  replied: 'bg-green-100 text-green-700',
  archived: 'bg-red-100 text-red-600',
}

interface MessagesContentProps { messages: Message[]; total: number; page: number }

export default function MessagesContent({ messages, total, page }: MessagesContentProps) {
  const [selected, setSelected] = useState<Message | null>(null)
  const [items, setItems] = useState(messages)

  async function markRead(id: string) {
    await updateMessageStatus(id, 'read')
    setItems(items.map(m => m.id === id ? { ...m, status: 'read' } : m))
    toast.success('Marked as read')
  }

  async function markReplied(id: string) {
    await updateMessageStatus(id, 'replied')
    setItems(items.map(m => m.id === id ? { ...m, status: 'replied' } : m))
    toast.success('Marked as replied')
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this message?')) return
    await deleteMessage(id)
    setItems(items.filter(m => m.id !== id))
    if (selected?.id === id) setSelected(null)
    toast.success('Message deleted')
  }

  return (
    <div className="flex gap-5 h-[calc(100vh-220px)]">
      {/* Message list */}
      <div className="w-full lg:w-2/5 bg-white rounded-2xl border border-gray-100 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <div className="flex gap-2">
            {['all', 'unread', 'read', 'replied'].map(s => (
              <button
                key={s}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                  s === 'all' ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <Mail className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-sm">No messages yet</p>
            </div>
          ) : items.map(msg => (
            <button
              key={msg.id}
              onClick={() => { setSelected(msg); if (msg.status === 'unread') markRead(msg.id) }}
              className={`w-full text-left px-4 py-4 hover:bg-gray-50 transition-colors ${selected?.id === msg.id ? 'bg-blue-50 border-r-2 border-blue-500' : ''}`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  {msg.status === 'unread' && <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0" />}
                  <span className={`text-sm font-semibold text-gray-900 ${msg.status === 'unread' ? '' : 'font-medium'}`}>{msg.name}</span>
                </div>
                <span className="text-xs text-gray-400 shrink-0">{timeAgo(msg.created_at)}</span>
              </div>
              <p className="text-sm text-gray-600 font-medium mb-0.5 truncate">{msg.subject || 'No subject'}</p>
              <p className="text-xs text-gray-400 line-clamp-2">{msg.message}</p>
              {msg.service_interest && (
                <span className="inline-block mt-2 text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full">{msg.service_interest}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Message detail */}
      <div className="hidden lg:flex flex-1 bg-white rounded-2xl border border-gray-100 overflow-hidden flex-col">
        {!selected ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <Mail className="w-16 h-16 mb-3 opacity-20" />
            <p className="text-sm">Select a message to read</p>
          </div>
        ) : (
          <>
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-gray-900">{selected.subject || 'No subject'}</h2>
                <p className="text-sm text-gray-500 mt-0.5">From {selected.name} · {formatDate(selected.created_at, 'MMM d, yyyy h:mm a')}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${STATUS_COLORS[selected.status]}`}>{selected.status}</span>
                <button onClick={() => markReplied(selected.id)} className="p-2 text-green-600 hover:bg-green-50 rounded-xl transition-colors" title="Mark replied">
                  <CheckCheck className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(selected.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors" title="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-2xl">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                  {selected.name[0]}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{selected.name}</p>
                  <p className="text-sm text-gray-500">{selected.email}</p>
                  {selected.phone && <p className="text-sm text-gray-500 flex items-center gap-1"><Phone className="w-3 h-3" /> {selected.phone}</p>}
                </div>
              </div>
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
              </div>
            </div>
            <div className="p-5 border-t border-gray-100">
              <div className="flex gap-3">
                <a
                  href={`mailto:${selected.email}?subject=Re: ${selected.subject || 'Your message'}`}
                  className="flex-1 py-2.5 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold rounded-xl text-center hover:shadow-md transition-all"
                >
                  Reply via Email
                </a>
                {selected.phone && (
                  <a
                    href={`https://wa.me/${selected.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 bg-green-50 text-green-700 text-sm font-semibold rounded-xl hover:bg-green-100 transition-colors"
                  >
                    WhatsApp
                  </a>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
