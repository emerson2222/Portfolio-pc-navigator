import Image from 'next/image'
import type { ReactNode } from 'react'

export const AUTH_INPUT = 'w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all'
export const AUTH_BUTTON = 'w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-60'

export default function AuthShell({ subtitle, children, footer }: { subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-white items-center justify-center shadow-xl mb-4 ring-1 ring-slate-200">
            <Image src="/brand/pc-navigator-mark.svg" alt="PC Navigator" width={50} height={50} priority />
          </div>
          <h1 className="font-display text-2xl font-bold text-gray-900">PC Navigator</h1>
          <p className="text-gray-500 text-sm mt-1">{subtitle}</p>
        </div>
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">{children}</div>
        <p className="text-center text-sm text-gray-500 mt-6">{footer}</p>
      </div>
    </div>
  )
}
