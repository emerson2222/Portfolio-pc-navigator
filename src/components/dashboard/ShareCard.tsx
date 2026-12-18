'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { toast } from 'sonner'
import { Copy, Download, ExternalLink, Share2 } from 'lucide-react'

export default function ShareCard({ username }: { username: string }) {
  const [url, setUrl] = useState('')
  const [qr, setQr] = useState('')

  useEffect(() => {
    const address = `${window.location.origin}/${username}`
    setUrl(address)
    QRCode.toDataURL(address, { width: 512, margin: 2 }).then(setQr).catch(() => {})
  }, [username])

  const copy = async () => {
    try { await navigator.clipboard.writeText(url); toast.success('Link copied') } catch { toast.error('Could not copy. Select the link and copy it.') }
  }
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: 'My portfolio', url }) } catch {} } else copy()
  }

  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
      <h2 className="font-semibold text-gray-900 flex items-center gap-2"><Share2 className="w-4 h-4 text-blue-600" /> Share your portfolio</h2>
      <div className="mt-4 flex flex-col sm:flex-row gap-5 items-start">
        {qr && <img src={qr} alt="QR code for your portfolio" width={128} height={128} className="rounded-xl border border-gray-100 shrink-0" />}
        <div className="min-w-0 flex-1 w-full">
          <p className="text-sm text-gray-500 mb-2">Anyone with this link can see your public portfolio.</p>
          <input readOnly value={url} aria-label="Portfolio link" onFocus={e => e.currentTarget.select()} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50" />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={copy} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"><Copy className="w-4 h-4" /> Copy link</button>
            <button type="button" onClick={share} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"><Share2 className="w-4 h-4" /> Share</button>
            <a href={`/${username}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"><ExternalLink className="w-4 h-4" /> Open</a>
            {qr && <a href={qr} download={`${username}-portfolio-qr.png`} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"><Download className="w-4 h-4" /> QR code</a>}
          </div>
        </div>
      </div>
    </section>
  )
}
